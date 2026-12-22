/**
 * Objetivos (N10.1): central de todas as metas do app.
 * Regra principal: a meta continua morando no módulo dela. Aqui só se lê e se muda a mesma informação
 * (caixinhas, hábitos, ciclos, orçamento). As metas próprias (áreas Carreira e Você) moram aqui (career.goals).
 */
import type { AppData, CareerGoal } from './types.ts';
import { balance } from './boxes.ts';
import { desafioDaCaixinha, guardado } from './desafios.ts';
import { budgetRows } from './budget.ts';
import { atRiskToday, isAuto, isPaused, progressToRitual } from './habits.ts';
import { cycleCounts } from './estudos.ts';
import { formatMoney, monthKey, todayISO, uid } from './utils.ts';

export type GoalArea = 'financas' | 'corpo' | 'estudos' | 'carreira' | 'voce';
/** 'grande' só aparece em Concluídos (objetivo grande concluído, N10.2). */
export type GoalKind = 'caixinha' | 'desafio' | 'habito' | 'ciclo' | 'orcamento' | 'carreira' | 'voce' | 'grande';
export type GoalStatus = 'andando' | 'atrasada' | 'concluida';

export const AREAS: { id: GoalArea; label: string }[] = [
  { id: 'financas', label: 'Finanças' },
  { id: 'corpo', label: 'Corpo e mente' },
  { id: 'estudos', label: 'Estudos' },
  { id: 'carreira', label: 'Carreira' },
  { id: 'voce', label: 'Você' },
];

export interface GoalView {
  /** `${kind}:${refId}` */
  id: string;
  kind: GoalKind;
  refId: string;
  area: GoalArea;
  title: string;
  /** Onde a meta mora ("Finanças › Caixinhas"). */
  where: string;
  /** 0 a 100. */
  pct: number;
  /** "R$ 300 de R$ 1.000", "12 de 66 dias"… */
  value: string;
  deadline: string | null;
  status: GoalStatus;
  /** Por que está atrasada ("passou do prazo", "passou do limite"…). */
  late: string;
  doneAt: string | null;
  /** Endereço para abrir no módulo (sem "#/"). */
  to: string;
  /** N19E: outro id que também aponta para esta meta (a caixinha que virou desafio, para os objetivos grandes). */
  alias?: string;
}

const pct = (a: number, b: number) => (b > 0 ? Math.max(0, Math.min(100, Math.round((a / b) * 100))) : 0);
const brl = (n: number) => formatMoney(n).replace(/,00$/, '');

