/**
 * M72d: Estudos na Jornada. Recompensas de aprender e missões da semana, tudo calculado dos dados
 * (desmarcar ou desfazer tira os pontos). O Foco continua à parte (+3 de Inteligência por dia, M16).
 * - Tópico concluído com explicação: INT +2 (no dia em que foi concluído).
 * - Dia com revisões feitas no Revisar: INT +1 (uma vez por dia).
 * - Questionário do tópico respondido até o fim: INT +1. Prova da trilha até o fim: INT +3, SAB +1 (uma vez cada).
 * - Curso concluído (todos os tópicos feitos): INT +5, DIS +2. Projeto do curso concluído: INT +3, SAB +2.
 * Missões da semana (só com curso em andamento): revisar em 5 dias (+25 XP) e concluir 3 tópicos explicando (+20 XP).
 * N7: selos por área no Codex (`studySeals`), Coruja pelo 1º curso (`coursesDone`) e dias de estudo na Torre do Saber (`studyDays`).
 */
import type { StudyData } from './types.ts';
import { courseView, listCourses } from './curso.ts';
import { library, trackProgress } from './estudos.ts';
import { focusDays } from './foco.ts';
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

/** Tópicos concluídos com explicação: id do tópico → dia em que foi concluído. */
function explainedTopics(study: StudyData, done = topicDoneDays(study)): Map<string, string> {
  const out = new Map<string, string>();
  for (const p of study.notebooks.flatMap((n) => n.pages)) {
    const day = p.topicId && p.explain.trim() ? done.get(p.topicId) : undefined;
    if (day) out.set(p.topicId!, day);
  }
  return out;
}

/** Formulário convertido em questionário (`formPrompt`): entra como curso, mas não vale selo nem Coruja. */
const isForm = (trackId: string) => trackId.startsWith('pk-formulario-');

/** Quantos cursos foram concluídos inteiros (sem os formulários convertidos). */
export function coursesDone(study: StudyData): number {
  return listCourses(study).filter((c) => {
    if (isForm(`pk-${c.id}-`)) return false;
    const v = courseView(study, c.id);
    return v.total > 0 && v.done === v.total;
  }).length;
}

/** Tudo o que conta na Jornada, cada item com o dia em que aconteceu. */
export function studyDone(study: StudyData): StudyDone {
  const done = topicDoneDays(study);
  const pages = study.notebooks.flatMap((n) => n.pages);
  const topics = [...explainedTopics(study, done).values()];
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

// ---------- N7: Torre do Saber ----------

/** Dias (sem repetir) entre `from` e `to` em que a pessoa estudou no app: tópico explicado, revisão ou 10 min de foco. */
export function studyDays(study: StudyData, from: string, to: string): string[] {
  const days = [...explainedTopics(study).values(), ...study.reviewDays, ...focusDays(study.focus)];
  return [...new Set(days)].filter((x) => x >= from && x <= to).sort();
}

/** Quantos tópicos foram concluídos com explicação em cada dia (cada um é um golpe no chefe da Torre). */
export function topicsPerDay(study: StudyData): Map<string, number> {
  const out = new Map<string, number>();
  for (const day of explainedTopics(study).values()) out.set(day, (out.get(day) ?? 0) + 1);
  return out;
}

// ---------- N7: selos do Codex ----------

export interface StudySeal {
  areaId: string;
  name: string;
  /** 0 = ainda sem selo · 1 = comum (1 tópico explicado) · 2 = raro (1 trilha inteira) · 3 = épico (1 curso inteiro). */
  level: 0 | 1 | 2 | 3;
  /** O que falta para o próximo nível (null no épico). */
  next: { rule: string; have: number; need: number } | null;
}

/** Um selo por área com algo começado (curso importado ou ciclo). Calculado dos dados: desmarcar tira. */
export function studySeals(study: StudyData): StudySeal[] {
  const explained = explainedTopics(study);
  const cycled = new Set(study.cycles.map((c) => c.trackId));
  const courses = listCourses(study).filter((c) => !isForm(`pk-${c.id}-`));
  const byArea = new Map<string, { id: string; done: number; total: number }[]>();
  for (const t of library(study).tracks) {
    if (isForm(t.id)) continue;
    byArea.set(t.areaId, [...(byArea.get(t.areaId) ?? []), { id: t.id, ...trackProgress(study.cycles, t) }]);
  }
  // A mais adiantada (em proporção) entre as que têm tópicos.
  const best = (list: { done: number; total: number }[]) => list.filter((x) => x.total > 0).sort((a, b) => b.done / b.total - a.done / a.total)[0];
  const out: StudySeal[] = [];
  for (const area of library(study).areas) {
    const tracks = byArea.get(area.id) ?? [];
    if (!tracks.some((t) => t.id.startsWith('pk-') || cycled.has(t.id) || t.done > 0)) continue;
    const topic = area.themes.some((th) => [...(th.levels ?? []).flatMap((l) => l.tracks), ...th.tracks].some((t) => !isForm(t.id) && t.topics.some((x) => explained.has(x.id))));
    const track = best(tracks);
    const course = best(courses.filter((c) => tracks.some((t) => t.id.startsWith(`pk-${c.id}-tr-`))).map((c) => courseView(study, c.id)));
    const full = (x?: { done: number; total: number }) => !!x && x.done === x.total;
    const level = full(course) ? 3 : full(track) ? 2 : topic ? 1 : 0;
    const next =
      level === 3
        ? null
        : level === 2
          ? { rule: course ? 'Concluir 1 curso inteiro' : 'Importar e concluir 1 curso', have: course?.done ?? 0, need: course?.total ?? 0 }
          : level === 1
            ? { rule: 'Concluir 1 trilha inteira', have: track?.done ?? 0, need: track?.total ?? 0 }
            : { rule: 'Concluir 1 tópico explicando com suas palavras', have: 0, need: 1 };
    out.push({ areaId: area.id, name: area.name, level, next });
  }
  return out;
}
