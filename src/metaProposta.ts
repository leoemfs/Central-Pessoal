/**
 * N13 (pacote 2a): proposta da Metamorfose. Regra pura, sem interface e sem IA.
 * Parte do diagnóstico da entrevista (`metaEntrevista.ts`):
 * 1) Base fixa sono · água · rotina (não conta como carga).
 * 2) Regra de carga: limite pelo tempo livre, pela intensidade e pelo sono; o que já está ativo ocupa o limite.
 * 3) Hábitos e ciclos atuais: Manter · Pausar · Integrar (se passou do limite, começa sugerindo pausar).
 * 4) 1 a 3 hábitos pequenos novos e até 3 objetivos principais (viram objetivos grandes, N10.2).
 * Nada muda nos módulos antes do aceite; ao aceitar, cada coisa vai para o módulo dela.
 */
import type { AppData, DayModel, Habit, Metamorfose, MetaChoice, MetaIntensity, MetaProposal, RoutineBlock } from './types.ts';
import { consistency, isPaused, suggestAttributes } from './habits.ts';
import { fmtDuration, waterSetup } from './saude.ts';
import { freeMinutes, freeText, sleepAvg, sleepNeedsCare, splitAnswer, waterDays } from './metaEntrevista.ts';
import { NIGHT_AT } from './rotinas.ts';
import { uid } from './utils.ts';
import { withMetaGoals } from './grandes.ts';
import { challengeHabit, challengeTask } from './metaDesafios.ts';

type Data = Pick<AppData, 'habits' | 'health' | 'rotinas' | 'profile' | 'study'>;
type Ed = Pick<Metamorfose, 'answers' | 'intensity' | 'year'>;

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Sono e água são a base: não contam como carga extra. */
export function isBaseName(name: string): boolean {
  return /\b(dormir|sono|agua|beber)\b/.test(plain(name));
}
const isBaseHabit = (d: Pick<AppData, 'health'>, h: Habit) => h.id === d.health.water.habitId || isBaseName(h.name);

// ---------- Carga ----------

export const BASE_LIMIT: Record<MetaIntensity, number> = { leve: 3, equilibrada: 5, intensa: 7 };
const INT_LABEL: Record<MetaIntensity, string> = { leve: 'Leve', equilibrada: 'Equilibrada', intensa: 'Intensa' };

/** Limite de compromissos (hábitos e ciclos, fora a base), sempre com o porquê. */
export function capacity(d: Data, m: Ed, today: string): { limit: number; why: string[] } {
  let limit = BASE_LIMIT[m.intensity];
  const why = [`${INT_LABEL[m.intensity]}: até ${limit} compromissos.`];
  const free = freeMinutes(d, m);
  if (free !== null) {
    if (free <= 15) { limit -= 2; why.push(`Tempo livre de ${freeText(free)} por dia: 2 a menos.`); }
    else if (free <= 30) { limit -= 1; why.push(`Tempo livre de ${freeText(free)} por dia: 1 a menos.`); }
    else if (free >= 120) { limit += 1; why.push(`Tempo livre de ${freeText(free)} por dia: 1 a mais.`); }
  }
  if (sleepNeedsCare(d, m, today)) { limit -= 1; why.push('Sono pede atenção: 1 a menos, para descansar primeiro.'); }
  return { limit: Math.max(1, limit), why };
}

/** Hábito ou ciclo que já existe e ocupa a carga. */
export interface CurrentItem {
  id: string;
  kind: 'habito' | 'ciclo';
  name: string;
  /** Constância ou andamento, para explicar a sugestão. */
  note: string;
  /** Hábito de abandonar não pausa (só Manter ou Integrar). */
  canPause: boolean;
  /** Ordem para sugerir pausa: menor = pausa primeiro. */
  score: number;
}

