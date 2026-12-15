/**
 * N13 Metamorfose, pacote 6: o chefe do evento, "O Excesso", na Jornada. Regras puras.
 * - Símbolo do grande desafio do ano, não inimigo de acumular tarefas: quem o vence é o avanço
 *   nos objetivos grandes reais da edição (média das metas ligadas a eles; concluído = 100%).
 * - Vida do chefe = 100 − avanço médio. Três confrontos: revisão de 3 meses (vence com 25%),
 *   revisão de 6 meses (50%) e o final em dezembro (75%).
 * - Cada confronto fica aberto do dia dele até o próximo; dá para tentar de novo enquanto estiver aberto.
 *   Perder não tira nada: o chefe segue e dá para vencê-lo no próximo.
 * - Prêmio: XP e ouro por confronto vencido; o final dá o item raro do ano, "Asa de AAAA".
 * - Só com a edição Ativa e Eventos especiais ligados (o cartão mora na Jornada).
 */
import type { AppData, MetaBossFight, Metamorfose } from './types.ts';
import { activeEdition, marks } from './metaAcompanhamento.ts';
import { bigGoalView } from './grandes.ts';
import { allGoals } from './objetivos.ts';
import { addDays } from './utils.ts';

export const META_BOSS = {
  name: 'O Excesso',
  taunt: 'Mais uma coisinha… e mais outra. Para que escolher, se dá para fazer tudo ao mesmo tempo?',
};

export interface MetaFightRule {
  n: 1 | 2 | 3;
  label: string;
  /** Avanço médio que vence o confronto. */
  need: number;
  xp: number;
  gold: number;
}

export const FIGHTS: MetaFightRule[] = [
  { n: 1, label: 'Revisão de 3 meses', need: 25, xp: 60, gold: 30 },
  { n: 2, label: 'Revisão de 6 meses', need: 50, xp: 100, gold: 50 },
  { n: 3, label: 'Final de dezembro', need: 75, xp: 150, gold: 75 },
];

/** Nome do item raro do ano (só no evento). */
export const wingName = (year: number) => `Asa de ${year}`;

/** Objetivos grandes da edição: os que nasceram da proposta (`source`). */
export function metaBossGoals(d: AppData, ed: Metamorfose, today: string) {
  const goals = allGoals(d, today);
  return d.bigGoals.filter((b) => b.source === `metamorfose:${ed.id}`).map((b) => bigGoalView(b, goals, today));
}

/** Avanço médio (0 a 100) nos objetivos grandes da edição; 0 sem objetivos. */
export function metaBossPct(d: AppData, ed: Metamorfose, today: string): number {
  const v = metaBossGoals(d, ed, today);
  return v.length ? Math.round(v.reduce((s, x) => s + x.pct, 0) / v.length) : 0;
}

export interface MetaFightWindow {
  n: 1 | 2 | 3;
  /** Abre neste dia (AAAA-MM-DD). */
  from: string;
  /** Fecha no dia anterior a este. */
  to: string;
}

/**
 * Janelas dos confrontos: 3 meses → 6 meses → 1º de dezembro → fim do ano.
 * Edição assinada tarde: o confronto que cairia em dezembro ou depois não acontece (só o final).
 */
export function fightWindows(ed: Metamorfose): MetaFightWindow[] {
  const ms = marks(ed);
  if (!ms.length) return [];
  const dec = `${ed.year}-12-01`;
  const end = `${ed.year + 1}-01-01`;
  const starts: [1 | 2 | 3, string][] = [[1, ms[0].date], [2, ms[1].date], [3, dec]];
  const kept = starts.filter(([n, from]) => n === 3 || from < dec);
  return kept.map(([n, from], i) => ({ n, from, to: kept[i + 1]?.[1] ?? end }));
}

export type MetaFightStatus = 'breve' | 'aberto' | 'vencido' | 'escapou';

