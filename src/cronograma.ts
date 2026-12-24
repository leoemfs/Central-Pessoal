/**
 * M48: cronograma de estudos (Estudos › Ciclos › Semana).
 * - Horários de estudo por dia, com o tópico de um ciclo ou "estudo livre".
 * - A rotina (dias, horário, duração) monta a semana sozinha com os próximos tópicos dos ciclos em andamento.
 * - Marcar estudado conclui o tópico no ciclo; desmarcar volta como estava.
 * - E79: o Foco e o tópico concluído em outro lugar marcam o horário sozinhos (`syncSlots`, chamado em `umaVez.ts`).
 * - Horários com "Mostrar na Agenda" viram compromissos "de Estudos" (como Carreira faz), mantidos aqui.
 */
import type { AppData, CalendarEvent, StudyCycle, StudyData, StudyRoutine, StudySchedule, StudySlot, StudyStatus } from './types.ts';
import { setTopicStatus, type Library } from './estudos.ts';
import { MIN_STUDY, studyFocus, studyKey } from './foco.ts';
import { addDays, fromISO, mondayOf, weekLabel } from './utils.ts';

export const WEEKDAYS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
export const WEEK_SHORT = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
export const DURATIONS = [15, 30, 45, 60, 90, 120];

export const emptySchedule = (): StudySchedule => ({ routine: null, slots: [], filled: [] });
export const defaultRoutine = (): StudyRoutine => ({ days: [0, 2, 4], time: '19:30', minutes: 45, goalHours: 3, agenda: true });

export { mondayOf, weekLabel };
/** 0 = segunda … 6 = domingo. */
export const weekdayOf = (day: string) => (fromISO(day).getDay() + 6) % 7;
export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

export const formatMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}` : `${m} min`);

// ---------- Fila de tópicos ----------

export interface QueueItem {
  topicId: string;
  cycleId: string;
}

/** Ciclos em andamento, do mais antigo para o mais novo. */
const activeCycles = (s: StudyData) => s.cycles.filter((c) => !c.finishedAt && !c.pausedAt).sort((a, b) => a.startedAt.localeCompare(b.startedAt) || a.createdAt.localeCompare(b.createdAt));

/** Próximos tópicos a estudar (não concluídos e ainda sem horário marcado de hoje em diante), na ordem dos ciclos. */
export function studyQueue(s: StudyData, today: string): QueueItem[] {
  const booked = new Set(s.schedule.slots.filter((x) => !x.done && x.date >= today && x.topicId).map((x) => x.topicId));
  return activeCycles(s).flatMap((c) => c.topics.filter((t) => t.status !== 'feito' && !booked.has(t.id)).map((t) => ({ topicId: t.id, cycleId: c.id })));
}

let seq = 0;
const newId = (date: string) => `sl-${date}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export function newSlot(p: { date: string; time: string; minutes: number; topicId?: string | null; cycleId?: string | null; title?: string; agenda?: boolean; fromRoutine?: boolean }): StudySlot {
  return {
    id: newId(p.date),
    date: p.date,
    time: p.time,
    minutes: p.minutes,
    topicId: p.topicId ?? null,
    cycleId: p.cycleId ?? null,
    title: (p.title ?? '').trim(),
    done: false,
    prevStatus: null,
    byFocus: null,
    agenda: p.agenda ?? true,
    fromRoutine: p.fromRoutine ?? false,
  };
}

/**
 * A rotina monta a semana: nos dias da rotina (de hoje em diante) que ainda não têm horário da rotina,
 * entra o próximo tópico da fila. Cada semana é montada uma vez só (o que a pessoa pular não volta).
 */
export function fillWeek(s: StudyData, monday: string, today: string, force = false): StudyData {
  const r = s.schedule.routine;
  if (!r || !r.days.length || (!force && s.schedule.filled.includes(monday))) return s;
  const queue = studyQueue(s, today);
  const add: StudySlot[] = [];
  for (const wd of [...r.days].sort((a, b) => a - b)) {
    const date = addDays(monday, wd);
    if (date < today || s.schedule.slots.some((x) => x.date === date && x.fromRoutine)) continue;
    const q = queue.shift();
    add.push(newSlot({ date, time: r.time, minutes: r.minutes, topicId: q?.topicId ?? null, cycleId: q?.cycleId ?? null, title: q ? '' : 'Estudo livre', agenda: r.agenda, fromRoutine: true }));
  }
  const filled = s.schedule.filled.includes(monday) ? s.schedule.filled : [...s.schedule.filled, monday].sort().slice(-20);
  return { ...s, schedule: { ...s.schedule, slots: [...s.schedule.slots, ...add], filled } };
}