/** Hábitos ativos (sem a base, sem os já pausados) e ciclos de estudo andando. */
export function currentItems(d: Data, today: string): CurrentItem[] {
  const hs: CurrentItem[] = d.habits
    .filter((h) => !h.archivedAt && !isPaused(h, today) && !isBaseHabit(d, h))
    .map((h) => {
      const c = h.kind === 'abandonar' ? null : consistency(h, today);
      return {
        id: h.id, kind: 'habito', name: h.name, canPause: h.kind !== 'abandonar',
        note: h.kind === 'abandonar' ? 'Hábito para abandonar' : c === null ? 'Hábito novo' : `Hábito · ${Math.round(c * 100)}% em 30 dias`,
        score: c ?? 1,
      };
    });
  const cs: CurrentItem[] = (d.study?.cycles ?? [])
    .filter((c) => !c.finishedAt && !c.pausedAt)
    .map((c) => {
      const done = c.topics.filter((t) => t.status === 'feito').length;
      return { id: c.id, kind: 'ciclo', name: c.name, canPause: true, note: `Ciclo de estudo · ${done} de ${c.topics.length} tópicos`, score: 2 };
    });
  return [...hs, ...cs];
}

const choiceOf = (p: Pick<MetaProposal, 'choices'>, id: string): MetaChoice => p.choices[id] ?? 'manter';

/** Carga da proposta: o que segue (manter ou integrar) + hábitos novos fora da base + desafios "parar de" (N13.1). */
export function load(items: CurrentItem[], p: Pick<MetaProposal, 'choices' | 'newHabits'> & Partial<Pick<MetaProposal, 'quits'>>): number {
  return items.filter((i) => choiceOf(p, i.id) !== 'pausar').length + p.newHabits.filter((n) => !isBaseName(n)).length + (p.quits?.length ?? 0);
}

/** Quantos hábitos novos cabem (no máximo 3). */
export function newSlots(items: CurrentItem[], p: Pick<MetaProposal, 'choices'>, limit: number): number {
  const kept = items.filter((i) => choiceOf(p, i.id) !== 'pausar').length;
  return Math.max(0, Math.min(3, limit - kept));
}

// ---------- Hábitos pequenos ----------

export interface Idea {
  name: string;
  /** De onde veio (área, cuidado ou "tentou e não manteve"). */
  why: string;
  period: Habit['period'];
}

const IDEAS: Record<string, Omit<Idea, 'why'>> = {
  'Saúde': { name: 'Caminhar 10 minutos', period: 'livre' },
  'Exercício': { name: 'Alongar 5 minutos', period: 'manha' },
  'Academia': { name: 'Caminhar 10 minutos', period: 'livre' },
  'Sono': { name: 'Desligar as telas 30 min antes de dormir', period: 'noite' },
  'Sono ruim': { name: 'Desligar as telas 30 min antes de dormir', period: 'noite' },
  'Acordar cedo': { name: 'Desligar as telas 30 min antes de dormir', period: 'noite' },
  'Dinheiro': { name: 'Anotar os gastos do dia', period: 'noite' },
  'Preocupação com dinheiro': { name: 'Anotar os gastos do dia', period: 'noite' },
  'Guardar dinheiro': { name: 'Anotar os gastos do dia', period: 'noite' },
  'Estudos': { name: 'Ler 10 páginas', period: 'livre' },
  'Ler': { name: 'Ler 2 páginas', period: 'noite' },
  'Trabalho': { name: 'Planejar o dia em 5 minutos', period: 'manha' },
  'Relações': { name: 'Falar com alguém querido', period: 'livre' },
  'Amigos e família': { name: 'Falar com alguém querido', period: 'livre' },
  'Pessoas': { name: 'Um momento só meu', period: 'livre' },
  'Casa': { name: 'Arrumar uma coisa por dia', period: 'livre' },
  'Casa e tarefas': { name: 'Arrumar uma coisa por dia', period: 'livre' },
  'Lazer': { name: '15 minutos de algo que eu gosto', period: 'livre' },
  'Descanso': { name: 'Pausa de 5 minutos sem tela', period: 'tarde' },
  'Celular e redes': { name: 'Uma hora sem celular à noite', period: 'noite' },
  'Meditar': { name: 'Meditar 2 minutos', period: 'manha' },
  'Dieta': { name: 'Um copo de água antes de cada refeição', period: 'livre' },
};
const FALLBACK = ['Caminhar 10 minutos', 'Ler 10 páginas', 'Pausa de 5 minutos sem tela'];

