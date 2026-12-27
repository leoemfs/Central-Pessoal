/**
 * Humor do dia: um toque no Início, com o que pesou ou ajudou e uma anotação que vai para o Diário.
 * A Revisão semanal mostra a semana e cruza o humor com os treinos e as etiquetas.
 */
import type { AppData, JournalEntry, MoodEntry } from './types.ts';
import { hasFormat } from './richText.ts';
import { fmtDuration, SLEEP_MAX, SLEEP_MIN, sleepMinutes } from './saude.ts';
import { addDays, todayISO, uid } from './utils.ts';

export const MOODS: { v: MoodEntry['v']; emoji: string; label: string }[] = [
  { v: 1, emoji: '😞', label: 'Mal' },
  { v: 2, emoji: '😕', label: 'Mais ou menos' },
  { v: 3, emoji: '😐', label: 'Ok' },
  { v: 4, emoji: '🙂', label: 'Bem' },
  { v: 5, emoji: '😄', label: 'Ótimo' },
];
/** As 8 opções de antes: viram as fixadas (★) de quem ainda não mexeu. */
export const MOOD_TAGS = ['Trabalho', 'Sono', 'Família', 'Exercício', 'Dinheiro', 'Saúde', 'Amigos', 'Tempo livre'];

/** M46: todas as opções prontas, por grupo (gaveta "Todas as opções"). */
export const MOOD_GROUPS: { title: string; tags: string[] }[] = [
  { title: 'Pessoas', tags: ['Família', 'Amigos', 'Relacionamento', 'Filhos', 'Solidão'] },
  { title: 'Corpo', tags: ['Sono', 'Exercício', 'Saúde', 'Alimentação', 'Dor', 'Cansaço'] },
  { title: 'Rotina', tags: ['Trabalho', 'Estudos', 'Casa', 'Trânsito', 'Clima'] },
  { title: 'Mente', tags: ['Ansiedade', 'Estresse', 'Conquista', 'Descanso', 'Tempo livre', 'Lazer', 'Natureza'] },
  { title: 'Dinheiro', tags: ['Dinheiro', 'Compras', 'Contas'] },
];
const BUILT_IN = MOOD_GROUPS.flatMap((g) => g.tags);
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

/** N17.5b: grupos da gaveta "Todas as opções". O grupo Pessoas ganha os nomes da sua lista
 *  (módulo Pessoas à mostra), sem repetir o que já existe; por último, "Minhas". */
export function moodGroups(d: AppData): { title: string; tags: string[] }[] {
  const names = d.settings.hiddenModules.includes('pessoas') ? [] : d.people.map((p) => p.name.trim().slice(0, 30)).filter(Boolean);
  return [
    ...MOOD_GROUPS.map((g) => {
      if (g.title !== 'Pessoas') return g;
      const tags = [...g.tags];
      for (const n of [...names].sort((a, b) => a.localeCompare(b, 'pt-BR'))) if (!tags.some((t) => same(t, n))) tags.push(n);
      return { ...g, tags };
    }),
    { title: 'Minhas', tags: d.settings.moodTags },
  ];
}

/** Fileira do cartão: fixadas (★), depois as suas, depois as mais usadas nos últimos 60 dias, e por fim as marcadas no dia. */
export function quickMoodTags(d: AppData, day: string = todayISO(), max = 14): string[] {
  const { moodPinned: pinned, moodTags: mine } = d.settings;
  const count = new Map<string, number>();
  const from = addDays(day, -60);
  for (const [k, m] of Object.entries(d.moods)) {
    if (k === day || k < from) continue; // o dia de hoje não conta, para a fileira não pular ao tocar
    for (const t of m.tags) count.set(t, (count.get(t) ?? 0) + 1);
  }
  const used = [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  const out: string[] = [];
  const add = (t: string) => !out.includes(t) && out.push(t);
  pinned.forEach(add);
  mine.forEach(add);
  for (const t of used) if (out.length < max) add(t);
  (d.moods[day]?.tags ?? []).forEach(add);
  return out;
}

/** Cria uma opção sua e já marca no dia. Se o nome já existe (pronta ou sua), só marca a que existe. */
export function addMoodTag(name: string, day: string = todayISO()) {
  return (d: AppData): AppData => {
    const clean = name.trim().slice(0, 30);
    if (!clean) return d;
    const found = [...BUILT_IN, ...d.settings.moodTags].find((t) => same(t, clean));
    const tag = found ?? clean;
    const next = found ? d : { ...d, settings: { ...d.settings, moodTags: [...d.settings.moodTags, clean] } };
    const m = next.moods[day];
    return m && !m.tags.includes(tag) ? toggleMoodTag(tag, day)(next) : next;
  };
}

/** ★: fixa ou solta uma opção da fileira do cartão. */
export function toggleMoodPin(tag: string) {
  return (d: AppData): AppData => {
    const p = d.settings.moodPinned;
    return { ...d, settings: { ...d.settings, moodPinned: p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag] } };
  };
}

