/**
 * E79, sessão 5: Fechar o dia, um caminho só para a noite (Humor, Diário e Três coisas boas), e o resumo "Seu dia" (I8).
 * O resumo nunca é digitado nem guardado: é contado na hora, a partir do que já está no app, então vale também para dias antigos.
 */
import type { AppData, JournalEntry } from './types.ts';
import { habitsOfDay, isDone } from './habits.ts';
import { entryDay } from './journal.ts';
import { AUTO_TAGS, autoReasons, moodText, setMoodNote } from './mood.ts';
import { markLinked } from './practices.ts';
import { reviewTitle, spentBetween, weekStart } from './review.ts';
import { fmtDuration, sleepMinutes, waterOn, waterSetup } from './saude.ts';
import { isHidden } from './setup.ts';
import { addDays, formatMoney, fromISO, sum, toISO, uid } from './utils.ts';

// ---------- Qual dia, e quando ----------

/** Até as 4h, a noite ainda é do dia anterior. */
const DAWN = '04:00';
/** O widget Humor do dia oferece "Fechar o dia" a partir daqui. */
const EVENING = '20:00';

export const closingDay = (today: string, now: string): string => (now < DAWN ? addDays(today, -1) : today);
export const dayClosed = (d: Pick<AppData, 'moods'>, day: string): boolean => !!d.moods[day]?.closed;
/** É noite e o dia ainda não foi fechado? */
export const offerClose = (d: Pick<AppData, 'moods'>, today: string, now: string): boolean => (now >= EVENING || now < DAWN) && !dayClosed(d, closingDay(today, now));

// ---------- Três coisas boas ----------

/** Registro "Três coisas boas" no Diário; marca o hábito ligado à prática. */
export function addGratitude(items: string[], day: string, at: string) {
  return (d: AppData): AppData => {
    const list = items.map((x) => x.trim()).filter(Boolean);
    if (!list.length) return d;
    const entry: JournalEntry = { id: uid(), createdAt: at, updatedAt: new Date().toISOString(), title: 'Três coisas boas', summary: list.join(' · '), content: list.map((x) => `• ${x}`).join('\n'), tag: 'Gratidão', photos: [] };
    return markLinked('gratidao', '', day)({ ...d, journal: [entry, ...d.journal] });
  };
}

/** As coisas boas já salvas no dia (para não pedir de novo). */
export const gratitudeOn = (d: Pick<AppData, 'journal'>, day: string): JournalEntry | null => d.journal.find((j) => j.tag === 'Gratidão' && entryDay(j) === day) ?? null;

// ---------- Fechar ----------

export interface Closing {
  day: string;
  today: string;
  /** Texto livre (o registro do Humor no Diário). null = não mexer. */
  text: string | null;
  good: string[];
  /** Data e hora de agora (ISO). */
  now: string;
}

/** Guarda o que foi escrito e marca o dia como fechado. O rosto e as fichas já foram gravados ao tocar. Sem texto, não cria registro. */
export function closeDay({ day, today, text, good, now }: Closing) {
  return (d: AppData): AppData => {
    if (!d.moods[day]) return d;
    // Depois da meia-noite, o registro entra no fim do dia que está sendo fechado.
    const at = day === today ? now : new Date(`${day}T23:59:00`).toISOString();
    let next = d;
    if (text !== null && text.trim() !== moodText(d, day).trim()) next = setMoodNote(text, day, at)(next);
    next = addGratitude(good, day, at)(next);
    return { ...next, moods: { ...next.moods, [day]: { ...next.moods[day], closed: true } } };
  };
}

/** Domingo com a Revisão da semana por fazer: devolve a segunda-feira dela. */
export function reviewToDo(d: AppData, day: string): string | null {
  if (fromISO(day).getDay() !== 0 || isHidden(d, 'objetivos')) return null;
  const week = weekStart(day);
  return d.journal.some((j) => j.tag === 'Revisão' && j.title === reviewTitle(week)) ? null : week;
}

// ---------- "Marcadas pelo app" ----------

