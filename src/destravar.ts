/**
 * N18: módulo Destravar (começar, não planejar mais). Regras puras.
 * - "Agora": uma coisa só. Vinda da Agenda, guarda só o id (nome e passo moram na tarefa); escrita na hora, guarda o texto.
 * - Começo = 2 minutos feitos no cronômetro (o mesmo do Foco). Vale XP e ouro até 3 vezes por dia.
 * - Sem culpa: nada aqui conta falha; o que travou só é anotado para a pessoa se entender.
 */
import type { AppData, Destravar, DestravarNow, Task } from './types.ts';
import { newNote } from './notas.ts';
import { toISO } from './utils.ts';

export const MIN_START = 2;
export const MIN_MORE = 10;
/** Começos por dia que dão XP e ouro na Jornada. */
export const START_CAP = 3;
/** Missão da semana da Jornada: "Comece 5 coisas com 2 minutos". */
export const START_WEEK_GOAL = 5;
export const START_WEEK_BONUS = 25;
export const DUMP_MAX = 200;

export const STEP_IDEAS = ['Abrir', 'Separar o que precisa', 'Escrever a 1ª frase', 'Ligar o computador', 'Só olhar por 2 min'];

export type UnlockMove = 'passo' | 'comecar' | 'respirar';
/** O que travou → uma sugestão gentil do que fazer agora. */
export const REASONS: { id: string; tip: string; hint: string; button: string; move: UnlockMove }[] = [
  { id: 'Cansaço', tip: 'Só 2 minutos, no seu ritmo?', hint: 'Se for hora de descansar, descansar também vale.', button: 'Tentar só 2 min', move: 'comecar' },
  { id: 'Grande demais', tip: 'Que tal um passo ainda menor?', hint: 'Ex.: "Só achar a pasta"', button: 'Quebrar em passo menor', move: 'passo' },
  { id: 'Não sei por onde começar', tip: 'Escolha qualquer pontinha.', hint: 'Não precisa ser o começo certo, só um começo.', button: 'Escolher o primeiro passo', move: 'passo' },
  { id: 'Chato', tip: 'Uma música e só 2 minutos?', hint: 'Chato por 2 minutos dá para aguentar.', button: 'Tentar só 2 min', move: 'comecar' },
  { id: 'Ansiedade', tip: 'Respirar um pouco antes?', hint: 'Um minuto de respiração. A tarefa espera.', button: 'Respirar primeiro', move: 'respirar' },
  { id: 'Distração', tip: 'Celular virado para baixo e 2 minutos?', hint: 'O cronômetro continua contando sozinho.', button: 'Tentar só 2 min', move: 'comecar' },
];
/** Sugestão para um motivo escrito pela pessoa. */
export const OTHER_REASON = { tip: 'Quer deixar o passo menor?', hint: 'Bem pequeno, de 2 minutos.', button: 'Quebrar em passo menor', move: 'passo' as UnlockMove };

/** Ligação com o Crescer: o que travou → uma leitura de 1 minuto (`leituras/<texto>` ou `metodos/<método>`). */
const READS: Record<string, string> = {
  'Cansaço': 'leituras/cuidado-descanso',
  'Não sei por onde começar': 'leituras/foco-comecar-pequeno',
  'Grande demais': 'metodos/kaizen',
  'Chato': 'metodos/pomodoro',
  'Ansiedade': 'leituras/mente-hora-de-se-preocupar',
  'Distração': 'leituras/foco-celular-longe',
};
/** Endereço da leitura; motivo escrito pela pessoa cai em "Por que a gente adia". */
export const readFor = (reason: string): string => READS[reason] ?? 'leituras/mente-por-que-adia';

export const defaultDestravar = (): Destravar => ({ now: null, dump: [], starts: [], blocks: [], later: { day: '', ids: [] }, buddy: 'auto' });

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : '');
const isDay = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);
const rows = (x: unknown): Rec[] => (Array.isArray(x) ? x.filter((r): r is Rec => isRec(r) && typeof r.id === 'string' && r.id !== '') : []);

