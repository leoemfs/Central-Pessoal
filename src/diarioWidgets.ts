/**
 * E81, Diário: regras dos widgets do Início (Humor do dia · Meu diário · Anotar), em P, M e G.
 * Tocar no widget conclui no módulo (a mesma regra da tela) e sempre tem Desfazer:
 * - Humor do dia: um toque no rosto grava o humor de hoje (`setMood`, como no Diário › Humor).
 * - Meu diário: só mostra os últimos registros; "Nova atualização" abre o registro novo no Diário.
 * - Anotar: uma linha que vira Nota ou Ideia em Notas (a ideia entra em "Novas", como o "Anotar uma ideia…").
 */
import type { AppData, JournalEntry, MoodEntry, NoteKind } from './types.ts';
import { moodInfo, setMood } from './mood.ts';
import { newNote } from './notas.ts';
import { addDays, toISO } from './utils.ts';

const localDate = (iso: string) => toISO(new Date(iso));

// ---------- Humor do dia ----------

/** Fotografia do humor de um dia para o Desfazer (o humor e o registro do Diário ligado a ele). */
export interface MoodSnap {
  day: string;
  mood: MoodEntry | null;
  entry: JournalEntry | null;
}

export function moodSnap(d: AppData, day: string): MoodSnap {
  const mood = d.moods[day] ?? null;
  const entry = mood?.journalId ? (d.journal.find((j) => j.id === mood.journalId) ?? null) : null;
  return { day, mood, entry };
}

/** Desfazer do toque no rosto: o humor (e o título do registro ligado) volta como estava. */
export function restoreMood(d: AppData, s: MoodSnap): AppData {
  const moods = { ...d.moods };
  if (s.mood) moods[s.day] = s.mood;
  else delete moods[s.day];
  const journal = s.entry ? d.journal.map((j) => (j.id === s.entry!.id ? s.entry! : j)) : d.journal;
  return { ...d, moods, journal };
}

/** Toque no rosto do widget: a mesma regra do Diário › Humor. */
export const tapMood = (d: AppData, day: string, v: MoodEntry['v']): AppData => setMood(v, day)(d);

/** Últimos `n` dias de humor (o mais antigo primeiro) e a média dos dias com registro. */
export function moodDays(d: AppData, today: string, n = 7): { days: { day: string; v: MoodEntry['v'] | null }[]; avg: number | null } {
  const days = Array.from({ length: n }, (_, i) => {
    const day = addDays(today, i - n + 1);
    return { day, v: d.moods[day]?.v ?? null };
  });
  const vs = days.filter((x) => x.v !== null).map((x) => x.v as number);
  return { days, avg: vs.length ? Math.round((vs.reduce((a, b) => a + b, 0) / vs.length) * 10) / 10 : null };
}

/** "Hoje: Ótimo" e o resto que o widget mostra (null = ainda não marcou hoje). */
export function moodToday(d: AppData, today: string): { emoji: string; label: string; tags: string[]; noted: boolean } | null {
  const m = d.moods[today];
  if (!m) return null;
  const info = moodInfo(m.v);
  return { emoji: info.emoji, label: info.label, tags: m.tags, noted: !!m.note };
}

// ---------- Meu diário ----------

/** Os `n` registros mais recentes do Diário. */
export const lastEntries = (d: AppData, n: number): JournalEntry[] => [...d.journal].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, n);

/** Quantos registros nos últimos 7 dias (hoje incluído). */
export function entriesThisWeek(d: AppData, today: string): number {
  const from = addDays(today, -6);
  return d.journal.filter((j) => {
    const day = localDate(j.createdAt);
    return day >= from && day <= today;
  }).length;
}

// ---------- Anotar ----------

/** Anotar: a linha vira uma Nota ou uma Ideia (o texto é o título, como no "Anotar uma ideia…"). Linha vazia não salva. */
export function quickNote(d: AppData, text: string, kind: NoteKind, id: string, now: string): AppData {
  const title = text.trim().replace(/\s+/g, ' ');
  if (!title) return d;
  return { ...d, notes: [newNote(id, kind, now, { title }), ...d.notes] };
}

/** Desfazer do Anotar: a nota ou ideia criada some. */
export const undoQuickNote = (d: AppData, id: string): AppData => ({ ...d, notes: d.notes.filter((n) => n.id !== id) });

/** As últimas notas e ideias à vista (não arquivadas), para o G. */
export const lastNotes = (d: AppData, n: number) => d.notes.filter((x) => !x.archived).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, n);
