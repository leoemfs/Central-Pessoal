/**
 * M64: meta de sono do dia e plano de sono (regras puras).
 * - O dia do sono é o mesmo do resto do app: a noite em que se acordou nele mais os cochilos dele.
 * - Meta: a de cada dia (`health.sleepGoal`); nos dias de um plano, vale o total do plano.
 * - Plano: nome, primeira noite, quantos dias, faixas (noite, cochilo, outro sono) e observação. Um por vez.
 *   Começa na noite de `start`; conta os `days` dias seguintes (os dias em que se acorda).
 * O app só registra e compara: nada de diagnóstico.
 */
import type { AppData, SleepBand, SleepBandKind, SleepPlan } from './types.ts';
import { diffDays } from './habits.ts';
import { cleanPlan, napMinutes, sleepMinutes, wakeDayOpen } from './saude.ts';
import { addDays } from './utils.ts';

type H = Pick<AppData, 'health'>;

export const BAND_KINDS: { id: SleepBandKind; label: string; short: string }[] = [
  { id: 'noite', label: 'Sono noturno', short: 'Noite' },
  { id: 'cochilo', label: 'Cochilo', short: 'Cochilo' },
  { id: 'outro', label: 'Outro sono', short: 'Outro' },
];
export const bandLabel = (k: SleepBandKind) => BAND_KINDS.find((x) => x.id === k)!.label;

/** Quanto muda cada toque na meta, e os limites (minutos). */
export const GOAL_STEP = 30;
export const GOAL_MIN = 3 * 60;
export const GOAL_MAX = 14 * 60;
/** O aviso da faixa aparece meia hora antes. */
export const BAND_LEAD = 30;
/** Depois de 3 horas da hora de deitar, o aviso da noite sai sozinho. */
const NIGHT_LATE = 180;

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

// ---------- O plano ----------

export const bandMinutes = (b: Pick<SleepBand, 'start' | 'end'>) => sleepMinutes({ bed: b.start, wake: b.end });
/** Total programado por dia. */
export const planTotal = (p: Pick<SleepPlan, 'bands'>) => p.bands.reduce((s, b) => s + bandMinutes(b), 0);
/** Primeiro e último dia que contam (os dias em que se acorda). */
export const planFirst = (p: Pick<SleepPlan, 'start'>) => addDays(p.start, 1);
export const planLast = (p: Pick<SleepPlan, 'start' | 'days'>) => addDays(p.start, p.days);
export const planOver = (p: SleepPlan, today: string) => p.ended || today > planLast(p);
/** "dia 3 de 10"; 0 = ainda não começou a contar. */
export const planDay = (p: SleepPlan, today: string) => Math.min(p.days, Math.max(0, diffDays(p.start, today)));

/** O plano em andamento (ou marcado para começar). Só existe um por vez. */
export const currentPlan = (d: H, today: string): SleepPlan | null => d.health.sleepPlans.find((p) => !planOver(p, today)) ?? null;
/** Os que já acabaram, do mais novo ao mais antigo. */
export const pastPlans = (d: H, today: string): SleepPlan[] => d.health.sleepPlans.filter((p) => planOver(p, today)).sort((a, b) => b.start.localeCompare(a.start));
/** O plano que acabou e cujo resultado a pessoa ainda não viu. */
export const planToSee = (d: H, today: string): SleepPlan | null => pastPlans(d, today).find((p) => !p.seen) ?? null;

/** O plano que vale para o dia (também nos dias que já passaram). */
export const planOn = (d: H, day: string): SleepPlan | null => d.health.sleepPlans.find((p) => day >= planFirst(p) && day <= planLast(p)) ?? null;

/** Hora de deitar do plano para a noite que termina em `wake`. */
export const planBed = (d: H, wake: string): string | null => planOn(d, wake)?.bands.find((b) => b.kind === 'noite')?.start ?? null;

