/**
 * M63 parte 2: Sua história, a ficha técnica geral.
 * Lê todos os módulos e monta blocos de números, sem a pessoa preencher nada.
 * Cada linha diz de onde veio (`from`); o que não tem dado não aparece (linha e bloco somem).
 */
import type { AppData, Habit } from './types.ts';
import { addDays, addMonths, formatDMY, formatMoney, monthKey, sum } from './utils.ts';
import { diffDays, doneDays, isScheduled, startOf } from './habits.ts';
import { AREAS } from './profile.ts';
import { currentWork, CHANGE_LABEL, sortedChanges } from './carreira.ts';
import { balance } from './boxes.ts';
import { fmtDuration, nightsAverage, waterHabit, waterSetup } from './saude.ts';
import { moodInfo } from './mood.ts';
import { journeyStats } from './journey.ts';

export interface FichaLine {
  label: string;
  value: string;
  /** De onde veio o número (módulo › parte). */
  from: string;
}
export type FichaBlockId = 'voce' | 'dinheiro' | 'saude' | 'rotina' | 'mente' | 'conquistas' | 'jornada';
export interface FichaBlock {
  id: FichaBlockId;
  title: string;
  lines: FichaLine[];
}
export interface Milestone {
  date: string;
  text: string;
  from: string;
}
export interface Ficha {
  blocks: FichaBlock[];
  /** Conquistas com data, da mais nova para a mais antiga. */
  timeline: Milestone[];
}

const n = (x: number) => x.toLocaleString('pt-BR');
const plural = (x: number, one: string, many: string) => `${n(x)} ${x === 1 ? one : many}`;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** "há 3 meses", "há 1 ano e 2 meses", "há 12 dias". */
export function since(from: string, today: string): string {
  const days = Math.max(0, diffDays(from, today));
  if (days < 31) return days === 0 ? 'hoje' : `há ${plural(days, 'dia', 'dias')}`;
  const months = Math.floor(days / 30.44);
  if (months < 12) return `há ${plural(months, 'mês', 'meses')}`;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return `há ${plural(y, 'ano', 'anos')}${m ? ` e ${plural(m, 'mês', 'meses')}` : ''}`;
}

/** Maior sequência de dias programados seguidos cumpridos, em toda a vida do hábito. */
export function longestStreak(h: Habit, today: string): number {
  if (h.kind === 'abandonar') return 0;
  const done = new Set(doneDays(h, today));
  if (!done.size) return 0;
  let best = 0;
  let run = 0;
  let day = startOf(h);
  for (let guard = 0; day <= today && guard < 3700; guard++) {
    if (isScheduled(h, day)) {
      if (done.has(day)) best = Math.max(best, ++run);
      else if (day !== today) run = 0;
    }
    day = addDays(day, 1);
  }
  return best;
}

/** Média por mês dos últimos 12 meses fechados que tiveram algum valor (o mês atual fica fora). */
function monthlyAverage(items: { month: string; amount: number }[], today: string): number | null {
  const cur = monthKey(today);
  const first = addMonths(cur, -12);
  const byMonth = new Map<string, number>();
  for (const it of items) if (it.month >= first && it.month < cur) byMonth.set(it.month, (byMonth.get(it.month) ?? 0) + it.amount);
  const vals = [...byMonth.values()].filter((v) => v > 0);
  return vals.length ? Math.round(avg(vals) * 100) / 100 : null;
}

function journeyOn(d: AppData): boolean {
  const s = d.settings;
  return s.journeyChoice === 'quero' && !!s.journeyUnlockedAt && !s.hiddenModules.includes('jornada');
}

/** Dia em que a caixinha bateu a meta pela primeira vez (null se não bateu). */
function boxReached(b: AppData['boxes'][number]): string | null {
  if (!b.target) return null;
  let bal = 0;
  for (const m of b.moves.slice().sort((x, y) => x.date.localeCompare(y.date))) {
    bal += m.kind === 'retirada' ? -m.amount : m.amount;
    if (bal >= b.target) return m.date;
  }
  return null;
}
/** Dia em que a caixinha ficou pronta: bateu a meta ou foi realizada (null se nenhum dos dois). */
export const boxDone = (b: AppData['boxes'][number]): string | null => boxReached(b) ?? (b.realizedAt ? b.realizedAt.slice(0, 10) : null);

export interface Conquest {
  kind: 'meta' | 'caixinha' | 'estudo';
  /** Dia em que ficou pronta. */
  date: string;
  text: string;
  from: string;
  /** Módulo de onde veio (chave de `moduleOf`). */
  mod: string;
}

