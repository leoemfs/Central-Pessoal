/**
 * E81, módulo 3: regras dos widgets do Núcleo no Início (Hábitos de hoje · Práticas da semana · Sequência).
 * Tocar num hábito usa `toggleCheck`, a mesma regra do "Fiz" do sino (`noticeDone`): marcar aqui tira o aviso.
 */
import type { AppData, Habit, PracticeSession } from './types.ts';
import { habitsOfDay, isScheduled, startOf, toggleCheck } from './habits.ts';
import { weekStart } from './review.ts';
import { addDays } from './utils.ts';

/** Rituais e hábitos a construir de hoje (na ordem do horário), e quantos já foram feitos. */
export function todayHabits(d: AppData, today: string): { list: Habit[]; done: number; total: number } {
  const day = habitsOfDay(d.habits, today);
  const list = [...day.rituals, ...day.building];
  return { list, done: list.filter((h) => h.checks.includes(today)).length, total: list.length };
}

/** O próximo por fazer hoje (ou null quando está tudo feito). */
export const nextHabit = (d: AppData, today: string): Habit | null => todayHabits(d, today).list.find((h) => !h.checks.includes(today)) ?? null;

/** Ontem sem marcar: programados ontem, já existiam ontem e ficaram sem o ✓. */
export function missedYesterday(d: AppData, today: string): Habit[] {
  const y = addDays(today, -1);
  return todayHabits(d, y).list.filter((h) => !h.checks.includes(y) && startOf(h) <= y);
}

/** Tocar no hábito: marca (ou desmarca) o dia. A mesma regra do "Fiz" do sino. */
export const tapHabit = (d: AppData, id: string, day: string): AppData => toggleCheck(id, day)(d);

/** Desfazer: o hábito volta exatamente como estava (marcas e quantidades). */
export function restoreHabit(d: AppData, prev: Habit): AppData {
  return { ...d, habits: d.habits.map((h) => (h.id === prev.id ? prev : h)) };
}

/** Como ficou o dia no Núcleo: tudo feito, parte, nada, ou dia sem nada programado. */
export type CoreDay = 'all' | 'some' | 'none' | 'free';

export function coreDay(d: AppData, day: string): CoreDay {
  const list = d.habits.filter((h) => h.kind !== 'abandonar' && isScheduled(h, day) && startOf(h) <= day);
  if (!list.length) return 'free';
  const done = list.filter((h) => h.checks.includes(day)).length;
  return done === list.length ? 'all' : done ? 'some' : 'none';
}

/** Os últimos `n` dias (o mais antigo primeiro, hoje por último). */
export function coreDays(d: AppData, today: string, n: number): { day: string; state: CoreDay }[] {
  return Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - n + 1);
    return { day, state: coreDay(d, day) };
  });
}

/**
 * Sequência do Núcleo: dias seguidos com todos os hábitos do dia feitos.
 * Dias sem nada programado não quebram nem contam; hoje ainda em andamento também não quebra.
 * `best` = a maior sequência (até ~1 ano para trás).
 */
export function coreStreak(d: AppData, today: string): { current: number; best: number } {
  const starts = d.habits.filter((h) => h.kind !== 'abandonar').map(startOf).sort();
  if (!starts.length) return { current: 0, best: 0 };
  const first = starts[0] > addDays(today, -400) ? starts[0] : addDays(today, -400);
  let run = 0;
  let best = 0;
  let current = 0;
  for (let day = first; day <= today; day = addDays(day, 1)) {
    const s = coreDay(d, day);
    if (s === 'all') run++;
    else if (s !== 'free' && day !== today) run = 0;
    best = Math.max(best, run);
    current = run;
  }
  return { current, best };
}

/** Práticas da semana (segunda a domingo), dia a dia: quantas sessões em cada dia. */
export function practiceWeekDays(sessions: PracticeSession[], today: string): { day: string; count: number }[] {
  const start = weekStart(today);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i);
    return { day, count: sessions.filter((x) => x.date === day).length };
  });
}

/** Últimas sessões da semana (a mais recente primeiro). */
export function lastPractices(sessions: PracticeSession[], today: string, n = 3): PracticeSession[] {
  const start = weekStart(today);
  return sessions
    .filter((x) => x.date >= start && x.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, n);
}
