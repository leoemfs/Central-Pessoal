import { Cols } from '../Cols';
import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { useSubAction } from '../router';
import { moduleSettingsAction, usePageMenu } from '../PageMenu';
import { Card, Empty, Icon, notify, PageHeader, Sheet } from '../ui';
import { todayISO } from '../utils';
import { W, WHead } from '../widgetUi';
import {
  dayHours, dayShort, describe, eventsInRain, hourIsDay, hourLabel, nextDays, nextHours, placeName, rainDetail, rainLine, rainShort, rainToday, today as todayOf, weekdayShort,
  type Place, type Sky, type WeatherSettings,
} from '../tempo';
import { askLocation, forgetWeather, refreshWeather, searchPlaces, useWeather } from '../tempoStore';
import { useLocked } from '../Cadeado';
import { isHidden } from '../setup';
import { hideLocked } from '../trancados';
import { TempoGuideCard, TempoGuideSheet } from './TempoGuia';
import type { ViewProps } from '../App';

/**
 * N16: módulo Tempo (previsão do Open-Meteo, pela localização do celular ou por uma cidade escolhida).
 * Widget no Início em P, M e G igual à prévia aprovada (https://claude.ai/artifact/3uEDQgPbFDDpviQGfnnnqu)
 * e aviso "Hoje vai chover" no sino. Desde a v0.252.0 o widget é azul como o céu (de dia azul-céu, à noite
 * azul-noite com estrelas) e tem desenhos do clima em tudo (prévia https://claude.ai/artifact/4Ct5YTmoMJzfoMAc9oi3Dr). Regras em `tempo.ts`; rede e guardado em `tempoStore.ts`.
 */
type Z = 'P' | 'M' | 'G';

