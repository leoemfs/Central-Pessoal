/**
 * Saúde (N1.1): regras puras de Água e Sono.
 * - Água: se há um hábito de água ligado, o número mora nele (o mesmo anel do Núcleo);
 *   sem hábito ligado, mora em `health.water.days`. Nunca nos dois lugares.
 * - Sono: uma noite por dia em que acordou (hora de dormir, de acordar e como acordou).
 * O app só registra: nada de diagnóstico.
 */
import type { AppData, Habit, HealthData, Nap, SleepBand, SleepEntry, SleepFeel, SleepOpen, SleepPlan } from './types.ts';
import { setAmount, setAuto } from './habits.ts';
import { addDays } from './utils.ts';
import { dietCount, emptyDiet, normalizeDiet, type DietCount } from './dieta.ts';
import { medCount, normalizeMeds, normalizeTaken } from './remedios.ts';
import { emptyBody, normalizeAppts, normalizeBody, normalizeRoutines } from './consultas.ts';

export const WATER_GOAL = 2000;
export const WATER_STEP = 250;

export const FEELS: { id: SleepFeel; label: string }[] = [
  { id: 'bem', label: 'Acordei bem' },
  { id: 'medio', label: 'Mais ou menos' },
  { id: 'cansado', label: 'Cansado' },
];

export function emptyHealth(): HealthData {
  return { appts: [], routines: [], body: emptyBody(), diet: emptyDiet(), meds: [], taken: {}, medsHabitId: null, dietHabitId: null, sleepHabitId: null, water: { goal: WATER_GOAL, step: WATER_STEP, days: {}, habitId: null, asked: false }, sleep: {}, sleepOpen: null, naps: {}, napOpen: null, sleepGoal: SLEEP_MIN, sleepPlans: [] };
}

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;
const posNum = (x: unknown, fallback: number) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : fallback);

/** M64: no máximo quantos dias e quantas faixas tem um plano de sono. */
export const PLAN_MAX_DAYS = 90;
export const PLAN_MAX_BANDS = 6;

/** Plano de sono guardado; sem início ou sem nenhuma faixa válida, não há plano. */
export function cleanPlan(raw: unknown): SleepPlan | null {
  if (!isRec(raw) || typeof raw.id !== 'string' || !raw.id || typeof raw.start !== 'string' || !DAY.test(raw.start)) return null;
  const bands = (Array.isArray(raw.bands) ? raw.bands : [])
    .filter((b): b is SleepBand => isRec(b) && typeof b.start === 'string' && typeof b.end === 'string' && HHMM.test(b.start) && HHMM.test(b.end) && b.start !== b.end)
    .slice(0, PLAN_MAX_BANDS)
    .map((b): SleepBand => ({ kind: b.kind === 'cochilo' || b.kind === 'outro' ? b.kind : 'noite', start: b.start, end: b.end }));
  if (!bands.length) return null;
  return {
    id: raw.id,
    name: (typeof raw.name === 'string' && raw.name.trim()) || 'Plano de sono',
    start: raw.start,
    days: Math.min(PLAN_MAX_DAYS, Math.max(1, Math.round(posNum(raw.days, 10)))),
    bands,
    note: typeof raw.note === 'string' ? raw.note.trim() : '',
    ended: raw.ended === true,
    seen: raw.seen === true,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : '',
  };
}