/** Todas as metas do app, na ordem: atrasadas, andando (prazo mais perto primeiro) e concluídas (mais recentes primeiro). */
export function allGoals(d: AppData, today: string = todayISO()): GoalView[] {
  const out: GoalView[] = [];

  for (const b of d.boxes) {
    // N19E: caixinha com desafio em andamento aparece como o desafio (abaixo), não duas vezes.
    if (!b.target || desafioDaCaixinha(d, b.id)) continue;
    const bal = balance(b);
    const reached = bal >= b.target - 0.001;
    const done = b.realizedAt ?? (reached ? b.moves.map((m) => m.date).sort().at(-1) ?? today : null);
    const past = !done && !!b.deadline && b.deadline < today;
    out.push({
      id: `caixinha:${b.id}`, kind: 'caixinha', refId: b.id, area: 'financas',
      title: b.name, where: 'Finanças › Caixinhas',
      pct: pct(bal, b.target), value: `${brl(bal)} de ${brl(b.target)}`,
      deadline: b.deadline, status: done ? 'concluida' : past ? 'atrasada' : 'andando', late: past ? 'passou do prazo' : '',
      doneAt: done, to: 'financas/caixinhas',
    });
  }

  // N19E: desafios de economia (a meta do desafio; guardado com rendimento).
  for (const z of d.desafios ?? []) {
    if (z.situacao === 'arquivado' || z.situacao === 'cancelado') continue;
    const b = d.boxes.find((x) => x.id === z.boxId);
    const got = guardado(z, b);
    const reached = z.meta > 0 && got >= z.meta - 0.001;
    const done = z.situacao === 'concluido' || reached ? (b?.moves.filter((m) => m.desafioId === z.id).map((m) => m.date).sort().at(-1) ?? z.inicio) : null;
    const past = !done && !!z.prazo && z.prazo < today;
    out.push({
      id: `desafio:${z.id}`, kind: 'desafio', refId: z.id, area: 'financas',
      title: z.nome, where: 'Finanças › Desafios',
      pct: pct(got, z.meta), value: `${brl(got)} de ${brl(z.meta)}`,
      deadline: z.prazo, status: done ? 'concluida' : past ? 'atrasada' : 'andando', late: past ? 'passou do prazo' : '',
      doneAt: done, to: `financas/desafio/${z.id}`, alias: `caixinha:${z.boxId}`,
    });
  }

  for (const h of d.habits) {
    if (h.archivedAt || isPaused(h, today)) continue;
    const building = h.kind === 'construir';
    if (!building && !h.goal) continue;
    const risk = atRiskToday(h, today);
    if (building) {
      const p = progressToRitual(h);
      out.push({
        id: `habito:${h.id}`, kind: 'habito', refId: h.id, area: 'corpo',
        title: h.name, where: 'Corpo e mente › Hábitos',
        pct: pct(p.done, p.target), value: `${Math.min(p.done, p.target)} de ${p.target} dias`,
        deadline: null, status: p.ready ? 'concluida' : risk ? 'atrasada' : 'andando', late: risk ? 'falhou no último dia' : '',
        doneAt: p.ready ? [...h.checks].sort().at(-1) ?? today : null, to: 'nucleo/rituais',
      });
    } else if (isAuto(h, today)) {
      out.push({
        id: `habito:${h.id}`, kind: 'habito', refId: h.id, area: 'corpo',
        title: h.name, where: 'Corpo e mente › Hábitos',
        pct: 100, value: 'no automático',
        deadline: null, status: 'andando', late: '', doneAt: null, to: 'nucleo/rituais',
      });
    } else {
      const got = h.amounts[today] ?? 0;
      out.push({
        id: `habito:${h.id}`, kind: 'habito', refId: h.id, area: 'corpo',
        title: h.name, where: 'Corpo e mente › Hábitos',
        pct: pct(got, h.goal!), value: `hoje ${got} de ${h.goal} ${h.unit}`.trim(),
        deadline: null, status: risk ? 'atrasada' : 'andando', late: risk ? 'falhou no último dia' : '',
        doneAt: null, to: 'nucleo/rituais',
      });
    }
  }

  for (const c of d.study.cycles) {
    const n = cycleCounts(c);
    const done = c.finishedAt ?? (n.total > 0 && n.done === n.total ? c.topics.map((t) => t.doneAt ?? '').sort().at(-1) || today : null);
    out.push({
      id: `ciclo:${c.id}`, kind: 'ciclo', refId: c.id, area: 'estudos',
      title: c.name, where: 'Estudos › Ciclos',
      pct: n.pct, value: `${n.done} de ${n.total} tópicos`,
      deadline: null, status: done ? 'concluida' : 'andando', late: '',
      doneAt: done, to: `ciclos/${c.id}`,
    });
  }

  for (const r of budgetRows(d, monthKey(today), today)) {
    const cat = d.categories.find((c) => c.id === r.categoryId);
    const over = r.tone === 'red';
    out.push({
      id: `orcamento:${r.categoryId}`, kind: 'orcamento', refId: r.categoryId, area: 'financas',
      title: `Gastar até ${brl(r.budget)} com ${cat?.name ?? 'categoria'}`, where: 'Finanças › Orçamento',
      pct: Math.round(r.pct * 100), value: `${brl(r.spent)} de ${brl(r.budget)} este mês`,
      deadline: null, status: over ? 'atrasada' : 'andando', late: over ? 'passou do limite' : '',
      doneAt: null, to: 'controle',
    });
  }

  for (const g of d.career.goals) {
    const st = careerGoalProgress(g);
    const past = !g.doneAt && !!g.deadline && g.deadline < today;
    out.push({
      id: `${g.area}:${g.id}`, kind: g.area, refId: g.id, area: g.area,
      title: g.title || 'Meta sem nome', where: g.area === 'voce' ? 'Evolução › Você' : 'Evolução › Carreira',
      pct: st.pct, value: st.total ? `${st.done} de ${st.total} passos` : g.doneAt ? 'alcançada' : 'sem passos',
      deadline: g.deadline, status: g.doneAt ? 'concluida' : past ? 'atrasada' : 'andando', late: past ? 'passou do prazo' : '',
      doneAt: g.doneAt, to: 'objetivos',
    });
  }

  const rank: Record<GoalStatus, number> = { atrasada: 0, andando: 1, concluida: 2 };
  return out.sort((a, b) => {
    if (a.status !== b.status) return rank[a.status] - rank[b.status];
    if (a.status === 'concluida') return (b.doneAt ?? '').localeCompare(a.doneAt ?? '');
    if (!!a.deadline !== !!b.deadline) return a.deadline ? -1 : 1;
    return (a.deadline ?? '').localeCompare(b.deadline ?? '');
  });
}

