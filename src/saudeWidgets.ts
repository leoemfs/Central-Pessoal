/**
 * E81, Saúde: regras dos widgets do Início (Água · Sono · Remédios), em P, M e G.
 * Tocar no widget conclui no módulo (a mesma regra da tela de Saúde) e tira o toque do sino:
 * - Água: +passo grava a água do dia (no hábito ligado, se houver) e dispensa o toque "Beber água" que está à mostra.
 * - Sono: "Vou dormir" abre a noite e "Acordei" fecha (o toque "Registrar o sono" some sozinho, `toqueDone`).
 *   De manhã, sem registro: "Foi assim" confirma os horários da última noite (E79).
 * - Remédios: "Tomei" marca a dose, ou todas as da mesma hora (a mesma de Saúde › Hoje, que também marca o hábito ligado).
 * Tudo com Desfazer: cada ação devolve como estava.
 */
import type { AppData, SleepEntry } from './types.ts';
import { dosesOn, toggleTaken, type Dose } from './remedios.ts';
import { addWater, goToBed, openNight, saveSleep, setWater, sleepDefaults, sleepMinutes, waterOn, waterSetup, wakeUp } from './saude.ts';
import { dayToques, dismissToques } from './toques.ts';
import { addDays } from './utils.ts';

// ---------- Água ----------

export interface WaterNow {
  amount: number;
  goal: number;
  step: number;
  unit: string;
  /** 0 a 100. */
  pct: number;
  /** Quanto falta para a meta (0 = meta batida). */
  left: number;
}

export function waterNow(d: AppData, day: string): WaterNow {
  const { goal, step, unit } = waterSetup(d);
  const amount = waterOn(d, day);
  return { amount, goal, step, unit, pct: goal > 0 ? Math.min(100, Math.round((amount / goal) * 100)) : 0, left: Math.max(0, goal - amount) };
}

/** Os toques de água à mostra agora (a chave de cada um no sino). */
export function waterToqueKeys(d: AppData, today: string, now: string): string[] {
  return dayToques(d, today, now, d.settings.notices.dismissed).filter((t) => t.id === 'agua').map((t) => t.key);
}

/** +passo no widget: grava a água e tira o toque "Beber água" do sino. Devolve as chaves dispensadas (para o Desfazer). */
export function drinkWater(d: AppData, today: string, now: string, ml: number): { data: AppData; keys: string[] } {
  const keys = waterToqueKeys(d, today, now);
  const next = addWater(today, ml)(d);
  return { data: keys.length ? dismissToques(next, keys, today) : next, keys };
}

/** Desfazer da água: volta a quantidade de antes e o toque volta ao sino. */
export function undoWater(d: AppData, today: string, prev: number, keys: string[]): AppData {
  const next = setWater(today, prev)(d);
  if (!keys.length) return next;
  const dismissed = { ...next.settings.notices.dismissed };
  for (const k of keys) delete dismissed[k];
  return { ...next, settings: { ...next.settings, notices: { ...next.settings.notices, dismissed } } };
}

/** Últimos `n` dias de água (o mais antigo primeiro), para as barrinhas do G. */
export function waterDays(d: AppData, today: string, n = 7): { day: string; amount: number; met: boolean }[] {
  const goal = waterSetup(d).goal;
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - n + 1);
    const amount = waterOn(d, day);
    return { day, amount, met: amount >= goal };
  });
}

// ---------- Sono ----------

/** Fotografia do sono para o Desfazer (noite de hoje e noite em aberto). */
export interface SleepSnap {
  day: string;
  entry: SleepEntry | null;
  open: AppData['health']['sleepOpen'];
}

export const sleepSnap = (d: AppData, day: string): SleepSnap => ({ day, entry: d.health.sleep[day] ?? null, open: d.health.sleepOpen });

/** Desfazer de "Vou dormir" ou "Acordei": o sono volta exatamente como estava. */
export function restoreSleep(d: AppData, s: SleepSnap): AppData {
  const sleep = { ...d.health.sleep };
  if (s.entry) sleep[s.day] = s.entry;
  else delete sleep[s.day];
  return { ...d, health: { ...d.health, sleep, sleepOpen: s.open } };
}

/** "Vou dormir" (hora de agora). */
export const tapBed = (d: AppData, today: string, now: string): AppData => goToBed(today, now)(d);

/** "Acordei" (hora de agora): fecha a noite em aberto no dia de hoje. */
export const tapWake = (d: AppData, today: string, now: string): AppData => wakeUp(today, now)(d);

/** "Foi assim" (E79): registra a noite de hoje com os horários sugeridos (os da última noite, ou os de Você). */
export const confirmNight = (today: string) => (d: AppData): AppData => saveSleep(today, { ...sleepDefaults(d, d.profile.wake, d.profile.sleep), feel: null })(d);

/** Últimas `n` noites (a mais antiga primeiro): minutos dormidos ou null sem registro. */
export function sleepNights(d: AppData, today: string, n = 7): { day: string; min: number | null }[] {
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - n + 1);
    const s = d.health.sleep[day];
    return { day, min: s ? sleepMinutes(s) : null };
  });
}

/** Média das noites registradas entre as últimas `n` (null sem nenhuma). */
export function sleepAverage(d: AppData, today: string, n = 7): number | null {
  const list = sleepNights(d, today, n).filter((x) => x.min !== null) as { min: number }[];
  return list.length ? Math.round(list.reduce((s, x) => s + x.min, 0) / list.length) : null;
}

/** Há quanto tempo está deitado (minutos), com a noite em aberto. */
export function minutesInBed(d: AppData, today: string, now: string): number | null {
  const o = openNight(d, today);
  return o ? sleepMinutes({ bed: o.bed, wake: now }) : null;
}

// ---------- Remédios ----------

/** Doses de hoje, quantas tomadas e a próxima por tomar (a mais cedo ainda sem ✓, atrasada ou não). */
export function medsToday(d: AppData, today: string): { doses: Dose[]; taken: number; next: Dose | null } {
  const doses = dosesOn(d, today);
  return { doses, taken: doses.filter((x) => x.taken !== null).length, next: doses.find((x) => x.taken === null) ?? null };
}

/** A dose passou da hora e ainda não foi tomada. */
export const doseLate = (x: Dose, now: string) => x.taken === null && x.time < now;

/** "Tomei" (ou, numa dose já tomada, desmarca): a mesma regra de Saúde › Hoje. Tocar de novo desfaz. */
export const tapDose = (d: AppData, today: string, x: Pick<Dose, 'med' | 'time'>, now: string): AppData => toggleTaken(today, x.med.id, x.time, now)(d);

/** Há remédio em uso (cadastrado e ainda no tratamento)? Sem nenhum, o widget convida a cadastrar. */
export const hasMeds = (d: AppData, today: string) => d.health.meds.some((m) => m.end === null || m.end >= today);
