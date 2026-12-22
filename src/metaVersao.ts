/**
 * N13.2 (pacote A): "Uma nova versão de mim". Regras puras, sem interface.
 * 1) Quem eu quero ser: até 3 frases "Eu sou alguém que…" e uma carta para a nova versão.
 * 2) O que se perdeu no tempo: o que já foi tentado e parou, cada um com Retomar menor ou Deixar ir.
 *    As escolhas ficam em rascunho (`picks`) e só valem ao concluir (`finishSelf`).
 * 3) Primeiro passo hoje: cada escolha vira uma ação de até 5 minutos. O primeiro passo feito faz o ovo nascer.
 * Edição assinada antes desta versão (`firstSteps` ausente) já tem o pet: ele não volta a esperar.
 */
import type { AppData, Habit, MetaFirstStep, MetaFirstSteps, MetaLost, MetaLostChoice, MetaLostKind, Metamorfose, MetaSelf, SavingsBox } from './types.ts';
import { balance } from './boxes.ts';
import { desafioDaCaixinha } from './desafios.ts';
import { archiveHabit, autoSpans, currentPause, healthLinked, resumeHabit } from './habits.ts';
import { settlePending } from './metaEntrevista.ts';
import { removeCareerGoal } from './objetivos.ts';
import { removeBigGoal } from './grandes.ts';
import { addDays, addMonths, formatDMY, formatMoney, uid } from './utils.ts';

type Rec = Record<string, unknown>;
export const MAX_PHRASES = 3;
/** Hábito pausado entra em "O que se perdeu" depois destes dias; tarefa atrasada, ciclo e caixinha parados, idem. */
const PAUSED_DAYS = 14;
const LATE_TASK_DAYS = 30;
const IDLE_DAYS = 60;

// ---------- Quem eu quero ser ----------

/** Frases prontas ("Eu sou alguém que…") e o primeiro passo de cada uma. */
export const PHRASES: { text: string; step: string; minutes: number }[] = [
  { text: 'treina, nem que seja 20 min', step: 'Separar a roupa de treino', minutes: 3 },
  { text: 'cuida do próprio dinheiro', step: 'Anotar os gastos de hoje', minutes: 3 },
  { text: 'termina o que começa', step: 'Escolher uma coisa parada e fazer só o começo', minutes: 5 },
  { text: 'dorme bem', step: 'Escolher a hora de dormir de hoje', minutes: 1 },
  { text: 'está presente para a família', step: 'Mandar uma mensagem para alguém da família', minutes: 2 },
  { text: 'lê todo dia', step: 'Ler uma página', minutes: 3 },
  { text: 'se alimenta bem', step: 'Escolher uma fruta para hoje', minutes: 2 },
  { text: 'cuida da mente', step: 'Respirar com calma por 2 minutos', minutes: 2 },
];

/** Limpa a frase escrita pela pessoa: sem "Eu sou alguém que", reticências nem ponto no fim. */
export const cleanPhrase = (t: string): string =>
  t.trim().replace(/^eu sou alguém que\s*/i, '').replace(/^(…|\.{2,})\s*/, '').replace(/\.$/, '').trim();

export const emptySelf = (): MetaSelf => ({ phrases: [], letter: '', picks: {}, lost: [], doneAt: null });

/** Passo próprio na casa: edição ainda sem entrevista, proposta nem compromisso. As outras ganham o cartão opcional. */
export const selfIsStep = (ed: Metamorfose): boolean => !!ed.self || (!Object.keys(ed.answers).length && !ed.proposal && !ed.commitment);
export const selfDone = (ed: Pick<Metamorfose, 'self'>): boolean => !!ed.self?.doneAt;

function patchEd(d: AppData, id: string, fn: (m: Metamorfose) => Metamorfose): AppData {
  const updatedAt = new Date().toISOString();
  return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === id ? { ...fn(m), updatedAt } : m)) };
}

/** Guarda o rascunho (frases, carta e escolhas ainda não aplicadas). */
export function saveSelf(d: AppData, id: string, p: Partial<Pick<MetaSelf, 'phrases' | 'letter' | 'picks'>>): AppData {
  return patchEd(d, id, (m) => ({ ...m, self: { ...(m.self ?? emptySelf()), ...p } }));
}

// ---------- O que se perdeu no tempo ----------

