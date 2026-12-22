/**
 * M76: ritual no automático. Conferência semanal ("ainda está firme?"), sem interface.
 * - O ritual no automático sai da marcação diária e conta como feito nos dias programados (`isAuto`/`isDone` em habits.ts).
 * - Uma vez por semana (a partir do domingo), a Revisão pergunta como ele está. Qualquer resposta vale o mesmo XP.
 * - "Falhei uns dias" só anota; "Perdi o ritmo" volta a ser hábito de marcar, com o histórico guardado.
 */
import type { AppData, Habit, RitualAnswer } from './types.ts';
import { autoOn, autoSpans, isArchived, isAuto, isScheduled } from './habits.ts';
import { weekStart } from './review.ts';
import { addDays } from './utils.ts';

export const RITUAL_ANSWERS: { id: RitualAnswer; label: string }[] = [
  { id: 'firme', label: 'Firme' },
  { id: 'falhei', label: 'Falhei uns dias' },
  { id: 'perdi', label: 'Perdi o ritmo' },
];

export interface RitualCheck {
  habit: Habit;
  answer: RitualAnswer | null;
}

export const answerOf = (h: Habit, week: string): RitualAnswer | null => (h.autoChecks ?? []).find((c) => c.week === week)?.answer ?? null;

/** Dia da última conferência (ou null). */
export const lastCheck = (h: Habit): string | null => (h.autoChecks ?? []).map((c) => c.at).sort().at(-1) ?? null;

/** A conferência da semana abre no domingo. */
export const checkOpen = (week: string, today: string): boolean => today >= addDays(week, 6);

/** Rituais a conferir na semana: no automático em algum dia programado dela, ou já respondidos. */
export function weekChecks(d: Pick<AppData, 'habits'>, week: string, today: string): RitualCheck[] {
  const days = Array.from({ length: 7 }, (_, i) => addDays(week, i)).filter((x) => x <= today);
  return d.habits
    .map((h) => ({ habit: h, answer: answerOf(h, week) }))
    .filter(({ habit: h, answer }) => answer !== null || (autoOn(h) && !isArchived(h, today) && days.some((x) => isAuto(h, x) && isScheduled(h, x))));
}

/** Responde (ou troca a resposta de) uma semana. "Perdi o ritmo" devolve o ritual para a marcação diária. */
export function answerCheck(id: string, week: string, answer: RitualAnswer, today: string) {
  return (d: AppData): AppData => ({
    ...d,
    habits: d.habits.map((h) => {
      if (h.id !== id || !autoOn(h) || !checkOpen(week, today)) return h;
      const at = h.autoChecks.find((c) => c.week === week)?.at ?? today;
      const autoChecks = [...h.autoChecks.filter((c) => c.week !== week), { week, answer, at: answer === 'perdi' ? today : at }].sort((a, b) => a.week.localeCompare(b.week));
      return answer === 'perdi' ? { ...h, kind: 'construir', auto: autoSpans(h.auto, false, today), autoChecks } : { ...h, autoChecks };
    }),
  });
}

/** Semana passada com rituais sem resposta (de terça a sábado; domingo e segunda já têm o aviso da revisão). */
export function lateChecks(d: Pick<AppData, 'habits'>, today: string): { week: string; names: string[] } | null {
  const monday = weekStart(today);
  if (today === monday || today === addDays(monday, 6)) return null;
  const week = addDays(monday, -7);
  const names = weekChecks(d, week, today).filter((c) => c.answer === null).map((c) => c.habit.name);
  return names.length ? { week, names } : null;
}
