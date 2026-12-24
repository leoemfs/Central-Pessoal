/**
 * Objetivos grandes (N10.2): juntam metas de qualquer módulo (ex.: "Viajar em julho" = caixinha + hábito + ciclo).
 * O objetivo grande só guarda os endereços das metas ligadas (`${kind}:${refId}`, os mesmos ids de `allGoals`);
 * a meta continua morando no módulo dela. O progresso é a média das metas ligadas.
 * 4C: a tarefa pode "fazer parte de" um objetivo grande (`task.goalId`); aparece nele, sem mudar o progresso.
 * N13 (pacote 2c): os objetivos da proposta aceita da Metamorfose viram objetivos grandes (uma vez só).
 */
import type { AppData, BigGoal, BigGoalPriority, Task } from './types.ts';
import type { GoalView } from './objetivos.ts';
import { todayISO, uid } from './utils.ts';

export const PRIORITIES: { value: BigGoalPriority; label: string }[] = [
  { value: 'alta', label: 'Alta' },
  { value: 'media', label: 'Média' },
  { value: 'baixa', label: 'Baixa' },
];
const PRIO_ORDER: Record<BigGoalPriority, number> = { alta: 0, media: 1, baixa: 2 };

export function newBigGoal(now: string = new Date().toISOString()): BigGoal {
  return { id: uid(), title: '', deadline: null, priority: 'media', criterion: '', note: '', links: [], doneAt: null, createdAt: now, source: '' };
}

export interface BigGoalView {
  goal: BigGoal;
  /** Metas ligadas que ainda existem. */
  linked: GoalView[];
  /** 0 a 100: média das metas ligadas (concluído = 100). */
  pct: number;
  status: 'andando' | 'atrasada' | 'concluida';
}

/** Progresso e situação de um objetivo grande, a partir das metas do app (`allGoals`). */
export function bigGoalView(b: BigGoal, goals: GoalView[], today: string = todayISO()): BigGoalView {
  const byId = new Map(goals.map((g) => [g.id, g]));
  // N19E: caixinha ligada que virou desafio continua ligada (pelo desafio).
  for (const g of goals) if (g.alias && !byId.has(g.alias)) byId.set(g.alias, g);
  const linked = b.links.map((id) => byId.get(id)).filter((g): g is GoalView => !!g);
  const avg = linked.length ? Math.round(linked.reduce((s, g) => s + (g.status === 'concluida' ? 100 : g.pct), 0) / linked.length) : 0;
  const status = b.doneAt ? 'concluida' : b.deadline && b.deadline < today ? 'atrasada' : 'andando';
  return { goal: b, linked, pct: b.doneAt ? 100 : avg, status };
}

/** Objetivos em andamento: atrasados, depois prioridade, depois prazo mais perto. */
export function openBigGoals(d: Pick<AppData, 'bigGoals'>, goals: GoalView[], today: string = todayISO()): BigGoalView[] {
  const rank = (v: BigGoalView) => (v.status === 'atrasada' ? 0 : 1);
  return d.bigGoals
    .filter((b) => !b.doneAt)
    .map((b) => bigGoalView(b, goals, today))
    .sort((a, b) => rank(a) - rank(b) || PRIO_ORDER[a.goal.priority] - PRIO_ORDER[b.goal.priority] || (a.goal.deadline ?? '9999').localeCompare(b.goal.deadline ?? '9999'));
}

/** Objetivo grande concluído no formato das metas, para a lista de Concluídos. */
export function doneBigGoalViews(d: Pick<AppData, 'bigGoals'>): GoalView[] {
  return d.bigGoals
    .filter((b) => b.doneAt)
    .map((b) => ({
      id: `grande:${b.id}`, kind: 'grande' as const, refId: b.id, area: 'voce' as const, title: b.title, where: 'Evolução › Grandes',
      pct: 100, value: `${b.links.length} ${b.links.length === 1 ? 'meta ligada' : 'metas ligadas'}`, deadline: b.deadline,
      status: 'concluida' as const, late: '', doneAt: b.doneAt, to: 'grandes',
    }));
}

export function saveBigGoal(b: BigGoal) {
  return (d: AppData): AppData => ({
    ...d,
    bigGoals: d.bigGoals.some((x) => x.id === b.id) ? d.bigGoals.map((x) => (x.id === b.id ? b : x)) : [b, ...d.bigGoals],
  });
}