/** Até 6 ideias de hábitos pequenos, tiradas das respostas (sem repetir hábito que já existe). */
export function habitIdeas(d: Data, m: Ed): Idea[] {
  const focus = d.profile.areas.length ? d.profile.areas : splitAnswer(m.answers.mudar);
  const src: [string[], string][] = [
    [focus, 'quer mudar'],
    [splitAnswer(m.answers.negligencia), 'ficou de lado'],
    [splitAnswer(m.answers.energia), 'pesa hoje'],
    [splitAnswer(m.answers.tentou), 'tentou antes: agora menor'],
  ];
  const have = new Set(d.habits.filter((h) => !h.archivedAt).map((h) => plain(h.name)));
  const out: Idea[] = [];
  const push = (i: Omit<Idea, 'why'>, why: string) => {
    if (have.has(plain(i.name)) || out.some((o) => o.name === i.name)) return;
    out.push({ ...i, why });
  };
  for (const [list, why] of src) for (const a of list) if (IDEAS[a]) push(IDEAS[a], `${a}: ${why}`);
  for (const n of FALLBACK) push({ name: n, period: n.startsWith('Ler') ? 'noite' : 'livre' }, 'começo leve');
  return out.slice(0, 6);
}

// ---------- Base sono · água · rotina ----------

export interface BaseLine {
  area: 'sono' | 'agua' | 'rotina';
  title: string;
  text: string;
  warn?: boolean;
}

/** A base vem antes de qualquer objetivo. Não conta como carga. */
export function baseLines(d: Data, m: Ed, today: string): BaseLine[] {
  const sl = sleepAvg(d, today);
  const bad = sleepNeedsCare(d, m, today);
  const w = waterDays(d, today);
  const goal = waterSetup(d).goal;
  const has = hasMetaModel(d, m.year) || d.rotinas.models.some((x) => !x.base);
  return [
    bad
      ? { area: 'sono', title: 'Sono primeiro', text: `${sl !== null ? `Média de ${fmtDuration(sl)}. ` : ''}Meta: 7 h por noite. A proposta acrescenta menos até o sono melhorar.`, warn: true }
      : { area: 'sono', title: 'Sono', text: sl !== null ? `Em dia (${fmtDuration(sl)} em média). Siga anotando as noites na Saúde.` : 'Anote as noites na Saúde (Vou dormir · Acordei) para acompanhar.' },
    { area: 'agua', title: 'Água', text: `Meta de ${goal.toLocaleString('pt-BR')} ml por dia, na Saúde.${w.logged && w.hit < 7 ? ` Hoje bate em ${w.hit} de 14 dias.` : ''}`, warn: w.hit < 7 },
    has
      ? { area: 'rotina', title: 'Rotina', text: `Os hábitos que entram ganham um modelo "Dia da Metamorfose" em Rotinas, no tempo livre ("quando der"), nos dias sem modelo.` }
      : { area: 'rotina', title: 'Rotina', text: 'Ao aceitar, cria o modelo "Dia da Metamorfose" em Rotinas, com os hábitos no tempo livre.', warn: true },
  ];
}

// ---------- Rascunho ----------

/** Proposta inicial: se passou do limite, sugere pausar os menos constantes; hábitos novos só onde cabe. */
export function draftProposal(d: Data, m: Ed, today: string): MetaProposal {
  const items = currentItems(d, today);
  const { limit } = capacity(d, m, today);
  const choices: Record<string, MetaChoice> = {};
  const over = items.length - limit;
  if (over > 0) {
    items.filter((i) => i.canPause).sort((a, b) => a.score - b.score).slice(0, over).forEach((i) => { choices[i.id] = 'pausar'; });
  }
  const slots = newSlots(items, { choices }, limit);
  const take = Math.min(slots, m.intensity === 'leve' ? 1 : m.intensity === 'equilibrada' ? 2 : 3);
  const focus = d.profile.areas.length ? d.profile.areas : splitAnswer(m.answers.mudar);
  return {
    newHabits: habitIdeas(d, m).slice(0, take).map((i) => i.name),
    choices,
    quits: [],
    once: [],
    goals: focus.slice(0, m.intensity === 'intensa' ? 3 : m.intensity === 'equilibrada' ? 2 : 1),
    created: [],
    acceptedAt: null,
  };
}

/** Grava o rascunho e/ou a intensidade na edição. */
export function saveProposal(d: AppData, id: string, patch: Partial<Pick<Metamorfose, 'proposal' | 'intensity'>>): AppData {
  const stamp = new Date().toISOString();
  return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === id ? { ...m, ...patch, updatedAt: stamp } : m)) };
}

