import { useState } from 'react';
import { useStore } from '../store';
import type { SleepBand, SleepBandKind, SleepPlan } from '../types';
import { fmtDuration, fmtNap, PLAN_MAX_BANDS, PLAN_MAX_DAYS, SLEEP_MAX, SLEEP_MIN } from '../saude';
import {
  BAND_KINDS, bandLabel, bandMinutes, bandsClash, currentPlan, endSleepPlan, GOAL_MAX, GOAL_MIN, GOAL_STEP, newSleepPlan, pastPlans, planDay, planFirst, planLast, planOver, planResult, planToSee, planTotal,
  removeSleepPlan, repeatPlan, saveSleepPlan, seeSleepPlan, setSleepGoal, sleepGoalOn, sleptOn,
} from '../planoSono';
import { formatDate, relativeDay, todayISO, uid } from '../utils';
import { Chips, Field, Icon, notify, Pill, Progress, Sheet } from '../ui';

/**
 * M64: meta de sono do dia (noite + cochilos na mesma barra) e plano de sono.
 * No Hoje de Corpo e mente: a barra dentro do cartão Sono, o cartão do plano e a meta no fim da tela.
 * O + › Plano de sono cria; os planos que acabaram ficam em Progresso › Saúde.
 */

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const short = (day: string) => formatDate(day, { day: '2-digit', month: '2-digit' });
/** "24/12 a 03/01": da primeira noite à última manhã. */
const period = (p: SleepPlan) => `${short(p.start)} a ${short(planLast(p))}`;
const BAND_ICON = { noite: 'moon', cochilo: 'sun', outro: 'clock' } as const;

/** A meta de sono do dia, que enche com a noite e os cochilos. */
export function SleepBar({ day }: { day: string }) {
  const { data } = useStore();
  const goal = sleepGoalOn(data, day);
  const { night, naps, total } = sleptOn(data, day);
  return (
    <div className="sleep-goal" role="group" aria-label={`Meta de sono: ${fmtDuration(total)} de ${fmtDuration(goal)}`}>
      <div className="water-now">
        <span className="tabular"><strong>{fmtDuration(total)}</strong> de {fmtDuration(goal)}</span>
        {total >= goal && <Pill tone="green">✓ meta batida</Pill>}
      </div>
      <Progress pct={(total / goal) * 100} />
      {naps > 0 && <span className="muted small tabular">{night ? `noite ${fmtDuration(night)} + ` : ''}cochilo {fmtNap(naps)}</span>}
    </div>
  );
}

function BandList({ bands }: { bands: SleepBand[] }) {
  return (
    <ul className="list sleep-bands">
      {bands.map((b, i) => (
        <li key={i} className="row">
          <span className="tile-icon small"><Icon name={BAND_ICON[b.kind]} size={18} /></span>
          <span className="row-body">{bandLabel(b.kind)}</span>
          <span className="tabular small">{b.start} → {b.end} <span className="muted">· {fmtNap(bandMinutes(b))}</span></span>
        </li>
      ))}
    </ul>
  );
}