/** Dados antigos e backups: tudo com valor padrão. */
export function normalizeHealth(raw: unknown): HealthData {
  const base = emptyHealth();
  if (!isRec(raw)) return base;
  const w = isRec(raw.water) ? raw.water : {};
  const days: Record<string, number> = {};
  if (isRec(w.days)) for (const [k, v] of Object.entries(w.days)) if (DAY.test(k) && typeof v === 'number' && Number.isFinite(v) && v > 0) days[k] = v;
  const sleep: Record<string, SleepEntry> = {};
  if (isRec(raw.sleep))
    for (const [k, v] of Object.entries(raw.sleep)) {
      if (!DAY.test(k) || !isRec(v) || typeof v.bed !== 'string' || typeof v.wake !== 'string' || !HHMM.test(v.bed) || !HHMM.test(v.wake)) continue;
      sleep[k] = { bed: v.bed, wake: v.wake, feel: FEELS.some((f) => f.id === v.feel) ? (v.feel as SleepFeel) : null };
    }
  const naps: Record<string, Nap[]> = {};
  if (isRec(raw.naps))
    for (const [k, v] of Object.entries(raw.naps)) {
      if (!DAY.test(k) || !Array.isArray(v)) continue;
      const list = v.filter((n): n is Nap => isRec(n) && typeof n.start === 'string' && typeof n.end === 'string' && HHMM.test(n.start) && HHMM.test(n.end)).map((n) => ({ start: n.start, end: n.end }));
      if (list.length) naps[k] = list;
    }
  const so = isRec(raw.sleepOpen) && typeof raw.sleepOpen.date === 'string' && DAY.test(raw.sleepOpen.date) && typeof raw.sleepOpen.bed === 'string' && HHMM.test(raw.sleepOpen.bed) ? { date: raw.sleepOpen.date, bed: raw.sleepOpen.bed } : null;
  const no = isRec(raw.napOpen) && typeof raw.napOpen.date === 'string' && DAY.test(raw.napOpen.date) && typeof raw.napOpen.start === 'string' && HHMM.test(raw.napOpen.start) ? { date: raw.napOpen.date, start: raw.napOpen.start } : null;
  return {
    appts: normalizeAppts(raw.appts),
    routines: normalizeRoutines(raw.routines),
    body: normalizeBody(raw.body),
    diet: normalizeDiet(raw.diet),
    meds: normalizeMeds(raw.meds),
    taken: normalizeTaken(raw.taken),
    medsHabitId: typeof raw.medsHabitId === 'string' && raw.medsHabitId ? raw.medsHabitId : null,
    dietHabitId: typeof raw.dietHabitId === 'string' && raw.dietHabitId ? raw.dietHabitId : null,
    sleepHabitId: typeof raw.sleepHabitId === 'string' && raw.sleepHabitId ? raw.sleepHabitId : null,
    water: {
      goal: posNum(w.goal, WATER_GOAL),
      step: posNum(w.step, WATER_STEP),
      days,
      habitId: typeof w.habitId === 'string' && w.habitId ? w.habitId : null,
      asked: w.asked === true,
    },
    sleep,
    sleepOpen: so,
    naps,
    napOpen: no,
    sleepGoal: posNum(raw.sleepGoal, SLEEP_MIN),
    sleepPlans: Array.isArray(raw.sleepPlans) ? raw.sleepPlans.map(cleanPlan).filter((p): p is SleepPlan => p !== null) : [],
  };
}

// ---------- Água ----------

/** Hábito de água ligado (se ainda existe e tem meta com quantidade). */
export function waterHabit(d: Pick<AppData, 'health' | 'habits'>): Habit | null {
  const id = d.health.water.habitId;
  if (!id) return null;
  const h = d.habits.find((x) => x.id === id);
  return h && h.goal !== null && h.goal > 0 ? h : null;
}

/** Meta, passo e unidade em uso (do hábito ligado ou da Saúde). */
export function waterSetup(d: Pick<AppData, 'health' | 'habits'>): { goal: number; step: number; unit: string } {
  const h = waterHabit(d);
  if (h) return { goal: h.goal!, step: fairStep(h.step, h.goal!), unit: h.unit || 'ml' };
  return { goal: d.health.water.goal, step: fairStep(d.health.water.step, d.health.water.goal), unit: 'ml' };
}

/** M60: um toque nunca soma a meta inteira (ex.: hábito com "cada toque soma" = 2.000): volta para 250. Para encher tudo, toca-se na meta. */
export function fairStep(step: number, goal: number): number {
  return step > 0 && step < goal ? step : Math.min(WATER_STEP, goal);
}