// ---------- Aceite ----------

const metaModelId = (year: number) => `rot-meta-${year}`;
const hasMetaModel = (d: Pick<AppData, 'rotinas'>, year: number) => d.rotinas.models.some((x) => x.id === metaModelId(year));
const COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4'];

/** O que impede o aceite (carga acima do limite). null = pode aceitar. */
export function cannotAccept(d: Data, m: Ed, p: MetaProposal, today: string): string | null {
  const { limit } = capacity(d, m, today);
  const n = load(currentItems(d, today), p);
  return n > limit ? `A carga ficou em ${n} de ${limit}. Pause algo ou tire um hábito novo: a Metamorfose não sobrecarrega.` : null;
}

/**
 * Aceitar: hábitos novos no Núcleo, pausas (hábito e ciclo), modelo "Dia da Metamorfose" em Rotinas
 * com os hábitos novos e integrados no tempo livre (nos dias sem modelo). A proposta fica guardada como aceita.
 */
export function acceptProposal(d: AppData, id: string, p: MetaProposal, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === id);
  if (!ed) return d;
  const now = new Date().toISOString();
  const ideas = habitIdeas(d, ed);
  const created: string[] = [];
  const newHabits: Habit[] = p.newHabits.map((name, i) => {
    const h: Habit = {
      id: uid(), name, color: COLORS[(d.habits.length + i) % COLORS.length], kind: 'construir', checks: [], days: [0, 1, 2, 3, 4, 5, 6],
      period: ideas.find((x) => x.name === name)?.period ?? 'livre', time: '', cue: '', target: 66, slips: [], startDate: today,
      goal: null, unit: '', step: 1, amounts: {}, attrs: suggestAttributes(name), link: '', createdAt: now, pauses: [], archivedAt: null,
    };
    created.push(h.id);
    return h;
  });
  // N13.1: desafios "parar de" viram hábitos a abandonar; "uma vez" viram tarefas.
  const quitHabits = (p.quits ?? []).map((name, i) => challengeHabit(name, 'parar', today, d.habits.length + newHabits.length + i));
  const onceTasks = (p.once ?? []).map((t) => challengeTask(t));
  created.push(...quitHabits.map((h) => h.id), ...onceTasks.map((t) => t.id));
  const pause = (pid: string) => p.choices[pid] === 'pausar';
  const habits = [
    ...d.habits.map((h) => (pause(h.id) && h.kind !== 'abandonar' && !isPaused(h, today) ? { ...h, pauses: [...h.pauses, { from: today, to: null }] } : h)),
    ...newHabits,
    ...quitHabits,
  ];
  const tasks = [...d.tasks, ...onceTasks];
  const study = { ...d.study, cycles: d.study.cycles.map((c) => (pause(c.id) && !c.pausedAt ? { ...c, pausedAt: today } : c)) };

  let rotinas = d.rotinas;
  const inModel = [...newHabits, ...d.habits.filter((h) => p.choices[h.id] === 'integrar')];
  const sleepBad = sleepNeedsCare(d, ed, today);
  if (!hasMetaModel(d, ed.year) && (inModel.length || sleepBad)) {
    const mid = metaModelId(ed.year);
    const blocks: RoutineBlock[] = inModel.map((h, i) => ({ id: `${mid}-h${i}`, start: '18:00', end: '18:15', name: h.name, link: `habito:${h.id}`, color: h.color, flex: 'quando' }));
    if (sleepBad) blocks.push({ id: `${mid}-sono`, start: '22:30', end: '23:00', name: 'Preparar para dormir', link: 'sono', color: '#f59e0b' });
    const model: DayModel = { id: mid, name: 'Dia da Metamorfose', color: '#a78bfa', base: false, blocks, hideHabits: [], nights: [], nightAt: NIGHT_AT };
    rotinas = { ...rotinas, models: [...rotinas.models, model], week: rotinas.week.map((x) => x || mid) };
    created.push(mid);
  }
  const proposal: MetaProposal = { ...p, goals: p.goals.map((g) => g.trim()).filter(Boolean).slice(0, 3), created, acceptedAt: today };
  // N10.2: os objetivos viram objetivos grandes em Objetivos › Grandes.
  return withMetaGoals(saveProposal({ ...d, habits, tasks, study, rotinas }, id, { proposal }));
}
