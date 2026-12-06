/**
 * Rotinas (M54): o dia montado em blocos com horário, sem dependência de interface.
 * - Modelos de dia ("Dia de estudos", "Dia livre"…) com blocos ligados a práticas, hábitos, Estudos, Listas e Sono.
 * - Cada dia da semana recebe um modelo; dá para trocar o de hoje e "Pular hoje" (sem adiar nada).
 * - O modelo "Todos os dias" (base) soma os blocos dele aos de qualquer dia (é para onde vão os rituais com horário).
 */
import type { AppData, BlockMark, Habit, Rotinas, RoutineBlock, DayModel } from './types.ts';
import { fromISO } from './utils.ts';
import { isPaused, isQuantity, isScheduled } from './habits.ts';

export const BASE_ID = 'rot-todos';
export const FREE_ID = 'rot-livre';
export const STUDY_ID = 'rot-estudos';

/** Ligações de um bloco: '' livre · 'pratica:<link>' · 'habito:<id>' · 'estudos' · 'lista:<id>' · 'sono'. */
export const LINK_KINDS: { value: string; label: string }[] = [
  { value: '', label: 'Livre' },
  { value: 'pratica', label: 'Prática do Núcleo' },
  { value: 'habito', label: 'Hábito' },
  { value: 'estudos', label: 'Estudos' },
  { value: 'lista', label: 'Lista' },
  { value: 'sono', label: 'Sono' },
];

