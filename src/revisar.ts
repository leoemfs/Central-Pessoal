/**
 * M72b: Revisar (lembrar sem olhar + revisão espaçada).
 * - Cada pergunta volta nos dias 1, 3, 7, 21 e 60 (`INTERVALS`); `step` é a posição nessa lista.
 * - "Lembrei" sobe um passo; "Mais ou menos" repete o passo; "Não lembrei" volta ao começo (amanhã).
 * - A fila de hoje tem no máximo 20 (`MAX_PER_DAY`), contando as já feitas hoje: atrasadas não acumulam.
 * - Sem nota nem pontuação: a resposta só decide quando a pergunta volta.
 * - A folha "Concluí" grava a explicação e as perguntas na página do tópico (`concludePage`).
 * - M72c: perguntas vindas do curso chegam "guardadas" (`due` vazio) e entram no Revisar quando o tópico é concluído.
 */
import type { StudyData, StudyPage, StudyQuestion } from './types.ts';
import { addDays, uid } from './utils.ts';

export const INTERVALS = [1, 3, 7, 21, 60];
export const MAX_PER_DAY = 20;
export const MAX_QUESTIONS = 3;

export type ReviewAnswer = 'nao' | 'mais' | 'sim';

const clampStep = (n: number) => Math.max(0, Math.min(INTERVALS.length - 1, n));

/** Passo depois da resposta. */
export function nextStep(step: number, ans: ReviewAnswer): number {
  if (ans === 'nao') return 0;
  if (ans === 'mais') return clampStep(step);
  return clampStep(step + 1);
}

/** Em quantos dias a pergunta volta com esta resposta. */
export function daysFor(step: number, ans: ReviewAnswer): number {
  return INTERVALS[nextStep(step, ans)];
}

/** "amanhã", "em 3 dias"… (o rótulo pequeno de cada botão). */
export function whenLabel(days: number): string {
  return days === 1 ? 'amanhã' : `em ${days} dias`;
}

/** Pergunta nova: volta amanhã. */
export function newQuestion(q: string, a: string, today: string): StudyQuestion {
  return { id: uid(), q: q.trim(), a: a.trim(), step: 0, due: addDays(today, INTERVALS[0]), seen: null };
}

/** M72c: pergunta do curso, guardada até o tópico ser concluído. */
export function parkedQuestion(q: string, a: string): StudyQuestion {
  return { id: uid(), q: q.trim(), a: a.trim(), step: 0, due: '', seen: null };
}

/** Pergunta já no Revisar (não guardada). */
export const isActive = (x: StudyQuestion) => x.due !== '';

/** M72c: ao concluir o tópico, as perguntas guardadas do curso passam a voltar amanhã. */
export function activateQuestions(page: StudyPage, today: string): StudyPage {
  if (page.questions.every(isActive)) return page;
  return { ...page, questions: page.questions.map((x) => (isActive(x) ? x : { ...x, due: addDays(today, INTERVALS[0]) })) };
}

/** A pergunta depois de respondida hoje. */
export function answerQuestion(x: StudyQuestion, ans: ReviewAnswer, today: string): StudyQuestion {
  const step = nextStep(x.step, ans);
  return { ...x, step, due: addDays(today, INTERVALS[step]), seen: today };
}

export interface ReviewItem {
  notebookId: string;
  page: StudyPage;
  question: StudyQuestion;
}

/** Todas as perguntas que já estão no Revisar, de todos os notebooks (as guardadas do curso ficam de fora). */
export function allQuestions(study: StudyData): ReviewItem[] {
  return study.notebooks.flatMap((n) => n.pages.flatMap((page) => page.questions.filter(isActive).map((question) => ({ notebookId: n.id, page, question }))));
}

export interface ReviewDay {
  /** Fila de hoje (as mais antigas primeiro), já com o limite do dia. */
  queue: ReviewItem[];
  /** Revisadas hoje. */
  done: number;
  /** Total do dia (feitas + fila). */
  total: number;
}

