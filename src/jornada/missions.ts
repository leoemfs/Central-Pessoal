/**
 * Missões da Jornada (N2.9): são os próprios hábitos, tarefas, contas e o diário da pessoa.
 * Nada é criado à parte: marcar uma missão é o mesmo que marcar no Núcleo, na Agenda ou em
 * Finanças. As missões da semana seguem o ritmo escolhido (Diário) e a revisão semanal.
 * Sem punição: o que não foi feito só some no fim do dia ou da semana.
 */
import { isFreeDay } from '../diaLivre.ts';
import type { AppData, Habit, JournalRhythm } from '../types.ts';
import { addDays, fromISO, toISO } from '../utils.ts';
import { isArchived, isAuto, isScheduled } from '../habits.ts';
import { PEOPLE_WEEK_BONUS, REWARDS } from '../journey.ts';
import { planStatus } from '../boxes.ts';
import { lembrete, movimentos } from '../desafios.ts';
import type { AttrCode } from './catalog.ts';
import { missionBlocks } from '../rotinas.ts';
import { START_WEEK_BONUS, START_WEEK_GOAL, startsBetween } from '../destravar.ts';
import { REVIEW_WEEK_BONUS, REVIEW_WEEK_GOAL, studyGoing, studyWeek, TOPICS_WEEK_BONUS, TOPICS_WEEK_GOAL } from '../estudosJornada.ts';

export type MissionAction = { type: 'box'; id: string; amount: number } | { type: 'habit'; id: string } | { type: 'task'; id: string } | { type: 'bill'; id: string } | { type: 'go'; to: string } | { type: 'block'; id: string } | { type: 'none' };

export interface Mission {
  id: string;
  kind: 'ritual' | 'construir' | 'abandonar' | 'tarefa' | 'conta' | 'diario' | 'caixinha' | 'rotina';
  title: string;
  meta: string;
  xp: number;
  gold: number;
  attrs: Partial<Record<AttrCode, number>>;
  done: boolean;
  action: MissionAction;
}

export interface WeekMission {
  id: 'diario' | 'revisao' | 'pessoas' | 'comecar' | 'estudos-revisar' | 'estudos-topicos';
  title: string;
  meta: string;
  done: number;
  goal: number;
  /** XP de bônus ao cumprir (além do XP normal de cada registro). */
  bonus: number;
}

/** Segunda-feira da semana de `day`. */
export function mondayOf(day: string): string {
  const wd = fromISO(day).getDay();
  return addDays(day, wd === 0 ? -6 : 1 - wd);
}

const dayOf = (iso: string) => toISO(new Date(iso));
const isReview = (tag: string) => tag === 'Revisão';

function habitAttrs(h: Habit): Partial<Record<AttrCode, number>> {
  const each = h.attrs.length === 1 ? 3 : 2;
  return Object.fromEntries(h.attrs.map((a) => [a, each]));
}

/** Dias (AAAA-MM-DD) com registro no diário (sem contar as revisões). */
export function diaryDays(d: AppData): Set<string> {
  return new Set(d.journal.filter((j) => !isReview(j.tag)).map((j) => dayOf(j.createdAt)));
}

/** Quantas vezes o ritmo do Diário pede por semana (0 = "quando der", sem meta). */
export function diaryGoal(r: JournalRhythm): number {
  if (r.mode === 'todo-dia') return 7;
  if (r.mode === 'semana') return r.perWeek;
  if (r.mode === 'dias') return r.days.length;
  return 0;
}

/** Registros que contam para a meta da semana que começa em `monday` (até `to`). */
function diaryCount(r: JournalRhythm, days: Set<string>, monday: string, to: string): number {
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const day = addDays(monday, i);
    if (day > to) break;
    if (!days.has(day)) continue;
    if (r.mode === 'dias' && !r.days.includes(fromISO(day).getDay())) continue;
    n++;
  }
  return n;
}