/** Estudos terminados, metas alcançadas e caixinhas completas: a linha do tempo daqui e o Seu retrato (M62b) contam as mesmas. */
export function conquests(d: Pick<AppData, 'study' | 'career' | 'boxes'>): Conquest[] {
  const out: Conquest[] = [];
  for (const c of d.study.cycles) if (c.finishedAt) out.push({ kind: 'estudo', date: c.finishedAt.slice(0, 10), text: `Terminou o estudo ${c.name}`, from: 'Estudos', mod: 'estudos' });
  for (const g of d.career.goals) if (g.doneAt) out.push({ kind: 'meta', date: g.doneAt.slice(0, 10), text: `Alcançou a meta: ${g.title}`, from: 'Objetivos', mod: g.area === 'voce' ? 'objetivos' : 'carreira' });
  for (const b of d.boxes) {
    const at = boxDone(b);
    if (at) out.push({ kind: 'caixinha', date: at, text: b.target ? `Juntou ${formatMoney(b.target)}: ${b.name}` : `Realizou a caixinha ${b.name}`, from: 'Finanças › Caixinhas', mod: 'financas' });
  }
  return out;
}

export function fichaTecnica(d: AppData, today: string): Ficha {
  const blocks: FichaBlock[] = [];
  const add = (id: FichaBlockId, title: string, lines: (FichaLine | null)[], keep = false) => {
    const ok = lines.filter((l): l is FichaLine => l !== null);
    if (ok.length || keep) blocks.push({ id, title, lines: ok });
  };
  const timeline: Milestone[] = [];

  // ---------- Você ----------
  const usedDays = new Set([...d.settings.activeDays, ...d.settings.visitDays].filter((x) => x <= today));
  const firstDay = [...usedDays].sort()[0] ?? null;
  const areas = d.profile.areas.map((a) => AREAS.find(([id]) => id === a)?.[1]).filter((x): x is string => !!x);
  add('voce', 'Você', [
    firstDay ? { label: 'No app desde', value: `${formatDMY(firstDay)} (${since(firstDay, today)})`, from: 'Uso do app' } : null,
    usedDays.size ? { label: 'Dias de uso', value: n(usedDays.size), from: 'Uso do app' } : null,
    areas.length ? { label: 'Quer melhorar', value: areas.join(', '), from: 'Você › entrevista' } : null,
  ]);
  if (firstDay) timeline.push({ date: firstDay, text: 'Começou a usar o app', from: 'Uso do app' });

  // ---------- Carreira e dinheiro ----------
  const work = currentWork(d.career.changes);
  const role = work ? [work.role, work.company].filter(Boolean).join(' · ') : '';
  const incomeAvg = monthlyAverage(
    d.incomes.filter((i) => i.receivedAt).map((i) => ({ month: monthKey(i.receivedAt as string), amount: i.amount })),
    today,
  );
  const expenseAvg = monthlyAverage(
    d.expenses.map((e) => ({ month: e.invoiceMonth ?? monthKey(e.dueDate), amount: e.amount })),
    today,
  );
  const boxes = d.boxes;
  const saved = sum(boxes.map((b) => balance(b)));
  add('dinheiro', 'Carreira e dinheiro', [
    role ? { label: 'Cargo', value: role, from: 'Carreira' } : null,
    work && work.salary > 0 ? { label: 'Salário declarado', value: formatMoney(work.salary), from: 'Carreira' } : null,
    incomeAvg !== null ? { label: 'Rendas por mês', value: `${formatMoney(incomeAvg)} em média`, from: 'Finanças › Entradas' } : null,
    boxes.length ? { label: 'Caixinhas', value: `${plural(boxes.length, 'caixinha', 'caixinhas')} · ${formatMoney(saved)} guardados`, from: 'Finanças › Caixinhas' } : null,
    expenseAvg !== null ? { label: 'Gastos por mês', value: `${formatMoney(expenseAvg)} em média`, from: 'Finanças › Despesas' } : null,
  ]);
  for (const c of sortedChanges(d.career.changes)) {
    const what = c.role.trim() || c.company.trim();
    timeline.push({ date: c.date, text: `${CHANGE_LABEL[c.kind]}${what ? `: ${what}` : ''}`, from: 'Carreira' });
  }

  // ---------- Saúde ----------
  const nights = Object.keys(d.health.sleep).filter((x) => x <= today);
  const sleepAvg = nightsAverage(d, nights);
  const wh = waterHabit(d);
  const waterDays = Object.entries(wh ? wh.amounts : d.health.water.days).filter(([day, v]) => day <= today && v > 0);
  const goal = waterSetup(d).goal;
  const waterMetDays = waterDays.filter(([, v]) => v >= goal).length;
  const treinos = d.sessions.filter((s) => s.type === 'treino').length;
  const practices = d.sessions.filter((s) => s.type !== 'treino').length;
  add('saude', 'Saúde', [
    sleepAvg !== null ? { label: 'Sono médio', value: `${fmtDuration(sleepAvg)} (${plural(nights.length, 'noite', 'noites')}, sem cochilos)`, from: 'Saúde › Sono' } : null,
    waterDays.length ? { label: 'Água média', value: `${n(Math.round(avg(waterDays.map(([, v]) => v))))} ml por dia`, from: 'Saúde › Água' } : null,
    waterDays.length ? { label: 'Dias na meta de água', value: `${n(waterMetDays)} de ${n(waterDays.length)}`, from: 'Saúde › Água' } : null,
    treinos ? { label: 'Treinos', value: n(treinos), from: 'Corpo e mente › Treino' } : null,
    practices ? { label: 'Práticas', value: `${n(practices)} (meditação, respiração, alongamento, caminhada)`, from: 'Corpo e mente › Práticas' } : null,
  ]);

  // ---------- Rotina ----------
  const tasksDone = d.tasks.filter((t) => t.done).length;
  const building = d.habits.filter((h) => h.kind !== 'abandonar');
  const checks = building.reduce((a, h) => a + doneDays(h, today).length, 0);
  let best: { h: Habit; days: number } | null = null;
  for (const h of building) {
    const days = longestStreak(h, today);
    if (days > 1 && (!best || days > best.days)) best = { h, days };
  }
  const pastEvents = d.events.filter((e) => e.date <= today).length;
  add('rotina', 'Rotina', [
    tasksDone ? { label: 'Tarefas concluídas', value: n(tasksDone), from: 'Tarefas' } : null,
    checks ? { label: 'Hábitos feitos', value: plural(checks, 'vez', 'vezes'), from: 'Corpo e mente › Hábitos' } : null,
    best ? { label: 'Sequência mais longa', value: `${plural(best.days, 'dia', 'dias')} · ${best.h.name}`, from: 'Corpo e mente › Hábitos' } : null,
    pastEvents ? { label: 'Compromissos', value: n(pastEvents), from: 'Agenda' } : null,
  ]);

  // ---------- Mente ----------
  const topicsDone = d.study.cycles.reduce((a, c) => a + c.topics.filter((t) => t.status === 'feito').length, 0);
  const finished = d.study.cycles.filter((c) => c.finishedAt);
  const focusMin = sum(d.study.focus.map((f) => f.minutes));
  const reads = d.study.sources.filter((s) => s.kind === 'livro' || s.kind === 'artigo').length;
  const moods = Object.entries(d.moods).filter(([day]) => day <= today).map(([, m]) => m.v);
  const moodAvg = moods.length ? avg(moods) : null;
  add('mente', 'Mente', [
    topicsDone ? { label: 'Tópicos estudados', value: n(topicsDone), from: 'Estudos' } : null,
    finished.length ? { label: 'Estudos terminados', value: n(finished.length), from: 'Estudos' } : null,
    focusMin >= 1 ? { label: 'Horas de foco', value: focusMin < 60 ? `${Math.round(focusMin)} min` : fmtDuration(focusMin), from: 'Estudos › Foco' } : null,
    reads ? { label: 'Leituras', value: `${n(reads)} (livros e artigos)`, from: 'Estudos › Biblioteca' } : null,
    d.journal.length ? { label: 'Registros no Diário', value: n(d.journal.length), from: 'Diário' } : null,
    moodAvg !== null ? { label: 'Humor médio', value: `${moodInfo(Math.round(moodAvg)).label} (${n(Math.round(moodAvg * 10) / 10)} de 5, ${plural(moods.length, 'dia', 'dias')})`, from: 'Diário › Humor' } : null,
  ]);

  // ---------- Conquistas ----------
  const wins = conquests(d);
  for (const { date, text, from } of wins) timeline.push({ date, text, from });
  const [goalsDone, boxesDone] = (['meta', 'caixinha'] as const).map((k) => wins.filter((x) => x.kind === k).length);
  add('conquistas', 'Conquistas', [
    goalsDone ? { label: 'Metas alcançadas', value: n(goalsDone), from: 'Objetivos' } : null,
    boxesDone ? { label: 'Caixinhas completas', value: n(boxesDone), from: 'Finanças › Caixinhas' } : null,
  ], timeline.some((m) => m.date <= today));

  // ---------- Jornada (só ligada) ----------
  if (journeyOn(d)) {
    const st = journeyStats(d, today);
    add('jornada', 'Jornada', [{ label: 'Nível', value: `${st.level}${d.journey.title ? ` · ${d.journey.title}` : ''}`, from: 'Jornada' }]);
  }

  timeline.sort((a, b) => b.date.localeCompare(a.date));
  return { blocks, timeline: timeline.filter((m) => m.date <= today) };
}
