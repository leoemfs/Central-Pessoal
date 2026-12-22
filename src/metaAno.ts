/**
 * N13.2 (pacote B): a "nova versão de mim" durante o ano. Regras puras, sem interface.
 * 1) Recomeçar menor: hábito que parou (7 dias ou mais e 3 dias da rotina sem marcar) volta menor, sem culpa.
 * 2) Retomadas: quantas vezes a pessoa voltou a tentar (o que retomou no começo, o que recomeçou menor
 *    e as voltas naturais depois de uma parada). A mesma parada conta uma vez só.
 * 3) Votos: cada dia com algo que combina com a frase "Eu sou alguém que…" é um voto nela.
 *    As frases prontas leem os módulos; qualquer frase também aceita o voto de hoje, à mão.
 */
import type { AppData, Habit, Metamorfose, MetaRestart } from './types.ts';
import { autoOn, currentPause, diffDays, doneDays, healthLinked, isArchived, isScheduled, startOf } from './habits.ts';
import { smallerHabit } from './metaVersao.ts';
import { sleepMinutes } from './saude.ts';
import { addDays, toISO } from './utils.ts';

const STOP_DAYS = 7;
const STOP_MISSES = 3;
/** Quantos hábitos parados aparecem de uma vez. */
export const MAX_STOPPED = 3;

/** O cartão do ano aparece na edição Ativa e sem pausa. */
export const yearOn = (ed: Metamorfose): boolean => ed.status === 'ativa' && !!ed.commitment && !ed.pause;

/** Conta desde a primeira assinatura até hoje (ou 31/12 do ano da edição). */
function yearSpan(ed: Metamorfose, today: string): { from: string; to: string } | null {
  const c = ed.commitment;
  if (!c) return null;
  const end = `${ed.year}-12-31`;
  return { from: c.past[0]?.signedAt ?? c.signedAt, to: today < end ? today : end };
}

/** Dias em que a pessoa mexeu no hábito: feitos ou com alguma quantidade anotada. */
function activeDays(h: Habit, to: string): string[] {
  const some = Object.entries(h.amounts ?? {}).filter(([day, n]) => n > 0 && day <= to).map(([day]) => day);
  return [...new Set([...doneDays(h, to), ...some])].sort();
}

/** Parou entre os dois dias (sem contar as pontas)? */
function stoppedBetween(h: Habit, from: string, to: string): boolean {
  if (diffDays(from, to) < STOP_DAYS) return false;
  let misses = 0;
  for (let x = addDays(from, 1); x < to; x = addDays(x, 1)) if (isScheduled(h, x) && ++misses >= STOP_MISSES) return true;
  return false;
}

// ---------- Recomeçar menor ----------

export interface StoppedHabit {
  id: string;
  name: string;
  /** Dias parado. */
  days: number;
  /** Já foi marcado alguma vez? */
  tried: boolean;
  /** A versão menor. */
  smaller: string;
}

/** Hábitos ativos que pararam, do que parou há menos tempo para o que parou há mais (mais fácil de voltar primeiro). */
export function stoppedHabits(d: AppData, ed: Metamorfose, today: string): StoppedHabit[] {
  if (!yearOn(ed)) return [];
  const out: StoppedHabit[] = [];
  for (const h of d.habits) {
    if (h.kind === 'abandonar' || autoOn(h) || isArchived(h, today) || currentPause(h, today) || healthLinked(d, h.id)) continue;
    const last = activeDays(h, today).at(-1);
    // Pausa que acabou e recomeço recente dão um novo prazo.
    const resumed = h.pauses.map((p) => p.to ?? '').filter((x) => x && x < today);
    const restarted = (ed.restarts ?? []).filter((r) => r.habitId === h.id).map((r) => r.at);
    const base = [last ?? startOf(h), ...resumed, ...restarted].sort().at(-1)!;
    if (!stoppedBetween(h, base, today)) continue;
    out.push({ id: h.id, name: h.name, days: diffDays(base, today), tried: !!last, smaller: smallerHabit(h).text });
  }
  return out.sort((a, b) => a.days - b.days);
}

function patchEd(d: AppData, id: string, fn: (m: Metamorfose) => Metamorfose): AppData {
  const updatedAt = new Date().toISOString();
  return { ...d, metamorfoses: d.metamorfoses.map((m) => (m.id === id ? { ...fn(m), updatedAt } : m)) };
}