export function normalizeDestravar(raw: unknown): Destravar {
  const r = isRec(raw) ? raw : {};
  const n = isRec(r.now) ? r.now : null;
  const now: DestravarNow | null = n && (str(n.taskId) || str(n.text).trim()) ? { taskId: str(n.taskId) || null, text: str(n.text), step: str(n.step) } : null;
  const later = isRec(r.later) && isDay(r.later.day) ? { day: r.later.day, ids: Array.isArray(r.later.ids) ? r.later.ids.filter((x): x is string => typeof x === 'string') : [] } : { day: '', ids: [] };
  return {
    now,
    dump: rows(r.dump).filter((x) => str(x.text).trim()).map((x) => ({ id: x.id as string, text: str(x.text), createdAt: str(x.createdAt) })),
    starts: rows(r.starts).filter((x) => isDay(x.date)).map((x) => ({ id: x.id as string, date: x.date as string, at: str(x.at), minutes: typeof x.minutes === 'number' && x.minutes > 0 ? Math.round(x.minutes) : MIN_START, label: str(x.label), taskId: str(x.taskId) || null })),
    blocks: rows(r.blocks).filter((x) => isDay(x.date) && str(x.reason).trim()).map((x) => ({ id: x.id as string, date: x.date as string, at: str(x.at), reason: str(x.reason), label: str(x.label), taskId: str(x.taskId) || null })),
    later,
    buddy: r.buddy === 'avatar' || r.buddy === 'off' ? r.buddy : 'auto',
  };
}

const patch = (d: AppData, p: Partial<Destravar>): AppData => ({ ...d, destravar: { ...d.destravar, ...p } });
const agendaOff = (d: AppData) => d.settings.hiddenModules.includes('agenda');

// ---------- A coisa de agora ----------

export interface Current {
  taskId: string | null;
  title: string;
  step: string;
  /** "da Agenda · Pessoal" ou "Escrita por você". */
  from: string;
  /** Escolhida pela pessoa (false = sugestão do app). */
  chosen: boolean;
}

const ofTask = (t: Task, chosen: boolean): Current => ({ taskId: t.id, title: t.title, step: t.step ?? '', from: ['da Agenda', t.tag].filter(Boolean).join(' · '), chosen });

/** A escolhida pela pessoa; null se não há (ou se a tarefa foi concluída ou apagada na Agenda). */
export function chosenNow(d: AppData): Current | null {
  const n = d.destravar.now;
  if (!n) return null;
  if (!n.taskId) return { taskId: null, title: n.text, step: n.step, from: 'Escrita por você', chosen: true };
  const t = d.tasks.find((x) => x.id === n.taskId);
  return t && !t.done ? ofTask(t, true) : null;
}

const PRIO = { alta: 0, media: 1, baixa: 2 } as const;

/** Tarefas abertas para escolher: com prazo até hoje, depois as de prioridade alta, as próximas e as sem prazo. "Não agora" some por hoje. */
export function candidates(d: AppData, today: string): Task[] {
  if (agendaOff(d)) return [];
  const later = d.destravar.later.day === today ? d.destravar.later.ids : [];
  const rank = (t: Task) => (t.due !== null && t.due <= today ? 0 : t.priority === 'alta' ? 1 : t.due !== null ? 2 : 3);
  return d.tasks
    .filter((t) => !t.done && !later.includes(t.id))
    .sort((a, b) => rank(a) - rank(b) || (a.due ?? '9999').localeCompare(b.due ?? '9999') || PRIO[a.priority] - PRIO[b.priority] || a.createdAt.localeCompare(b.createdAt));
}

/** O que a casa mostra: a escolhida ou, sem escolha, a primeira sugestão da Agenda. */
export function current(d: AppData, today: string): Current | null {
  const c = chosenNow(d);
  if (c) return c;
  const t = candidates(d, today)[0];
  return t ? ofTask(t, false) : null;
}

/** Coisa escrita na hora que saiu do "agora" sem ser feita volta para o despejo (não se perde). */
function keepText(d: AppData, id: string, at: string): AppData {
  const n = d.destravar.now;
  return n && !n.taskId && n.text.trim() ? patch(d, { now: null, dump: [{ id, text: n.text, createdAt: at }, ...d.destravar.dump] }) : d;
}

export function chooseTask(d: AppData, taskId: string, keepId: string, at: string): AppData {
  if (!d.tasks.some((t) => t.id === taskId && !t.done)) return d;
  return patch(keepText(d, keepId, at), { now: { taskId, text: '', step: '' } });
}

export function chooseText(d: AppData, text: string, keepId: string, at: string, step = ''): AppData {
  const t = text.trim();
  return t ? patch(keepText(d, keepId, at), { now: { taskId: null, text: t, step: step.trim() } }) : d;
}

/** Guarda o menor passo (na tarefa da Agenda ou no texto de agora) e deixa a coisa escolhida. */
export function setStep(d: AppData, c: Current, step: string): AppData {
  const s = step.trim();
  if (!c.taskId) return d.destravar.now ? patch(d, { now: { ...d.destravar.now, step: s } }) : d;
  const tasks = d.tasks.map((t) => {
    if (t.id !== c.taskId) return t;
    const { step: _old, ...rest } = t;
    return s ? { ...rest, step: s } : rest;
  });
  return patch({ ...d, tasks }, { now: { taskId: c.taskId, text: '', step: '' } });
}