/** Salvar a rotina: os horários da rotina ainda não feitos, de hoje em diante, são refeitos com a rotina nova. */
export function saveRoutine(s: StudyData, routine: StudyRoutine, today: string): StudyData {
  const keep = s.schedule.slots.filter((x) => !(x.fromRoutine && !x.done && x.date >= today));
  let next: StudyData = { ...s, schedule: { routine, slots: keep, filled: [] } };
  const mon = mondayOf(today);
  next = fillWeek(next, mon, today, true);
  return fillWeek(next, addDays(mon, 7), today, true);
}

// ---------- Mudar horários ----------

const mapSlots = (s: StudyData, fn: (x: StudySlot) => StudySlot | null): StudyData => ({
  ...s,
  schedule: { ...s.schedule, slots: s.schedule.slots.map(fn).filter((x): x is StudySlot => !!x) },
});

const statusIn = (c: StudyCycle | undefined, topicId: string): StudyStatus | null => c?.topics.find((t) => t.id === topicId)?.status ?? null;

/** Marcar estudado conclui o tópico no ciclo; desmarcar devolve a situação de antes. */
export function setSlotDone(s: StudyData, id: string, done: boolean, today: string): StudyData {
  const slot = s.schedule.slots.find((x) => x.id === id);
  if (!slot || slot.done === done) return s;
  let cycles = s.cycles;
  let prevStatus: StudyStatus | null = slot.prevStatus;
  if (slot.topicId && slot.cycleId) {
    const c = s.cycles.find((x) => x.id === slot.cycleId);
    const cur = statusIn(c, slot.topicId);
    if (c && cur) {
      if (done) {
        prevStatus = cur;
        cycles = s.cycles.map((x) => (x.id === c.id ? setTopicStatus(x, slot.topicId!, 'feito', today) : x));
      } else {
        cycles = s.cycles.map((x) => (x.id === c.id ? setTopicStatus(x, slot.topicId!, slot.prevStatus ?? 'andando', today) : x));
        prevStatus = null;
      }
    }
  }
  return { ...mapSlots(s, (x) => (x.id === id ? { ...x, done, prevStatus, byFocus: null } : x)), cycles };
}

// ---------- E79: marcar uma vez só ----------

const topicStatuses = (cycles: StudyCycle[]) => new Map(cycles.flatMap((c) => c.topics.map((t): [string, StudyStatus] => [`${c.id}|${t.id}`, t.status])));

/** Leva para a Semana os tópicos que mudaram: concluído fecha os horários dele; desfeito reabre os que ele fechou. */
function followTopics(prev: StudyCycle[], next: StudyCycle[], slots: StudySlot[]): StudySlot[] {
  const before = topicStatuses(prev);
  let out = slots;
  for (const [key, status] of topicStatuses(next)) {
    const was = before.get(key);
    if (!was || was === status || (was !== 'feito' && status !== 'feito')) continue;
    const mine = (x: StudySlot) => `${x.cycleId}|${x.topicId}` === key && (status === 'feito' ? !x.done : x.done && x.prevStatus !== null);
    if (!out.some(mine)) continue;
    out = out.map((x) => (!mine(x) ? x : status === 'feito' ? { ...x, done: true, prevStatus: was } : { ...x, done: false, prevStatus: null }));
  }
  return out;
}

/**
 * Leva o Foco para a Semana. Com 10 minutos ou mais do assunto no dia, o horário dele fica feito (o do dia; sem ele,
 * o último que ficou para trás), sem concluir o tópico, que volta para a fila. Sessão apagada do histórico: reabre.
 */
function followFocus(prev: StudyData, next: StudyData, slots: StudySlot[]): StudySlot[] {
  const a = studyFocus(prev.focus);
  const b = studyFocus(next.focus);
  let out = slots;
  for (const day of new Set([...a.keys(), ...b.keys()])) {
    for (const key of new Set([...(a.get(day)?.keys() ?? []), ...(b.get(day)?.keys() ?? [])])) {
      const was = (a.get(day)?.get(key) ?? 0) >= MIN_STUDY;
      const now = (b.get(day)?.get(key) ?? 0) >= MIN_STUDY;
      if (was === now) continue;
      const mine = out.filter((x) => studyKey(x.topicId, x.title) === key);
      if (now) {
        const open = mine.filter((x) => !x.done && x.date <= day).sort((x, y) => x.date.localeCompare(y.date) || x.time.localeCompare(y.time));
        const pick = open.find((x) => x.date === day) ?? open[open.length - 1];
        if (pick) out = out.map((x) => (x.id === pick.id ? { ...x, done: true, byFocus: day } : x));
      } else {
        const back = new Set(mine.filter((x) => x.byFocus === day).map((x) => x.id));
        const status = topicStatuses(next.cycles);
        // O tópico foi concluído depois: o horário continua feito, agora por causa dele.
        if (back.size) out = out.map((x) => (!back.has(x.id) ? x : status.get(`${x.cycleId}|${x.topicId}`) === 'feito' ? { ...x, byFocus: null, prevStatus: 'andando' } : { ...x, done: false, byFocus: null }));
      }
    }
  }
  return out;
}

