import { EscreverLinha } from '../EscreverLinha';
import { Fragment, useEffect, useRef, useState, type CSSProperties } from 'react';
import { CardScreen } from '../Cards';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import { cleanAddress, useEditLink, useSubAction } from '../router';
import { moduleSettingsAction, usePageMenu } from '../PageMenu';
import { NucleoGuideCard, NucleoGuideSheet } from './NucleoGuia';
import { remove, upsert } from '../actions';
import {
  amountOn, ATTRIBUTES, atRiskToday, bestClean, cleanDays, consistency, DEFAULT_TARGET, doneDays, fmtQty, graduate, habitsOfDay, habitStreak, isQuantity,
  isScheduled, KIND_INFO, PERIODS, progressToRitual, setAmount, startOf, suggestAttributes, toggleCheck, toggleSlip,
  activeHabits, archiveHabit, autoOn, autoSpans, currentPause, healthLinked, isAuto, isDone, setAuto, isArchived, pauseHabit, resumedToday, resumeHabit,
} from '../habits';
import type { DayPeriod, Habit, HabitKind } from '../types';
import { addDays, formatDMY, fromISO, todayISO, uid, WEEKDAYS } from '../utils';
import { ask, Chips, Empty, Field, Icon, notify, PageHeader, Pill, Progress, Segmented, Sheet, Toggle, type IconName } from '../ui';
import { Cols } from '../Cols';
import { HABIT_LINKS, linkLabel, recommended } from '../practices';
import { suggestions } from '../profile';
import { FichaFlow, type FichaUi } from './Fichas';
import { BodyTab, MindTab, PracticeScreen, practiceFromLink, type Practice } from './Praticas';
import { lastCheck, lateChecks } from '../rituais';
import { SuggestionCard } from './Voce';
import { AreaSugs } from './Sugestoes';
import { RoutineNowCard } from './Rotinas';
import { SaudeHoje, SaudePartes, useSaudeActions } from './Saude';
import { addWater, waterSetup } from '../saude';
import { go } from '../router';

export const HABIT_COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#ec4899', '#eab308', '#06b6d4'];
const KIND_ICON: Record<HabitKind, IconName> = { ritual: 'repeat', construir: 'flag', abandonar: 'x' };
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const pct = (n: number | null) => (n === null ? '—' : `${Math.round(n * 100)}%`);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** M76: "conferido em 20/12/2026" ou "ainda não conferido". */
function checkedLabel(h: Habit): string {
  const last = lastCheck(h);
  return last ? `conferido em ${formatDMY(last)}` : 'ainda não conferido';
}

export function daysLabel(days: number[]): string {
  const s = [...days].sort().join(',');
  if (s === '0,1,2,3,4,5,6') return 'Todos os dias';
  if (s === '1,2,3,4,5') return 'Dias úteis';
  if (s === '0,6') return 'Fins de semana';
  return [...days].sort().map((d) => WEEKDAYS[d]).join(', ');
}

/**
 * Botão de marcar, na cor do ritual/hábito.
 * Com meta de quantidade, vira um anel de progresso: cada toque soma o incremento.
 */
export function HabitCheck({ h, day, label }: { h: Habit; day: string; label?: string }) {
  const { update } = useStore();
  const on = h.checks.includes(day);
  if (isQuantity(h)) {
    const amt = amountOn(h, day);
    const ratio = Math.min(1, amt / h.goal!);
    return (
      <button
        type="button"
        className={`qty-ring${on ? ' on' : ''}`}
        style={{ '--p': `${ratio * 360}deg`, '--c': h.color } as CSSProperties}
        onClick={() => update(setAmount(h.id, day, on ? 0 : Math.min(h.goal!, amt + h.step)))}
        aria-label={on ? `"${h.name}": meta cumprida (toque para zerar)` : `Somar ${fmtQty(h.step)} ${h.unit} em "${h.name}"`}
        title={`${fmtQty(amt)} de ${fmtQty(h.goal!)} ${h.unit}`}
      >
        <span>{on ? <Icon name="check" size={14} /> : <Icon name="plus" size={14} />}</span>
      </button>
    );
  }
  return (
    <button
      type="button"
      className={`check round${on ? ' on' : ''}`}
      style={on ? { background: h.color, borderColor: h.color } : { borderColor: h.color }}
      onClick={() => update(toggleCheck(h.id, day))}
      aria-pressed={on}
      aria-label={label ?? `Marcar "${h.name}"`}
    >
      {on && <Icon name="check" size={14} />}
    </button>
  );
}

/** "1.250 / 2.000 ml" para metas com quantidade. */
export function qtyText(h: Habit, day: string): string | null {
  return isQuantity(h) ? `${fmtQty(amountOn(h, day))} / ${fmtQty(h.goal!)} ${h.unit}`.trim() : null;
}

/** Selo do hábito ligado à Saúde: o mesmo número de água nos dois lugares (N1.1), ou marcado sozinho por remédios, dieta ou sono (E79). */
export function HealthSeal({ h }: { h: Habit }) {
  const { data } = useStore();
  return healthLinked(data, h.id) ? <Pill tone="green">{data.health.water.habitId === h.id ? '💧 Saúde' : 'Saúde'}</Pill> : null;
}

/** Aviso de "não falhe duas vezes". */
export function RiskPill({ h, today }: { h: Habit; today: string }) {
  return atRiskToday(h, today) ? <Pill tone="orange">Não falhe 2x</Pill> : null;
}

/** Ajuste fino da quantidade de um dia. */
function QuantityAdjust({ h, day }: { h: Habit; day: string }) {
  const { update } = useStore();
  const amt = amountOn(h, day);
  const set = (v: number) => update(setAmount(h.id, day, v));
  return (
    <div className="preview-box">
      <div className="toggle-row">
        <span className="muted small">Hoje</span>
        <span className="small tabular">{Math.round(Math.min(1, amt / h.goal!) * 100)}% da meta</span>
      </div>
      <div className="qty-adjust">
        <button type="button" aria-label={`Menos ${fmtQty(h.step)}`} onClick={() => set(amt - h.step)}>
          −
        </button>
        <label>
          <input
            className="input"
            inputMode="decimal"
            value={fmtQty(amt)}
            aria-label={`Quantidade de hoje (${h.unit})`}
            onChange={(e) => {
              const n = Number(e.target.value.replace(/\./g, '').replace(',', '.'));
              if (Number.isFinite(n)) set(n);
            }}
          />
          <span>
            / {fmtQty(h.goal!)} {h.unit}
          </span>
        </label>
        <button type="button" aria-label={`Mais ${fmtQty(h.step)}`} onClick={() => set(amt + h.step)}>
          +
        </button>
      </div>
      <Progress pct={Math.min(1, amt / h.goal!) * 100} />
    </div>
  );
}

