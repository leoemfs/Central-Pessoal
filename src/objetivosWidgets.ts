/**
 * E81, Objetivos: regras do widget "Objetivos" do Início, em P, M e G.
 * - Lista: metas em andamento ou atrasadas (sem orçamento, que tem widget próprio), na ordem
 *   atrasadas → prazo mais perto → maior % (decidido em 16/12: o P mostra a primeira, "a mais perto de acabar").
 * - "faltam 3": o que falta em cada meta (dinheiro, dias, tópicos, passos ou a quantidade de hoje).
 * - +1 só nas metas com número que se contam num toque, como no módulo: hábito com quantidade (+ o passo do hábito),
 *   hábito a construir (marca hoje) e metas de Carreira/Você (marca o próximo passo). Sempre com Desfazer.
 */
import type { AppData, CareerGoal, Habit } from './types.ts';
import type { GoalView } from './objetivos.ts';
import { allGoals, saveCareerGoal } from './objetivos.ts';
import { balance } from './boxes.ts';
import { guardado } from './desafios.ts';
import { cycleCounts } from './estudos.ts';
import { isAuto, isScheduled, progressToRitual, setAmount, toggleCheck } from './habits.ts';
import { formatMoney } from './utils.ts';

const brl = (n: number) => formatMoney(n).replace(/,00$/, '');
const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;
const faltam = (n: number, um: string, varios: string) => `${n === 1 ? 'falta' : 'faltam'} ${plural(n, um, varios)}`;

/** Metas para o widget, na ordem: atrasadas, prazo mais perto, maior %. */
export function widgetGoals(d: AppData, today: string): GoalView[] {
  const rank = (g: GoalView) => (g.status === 'atrasada' ? 0 : 1);
  return allGoals(d, today)
    .filter((g) => g.status !== 'concluida' && g.kind !== 'orcamento')
    .sort((a, b) => {
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      if (!!a.deadline !== !!b.deadline) return a.deadline ? -1 : 1;
      if (a.deadline && b.deadline && a.deadline !== b.deadline) return a.deadline.localeCompare(b.deadline);
      return b.pct - a.pct;
    });
}

const habitOf = (d: AppData, g: GoalView): Habit | undefined => (g.kind === 'habito' ? d.habits.find((h) => h.id === g.refId) : undefined);
const careerOf = (d: AppData, g: GoalView): CareerGoal | undefined =>
  g.kind === 'carreira' || g.kind === 'voce' ? d.career.goals.find((x) => x.id === g.refId) : undefined;

/** "faltam R$ 700", "faltam 3 dias", "faltam 2 passos", "faltam 500 ml hoje"… */
export function leftLabel(d: AppData, g: GoalView, today: string): string {
  if (g.kind === 'desafio') {
    const z = d.desafios.find((x) => x.id === g.refId);
    return z ? `faltam ${brl(Math.max(0, z.meta - guardado(z, d.boxes.find((b) => b.id === z.boxId))))}` : '';
  }
  if (g.kind === 'caixinha') {
    const b = d.boxes.find((x) => x.id === g.refId);
    return b?.target ? `faltam ${brl(Math.max(0, b.target - balance(b)))}` : '';
  }
  const h = habitOf(d, g);
  if (h) {
    if (h.kind === 'construir') {
      const p = progressToRitual(h);
      return faltam(Math.max(0, p.target - p.done), 'dia', 'dias');
    }
    const left = Math.max(0, (h.goal ?? 0) - (h.amounts[today] ?? 0));
    return left ? `faltam ${left}${h.unit ? ` ${h.unit}` : ''} hoje`.replace(/\s+/g, ' ') : 'feito hoje';
  }
  if (g.kind === 'ciclo') {
    const c = d.study.cycles.find((x) => x.id === g.refId);
    if (!c) return '';
    const n = cycleCounts(c);
    return faltam(n.total - n.done, 'tópico', 'tópicos');
  }
  const c = careerOf(d, g);
  if (c) {
    const left = c.steps.filter((s) => !s.done).length;
    return c.steps.length ? (left ? faltam(left, 'passo', 'passos') : 'todos os passos feitos') : 'sem passos';
  }
  return '';
}

/** Rótulo do botão de contar ("+1", "+250"), ou null quando a meta não se conta num toque agora. */
export function plusLabel(d: AppData, g: GoalView, today: string): string | null {
  const h = habitOf(d, g);
  if (h) {
    if (h.kind === 'construir') return isScheduled(h, today) && !h.checks.includes(today) ? '+1' : null;
    if (h.goal === null || isAuto(h, today)) return null;
    return `+${h.step > 0 ? h.step : 1}`;
  }
  const c = careerOf(d, g);
  if (c) return c.steps.some((s) => !s.done) ? '+1' : null;
  return null;
}

/** Contar +1 na meta, como no módulo. Devolve os dados iguais quando não há o que contar. */
export function plusOne(d: AppData, g: GoalView, today: string): AppData {
  if (!plusLabel(d, g, today)) return d;
  const h = habitOf(d, g);
  if (h) {
    if (h.kind === 'construir') return toggleCheck(h.id, today)(d);
    return setAmount(h.id, today, (h.amounts[today] ?? 0) + (h.step > 0 ? h.step : 1))(d);
  }
  const c = careerOf(d, g)!;
  const next = c.steps.find((s) => !s.done)!;
  return saveCareerGoal({ ...c, steps: c.steps.map((s) => (s.id === next.id ? { ...s, done: true } : s)) })(d);
}

/** Como a meta estava antes do toque (para o Desfazer). */
export type GoalSnap = { habit: Habit } | { career: CareerGoal } | null;

export function goalSnap(d: AppData, g: GoalView): GoalSnap {
  const h = habitOf(d, g);
  if (h) return { habit: h };
  const c = careerOf(d, g);
  return c ? { career: c } : null;
}

/** Desfazer: a meta volta exatamente como estava. */
export function restoreGoal(d: AppData, snap: GoalSnap): AppData {
  if (!snap) return d;
  if ('habit' in snap) return { ...d, habits: d.habits.map((h) => (h.id === snap.habit.id ? snap.habit : h)) };
  return saveCareerGoal(snap.career)(d);
}
