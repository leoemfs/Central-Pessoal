/**
 * N14: Configurações › Notificações.
 * Avisos dos módulos (Aviso · Widget · Desligado) e Toques do dia (liga/desliga e horário),
 * com o máximo por dia e o silêncio. Regras em `toques.ts`.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { LembreteSheet } from '../LembreteToque';
import { todayISO } from '../utils';
import { Icon, Segmented, Toggle } from '../ui';
import { ModesList } from '../AvisosWidgets';
import { mealTimes } from '../dieta';
import { currentPlan } from '../planoSono';
import { activeReminder, cleanMore, MAX_OPTIONS, reminderLabel, TOQUES, toqueTimeLabel, WATER_MAX_TIMES } from '../toques';
import type { AppData, ToqueId, ToquesSettings } from '../types';

const setToques = (d: AppData, fn: (t: ToquesSettings) => ToquesSettings): AppData => ({
  ...d,
  settings: { ...d.settings, notices: { ...d.settings.notices, toques: fn(d.settings.notices.toques) } },
});

export function NotificacoesPage({ hit }: { hit: string | null }) {
  const { data, update } = useStore();
  const st = data.settings.notices.toques;
  const hidden = data.settings.hiddenModules;
  const list = TOQUES.filter((t) => !t.mod || !hidden.includes(t.mod));
  const setItem = (id: ToqueId, patch: Partial<ToquesSettings['items'][ToqueId]>) =>
    update((d) => setToques(d, (t) => ({ ...t, items: { ...t.items, [id]: { ...t.items[id], ...patch } } })));
  // Água: vários horários no dia (13/12). O primeiro fica em `time`; os outros em `more`.
  const water = st.items.agua;
  const more = water.more ?? [];
  const setWater = (time: string, list: string[]) => setItem('agua', { time, more: cleanMore(time, list) });
  const nextTime = () => {
    const last = [water.time, ...more].sort().pop() ?? '10:00';
    const h = Math.min(Number(last.slice(0, 2)) + 3, 21);
    return `${String(h).padStart(2, '0')}:00`;
  };
  const [remind, setRemind] = useState<ToqueId | null>(null);
  const setQuiet = (patch: Partial<ToquesSettings['quiet']>) => update((d) => setToques(d, (t) => ({ ...t, quiet: { ...t.quiet, ...patch } })));

  return (
    <>
      <h3 className="set-block" id="aj-avisos">
        Avisos dos módulos
      </h3>
      <p className="muted small set-note">Pedem ação e vão para o sino. Escolha o que vira aviso, o que fica no Início como widget, o que vai para os dois lugares e o que não aparece.</p>
      <div className={`set-group nf-modes${hit === 'avisos' ? ' hit' : ''}`}>
        <ModesList />
      </div>

      <h3 className="set-block" id="aj-toques">
        Toques do dia
      </h3>
      <p className="muted small set-note">Lembretes leves, sem cobrança, que aparecem no sino na hora marcada. O que você já fez no dia não é lembrado.</p>
      <div className={`set-group${hit === 'toques' ? ' hit' : ''}`}>
        {list.map((t) => {
          const it = st.items[t.id];
          // Parte 2: virou lembrete → os horários são os dele (mudam na janela do lembrete).
          const rem = activeReminder(st, t.id, todayISO());
          return (
            <div key={t.id} className="set-line set-switch nf-toque">
              <div className="set-text">
                <strong>{t.label}</strong>
                {rem ? null : t.id === 'frase' || t.id === 'pessoas' || t.id === 'refeicao' || t.id === 'planosono' ? (
                  <span className="set-desc">{toqueTimeLabel(t.id, '')}</span>
                ) : (
                  <input type="time" className="nf-time" value={it.time} aria-label={`Horário: ${t.label}`} onChange={(e) => e.target.value && (t.id === 'agua' ? setWater(e.target.value, more) : setItem(t.id, { time: e.target.value }))} />
                )}
                {!rem && t.id === 'agua' && (
                  <div className="nf-times">
                    {more.map((m, i) => (
                      <span key={m} className="nf-more">
                        <input type="time" className="nf-time" value={m} aria-label={`Horário ${i + 2}: ${t.label}`} onChange={(e) => e.target.value && setWater(water.time, more.map((x, j) => (j === i ? e.target.value : x)))} />
                        <button type="button" className="nf-x" aria-label={`Tirar o horário ${m}`} onClick={() => setWater(water.time, more.filter((_, j) => j !== i))}>
                          <Icon name="x" size={14} />
                        </button>
                      </span>
                    ))}
                    {more.length < WATER_MAX_TIMES - 1 && (
                      <button type="button" className="nf-add" onClick={() => setWater(water.time, [...more, nextTime()])}>
                        + horário
                      </button>
                    )}
                    <span className="set-desc">Para de lembrar quando você bate a meta de água. Conta como um toque no máximo do dia.</span>
                  </div>
                )}
                {t.id === 'jornada' && !data.journey.avatar && <span className="set-desc">Aparece depois de criar o personagem.</span>}
                {t.id === 'refeicao' && !mealTimes(data).length && <span className="set-desc">Aparece depois de criar um plano em Corpo e mente › Dieta.</span>}
                {t.id === 'planosono' && !currentPlan(data, todayISO()) && <span className="set-desc">Aparece depois de criar um plano: Corpo e mente › + › Plano de sono.</span>}
                <button type="button" className={`nf-remind${rem ? ' on' : ''}`} onClick={() => setRemind(t.id)}>
                  <Icon name="bell" size={14} /> {rem ? reminderLabel(rem) : 'Tornar lembrete'}
                </button>
              </div>
              <Toggle checked={it.on} onChange={(on) => setItem(t.id, { on })} label={t.label} />
            </div>
          );
        })}
      </div>

      <div className={`set-group${hit === 'silencio' ? ' hit' : ''}`} id="aj-silencio">
        <div className="set-line">
          <div className="set-line-head fixed">
            <span className="set-line-label">No máximo por dia</span>
          </div>
          <div className="set-line-body">
            <Segmented<string>
              label="No máximo por dia"
              value={String(st.max)}
              onChange={(v) => update((d) => setToques(d, (t) => ({ ...t, max: Number(v) })))}
              options={MAX_OPTIONS.map((n) => ({ value: String(n), label: String(n) }))}
            />
          </div>
        </div>
        <div className="set-line set-switch nf-toque">
          <div className="set-text">
            <strong>Silêncio</strong>
            {st.quiet.on ? (
              <span className="nf-quiet">
                <input type="time" className="nf-time" value={st.quiet.from} aria-label="Silêncio: começa" onChange={(e) => e.target.value && setQuiet({ from: e.target.value })} />
                <span className="muted small">às</span>
                <input type="time" className="nf-time" value={st.quiet.to} aria-label="Silêncio: termina" onChange={(e) => e.target.value && setQuiet({ to: e.target.value })} />
              </span>
            ) : (
              <span className="set-desc">Desligado: os toques podem aparecer a qualquer hora.</span>
            )}
          </div>
          <Toggle checked={st.quiet.on} onChange={(on) => setQuiet({ on })} label="Silêncio" />
        </div>
      </div>
      <p className="muted small set-note">Com o app fechado, o celular avisa só os lembretes, pelo Google Agenda. Os lembretes ficam fora do máximo por dia.</p>
      {remind && <LembreteSheet id={remind} onClose={() => setRemind(null)} />}
    </>
  );
}
