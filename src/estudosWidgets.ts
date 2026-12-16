/**
 * E81, Estudos: regras do widget "Estudando agora" do Início, em P, M e G.
 * - O ciclo em andamento mais recente e o tópico de agora (o "Estudando", senão o próximo "A estudar").
 * - "✓ Concluí": a mesma regra do ciclo (`setTopicStatus` para "feito"), com Desfazer (o ciclo volta como estava).
 * - G: minutos de foco de cada dia da semana (segunda a domingo) e o total.
 * O botão "Revisar" do catálogo ficou para quando existir revisão de cartões (16/12, Leonardo).
 */
import type { StudyCycle, StudyData, FocusSession } from './types.ts';
import { activeCycles, cycleCounts, library, setTopicStatus } from './estudos.ts';
import { focusMinutes } from './foco.ts';
import { weekStart } from './review.ts';
import { addDays } from './utils.ts';
import { listCourses } from './curso.ts';

export interface StudyNowItem {
  cycle: StudyCycle;
  topicId: string | null;
  topic: string | null;
  done: number;
  total: number;
  pct: number;
}

/** Ciclos em andamento (até `n`), cada um com o tópico de agora. */
export function studyNowList(study: StudyData, n = 3): StudyNowItem[] {
  const lib = library(study);
  return activeCycles(study)
    .slice(0, n)
    .map((c) => {
      const next = c.topics.find((t) => t.status === 'andando') ?? c.topics.find((t) => t.status === 'afazer') ?? null;
      const k = cycleCounts(c);
      return { cycle: c, topicId: next?.id ?? null, topic: next ? (lib.topic(next.id)?.name ?? 'Próximo tópico') : null, done: k.done, total: k.total, pct: k.pct };
    });
}

/** "✓ Concluí" no widget: o tópico vira "Concluído" no ciclo, como na tela do ciclo. */
export function finishTopic(study: StudyData, cycleId: string, topicId: string, today: string): StudyData {
  return { ...study, cycles: study.cycles.map((c) => (c.id === cycleId ? setTopicStatus(c, topicId, 'feito', today) : c)) };
}

/** Desfazer: o ciclo volta como estava antes do toque. */
export function restoreCycle(study: StudyData, snap: StudyCycle): StudyData {
  return { ...study, cycles: study.cycles.map((c) => (c.id === snap.id ? snap : c)) };
}

/** Minutos de foco de cada dia da semana de `today` (segunda a domingo) e o total. */
export function focusWeek(focus: FocusSession[], today: string): { days: { day: string; minutes: number }[]; total: number } {
  const start = weekStart(today);
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(start, i);
    return { day, minutes: focusMinutes(focus, day) };
  });
  return { days, total: days.reduce((n, d) => n + d.minutes, 0) };
}

/** "45 min", "2 h", "2 h 15". */
export function hoursLabel(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
}

export interface StudyTodayNext extends StudyNowItem {
  /** Curso do ciclo (importado), para abrir o texto do tópico no notebook do curso. */
  courseId: string | null;
  notebookId: string | null;
  pageId: string | null;
}

/**
 * M72e, cartão **Hoje** da casa de Estudos: o próximo tópico (do ciclo em andamento mais recente)
 * e, quando o ciclo é de um curso, a página do texto do tópico no notebook do curso.
 */
export function studyTodayNext(study: StudyData): StudyTodayNext | null {
  const now = studyNowList(study, 1)[0];
  if (!now) return null;
  const course = listCourses(study).find((c) => now.cycle.trackId.startsWith(`pk-${c.id}-tr-`));
  const nb = course ? study.notebooks.find((n) => n.id === `pk-${course.id}-nb`) : undefined;
  const page = nb && now.topicId ? nb.pages.find((p) => p.topicId === now.topicId) : undefined;
  return { ...now, courseId: course?.id ?? null, notebookId: nb?.id ?? null, pageId: page?.id ?? null };
}