/** ✕: apaga uma opção sua. Os dias antigos continuam com o nome. */
export function removeMoodTag(tag: string) {
  return (d: AppData): AppData => ({
    ...d,
    settings: { ...d.settings, moodTags: d.settings.moodTags.filter((t) => t !== tag), moodPinned: d.settings.moodPinned.filter((t) => t !== tag) },
  });
}
export const moodInfo = (v: number) => MOODS[Math.min(5, Math.max(1, v)) - 1];

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const names = (x: unknown): string[] => (Array.isArray(x) ? x.filter((t): t is string => typeof t === 'string') : []);

export function normalizeMoods(raw: unknown): Record<string, MoodEntry> {
  if (!isRec(raw)) return {};
  const out: Record<string, MoodEntry> = {};
  for (const [day, m] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isRec(m) || typeof m.v !== 'number' || m.v < 1 || m.v > 5) continue;
    out[day] = {
      v: Math.round(m.v) as MoodEntry['v'],
      tags: Array.isArray(m.tags) ? m.tags.filter((t): t is string => typeof t === 'string') : [],
      note: typeof m.note === 'string' ? m.note : '',
      journalId: typeof m.journalId === 'string' ? m.journalId : null,
      ...(names(m.auto).length ? { auto: names(m.auto) } : {}),
      ...(names(m.off).length ? { off: names(m.off) } : {}),
      ...(m.closed === true ? { closed: true } : {}),
    };
  }
  return out;
}

/** Escolhe (ou troca) o humor do dia. Se já havia anotação no Diário, o título acompanha. */
export function setMood(v: MoodEntry['v'], day: string = todayISO()) {
  return (d: AppData): AppData => {
    const cur = d.moods[day];
    const next: AppData = { ...d, moods: { ...d.moods, [day]: { ...(cur ?? { tags: [], note: '', journalId: null }), v } } };
    return cur?.journalId ? syncJournal(next, day) : next;
  };
}

export function clearMood(day: string = todayISO()) {
  return (d: AppData): AppData => {
    const moods = { ...d.moods };
    delete moods[day];
    return { ...d, moods };
  };
}

export function toggleMoodTag(tag: string, day: string = todayISO()) {
  return (d: AppData): AppData => {
    const m = d.moods[day];
    if (!m) return d;
    const on = m.tags.includes(tag);
    const tags = on ? m.tags.filter((t) => t !== tag) : [...m.tags, tag];
    const next = { ...d, moods: { ...d.moods, [day]: { ...m, tags, ...(on ? handOff(d, day, tag) : {}) } } };
    return m.journalId ? syncJournal(next, day) : next;
  };
}

// ---------- E79: fichas marcadas pelo app ----------

/** Fichas que o app sabe marcar sozinho. */
export const AUTO_TAGS = ['Sono', 'Exercício'] as const;
export type AutoTag = (typeof AUTO_TAGS)[number];

/**
 * Por que cada ficha seria marcada no dia ("dormiu 5h40", "treinou"); sem motivo, não vem.
 * Sono só entra quando a noite fugiu do normal (menos de 7h, mais de 9h ou "Cansado"): marcada todo dia,
 * a Revisão diria sempre "nos dias bons, apareceu mais: Sono".
 */