export function goalSummary(goals: GoalView[], today: string = todayISO()) {
  const year = today.slice(0, 4);
  return {
    andando: goals.filter((g) => g.status === 'andando').length,
    atrasadas: goals.filter((g) => g.status === 'atrasada').length,
    concluidasNoAno: goals.filter((g) => g.status === 'concluida' && (g.doneAt ?? '').startsWith(year)).length,
  };
}

/** Para o Início: atrasadas e prazos dos próximos 30 dias (no máximo `n`). */
export function goalsToWatch(goals: GoalView[], today: string = todayISO(), n = 3): GoalView[] {
  const limit = new Date(`${today}T12:00:00`);
  limit.setDate(limit.getDate() + 30);
  const until = limit.toISOString().slice(0, 10);
  return goals.filter((g) => g.status === 'atrasada' || (g.status === 'andando' && g.deadline && g.deadline <= until)).slice(0, n);
}

// ---------- Metas de carreira (moram em Objetivos) ----------

export function careerGoalProgress(g: CareerGoal) {
  const total = g.steps.length;
  const done = g.steps.filter((s) => s.done).length;
  return { total, done, pct: g.doneAt ? 100 : pct(done, total) };
}

/** Meta que mora aqui em Objetivos (áreas Carreira e Você)? */
export const isOwnGoal = (g: GoalView) => g.kind === 'carreira' || g.kind === 'voce';

export function newCareerGoal(now: string = new Date().toISOString(), area: CareerGoal['area'] = 'carreira'): CareerGoal {
  return { id: uid(), area, title: '', note: '', deadline: null, steps: [], doneAt: null, createdAt: now };
}

export function saveCareerGoal(g: CareerGoal) {
  return (d: AppData): AppData => {
    const goals = d.career.goals.some((x) => x.id === g.id) ? d.career.goals.map((x) => (x.id === g.id ? g : x)) : [g, ...d.career.goals];
    return { ...d, career: { ...d.career, goals } };
  };
}

export function removeCareerGoal(id: string) {
  return (d: AppData): AppData => ({
    ...d,
    career: { ...d.career, goals: d.career.goals.filter((g) => g.id !== id) },
    deleted: { ...d.deleted, [id]: new Date().toISOString() },
  });
}

/** Editar a meta e o prazo de uma caixinha (é a mesma caixinha de Finanças). */
export function setBoxGoal(id: string, target: number | null, deadline: string | null) {
  return (d: AppData): AppData => ({
    ...d,
    boxes: d.boxes.map((b) => (b.id === id ? { ...b, target: target && target > 0 ? Math.round(target * 100) / 100 : null, deadline } : b)),
  });
}

/** Editar a meta de um hábito: dias para virar ritual (construir) ou quantidade por dia. */
export function setHabitGoal(id: string, p: { target?: number; goal?: number | null }) {
  return (d: AppData): AppData => ({
    ...d,
    habits: d.habits.map((h) =>
      h.id !== id ? h : { ...h, ...(p.target !== undefined ? { target: Math.max(1, Math.round(p.target)) } : {}), ...(p.goal !== undefined ? { goal: p.goal && p.goal > 0 ? p.goal : null } : {}) },
    ),
  });
}