export const BLOCK_COLORS = ['#22c55e', '#38bdf8', '#a78bfa', '#f59e0b', '#f472b6', '#94a3b8'];

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
export const toMin = (t: string): number => (HHMM.test(t) ? Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) : 0);
export const fromMin = (m: number): string => {
  const v = ((Math.round(m) % 1440) + 1440) % 1440;
  return `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
};

const block = (id: string, start: string, end: string, name: string, link: string, color: string): RoutineBlock => ({ id, start, end, name, link, color });

/** A rotina do Leonardo como modelo pronto (docs/futuro/rotinas.md). */
export function studyDayModel(): DayModel {
  return {
    id: STUDY_ID,
    name: 'Dia de estudos',
    color: '#38bdf8',
    base: false,
    hideHabits: [],
    blocks: [
      block('rot-e1', '17:30', '17:45', 'Alongamento', 'pratica:alongamento', '#22c55e'),
      block('rot-e2', '17:45', '18:00', 'Meditação guiada para relaxar a mente', 'pratica:meditacao', '#a78bfa'),
      block('rot-e3', '18:00', '18:30', 'Tempo livre: comer, beber água, me organizar', '', '#94a3b8'),
      block('rot-e4', '18:30', '20:00', 'Estudos, pesquisas, sem pressão', 'estudos', '#38bdf8'),
      block('rot-e5', '20:00', '21:30', 'Descanso: comer, mexer no celular', '', '#94a3b8'),
      block('rot-e6', '21:30', '22:00', 'Tomar banho', '', '#94a3b8'),
      block('rot-e7', '22:00', '23:00', 'Preparar para dormir', 'sono', '#f59e0b'),
    ],
  };
}

const freeModel = (): DayModel => ({ id: FREE_ID, name: 'Dia livre', color: '#94a3b8', base: false, hideHabits: [], blocks: [] });

/** Rituais com horário viram blocos do modelo "Todos os dias" (nada se perde: o hábito continua o mesmo). */
export function ritualBlocks(habits: Habit[]): RoutineBlock[] {
  return habits
    .filter((h) => h.kind === 'ritual' && !h.archivedAt && HHMM.test(h.time))
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((h) => block(`rot-r-${h.id}`, h.time, fromMin(toMin(h.time) + 15), h.name, `habito:${h.id}`, h.color));
}

/** Primeira vez (ou backup antigo): Dia de estudos pronto, Dia livre e, se houver rituais com horário, "Todos os dias". */
export function defaultRotinas(habits: Habit[]): Rotinas {
  const rituals = ritualBlocks(habits);
  const models = [studyDayModel(), freeModel()];
  if (rituals.length) models.unshift({ id: BASE_ID, name: 'Todos os dias', color: '#22c55e', base: true, hideHabits: [], blocks: rituals });
  // Exemplo do documento: seg e qua = estudos. O resto fica sem modelo até você escolher.
  return { models, week: ['', STUDY_ID, '', STUDY_ID, '', '', ''], overrides: {}, skipped: [], marks: {} };
}

const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);

export function normalizeRotinas(raw: unknown, habits: Habit[]): Rotinas {
  if (!isRec(raw)) return defaultRotinas(habits);
  const models: DayModel[] = (Array.isArray(raw.models) ? raw.models : []).filter(isRec).filter((m) => typeof m.id === 'string').map((m) => ({
    id: m.id as string,
    name: str(m.name, 'Sem nome'),
    color: str(m.color, '#22c55e'),
    base: m.base === true,
    hideHabits: Array.isArray(m.hideHabits) ? m.hideHabits.filter((x): x is string => typeof x === 'string') : [],
    blocks: (Array.isArray(m.blocks) ? m.blocks : []).filter(isRec).filter((b) => typeof b.id === 'string').map((b) => ({
      id: b.id as string,
      start: HHMM.test(str(b.start)) ? (b.start as string) : '08:00',
      end: HHMM.test(str(b.end)) ? (b.end as string) : '08:30',
      name: str(b.name, 'Bloco'),
      link: str(b.link),
      color: str(b.color, '#94a3b8'),
    })),
  }));
  const ids = new Set(models.map((m) => m.id));
  const wk = Array.isArray(raw.week) ? raw.week : [];
  const week = Array.from({ length: 7 }, (_, i) => (typeof wk[i] === 'string' && ids.has(wk[i] as string) ? (wk[i] as string) : ''));
  const overrides = isRec(raw.overrides) ? Object.fromEntries(Object.entries(raw.overrides).filter((e): e is [string, string] => typeof e[1] === 'string' && (e[1] === '' || ids.has(e[1])))) : {};
  const skipped = Array.isArray(raw.skipped) ? [...new Set(raw.skipped.filter((x): x is string => typeof x === 'string'))] : [];
  const marks: Rotinas['marks'] = {};
  if (isRec(raw.marks)) {
    for (const [day, m] of Object.entries(raw.marks)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isRec(m)) continue;
      const ok = Object.entries(m).filter((e): e is [string, BlockMark] => e[1] === 'feito' || e[1] === 'pulei');
      if (ok.length) marks[day] = Object.fromEntries(ok);
    }
  }
  return { models, week, overrides, skipped, marks };
}

export const baseModel = (r: Rotinas): DayModel | undefined => r.models.find((m) => m.base);
export const dayModels = (r: Rotinas): DayModel[] => r.models.filter((m) => !m.base);

/** O modelo do dia: o trocado para hoje, senão o da semana. '' = sem modelo. */
export function modelIdFor(r: Rotinas, day: string): string {
  if (day in r.overrides) return r.overrides[day];
  return r.week[fromISO(day).getDay()] ?? '';
}

export function modelFor(r: Rotinas, day: string): DayModel | undefined {
  const id = modelIdFor(r, day);
  return r.models.find((m) => m.id === id && !m.base);
}

export const isSkipped = (r: Rotinas, day: string): boolean => r.skipped.includes(day);

/** Os blocos do dia, em ordem: os do modelo + os de "Todos os dias". Dia livre ou pulado: nenhum. */
export function blocksFor(r: Rotinas, day: string): (RoutineBlock & { from: string })[] {
  if (isSkipped(r, day)) return [];
  const m = modelFor(r, day);
  if (m?.id === FREE_ID) return [];
  const base = baseModel(r);
  const list = [...(m?.blocks ?? []).map((b) => ({ ...b, from: m!.id })), ...(base?.blocks ?? []).map((b) => ({ ...b, from: base!.id }))];
  return list.sort((a, b) => toMin(a.start) - toMin(b.start) || a.name.localeCompare(b.name));
}

/** Bloco em andamento agora (minutos desde 0h). */
export function currentBlock<T extends RoutineBlock>(blocks: T[], nowMin: number): T | undefined {
  return blocks.find((b) => {
    const s = toMin(b.start);
    let e = toMin(b.end);
    if (e <= s) e += 1440; // passa da meia-noite
    return nowMin >= s && nowMin < e;
  });
}

/**
 * Faixa "Durante o dia": hábitos programados para hoje sem horário (e os a abandonar, só "dia sem").
 * Hábitos ligados a um bloco do dia ficam no bloco, não aqui. O modelo pode esconder alguns.
 */
export function habitsDuringDay(habits: Habit[], r: Rotinas, day: string): Habit[] {
  if (isSkipped(r, day)) return [];
  const m = modelFor(r, day);
  if (m?.id === FREE_ID) return [];
  const hide = new Set(m?.hideHabits ?? []);
  const inBlocks = new Set(blocksFor(r, day).filter((b) => b.link.startsWith('habito:')).map((b) => b.link.slice(7)));
  return habits.filter((h) => !h.archivedAt && !hide.has(h.id) && !inBlocks.has(h.id) && !h.time && (h.kind === 'abandonar' ? !isPaused(h, day) : isScheduled(h, day)));
}

// ── Ações (devolvem uma função para `update`) ───────────────────────────────

type Up = (d: AppData) => AppData;
const set = (fn: (r: Rotinas) => Rotinas): Up => (d) => ({ ...d, rotinas: fn(d.rotinas) });

export const setWeekDay = (wd: number, modelId: string): Up => set((r) => ({ ...r, week: r.week.map((x, i) => (i === wd ? modelId : x)) }));

/** Trocar o modelo de hoje (vale só para este dia). Escolher o mesmo da semana desfaz a troca. */
export const setToday = (day: string, modelId: string): Up =>
  set((r) => {
    const overrides = { ...r.overrides };
    if ((r.week[fromISO(day).getDay()] ?? '') === modelId) delete overrides[day];
    else overrides[day] = modelId;
    return { ...r, overrides };
  });

/** Pular hoje: encerra a rotina do dia sem adiar nada (amanhã começa do modelo normal). */
export const skipDay = (day: string, on: boolean): Up =>
  set((r) => ({ ...r, skipped: on ? [...new Set([...r.skipped, day])] : r.skipped.filter((x) => x !== day) }));

export const saveModel = (m: DayModel): Up =>
  set((r) => ({ ...r, models: r.models.some((x) => x.id === m.id) ? r.models.map((x) => (x.id === m.id ? m : x)) : [...r.models, m] }));

/** Apagar um modelo: os dias que usavam ficam sem modelo. */
export const deleteModel = (id: string): Up =>
  set((r) => ({
    ...r,
    models: r.models.filter((m) => m.id !== id),
    week: r.week.map((x) => (x === id ? '' : x)),
    overrides: Object.fromEntries(Object.entries(r.overrides).filter((e) => e[1] !== id)),
  }));

// ── M54.2: feito ✓ e pulei ───────────────────────────────────────────────────

/** Bloco livre (sem ligação): conta como descanso, nunca como falha. */
export const isFreeBlock = (b: RoutineBlock): boolean => !b.link;

export const markOf = (r: Rotinas, day: string, blockId: string): BlockMark | undefined => r.marks[day]?.[blockId];

/** O que o botão do bloco faz: abrir uma ferramenta (endereço) ou só marcar. */
export function blockAction(b: RoutineBlock): { label: string; to: string } {
  const [kind, ...rest] = b.link.split(':');
  const val = rest.join(':');
  if (kind === 'pratica' && val) return { label: 'Começar', to: `nucleo/pratica/${encodeURIComponent(val)}` };
  if (kind === 'estudos') return { label: 'Começar', to: 'ciclos/semana' };
  if (kind === 'sono') return { label: 'Começar', to: 'saude/sono' };
  if (kind === 'lista' && val) return { label: 'Abrir lista', to: `listas/${val}` };
  return { label: 'Marcar', to: '' };
}

/** Minutos que faltam no bloco e quanto já passou (0 a 100). */
export function blockTime(b: RoutineBlock, nowMin: number): { left: number; pct: number } {
  const s = toMin(b.start);
  let e = toMin(b.end);
  if (e <= s) e += 1440;
  let n = nowMin;
  if (n < s) n += 1440;
  const total = e - s;
  const done = Math.min(total, Math.max(0, n - s));
  return { left: total - done, pct: total ? (done / total) * 100 : 0 };
}

/** "Hoje: 3 de 5 blocos" — blocos livres não entram na conta (não cobram nada). */
export function dayCount(r: Rotinas, day: string): { done: number; skipped: number; total: number } {
  const blocks = blocksFor(r, day).filter((b) => !isFreeBlock(b));
  const m = r.marks[day] ?? {};
  return { done: blocks.filter((b) => m[b.id] === 'feito').length, skipped: blocks.filter((b) => m[b.id] === 'pulei').length, total: blocks.length };
}

/** A ligação "pratica:alongamento" combina com a prática concluída? (sem sub = qualquer uma do tipo) */
const practiceMatches = (link: string, type: string, sub: string): boolean => {
  if (!link.startsWith('pratica:')) return false;
  const [t, s] = link.slice(8).split(':');
  return t === type && (!s || !sub || s === sub);
};

/**
 * Marca feito ✓ ou pulei (ou desfaz, com undefined).
 * Feito num bloco de hábito marca o hábito; desfazer desmarca. Bloco de prática marca os hábitos ligados àquela prática.
 */
export function markBlock(day: string, b: RoutineBlock, mark: BlockMark | undefined): Up {
  return (d) => {
    const dayMarks = { ...(d.rotinas.marks[day] ?? {}) };
    const before = dayMarks[b.id];
    if (mark) dayMarks[b.id] = mark;
    else delete dayMarks[b.id];
    const marks = { ...d.rotinas.marks };
    if (Object.keys(dayMarks).length) marks[day] = dayMarks;
    else delete marks[day];
    let habits = d.habits;
    if (b.link.startsWith('habito:')) {
      const id = b.link.slice(7);
      const on = mark === 'feito';
      const was = before === 'feito';
      if (on !== was) {
        habits = habits.map((h) => {
          if (h.id !== id || h.kind === 'abandonar' || isQuantity(h)) return h;
          const has = h.checks.includes(day);
          if (on && !has) return { ...h, checks: [...h.checks, day].sort() };
          if (!on && has) return { ...h, checks: h.checks.filter((x) => x !== day) };
          return h;
        });
      }
    } else if (mark === 'feito' && b.link.startsWith('pratica:')) {
      const [t, s = ''] = b.link.slice(8).split(':');
      habits = habits.map((h) =>
        h.kind !== 'abandonar' && !isQuantity(h) && !h.checks.includes(day) && !h.archivedAt && h.link && h.link.split(':')[0] === t && (!s || !h.link.split(':')[1] || h.link.split(':')[1] === s)
          ? { ...h, checks: [...h.checks, day].sort() }
          : h,
      );
    }
    return { ...d, habits, rotinas: { ...d.rotinas, marks } };
  };
}

/** Prática concluída (recordSession): os blocos de hoje ligados a ela ficam feitos. */
export function markPracticeBlocks(type: string, sub: string, day: string): Up {
  return (d) => {
    const ids = blocksFor(d.rotinas, day).filter((b) => practiceMatches(b.link, type, sub) && !d.rotinas.marks[day]?.[b.id]).map((b) => b.id);
    if (!ids.length) return d;
    const dayMarks = { ...(d.rotinas.marks[day] ?? {}) };
    for (const id of ids) dayMarks[id] = 'feito';
    return { ...d, rotinas: { ...d.rotinas, marks: { ...d.rotinas.marks, [day]: dayMarks } } };
  };
}

export const sortBlocks = (blocks: RoutineBlock[]): RoutineBlock[] => [...blocks].sort((a, b) => toMin(a.start) - toMin(b.start));

/** Dias da semana (0 = domingo) que usam o modelo. */
export const daysOf = (r: Rotinas, id: string): number[] => r.week.map((x, i) => (x === id ? i : -1)).filter((i) => i >= 0);