/** "Não agora": a tarefa descansa até amanhã; a coisa escrita volta para o despejo. */
export function notNow(d: AppData, c: Current, today: string, keepId: string, at: string): AppData {
  if (!c.taskId) return keepText(d, keepId, at);
  const ids = d.destravar.later.day === today ? d.destravar.later.ids : [];
  return patch(d, { now: null, later: { day: today, ids: [...ids.filter((x) => x !== c.taskId), c.taskId] } });
}

/** "Já terminei": conclui a tarefa na Agenda (ou limpa a coisa escrita). */
export function finishNow(d: AppData, taskId: string | null, at: string): AppData {
  const tasks = taskId ? d.tasks.map((t) => (t.id === taskId && !t.done ? { ...t, done: true, doneAt: at } : t)) : d.tasks;
  const same = d.destravar.now && (d.destravar.now.taskId ?? null) === taskId;
  return same ? patch({ ...d, tasks }, { now: null }) : { ...d, tasks };
}

// ---------- Começos e recompensa ----------

/** Anota um começo (2 minutos feitos) ou, se já anotado, só aumenta os minutos. `id` vem da sessão do cronômetro. */
export function recordStart(d: AppData, s: { id: string; at: string; minutes: number; label: string; taskId: string | null }): AppData {
  const old = d.destravar.starts.find((x) => x.id === s.id);
  if (old) return s.minutes <= old.minutes ? d : patch(d, { starts: d.destravar.starts.map((x) => (x.id === s.id ? { ...x, minutes: s.minutes } : x)) });
  if (s.minutes < MIN_START) return d;
  return patch(d, { starts: [{ ...s, date: toISO(new Date(s.at)) }, ...d.destravar.starts] });
}

export const startsOn = (d: AppData, day: string) => d.destravar.starts.filter((s) => s.date === day).length;
export const startsBetween = (d: AppData, from: string, to: string) => d.destravar.starts.filter((s) => s.date >= from && s.date <= to).length;

/** Começos que valem XP: os 3 primeiros de cada dia; `more` = os que continuaram mais 10 minutos. */
export function rewardedStarts(d: AppData, today: string): { starts: number; more: number } {
  const byDay = new Map<string, Destravar['starts']>();
  for (const s of d.destravar?.starts ?? []) if (s.date <= today) byDay.set(s.date, [...(byDay.get(s.date) ?? []), s]);
  let starts = 0;
  let more = 0;
  for (const list of byDay.values()) {
    const paid = [...list].sort((a, b) => a.at.localeCompare(b.at)).slice(0, START_CAP);
    starts += paid.length;
    more += paid.filter((s) => s.minutes >= MIN_START + MIN_MORE).length;
  }
  return { starts, more };
}

/** Este começo está entre os que valem XP no dia dele? */
export function isRewarded(d: AppData, id: string): boolean {
  const s = d.destravar.starts.find((x) => x.id === id);
  if (!s) return false;
  return d.destravar.starts.filter((x) => x.date === s.date).sort((a, b) => a.at.localeCompare(b.at)).slice(0, START_CAP).some((x) => x.id === id);
}

// ---------- O que me travou ----------

export function recordBlock(d: AppData, b: { id: string; at: string; reason: string; label: string; taskId: string | null }): AppData {
  const reason = b.reason.trim();
  return reason ? patch(d, { blocks: [{ ...b, reason, date: toISO(new Date(b.at)) }, ...d.destravar.blocks] }) : d;
}

export const blocksOfMonth = (d: AppData, month: string) => d.destravar.blocks.filter((b) => b.date.startsWith(month)).sort((a, b) => b.at.localeCompare(a.at));

// ---------- Padrões das travas (parte 2): só informação, sem nota ----------

export interface Count {
  label: string;
  n: number;
}

/** Motivos do mês, do que mais travou para o que menos travou ("chato" e "Chato" contam juntos). */
export function topReasons(d: AppData, month: string): Count[] {
  const by = new Map<string, Count>();
  for (const b of blocksOfMonth(d, month)) {
    const key = b.reason.trim().toLowerCase();
    const c = by.get(key) ?? { label: b.reason.trim(), n: 0 };
    by.set(key, { ...c, n: c.n + 1 });
  }
  return [...by.values()].sort((a, b) => b.n - a.n || a.label.localeCompare(b.label, 'pt-BR'));
}

const PERIODS: [string, number][] = [['Madrugada', 0], ['Manhã', 5], ['Tarde', 12], ['Noite', 18]];

/** Em que parte do dia os começos do mês aconteceram. Madrugada só entra se houve algum. */
export function startPeriods(d: AppData, month: string): Count[] {
  const n = [0, 0, 0, 0];
  for (const s of d.destravar.starts) {
    const h = new Date(s.at).getHours();
    if (!s.date.startsWith(month) || Number.isNaN(h)) continue;
    n[PERIODS.filter(([, from]) => h >= from).length - 1]++;
  }
  return PERIODS.map(([label], i) => ({ label, n: n[i] })).filter((p) => p.n > 0 || p.label !== 'Madrugada');
}