/** Missões de hoje, na ordem: hábitos (pelo horário), tarefas, contas, diário e hábitos a abandonar. */
export function missionsToday(d: AppData, today: string): Mission[] {
  if (isFreeDay(d, today)) return [];
  const out: Mission[] = [];
  const habits = d.habits.filter((h) => (h.kind === 'ritual' || h.kind === 'construir') && isScheduled(h, today) && !isAuto(h, today)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
  for (const h of habits) {
    const r = REWARDS[h.kind as 'ritual' | 'construir'];
    out.push({
      id: `h:${h.id}`,
      kind: h.kind as 'ritual' | 'construir',
      title: h.name,
      meta: `Corpo e mente · ${h.kind === 'ritual' ? 'Ritual' : 'Hábito em construção'}${h.time ? ` · ${h.time}` : ''}`,
      xp: r.xp,
      gold: r.gold,
      attrs: habitAttrs(h),
      done: h.checks.includes(today),
      action: { type: 'habit', id: h.id },
    });
  }
  // M54.3: blocos da rotina de hoje (os que pedem algo; os de hábito já estão acima).
  const marks = d.rotinas.marks[today] ?? {};
  for (const b of missionBlocks(d.rotinas, today)) {
    out.push({
      id: `r:${b.id}`,
      kind: 'rotina',
      title: b.name,
      meta: `Rotinas · ${b.start} a ${b.end}${marks[b.id] === 'pulei' ? ' · pulei, sem culpa' : ''}`,
      xp: REWARDS.rotina.xp,
      gold: REWARDS.rotina.gold,
      attrs: { DIS: 1 },
      done: marks[b.id] === 'feito',
      action: { type: 'block', id: b.id },
    });
  }
  for (const t of d.tasks) {
    if (!t.due) continue;
    const doneToday = t.done && t.doneAt !== null && dayOf(t.doneAt) === today;
    if (!(doneToday || (!t.done && t.due <= today))) continue;
    out.push({
      id: `t:${t.id}`,
      kind: 'tarefa',
      title: t.title,
      meta: `Agenda · Tarefa${t.due < today ? ' atrasada' : ''}`,
      xp: REWARDS.tarefa.xp,
      gold: REWARDS.tarefa.gold,
      attrs: {},
      done: t.done,
      action: { type: 'task', id: t.id },
    });
  }
  for (const e of d.expenses) {
    if (e.cardId || e.dueDate !== today || (e.paidAt !== null && e.paidAt !== today)) continue;
    out.push({
      id: `c:${e.id}`,
      kind: 'conta',
      title: `Pagar ${e.description}`,
      meta: `Finanças · vence hoje · ${e.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
      xp: REWARDS.conta.xp,
      gold: REWARDS.conta.gold,
      attrs: { DIS: 2 },
      done: e.paidAt === today,
      action: { type: 'bill', id: e.id },
    });
  }
  // N2.17e: guardar na caixinha enquanto o plano do período não foi cumprido (ou cumprido hoje).
  for (const b of d.boxes ?? []) {
    const st = planStatus(b, today);
    if (!st || !b.plan) continue;
    const savedToday = b.moves.some((m) => m.kind === 'plano' && m.date === today);
    if (!st.pending && !savedToday) continue;
    const money = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    out.push({
      id: `b:${b.id}`,
      kind: 'caixinha',
      title: `Guardar ${money(b.plan.amount)} em ${b.name}`,
      meta: `Finanças › Caixinhas · plano de ${money(b.plan.amount)} por ${b.plan.every === 'semana' ? 'semana' : 'mês'}`,
      xp: REWARDS.caixinha.xp,
      gold: REWARDS.caixinha.gold,
      attrs: { DIS: 3 },
      done: savedToday,
      action: { type: 'box', id: b.id, amount: b.plan.amount },
    });
  }
  // N19B: guardar no desafio de economia enquanto o período está sem depósito (ou guardou hoje).
  for (const x of d.desafios ?? []) {
    const b = d.boxes.find((y) => y.id === x.boxId);
    if (!b) continue;
    const savedToday = movimentos(x, b).some((m) => (m.kind === 'plano' || m.kind === 'extra') && m.date === today);
    const l = lembrete(x, b, today);
    if (!l && !savedToday) continue;
    const money = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    out.push({
      id: `dz:${x.id}`,
      kind: 'caixinha',
      title: l ? `Guardar ${money(l.valor)} em ${x.nome}` : `Guardou em ${x.nome}`,
      meta: 'Finanças › Desafio de economia',
      xp: REWARDS.caixinha.xp,
      gold: REWARDS.caixinha.gold,
      attrs: { DIS: 3 },
      done: savedToday,
      action: { type: 'go', to: `financas/desafio/${x.id}` },
    });
  }
  const r = d.settings.journalRhythm;
  const days = diaryDays(d);
  const wrote = days.has(today);
  const weekGoal = diaryGoal(r);
  const weekDone = diaryCount(r, days, mondayOf(today), today);
  const diaryDay =
    r.mode === 'todo-dia' || (r.mode === 'dias' && r.days.includes(fromISO(today).getDay())) || (r.mode === 'semana' && (wrote || weekDone < weekGoal)) || (r.mode === 'livre' && wrote);
  if (diaryDay)
    out.push({
      id: 'diario',
      kind: 'diario',
      title: 'Escrever no diário',
      meta: r.mode === 'semana' ? `Diário · ${Math.min(weekDone, weekGoal)} de ${weekGoal} nesta semana` : 'Diário',
      xp: REWARDS.diario.xp,
      gold: REWARDS.diario.gold,
      attrs: { SAB: 1 },
      done: wrote,
      action: { type: 'go', to: 'diario/nova' },
    });
  for (const h of d.habits) {
    if (h.kind !== 'abandonar' || isArchived(h, today) || h.startDate > today) continue;
    const last = [h.startDate, ...h.slips.filter((s) => s <= today)].sort().pop()!;
    const clean = Math.max(0, Math.round((fromISO(today).getTime() - fromISO(last).getTime()) / 86_400_000));
    const slipped = h.slips.includes(today);
    out.push({
      id: `a:${h.id}`,
      kind: 'abandonar',
      title: `Dia sem ${h.name.replace(/^(parar de|largar|sem)\s+/i, '')}`,
      meta: slipped ? 'Recaída registrada hoje. O contador recomeça amanhã, e nada do que você ganhou some.' : `Corpo e mente · ${clean} ${clean === 1 ? 'dia' : 'dias'} sem`,
      xp: REWARDS.abandonar.xp,
      gold: REWARDS.abandonar.gold,
      attrs: habitAttrs(h),
      done: !slipped,
      action: { type: 'none' },
    });
  }
  return out;
}

/** Missões da semana: o Diário no ritmo escolhido (bônus de 10 XP por vez combinada) e a revisão semanal. */
export function missionsWeek(d: AppData, today: string): WeekMission[] {
  const out: WeekMission[] = [];
  const r = d.settings.journalRhythm;
  const monday = mondayOf(today);
  const goal = diaryGoal(r);
  if (goal > 0) {
    const days = r.mode === 'dias' ? ` (${r.days.length} dias certos)` : '';
    out.push({ id: 'diario', title: `Escrever ${goal === 7 ? 'todos os dias' : `${goal} ${goal === 1 ? 'vez' : 'vezes'}`} nesta semana${days}`, meta: 'Diário · no ritmo que você escolheu', done: Math.min(goal, diaryCount(r, diaryDays(d), monday, today)), goal, bonus: 10 * goal });
  }
  const reviewed = d.journal.some((j) => isReview(j.tag) && dayOf(j.createdAt) >= monday && dayOf(j.createdAt) <= addDays(monday, 7));
  // N17.5a: encontrar alguém da lista de Pessoas (só com gente na lista e o módulo à mostra; sem punição).
  if (d.people.length && !d.settings.hiddenModules.includes('pessoas')) {
    const days = peopleDays(d, 'seen', today);
    const met = [...days].some((x) => x >= monday);
    out.push({ id: 'pessoas', title: 'Encontrar uma pessoa da lista', meta: 'Pessoas · ver alguém querido, quando der', done: met ? 1 : 0, goal: 1, bonus: PEOPLE_WEEK_BONUS });
  }
  // N18: começar já vale (só com o Destravar à mostra).
  if (!d.settings.hiddenModules.includes('destravar'))
    out.push({ id: 'comecar', title: `Começar ${START_WEEK_GOAL} coisas com 2 minutos`, meta: 'Destravar · não precisa terminar', done: Math.min(START_WEEK_GOAL, startsBetween(d, monday, today)), goal: START_WEEK_GOAL, bonus: START_WEEK_BONUS });
  // M72d: Estudos (só com curso em andamento ou perguntas no Revisar).
  if (d.study && studyGoing(d.study) && !d.settings.hiddenModules.includes('estudos')) {
    const w = studyWeek(d.study, monday, today);
    out.push({ id: 'estudos-revisar', title: `Revisar em ${REVIEW_WEEK_GOAL} dias nesta semana`, meta: 'Estudos · Revisar, um pouco por dia', done: Math.min(REVIEW_WEEK_GOAL, w.reviews), goal: REVIEW_WEEK_GOAL, bonus: REVIEW_WEEK_BONUS });
    out.push({ id: 'estudos-topicos', title: `Concluir ${TOPICS_WEEK_GOAL} tópicos explicando`, meta: 'Estudos · Concluí, com suas palavras', done: Math.min(TOPICS_WEEK_GOAL, w.topics), goal: TOPICS_WEEK_GOAL, bonus: TOPICS_WEEK_BONUS });
  }
  out.push({ id: 'revisao', title: 'Fazer a revisão semanal', meta: 'Revisão semanal · olhar a semana que passou', done: reviewed ? 1 : 0, goal: 1, bonus: 0 });
  return out;
}

/**
 * Semanas fechadas (desde o desbloqueio da Jornada) em que a meta do Diário foi cumprida,
 * e o XP de bônus somado. Usa o ritmo atual.
 */
export function weeklyBonus(d: AppData, today: string): { weeks: number; xp: number } {
  const goal = diaryGoal(d.settings.journalRhythm);
  const from = d.settings.journeyUnlockedAt;
  if (goal === 0 || !from) return { weeks: 0, xp: 0 };
  const days = diaryDays(d);
  let weeks = 0;
  for (let m = mondayOf(from.slice(0, 10)); addDays(m, 6) <= today; m = addDays(m, 7)) {
    if (diaryCount(d.settings.journalRhythm, days, m, addDays(m, 6)) >= goal) weeks++;
  }
  // A semana atual conta assim que a meta é cumprida.
  const cur = mondayOf(today);
  if (cur >= mondayOf(from.slice(0, 10)) && addDays(cur, 6) > today && diaryCount(d.settings.journalRhythm, days, cur, today) >= goal) weeks++;
  return { weeks, xp: weeks * 10 * goal };
}

/** N17.5a: dias (até `today`) em que viu (`seen`) ou falou (`talked`) com alguém da lista. */
export function peopleDays(d: AppData, kind: 'seen' | 'talked', today: string): Set<string> {
  return new Set((d.people ?? []).flatMap((p) => p[kind]).filter((x) => x <= today));
}

/**
 * N17.5a: semanas (desde o desbloqueio da Jornada) em que viu alguém da lista, e o XP de bônus.
 * A semana atual conta assim que encontrar alguém. Semana sem encontro não tira nada.
 */
export function peopleWeekBonus(d: AppData, today: string): { weeks: number; xp: number } {
  const from = d.settings.journeyUnlockedAt;
  if (!from) return { weeks: 0, xp: 0 };
  const start = mondayOf(from.slice(0, 10));
  const weeks = new Set([...peopleDays(d, 'seen', today)].filter((x) => x >= start).map(mondayOf)).size;
  return { weeks, xp: weeks * PEOPLE_WEEK_BONUS };
}

/** N18: semanas (desde o desbloqueio da Jornada) com a missão "Começar 5 coisas" cumprida, e o XP de bônus. */
export function startWeekBonus(d: AppData, today: string): { weeks: number; xp: number } {
  const from = d.settings.journeyUnlockedAt;
  if (!from) return { weeks: 0, xp: 0 };
  const start = mondayOf(from.slice(0, 10));
  const count = new Map<string, number>();
  for (const s of d.destravar?.starts ?? []) if (s.date >= start && s.date <= today) count.set(mondayOf(s.date), (count.get(mondayOf(s.date)) ?? 0) + 1);
  const weeks = [...count.values()].filter((n) => n >= START_WEEK_GOAL).length;
  return { weeks, xp: weeks * START_WEEK_BONUS };
}
