/**
 * M69 Memórias: regras puras da tela Diário › Memórias.
 * Parte 1: Marco (tempo de Diário ou número de registros) e "Uma lembrança boa" (registros de dias Ótimos).
 * Parte 2: "Datas chegando" (aniversários de Pessoas + datas especiais) e "Conquistas guardadas".
 * O "Neste dia" continua em `journal.ts` (`memories`).
 */
import type { AppData, JournalEntry, MoodEntry, Person, SpecialDate, StudyCycle } from './types.ts';
import { bestStreak, entryDay, writtenDays } from './journal.ts';
import { birthdayOn, daysBetween, inLabel, nextBirthday } from './pessoas.ts';
import { addDays, addMonths, daysInMonth, pad, uid } from './utils.ts';

/** Marcos de tempo, em meses desde o primeiro registro. */
export const TIME_MARKS = [1, 6, 12, 24, 36, 48, 60] as const;
/** Marcos de quantidade de registros. */
export const COUNT_MARKS = [10, 50, 100, 250, 500, 1000] as const;
/** Por quantos dias o marco fica à mostra depois de alcançado. */
export const MARK_DAYS = 30;

export interface Milestone {
  /** "1 ano de Diário", "100 registros". */
  title: string;
  /** Dia (AAAA-MM-DD) em que o marco foi alcançado. */
  day: string;
  /** Dias com pelo menos um registro. */
  written: number;
  /** Primeiro registro (o mais antigo). */
  first: Pick<JournalEntry, 'id' | 'createdAt'>;
}

/** Mesmo dia, `n` meses depois; se o mês não tem esse dia, o último dia do mês. */
export function monthsAfter(day: string, n: number): string {
  const m = addMonths(day.slice(0, 7), n);
  return `${m}-${pad(Math.min(Number(day.slice(8)), daysInMonth(m)))}`;
}

export function timeLabel(months: number): string {
  if (months < 12) return months === 1 ? '1 mês de Diário' : `${months} meses de Diário`;
  const y = months / 12;
  return y === 1 ? '1 ano de Diário' : `${y} anos de Diário`;
}

/**
 * Marco mais recente alcançado nos últimos `MARK_DAYS` dias (hoje incluído); null se não há.
 * Empate no mesmo dia: o de tempo vem antes.
 */
export function milestone<T extends Pick<JournalEntry, 'id' | 'createdAt'>>(entries: T[], today: string): Milestone | null {
  const list = entries.filter((e) => entryDay(e) <= today).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!list.length) return null;
  const first = list[0];
  const start = entryDay(first);
  const from = addDays(today, -(MARK_DAYS - 1));
  const found: { title: string; day: string }[] = [];
  for (const m of TIME_MARKS) {
    const day = monthsAfter(start, m);
    if (day >= from && day <= today) found.push({ title: timeLabel(m), day });
  }
  for (const n of COUNT_MARKS) {
    if (list.length < n) break;
    const day = entryDay(list[n - 1]);
    if (day >= from) found.push({ title: `${n} registros`, day });
  }
  if (!found.length) return null;
  // Mais recente primeiro; no mesmo dia, mantém a ordem (tempo antes de quantidade).
  const best = found.reduce((a, b) => (b.day > a.day ? b : a));
  return { ...best, written: writtenDays(list).size, first };
}

/** Registros de dias marcados como Ótimo no Humor (mais antigos primeiro). Hoje fica de fora. */
export function goodEntries<T extends Pick<JournalEntry, 'createdAt'>>(entries: T[], moods: Record<string, Pick<MoodEntry, 'v'>>, today: string): T[] {
  return entries
    .filter((e) => {
      const d = entryDay(e);
      return d < today && moods[d]?.v === 5;
    })
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** Escolhe uma lembrança: `seed` muda a cada "Outra"; evita repetir a anterior (`not`) quando há mais de uma. */
export function pickMemory<T extends { id: string }>(list: T[], seed: number, not?: string): T | null {
  if (!list.length) return null;
  const pool = list.length > 1 && not ? list.filter((e) => e.id !== not) : list;
  const n = Math.abs(Math.floor(seed)) % pool.length;
  return pool[n];
}

// ---------- Parte 2: datas chegando ----------

/** Quantos dias à frente o cartão "Datas chegando" olha. */
export const DATES_AHEAD = 30;

export function newSpecialDate(personId: string | null = null): SpecialDate {
  return { id: uid(), title: '', date: '', personId, createdAt: new Date().toISOString() };
}

export function normalizeSpecialDates(x: unknown): SpecialDate[] {
  if (!Array.isArray(x)) return [];
  return x
    .filter((v): v is Record<string, unknown> => typeof v === 'object' && v !== null && typeof (v as Record<string, unknown>).id === 'string')
    .filter((v) => typeof v.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.date))
    .map((v) => ({
      id: v.id as string,
      title: typeof v.title === 'string' ? v.title : '',
      date: v.date as string,
      personId: typeof v.personId === 'string' && v.personId ? v.personId : null,
      createdAt: typeof v.createdAt === 'string' ? v.createdAt : '',
    }));
}

export function saveSpecialDate(s: SpecialDate) {
  return (d: AppData): AppData => ({
    ...d,
    specialDates: d.specialDates.some((x) => x.id === s.id) ? d.specialDates.map((x) => (x.id === s.id ? s : x)) : [...d.specialDates, s],
  });
}