/** O que foi estudado (Foco ou tópico concluído, no widget, no ciclo ou no notebook) marca os horários da Semana. Sem mudança, devolve o próprio `next`. */
export function syncSlots(prev: StudyData, next: StudyData): StudyData {
  let slots = next.schedule.slots;
  if (!slots.length) return next;
  if (prev.cycles !== next.cycles) slots = followTopics(prev.cycles, next.cycles, slots);
  if (prev.focus !== next.focus) slots = followFocus(prev, next, slots);
  return slots === next.schedule.slots ? next : { ...next, schedule: { ...next.schedule, slots } };
}

export function updateSlot(s: StudyData, id: string, patch: Partial<Pick<StudySlot, 'date' | 'time' | 'minutes' | 'agenda' | 'title'>>): StudyData {
  return mapSlots(s, (x) => (x.id === id ? { ...x, ...patch } : x));
}

/** Pular: o horário sai e o tópico volta para a fila (entra no próximo horário que a rotina montar). */
export const removeSlot = (s: StudyData, id: string): StudyData => mapSlots(s, (x) => (x.id === id ? null : x));

/** Horários de dias passados que não foram feitos. */
export const lateSlots = (s: StudyData, today: string) => s.schedule.slots.filter((x) => !x.done && x.date < today).sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));

/** "Passar para hoje": os atrasados vão para hoje, mantendo o horário. */
export function lateToToday(s: StudyData, today: string): StudyData {
  const ids = new Set(lateSlots(s, today).map((x) => x.id));
  return mapSlots(s, (x) => (ids.has(x.id) ? { ...x, date: today } : x));
}

// ---------- Resumo da semana ----------

export type DayState = 'vazio' | 'feito' | 'planejado' | 'atrasado';
export interface WeekSummary {
  monday: string;
  days: { date: string; slots: StudySlot[]; minutes: number; state: DayState }[];
  plannedMinutes: number;
  /** Tempo estudado: o do Foco; em horário marcado à mão, a duração dele (o mesmo assunto no dia não soma duas vezes). */
  doneMinutes: number;
  /** Horários ainda abertos. */
  openMinutes: number;
  goalMinutes: number;
  count: number;
  doneCount: number;
}

export function weekSummary(s: StudyData, monday: string, today: string): WeekSummary {
  const days = weekDays(monday).map((date) => {
    const slots = s.schedule.slots.filter((x) => x.date === date).sort((a, b) => a.time.localeCompare(b.time));
    const state: DayState = !slots.length ? 'vazio' : slots.every((x) => x.done) ? 'feito' : date < today ? 'atrasado' : 'planejado';
    return { date, slots, minutes: slots.reduce((n, x) => n + x.minutes, 0), state };
  });
  const all = days.flatMap((d) => d.slots);
  const focus = studyFocus(s.focus);
  const studied = days.map((d) => {
    const per = new Map(focus.get(d.date));
    const byHand = new Map<string, number>();
    for (const x of d.slots) if (x.done && !x.byFocus) byHand.set(studyKey(x.topicId, x.title), (byHand.get(studyKey(x.topicId, x.title)) ?? 0) + x.minutes);
    for (const [k, m] of byHand) per.set(k, Math.max(m, per.get(k) ?? 0));
    return [...per.values()].reduce((n, m) => n + m, 0);
  });
  return {
    monday,
    days,
    plannedMinutes: all.reduce((n, x) => n + x.minutes, 0),
    doneMinutes: studied.reduce((n, m) => n + m, 0),
    openMinutes: all.filter((x) => !x.done).reduce((n, x) => n + x.minutes, 0),
    goalMinutes: Math.round((s.schedule.routine?.goalHours ?? 0) * 60),
    count: all.length,
    doneCount: all.filter((x) => x.done).length,
  };
}

/** Semanas seguidas (até a passada) com pelo menos um estudo feito. */
export function studyStreak(s: StudyData, today: string): number {
  const doneWeeks = new Set(s.schedule.slots.filter((x) => x.done).map((x) => mondayOf(x.date)));
  let n = 0;
  let w = mondayOf(today);
  if (!doneWeeks.has(w)) w = addDays(w, -7);
  while (doneWeeks.has(w)) {
    n++;
    w = addDays(w, -7);
  }
  return n;
}