/** "Bati a meta" (M60, com nome desde o E79): marca o dia inteiro de uma vez. */
export function fillWater(day: string) {
  return (d: AppData): AppData => (waterOn(d, day) >= waterSetup(d).goal ? d : setWater(day, waterSetup(d).goal)(d));
}

export function waterOn(d: Pick<AppData, 'health' | 'habits'>, day: string): number {
  const h = waterHabit(d);
  return h ? (h.amounts[day] ?? 0) : (d.health.water.days[day] ?? 0);
}

export const waterMet = (d: Pick<AppData, 'health' | 'habits'>, day: string) => waterOn(d, day) >= waterSetup(d).goal;

/** Registra quanto bebeu no dia. Com hábito ligado, grava no hábito (e o dia é marcado ao bater a meta). */
export function setWater(day: string, value: number) {
  return (d: AppData): AppData => {
    const h = waterHabit(d);
    if (h) return setAmount(h.id, day, value)(d);
    const v = Math.max(0, Math.round(value));
    const days = { ...d.health.water.days };
    if (v > 0) days[day] = v;
    else delete days[day];
    return { ...d, health: { ...d.health, water: { ...d.health.water, days } } };
  };
}

export function addWater(day: string, delta: number) {
  return (d: AppData): AppData => setWater(day, waterOn(d, day) + delta)(d);
}

/** Meta e passo da Saúde (sem hábito ligado; com hábito, a meta é a dele). */
export function setWaterGoal(goal: number, step: number) {
  return (d: AppData): AppData => ({
    ...d,
    health: { ...d.health, water: { ...d.health.water, goal: posNum(Math.round(goal), d.health.water.goal), step: posNum(Math.round(step), d.health.water.step) } },
  });
}

/** Hábito que parece de água (para oferecer a ligação): meta com quantidade e "água" no nome ou ml/L/copos. */
export function waterCandidate(habits: Habit[]): Habit | null {
  const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  return (
    habits.find((h) => h.archivedAt === null && h.goal !== null && h.goal > 0 && h.kind !== 'abandonar' && (/\bagua\b/.test(plain(h.name)) || /^(ml|l|litros?|copos?)$/.test(plain(h.unit.trim())))) ?? null
  );
}

/** Mostrar a pergunta "Ligar o hábito … à Saúde?" uma vez só. */
export function shouldAskLink(d: Pick<AppData, 'health' | 'habits'>): Habit | null {
  if (d.health.water.asked || d.health.water.habitId) return null;
  return waterCandidate(d.habits);
}

/**
 * Liga o hábito à Água: o histórico do hábito vira o histórico de água.
 * O que já estava só na Saúde passa para o hábito (nos dias em que o hábito não tinha nada). Nada se perde.
 */
export function linkWaterHabit(habitId: string) {
  return (d: AppData): AppData => {
    const h = d.habits.find((x) => x.id === habitId);
    if (!h || h.goal === null || h.goal <= 0) return d;
    let next: AppData = { ...d, health: { ...d.health, water: { ...d.health.water, habitId, asked: true, days: {} } } };
    next = setAuto(habitId, false)(next); // M76: quem marca agora é o registro de água
    for (const [day, v] of Object.entries(d.health.water.days)) if (!(day in h.amounts)) next = setAmount(habitId, day, v)(next);
    return next;
  };
}

/** Desliga: a Saúde fica com uma cópia do histórico; o hábito continua com o dele. */
export function unlinkWaterHabit() {
  return (d: AppData): AppData => {
    const h = waterHabit(d);
    const days = h ? { ...h.amounts } : { ...d.health.water.days };
    const goal = h ? h.goal! : d.health.water.goal;
    const step = h && h.step > 0 ? h.step : d.health.water.step;
    return { ...d, health: { ...d.health, water: { ...d.health.water, habitId: null, asked: true, days, goal, step } } };
  };
}