/** Duas faixas no mesmo horário? */
export function bandsClash(bands: SleepBand[]): boolean {
  return bands.some((a, i) =>
    bands.slice(i + 1).some((b) => {
      const s = toMin(a.start);
      const t = toMin(b.start);
      return [-1440, 0, 1440].some((k) => s < t + k + bandMinutes(b) && t + k < s + bandMinutes(a));
    }),
  );
}

/** Plano novo: começa hoje à noite, 10 dias, com os horários de Você (ou 23:00 às 07:00). */
export function newSleepPlan(id: string, today: string, now: string, profile: { sleep: string; wake: string }): SleepPlan {
  const ok = (t: string, base: string) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(t) ? t : base);
  return { id, name: '', start: today, days: 10, bands: [{ kind: 'noite', start: ok(profile.sleep, '23:00'), end: ok(profile.wake, '07:00') }], note: '', ended: false, seen: false, createdAt: now };
}

/** Repetir: o mesmo plano, começando hoje à noite. */
export const repeatPlan = (p: SleepPlan, id: string, today: string, now: string): SleepPlan => ({ ...p, id, start: today, bands: p.bands.map((b) => ({ ...b })), ended: false, seen: false, createdAt: now });

const setPlans = (d: AppData, sleepPlans: SleepPlan[]): AppData => ({ ...d, health: { ...d.health, sleepPlans } });

export function saveSleepPlan(p: SleepPlan) {
  return (d: AppData): AppData => {
    const plan = cleanPlan(p);
    if (!plan) return d;
    const has = d.health.sleepPlans.some((x) => x.id === plan.id);
    return setPlans(d, has ? d.health.sleepPlans.map((x) => (x.id === plan.id ? plan : x)) : [plan, ...d.health.sleepPlans]);
  };
}

/** Apaga só o plano: as noites e os cochilos anotados ficam. */
export const removeSleepPlan = (id: string) => (d: AppData): AppData => setPlans(d, d.health.sleepPlans.filter((p) => p.id !== id));

/** Encerra hoje: ficam os dias que já contaram. Se nenhum contou, o plano sai. */
export function endSleepPlan(id: string, today: string) {
  return (d: AppData): AppData => {
    const p = d.health.sleepPlans.find((x) => x.id === id);
    if (!p || planOver(p, today)) return d;
    const days = diffDays(p.start, today);
    return days < 1 ? removeSleepPlan(id)(d) : setPlans(d, d.health.sleepPlans.map((x) => (x.id === id ? { ...x, days, ended: true } : x)));
  };
}

/** "Entendi": o resultado sai do Hoje e fica no Progresso. */
export const seeSleepPlan = (id: string) => (d: AppData): AppData => setPlans(d, d.health.sleepPlans.map((p) => (p.id === id ? { ...p, seen: true } : p)));

// ---------- Meta do dia ----------

export function setSleepGoal(min: number) {
  return (d: AppData): AppData => ({ ...d, health: { ...d.health, sleepGoal: Math.min(GOAL_MAX, Math.max(GOAL_MIN, Math.round(min))) } });
}

/** Meta de sono do dia: a do plano, nos dias dele; senão, a de sempre. */
export function sleepGoalOn(d: H, day: string): number {
  const p = planOn(d, day);
  return p ? planTotal(p) : d.health.sleepGoal;
}

/** Quanto dormiu no dia: a noite em que acordou nele mais os cochilos. */
export function sleptOn(d: H, day: string): { night: number; naps: number; total: number } {
  const s = d.health.sleep[day];
  const night = s ? sleepMinutes(s) : 0;
  const naps = napMinutes(d, day);
  return { night, naps, total: night + naps };
}

// ---------- Planejado × registrado ----------

export interface PlanRow {
  day: string;
  night: number;
  naps: number;
  total: number;
  met: boolean;
}