export interface MetaBossView {
  year: number;
  editionId: string;
  /** Avanço médio agora e vida do chefe (100 − avanço). */
  pct: number;
  hp: number;
  /** Objetivos grandes da edição e quantos têm metas ligadas. */
  goals: number;
  linked: number;
  fights: (MetaFightRule & MetaFightWindow & { status: MetaFightStatus; last: MetaBossFight | null })[];
  /** Confronto aberto hoje e ainda não vencido. */
  open: (MetaFightRule & MetaFightWindow) | null;
  /** Próximo confronto (dia em que abre), se ainda vier. */
  next: string | null;
  /** Venceu o final: ganhou a Asa do ano. */
  beaten: boolean;
}

function statusOf(w: MetaFightWindow, last: MetaBossFight | null, today: string): MetaFightStatus {
  if (last?.won) return 'vencido';
  if (today < w.from) return 'breve';
  if (today < w.to) return 'aberto';
  return 'escapou';
}

/** O chefe da edição Ativa, com Eventos especiais ligados; null fora do evento ou antes de assinar. */
export function metaBoss(d: AppData, today: string): MetaBossView | null {
  if (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos')) return null;
  const ed = activeEdition(d);
  if (!ed) return null;
  const ws = fightWindows(ed);
  if (!ws.length) return null;
  const views = metaBossGoals(d, ed, today);
  const pct = views.length ? Math.round(views.reduce((s, x) => s + x.pct, 0) / views.length) : 0;
  const fights = ws.map((w) => {
    const rule = FIGHTS.find((f) => f.n === w.n)!;
    const last = ed.bossFights.find((f) => f.n === w.n) ?? null;
    return { ...rule, ...w, status: statusOf(w, last, today), last };
  });
  const o = fights.find((f) => f.status === 'aberto') ?? null;
  return {
    year: ed.year,
    editionId: ed.id,
    pct,
    hp: 100 - pct,
    goals: views.length,
    linked: views.filter((v) => v.linked.length > 0 || !!v.goal.doneAt).length,
    fights,
    open: o ? { n: o.n, label: o.label, need: o.need, xp: o.xp, gold: o.gold, from: o.from, to: o.to } : null,
    next: fights.find((f) => f.status === 'breve')?.from ?? null,
    beaten: fights.some((f) => f.n === 3 && f.status === 'vencido'),
  };
}

/** Enfrentar o chefe no confronto aberto: guarda o avanço de hoje; vencido não muda mais. */
export function fightBoss(d: AppData, today: string): AppData {
  const v = metaBoss(d, today);
  if (!v?.open) return d;
  const n = v.open.n;
  const fight: MetaBossFight = { n, at: today, pct: v.pct, won: v.pct >= v.open.need };
  const stamp = new Date().toISOString();
  return {
    ...d,
    metamorfoses: d.metamorfoses.map((m) =>
      m.id === v.editionId ? { ...m, bossFights: [...m.bossFights.filter((f) => f.n !== n), fight].sort((a, b) => a.n - b.n), updatedAt: stamp } : m,
    ),
  };
}

/** XP e ouro dos confrontos vencidos, em todas as edições assinadas. */
export function metaBossXp(d: Pick<AppData, 'metamorfoses'>, today: string): { count: number; xp: number; gold: number } {
  let count = 0;
  let xp = 0;
  let gold = 0;
  for (const ed of d.metamorfoses ?? []) {
    if (!ed.commitment) continue;
    for (const f of ed.bossFights ?? []) {
      if (!f.won || f.at > today) continue;
      const r = FIGHTS.find((x) => x.n === f.n)!;
      count++;
      xp += r.xp;
      gold += r.gold;
    }
  }
  return { count, xp, gold };
}

/** Asas já ganhas (uma por edição com o final vencido), da mais nova para a mais antiga. */
export function metaWings(d: Pick<AppData, 'metamorfoses'>): { year: number; at: string }[] {
  return (d.metamorfoses ?? [])
    .map((ed) => ({ year: ed.year, f: (ed.bossFights ?? []).find((f) => f.n === 3 && f.won) }))
    .filter((x): x is { year: number; f: MetaBossFight } => !!x.f)
    .map((x) => ({ year: x.year, at: x.f.at }))
    .sort((a, b) => b.year - a.year);
}

/** Dia em que o confronto fecha (último dia aberto). */
export const lastDay = (w: MetaFightWindow) => addDays(w.to, -1);