type Tab = 'hoje' | 'habitos' | 'mente' | 'corpo' | 'saude';

/** PE2: aba inicial pelo endereço (#/saudehoje e #/saude são abas de Corpo e mente). */
function firstTab(route: ViewProps['route']): Tab {
  if (route.path === 'saude') return 'saude';
  if (route.path === 'saudehoje') return 'hoje';
  if (route.sub === 'mente' || route.sub === 'corpo' || route.sub.startsWith('pratica/')) return route.sub === 'corpo' ? 'corpo' : 'mente';
  if (route.sub === 'rituais' || route.sub === 'novo' || route.sub.startsWith('editar/') || route.sub.startsWith('ver/')) return 'habitos';
  return 'hoje';
}

/** Botão "Iniciar" de um hábito ligado a uma prática. */
export function StartButton({ h, onStart }: { h: Habit; onStart: (link: string) => void }) {
  if (!h.link) return null;
  return (
    <button type="button" className="btn small" onClick={() => onStart(h.link)} aria-label={`Iniciar ${linkLabel(h.link).toLowerCase()}: ${h.name}`}>
      <Icon name="right" size={14} /> Iniciar
    </button>
  );
}

/** PE2 (15/12): Corpo e mente = Núcleo + Saúde. Abas Hoje · Hábitos · Mente · Treino · Saúde; id interno `nucleo`. */
export function Habitos({ route }: ViewProps) {
  const { data, update } = useStore();
  const today = todayISO();
  const [tab, setTab] = useState<Tab>(() => firstTab(route));
  const [menu, setMenu] = useState(false);
  const health = useSaudeActions(route, route.path);
  const [form, setForm] = useState<{ kind: HabitKind; habit?: Habit } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [practice, setPractice] = useState<Practice | null>(null);
  const [ficha, setFicha] = useState<FichaUi | null>(null);
  const gratRef = useRef<HTMLInputElement>(null);
  const [guide, setGuide] = useState(false);
  const guideOff = data.settings.guidesOff.includes('nucleo');
  // E43: "Como usar Núcleo" no ⋮ (a busca entra por último sozinha).
  const practiceGrid = data.settings.practiceView !== 'lista';
  usePageMenu([
    (tab === 'mente' || tab === 'corpo') && {
      id: 'vista',
      label: practiceGrid ? 'Ver em lista' : 'Ver em grade',
      icon: practiceGrid ? 'list' : 'grid',
      run: () => update((d) => ({ ...d, settings: { ...d.settings, practiceView: practiceGrid ? 'lista' : 'grade' } })),
    },
    { id: 'guia', label: 'Como usar Corpo e mente', icon: 'info', run: () => setGuide(true) },
    guideOff && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'nucleo'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'nucleo') } })) },
    moduleSettingsAction('nucleo'),
  ]);

  useSubAction(route, route.path, {
    menu: () => setMenu(true),
    hoje: () => setTab('hoje'),
    rituais: () => setTab('habitos'),
    novo: () => { setTab('habitos'); setForm({ kind: 'construir' }); },
    mente: () => setTab('mente'),
    corpo: () => setTab('corpo'),
    treino: () => setTab('corpo'),
    saude: () => setTab('saude'),
  });
  useEditLink(route, 'nucleo', (id) => {
    const h = data.habits.find((x) => x.id === id);
    if (h) setForm({ kind: h.kind, habit: h });
  });

  function start(link: string) {
    if (link === 'estudos') return go('estudos');
    const p = practiceFromLink(link, recommended(data.profile, data.sessions));
    if (p === 'gratidao') {
      setTab('mente');
      window.setTimeout(() => {
        document.getElementById('gratidao')?.scrollIntoView({ block: 'center' });
        gratRef.current?.focus();
      }, 120);
    } else if (p) setPractice(p);
  }
  // Vindo do Início: #/nucleo/pratica/alongamento:lombar
  useEffect(() => {
    if (!route.sub.startsWith('pratica/')) return;
    cleanAddress(route.path);
    start(decodeURIComponent(route.sub.slice(8)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n]);
  // E54: tocar no nome no widget do Início abre o hábito (#/nucleo/ver/<id>).
  useEffect(() => {
    if (!route.sub.startsWith('ver/')) return;
    const id = decodeURIComponent(route.sub.slice(4));
    cleanAddress(route.path);
    setTab('habitos');
    if (data.habits.some((h) => h.id === id)) setDetailId(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n]);
  const habitSugs = suggestions(data).filter((s) => s.act.type === 'habit').slice(0, 2);

  const day = habitsOfDay(data.habits, today);
  // M1: arquivados saem de tudo; pausados ficam numa seção própria ("Pausados").
  const active = activeHabits(data.habits, today);
  const running = active.filter((h) => !currentPause(h, today));
  const rituals = running.filter((h) => h.kind === 'ritual');
  const building = running.filter((h) => h.kind === 'construir');
  const quitting = active.filter((h) => h.kind === 'abandonar');
  const notToday = rituals.filter((h) => !isScheduled(h, today) && !autoOn(h));
  // M76: rituais no automático não pedem marcação; ficam num cartão próprio.
  const automatic = rituals.filter(autoOn);
  const late = lateChecks(data, today);
  const doneToday = day.rituals.filter((h) => h.checks.includes(today)).length;
  const atRisk = [...day.rituals, ...day.building].filter((h) => atRiskToday(h, today));
  const hasRituals = rituals.length > automatic.length;

  const tabs = (
    <Segmented
      label="Parte de Corpo e mente"
      swipe
      value={tab}
      onChange={setTab}
      options={[
        { value: 'hoje', label: 'Hoje' },
        { value: 'habitos', label: 'Hábitos' },
        { value: 'mente', label: 'Mente' },
        { value: 'corpo', label: 'Treino' },
        { value: 'saude', label: 'Saúde' },
      ]}
    />
  );
  const step = waterSetup(data).step;
  // O + de Corpo e mente: primeiro registrar, depois criar (PE2).
  const plus: { id: string; label: string; hint: string; icon: IconName; run: () => void; sep?: boolean }[] = [
    { id: 'agua', label: 'Água', hint: `Somar ${fmtQty(step)} ${waterSetup(data).unit} ao dia de hoje`, icon: 'drop', run: () => { update(addWater(today, step)); notify('Água anotada', `+${fmtQty(step)} ${waterSetup(data).unit}`); } },
    { id: 'sono', label: 'Sono', hint: 'Hora de dormir, de acordar e como acordou', icon: 'moon', run: () => health.open(today) },
    { id: 'cochilo', label: 'Cochilo', hint: 'Com horário; soma na meta de sono do dia', icon: 'sun', run: health.nap },
    ...(data.health.body.show ? [{ id: 'medicao', label: 'Medição', hint: 'Peso e medidas', icon: 'scale' as IconName, run: health.newBody }] : []),
    { id: 'habito', label: 'Hábito', hint: 'Começar um hábito novo', icon: 'sprout', sep: true, run: () => { setTab('habitos'); setForm({ kind: 'construir' }); } },
    { id: 'deixar', label: 'Deixar um hábito', hint: 'Algo que você quer parar de fazer', icon: 'x', run: () => { setTab('habitos'); setForm({ kind: 'abandonar' }); } },
    { id: 'rotina', label: 'Rotina', hint: 'Modelo de dia: blocos com horário', icon: 'clock', run: () => go('rotinas/novo') },
    { id: 'ficha', label: 'Ficha de treino', hint: 'Exercícios, séries, repetições e carga', icon: 'dumbbell', run: () => { setTab('corpo'); setFicha({ step: 'nova' }); } },
    { id: 'remedio', label: 'Remédio', hint: 'Nome, dose, horários e por quanto tempo', icon: 'pill', run: health.newMed },
    { id: 'planosono', label: 'Plano de sono', hint: 'Horários de dormir e cochilar por alguns dias', icon: 'moon', run: health.newSleepPlan },
    { id: 'dieta', label: 'Plano de dieta', hint: 'Da nutricionista ou montado por você', icon: 'list', run: health.newPlan },
    { id: 'consulta', label: 'Consulta ou exame', hint: 'Médico, dentista, exame ou check-up; entra na Agenda', icon: 'stethoscope', run: () => health.newAppt() },
  ];
  const shared = (
    <>
      {menu && (
        <Sheet title="Adicionar em Corpo e mente" onClose={() => setMenu(false)}>
          <div className="quick-list">
            <EscreverLinha onOpen={() => setMenu(false)} />
            {plus.map((a) => (
              <Fragment key={a.id}>
                {a.sep && <div className="add-menu-sep" />}
                <button type="button" className="tile" onClick={() => { setMenu(false); a.run(); }}>
                  <span className="tile-icon"><Icon name={a.icon} /></span>
                  <span className="tile-text"><strong>{a.label}</strong><span className="muted">{a.hint}</span></span>
                  <Icon name="right" size={18} />
                </button>
              </Fragment>
            ))}
          </div>
        </Sheet>
      )}
      {health.sheet}
      {ficha && <FichaFlow ui={ficha} setUi={setFicha} />}
    </>
  );
  if (tab === 'hoje') return (<><SaudeHoje tabs={tabs} acts={health} top={<RoutineNowCard />} />{shared}{form && <HabitForm kind={form.kind} habit={form.habit} onClose={() => setForm(null)} />}</>);
  if (tab === 'saude') return (<><SaudePartes route={route} tabs={tabs} acts={health} />{shared}</>);

  return (
    <>
      <PageHeader title="Corpo e mente" tabs={tabs} />
      <NucleoGuideCard />

      <Cols>
      {tab === 'mente' ? (
        <MindTab open={setPractice} gratRef={gratRef} />
      ) : tab === 'corpo' ? (
        <BodyTab open={setPractice} onFicha={setFicha} />
      ) : (
        <>
            {/* M53.3: pelo uso (tirar um dia, pausar) e pelo perfil (hábito novo), num cartão só. */}
            <AreaSugs area="habitos" more={habitSugs.length}>
              {habitSugs.map((s) => (
                <SuggestionCard key={s.id} s={s} />
              ))}
            </AreaSugs>
            {/* M54.1: a aba Rituais saiu; os rituais ficam aqui (os com horário também viraram blocos das Rotinas). */}
            <CardScreen
              screen="nucleo"
              cards={[
                { id: 'hoje', label: 'Rituais de hoje', node: hasRituals && (
            <section className="card raised">
              <div className="toggle-row">
                <div>
                  <strong>Rituais de hoje</strong>
                  <span className="muted small">{day.rituals.length ? `${doneToday} de ${day.rituals.length} rituais feitos` : 'Nenhum ritual programado para hoje'}</span>
                </div>
                {day.rituals.length > 0 && <Pill tone={doneToday === day.rituals.length ? 'green' : 'gray'}>{Math.round((doneToday / day.rituals.length) * 100)}%</Pill>}
              </div>
              {day.rituals.length > 0 && <Progress pct={(doneToday / day.rituals.length) * 100} />}
              {atRisk.length > 0 && (
                <p className="risk-note">
                  <Icon name="alert" size={16} /> Ficou faltando da última vez: {atRisk.map((h) => h.name).join(', ')}. Hoje é o dia de não falhar duas vezes.
                </p>
              )}
            </section>
                ) },
                ...PERIODS.map((p) => {
                  const list = day.rituals.filter((h) => h.period === p.id);
                  return { id: `periodo-${p.id}`, label: p.label, node: list.length > 0 && (
                <section key={p.id} className="card">
                  <div className="card-head">
                    <h2>{p.label}</h2>
                  </div>
                  <ul className="list">
                    {list.map((h) => (
                      <li key={h.id} className="row">
                        <HabitCheck h={h} day={today} />
                        <button type="button" className="row-body link-row" onClick={() => setDetailId(h.id)}>
                          <span className="row-title">{h.name}</span>
                          <span className="row-meta">
                            {h.time && <Pill>{h.time}</Pill>}
                            {qtyText(h, today) && <span className="tabular">{qtyText(h, today)}</span>}
                            <HealthSeal h={h} />
                            {h.cue && <span>Depois de {h.cue}</span>}
                            {resumedToday(h, today) && <Pill tone="green">Voltou hoje</Pill>}
                            <RiskPill h={h} today={today} />
                          </span>
                        </button>
                        {h.link && !h.checks.includes(today) ? (
                          <StartButton h={h} onStart={start} />
                        ) : (
                          <span className="pill" title="Sequência">
                            <Icon name="flame" size={13} /> {habitStreak(h, today)}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
                  ) };
                }),
                { id: 'outros', label: 'Em outros dias', node: notToday.length > 0 && (
              <section className="card">
                <div className="card-head">
                  <h2>Em outros dias</h2>
                </div>
                <ul className="list">
                  {notToday.map((h) => (
                    <li key={h.id}>
                      <button type="button" className="row" onClick={() => setDetailId(h.id)}>
                        <span className="dot" style={{ background: h.color }} />
                        <div className="row-body">
                          <span className="row-title">{h.name}</span>
                          <span className="row-meta">
                            {daysLabel(h.days)}
                            {h.time ? ` · ${h.time}` : ''}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) },
                { id: 'automatico', label: 'No automático', node: automatic.length > 0 && (
              <section className="card">
                <div className="card-head">
                  <h2>No automático</h2>
                  <a className="link" href={`#/objetivos/revisoes${late ? `/${late.week}` : ''}`}>Conferir</a>
                </div>
                <p className="muted small">Contam como feitos, sem marcar. Uma vez por semana, a Revisão pergunta se ainda estão firmes.</p>
                <ul className="list">
                  {automatic.map((h) => (
                    <li key={h.id}>
                      <button type="button" className="row" onClick={() => setDetailId(h.id)}>
                        <span className="dot" style={{ background: h.color }} />
                        <div className="row-body">
                          <span className="row-title">{h.name}</span>
                          <span className="row-meta">
                            {daysLabel(h.days)} · {checkedLabel(h)}
                          </span>
                        </div>
                        <span className="pill" title="Sequência">
                          <Icon name="flame" size={13} /> {habitStreak(h, today)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ) },
              ]}
            />
          <div className="section-head">
            <h2 className="section-title">Construindo</h2>
            <button type="button" className="link" onClick={() => setForm({ kind: 'construir' })}>
              + Novo hábito
            </button>
          </div>
          {building.length === 0 ? (
            <section className="card">
              <Empty>Hábitos que você quer começar. Depois de cumpridos por um tempo, viram rituais.</Empty>
            </section>
          ) : (
            <div className="habits">
              {building.map((h) => (
                <BuildCard key={h.id} h={h} today={today} onOpen={() => setDetailId(h.id)} onGraduate={() => update(graduate(h.id))} onStart={start} />
              ))}
            </div>
          )}

          <div className="section-head">
            <h2 className="section-title">Abandonando</h2>
            <button type="button" className="link" onClick={() => setForm({ kind: 'abandonar' })}>
              + Deixar um hábito
            </button>
          </div>
          {quitting.length === 0 ? (
            <section className="card">
              <Empty>Algo que você quer parar de fazer. O app conta os dias sem e guarda o seu recorde.</Empty>
            </section>
          ) : (
            <div className="habits">
              {quitting.map((h) => (
                <QuitCard key={h.id} h={h} today={today} onOpen={() => setDetailId(h.id)} />
              ))}
            </div>
          )}
          <KeptHabits kinds={['ritual', 'construir', 'abandonar']} onOpen={setDetailId} />
        </>
      )}
      </Cols>

      {form && <HabitForm kind={form.kind} habit={form.habit} onClose={() => setForm(null)} />}
      {practice && <PracticeScreen p={practice} onClose={() => setPractice(null)} />}
      {guide && <NucleoGuideSheet onClose={() => setGuide(false)} />}
      {shared}
      {detailId && <HabitDetail id={detailId} onClose={() => setDetailId(null)} onEdit={(h) => setForm({ kind: h.kind, habit: h })} />}
    </>
  );
}

/** Pausados e arquivados (M1), recolhidos no fim da aba. */
function KeptHabits({ kinds, onOpen }: { kinds: HabitKind[]; onOpen: (id: string) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const mine = data.habits.filter((h) => kinds.includes(h.kind));
  const paused = mine.filter((h) => !isArchived(h, today) && currentPause(h, today));
  const archived = mine.filter((h) => isArchived(h, today));
  // E41: os arquivados ficam no menu ⋮ da barra de cima (abrem numa janela).
  const [showArchived, setShowArchived] = useState(false);
  usePageMenu([archived.length > 0 && { id: 'arquivados', label: `Arquivados (${archived.length})`, icon: 'archive', run: () => setShowArchived(true) }]);
  if (!paused.length && !(showArchived && archived.length)) return null;
  return (
    <>
      {paused.length > 0 && (
        <details className="card kept" open>
          <summary>
            <h2>Pausados ({paused.length})</h2>
          </summary>
          <ul className="list">
            {paused.map((h) => {
              const p = currentPause(h, today)!;
              return (
                <li key={h.id} className="row">
                  <button type="button" className="row-body link-row" onClick={() => onOpen(h.id)}>
                    <span className="row-title">{h.name}</span>
                    <span className="row-meta">{p.to ? `Volta em ${formatDMY(addDays(p.to, 1))}` : 'Pausado sem data'} · a sequência fica congelada</span>
                  </button>
                  <button type="button" className="btn soft small" onClick={() => { update(resumeHabit(h.id, today)); notify(`${h.name} voltou`, 'Já aparece em Hoje.'); }}>
                    Retomar
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      )}
      {showArchived && archived.length > 0 && (
        <Sheet title={`Arquivados (${archived.length})`} onClose={() => setShowArchived(false)}>
          <ul className="list">
            {archived.map((h) => (
              <li key={h.id} className="row">
                <button type="button" className="row-body link-row" onClick={() => onOpen(h.id)}>
                  <span className="row-title">{h.name}</span>
                  <span className="row-meta">Arquivado em {formatDMY(h.archivedAt!)} · histórico guardado</span>
                </button>
                <button type="button" className="btn ghost small" onClick={() => { update(archiveHabit(h.id, null)); notify(`${h.name} desarquivado`); }}>
                  Desarquivar
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      )}
    </>
  );
}

/** Pausar: até uma data (volta sozinho nesse dia) ou sem data. */
function PauseSheet({ h, onClose }: { h: Habit; onClose: () => void }) {
  const { update } = useStore();
  const today = todayISO();
  const [until, setUntil] = useState(addDays(today, 7));
  const go = (date: string | null) => {
    update(pauseHabit(h.id, today, date));
    notify(`${h.name} pausado`, date ? `Volta sozinho em ${formatDMY(date)}. A sequência fica congelada.` : 'Volta quando você tocar em Retomar. A sequência fica congelada.');
    onClose();
  };
  return (
    <Sheet title={`Pausar "${h.name}"`} onClose={onClose}>
      <p className="muted small" style={{ marginTop: 0 }}>
        Enquanto pausado, ele não aparece em Hoje, no Início, na Agenda nem na Revisão, e não conta como falta.
      </p>
      <Field label="Volta em">
        <input type="date" className="input" value={until} min={addDays(today, 1)} onChange={(e) => setUntil(e.target.value)} />
      </Field>
      <div className="btn-row">
        <button type="button" className="btn primary" disabled={!until || until <= today} onClick={() => go(until)}>
          Pausar até {until > today ? formatDMY(until) : '…'}
        </button>
        <button type="button" className="btn" onClick={() => go(null)}>
          Sem data
        </button>
      </div>
    </Sheet>
  );
}

function lastDays(today: string, n: number): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, i - (n - 1)));
}

function BuildCard({ h, today, onOpen, onGraduate, onStart }: { h: Habit; today: string; onOpen: () => void; onGraduate: () => void; onStart: (link: string) => void }) {
  const { update } = useStore();
  const prog = progressToRitual(h);
  return (
    <section className="card habit">
      <div className="habit-head">
        <span className="dot" style={{ background: h.color }} />
        <button type="button" className="habit-name link-row" onClick={onOpen}>
          <strong>{h.name}</strong>
          {h.cue && <span className="muted small">Depois de {h.cue}</span>}
          {qtyText(h, today) && <span className="muted small tabular">Hoje: {qtyText(h, today)}</span>}
          <HealthSeal h={h} />
        </button>
        {isScheduled(h, today) && <HabitCheck h={h} day={today} />}
        <span className="pill" title="Sequência">
          <Icon name="flame" size={13} /> {habitStreak(h, today)}
        </span>
      </div>
      {/* Aviso e "Iniciar" numa linha própria, para o nome do hábito ter a largura toda. */}
      {(atRiskToday(h, today) || (h.link && isScheduled(h, today) && !h.checks.includes(today))) && (
        <div className="habit-actions">
          <RiskPill h={h} today={today} />
          {isScheduled(h, today) && !h.checks.includes(today) && <StartButton h={h} onStart={onStart} />}
        </div>
      )}
      <div className="habit-days">
        {lastDays(today, 7).map((d) => {
          const auto = isAuto(h, d) && !h.checks.includes(d);
          const on = isDone(h, d);
          const planned = isScheduled(h, d);
          return (
            <button
              key={d}
              type="button"
              className={`day${on ? ' on' : ''}${d === today ? ' today' : ''}${planned ? '' : ' off'}`}
              style={on ? { background: h.color, borderColor: h.color } : undefined}
              disabled={auto}
              onClick={() => update(toggleCheck(h.id, d))}
              aria-pressed={on}
              aria-label={`${h.name} em ${formatDMY(d)}${planned ? '' : ' (fora da rotina)'}`}
            >
              <span className="day-week">{WEEKDAYS[fromISO(d).getDay()]}</span>
              <span className="day-num">{fromISO(d).getDate()}</span>
            </button>
          );
        })}
      </div>
      <div className="habit-progress">
        <div className="toggle-row">
          <span className="muted small">Rumo a virar ritual</span>
          <span className="small tabular">
            {Math.min(prog.done, prog.target)} de {prog.target} dias
          </span>
        </div>
        <Progress pct={(prog.done / prog.target) * 100} />
      </div>
      {prog.ready && (
        <button type="button" className="btn soft block" onClick={onGraduate}>
          <Icon name="repeat" size={18} /> <span className="green">Pronto! Transformar em ritual</span>
        </button>
      )}
    </section>
  );
}

function QuitCard({ h, today, onOpen }: { h: Habit; today: string; onOpen: () => void }) {
  const { update } = useStore();
  const clean = cleanDays(h, today);
  const slipToday = h.slips.includes(today);
  return (
    <section className="card habit">
      <div className="habit-head">
        <span className="dot" style={{ background: h.color }} />
        <button type="button" className="habit-name link-row" onClick={onOpen}>
          <strong>{h.name}</strong>
          <span className="muted small">Desde {formatDMY(h.startDate)}</span>
        </button>
      </div>
      <div className="quit-counter">
        <span className="quit-number">{clean}</span>
        <span className="muted">{clean === 1 ? 'dia sem' : 'dias sem'}</span>
        <span className="muted small">Recorde: {plural(bestClean(h, today), 'dia', 'dias')}</span>
      </div>
      <div className="quit-strip" aria-label="Últimos 30 dias">
        {lastDays(today, 30).map((d) => (
          <span key={d} className={d < h.startDate ? 'before' : h.slips.includes(d) ? 'slip' : 'clean'} title={`${formatDMY(d)}${h.slips.includes(d) ? ' · recaída' : ''}`} />
        ))}
      </div>
      <button type="button" className="btn block" onClick={() => update(toggleSlip(h.id, today))}>
        {slipToday ? (
          <>
            <Icon name="undo" size={18} /> Desfazer recaída de hoje
          </>
        ) : (
          'Registrar recaída hoje'
        )}
      </button>
    </section>
  );
}

/** Mapa das últimas 12 semanas: cada quadrado é um dia (toque para corrigir). */
function Heatmap({ h, today }: { h: Habit; today: string }) {
  const { update } = useStore();
  const start = addDays(today, -(7 * 11 + fromISO(today).getDay()));
  const cells = Array.from({ length: 7 * 12 }, (_, i) => addDays(start, i));
  const begin = h.kind === 'abandonar' ? h.startDate : startOf(h);
  return (
    <div>
      <div className="heatmap" role="grid" aria-label="Últimas 12 semanas">
        {cells.map((d) => {
          let cls = 'none';
          let status = 'fora da rotina';
          if (d > today || d < begin) {
            status = d > today ? 'futuro' : 'antes do início';
          } else if (h.kind === 'abandonar') {
            cls = h.slips.includes(d) ? 'slip' : 'clean';
            status = h.slips.includes(d) ? 'recaída' : 'sem';
          } else if (isDone(h, d)) {
            cls = 'done';
            status = h.checks.includes(d) ? 'feito' : 'no automático';
          } else if (amountOn(h, d) > 0) {
            cls = 'partial';
            status = `${fmtQty(amountOn(h, d))} de ${fmtQty(h.goal ?? 0)} ${h.unit}`;
          } else if (isScheduled(h, d)) {
            cls = d === today ? 'pending' : 'miss';
            status = d === today ? 'pendente' : 'não feito';
          }
          const clickable = d <= today && d >= begin && !(isAuto(h, d) && !h.checks.includes(d));
          return (
            <button
              key={d}
              type="button"
              role="gridcell"
              className={`hm ${cls}`}
              style={cls === 'done' || cls === 'partial' ? { background: h.color } : undefined}
              disabled={!clickable}
              title={`${formatDMY(d)} · ${status}`}
              aria-label={`${formatDMY(d)}: ${status}`}
              onClick={() => update(h.kind === 'abandonar' ? toggleSlip(h.id, d) : toggleCheck(h.id, d))}
            />
          );
        })}
      </div>
      <div className="legend">
        {h.kind === 'abandonar' ? (
          <>
            <span><i className="hm-key clean" /> Sem</span>
            <span><i className="hm-key slip" /> Recaída</span>
          </>
        ) : (
          <>
            <span><i className="hm-key" style={{ background: h.color }} /> Feito</span>
            {isQuantity(h) && <span><i className="hm-key partial" style={{ background: h.color }} /> Parcial</span>}
            <span><i className="hm-key miss" /> Não feito</span>
            <span><i className="hm-key none" /> Fora da rotina</span>
          </>
        )}
      </div>
      <p className="muted small">Toque num dia para corrigir.</p>
    </div>
  );
}

function HabitDetail({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: (h: Habit) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const h = data.habits.find((x) => x.id === id);
  const [pausing, setPausing] = useState(false);
  if (!h) return null;
  const quit = h.kind === 'abandonar';

  async function del() {
    if (await ask(`Excluir "${h!.name}"?`, { text: 'Todo o histórico dele também sai. Para só tirar da frente, use Arquivar.' })) {
      update(remove('habits', h!.id));
      onClose();
    }
  }
  const archived = isArchived(h, today);
  const paused = currentPause(h, today);
  function archive() {
    update(archiveHabit(h!.id, today));
    onClose();
    const days = cleanDays(h!, today);
    if (quit && days >= 7) notify('Que marca! 🎉', `Você ficou ${days} dias sem ${h!.name.toLowerCase()}. O histórico fica guardado em Arquivados.`);
    else notify(`${h!.name} arquivado`, 'Saiu de tudo, mas o histórico fica guardado em Arquivados.');
  }

  return (
    <Sheet title={h.name} badge={<Pill>{KIND_INFO[h.kind].label}</Pill>} onClose={onClose}>
      <dl className="detail-rows">
        {quit ? (
          <>
            <div>
              <dt>Dias sem</dt>
              <dd>{cleanDays(h, today)}</dd>
            </div>
            <div>
              <dt>Recorde</dt>
              <dd>{plural(bestClean(h, today), 'dia', 'dias')}</dd>
            </div>
            <div>
              <dt>Recaídas</dt>
              <dd>{h.slips.length}</dd>
            </div>
          </>
        ) : (
          <>
            <div>
              <dt>Quando</dt>
              <dd>
                {daysLabel(h.days)}
                {h.time ? ` · ${h.time}` : ''}
              </dd>
            </div>
            {isQuantity(h) && (
              <div>
                <dt>Meta diária</dt>
                <dd>
                  {fmtQty(h.goal!)} {h.unit}
                </dd>
              </div>
            )}
            {data.settings.journeyUnlockedAt && h.attrs.length > 0 && (
              <div>
                <dt>Treina</dt>
                <dd>{h.attrs.map((c) => ATTRIBUTES.find((a) => a.code === c)?.name ?? c).join(', ')}</dd>
              </div>
            )}
            {h.link && (
              <div>
                <dt>Ligado a</dt>
                <dd>{linkLabel(h.link)} (marca sozinho ao {h.link === 'estudos' ? 'estudar' : 'concluir'})</dd>
              </div>
            )}
            {h.cue && (
              <div>
                <dt>Gatilho</dt>
                <dd>Depois de {h.cue}</dd>
              </div>
            )}
            <div>
              <dt>Sequência atual</dt>
              <dd>{plural(habitStreak(h, today), 'dia', 'dias')}</dd>
            </div>
            <div>
              <dt>Consistência (30 dias)</dt>
              <dd>{pct(consistency(h, today))}</dd>
            </div>
            <div>
              <dt>Total de dias feitos</dt>
              <dd>{doneDays(h, today).length}</dd>
            </div>
          </>
        )}
      </dl>
      {h.kind === 'ritual' && !archived && !healthLinked(data, h.id) && (
        <div className="toggle-row" style={{ margin: '12px 0' }}>
          <div>
            <strong>Marcar todo dia</strong>
            <span className="muted small">{autoOn(h) ? `No automático · ${checkedLabel(h)}` : 'Desligue para deixar no automático: conta como feito, com uma conferência por semana.'}</span>
          </div>
          <Toggle checked={!autoOn(h)} onChange={(v) => update(setAuto(h.id, !v, today))} label="Marcar todo dia" />
        </div>
      )}
      {isQuantity(h) && !isAuto(h, today) && <QuantityAdjust h={h} day={today} />}
      <Heatmap h={h} today={today} />
      {h.kind === 'construir' && (
        <button type="button" className="btn soft block" onClick={() => update(graduate(h.id))}>
          <Icon name="repeat" size={18} /> Transformar em ritual
        </button>
      )}
      {(paused || archived) && (
        <p className="alert green" style={{ marginTop: 12 }}>
          {archived ? `Arquivado em ${formatDMY(h.archivedAt!)}. O histórico continua aqui.` : paused!.to ? `Pausado até ${formatDMY(paused!.to)}; volta em ${formatDMY(addDays(paused!.to, 1))}.` : 'Pausado sem data.'}
        </p>
      )}
      <div className="btn-row">
        {archived ? (
          <button type="button" className="btn soft" onClick={() => { update(archiveHabit(h.id, null)); notify(`${h.name} desarquivado`); }}>
            <Icon name="undo" size={18} /> Desarquivar
          </button>
        ) : (
          <>
            {!quit &&
              (paused ? (
                <button type="button" className="btn soft" onClick={() => { update(resumeHabit(h.id, today)); notify(`${h.name} voltou`, 'Já aparece em Hoje.'); }}>
                  <Icon name="play" size={18} /> Retomar agora
                </button>
              ) : (
                <button type="button" className="btn" onClick={() => setPausing(true)}>
                  <Icon name="pause" size={18} /> Pausar
                </button>
              ))}
            <button type="button" className="btn" onClick={archive}>
              <Icon name="archive" size={18} /> Arquivar
            </button>
          </>
        )}
      </div>
      <div className="btn-row">
        {!archived && (
          <button type="button" className="btn soft" onClick={() => onEdit(h)}>
            <Icon name="edit" size={18} /> Editar
          </button>
        )}
        <button type="button" className="btn danger" onClick={del}>
          <Icon name="trash" size={18} /> Excluir
        </button>
      </div>
      {pausing && <PauseSheet h={h} onClose={() => setPausing(false)} />}
    </Sheet>
  );
}

const TARGETS = [21, 30, DEFAULT_TARGET, 90];

function HabitForm({ kind: initialKind, habit, onClose }: { kind: HabitKind; habit?: Habit; onClose: () => void }) {
  const { data, update } = useStore();
  const [kind, setKind] = useState<HabitKind>(habit?.kind ?? initialKind);
  const [name, setName] = useState(habit?.name ?? '');
  const [days, setDays] = useState<number[]>(habit?.days ?? ALL_DAYS);
  const [period, setPeriod] = useState<DayPeriod>(habit?.period ?? 'livre');
  const [time, setTime] = useState(habit?.time ?? '');
  const [cue, setCue] = useState(habit?.cue ?? '');
  const [target, setTarget] = useState(habit?.target ?? DEFAULT_TARGET);
  const [startDate, setStartDate] = useState(habit?.startDate ?? todayISO());
  const [color, setColor] = useState(habit?.color ?? HABIT_COLORS[data.habits.length % HABIT_COLORS.length]);
  // Atributos são da Jornada: ficam escondidos até ela desbloquear, mas
  // continuam sendo sugeridos pelo nome e salvos, para já existir histórico.
  const journeyOpen = Boolean(data.settings.journeyUnlockedAt);
  const [attrs, setAttrs] = useState<string[]>(habit?.attrs ?? []);
  const [attrsTouched, setAttrsTouched] = useState(journeyOpen && Boolean(habit));
  const [hasGoal, setHasGoal] = useState(habit ? habit.goal !== null : false);
  const [goal, setGoal] = useState(habit?.goal ? fmtQty(habit.goal) : '');
  const [unit, setUnit] = useState(habit?.unit ?? '');
  const [step, setStep] = useState(habit?.goal ? fmtQty(habit.step) : '');
  const [link, setLink] = useState(habit?.link ?? '');
  const [error, setError] = useState('');
  const quit = kind === 'abandonar';

  function toggleDay(d: number) {
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d].sort()));
  }

  function save() {
    if (!name.trim()) return setError('Dê um nome.');
    if (!quit && days.length === 0) return setError('Escolha ao menos um dia da semana.');
    const num = (v: string) => Number(v.replace(/\./g, '').replace(',', '.'));
    const goalN = hasGoal && !quit ? num(goal) : null;
    if (goalN !== null && !(goalN > 0)) return setError('Informe a meta diária (ex.: 2000).');
    const stepN = goalN !== null ? (num(step) > 0 ? num(step) : goalN) : 1;
    const h: Habit = {
      id: habit?.id ?? uid(),
      name: name.trim(),
      color,
      kind,
      checks: habit?.checks ?? [],
      days: quit ? ALL_DAYS : days,
      period: quit ? 'livre' : period,
      time: quit ? '' : time,
      cue: quit ? '' : cue.trim().replace(/^depois de\s+/i, ''),
      target,
      slips: habit?.slips ?? [],
      pauses: habit?.pauses ?? [],
      archivedAt: habit?.archivedAt ?? null,
      // M76: virou ritual (ou nasceu ritual) entra no automático; deixou de ser, sai. Editar não muda a escolha.
      auto: habit?.kind === kind ? habit.auto : autoSpans(habit?.auto ?? [], kind === 'ritual' && !(habit && healthLinked(data, habit.id)), todayISO()),
      autoChecks: habit?.autoChecks ?? [],
      startDate: quit ? startDate || todayISO() : (habit?.startDate ?? todayISO()),
      goal: goalN,
      unit: goalN !== null ? unit.trim() : '',
      step: stepN,
      amounts: habit?.amounts ?? {},
      attrs,
      link: quit ? '' : link,
      createdAt: habit?.createdAt ?? new Date().toISOString(),
      // M53.3: dia acrescentado agora só conta daqui para a frente nas sugestões.
      ...(habit && !quit ? { daysFrom: { ...habit.daysFrom, ...Object.fromEntries(days.filter((x) => !habit.days.includes(x)).map((x) => [x, todayISO()])) } } : {}),
    };
    update(upsert('habits', h));
    onClose();
  }

  const placeholder = kind === 'ritual' ? 'Ex.: Usar fio dental, dormir às 23h' : kind === 'construir' ? 'Ex.: Ler 10 páginas, academia' : 'Ex.: Refrigerante, celular antes de dormir';

  return (
    <Sheet
      title={habit ? 'Editar' : 'Novo em Corpo e mente'}
      onClose={onClose}
      footer={
        <>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn primary block" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      {!habit && (
        <div className="option-cards" role="radiogroup" aria-label="Tipo">
          {(Object.keys(KIND_INFO) as HabitKind[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={kind === k} className={`option-card${kind === k ? ' on' : ''}`} onClick={() => setKind(k)}>
              <span className="opt-icon">
                <Icon name={KIND_ICON[k]} />
              </span>
              <strong>{KIND_INFO[k].label}</strong>
              <span className="muted">{KIND_INFO[k].hint}</span>
            </button>
          ))}
        </div>
      )}
      <Field label="Nome">
        <input
          className="input"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!attrsTouched) setAttrs(suggestAttributes(e.target.value));
          }}
          placeholder={placeholder}
          autoFocus={!habit}
        />
      </Field>

      {journeyOpen && (
        <div className="field">
          <span className="field-label">Treina quais atributos?</span>
          <div className="attr-grid" role="group" aria-label="Atributos">
            {ATTRIBUTES.map((a) => {
              const on = attrs.includes(a.code);
              return (
                <button
                  key={a.code}
                  type="button"
                  aria-pressed={on}
                  className={`attr-chip${on ? ' on' : ''}`}
                  style={on ? { borderColor: a.color } : undefined}
                  onClick={() => {
                    setAttrsTouched(true);
                    setAttrs((cur) => (cur.includes(a.code) ? cur.filter((x) => x !== a.code) : [...cur, a.code]));
                  }}
                >
                  <span className="attr-code" style={{ color: a.color }}>
                    {a.code}
                  </span>
                  {a.name}
                </button>
              );
            })}
          </div>
          <span className="field-hint">{attrsTouched ? 'Usados pela Jornada para evoluir o seu personagem.' : 'Sugeridos pelo nome — toque para trocar.'}</span>
        </div>
      )}

      {quit ? (
        <Field label="Sem desde" hint="O contador de dias começa aqui.">
          <input type="date" className="input" value={startDate} max={todayISO()} onChange={(e) => setStartDate(e.target.value)} />
        </Field>
      ) : (
        <>
          <div className="field">
            <span className="field-label">Dias da semana</span>
            <div className="weekday-picker" role="group" aria-label="Dias da semana">
              {WEEKDAYS.map((w, i) => (
                <button key={w} type="button" className={days.includes(i) ? 'on' : ''} aria-pressed={days.includes(i)} aria-label={w} onClick={() => toggleDay(i)}>
                  {w.charAt(0)}
                </button>
              ))}
            </div>
            <Chips
              label="Atalhos de dias"
              value={null}
              onChange={(v) => setDays(v === 'todos' ? ALL_DAYS : v === 'uteis' ? [1, 2, 3, 4, 5] : [0, 6])}
              options={[
                { value: 'todos', label: 'Todos os dias' },
                { value: 'uteis', label: 'Dias úteis' },
                { value: 'fds', label: 'Fins de semana' },
              ]}
            />
          </div>
          <div className="toggle-row">
            <div>
              <strong>Meta com quantidade</strong>
              <span className="muted small">Ex.: 2.000 ml de água, 10 páginas, 30 minutos.</span>
            </div>
            <Toggle checked={hasGoal} onChange={setHasGoal} label="Meta com quantidade" />
          </div>
          {hasGoal && (
            <>
              <div className="form-row">
                <Field label="Meta por dia">
                  <input className="input" inputMode="decimal" value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="2000" />
                </Field>
                <Field label="Cada toque soma">
                  <input className="input" inputMode="decimal" value={step} onChange={(e) => setStep(e.target.value)} placeholder="250" />
                </Field>
              </div>
              <div className="field">
                <span className="field-label">Unidade</span>
                <input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="ml, páginas, minutos…" />
                <Chips label="Unidades comuns" value={unit} onChange={setUnit} options={['ml', 'copos', 'páginas', 'minutos', 'passos', 'vezes'].map((u) => ({ value: u, label: u }))} />
              </div>
            </>
          )}
          <div className="field">
            <span className="field-label">Ligado a uma prática (opcional)</span>
            <Chips label="Prática ligada" value={link.split(':')[0]} onChange={(v) => setLink(v === link.split(':')[0] ? link : v)} options={HABIT_LINKS} />
            <span className="field-hint">
              {link === 'estudos'
                ? 'Com 10 min de Foco, um tópico concluído ou um estudo marcado na Semana, este hábito é marcado sozinho.'
                : 'Ao concluir a prática (abas Mente ou Treino), este hábito é marcado sozinho.'}
            </span>
          </div>
          <div className="field">
            <span className="field-label">Período</span>
            <Chips label="Período" value={period} onChange={setPeriod} options={PERIODS.map((p) => ({ value: p.id, label: p.label }))} />
          </div>
          <Field label="Horário (opcional)" hint="Para rotinas com hora certa, como dormir às 23h.">
            <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
          <Field label="Gatilho (opcional)" hint="Prenda a rotina a algo que você já faz.">
            <div className="prefix-input">
              <span>Depois de</span>
              <input className="input" value={cue} onChange={(e) => setCue(e.target.value)} placeholder="escovar os dentes" />
            </div>
          </Field>
          {kind === 'construir' && (
            <div className="field">
              <span className="field-label">Meta para virar ritual</span>
              <Chips label="Meta" value={String(target)} onChange={(v) => setTarget(Number(v))} options={TARGETS.map((t) => ({ value: String(t), label: `${t} dias` }))} />
              <span className="field-hint">Em média, um hábito novo leva cerca de 66 dias para ficar automático.</span>
            </div>
          )}
          {habit && (
            <div className="field">
              <span className="field-label">Tipo</span>
              <Chips
                label="Tipo"
                value={kind}
                onChange={setKind}
                options={[
                  { value: 'ritual', label: 'Ritual' },
                  { value: 'construir', label: 'Hábito em construção' },
                ]}
              />
            </div>
          )}
          {kind === 'ritual' && habit?.kind !== 'ritual' && (
            <p className="muted small">
              Ritual fica <strong>no automático</strong>: conta como feito, sem marcar, e a Revisão semanal confere se ainda está firme. Prefere marcar? Abra o ritual e ligue "Marcar todo dia".
            </p>
          )}
          <p className="muted small">Dias fora da rotina não quebram a sequência.</p>
        </>
      )}

      <div className="field">
        <span className="field-label">Cor</span>
        <div className="swatches" role="radiogroup" aria-label="Cor">
          {HABIT_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Cor ${c}`} className={`swatch${color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setColor(c)}>
              {color === c && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