/** Recomeçar menor: o hábito encolhe e a retomada fica registrada na edição. O histórico não muda. */
export function restartSmaller(d: AppData, edId: string, habitId: string, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === edId);
  const h = d.habits.find((x) => x.id === habitId);
  if (!ed || !h || !yearOn(ed) || !stoppedHabits(d, ed, today).some((s) => s.id === habitId)) return d;
  const { name, goal, days, text } = smallerHabit(h);
  const next = { ...d, habits: d.habits.map((x) => (x.id === habitId ? { ...x, name, goal, days } : x)) };
  return patchEd(next, edId, (m) => ({ ...m, restarts: [...(m.restarts ?? []), { habitId, name: h.name, text, at: today }] }));
}

/** Desfazer: o hábito volta ao tamanho de antes e a retomada sai do registro. Os dias marcados ficam. */
export function undoRestart(d: AppData, edId: string, old: Pick<Habit, 'id' | 'name' | 'goal' | 'days'>, today: string): AppData {
  const next = { ...d, habits: d.habits.map((h) => (h.id === old.id ? { ...h, name: old.name, goal: old.goal, days: old.days } : h)) };
  return patchEd(next, edId, (m) => ({ ...m, restarts: (m.restarts ?? []).filter((r) => !(r.habitId === old.id && r.at === today)) }));
}

// ---------- Retomadas ----------

export interface Comebacks {
  total: number;
  /** Por hábito ou item, do que mais voltou ao que menos voltou. */
  items: { name: string; n: number }[];
}

export function comebacks(d: AppData, ed: Metamorfose, today: string): Comebacks {
  const span = yearSpan(ed, today);
  if (!span) return { total: 0, items: [] };
  // O que a pessoa escolheu retomar (no começo do evento ou em Recomeçar menor).
  const chosen = [
    ...(ed.self?.lost ?? []).filter((l) => l.choice === 'retomar').map((l) => ({ key: l.key, name: l.name, at: l.at })),
    ...(ed.restarts ?? []).map((r) => ({ key: `habito:${r.habitId}`, name: r.name, at: r.at })),
  ];
  const items: Comebacks['items'] = [];
  const seen = new Set<string>();
  for (const h of d.habits) {
    const key = `habito:${h.id}`;
    seen.add(key);
    const mine = chosen.filter((c) => c.key === key);
    const days = activeDays(h, span.to);
    // Cada parada é identificada pelo último dia feito antes dela.
    const stops = new Set(mine.map((c) => days.filter((x) => x < c.at).at(-1) ?? ''));
    if (h.kind !== 'abandonar' && !healthLinked(d, h.id)) {
      for (let i = 1; i < days.length; i++) if (days[i] >= span.from && stoppedBetween(h, days[i - 1], days[i])) stops.add(days[i - 1]);
    }
    if (stops.size) items.push({ name: h.name, n: stops.size });
  }
  const others = new Map<string, { name: string; at: Set<string> }>();
  for (const c of chosen) {
    if (seen.has(c.key)) continue;
    const o = others.get(c.key) ?? { name: c.name, at: new Set<string>() };
    o.at.add(c.at);
    others.set(c.key, o);
  }
  for (const o of others.values()) items.push({ name: o.name, n: o.at.size });
  items.sort((a, b) => b.n - a.n);
  return { total: items.reduce((s, i) => s + i.n, 0), items };
}

export const comebackText = (n: number): string => `${n === 1 ? 'vez' : 'vezes'} que você voltou a tentar`;

/** "Treino (2×) · Leitura (1×)" */
export const comebackList = (c: Comebacks): string => c.items.map((i) => `${i.name} (${i.n}×)`).join(' · ');

// ---------- Votos ----------

interface Source {
  /** De onde vêm os votos, em palavras. */
  hint: string;
  /** Hábitos que combinam, pelo nome (sem acentos). */
  habit?: RegExp;
  days?: (d: AppData) => string[];
}

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
/** Dia local de uma data com hora (à noite, o dia em UTC já é o seguinte). */
const localDay = (iso: string | null | undefined): string => (!iso ? '' : iso.length <= 10 ? iso : toISO(new Date(iso)));