/** A fila de hoje: vencidas até hoje e ainda não vistas hoje, no máximo 20 por dia contando as feitas. */
export function reviewDay(study: StudyData, today: string): ReviewDay {
  const all = allQuestions(study);
  const done = all.filter((x) => x.question.seen === today).length;
  const room = Math.max(0, MAX_PER_DAY - done);
  const queue = all
    .filter((x) => x.question.due <= today && x.question.seen !== today)
    .sort((a, b) => a.question.due.localeCompare(b.question.due))
    .slice(0, room);
  return { queue, done, total: done + queue.length };
}

/** Quantas revisões há para hoje (aviso do sino, widget e cartão Hoje). */
export function reviewsToday(study: StudyData, today: string): number {
  return reviewDay(study, today).queue.length;
}

/** Responde uma pergunta no lugar dela. */
export function answerIn(study: StudyData, notebookId: string, pageId: string, qid: string, ans: ReviewAnswer, today: string): StudyData {
  return {
    ...study,
    // M72d: o dia conta para a Jornada (Inteligência e missão da semana).
    reviewDays: study.reviewDays.includes(today) ? study.reviewDays : [...study.reviewDays, today].sort(),
    notebooks: study.notebooks.map((n) =>
      n.id !== notebookId ? n : { ...n, pages: n.pages.map((p) => (p.id !== pageId ? p : { ...p, questions: p.questions.map((x) => (x.id === qid ? answerQuestion(x, ans, today) : x)) })) },
    ),
  };
}

/** Desfazer a última resposta: a pergunta volta como estava. Sem outra revisão hoje, o dia deixa de contar na Jornada. */
export function restoreQuestion(study: StudyData, notebookId: string, pageId: string, snap: StudyQuestion, today?: string): StudyData {
  const out = {
    ...study,
    notebooks: study.notebooks.map((n) =>
      n.id !== notebookId ? n : { ...n, pages: n.pages.map((p) => (p.id !== pageId ? p : { ...p, questions: p.questions.map((x) => (x.id === snap.id ? snap : x)) })) },
    ),
  };
  if (!today || snap.seen === today || allQuestions(out).some((x) => x.question.seen === today)) return out;
  return { ...out, reviewDays: out.reviewDays.filter((d) => d !== today) };
}

/** Pergunta que nasce da explicação, quando o tópico é concluído sem perguntas. */
export const explainPrompt = (topic: string) => `Explique com suas palavras: ${topic}`;

/**
 * Folha "Concluí": guarda a explicação e de 1 a 3 perguntas (com resposta curta).
 * - Pergunta que já existia (mesmo id) mantém o passo e a data, mesmo com o texto ajustado.
 * - Sem nenhuma pergunta, mas com explicação: a própria explicação vira a pergunta "Explique com suas palavras".
 * - Perguntas sem texto são ignoradas; as que saíram da folha são apagadas.
 */
export function concludePage(page: StudyPage, explain: string, rows: { id?: string; q: string; a: string }[], today: string, now: string): StudyPage {
  const text = explain.trim();
  const old = new Map(page.questions.map((x) => [x.id, x]));
  let questions: StudyQuestion[] = rows
    .filter((r) => r.q.trim())
    .slice(0, MAX_QUESTIONS)
    .map((r) => {
      const prev = r.id ? old.get(r.id) : undefined;
      if (!prev) return newQuestion(r.q, r.a, today);
      return { ...prev, q: r.q.trim(), a: r.a.trim(), ...(isActive(prev) ? {} : { due: addDays(today, INTERVALS[0]) }) };
    });
  if (!questions.length && text) {
    const auto = page.questions.find((x) => x.q === explainPrompt(page.name));
    questions = [auto ? { ...auto, a: text } : newQuestion(explainPrompt(page.name), text, today)];
  }
  return { ...page, explain: text, questions, updatedAt: now };
}

/** Quantas perguntas de revisão tem cada tópico (para a marca na página do curso). */
export function questionsByTopic(study: StudyData): Map<string, number> {
  const out = new Map<string, number>();
  for (const n of study.notebooks)
    for (const p of n.pages) {
      const c = p.questions.filter(isActive).length;
      if (p.topicId && c) out.set(p.topicId, (out.get(p.topicId) ?? 0) + c);
    }
  return out;
}
