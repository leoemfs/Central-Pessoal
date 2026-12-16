/**
 * M72d: Estudos na Jornada. Recompensas de aprender e missões da semana, tudo calculado dos dados
 * (desmarcar ou desfazer tira os pontos). O Foco continua à parte (+3 de Inteligência por dia, M16).
 * - Tópico concluído com explicação: INT +2 (no dia em que foi concluído).
 * - Dia com revisões feitas no Revisar: INT +1 (uma vez por dia).
 * - Questionário do tópico respondido até o fim: INT +1. Prova da trilha até o fim: INT +3, SAB +1 (uma vez cada).
 * - Curso concluído (todos os tópicos feitos): INT +5, DIS +2. Projeto do curso concluído: INT +3, SAB +2.
 * Missões da semana (só com curso em andamento): revisar em 5 dias (+25 XP) e concluir 3 tópicos explicando (+20 XP).
 */
import type { StudyData } from './types.ts';
import { courseView, listCourses } from './curso.ts';
import { allQuestions } from './revisar.ts';
import { addDays, fromISO } from './utils.ts';

type Pts = { INT: number; SAB: number; DIS: number };

export const STUDY_REWARDS = {
  topico: { INT: 2, SAB: 0, DIS: 0 },
  revisao: { INT: 1, SAB: 0, DIS: 0 },
  questionario: { INT: 1, SAB: 0, DIS: 0 },
  prova: { INT: 3, SAB: 1, DIS: 0 },
  curso: { INT: 5, SAB: 0, DIS: 2 },
  projeto: { INT: 3, SAB: 2, DIS: 0 },
} satisfies Record<string, Pts>;

export const REVIEW_WEEK_GOAL = 5;
export const REVIEW_WEEK_BONUS = 25;
export const TOPICS_WEEK_GOAL = 3;
export const TOPICS_WEEK_BONUS = 20;

/** Dia (AAAA-MM-DD) em que cada tópico foi concluído (o mais antigo, se estiver em mais de um ciclo). */
function topicDoneDays(study: StudyData): Map<string, string> {
  const out = new Map<string, string>();
  for (const c of study.cycles)
    for (const t of c.topics) if (t.status === 'feito' && t.doneAt && (!out.has(t.id) || t.doneAt < out.get(t.id)!)) out.set(t.id, t.doneAt);
  return out;
}

export interface StudyDone {
  /** Dias dos tópicos concluídos com explicação (um por tópico). */
  topics: string[];
  reviews: string[];
  quizzes: string[];
  provas: string[];
  courses: string[];
  projects: string[];
}

/** Tudo o que conta na Jornada, cada item com o dia em que aconteceu. */
export function studyDone(study: StudyData): StudyDone {
  const done = topicDoneDays(study);
  const pages = study.notebooks.flatMap((n) => n.pages);
  const explained = new Set<string>();
  const topics: string[] = [];
  for (const p of pages) {
    if (!p.topicId || !p.explain.trim() || explained.has(p.topicId)) continue;
    const day = done.get(p.topicId);
    if (day) (explained.add(p.topicId), topics.push(day));
  }
  const quizzes = pages.filter((p) => p.quizDone && p.topicId).map((p) => p.quizDone!);
  const provas = pages.filter((p) => p.quizDone && !p.topicId).map((p) => p.quizDone!);
  const courses: string[] = [];
  for (const c of listCourses(study)) {
    const v = courseView(study, c.id);
    if (!v.total || v.done < v.total) continue;
    const days = v.tracks.flatMap((t) => t.topics.map((x) => done.get(x.id) ?? '')).filter(Boolean).sort();
    if (days.length) courses.push(days[days.length - 1]);
  }
  const projects = study.packs.map((p) => p.project?.doneAt ?? '').filter(Boolean);
  return { topics, reviews: study.reviewDays, quizzes, provas, courses, projects };
}

/** Pontos de atributo de Estudos entre `from` e `to` (somados em `attributes()` da Jornada). */
export function studyAttrs(study: StudyData, from: string, to: string): Pts {
  const d = studyDone(study);
  const out: Pts = { INT: 0, SAB: 0, DIS: 0 };
  const add = (days: string[], r: Pts) => {
    const n = days.filter((x) => x >= from && x <= to).length;
    out.INT += n * r.INT;
    out.SAB += n * r.SAB;
    out.DIS += n * r.DIS;
  };
  add(d.topics, STUDY_REWARDS.topico);
  add(d.reviews, STUDY_REWARDS.revisao);
  add(d.quizzes, STUDY_REWARDS.questionario);
  add(d.provas, STUDY_REWARDS.prova);
  add(d.courses, STUDY_REWARDS.curso);
  add(d.projects, STUDY_REWARDS.projeto);
  return out;
}

/** Há curso em andamento: um ciclo de curso importado aberto e não pausado, ou perguntas no Revisar. */
export function studyGoing(study: StudyData): boolean {
  return study.cycles.some((c) => c.trackId.startsWith('pk-') && !c.finishedAt && !c.pausedAt) || allQuestions(study).length > 0;
}

const mondayOf = (day: string) => {
  const wd = fromISO(day).getDay();
  return addDays(day, wd === 0 ? -6 : 1 - wd);
};

/** Andamento da semana (de `monday` até `to`): dias com revisão e tópicos concluídos explicando. */
export function studyWeek(study: StudyData, monday: string, to: string): { reviews: number; topics: number } {
  const d = studyDone(study);
  const inWeek = (x: string) => x >= monday && x <= to && x <= addDays(monday, 6);
  return { reviews: d.reviews.filter(inWeek).length, topics: d.topics.filter(inWeek).length };
}

/** Semanas (desde `from`, até `today`) com cada missão de Estudos cumprida, e o XP de bônus. */
export function studyWeekBonus(study: StudyData, from: string | null, today: string): { weeks: number; xp: number } {
  if (!from) return { weeks: 0, xp: 0 };
  const start = mondayOf(from.slice(0, 10));
  const d = studyDone(study);
  const count = (days: string[], goal: number) => {
    const per = new Map<string, number>();
    for (const x of days) if (x >= start && x <= today) per.set(mondayOf(x), (per.get(mondayOf(x)) ?? 0) + 1);
    return [...per.values()].filter((n) => n >= goal).length;
  };
  const rw = count(d.reviews, REVIEW_WEEK_GOAL);
  const tw = count(d.topics, TOPICS_WEEK_GOAL);
  return { weeks: rw + tw, xp: rw * REVIEW_WEEK_BONUS + tw * TOPICS_WEEK_BONUS };
}