/** Chave = frase pronta de `PHRASES`. */
const SOURCES: Record<string, Source> = {
  'treina, nem que seja 20 min': {
    hint: 'treinos, caminhadas, yoga e hábitos de treino',
    habit: /\b(trein\w*|academia|muscula\w*|corr(er|ida)|caminh\w*|yoga|exercici\w*)\b/,
    days: (d) => d.sessions.filter((s) => s.type === 'treino' || s.type === 'caminhada' || s.type === 'yoga').map((s) => s.date),
  },
  'cuida do próprio dinheiro': {
    hint: 'gastos e receitas anotados e dinheiro guardado',
    habit: /\b(gastos?|dinheiro|financas|orcamento|economizar|poupar)\b/,
    days: (d) => [
      ...[...d.expenses, ...d.incomes].filter((e) => !e.seriesId).map((e) => localDay(e.createdAt)),
      ...d.boxes.flatMap((b) => b.moves.filter((m) => m.kind === 'plano' || m.kind === 'extra').map((m) => m.date)),
    ],
  },
  'termina o que começa': {
    hint: 'tarefas e tópicos de estudo concluídos',
    days: (d) => [
      ...d.tasks.filter((t) => t.done).map((t) => localDay(t.doneAt)),
      ...d.study.cycles.flatMap((c) => c.topics.filter((t) => t.status === 'feito').map((t) => localDay(t.doneAt))),
    ],
  },
  'dorme bem': {
    hint: 'noites de 7 horas ou mais',
    habit: /\b(dormir|sono)\b/,
    days: (d) => Object.entries(d.health.sleep).filter(([, e]) => !!e.bed && !!e.wake && sleepMinutes(e) >= 7 * 60).map(([day]) => day),
  },
  'está presente para a família': {
    hint: 'dias em que viu ou falou com alguém da família, em Pessoas',
    habit: /\b(familia|filh[oa]s?|mae|pai|espos[oa])\b/,
    days: (d) => d.people.filter((p) => p.group === 'familia').flatMap((p) => [...p.seen, ...p.talked]),
  },
  'lê todo dia': {
    hint: 'hábitos de leitura e o texto do dia do Crescer',
    habit: /\b(ler|leitura|livros?)\b/,
    days: (d) => Object.entries(d.crescer.days).filter(([, id]) => !!id).map(([day]) => day),
  },
  'se alimenta bem': {
    hint: 'refeições seguidas na Dieta e hábitos de alimentação',
    habit: /\b(dieta|aliment\w*|frutas?|verduras?|saladas?|legumes)\b/,
    days: (d) => Object.entries(d.health.diet.log).filter(([, meals]) => Object.values(meals).some((m) => m.mark === 'segui')).map(([day]) => day),
  },
  'cuida da mente': {
    hint: 'meditação, respiração, Diário e hábitos de mente',
    habit: /\b(medit\w*|respir\w*|terapia|diario)\b/,
    days: (d) => [
      ...d.sessions.filter((s) => s.type === 'meditacao' || s.type === 'respiracao').map((s) => s.date),
      ...d.journal.map((j) => localDay(j.createdAt)),
    ],
  },
};

export interface PhraseVotes {
  phrase: string;
  /** Dias com voto no período. */
  days: number;
  /** De onde vêm os votos. */
  hint: string;
  /** Hoje: 'auto' = o app já viu; 'mao' = marcado à mão; null = ainda sem voto. */
  today: 'auto' | 'mao' | null;
}

export function phraseVotes(d: AppData, ed: Metamorfose, today: string): PhraseVotes[] {
  const span = yearSpan(ed, today);
  if (!span) return [];
  return (ed.self?.phrases ?? []).map((phrase) => {
    const src = Object.hasOwn(SOURCES, phrase) ? SOURCES[phrase] : undefined;
    const auto = new Set<string>(src?.days?.(d) ?? []);
    if (src?.habit) for (const h of d.habits) if (h.kind !== 'abandonar' && src.habit.test(plain(h.name))) for (const x of doneDays(h, span.to)) auto.add(x);
    const hand = ed.votes?.[phrase] ?? [];
    const days = [...new Set([...auto, ...hand])].filter((x) => x >= span.from && x <= span.to).length;
    return { phrase, days, hint: src?.hint ?? 'os dias que você marcar aqui', today: auto.has(today) ? 'auto' as const : hand.includes(today) ? 'mao' as const : null };
  });
}

/** Marca ou desmarca à mão o voto de hoje numa frase. */
export function toggleVote(d: AppData, edId: string, phrase: string, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === edId);
  if (!ed || !yearOn(ed) || !ed.self?.phrases.includes(phrase)) return d;
  return patchEd(d, edId, (m) => {
    const cur = m.votes?.[phrase] ?? [];
    return { ...m, votes: { ...m.votes, [phrase]: cur.includes(today) ? cur.filter((x) => x !== today) : [...cur, today] } };
  });
}

// ---------- Dados antigos e backup ----------

const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);

export function normalizeRestarts(raw: unknown): MetaRestart[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((r): r is Record<string, unknown> => isRec(r) && typeof r.habitId === 'string' && isDay(r.at))
    .map((r) => ({ habitId: r.habitId as string, name: typeof r.name === 'string' ? r.name : '', text: typeof r.text === 'string' ? r.text : '', at: r.at as string }));
}

export function normalizeVotes(raw: unknown): Record<string, string[]> {
  if (!isRec(raw)) return {};
  return Object.fromEntries(Object.entries(raw).filter((e): e is [string, unknown[]] => Array.isArray(e[1])).map(([k, v]) => [k, [...new Set(v.filter(isDay))]]));
}