export function removeBigGoal(id: string) {
  return (d: AppData): AppData => ({ ...d, bigGoals: d.bigGoals.filter((b) => b.id !== id), deleted: { ...d.deleted, [id]: new Date().toISOString() } });
}

/** Liga ou desliga uma meta (`${kind}:${refId}`). */
export function toggleLink(b: BigGoal, goalId: string): BigGoal {
  return { ...b, links: b.links.includes(goalId) ? b.links.filter((x) => x !== goalId) : [...b.links, goalId] };
}

/** 4C: tarefas que fazem parte do objetivo: as abertas primeiro (prazo mais perto antes), depois as feitas (mais novas antes). */
export function tasksOfGoal(tasks: Task[], goalId: string): Task[] {
  return tasks
    .filter((t) => t.goalId === goalId)
    .sort((a, b) =>
      a.done !== b.done ? (a.done ? 1 : -1) : a.done ? (b.doneAt ?? '').localeCompare(a.doneAt ?? '') : (a.due ?? '9999').localeCompare(b.due ?? '9999'),
    );
}

/** 4C: objetivos para o "Faz parte de": os em andamento, e o que a tarefa já tem mesmo se foi concluído. */
export function goalChoices(d: Pick<AppData, 'bigGoals'>, current?: string): BigGoal[] {
  return d.bigGoals.filter((b) => !b.doneAt || b.id === current);
}

// ---------- Metamorfose (N13, pacote 2c) ----------

/** Id fixo do objetivo grande que nasce do objetivo `i` da proposta (assim não se repete entre aparelhos). */
export const metaGoalId = (editionId: string, i: number) => `meta-${editionId}-g${i}`;

/**
 * Cria os objetivos grandes dos objetivos da proposta aceita (prazo: fim do ano da edição).
 * Uma vez só: o id criado fica em `proposal.created`; se a pessoa excluir o objetivo, ele não volta.
 */
export function withMetaGoals(d: AppData, now: string = new Date().toISOString()): AppData {
  let bigGoals = d.bigGoals;
  let changed = false;
  const metamorfoses = d.metamorfoses.map((m) => {
    const p = m.proposal;
    if (!p?.acceptedAt || !p.goals.length) return m;
    const ids = p.goals.map((_, i) => metaGoalId(m.id, i));
    const missing = ids.filter((id) => !p.created.includes(id));
    if (!missing.length) return m;
    changed = true;
    const add: BigGoal[] = [];
    p.goals.forEach((title, i) => {
      const id = ids[i];
      if (p.created.includes(id) || bigGoals.some((b) => b.id === id)) return;
      add.push({
        id, title, deadline: `${m.year}-12-31`, priority: i === 0 ? 'alta' : 'media', criterion: '',
        note: `Da Metamorfose ${m.year}.`, links: [], doneAt: null, createdAt: now, source: `metamorfose:${m.id}`,
      });
    });
    bigGoals = [...add, ...bigGoals];
    return { ...m, proposal: { ...p, created: [...p.created, ...missing] } };
  });
  return changed ? { ...d, bigGoals, metamorfoses } : d;
}

export function normalizeBigGoals(x: unknown): BigGoal[] {
  if (!Array.isArray(x)) return [];
  const str = (v: unknown) => (typeof v === 'string' ? v : '');
  const prio = (v: unknown): BigGoalPriority => (v === 'alta' || v === 'baixa' ? v : 'media');
  return x
    .filter((b): b is Record<string, unknown> => typeof b === 'object' && b !== null && typeof (b as Record<string, unknown>).id === 'string')
    .map((b) => ({
      id: b.id as string,
      title: str(b.title),
      deadline: typeof b.deadline === 'string' && b.deadline ? b.deadline : null,
      priority: prio(b.priority),
      criterion: str(b.criterion),
      note: str(b.note),
      links: Array.isArray(b.links) ? b.links.filter((l): l is string => typeof l === 'string') : [],
      doneAt: typeof b.doneAt === 'string' && b.doneAt ? b.doneAt : null,
      createdAt: str(b.createdAt),
      source: str(b.source),
    }));
}