export interface LostItem {
  /** `${kind}:${id}` */
  key: string;
  kind: MetaLostKind;
  id: string;
  name: string;
  /** O que aconteceu ("Hábito arquivado em 10/03/2026 · 42 dias feitos"). */
  note: string;
  /** O que acontece em cada escolha. */
  smaller: string;
  letGo: string;
}

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const NUM = /(\d+)(\s*(?:min|minutos?|páginas?|paginas?|km|vezes|flexões|abdominais)(?![\p{L}]))/iu;

/** A versão menor de um hábito: metade da quantidade, metade do número no nome ou menos dias na semana. */
export function smallerHabit(h: Pick<Habit, 'name' | 'goal' | 'unit' | 'days'>): { name: string; goal: number | null; days: number[]; text: string } {
  const same = { name: h.name, goal: h.goal, days: h.days };
  if (h.goal && h.goal > 1) {
    const goal = Math.ceil(h.goal / 2);
    return { ...same, goal, text: `${goal} ${h.unit}`.trim() + ` por dia, em vez de ${h.goal}` };
  }
  const n = h.name.match(NUM);
  if (n && Number(n[1]) > 1) {
    const name = h.name.replace(NUM, `${Math.ceil(Number(n[1]) / 2)}$2`);
    return { ...same, name, text: name };
  }
  if (h.days.length > 3) return { ...same, days: [1, 3, 5], text: `${h.name}, 3 dias por semana` };
  if (h.days.length > 1) {
    const days = h.days.slice(0, h.days.length - 1);
    return { ...same, days, text: `${h.name}, ${days.length} dia${days.length === 1 ? '' : 's'} por semana` };
  }
  return { ...same, text: `${h.name}, só 5 minutos` };
}

