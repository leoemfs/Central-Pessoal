/**
 * N13 Metamorfose, pacote 7: encerramento anual. Regras puras, sem interface.
 * - Abre em 1º de dezembro do ano da edição (junto com o confronto final do chefe e o convite da próxima);
 *   o aviso fica no sino até 31/01. Depois disso, a edição Ativa ainda pode ser encerrada pela casa do evento.
 * - Retrospectiva: números do ano, intenção × realidade (o que foi proposto e o que aconteceu) e evolução registrada.
 * - Encerrar congela a retrospectiva na edição (`closing`) e a deixa "encerrada": nunca é recalculada nem sobrescrita.
 */
import { doneDays } from './habits.ts';
import type { AppData, Metamorfose, MetaClosing, MetaRetroLine } from './types.ts';
import { markAnchor, marks } from './metaAcompanhamento.ts';
import { FIGHTS, metaBossGoals, wingName } from './metaChefe.ts';
import { metaMissionsOf, metaMonths } from './metaMissoes.ts';
import { PHASE_LABEL, phaseOn } from './metaPet.ts';
import { hatched } from './metaVersao.ts';
import { comebackList, comebacks, phraseVotes } from './metaAno.ts';
import { INTENSITIES } from './metamorfose.ts';
import { fmtDuration, sleepMinutes, waterMet } from './saude.ts';
import { addDays, formatDMY } from './utils.ts';

/** Dia em que o encerramento abre e último dia do aviso no sino. */
export const closingOpens = (year: number) => `${year}-12-01`;
export const closingNoticeEnds = (year: number) => `${year + 1}-01-31`;

/** A edição Ativa que já pode ser encerrada hoje (a mais antiga, se houver mais de uma). */
export function closingEdition(d: Pick<AppData, 'metamorfoses'>, today: string): Metamorfose | undefined {
  return [...d.metamorfoses]
    .sort((a, b) => a.year - b.year)
    .find((m) => m.status === 'ativa' && !!m.commitment && !m.closing && today >= closingOpens(m.year));
}