export function dismissLink() {
  return (d: AppData): AppData => ({ ...d, health: { ...d.health, water: { ...d.health.water, asked: true } } });
}

/** Dias em que bateu a meta de água sem hábito ligado (com hábito, a Jornada já conta pelo hábito). */
export function waterGoalDays(d: Pick<AppData, 'health' | 'habits'>, from: string, to: string): number {
  if (!d.health || waterHabit(d)) return 0;
  const goal = d.health.water.goal;
  return Object.entries(d.health.water.days).filter(([day, v]) => day >= from && day <= to && v >= goal).length;
}

// ---------- Sono ----------

const toMin = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** Minutos dormidos (passa da meia-noite quando a hora de acordar é menor). */
export function sleepMinutes(e: Pick<SleepEntry, 'bed' | 'wake'>): number {
  const m = toMin(e.wake) - toMin(e.bed);
  return m > 0 ? m : m + 24 * 60;
}

/** "7h30" / "8h". */
export function fmtDuration(min: number): string {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

export function saveSleep(day: string, e: SleepEntry) {
  return (d: AppData): AppData => {
    if (!HHMM.test(e.bed) || !HHMM.test(e.wake)) return d;
    return { ...d, health: { ...d.health, sleep: { ...d.health.sleep, [day]: { bed: e.bed, wake: e.wake, feel: e.feel } } } };
  };
}

export function removeSleep(day: string) {
  return (d: AppData): AppData => {
    const sleep = { ...d.health.sleep };
    delete sleep[day];
    return { ...d, health: { ...d.health, sleep } };
  };
}

/** Sugestão para um registro novo: a última noite registrada, ou os horários do Você, ou 23:00 → 07:00. */
export function sleepDefaults(d: Pick<AppData, 'health'>, wake?: string, bed?: string): Pick<SleepEntry, 'bed' | 'wake'> {
  const last = Object.keys(d.health.sleep).sort().pop();
  if (last) return { bed: d.health.sleep[last].bed, wake: d.health.sleep[last].wake };
  return { bed: bed && HHMM.test(bed) ? bed : '23:00', wake: wake && HHMM.test(wake) ? wake : '07:00' };
}

// ---------- Sono em dois toques e cochilo (M60) ----------

/** Botão do sono no cartão: à noite (18h às 4h) "Vou dormir"; com a noite em aberto, "Acordei"; de manhã sem nada, "Registrar a noite". */
export type SleepMode = 'dormir' | 'acordei' | 'registrar' | 'feito';

export function sleepMode(d: Pick<AppData, 'health'>, today: string, now: string): SleepMode {
  if (openNight(d, today)) return 'acordei';
  const h = Number(now.slice(0, 2));
  if (h >= 18 || h < 4) return 'dormir';
  return d.health.sleep[today] ? 'feito' : 'registrar';
}

/** Noite em aberto ainda válida (deitou hoje ou ontem). Mais antiga que isso, foi esquecida. */
export function openNight(d: Pick<AppData, 'health'>, today: string): { date: string; bed: string } | null {
  const o = d.health.sleepOpen;
  return o && o.date >= addDays(today, -1) && o.date <= today ? o : null;
}

/** O dia em que se acorda da noite em aberto (deitar depois da meia-noite já é o dia seguinte). É o dia em que o sono fica guardado. */
export const wakeDayOpen = (o: SleepOpen): string => (Number(o.bed.slice(0, 2)) >= 12 ? addDays(o.date, 1) : o.date);

/** "Vou dormir": grava a hora de deitar. */
export function goToBed(date: string, time: string) {
  return (d: AppData): AppData => (HHMM.test(time) ? { ...d, health: { ...d.health, sleepOpen: { date, bed: time } } } : d);
}

/** Corrige a hora de deitar da noite em aberto. */
export function fixBed(time: string) {
  return (d: AppData): AppData => (d.health.sleepOpen && HHMM.test(time) ? { ...d, health: { ...d.health, sleepOpen: { ...d.health.sleepOpen, bed: time } } } : d);
}

export function cancelNight() {
  return (d: AppData): AppData => ({ ...d, health: { ...d.health, sleepOpen: null } });
}

/** "Acordei": fecha a noite em aberto no dia de hoje (o feel vem depois). Sem noite válida, nada muda. */
export function wakeUp(today: string, time: string) {
  return (d: AppData): AppData => {
    const o = openNight(d, today);
    if (!o || !HHMM.test(time)) return { ...d, health: { ...d.health, sleepOpen: null } };
    const prev = d.health.sleep[today];
    const next = saveSleep(today, { bed: o.bed, wake: time, feel: prev?.feel ?? null })(d);
    return { ...next, health: { ...next.health, sleepOpen: null } };
  };
}

export function setSleepFeel(day: string, feel: SleepFeel | null) {
  return (d: AppData): AppData => {
    const s = d.health.sleep[day];
    return s ? { ...d, health: { ...d.health, sleep: { ...d.health.sleep, [day]: { ...s, feel } } } } : d;
  };
}

/** Tempo de cochilo: "40 min" ou "1h20". */
export const fmtNap = (min: number) => (min < 60 ? `${Math.round(min)} min` : fmtDuration(min));

/** Minutos de um cochilo (passa da meia-noite se o fim for menor). */
export const napLength = (n: Nap) => sleepMinutes({ bed: n.start, wake: n.end });

export function napMinutes(d: Pick<AppData, 'health'>, day: string): number {
  return (d.health.naps[day] ?? []).reduce((s, n) => s + napLength(n), 0);
}

export function startNap(date: string, time: string) {
  return (d: AppData): AppData => (HHMM.test(time) ? { ...d, health: { ...d.health, napOpen: { date, start: time } } } : d);
}

/** Fecha o cochilo em andamento no dia em que começou. */
export function endNap(time: string) {
  return (d: AppData): AppData => {
    const o = d.health.napOpen;
    const cleared = { ...d, health: { ...d.health, napOpen: null } };
    return o && HHMM.test(time) && time !== o.start ? addNap(o.date, { start: o.start, end: time })(cleared) : cleared;
  };
}

/** Registrar (ou corrigir, com `index`) um cochilo com horário. */
export function addNap(day: string, nap: Nap, index?: number) {
  return (d: AppData): AppData => {
    if (!HHMM.test(nap.start) || !HHMM.test(nap.end)) return d;
    const list = [...(d.health.naps[day] ?? [])];
    if (index !== undefined && index >= 0 && index < list.length) list[index] = nap;
    else list.push(nap);
    list.sort((a, b) => a.start.localeCompare(b.start));
    return { ...d, health: { ...d.health, naps: { ...d.health.naps, [day]: list } } };
  };
}

export function removeNap(day: string, index: number) {
  return (d: AppData): AppData => {
    const list = (d.health.naps[day] ?? []).filter((_, i) => i !== index);
    const naps = { ...d.health.naps };
    if (list.length) naps[day] = list;
    else delete naps[day];
    return { ...d, health: { ...d.health, naps } };
  };
}

/** Média das noites registradas entre os dias dados (cochilos fora). */
export function nightsAverage(d: Pick<AppData, 'health'>, days: string[]): number | null {
  const mins = days.map((day) => d.health.sleep[day]).filter(Boolean).map((s) => sleepMinutes(s));
  return mins.length ? Math.round(mins.reduce((a, b) => a + b, 0) / mins.length) : null;
}

// ---------- Semanas (Registros, M66) ----------

/** Recomendado para adultos: de 7 a 9 horas por noite (em minutos). A meta própria (M64) fica em `planoSono.ts`. */
export const SLEEP_MIN = 7 * 60;
export const SLEEP_MAX = 9 * 60;

export interface HealthWeek {
  /** Segunda-feira da semana. */
  start: string;
  end: string;
  /** Média de água nos dias com registro, e dias que bateram a meta. */
  waterAvg: number | null;
  waterDays: number;
  waterMet: number;
  /** Média de sono nas noites registradas. */
  sleepAvg: number | null;
  nights: number;
  feels: Record<SleepFeel, number>;
  /** Dieta da semana (até hoje). */
  diet: DietCount;
  /** Remédios da semana (até hoje). */
  meds: { planned: number; taken: number; fullDays: number };
}

/** Segunda-feira da semana de `day`. */
export function weekStart(day: string): string {
  const dow = new Date(`${day}T12:00:00`).getDay(); // 0 = domingo
  return addDays(day, dow === 0 ? -6 : 1 - dow);
}

/** Uma semana (de segunda a domingo; conta só até hoje). */
export function healthWeek(d: Pick<AppData, 'health' | 'habits'>, monday: string, today: string): HealthWeek {
  const goal = waterSetup(d).goal;
  const start = monday;
  const end = addDays(start, 6);
  let wSum = 0, wDays = 0, wMet = 0, sSum = 0, nights = 0;
  const feels: Record<SleepFeel, number> = { bem: 0, medio: 0, cansado: 0 };
  for (let k = 0; k < 7; k++) {
    const day = addDays(start, k);
    if (day > today) break;
    const w = waterOn(d, day);
    if (w > 0) {
      wSum += w;
      wDays++;
      if (w >= goal) wMet++;
    }
    const s = d.health.sleep[day];
    if (s) {
      sSum += sleepMinutes(s);
      nights++;
      if (s.feel) feels[s.feel]++;
    }
  }
  const last = end > today ? today : end;
  const future = start > today;
  return {
    meds: future ? { planned: 0, taken: 0, fullDays: 0 } : medCount(d, start, last),
    diet: future ? { segui: 0, parte: 0, fugi: 0, planned: 0 } : dietCount(d, start, last),
    start, end, waterAvg: wDays ? Math.round(wSum / wDays) : null, waterDays: wDays, waterMet: wMet, sleepAvg: nights ? Math.round(sSum / nights) : null, nights, feels,
  };
}

export function healthWeeks(d: Pick<AppData, 'health' | 'habits'>, today: string, count = 4): HealthWeek[] {
  return Array.from({ length: count }, (_, i) => healthWeek(d, addDays(weekStart(today), -7 * i), today));
}

/** M66: uma linha por dia da semana em Registros (do mais novo ao mais antigo; dias futuros fora). */
export interface HealthDay {
  day: string;
  /** Minutos da noite (null = sem registro). */
  sleep: number | null;
  /** Minutos de cochilo no dia. */
  nap: number;
  water: number;
  waterMet: boolean;
  meds: { planned: number; taken: number };
  diet: { segui: number; planned: number };
}

export function weekDays(d: Pick<AppData, 'health' | 'habits'>, monday: string, today: string): HealthDay[] {
  const goal = waterSetup(d).goal;
  const out: HealthDay[] = [];
  for (let k = 6; k >= 0; k--) {
    const day = addDays(monday, k);
    if (day > today) continue;
    const s = d.health.sleep[day];
    const water = waterOn(d, day);
    const m = medCount(d, day, day);
    const di = dietCount(d, day, day);
    out.push({ day, sleep: s ? sleepMinutes(s) : null, nap: napMinutes(d, day), water, waterMet: water >= goal, meds: { planned: m.planned, taken: m.taken }, diet: { segui: di.segui, planned: di.planned } });
  }
  return out;
}

/** Diferença de uma média para a da semana passada (null quando falta uma das duas). */
export const diffOf = (now: number | null, before: number | null): number | null => (now === null || before === null ? null : now - before);

/** Últimos `n` dias (do mais novo ao mais antigo), para as listas de Água e Sono. */
export function lastDays(today: string, n = 7): string[] {
  return Array.from({ length: n }, (_, i) => addDays(today, -i));
}