/** Nome do horário: o tópico (ou o título do estudo livre) e o ciclo. */
export function slotTitle(s: StudyData, lib: Library, x: StudySlot): { title: string; sub: string } {
  const topic = x.topicId ? lib.topic(x.topicId) : undefined;
  const cycle = x.cycleId ? s.cycles.find((c) => c.id === x.cycleId) : undefined;
  return { title: topic?.name ?? (x.title || 'Estudo livre'), sub: cycle?.name ?? (x.topicId ? 'Ciclo removido' : 'Livre') };
}

// ---------- Agenda ----------

export const STUDY_ORIGIN = 'ciclos/semana/';

/** Compromissos que os horários de estudo pedem na Agenda. */
export function studyEvents(s: StudyData, lib: Library): CalendarEvent[] {
  return s.schedule.slots
    .filter((x) => x.agenda)
    .map((x) => {
      const t = slotTitle(s, lib, x);
      return { id: `st-${x.id}`, title: `Estudar: ${t.title}`, date: x.date, time: x.time, location: '', description: `${t.sub} · ${formatMinutes(x.minutes)}${x.done ? ' · estudado' : ''}`, origin: `${STUDY_ORIGIN}${mondayOf(x.date)}` };
    });
}

/** Deixa a Agenda igual ao cronograma (cria, atualiza e tira). O local escrito na Agenda é mantido. Sem mudança, devolve o mesmo objeto. */
export function syncStudyEvents(d: AppData, lib: Library): AppData {
  const want = studyEvents(d.study, lib);
  const byId = new Map(want.map((e) => [e.id, e]));
  let changed = false;
  const kept = d.events.flatMap((e) => {
    const w = byId.get(e.id);
    if (!w) {
      if (e.origin?.startsWith(STUDY_ORIGIN)) {
        changed = true;
        return [];
      }
      return [e];
    }
    byId.delete(e.id);
    const next = { ...w, location: e.location, ...(e.remind === undefined ? {} : { remind: e.remind }) };
    if (e.title === next.title && e.date === next.date && e.time === next.time && e.origin === next.origin && e.description === next.description) return [e];
    changed = true;
    return [next];
  });
  if (byId.size) changed = true;
  return changed ? { ...d, events: [...kept, ...byId.values()] } : d;
}

// ---------- Dados antigos e backups ----------

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^\d{2}:\d{2}$/;
const STATUSES: StudyStatus[] = ['afazer', 'andando', 'feito'];

export function normalizeSchedule(raw: unknown): StudySchedule {
  const r = isRec(raw) ? raw : {};
  const rt = isRec(r.routine) ? r.routine : null;
  const routine: StudyRoutine | null = rt
    ? {
        days: [...new Set((Array.isArray(rt.days) ? rt.days : []).filter((n): n is number => Number.isInteger(n) && n >= 0 && n <= 6))].sort(),
        time: typeof rt.time === 'string' && TIME.test(rt.time) ? rt.time : '19:30',
        minutes: typeof rt.minutes === 'number' && rt.minutes > 0 ? Math.round(rt.minutes) : 45,
        goalHours: typeof rt.goalHours === 'number' && rt.goalHours >= 0 ? rt.goalHours : 3,
        agenda: rt.agenda !== false,
      }
    : null;
  const slots = (Array.isArray(r.slots) ? r.slots : [])
    .filter((x): x is Rec => isRec(x) && typeof x.id === 'string' && typeof x.date === 'string' && DATE.test(x.date))
    .map((x) => ({
      id: x.id as string,
      date: x.date as string,
      time: typeof x.time === 'string' && TIME.test(x.time) ? x.time : '19:30',
      minutes: typeof x.minutes === 'number' && x.minutes > 0 ? Math.round(x.minutes) : 45,
      topicId: typeof x.topicId === 'string' ? x.topicId : null,
      cycleId: typeof x.cycleId === 'string' ? x.cycleId : null,
      title: typeof x.title === 'string' ? x.title : '',
      done: x.done === true,
      prevStatus: STATUSES.includes(x.prevStatus as StudyStatus) ? (x.prevStatus as StudyStatus) : null,
      byFocus: typeof x.byFocus === 'string' && DATE.test(x.byFocus) ? x.byFocus : null,
      agenda: x.agenda !== false,
      fromRoutine: x.fromRoutine === true,
    }));
  const filled = (Array.isArray(r.filled) ? r.filled : []).filter((x): x is string => typeof x === 'string' && DATE.test(x));
  return { routine, slots, filled };
}