/** Aviso do encerramento no sino: de 1º/12 a 31/01, com Eventos especiais ligado. */
export function closingNotice(d: Pick<AppData, 'metamorfoses' | 'settings'>, today: string): { year: number } | null {
  if (!d.settings.specialEvents || d.settings.hiddenModules.includes('eventos')) return null;
  const ed = closingEdition(d, today);
  return ed && today <= closingNoticeEnds(ed.year) ? { year: ed.year } : null;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Dias do ano da edição contados na retrospectiva: do começo da contagem até hoje (ou 31/12). */
function span(ed: Metamorfose, today: string): { from: string; to: string; days: string[] } {
  const from = markAnchor(ed) ?? `${ed.year}-01-01`;
  const end = `${ed.year}-12-31`;
  const to = today < end ? today : end;
  const days: string[] = [];
  for (let x = from; x <= to; x = addDays(x, 1)) days.push(x);
  return { from, to, days };
}

const metaHabitIds = (ed: Metamorfose) => {
  const p = ed.proposal;
  return p ? new Set([...p.created, ...Object.entries(p.choices).filter(([, c]) => c === 'integrar').map(([id]) => id), ...(ed.monthly ?? []).map((m) => m.createdId)]) : new Set<string>();
};

export interface MetaRetro {
  from: string;
  to: string;
  numbers: MetaRetroLine[];
  intent: MetaRetroLine[];
  evolution: MetaRetroLine[];
}

/** A retrospectiva da edição, calculada com os dados de hoje (encerrar congela o resultado). */
export function retrospective(d: AppData, ed: Metamorfose, today: string): MetaRetro {
  const { from, to, days } = span(ed, today);
  const inSpan = (x: string | null | undefined) => !!x && x.slice(0, 10) >= from && x.slice(0, 10) <= to;

  // Números do ano
  const numbers: MetaRetroLine[] = [];
  const nights = days.map((x) => d.health?.sleep[x]).filter((e): e is NonNullable<typeof e> => !!e && !!e.bed && !!e.wake && sleepMinutes(e) > 0);
  if (nights.length) {
    const avg = Math.round(nights.reduce((s, e) => s + sleepMinutes(e), 0) / nights.length);
    numbers.push({ title: 'Sono', text: `${plural(nights.length, 'noite anotada', 'noites anotadas')}, média de ${fmtDuration(avg)}`, ok: avg >= 7 * 60 });
  } else numbers.push({ title: 'Sono', text: 'nenhuma noite anotada', ok: null });
  const water = d.health ? days.filter((x) => waterMet(d, x)).length : 0;
  numbers.push({ title: 'Água', text: `meta batida em ${plural(water, 'dia', 'dias')}`, ok: water >= days.length / 2 ? true : null });
  const tasks = d.tasks.filter((t) => t.done && inSpan(t.doneAt)).length;
  numbers.push({ title: 'Tarefas', text: `${plural(tasks, 'concluída', 'concluídas')}` });
  const journal = d.journal.filter((j) => inSpan(j.createdAt));
  const reviews = journal.filter((j) => j.tag === 'Revisão').length;
  numbers.push({ title: 'Diário', text: `${plural(journal.length - reviews, 'registro', 'registros')} e ${plural(reviews, 'revisão semanal', 'revisões semanais')}` });

  // Intenção × realidade
  const intent: MetaRetroLine[] = [];
  const intensity = INTENSITIES.find((i) => i.id === ed.intensity)?.label ?? 'Leve';
  intent.push({ title: 'Intensidade', text: `${intensity}, assinada em ${ed.commitment ? formatDMY(ed.commitment.signedAt) : '—'}` });
  const ids = metaHabitIds(ed);
  for (const h of d.habits.filter((x) => ids.has(x.id))) {
    const quit = h.kind === 'abandonar';
    const n = (quit ? h.slips : doneDays(h, to)).filter((c) => inSpan(c)).length;
    if (quit && !(h.archivedAt && h.archivedAt.slice(0, 10) <= to)) {
      intent.push({ title: h.name, text: n ? `seguiu até o fim, com ${plural(n, 'recaída', 'recaídas')}` : 'seguiu até o fim, sem recaídas', ok: n === 0 ? true : null });
      continue;
    }
    const gone = !!h.archivedAt && h.archivedAt.slice(0, 10) <= to;
    intent.push(gone
      ? { title: h.name, text: `deixou ir em ${formatDMY(h.archivedAt!.slice(0, 10))}, depois de ${plural(n, 'dia marcado', 'dias marcados')}`, ok: false }
      : { title: h.name, text: `seguiu até o fim: ${plural(n, 'dia marcado', 'dias marcados')}`, ok: n >= days.length / 3 ? true : null });
  }
  // N13.1: desafios "uma vez" (tarefas da proposta e do mês).
  for (const t of d.tasks.filter((x) => ids.has(x.id))) {
    intent.push(t.done && t.doneAt
      ? { title: t.title, text: `feito em ${formatDMY(t.doneAt.slice(0, 10))}`, ok: true }
      : { title: t.title, text: 'ficou para depois', ok: null });
  }
  if (ed.monthly?.length) intent.push({ title: 'Desafios do mês', text: `${plural(ed.monthly.length, 'aceito', 'aceitos')} durante o ano` });
  const paused = Object.values(ed.proposal?.choices ?? {}).filter((c) => c === 'pausar').length;
  if (paused) intent.push({ title: 'Pausas', text: `${plural(paused, 'hábito ou ciclo pausado', 'hábitos ou ciclos pausados')} para abrir espaço`, ok: true });
  for (const g of metaBossGoals(d, ed, today)) {
    const done = !!g.goal.doneAt;
    intent.push({ title: g.goal.title, text: done ? `concluído em ${formatDMY(g.goal.doneAt!.slice(0, 10))}` : `${g.pct}% do caminho`, ok: done ? true : g.pct >= 50 ? null : false });
  }

  // Evolução registrada
  const evolution: MetaRetroLine[] = [];
  // N13.2 B: as retomadas valem mais que as sequências; frase sem nenhum dia não aparece (não é cobrança).
  const back = comebacks(d, ed, today);
  if (back.total) evolution.push({ title: 'Retomadas', text: `você voltou a tentar ${plural(back.total, 'vez', 'vezes')}: ${comebackList(back)}`, ok: true });
  for (const v of phraseVotes(d, ed, today)) if (v.days) evolution.push({ title: `Eu sou alguém que ${v.phrase}:`, text: plural(v.days, 'dia', 'dias'), ok: true });
  const phase = phaseOn(marks(ed).map((m) => m.date), to);
  if (hatched(ed)) evolution.push({ title: 'Borboleta', text: `chegou à fase ${PHASE_LABEL[phase]}`, ok: phase === 'borboleta' });
  const missions = metaMonths(ed, to).reduce((s, m) => s + metaMissionsOf(d, ed, m, to).filter((x) => x.done >= x.goal).length, 0);
  evolution.push({ title: 'Missões', text: `${plural(missions, 'missão cumprida', 'missões cumpridas')}` });
  const won = ed.bossFights.filter((f) => f.won);
  evolution.push({ title: 'O Excesso', text: `${won.length} de ${FIGHTS.length} confrontos vencidos`, ok: won.length ? true : null });
  if (won.some((f) => f.n === 3)) evolution.push({ title: 'Item raro', text: wingName(ed.year), ok: true });
  const revisions = ed.commitment?.past.length ?? 0;
  if (revisions) evolution.push({ title: 'Compromisso', text: `revisto ${revisions === 1 ? '1 vez' : `${revisions} vezes`}` });
  return { from, to, numbers, intent, evolution };
}

/** O confronto final com o chefe ainda está aberto e sem vitória? (vale avisar antes de encerrar) */
export function finalFightOpen(ed: Metamorfose, today: string): boolean {
  return today >= closingOpens(ed.year) && today <= `${ed.year}-12-31` && !ed.bossFights.some((f) => f.n === 3 && f.won);
}

/** Encerra a edição: congela a retrospectiva e a nota; a edição vira "encerrada". Já encerrada não muda. */
export function closeEdition(d: AppData, id: string, note: string, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === id);
  if (!ed || ed.status !== 'ativa' || ed.closing || today < closingOpens(ed.year)) return d;
  const r = retrospective(d, ed, today);
  const fix = (ls: MetaRetroLine[]) => ls.map((l) => ({ title: l.title, text: l.text, ok: l.ok ?? null }));
  const closing: MetaClosing = { closedAt: today, note: note.trim(), numbers: fix(r.numbers), intent: fix(r.intent), evolution: fix(r.evolution) };
  const stamp = new Date().toISOString();
  return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === id ? { ...m, status: 'encerrada' as const, closing, updatedAt: stamp } : m)) };
}