const perLabel = (every: 'semana' | 'mes') => (every === 'semana' ? 'por semana' : 'por mês');
/** Plano menor da caixinha: metade do plano, ou R$ 10 por semana sem plano. */
function smallerPlan(b: SavingsBox, today: string): NonNullable<SavingsBox['plan']> {
  return { amount: b.plan ? Math.max(1, Math.round(b.plan.amount / 2)) : 10, every: b.plan?.every ?? 'semana', startDate: today };
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const newDeadline = (today: string) => `${addMonths(today.slice(0, 7), 3)}-${String(Math.min(Number(today.slice(8, 10)), 28)).padStart(2, '0')}`;

/** O que já foi tentado e parou, lido dos módulos. Sai o que já foi decidido nesta edição e o que se deixou ir antes. */
export function lostItems(d: AppData, ed: Metamorfose, today: string): LostItem[] {
  const seen = new Set<string>((ed.self?.lost ?? []).map((l) => l.key));
  for (const m of d.metamorfoses) for (const l of m.self?.lost ?? []) if (l.choice === 'ir') seen.add(l.key);
  // Pausado por um evento (ou pela própria proposta) volta por lá: não se perdeu.
  const held = new Set<string>([
    ...d.eventos.flatMap((e) => e.pause?.habits ?? []),
    ...d.metamorfoses.flatMap((m) => m.pause?.habits ?? []),
    ...Object.entries(ed.proposal?.choices ?? {}).filter(([, c]) => c === 'pausar').map(([id]) => id),
  ]);
  const active = new Set(d.habits.filter((h) => !h.archivedAt).map((h) => plain(h.name)));
  const idle = addDays(today, -IDLE_DAYS);
  const out: LostItem[] = [];
  const push = (kind: MetaLostKind, id: string, x: Omit<LostItem, 'key' | 'kind' | 'id'>) => {
    const key = `${kind}:${id}`;
    if (!seen.has(key)) out.push({ key, kind, id, ...x });
  };

  for (const h of d.habits) {
    if (h.kind === 'abandonar' || held.has(h.id) || healthLinked(d, h.id)) continue;
    const p = currentPause(h, today);
    const paused = !h.archivedAt && !!p && p.to === null && p.from <= addDays(today, -PAUSED_DAYS);
    if (!paused && !(h.archivedAt && h.archivedAt <= today && !active.has(plain(h.name)))) continue;
    push('habito', h.id, {
      name: h.name,
      note: `Hábito ${h.archivedAt ? `arquivado em ${formatDMY(h.archivedAt)}` : `pausado desde ${formatDMY(p!.from)}`}${h.checks.length ? ` · ${plural(h.checks.length, 'dia feito', 'dias feitos')}` : ''}`,
      smaller: smallerHabit(h).text,
      letGo: 'Fica arquivado, com o histórico guardado.',
    });
  }
  for (const c of d.study.cycles) {
    const done = c.topics.filter((t) => t.status === 'feito').length;
    if (c.finishedAt || held.has(c.id) || (c.topics.length > 0 && done === c.topics.length)) continue;
    const last = [c.startedAt.slice(0, 10), ...c.topics.map((t) => t.doneAt?.slice(0, 10) ?? '')].sort().at(-1)!;
    if (c.pausedAt ? c.pausedAt > addDays(today, -PAUSED_DAYS) : last > idle) continue;
    push('ciclo', c.id, {
      name: c.name,
      note: `Ciclo de estudo ${c.pausedAt ? `pausado desde ${formatDMY(c.pausedAt)}` : `parado desde ${formatDMY(last)}`} · ${done} de ${plural(c.topics.length, 'tópico', 'tópicos')}`,
      smaller: 'um tópico por vez, sem pressa',
      letGo: 'Fica pausado em Estudos, com o que você já estudou.',
    });
  }
  for (const b of d.boxes) {
    if (!b.target || b.realizedAt || desafioDaCaixinha(d, b.id)) continue;
    const bal = balance(b);
    const last = b.moves.map((m) => m.date).sort().at(-1) ?? b.createdAt.slice(0, 10);
    if (bal >= b.target - 0.001 || last > idle) continue;
    const plan = smallerPlan(b, today);
    push('caixinha', b.id, {
      name: b.name,
      note: `Caixinha parada desde ${formatDMY(last)} · ${Math.max(0, Math.round((bal / b.target) * 100))}% da meta`,
      smaller: `guardar ${formatMoney(plan.amount)} ${perLabel(plan.every)}`,
      letGo: 'Sai a meta e o plano. O dinheiro continua na caixinha.',
    });
  }
  const late = { smaller: `mais 3 meses de prazo, até ${formatDMY(newDeadline(today))}`, letGo: 'A meta sai de Evolução.' };
  for (const g of d.career.goals) {
    if (!g.doneAt && g.deadline && g.deadline < today) push('meta', g.id, { name: g.title || 'Meta sem nome', note: `Meta com prazo em ${formatDMY(g.deadline)}`, ...late });
  }
  for (const g of d.bigGoals) {
    if (!g.doneAt && g.deadline && g.deadline < today) push('grande', g.id, { name: g.title || 'Objetivo sem nome', note: `Objetivo grande com prazo em ${formatDMY(g.deadline)}`, ...late });
  }
  for (const t of d.tasks) {
    if (t.done || t.origin) continue;
    const old = t.due ? t.due < addDays(today, -LATE_TASK_DAYS) : t.createdAt.slice(0, 10) < idle;
    if (!old) continue;
    push('tarefa', t.id, {
      name: t.title,
      note: t.due ? `Tarefa com prazo em ${formatDMY(t.due)}` : `Tarefa criada em ${formatDMY(t.createdAt.slice(0, 10))}`,
      smaller: `só o começo, até ${formatDMY(addDays(today, 7))}`,
      letGo: 'A tarefa sai da Agenda.',
    });
  }
  return out;
}

function resumeSmaller(d: AppData, i: LostItem, today: string): AppData {
  switch (i.kind) {
    case 'habito': {
      // O tempo arquivado vira pausa: não conta como falta. Ritual no automático volta a ser de marcar.
      const next = resumeHabit(i.id, today)(d);
      const until = addDays(today, -1);
      return {
        ...next,
        habits: next.habits.map((h) => {
          if (h.id !== i.id) return h;
          const { name, goal, days } = smallerHabit(h);
          const gap = h.archivedAt && h.archivedAt <= until ? [{ from: h.archivedAt, to: until }] : [];
          return { ...h, name, goal, days, kind: 'construir' as const, archivedAt: null, pauses: [...h.pauses, ...gap], auto: autoSpans(h.auto ?? [], false, today) };
        }),
      };
    }
    case 'ciclo':
      return { ...d, study: { ...d.study, cycles: d.study.cycles.map((c) => (c.id === i.id ? { ...c, pausedAt: null } : c)) } };
    case 'caixinha':
      return { ...d, boxes: d.boxes.map((b) => (b.id === i.id ? { ...b, plan: smallerPlan(b, today) } : b)) };
    case 'meta':
      return { ...d, career: { ...d.career, goals: d.career.goals.map((g) => (g.id === i.id ? { ...g, deadline: newDeadline(today) } : g)) } };
    case 'grande':
      return { ...d, bigGoals: d.bigGoals.map((g) => (g.id === i.id ? { ...g, deadline: newDeadline(today) } : g)) };
    case 'tarefa':
      return settlePending(d, i.id, 'adiar', today);
  }
}

function letGo(d: AppData, i: LostItem, today: string): AppData {
  switch (i.kind) {
    case 'habito':
      return d.habits.some((h) => h.id === i.id && h.archivedAt) ? d : archiveHabit(i.id, today)(d);
    case 'ciclo':
      return { ...d, study: { ...d.study, cycles: d.study.cycles.map((c) => (c.id === i.id ? { ...c, pausedAt: c.pausedAt ?? today } : c)) } };
    case 'caixinha':
      return { ...d, boxes: d.boxes.map((b) => (b.id === i.id ? { ...b, target: null, deadline: null, plan: null } : b)) };
    case 'meta':
      return removeCareerGoal(i.id)(d);
    case 'grande':
      return removeBigGoal(i.id)(d);
    case 'tarefa':
      return settlePending(d, i.id, 'deixar', today);
  }
}

/** Concluir: aplica as escolhas nos módulos de origem e guarda o registro na edição. */
export function finishSelf(d: AppData, id: string, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === id);
  if (!ed) return d;
  const self = ed.self ?? emptySelf();
  let next = d;
  const lost: MetaLost[] = [];
  for (const i of lostItems(d, ed, today)) {
    const choice = self.picks[i.key];
    if (!choice) continue;
    next = choice === 'retomar' ? resumeSmaller(next, i, today) : letGo(next, i, today);
    lost.push({ key: i.key, name: i.name, choice, text: choice === 'retomar' ? i.smaller : '', at: today });
  }
  return patchEd(next, id, (m) => ({ ...m, self: { ...self, picks: {}, lost: [...self.lost, ...lost], doneAt: self.doneAt ?? today } }));
}

