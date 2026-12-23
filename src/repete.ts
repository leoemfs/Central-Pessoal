/**
 * M5: compromisso que se repete (toda semana, todo mês ou todo ano).
 * A série (`eventSeries`) guarda a regra; cada dia vira um compromisso de verdade em `events`, com id fixo
 * (série + dia), então calendário, avisos, Busca, Pessoas e Google Agenda funcionam sem saber da repetição.
 */
import type { AppData, CalendarEvent, EventSeries, RepeatFreq } from './types.ts';
import { addDays, addMonths, clampDay, dayOf, fromISO, monthKey, stableId, todayISO, uid } from './utils.ts';

/** Até quantos meses à frente os dias são criados (sempre cabe pelo menos um do "todo ano"). */
export const REPEAT_AHEAD = 12;
/** Limite ao folhear o calendário para longe. */
export const REPEAT_MAX_AHEAD = 36;
/** Repetição que começou há muito tempo: só cria os dias do último ano. */
const REPEAT_BACK_DAYS = 366;

export const FREQS: { value: RepeatFreq; label: string }[] = [
  { value: 'semana', label: 'Toda semana' },
  { value: 'mes', label: 'Todo mês' },
  { value: 'ano', label: 'Todo ano' },
];

const SEMANA = ['Todo domingo', 'Toda segunda', 'Toda terça', 'Toda quarta', 'Toda quinta', 'Toda sexta', 'Todo sábado'];

/** "Toda segunda", "Todo dia 5", "Todo ano, em 20 de novembro". */
export function repeatText(freq: RepeatFreq, start: string): string {
  if (freq === 'semana') return SEMANA[fromISO(start).getDay()];
  if (freq === 'mes') return `Todo dia ${dayOf(start)}`;
  return `Todo ano, em ${fromISO(start).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}`;
}

/** O dia número `k` da repetição (0 = o primeiro). Dia 31 em mês curto cai no último dia; 29/02, em 28/02. */
export function occurrence(freq: RepeatFreq, start: string, k: number): string {
  if (freq === 'semana') return addDays(start, 7 * k);
  return clampDay(addMonths(monthKey(start), freq === 'mes' ? k : 12 * k), dayOf(start));
}

/** Todos os dias da repetição de `from` até `to` (ou até ela acabar). */
export function occurrences(s: Pick<EventSeries, 'freq' | 'start' | 'until'>, from: string, to: string): string[] {
  const end = s.until && s.until < to ? s.until : to;
  const out: string[] = [];
  for (let k = 0; ; k++) {
    const day = occurrence(s.freq, s.start, k);
    if (day > end) return out;
    if (day >= from) out.push(day);
  }
}

const horizon = (today: string, month?: string) => {
  const base = addMonths(monthKey(today), REPEAT_AHEAD);
  const max = addMonths(monthKey(today), REPEAT_MAX_AHEAD);
  const m = month && month > base ? (month > max ? max : month) : base;
  return clampDay(m, 31);
};

/** O mês mostrado passa do que já foi criado? */
export const needsMore = (d: AppData, month: string, today: string = todayISO()): boolean =>
  d.eventSeries.length > 0 && month > addMonths(monthKey(today), REPEAT_AHEAD) && materializeEvents(d, today, month) !== d;

/** Cria os dias que faltam e tira os que não valem mais (depois do fim, excluídos, ou de série excluída em outro aparelho). */
export function materializeEvents(d: AppData, today: string = todayISO(), month?: string): AppData {
  const series = new Map(d.eventSeries.map((s) => [s.id, s]));
  const kept = d.events.filter((e) => {
    if (!e.serie || !e.serieDay) return true;
    const s = series.get(e.serie);
    if (!s) return !(e.serie in d.deleted);
    return !(s.until && e.serieDay > s.until) && !s.skip.includes(e.serieDay);
  });
  const have = new Set(kept.map((e) => e.id));
  const created: CalendarEvent[] = [];
  const to = horizon(today, month);
  const from = addDays(today, -REPEAT_BACK_DAYS);
  for (const s of d.eventSeries) {
    for (const day of occurrences(s, from, to)) {
      const id = stableId(s.id, day);
      if (have.has(id) || s.skip.includes(day)) continue;
      created.push({ id, title: s.title, date: day, time: s.time, location: s.location, description: s.description, remind: s.remind, people: [...s.people], ...(s.from ? { from: s.from } : {}), serie: s.id, serieDay: day });
    }
  }
  return kept.length === d.events.length && !created.length ? d : { ...d, events: [...kept, ...created] };
}

/** O que a folha do compromisso preenche. */
export interface EventFields {
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
  remind: boolean;
  people: string[];
  /** I7: de onde veio. */
  from?: string;
}
export interface RepeatRule {
  freq: RepeatFreq;
  until: string | null;
}
/** Só este dia, ou este e os próximos. */
export type EventScope = 'one' | 'next';