/** Desenho do tempo (sol, nuvem, chuva…), colorido como na prévia. */
export function SkyIcon({ sky, size = 36 }: { sky: Sky; size?: number }) {
  const cloud = <path d="M13 30h20a6.5 6.5 0 0 0 0-13 9 9 0 0 0-17.4 2.6A5.3 5.3 0 0 0 13 30z" fill="var(--tp-cloud)" />;
  const drops = (c: string) => (
    <path d="M16 33l-1.6 3.5M22 33l-1.6 3.5M28 33l-1.6 3.5" stroke={c} strokeWidth="2.2" strokeLinecap="round" fill="none" />
  );
  return (
    <svg className="tp-sky" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {sky === 'sol' && (
        <>
          <circle cx="20" cy="20" r="8" fill="#fbbf24" />
          <path d="M20 5v4M20 31v4M5 20h4M31 20h4M9.4 9.4l2.8 2.8M27.8 27.8l2.8 2.8M9.4 30.6l2.8-2.8M27.8 12.2l2.8-2.8" stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
      {sky === 'lua' && <path d="M27 25.5A11 11 0 0 1 16.5 10a11 11 0 1 0 10.5 15.5z" fill="#fde68a" />}
      {sky === 'parcial' && (
        <>
          <circle cx="15" cy="15" r="8" fill="#fbbf24" />
          {cloud}
        </>
      )}
      {(sky === 'nublado' || sky === 'neblina') && cloud}
      {sky === 'neblina' && <path d="M8 34h24M12 37.5h18" stroke="var(--tp-cloud)" strokeWidth="2" strokeLinecap="round" />}
      {(sky === 'chuva' || sky === 'garoa') && (
        <g transform="translate(0 -4)">
          {cloud}
          {drops('#7dd3fc')}
        </g>
      )}
      {sky === 'tempestade' && (
        <g transform="translate(0 -4)">
          {cloud}
          <path d="M22 31l-4 6h4l-2 5" stroke="#fbbf24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      )}
      {sky === 'neve' && (
        <g transform="translate(0 -4)">
          {cloud}
          <path d="M16 35h.01M22 37h.01M28 35h.01" stroke="#e0f2fe" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

const hm = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Muda de onde vem a previsão e busca de novo. */
function useSetWeather() {
  const { update } = useStore();
  return (w: WeatherSettings) => {
    update((d) => ({ ...d, settings: { ...d.settings, weather: w } }));
    forgetWeather();
    void refreshWeather(w, true);
  };
}

// ---------- Widget ----------

export function TempoWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const ws = data.settings.weather;
  const { fc, loading, error } = useWeather(ws);
  const now = new Date();
  const day = todayISO();
  const hr = now.getHours();
  const sky0 = `tp-w ${(fc ? fc.isDay : hr >= 6 && hr < 18) ? 'tp-day' : 'tp-night'}`;

  if (!ws.mode || !fc) {
    const msg = !ws.mode
      ? 'Toque para escolher a cidade'
      : loading
        ? 'Buscando a previsão…'
        : error === 'sem-local'
          ? 'Sem acesso à localização. Toque para escolher a cidade.'
          : error
            ? 'Sem internet agora. Tente de novo mais tarde.'
            : 'Buscando a previsão…';
    return (
      <W to={ws.mode ? 'tempo' : 'tempo/cidade'} label="Tempo" size={size} className={sky0}>
        <WHead>TEMPO</WHead>
        <div className="tp-empty">
          <SkyIcon sky="parcial" size={size === 'P' ? 32 : 40} />
          <span>{msg}</span>
        </div>
      </W>
    );
  }

  const sky = describe(fc.code, fc.isDay);
  const t = todayOf(fc, day);
  const range = t ? `${t.max}°/${t.min}°` : '';
  const rain = rainToday(fc, now);
  const place = placeName(ws);
  const cond = range ? `${sky.label} · ${range}` : sky.label;
  const rainIcon = rain ? <SkyIcon sky={isStorm(fc, now) ? 'tempestade' : 'chuva'} size={20} /> : null;

  if (size === 'P') {
    return (
      <W to="tempo" label="Tempo" size="P" className={sky0}>
        <div className="tp-top">
          <span className="tp-big">{fc.temp}°</span>
          <SkyIcon sky={sky.sky} size={40} />
        </div>
        <span className="tp-sub">{cond}</span>
        {rain && <span className="tp-rain">{rainShort(rain)}</span>}
      </W>
    );
  }

  if (size === 'M') {
    return (
      <W to="tempo" label="Tempo" size="M" className={sky0}>
        <div className="tp-top">
          <span className="tp-big">{fc.temp}°</span>
          <span className="tp-col">
            <strong>{place}</strong>
            <span className="tp-sub">{cond}</span>
          </span>
          <SkyIcon sky={sky.sky} size={52} />
        </div>
        {rain ? (
          <span className="tp-rain tp-ico">
            {rainIcon}
            {rainLine(rain)}
          </span>
        ) : (
          <span className="tp-sub">Sensação {fc.feels}°</span>
        )}
      </W>
    );
  }

  return (
    <W to="tempo" label="Tempo" size="G" className={sky0}>
      <div className="tp-top">
        <span className="tp-big xl">{fc.temp}°</span>
        <span className="tp-col">
          <strong>{place}</strong>
          <span className="tp-sub">
            {cond} · sensação {fc.feels}°
          </span>
        </span>
        <SkyIcon sky={sky.sky} size={56} />
      </div>
      {rain && (
        <span className="tp-rain tp-ico">
          {rainIcon}
          {rainLine(rain)}
        </span>
      )}
      <div className="tp-hours">
        {nextHours(fc, now).map(({ label, h }) => (
          <span key={h.t}>
            <small>{label}</small>
            <SkyIcon sky={label === 'Agora' ? sky.sky : describe(h.code, hourIsDay(h.t)).sky} size={24} />
            <b>{h.temp}°</b>
          </span>
        ))}
      </div>
      <div className="tp-line" />
      <div className="tp-days">
        {nextDays(fc, day).map((d) => (
          <span key={d.date}>
            <small>{dayShort(d.date, day)}</small>
            <SkyIcon sky={describe(d.code).sky} size={30} />
            <b>
              {d.max}°/{d.min}°
            </b>
          </span>
        ))}
      </div>
    </W>
  );
}

/** Chuva de hoje com trovoada (código 95 ou mais em alguma hora que ainda falta). */
function isStorm(fc: { hours: { t: string; code: number }[] }, now: Date) {
  const d = todayISO();
  const k = `${d}T${String(now.getHours()).padStart(2, '0')}`;
  return fc.hours.some((h) => h.t.startsWith(d) && h.t.slice(0, 13) >= k && h.code >= 95);
}

// ---------- Escolher a cidade ----------

/** Usar a localização do celular ou buscar uma cidade pelo nome. Serve à tela do Tempo e às Configurações. */
export function CityPicker({ onDone }: { onDone?: () => void }) {
  const { data } = useStore();
  const ws = data.settings.weather;
  const setWeather = useSetWeather();
  const [q, setQ] = useState('');
  const [found, setFound] = useState<Place[] | null>(null);
  const [fail, setFail] = useState(false);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    if (q.trim().length < 2) {
      setFound(null);
      return;
    }
    let live = true;
    const t = window.setTimeout(() => {
      searchPlaces(q)
        .then((r) => live && (setFound(r), setFail(false)))
        .catch(() => live && (setFound([]), setFail(true)));
    }, 400);
    return () => {
      live = false;
      window.clearTimeout(t);
    };
  }, [q]);

  async function useHere() {
    setAsking(true);
    const ok = await askLocation();
    setAsking(false);
    if (!ok) return notify('Sem acesso à localização', 'Permita a localização para o app no celular, ou escolha uma cidade.');
    setWeather({ mode: 'local', city: ws.city });
    notify('Tempo', 'Previsão pela sua localização.');
    onDone?.();
  }

  function pick(p: Place) {
    setWeather({ mode: 'cidade', city: p });
    notify('Tempo', `Previsão de ${p.name}.`);
    setQ('');
    onDone?.();
  }

  return (
    <div className="tp-picker">
      <button type="button" className={`btn ${ws.mode === 'local' ? 'primary' : 'soft'} block`} onClick={useHere} disabled={asking}>
        <Icon name="mapPin" size={18} /> {asking ? 'Pedindo a localização…' : ws.mode === 'local' ? 'Usando a sua localização' : 'Usar minha localização'}
      </button>
      <label className="field">
        <span className="field-label">Ou escolha uma cidade</span>
        <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome da cidade" enterKeyHint="search" autoComplete="off" />
      </label>
      {ws.mode === 'cidade' && ws.city && !found && (
        <p className="muted small">
          Agora: <b>{ws.city.name}</b>
          {ws.city.region && ` · ${ws.city.region}`}
        </p>
      )}
      {found && (
        <ul className="list">
          {found.map((p) => (
            <li key={`${p.lat},${p.lon}`}>
              <button type="button" className="row" onClick={() => pick(p)}>
                <span className="row-body">
                  <span className="row-title">{p.name}</span>
                  {p.region && <span className="muted small">{p.region}</span>}
                </span>
              </button>
            </li>
          ))}
          {found.length === 0 && <li className="muted small">{fail ? 'Sem internet para buscar agora.' : 'Nenhuma cidade com esse nome.'}</li>}
        </ul>
      )}
    </div>
  );
}

// ---------- Tela ----------

export function TempoPage({ route }: ViewProps) {
  const { data, update } = useStore();
  const ws = data.settings.weather;
  const { fc, loading, error } = useWeather(ws);
  const [pick, setPick] = useState(false);
  const [guide, setGuide] = useState(false);
  const now = new Date();
  const day = todayISO();
  useSubAction(route, 'tempo', { cidade: () => setPick(true) });

  const guideOff = data.settings.guidesOff.includes('tempo');
  usePageMenu([
    ws.mode && {
      id: 'atualizar',
      label: 'Atualizar',
      icon: 'sync',
      run: () => void refreshWeather(ws, true).then(() => notify('Tempo', 'Previsão atualizada.')),
    },
    { id: 'cidade', label: ws.mode ? 'Trocar cidade' : 'Escolher cidade', icon: 'mapPin', run: () => setPick(true) },
    { id: 'guia', label: 'Como usar Tempo', icon: 'info', run: () => setGuide(true) },
    guideOff && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'tempo'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'tempo') } })) },
    moduleSettingsAction('tempo'),
  ]);

  const rain = rainToday(fc, now);
  // 4E: o aviso cita o compromisso do mesmo período (nunca com a Agenda guardada ou trancada com o PIN).
  const seen = hideLocked(data, useLocked());
  const events = rain && !isHidden(seen, 'agenda') ? eventsInRain(seen.events, rain, day, now) : [];
  const t = fc && todayOf(fc, day);

  return (
    <>
      <PageHeader title="Tempo" />
      <Cols>
      <TempoGuideCard />

      {!ws.mode ? (
        <Card title="De onde vem a previsão?">
          <CityPicker />
        </Card>
      ) : !fc ? (
        <Card>
          <Empty>
            {loading || !error
              ? 'Buscando a previsão…'
              : error === 'sem-local'
                ? 'Sem acesso à localização. Permita no celular ou escolha uma cidade no ⋮.'
                : 'Sem internet agora. A previsão aparece assim que voltar.'}
          </Empty>
        </Card>
      ) : (
        <>
          <section className="card tp-hero">
            <div className="tp-top">
              <span className="tp-big xl">{fc.temp}°</span>
              <span className="tp-col">
                <strong>{placeName(ws)}</strong>
                <span className="tp-sub">{describe(fc.code, fc.isDay).label}</span>
                <span className="tp-sub">
                  {t && `Máx ${t.max}° · Mín ${t.min}° · `}sensação {fc.feels}°
                </span>
              </span>
              <SkyIcon sky={describe(fc.code, fc.isDay).sky} size={56} />
            </div>
            <p className="muted small">
              {loading ? 'Atualizando…' : `Atualizado às ${hm(fc.at)}`}
              {error === 'rede' && !loading && ' · sem internet agora'}
            </p>
          </section>

          {rain && (
            <div className="tp-banner" role="status">
              <Icon name="rain" size={18} />
              <span>
                <b>Hoje vai chover</b>
                {rainDetail(rain, events)}
              </span>
            </div>
          )}

          <Card title="Próximas horas">
            <div className="tp-strip">
              {dayHours(fc, now).map((h, i) => (
                <span key={h.t}>
                  <small>{i === 0 ? 'Agora' : hourLabel(h.t)}</small>
                  <SkyIcon sky={describe(h.code, Number(h.t.slice(11, 13)) >= 6 && Number(h.t.slice(11, 13)) < 18).sky} size={28} />
                  <b>{i === 0 ? fc.temp : h.temp}°</b>
                  <small className={h.pop >= 60 ? 'tp-wet' : ''}>{h.pop}%</small>
                </span>
              ))}
            </div>
          </Card>

          <Card title="Próximos 7 dias">
            <ul className="list tp-week">
              {fc.days.filter((d) => d.date >= day).slice(0, 8).map((d) => {
                const w = describe(d.code);
                return (
                  <li key={d.date} className="row">
                    <span className="tp-wd">{d.date === day ? 'Hoje' : weekdayShort(d.date)}</span>
                    <SkyIcon sky={w.sky} size={28} />
                    <span className="row-body">
                      <span className="row-title">{w.label}</span>
                      {d.pop >= 30 && <span className={`small ${d.pop >= 60 ? 'tp-wet' : 'muted'}`}>chuva {d.pop}%</span>}
                    </span>
                    <span className="tp-mm">
                      <span className="muted">{d.min}°</span> <b>{d.max}°</b>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>
          <p className="muted small" style={{ textAlign: 'center' }}>
            Previsão do Open-Meteo. Toque em ⋮ para trocar a cidade.
          </p>
        </>
      )}
      </Cols>
      {pick && (
        <Sheet title="De onde vem a previsão?" onClose={() => setPick(false)}>
          <CityPicker onDone={() => setPick(false)} />
        </Sheet>
      )}
      {guide && <TempoGuideSheet onClose={() => setGuide(false)} />}
    </>
  );
}
