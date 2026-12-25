/**
 * E79, sessão 2: hábitos que a Saúde marca sozinha (parte do M64).
 * - "Seguir a dieta": o dia todo respondido, com no máximo 1 refeição fora de "Segui".
 * - "Dormir no horário": deitou até o horário do hábito (ou o de Você), com 15 minutos de tolerância.
 *   Nos dias de um plano de sono (M64), vale a hora de deitar do plano.
 *   Vale para o dia em que a noite começou, mesmo deitando depois da meia-noite.
 * A gravação (`umaVez.ts`) passa por aqui. Só mexe no hábito quando o registro muda de lado:
 * o que a pessoa marcou ou desmarcou à mão no hábito continua valendo.
 */
import type { AppData, Habit } from './types.ts';
import { healthLinked, isArchived, setAuto } from './habits.ts';
import { mealsOf } from './dieta.ts';
import { planBed } from './planoSono.ts';
import { wakeDayOpen } from './saude.ts';
import { addDays } from './utils.ts';

/** Exceções aceitas no dia (Em parte ou Fugi). */
export const DIET_SLIPS = 1;
/** Tolerância para deitar (minutos). */
export const SLEEP_SLACK = 15;

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

// ---------- As duas regras ----------

/** Dieta seguida no dia: todas as refeições respondidas e no máximo 1 exceção. */
export function dietKept(d: Pick<AppData, 'health'>, day: string): boolean {
  const meals = mealsOf(d, day)?.meals ?? [];
  const marks = meals.map((m) => d.health.diet.log[day]?.[m.id]?.mark);
  const kept = marks.filter((m) => m === 'segui').length;
  return kept > 0 && marks.every((m) => m !== undefined) && meals.length - kept <= DIET_SLIPS;
}

/** Deitou até o horário? A conta dá a volta na meia-noite: 23:50 é antes de 00:00. */
export function bedOnTime(bed: string, target: string): boolean {
  const late = ((toMin(bed) - toMin(target) + 720 + 1440) % 1440) - 720;
  return late <= SLEEP_SLACK;
}

/** Hora de deitar que vale para o hábito: a dele, ou a de Você. */
export const bedTarget = (d: Pick<AppData, 'profile'>, h: Pick<Habit, 'time'>): string => (HHMM.test(h.time) ? h.time : d.profile.sleep);

/** A hora que vale para a noite que termina em `wake`: a do plano de sono, se houver, ou a do hábito. */
export const nightTarget = (d: Pick<AppData, 'health' | 'profile'>, h: Pick<Habit, 'time'>, wake: string): string => planBed(d, wake) ?? bedTarget(d, h);

/** A noite que termina em `wake` começou no horário? Vale já no "Vou dormir". */
function nightOnTime(d: AppData, wake: string, target: string): boolean {
  const open = d.health.sleepOpen;
  const bed = d.health.sleep[wake]?.bed ?? (open && wakeDayOpen(open) === wake ? open.bed : null);
  return bed !== null && bedOnTime(bed, target);
}

// ---------- Hábitos ligados ----------

const active = (d: Pick<AppData, 'habits'>, id: string | null): Habit | null => (id && d.habits.find((h) => h.id === id && !isArchived(h))) || null;

export const dietHabit = (d: Pick<AppData, 'health' | 'habits'>) => active(d, d.health.dietHabitId);
export const sleepHabit = (d: Pick<AppData, 'health' | 'habits'>) => active(d, d.health.sleepHabitId);

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const free = (d: Pick<AppData, 'health' | 'habits'>, ok: (name: string) => boolean) =>
  d.habits.find((h) => !isArchived(h) && h.goal === null && h.kind !== 'abandonar' && !h.link && !healthLinked(d, h.id) && ok(plain(h.name))) ?? null;

/** Hábito que parece ser o da dieta (para oferecer a ligação). */
export const dietCandidate = (d: Pick<AppData, 'health' | 'habits'>) => free(d, (n) => /\bdieta\b|plano alimentar|reeducacao alimentar/.test(n));
/** Hábito que parece ser a hora de deitar. "Ler antes de dormir" e "Dormir 8 horas" são outra coisa. */
export const sleepCandidate = (d: Pick<AppData, 'health' | 'habits'>) => free(d, (n) => /^(ir )?(dormir|deitar)\b|^ir para a cama\b/.test(n) && !/^(ir )?dormir (pelo menos |mais de )?\d+ ?h/.test(n));

function put(d: AppData, id: string, days: string[], on: boolean): AppData {
  const h = d.habits.find((x) => x.id === id);
  const change = h ? days.filter((day) => h.checks.includes(day) !== on) : [];
  if (!h || !change.length) return d;
  const checks = on ? [...h.checks, ...change].sort() : h.checks.filter((c) => !change.includes(c));
  return { ...d, habits: d.habits.map((x) => (x.id === id ? { ...x, checks } : x)) };
}

/** Desde quando os registros antigos valem ao ligar: o dia em que o hábito foi criado. */
const since = (h: Habit | null) => h?.createdAt.slice(0, 10) ?? '';

/** Liga (ou desliga, com null) o hábito da dieta e já marca os dias seguidos desde que ele existe. */
export function linkDietHabit(id: string | null) {
  return (d: AppData): AppData => {
    const next: AppData = { ...d, health: { ...d.health, dietHabitId: id } };
    const h = dietHabit(next);
    if (!h) return next;
    return put(setAuto(h.id, false)(next), h.id, Object.keys(d.health.diet.log).filter((day) => day >= since(h) && dietKept(d, day)), true);
  };
}

/** Liga (ou desliga, com null) o hábito de dormir no horário e já marca as noites no horário desde que ele existe. */
export function linkSleepHabit(id: string | null) {
  return (d: AppData): AppData => {
    const next: AppData = { ...d, health: { ...d.health, sleepHabitId: id } };
    const h = sleepHabit(next);
    if (!h) return next;
    const nights = Object.keys(d.health.sleep).filter((wake) => nightOnTime(d, wake, nightTarget(d, h, wake))).map((wake) => addDays(wake, -1));
    return put(setAuto(h.id, false)(next), h.id, nights.filter((day) => day >= since(h)), true);
  };
}

// ---------- A cada gravação ----------

/** Dias em que o valor mudou entre os dois registros. */
const changed = <T>(a: Record<string, T>, b: Record<string, T>): string[] => (a === b ? [] : [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]));

/** Leva a dieta e a hora de deitar para os hábitos ligados. Sem mudança, devolve o próprio `next`. */
export function syncHealthHabits(prev: AppData, next: AppData): AppData {
  const a = prev.health;
  const b = next.health;
  if (a === b) return next;
  let d = next;
  const diet = dietHabit(next);
  if (diet) {
    for (const day of new Set([...changed(a.diet.log, b.diet.log), ...changed(a.diet.dayVariant, b.diet.dayVariant)])) {
      const now = dietKept(next, day);
      if (now !== dietKept(prev, day)) d = put(d, diet.id, [day], now);
    }
  }
  const sleep = sleepHabit(next);
  if (sleep) {
    const nights = new Set(changed(a.sleep, b.sleep));
    if (a.sleepOpen !== b.sleepOpen) for (const o of [a.sleepOpen, b.sleepOpen]) if (o) nights.add(wakeDayOpen(o));
    for (const wake of nights) {
      const target = nightTarget(next, sleep, wake);
      const now = nightOnTime(next, wake, target);
      if (now !== nightOnTime(prev, wake, target)) d = put(d, sleep.id, [addDays(wake, -1)], now);
    }
  }
  return d;
}