/** O plano no Hoje: em andamento, para começar, ou o resultado de um que acabou. */
export function SleepPlanCard({ onEdit }: { onEdit: (p: SleepPlan) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [result, setResult] = useState<string | null>(null);
  const now = currentPlan(data, today);
  const p = now ?? planToSee(data, today);
  if (!p) return null;
  const r = planResult(data, p, today);
  const day = planDay(p, today);
  return (
    <section className="card sleep-plan" aria-label="Plano de sono">
      <div className="card-head">
        <h2><Icon name="moon" size={18} /> Plano de sono</h2>
        <Pill tone={now ? 'green' : 'gray'}>{!now ? 'acabou' : day ? `dia ${day} de ${p.days}` : p.start === today ? 'começa hoje' : `começa ${relativeDay(p.start).toLowerCase()}`}</Pill>
      </div>
      <div>
        <strong>{p.name}</strong>
        <div className="muted small tabular">{period(p)} · {plural(p.days, 'dia', 'dias')}</div>
      </div>
      {now ? (
        <>
          <BandList bands={p.bands} />
          <p className="small">Total programado: <strong className="sleep-total tabular">{fmtDuration(r.planned)} por dia</strong></p>
          {p.note && <p className="muted small sleep-note">{p.note}</p>}
          {r.average !== null && <p className="small tabular">Até agora: média de <strong>{fmtDuration(r.average)}</strong> · meta em {r.met} de {plural(r.logged, 'dia', 'dias')}</p>}
          <div className="btn-row">
            {r.logged > 0 && <button type="button" className="btn soft" onClick={() => setResult(p.id)}>Dia a dia</button>}
            <button type="button" className="btn soft" onClick={() => onEdit(p)}><Icon name="edit" size={16} /> Editar</button>
          </div>
        </>
      ) : (
        <>
          <ResultLines p={p} />
          <div className="btn-row">
            <button type="button" className="btn soft" onClick={() => setResult(p.id)}>Dia a dia</button>
            <button type="button" className="btn primary" onClick={() => { update(seeSleepPlan(p.id)); notify('Plano guardado', 'O resultado fica em Progresso › Saúde.', { action: { label: 'Desfazer', fn: () => update(saveSleepPlan(p)) } }); }}>Entendi</button>
          </div>
        </>
      )}
      {result && <PlanResultSheet id={result} onClose={() => setResult(null)} onEdit={onEdit} />}
    </section>
  );
}

/** Planejado × registrado, em duas linhas. */
function ResultLines({ p }: { p: SleepPlan }) {
  const { data } = useStore();
  const r = planResult(data, p, todayISO());
  return (
    <>
      <div className="sleep-vs">
        <span><span className="muted small">Planejado</span><strong className="tabular">{fmtDuration(r.planned)}</strong></span>
        <span><span className="muted small">Registrado</span><strong className="tabular">{r.average === null ? '—' : fmtDuration(r.average)}</strong></span>
      </div>
      <p className="muted small tabular">
        {r.average === null ? 'Nada foi anotado nos dias do plano.' : `Média por dia, em ${plural(r.logged, 'dia anotado', 'dias anotados')} de ${p.days}. Meta em ${plural(r.met, 'dia', 'dias')}.`}
      </p>
    </>
  );
}

/** O plano por dentro: o que foi planejado, o que foi anotado e cada dia. */
function PlanResultSheet({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: (p: SleepPlan) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const p = data.health.sleepPlans.find((x) => x.id === id);
  if (!p) return null;
  const r = planResult(data, p, today);
  const over = planOver(p, today);
  return (
    <Sheet title={p.name} onClose={onClose}>
      <span className="muted small tabular">{period(p)} · {plural(p.days, 'dia', 'dias')}{p.ended ? ' · encerrado antes' : ''}</span>
      <ResultLines p={p} />
      <BandList bands={p.bands} />
      {p.note && <p className="muted small sleep-note">{p.note}</p>}
      <span className="field-label">Dia a dia</span>
      <ul className="list">
        {r.rows.map((x) => (
          <li key={x.day} className="row">
            <span className="row-body">
              <span className="row-title">{relativeDay(x.day)}</span>
              <span className="row-meta tabular">{x.total ? [x.night ? `noite ${fmtDuration(x.night)}` : '', x.naps ? `cochilo ${fmtNap(x.naps)}` : ''].filter(Boolean).join(' + ') : 'nada anotado'}</span>
            </span>
            <strong className={`tabular${x.met ? ' sleep-total' : ''}`}>{x.total ? fmtDuration(x.total) : '—'}{x.met ? ' ✓' : ''}</strong>
          </li>
        ))}
      </ul>
      <p className="muted small">Cada dia soma a noite em que você acordou nele e os cochilos. Para corrigir, toque no dia em Progresso › Saúde.</p>
      {over && (
        <div className="btn-row">
          {!currentPlan(data, today) && <button type="button" className="btn soft" onClick={() => { onEdit(repeatPlan(p, uid(), today, new Date().toISOString())); onClose(); }}>Repetir</button>}
          <button type="button" className="btn soft danger" onClick={() => { update(removeSleepPlan(p.id)); notify('Plano excluído', 'As noites e os cochilos anotados continuam.', { action: { label: 'Desfazer', fn: () => update(saveSleepPlan(p)) } }); onClose(); }}>Excluir</button>
        </div>
      )}
    </Sheet>
  );
}

/** Progresso › Saúde: os planos que já acabaram. */
export function PastSleepPlans({ onEdit }: { onEdit: (p: SleepPlan) => void }) {
  const { data } = useStore();
  const today = todayISO();
  const [open, setOpen] = useState<string | null>(null);
  const list = pastPlans(data, today);
  if (!list.length) return null;
  return (
    <section className="card" aria-label="Planos de sono">
      <div className="card-head"><h2>Planos de sono</h2></div>
      <ul className="list">
        {list.map((p) => {
          const r = planResult(data, p, today);
          return (
            <li key={p.id}>
              <button type="button" className="row" onClick={() => setOpen(p.id)}>
                <span className="tile-icon small"><Icon name="moon" size={18} /></span>
                <span className="row-body">
                  <span className="row-title">{p.name}</span>
                  <span className="row-meta tabular">{period(p)} · planejado {fmtDuration(r.planned)} · registrado {r.average === null ? '—' : fmtDuration(r.average)}</span>
                </span>
                <Icon name="right" size={16} />
              </button>
            </li>
          );
        })}
      </ul>
      {open && <PlanResultSheet id={open} onClose={() => setOpen(null)} onEdit={onEdit} />}
    </section>
  );
}

/** Meta de sono por dia, no fim do Hoje (ao lado da meta de água). */
export function SleepGoal() {
  const { data, update } = useStore();
  const today = todayISO();
  const p = currentPlan(data, today);
  const goal = data.health.sleepGoal;
  return (
    <section className="card" aria-label="Meta de sono">
      <div className="card-head"><h2>Meta de sono</h2></div>
      <div className="med-cycle">
        <span>Por dia</span>
        <div className="qty-adjust med-days">
          <button type="button" aria-label="Meta de sono: menos 30 minutos" disabled={goal <= GOAL_MIN} onClick={() => update(setSleepGoal(goal - GOAL_STEP))}>−</button>
          <span className="tabular">{fmtDuration(goal)}</span>
          <button type="button" aria-label="Meta de sono: mais 30 minutos" disabled={goal >= GOAL_MAX} onClick={() => update(setSleepGoal(goal + GOAL_STEP))}>+</button>
        </div>
      </div>
      <p className="muted small">
        A noite e os cochilos enchem a mesma barra. O recomendado para adultos é de {SLEEP_MIN / 60} a {SLEEP_MAX / 60} horas.{' '}
        {p ? <>Nos dias do plano <strong>{p.name}</strong>, vale a dele: {fmtDuration(planTotal(p))}.</> : 'Para programar horários por alguns dias, use o + › Plano de sono.'}
      </p>
    </section>
  );
}

/** Criar ou mudar um plano: nome, primeira noite, quantos dias, faixas e observação. */
export function SleepPlanSheet({ initial, onClose }: { initial: SleepPlan; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [p, setP] = useState<SleepPlan>(initial);
  const isNew = !data.health.sleepPlans.some((x) => x.id === p.id);
  const setBand = (i: number, patch: Partial<SleepBand>) => setP({ ...p, bands: p.bands.map((b, j) => (j === i ? { ...b, ...patch } : b)) });
  const total = planTotal(p);
  const clash = bandsClash(p.bands);
  const empty = p.bands.some((b) => b.start === b.end);
  const days = (n: number) => setP({ ...p, days: Math.min(PLAN_MAX_DAYS, Math.max(1, n)) });
  const error = empty ? 'Uma faixa começa e termina na mesma hora.' : clash ? 'Duas faixas estão no mesmo horário.' : planLast(p) < today ? 'Este período já passou. Escolha outra data ou mais dias.' : null;
  const save = () => {
    if (error) return notify('Confira o plano', error);
    update(saveSleepPlan(p));
    notify(isNew ? 'Plano criado' : 'Plano salvo', `${fmtDuration(total)} por dia, até ${short(planLast(p))}`);
    onClose();
  };
  const addBand = () => {
    const kind: SleepBandKind = p.bands.some((b) => b.kind === 'noite') ? 'cochilo' : 'noite';
    setP({ ...p, bands: [...p.bands, kind === 'noite' ? { kind, start: '23:00', end: '07:00' } : { kind, start: '14:00', end: '14:30' }] });
  };
  return (
    <Sheet title={isNew ? 'Novo plano de sono' : 'Editar plano de sono'} onClose={onClose} footer={<button type="button" className="btn primary block" onClick={save}>Salvar</button>}>
      <Field label="Nome (opcional)">
        <input className="input" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Ex.: Experimento de 10 dias" />
      </Field>
      <Field label="Primeira noite">
        <input className="input" type="date" value={p.start} onChange={(e) => e.target.value && setP({ ...p, start: e.target.value })} />
      </Field>
      <div className="med-cycle">
        <span>Duração</span>
        <div className="qty-adjust med-days">
          <button type="button" aria-label="Duração: menos um dia" disabled={p.days <= 1} onClick={() => days(p.days - 1)}>−</button>
          <span className="tabular">{plural(p.days, 'dia', 'dias')}</span>
          <button type="button" aria-label="Duração: mais um dia" disabled={p.days >= PLAN_MAX_DAYS} onClick={() => days(p.days + 1)}>+</button>
        </div>
      </div>
      <p className="muted small tabular">Conta de {formatDate(planFirst(p), { weekday: 'short', day: '2-digit', month: '2-digit' })} a {formatDate(planLast(p), { weekday: 'short', day: '2-digit', month: '2-digit' })}, os dias em que você acorda.</p>
      {p.bands.map((b, i) => (
        <div key={i} className="sleep-box">
          <div className="sleep-band-head">
            <Chips<SleepBandKind> label={`Tipo da faixa ${i + 1}`} value={b.kind} onChange={(kind) => setBand(i, { kind })} options={BAND_KINDS.map((k) => ({ value: k.id, label: k.short }))} />
            {p.bands.length > 1 && <button type="button" className="btn ghost small" aria-label={`Tirar a faixa ${i + 1} (${bandLabel(b.kind)})`} onClick={() => setP({ ...p, bands: p.bands.filter((_, j) => j !== i) })}><Icon name="trash" size={16} /></button>}
          </div>
          <div className="sleep-times">
            <Field label="Começa"><input className="input" type="time" value={b.start} onChange={(e) => e.target.value && setBand(i, { start: e.target.value })} /></Field>
            <Field label="Termina"><input className="input" type="time" value={b.end} onChange={(e) => e.target.value && setBand(i, { end: e.target.value })} /></Field>
          </div>
        </div>
      ))}
      {p.bands.length < PLAN_MAX_BANDS && <button type="button" className="btn soft block" onClick={addBand}><Icon name="plus" size={16} /> Outro horário</button>}
      <p className="small">Total programado: <strong className="sleep-total tabular">{fmtDuration(total)} por dia</strong></p>
      {error && <p className="form-error" role="alert">{error}</p>}
      {!error && total < SLEEP_MIN && <p className="muted small">O recomendado para adultos é de {SLEEP_MIN / 60} a {SLEEP_MAX / 60} horas por dia. Para dormir menos que isso por muitos dias, vale falar com um profissional de saúde.</p>}
      <Field label="Observação (opcional)">
        <textarea className="input" rows={2} value={p.note} onChange={(e) => setP({ ...p, note: e.target.value })} placeholder="Ex.: sem café depois das 16h" />
      </Field>
      <p className="muted small">O sino lembra meia hora antes de cada horário. Para receber no celular, use Configurações › Notificações › Plano de sono › Tornar lembrete.</p>
      {!isNew && !planOver(initial, today) && (
        <div className="btn-row">
          {planDay(initial, today) > 0 && <button type="button" className="btn soft" onClick={() => { update(endSleepPlan(p.id, today)); notify('Plano encerrado', 'O resultado está no Hoje.', { action: { label: 'Desfazer', fn: () => update(saveSleepPlan(initial)) } }); onClose(); }}>Encerrar hoje</button>}
          <button type="button" className="btn soft danger" onClick={() => { update(removeSleepPlan(p.id)); notify('Plano excluído', 'As noites e os cochilos anotados continuam.', { action: { label: 'Desfazer', fn: () => update(saveSleepPlan(initial)) } }); onClose(); }}>Excluir</button>
        </div>
      )}
    </Sheet>
  );
}

/** O + › Plano de sono: abre o que está em andamento ou começa um novo. */
export function useSleepPlanSheet() {
  const { data } = useStore();
  const [plan, setPlan] = useState<SleepPlan | null>(null);
  return {
    edit: (p: SleepPlan) => setPlan(p),
    start: () => setPlan(currentPlan(data, todayISO()) ?? newSleepPlan(uid(), todayISO(), new Date().toISOString(), data.profile)),
    sheet: plan && <SleepPlanSheet key={plan.id} initial={plan} onClose={() => setPlan(null)} />,
  };
}