/** "Marcadas pelo app: dormiu 5h40 e treinou hoje. Toque para tirar." ('' = nenhuma). `d` já vem sem os módulos trancados. */
export function autoLine(d: AppData, day: string, today: string): string {
  const auto = AUTO_TAGS.filter((t) => d.moods[day]?.auto?.includes(t));
  if (!auto.length) return '';
  const all = autoReasons(d, day);
  const why = auto.map((t) => (t === 'Exercício' && all[t] && day === today ? `${all[t]} hoje` : all[t])).filter(Boolean);
  const head = auto.length > 1 ? 'Marcadas pelo app' : 'Marcada pelo app';
  return `${head}${why.length ? `: ${why.join(' e ')}` : ''}. Toque para tirar.`;
}

// ---------- Seu dia (I8) ----------

export interface DayFact {
  id: 'habitos' | 'tarefas' | 'treino' | 'sono' | 'agua' | 'gastos';
  icon: string;
  text: string;
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
/** "Sem gastos" só para quem lançou alguma despesa nos últimos dias: senão, seria falta de registro, não economia. */
const MONEY_WINDOW = 30;

/** O dia em números que o app já tem. Módulo guardado ou trancado (`hideLocked`) fica de fora; o que não teve registro, também. */
export function dayFacts(d: AppData, day: string): DayFact[] {
  const out: DayFact[] = [];
  if (!isHidden(d, 'nucleo')) {
    const h = habitsOfDay(d.habits, day);
    // Hábito criado depois do dia não conta como falta dele.
    const mine = [...h.rituals, ...h.building].filter((x) => isDone(x, day) || toISO(new Date(x.createdAt)) <= day);
    if (mine.length) out.push({ id: 'habitos', icon: 'repeat', text: `Hábitos ${mine.filter((x) => isDone(x, day)).length} de ${mine.length}` });
  }
  if (!isHidden(d, 'agenda')) {
    const n = d.tasks.filter((t) => t.done && t.doneAt && toISO(new Date(t.doneAt)) === day).length;
    if (n) out.push({ id: 'tarefas', icon: 'tasks', text: plural(n, 'tarefa feita', 'tarefas feitas') });
  }
  if (!isHidden(d, 'nucleo')) {
    const moves = d.sessions.filter((s) => s.date === day && (s.type === 'treino' || s.type === 'caminhada'));
    if (moves.length) {
      const t = moves.some((s) => s.type === 'treino');
      const c = moves.some((s) => s.type === 'caminhada');
      const min = sum(moves.map((s) => s.minutes));
      out.push({ id: 'treino', icon: 'dumbbell', text: `${t && c ? 'Treino e caminhada' : t ? 'Treino' : 'Caminhada'}${min ? `, ${min < 60 ? `${min} min` : fmtDuration(min)}` : ''}` });
    }
    const night = d.health.sleep[day];
    if (night) out.push({ id: 'sono', icon: 'moon', text: `Sono ${fmtDuration(sleepMinutes(night))}` });
    const water = waterOn(d, day);
    if (water > 0) out.push({ id: 'agua', icon: 'drop', text: `Água ${water.toLocaleString('pt-BR')} ${waterSetup(d).unit}` });
  }
  if (!isHidden(d, 'financas')) {
    const spent = sum(spentBetween(d, day, day).map((x) => x.amount));
    if (spent > 0) out.push({ id: 'gastos', icon: 'wallet', text: `Gastos ${formatMoney(spent)}` });
    else if (spentBetween(d, addDays(day, -MONEY_WINDOW), addDays(day, -1)).length) out.push({ id: 'gastos', icon: 'wallet', text: 'Sem gastos' });
  }
  return out;
}

/** O registro mais recente de cada dia: é nele que o "Seu dia" aparece no Diário. */
export function lastOfDay(entries: JournalEntry[]): Set<string> {
  const last = new Map<string, JournalEntry>();
  for (const e of entries) {
    const day = entryDay(e);
    const cur = last.get(day);
    if (!cur || e.createdAt > cur.createdAt) last.set(day, e);
  }
  return new Set([...last.values()].map((e) => e.id));
}