export interface PlanResult {
  planned: number;
  /** Do mais novo ao mais antigo; dias futuros fora. */
  rows: PlanRow[];
  /** Dias com alguma coisa anotada, a média deles e quantos bateram a meta. */
  logged: number;
  average: number | null;
  met: number;
}

/** Compara o plano com o que foi anotado. Enquanto o plano corre, o dia de hoje só entra na conta quando bate a meta (ainda pode ter cochilo). */
export function planResult(d: H, p: SleepPlan, today: string): PlanResult {
  const planned = planTotal(p);
  const last = planLast(p) < today ? planLast(p) : today;
  const rows: PlanRow[] = [];
  for (let day = last; day >= planFirst(p); day = addDays(day, -1)) {
    const x = sleptOn(d, day);
    rows.push({ day, ...x, met: x.total >= planned });
  }
  const count = rows.filter((r) => r.total > 0 && (r.day !== today || r.met || planOver(p, today)));
  return { planned, rows, logged: count.length, average: count.length ? Math.round(count.reduce((s, r) => s + r.total, 0) / count.length) : null, met: count.filter((r) => r.met).length };
}

// ---------- Avisos na hora ----------

/** A noite que começa de noite (23:30) cai na véspera do dia em que se acorda; a que começa de madrugada (00:30), no próprio dia. */
const evening = (b: SleepBand) => b.kind === 'noite' && b.start >= '12:00';

/** Faixas que começam no dia, em ordem de hora. */
export function bandsOn(p: SleepPlan, day: string): SleepBand[] {
  return p.bands
    .filter((b) => (evening(b) ? day >= p.start && day < planLast(p) : day >= planFirst(p) && day <= planLast(p)))
    .sort((a, b) => a.start.localeCompare(b.start));
}

/** A faixa já foi feita? Noite: deitou ou registrou. Cochilo: há tantos cochilos no dia quantos já deviam ter havido. */
function bandDone(d: H, p: SleepPlan, b: SleepBand, day: string): boolean {
  if (b.kind === 'noite') {
    const wake = evening(b) ? addDays(day, 1) : day;
    const open = d.health.sleepOpen;
    return !!d.health.sleep[wake] || (!!open && wakeDayOpen(open) === wake);
  }
  const turn = bandsOn(p, day).filter((x) => x.kind !== 'noite').indexOf(b);
  return (d.health.naps[day]?.length ?? 0) + (d.health.napOpen?.date === day ? 1 : 0) > turn;
}

/** Faixas do dia que ainda faltam (para o Google Agenda). */
export function bandsLeft(d: H, day: string, today: string): SleepBand[] {
  const p = currentPlan(d, today);
  return p ? bandsOn(p, day).filter((b) => !bandDone(d, p, b, day)) : [];
}

/** A faixa da vez: de meia hora antes até acabar (a noite, até 3 horas depois), se ainda não foi feita. */
export function bandDue(d: H, today: string, now: string): { plan: SleepPlan; band: SleepBand; day: string } | null {
  const plan = currentPlan(d, today);
  if (!plan) return null;
  let due: { plan: SleepPlan; band: SleepBand; day: string } | null = null;
  for (const k of [-1, 0, 1]) {
    const day = addDays(today, k);
    for (const band of bandsOn(plan, day)) {
      const at = toMin(band.start) + k * 1440;
      const until = at + (band.kind === 'noite' ? Math.min(NIGHT_LATE, bandMinutes(band)) : bandMinutes(band));
      const n = toMin(now);
      if (n >= at - BAND_LEAD && n < until && !bandDone(d, plan, band, day)) due = { plan, band, day };
    }
  }
  return due;
}

/** "Deitar às 23:30" · "Cochilo às 18:00" · "Dormir às 05:00". */
export const bandTitle = (b: SleepBand) => `${b.kind === 'noite' ? 'Deitar' : b.kind === 'cochilo' ? 'Cochilo' : 'Dormir'} às ${b.start}`;