/** O campeão, se houver um só (empate não aponta ninguém). */
export function leader(list: Count[]): Count | null {
  const max = Math.max(0, ...list.map((x) => x.n));
  const top = list.filter((x) => x.n === max);
  return max > 0 && top.length === 1 ? top[0] : null;
}

// ---------- Fazer junto (parte 2) ----------

export type Buddy = 'pet' | 'avatar' | 'boneco';

/** Quem fica ao lado do cronômetro. Sem Jornada (ou sem pet e sem avatar): o bonequinho neutro. */
export function buddyOf(d: AppData): Buddy | null {
  if (d.destravar.buddy === 'off') return null;
  if (!d.settings.journeyUnlockedAt || d.settings.hiddenModules.includes('jornada')) return 'boneco';
  const { avatar, equipped } = d.journey;
  if (avatar && (d.destravar.buddy === 'avatar' || !equipped.pet)) return 'avatar';
  return equipped.pet ? 'pet' : 'boneco';
}

/** Dá para trocar entre pet e avatar? Só com os dois. */
export const canSwapBuddy = (d: AppData): boolean => {
  const b = buddyOf(d);
  return (b === 'pet' || b === 'avatar') && !!d.journey.avatar && !!d.journey.equipped.pet;
};
export const swapBuddy = (d: AppData): AppData => (canSwapBuddy(d) ? patch(d, { buddy: buddyOf(d) === 'pet' ? 'avatar' : 'auto' }) : d);
export const toggleBuddy = (d: AppData): AppData => patch(d, { buddy: d.destravar.buddy === 'off' ? 'auto' : 'off' });

// ---------- Despejo ----------

export type DumpDest = 'tarefa' | 'nota' | 'agora';
export const DEST_LABEL: Record<DumpDest, string> = { tarefa: 'Tarefa', nota: 'Nota', agora: 'Agora' };

export function addDump(d: AppData, text: string, id: string, at: string): AppData {
  const t = text.trim().slice(0, DUMP_MAX);
  return t ? patch(d, { dump: [{ id, text: t, createdAt: at }, ...d.destravar.dump] }) : d;
}

export const removeDump = (d: AppData, id: string): AppData => patch(d, { dump: d.destravar.dump.filter((x) => x.id !== id) });

/** Destinos possíveis (módulo guardado não recebe nada). */
export function destsFor(d: AppData): DumpDest[] {
  return (['tarefa', 'nota', 'agora'] as DumpDest[]).filter((x) => (x === 'tarefa' ? !agendaOff(d) : x === 'nota' ? !d.settings.hiddenModules.includes('arquivo') : true));
}

/** Palpite do destino pelo texto (a pessoa sempre pode trocar). */
export function guessDest(text: string, dests: DumpDest[]): DumpDest {
  const t = text.trim().toLowerCase();
  const g: DumpDest = /^(ideia|lembrar que|e se )/.test(t) ? 'nota' : /^(responder|mandar|enviar)\b/.test(t) ? 'agora' : 'tarefa';
  return dests.includes(g) ? g : dests[0];
}

/** Dá um destino a uma linha do despejo: ela sai da lista e vira tarefa, nota ou a coisa de agora. */
export function sendDump(d: AppData, id: string, dest: DumpDest, newId: string, at: string): AppData {
  const x = d.destravar.dump.find((y) => y.id === id);
  if (!x) return d;
  const out = removeDump(d, id);
  if (dest === 'agora') return chooseText(out, x.text, newId, at);
  if (dest === 'nota') return { ...out, notes: [newNote(newId, 'nota', at, { title: x.text }), ...out.notes] };
  const task: Task = { id: newId, title: x.text, notes: '', due: null, priority: 'media', tag: '', done: false, createdAt: at, doneAt: null };
  return { ...out, tasks: [task, ...out.tasks] };
}

/** Desfazer o destino: a linha volta ao despejo e o que ela virou some. `prevNow` = o que estava em "agora" antes. */
export function undoSend(d: AppData, line: Destravar['dump'][number], dest: DumpDest, newId: string, prevNow: DestravarNow | null): AppData {
  const dump = [line, ...d.destravar.dump.filter((x) => x.id !== line.id && !(dest === 'agora' && x.id === newId))];
  const back = patch(d, dest === 'agora' ? { dump, now: prevNow } : { dump });
  if (dest === 'tarefa') return { ...back, tasks: back.tasks.filter((t) => t.id !== newId) };
  if (dest === 'nota') return { ...back, notes: back.notes.filter((n) => n.id !== newId) };
  return back;
}