export function removeSpecialDate(id: string) {
  return (d: AppData): AppData => ({ ...d, specialDates: d.specialDates.filter((x) => x.id !== id), deleted: { ...d.deleted, [id]: new Date().toISOString() } });
}

/** Próxima vez que a data especial cai (hoje incluído). Antes do dia em si, é o próprio dia (0 anos). */
export function nextSpecial(s: Pick<SpecialDate, 'date'>, today: string): { date: string; years: number } {
  if (s.date >= today) return { date: s.date, years: 0 };
  const y0 = Number(s.date.slice(0, 4));
  const mmdd = s.date.slice(5);
  let y = Number(today.slice(0, 4));
  let date = birthdayOn(mmdd, y);
  if (date < today) date = birthdayOn(mmdd, ++y);
  return { date, years: y - y0 };
}

export interface ComingDate {
  kind: 'aniversario' | 'especial';
  /** Id da pessoa (aniversário) ou da data especial. */
  id: string;
  title: string;
  date: string;
  days: number;
  /** "faz 30 anos", "1 ano", "3 anos" (vazio quando não dá para saber ou é o próprio dia). */
  years: string;
  /** Emoji ou letra da pessoa, se houver. */
  emoji: string;
}

const yearsText = (n: number) => (n === 1 ? '1 ano' : `${n} anos`);

/** Aniversários e datas especiais nos próximos `ahead` dias (hoje incluído), o mais perto primeiro. */
export function comingDates(people: Person[], specials: SpecialDate[], today: string, ahead = DATES_AHEAD): ComingDate[] {
  const out: ComingDate[] = [];
  for (const p of people) {
    const b = nextBirthday(p, today);
    if (!b || b.days > ahead) continue;
    out.push({ kind: 'aniversario', id: p.id, title: p.name || 'Sem nome', date: b.date, days: b.days, years: b.age ? `faz ${yearsText(b.age)}` : '', emoji: p.emoji || (p.name ? p.name[0].toUpperCase() : '') });
  }
  for (const s of specials) {
    const n = nextSpecial(s, today);
    const days = daysBetween(today, n.date);
    if (days > ahead) continue;
    const who = s.personId ? people.find((p) => p.id === s.personId) : undefined;
    out.push({ kind: 'especial', id: s.id, title: s.title || 'Data especial', date: n.date, days, years: n.years > 0 ? yearsText(n.years) : '', emoji: who?.emoji || '' });
  }
  return out.sort((a, b) => a.days - b.days || a.title.localeCompare(b.title, 'pt-BR'));
}

/** "Hoje", "Amanhã", "Em 3 dias". */
export function whenLabel(days: number): string {
  const t = inLabel(days);
  return t[0].toUpperCase() + t.slice(1);
}

// ---------- Parte 2: conquistas guardadas ----------

export interface Achievement {
  id: 'metas' | 'recorde' | 'estudos' | 'otimos';
  icon: 'check' | 'flame' | 'cap' | 'smile';
  /** Número em destaque. */
  value: number;
  /** "metas concluídas", "dias seguidos no Diário (recorde)". */
  label: string;
  /** Detalhe: a mais recente, o mês… */
  sub: string;
  to: string;
}

const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/**
 * Conquistas: metas concluídas (Evolução), recorde de dias seguidos escrevendo (Diário),
 * ciclos de estudo terminados (Estudos) e dias ótimos no mês (Humor). Só entra o que tem pelo menos 1
 * (o recorde, a partir de 2 dias).
 */
export function achievements(
  input: {
    doneGoals: { title: string; doneAt: string | null }[];
    journal: Pick<JournalEntry, 'createdAt'>[];
    cycles: Pick<StudyCycle, 'name' | 'finishedAt'>[];
    moods: Record<string, Pick<MoodEntry, 'v'>>;
  },
  today: string,
): Achievement[] {
  const out: Achievement[] = [];
  const goals = [...input.doneGoals].sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''));
  if (goals.length) out.push({ id: 'metas', icon: 'check', value: goals.length, label: goals.length === 1 ? 'meta concluída' : 'metas concluídas', sub: `A mais recente: ${goals[0].title}`, to: 'concluidos' });
  const best = bestStreak(writtenDays(input.journal));
  if (best >= 2) out.push({ id: 'recorde', icon: 'flame', value: best, label: 'dias seguidos escrevendo', sub: 'Seu recorde no Diário', to: 'diario' });
  const cycles = input.cycles.filter((c) => c.finishedAt).sort((a, b) => (b.finishedAt ?? '').localeCompare(a.finishedAt ?? ''));
  if (cycles.length) out.push({ id: 'estudos', icon: 'cap', value: cycles.length, label: cycles.length === 1 ? 'ciclo de estudo terminado' : 'ciclos de estudo terminados', sub: `O mais recente: ${cycles[0].name}`, to: 'ciclos' });
  const month = today.slice(0, 7);
  const great = Object.entries(input.moods).filter(([d, m]) => d.startsWith(month) && d <= today && m.v === 5).length;
  if (great) out.push({ id: 'otimos', icon: 'smile', value: great, label: great === 1 ? 'dia ótimo' : 'dias ótimos', sub: `Em ${MONTHS[Number(month.slice(5)) - 1]}, no Humor`, to: 'humor' });
  return out;
}