// ---------- Primeiro passo hoje ----------

const STEP_OF: Record<MetaLostKind, (name: string) => string> = {
  habito: (n) => `Fazer 5 minutos de: ${n}`,
  ciclo: (n) => `Abrir “${n}” e ler o próximo tópico`,
  caixinha: (n) => `Guardar um valor pequeno em “${n}”`,
  meta: (n) => `Escrever o próximo passo de “${n}”`,
  grande: (n) => `Escrever o próximo passo de “${n}”`,
  tarefa: (n) => `Fazer só o começo de: ${n}`,
};

/** Os passos da edição: os guardados (feitos e escritos pela pessoa) e um para cada escolha de hoje. */
export function firstSteps(ed: Metamorfose): MetaFirstStep[] {
  const auto: MetaFirstStep[] = [];
  const add = (id: string, text: string, from: string, minutes: number) => auto.push({ id, text, from, minutes, doneAt: null });
  for (const p of ed.self?.phrases ?? []) {
    const known = PHRASES.find((x) => x.text === p);
    add(`frase:${p}`, known?.step ?? 'Escolher um jeito pequeno de viver isso hoje', `Alguém que ${p}`, known?.minutes ?? 5);
  }
  for (const l of ed.self?.lost ?? []) if (l.choice === 'retomar') add(`volta:${l.key}`, STEP_OF[l.key.split(':')[0] as MetaLostKind](l.name), 'Retomar menor', 5);
  for (const n of ed.proposal?.acceptedAt ? ed.proposal.newHabits : []) add(`habito:${n}`, `Experimentar por até 5 minutos: ${n}`, 'Hábito novo da proposta', 5);
  for (const n of ed.proposal?.acceptedAt ? ed.proposal.once ?? [] : []) add(`uma:${n}`, `Dar o começo: ${n}`, 'Desafio da proposta', 5);
  if (!auto.length) add('leve', 'Beber um copo de água com calma', 'Começo leve', 1);
  const saved = ed.firstSteps?.items ?? [];
  const byId = new Map(saved.map((s) => [s.id, s]));
  const ids = new Set(auto.map((a) => a.id));
  return [...auto.map((a) => byId.get(a.id) ?? a), ...saved.filter((s) => !ids.has(s.id) && (s.doneAt || s.own))];
}