export function autoReasons(d: Pick<AppData, 'health' | 'sessions'>, day: string): Partial<Record<AutoTag, string>> {
  const out: Partial<Record<AutoTag, string>> = {};
  const night = d.health.sleep[day];
  if (night) {
    const min = sleepMinutes(night);
    if (min < SLEEP_MIN || min > SLEEP_MAX) out.Sono = `dormiu ${fmtDuration(min)}`;
    else if (night.feel === 'cansado') out.Sono = 'acordou cansado';
  }
  const moves = d.sessions.filter((s) => s.date === day);
  if (moves.some((s) => s.type === 'treino')) out['Exercício'] = 'treinou';
  else if (moves.some((s) => s.type === 'caminhada')) out['Exercício'] = 'caminhou';
  return out;
}

/** Desmarcou à mão uma ficha que o app marcaria: anota, para não marcar de novo no dia. */
function handOff(d: AppData, day: string, tag: string): Partial<MoodEntry> {
  const m = d.moods[day];
  const mine = m.auto?.includes(tag);
  if (!mine && !autoReasons(d, day)[tag as AutoTag]) return {};
  return { off: [...new Set([...(m.off ?? []), tag])], ...(mine ? { auto: m.auto!.filter((t) => t !== tag) } : {}) };
}

/** Marca (ou tira, se o motivo sumiu) as fichas do app no dia. O que a pessoa marcou ou desmarcou à mão fica. */
export function applyAutoTags(d: AppData, day: string): AppData {
  const m = d.moods[day];
  if (!m) return d;
  const why = autoReasons(d, day);
  let tags = m.tags;
  let auto = m.auto ?? [];
  for (const t of AUTO_TAGS) {
    if (why[t] && !tags.includes(t) && !m.off?.includes(t)) {
      tags = [...tags, t];
      auto = [...auto, t];
    } else if (!why[t] && auto.includes(t)) {
      tags = tags.filter((x) => x !== t);
      auto = auto.filter((x) => x !== t);
    }
  }
  if (tags === m.tags) return d;
  const next = { ...d, moods: { ...d.moods, [day]: { ...m, tags, auto } } };
  // O resumo do registro acompanha, a não ser que a pessoa tenha escrito outro no Diário.
  const old = m.tags.join(' · ');
  if (!m.journalId || !d.journal.some((j) => j.id === m.journalId && j.summary === old)) return next;
  const now = new Date().toISOString();
  return { ...next, journal: next.journal.map((j) => (j.id === m.journalId ? { ...j, summary: tags.join(' · '), updatedAt: now } : j)) };
}

/** Chamado a cada gravação (`umaVez.ts`): confere só os dias em que o humor, a noite ou o treino mudou. */
export function syncAutoTags(prev: AppData, next: AppData): AppData {
  const days = new Set<string>();
  if (prev.moods !== next.moods) for (const day of Object.keys(next.moods)) if (prev.moods[day] !== next.moods[day]) days.add(day);
  const a = prev.health.sleep;
  const b = next.health.sleep;
  if (a !== b) for (const day of [...Object.keys(a), ...Object.keys(b)]) if (a[day] !== b[day]) days.add(day);
  if (prev.sessions !== next.sessions) {
    const was = new Set(prev.sessions);
    const is = new Set(next.sessions);
    for (const s of next.sessions) if (!was.has(s)) days.add(s.date);
    for (const s of prev.sessions) if (!is.has(s)) days.add(s.date);
  }
  let d = next;
  for (const day of days) d = applyAutoTags(d, day);
  return d;
}

// ---------- Anotação ----------

/** O registro do Diário ligado ao humor do dia, se ainda existe. */
export function moodJournal(d: Pick<AppData, 'moods' | 'journal'>, day: string): JournalEntry | null {
  const id = d.moods[day]?.journalId;
  return (id && d.journal.find((j) => j.id === id)) || null;
}