/** Cria a repetição, já com os dias. `date` é o primeiro dia. */
export function addRepeat(d: AppData, f: EventFields, rule: RepeatRule, today: string = todayISO(), id: string = uid()): AppData {
  const { date, ...rest } = f;
  const s: EventSeries = { ...rest, id, freq: rule.freq, start: date, until: rule.until, skip: [] };
  return materializeEvents({ ...d, eventSeries: [...d.eventSeries, s] }, today);
}

export const seriesOf = (d: AppData, e: CalendarEvent | undefined): EventSeries | null => (e?.serie && d.eventSeries.find((s) => s.id === e.serie)) || null;

/** A mudança mexe na regra da repetição (só pode valer para este e os próximos)? */
export const ruleChanged = (s: EventSeries, rule: RepeatRule | null): boolean => !rule || rule.freq !== s.freq || rule.until !== s.until;

/** Tira da série este dia e os próximos. Sem nenhum dia antes, a série sai inteira. */
function cutFrom(d: AppData, s: EventSeries, day: string): AppData {
  const events = d.events.filter((e) => e.serie !== s.id || (e.serieDay ?? e.date) < day);
  const eventSeries = events.some((e) => e.serie === s.id) ? d.eventSeries.map((x) => (x.id === s.id ? { ...x, until: addDays(day, -1) } : x)) : d.eventSeries.filter((x) => x.id !== s.id);
  return { ...d, events, eventSeries };
}

/** Salva a mudança num dia de uma repetição. `rule` null = não repete mais. */
export function editRepeat(d: AppData, id: string, f: EventFields, rule: RepeatRule | null, scope: EventScope, today: string = todayISO()): AppData {
  const e = d.events.find((x) => x.id === id);
  const s = seriesOf(d, e);
  if (!e || !s || !e.serieDay) return d;
  if (scope === 'one') return { ...d, events: d.events.map((x) => (x.id === id ? { ...x, ...f, solo: true } : x)) };
  const day = e.serieDay;
  if (!rule) {
    const cut = cutFrom(d, s, day);
    return { ...cut, events: [...cut.events, { ...f, id: uid() }] };
  }
  // Mudou o dia ou o tipo: a série antiga para aqui e começa outra.
  if (rule.freq !== s.freq || f.date !== e.date) return addRepeat(cutFrom(d, s, day), f, rule, today);
  // Mesmo ritmo: os próximos mudam no lugar; os dias que foram mudados sozinhos continuam como estão.
  const { date: _date, ...rest } = f;
  const events = d.events.map((x) => (x.id === id ? { ...x, ...rest } : x.serie === s.id && (x.serieDay ?? x.date) > day && !x.solo ? { ...x, ...rest, people: [...f.people] } : x));
  return materializeEvents({ ...d, events, eventSeries: d.eventSeries.map((x) => (x.id === s.id ? { ...x, ...rest, until: rule.until } : x)) }, today);
}

/** Exclui só este dia (não volta) ou este e os próximos. */
export function removeRepeat(d: AppData, id: string, scope: EventScope): AppData {
  const e = d.events.find((x) => x.id === id);
  const s = seriesOf(d, e);
  if (!e || !s || !e.serieDay) return { ...d, events: d.events.filter((x) => x.id !== id) };
  if (scope === 'next') return cutFrom(d, s, e.serieDay);
  return { ...d, events: d.events.filter((x) => x.id !== id), eventSeries: d.eventSeries.map((x) => (x.id === s.id ? { ...x, skip: [...x.skip, e.serieDay!] } : x)) };
}

/** Listas curtas: de cada repetição, só o primeiro da lista (passe já em ordem). */
export function oncePerSeries(list: CalendarEvent[]): CalendarEvent[] {
  const seen = new Set<string>();
  return list.filter((e) => !e.serie || (!seen.has(e.serie) && Boolean(seen.add(e.serie))));
}

/** Busca: de cada repetição, a próxima vez (ou a última, se já acabou). */
export function searchEvents(list: CalendarEvent[], today: string = todayISO()): CalendarEvent[] {
  const best = new Map<string, CalendarEvent>();
  for (const e of list) {
    if (!e.serie) continue;
    const b = best.get(e.serie);
    if (!b || (e.date >= today ? b.date < today || e.date < b.date : b.date < today && e.date > b.date)) best.set(e.serie, e);
  }
  return list.filter((e) => !e.serie || best.get(e.serie) === e);
}

/** "6 vezes, até 5 de junho de 2027". */
export function untilText(rule: RepeatRule, start: string): string {
  if (!rule.until) return '';
  const n = occurrences({ freq: rule.freq, start, until: rule.until }, start, rule.until).length;
  return `${n} ${n === 1 ? 'vez' : 'vezes'}, até ${fromISO(rule.until).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

