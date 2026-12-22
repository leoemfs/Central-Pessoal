/**
 * N13 Metamorfose, pacote 5: missões do evento na Jornada (além das do dia e da semana). Regras puras.
 * - Cinco missões por mês, desde o mês do começo da contagem (assinatura ou 1º/01) até dezembro do ano da edição:
 *   construção, organização, reflexão, evolução e manutenção.
 * - Organização premia fazer menos: deixar ir um hábito (arquivar ou pausar) conclui a missão, como resolver uma pendência.
 * - Cada missão cumprida dá XP como as de hoje (20 XP · 10 ouro, igual a um hábito em construção).
 * - Nada é criado à parte: tudo sai dos registros (Núcleo, Agenda, Diário, Saúde, Objetivos). Mês sem missão não tira nada.
 */
import type { AppData, Metamorfose } from './types.ts';
import { doneDays } from './habits.ts';
import { activeEdition, markAnchor } from './metaAcompanhamento.ts';
import { sleepMinutes, waterMet } from './saude.ts';
import { addDays, addMonths, daysInMonth } from './utils.ts';

export const META_MISSION = { xp: 20, gold: 10 } as const;

export type MetaMissionId = 'construcao' | 'organizacao' | 'reflexao' | 'evolucao' | 'manutencao';

export interface MetaMission {
  id: MetaMissionId;
  /** Nome da categoria (Construção, Organização…). */
  kind: string;
  title: string;
  meta: string;
  done: number;
  goal: number;
  /** true = premia fazer menos. */
  less?: boolean;
  /** Onde fazer (rota do app). */
  to: string;
}

type Data = Pick<AppData, 'habits' | 'tasks' | 'journal' | 'health' | 'bigGoals'>;

const GOALS = { construcao: 12, reflexao: 4, manutencao: 20 } as const;

/** Hábitos ligados à edição (criados no aceite ou escolhidos para Integrar), arquivados inclusive. */
function metaHabitIds(ed: Metamorfose): Set<string> {
  const p = ed.proposal;
  if (!p) return new Set();
  return new Set([...p.created, ...Object.entries(p.choices).filter(([, c]) => c === 'integrar').map(([id]) => id), ...(ed.monthly ?? []).map((m) => m.createdId)]);
}

const inMonth = (day: string | null | undefined, month: string) => !!day && day.slice(0, 7) === month;

/** As cinco missões do mês `month` (AAAA-MM), contando até `today`. */
export function metaMissionsOf(d: Data, ed: Metamorfose, month: string, today: string): MetaMission[] {
  const last = `${month}-${String(daysInMonth(month)).padStart(2, '0')}`;
  const end = last < today ? last : today;
  const days = Array.from({ length: daysInMonth(month) }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`).filter((x) => x <= end);
  const ok = (day: string | null | undefined) => inMonth(day, month) && day! <= end;

  // Construção: dias com algum hábito da Metamorfose marcado.
  const ids = metaHabitIds(ed);
  const checked = new Set(d.habits.filter((h) => ids.has(h.id)).flatMap((h) => doneDays(h, end).filter((c) => ok(c))));

  // Organização: pendência antiga resolvida (tarefa concluída depois do prazo ou aberta há mais de 60 dias)
  // ou um hábito deixado ir (arquivado ou pausado) no mês. Fazer menos também conta.
  const solved = d.tasks.some((t) => {
    if (!t.done || !t.doneAt) return false;
    const day = t.doneAt.slice(0, 10);
    if (!ok(day)) return false;
    return t.due ? t.due < day : t.createdAt.slice(0, 10) < addDays(day, -60);
  });
  const letGo = d.habits.some((h) => ok(h.archivedAt) || h.pauses.some((p) => ok(p.from)));

  // Reflexão: dias com registro no Diário (sem contar as revisões).
  const wrote = new Set(d.journal.filter((j) => j.tag !== 'Revisão').map((j) => j.createdAt.slice(0, 10)).filter((x) => ok(x)));

  // Evolução: um objetivo grande concluído no mês.
  const evolved = (d.bigGoals ?? []).some((b) => ok(b.doneAt?.slice(0, 10)));

  // Manutenção: dias com a base cuidada (sono anotado ou meta de água batida).
  const base = days.filter((x) => {
    const e = d.health?.sleep[x];
    return (!!e && !!e.bed && !!e.wake && sleepMinutes(e) > 0) || (!!d.health && waterMet(d, x));
  }).length;

  return [
    { id: 'construcao', kind: 'Construção', title: `Marcar um hábito da Metamorfose em ${GOALS.construcao} dias`, meta: 'Corpo e mente · os hábitos que você assinou', done: Math.min(checked.size, GOALS.construcao), goal: GOALS.construcao, to: 'nucleo/rituais' },
    { id: 'organizacao', kind: 'Organização', title: 'Resolver uma pendência ou deixar ir um compromisso', meta: 'Fazer menos também conta: arquivar ou pausar um hábito conclui', done: solved || letGo ? 1 : 0, goal: 1, less: true, to: 'nucleo/rituais' },
    { id: 'reflexao', kind: 'Reflexão', title: `Escrever no Diário em ${GOALS.reflexao} dias`, meta: 'Diário · o que mudou, o que está pesando', done: Math.min(wrote.size, GOALS.reflexao), goal: GOALS.reflexao, to: 'diario/nova' },
    { id: 'evolucao', kind: 'Evolução', title: 'Concluir um objetivo grande', meta: 'Objetivos · um passo grande, sem pressa', done: evolved ? 1 : 0, goal: 1, to: 'grandes' },
    { id: 'manutencao', kind: 'Manutenção', title: `Cuidar da base em ${GOALS.manutencao} dias`, meta: 'Saúde · sono anotado ou meta de água batida', done: Math.min(base, GOALS.manutencao), goal: GOALS.manutencao, to: 'saude' },
  ];
}

/** Meses da edição em que há missões: do mês do começo da contagem até dezembro (e nunca depois de hoje). */
export function metaMonths(ed: Metamorfose, today: string): string[] {
  const a = markAnchor(ed);
  if (!a) return [];
  const out: string[] = [];
  for (let m = a.slice(0, 7); m <= `${ed.year}-12` && m <= today.slice(0, 7); m = addMonths(m, 1)) out.push(m);
  return out;
}

/** Missões do mês atual: só com a edição Ativa e Eventos especiais ligados; null fora do evento. */
export function metaMissions(d: Data & Pick<AppData, 'metamorfoses' | 'settings'>, today: string): { year: number; month: string; list: MetaMission[] } | null {
  if (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos')) return null;
  const ed = activeEdition(d);
  if (!ed) return null;
  const month = today.slice(0, 7);
  if (!metaMonths(ed, today).includes(month)) return null;
  return { year: ed.year, month, list: metaMissionsOf(d, ed, month, today) };
}

/** XP das missões do evento: cada missão cumprida, em todos os meses de todas as edições assinadas. */
export function metaMissionsXp(d: Data & Pick<AppData, 'metamorfoses'>, today: string): { count: number; xp: number; gold: number } {
  let count = 0;
  for (const ed of d.metamorfoses ?? []) {
    if (!ed.commitment) continue;
    for (const m of metaMonths(ed, today)) count += metaMissionsOf(d, ed, m, today).filter((x) => x.done >= x.goal).length;
  }
  return { count, xp: count * META_MISSION.xp, gold: count * META_MISSION.gold };
}