/** O texto de hoje como está no Diário (pode ter sido editado lá). */
export const moodText = (d: Pick<AppData, 'moods' | 'journal'>, day: string): string => moodJournal(d, day)?.content ?? (d.moods[day]?.journalId ? '' : (d.moods[day]?.note ?? ''));

/** O registro ganhou formatação, fotos ou áudio no Diário: só se edita lá (um campo simples apagaria isso). */
export function onlyInJournal(d: Pick<AppData, 'moods' | 'journal'>, day: string): boolean {
  const e = moodJournal(d, day);
  return !!e && (hasFormat(e.doc) || e.photos.length > 0 || !!e.audios?.length);
}

/** Anotação do humor: cria (ou atualiza) um registro no Diário com a etiqueta "Humor". `at`: data e hora do registro novo. */
export function setMoodNote(note: string, day: string = todayISO(), at?: string) {
  return (d: AppData): AppData => {
    const m = d.moods[day];
    if (!m) return d;
    const text = note.trim();
    if (!text && !m.journalId) return { ...d, moods: { ...d.moods, [day]: { ...m, note: '' } } };
    return syncJournal({ ...d, moods: { ...d.moods, [day]: { ...m, note: text } } }, day, true, at);
  };
}

/** `text`: a anotação mudou. Sem isso, só o título e o resumo acompanham: o texto pode ter sido editado no Diário, ou o registro, excluído. */
function syncJournal(d: AppData, day: string, text = false, at?: string): AppData {
  const m = d.moods[day];
  const info = moodInfo(m.v);
  const title = `${info.emoji} ${info.label}`;
  const summary = m.tags.join(' · ');
  const existing = m.journalId ? d.journal.find((j) => j.id === m.journalId) : undefined;
  if (!text) return existing ? { ...d, journal: d.journal.map((j) => (j === existing ? { ...j, title, summary, updatedAt: new Date().toISOString() } : j)) } : d;
  if (!m.note && existing) {
    // Apagou a anotação: some o registro do Diário.
    return { ...d, journal: d.journal.filter((j) => j.id !== existing.id), moods: { ...d.moods, [day]: { ...m, journalId: null } } };
  }
  if (!m.note) return d;
  const now = new Date().toISOString();
  if (existing) {
    return { ...d, journal: d.journal.map((j) => (j.id === existing.id ? { ...j, title, summary, content: m.note, doc: null, updatedAt: now } : j)) };
  }
  const created = at ?? (day === todayISO() ? now : `${day}T20:00:00`);
  const entry: JournalEntry = { id: uid(), createdAt: created, title, summary, content: m.note, tag: 'Humor', photos: [], updatedAt: now };
  return { ...d, journal: [entry, ...d.journal], moods: { ...d.moods, [day]: { ...m, journalId: entry.id } } };
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** A semana (segunda a domingo) com o humor de cada dia e a média. */
export function weekMood(d: AppData, start: string) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((day) => ({ day, mood: d.moods[day] ?? null }));
  return { days, avg: avg(days.filter((x) => x.mood).map((x) => x.mood!.v)) };
}

/** O que o app percebe nas últimas 2 semanas: humor com e sem treino e as etiquetas dos dias bons e difíceis. */
export function moodInsights(d: AppData, today: string = todayISO(), span = 14) {
  const days = Array.from({ length: span }, (_, i) => addDays(today, -i)).filter((day) => d.moods[day]);
  const trained = new Set(d.sessions.filter((s) => s.type === 'treino' || s.type === 'caminhada').map((s) => s.date));
  const withT = days.filter((day) => trained.has(day)).map((day) => d.moods[day].v);
  const noT = days.filter((day) => !trained.has(day)).map((day) => d.moods[day].v);
  const count = (filter: (v: number) => boolean) => {
    const m = new Map<string, number>();
    for (const day of days) if (filter(d.moods[day].v)) for (const t of d.moods[day].tags) m.set(t, (m.get(t) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  };
  return {
    days: days.length,
    withTraining: withT.length >= 2 && noT.length >= 2 ? { yes: avg(withT)!, no: avg(noT)! } : null,
    goodTag: count((v) => v >= 4),
    hardTag: count((v) => v <= 2),
  };
}