/** O ovo já nasceu? Edição assinada antes desta versão (sem `firstSteps`) sempre tem o pet. */
export const hatched = (ed: Pick<Metamorfose, 'firstSteps'>): boolean => !ed.firstSteps || !!ed.firstSteps.hatchedAt;

const canStep = (ed: Metamorfose | undefined): ed is Metamorfose => !!ed?.commitment && ed.status === 'ativa';
const stepsBase = (ed: Metamorfose): MetaFirstSteps => ({ items: firstSteps(ed), hatchedAt: ed.firstSteps ? ed.firstSteps.hatchedAt : ed.commitment!.signedAt });

/** Marca ou desmarca um passo. O primeiro feito faz o ovo nascer, e ele não volta atrás. */
export function toggleStep(d: AppData, id: string, stepId: string, today: string): AppData {
  if (!canStep(d.metamorfoses.find((m) => m.id === id))) return d;
  return patchEd(d, id, (m) => {
    const base = stepsBase(m);
    const items = base.items.map((s) => (s.id === stepId ? { ...s, doneAt: s.doneAt ? null : today } : s));
    return { ...m, firstSteps: { items, hatchedAt: base.hatchedAt ?? (items.some((s) => s.doneAt) ? today : null) } };
  });
}

/** Passo escrito pela pessoa. */
export function addStep(d: AppData, id: string, text: string): AppData {
  const t = text.trim();
  if (!t || !canStep(d.metamorfoses.find((m) => m.id === id))) return d;
  return patchEd(d, id, (m) => {
    const base = stepsBase(m);
    return { ...m, firstSteps: { ...base, items: [...base.items, { id: `meu:${uid()}`, text: t, from: 'Escrito por você', minutes: 5, doneAt: null, own: true }] } };
  });
}

// ---------- Dados antigos e backup ----------

const isRec = (v: unknown): v is Rec => !!v && typeof v === 'object' && !Array.isArray(v);
const date = (v: unknown) => (typeof v === 'string' && v ? v : null);
const isChoice = (v: unknown): v is MetaLostChoice => v === 'retomar' || v === 'ir';
const KIND_IDS = Object.keys(STEP_OF);
const isKey = (k: unknown): k is string => typeof k === 'string' && KIND_IDS.includes(k.split(':')[0]) && k.includes(':');

export function normalizeSelf(raw: unknown): MetaSelf | null {
  if (!isRec(raw)) return null;
  return {
    phrases: Array.isArray(raw.phrases) ? raw.phrases.filter((p): p is string => typeof p === 'string' && !!p.trim()).slice(0, MAX_PHRASES) : [],
    letter: typeof raw.letter === 'string' ? raw.letter : '',
    picks: isRec(raw.picks) ? Object.fromEntries(Object.entries(raw.picks).filter((e): e is [string, MetaLostChoice] => isKey(e[0]) && isChoice(e[1]))) : {},
    lost: Array.isArray(raw.lost)
      ? raw.lost.filter((l): l is Rec => isRec(l) && isKey(l.key) && isChoice(l.choice))
        .map((l) => ({ key: l.key as string, name: typeof l.name === 'string' ? l.name : '', choice: l.choice as MetaLostChoice, text: typeof l.text === 'string' ? l.text : '', at: date(l.at) ?? '' }))
      : [],
    doneAt: date(raw.doneAt),
  };
}

export function normalizeFirstSteps(raw: unknown): MetaFirstSteps | null {
  if (!isRec(raw)) return null;
  const items = Array.isArray(raw.items)
    ? raw.items.filter((s): s is Rec => isRec(s) && typeof s.id === 'string' && typeof s.text === 'string')
      .map((s) => ({
        id: s.id as string, text: s.text as string, from: typeof s.from === 'string' ? s.from : '',
        minutes: typeof s.minutes === 'number' && s.minutes > 0 ? Math.min(5, Math.round(s.minutes)) : 5, doneAt: date(s.doneAt), ...(s.own === true ? { own: true as const } : {}),
      }))
    : [];
  return { items, hatchedAt: date(raw.hatchedAt) };
}
