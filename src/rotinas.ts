/**
 * Rotinas (M54): o dia montado em blocos com horário, sem dependência de interface.
 * - Modelos de dia ("Dia de estudos", "Dia livre"…) com blocos ligados a práticas, hábitos, Estudos, Listas e Sono.
 * - Cada dia da semana recebe um modelo; dá para trocar o de hoje e "Pular hoje" (sem adiar nada).
 * - O modelo "Todos os dias" (base) soma os blocos dele aos de qualquer dia (é para onde vão os rituais com horário).
 */
import type { AppData, BlockMark, BlockPiece, Habit, NightOption, Rotinas, RoutineBlock, RoutineLight, DayModel } from './types.ts';
import { doseGroups, doseNames, dosesOn, type Dose } from './remedios.ts';
import { addDays, fromISO, todayISO } from './utils.ts';
import { amountOn, isAuto, isPaused, isQuantity, isScheduled, setAmount } from './habits.ts';

export const BASE_ID = 'rot-todos';
/** N21B.1: começo da origem das tarefas criadas pelos blocos ('rotinas/<dia>/<bloco>/<n>'). */
export const TASK_ORIGIN = 'rotinas/';
export const FREE_ID = 'rot-livre';
export const STUDY_ID = 'rot-estudos';

/** Ligações de um bloco: '' livre · 'pratica:<link>' · 'habito:<id>' · 'estudos' · 'lista:<id>' · 'sono'. */
export const LINK_KINDS: { value: string; label: string }[] = [
  { value: '', label: 'Livre' },
  { value: 'pratica', label: 'Prática de Corpo e mente' },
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
    ],
    nights: studyNights(),
    nightAt: NIGHT_AT,
  };
}

export const NIGHT_AT = '21:30';

/** M54.3: as duas noites do documento (noite longa e noite curta). */
export function studyNights(): NightOption[] {
  return [
    {
      id: 'rot-noite-longa',
      name: 'Noite longa',
      blocks: [
        block('rot-nl1', '22:00', '23:00', 'Série, filme ou celular', '', '#f472b6'),
        block('rot-nl2', '23:00', '23:30', 'Preparar para dormir', 'sono', '#f59e0b'),
        block('rot-nl3', '23:30', '00:00', 'Sem celular', '', '#94a3b8'),
      ],
    },
    {
      id: 'rot-noite-curta',
      name: 'Noite curta',
      blocks: [
        block('rot-nc1', '22:00', '22:30', 'Preparar para dormir', 'sono', '#f59e0b'),
        block('rot-nc2', '22:30', '23:00', 'Sem celular', '', '#94a3b8'),
      ],
    },
  ];
}

const freeModel = (): DayModel => ({ id: FREE_ID, name: 'Dia livre', color: '#94a3b8', base: false, hideHabits: [], blocks: [], nights: [], nightAt: NIGHT_AT });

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
  if (rituals.length) models.unshift({ id: BASE_ID, name: 'Todos os dias', color: '#22c55e', base: true, hideHabits: [], blocks: rituals, nights: [], nightAt: NIGHT_AT });
  // Exemplo do documento: seg e qua = estudos. O resto fica sem modelo até você escolher.
  return { models, week: ['', STUDY_ID, '', STUDY_ID, '', '', ''], overrides: {}, skipped: [], marks: {}, nights: {}, moves: {}, light: { since: todayISO(), anchors: [], off: false }, tips: [], made: {}, auto: {}, filled: {} };
}

const isRec = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, d = ''): string => (typeof v === 'string' ? v : d);

export function normalizeRotinas(raw: unknown, habits: Habit[]): Rotinas {
  if (!isRec(raw)) return defaultRotinas(habits);
  const blocksOf = (v: unknown): RoutineBlock[] =>
    (Array.isArray(v) ? v : []).filter(isRec).filter((b) => typeof b.id === 'string').map((b) => ({
      id: b.id as string,
      start: HHMM.test(str(b.start)) ? (b.start as string) : '08:00',
      end: HHMM.test(str(b.end)) ? (b.end as string) : '08:30',
      name: str(b.name, 'Bloco'),
      link: str(b.link),
      color: str(b.color, '#94a3b8'),
      ...(b.flex === 'janela' || b.flex === 'quando' ? { flex: b.flex } : {}),
      ...(b.remind === true ? { remind: true } : {}),
      ...(b.gen === 'tarefa' || b.gen === 'compromisso' ? { gen: b.gen } : {}),
      ...(b.gen === 'tarefa' && Array.isArray(b.subs) ? { subs: b.subs.filter((x): x is string => typeof x === 'string' && !!x.trim()).map((x) => x.trim()) } : {}),
    }));
  const models: DayModel[] = (Array.isArray(raw.models) ? raw.models : []).filter(isRec).filter((m) => typeof m.id === 'string').map((m) => {
    let blocks = blocksOf(m.blocks);
    let nights: NightOption[] = (Array.isArray(m.nights) ? m.nights : []).filter(isRec).filter((n) => typeof n.id === 'string').map((n) => ({ id: n.id as string, name: str(n.name, 'Noite'), blocks: blocksOf(n.blocks) }));
    // M54.3: o "Dia de estudos" pronto (de antes das noites) troca o bloco "Preparar para dormir" das 22:00 pelas duas noites.
    if (m.id === STUDY_ID && !Array.isArray(m.nights)) {
      blocks = blocks.filter((b) => b.id !== 'rot-e7');
      nights = studyNights();
    }
    return {
      id: m.id as string,
      name: str(m.name, 'Sem nome'),
      color: str(m.color, '#22c55e'),
      base: m.base === true,
      hideHabits: Array.isArray(m.hideHabits) ? m.hideHabits.filter((x): x is string => typeof x === 'string') : [],
      blocks,
      nights,
      nightAt: HHMM.test(str(m.nightAt)) ? (m.nightAt as string) : NIGHT_AT,
      ...(typeof m.evento === 'string' && m.evento ? { evento: m.evento } : {}),
      ...(m.off === true ? { off: true } : {}),
    };
  });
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
  const nights = isRec(raw.nights) ? Object.fromEntries(Object.entries(raw.nights).filter((e): e is [string, string] => /^\d{4}-\d{2}-\d{2}$/.test(e[0]) && typeof e[1] === 'string')) : {};
  const moves: Rotinas['moves'] = {};
  if (isRec(raw.moves)) {
    for (const [day, m] of Object.entries(raw.moves)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isRec(m)) continue;
      const ok: Record<string, BlockPiece[]> = {};
      for (const [id, ps] of Object.entries(m)) {
        const pieces = (Array.isArray(ps) ? ps : []).filter(isRec).filter((x) => HHMM.test(str(x.start)) && HHMM.test(str(x.end))).map((x) => ({ start: x.start as string, end: x.end as string }));
        if (pieces.length) ok[id] = pieces;
      }
      if (Object.keys(ok).length) moves[day] = ok;
    }
  }
  const lt = isRec(raw.light) ? raw.light : {};
  const light: RoutineLight = {
    since: /^\d{4}-\d{2}-\d{2}$/.test(str(lt.since)) ? (lt.since as string) : todayISO(),
    anchors: Array.isArray(lt.anchors) ? [...new Set(lt.anchors.filter((x): x is string => typeof x === 'string').map(anchorKey).filter(Boolean))] : [],
    off: lt.off === true,
  };
  const tips = Array.isArray(raw.tips) ? [...new Set(raw.tips.filter((x): x is string => typeof x === 'string'))] : [];
  const made: Rotinas['made'] = {};
  if (isRec(raw.made)) {
    for (const [day, ks] of Object.entries(raw.made)) if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(ks)) made[day] = ks.filter((x): x is string => typeof x === 'string');
  }
  const auto: Rotinas['auto'] = {};
  if (isRec(raw.auto)) {
    for (const [day, ks] of Object.entries(raw.auto)) {
      const ok = Array.isArray(ks) ? ks.filter((x): x is string => typeof x === 'string') : [];
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && ok.length) auto[day] = ok;
    }
  }
  const filled: Rotinas['filled'] = {};
  if (isRec(raw.filled)) {
    for (const [day, m] of Object.entries(raw.filled)) {
      const ok = isRec(m) ? Object.entries(m).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] > 0) : [];
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && ok.length) filled[day] = Object.fromEntries(ok);
    }
  }
  return { models, week, overrides, skipped, marks, nights, moves, light, tips, made, auto, filled };
}

export const baseModel = (r: Rotinas): DayModel | undefined => r.models.find((m) => m.base);
/** Modelos que podem ser o modelo de um dia (sem o "Todos os dias" e sem os dos eventos). */
export const dayModels = (r: Rotinas): DayModel[] => r.models.filter((m) => !m.base && !m.evento);

/** O modelo do dia: o trocado para hoje, senão o da semana. '' = sem modelo. */
export function modelIdFor(r: Rotinas, day: string): string {
  if (day in r.overrides) return r.overrides[day];
  return r.week[fromISO(day).getDay()] ?? '';
}

export function modelFor(r: Rotinas, day: string): DayModel | undefined {
  const id = modelIdFor(r, day);
  return r.models.find((m) => m.id === id && !m.base && !m.evento);
}

export const isSkipped = (r: Rotinas, day: string): boolean => r.skipped.includes(day);

/** Bloco do dia: de qual modelo veio e, se foi ajustado só hoje (M54.5), o horário original. */
export type DayBlock = RoutineBlock & { from: string; moved?: BlockPiece };

/**
 * Os blocos do dia, em ordem: os do modelo + os de "Todos os dias". Dia livre ou pulado: nenhum.
 * M54.5: blocos ajustados no dia viram os pedaços guardados (o 2º pedaço tem id "<id>~2").
 */
export function blocksFor(r: Rotinas, day: string): DayBlock[] {
  if (isSkipped(r, day)) return [];
  const m = modelFor(r, day);
  if (m?.id === FREE_ID) return [];
  const base = baseModel(r);
  const night = m && !m.off ? nightFor(r, day, m) : undefined;
  // N21B.2: modelo de evento pausado (off) não põe blocos no dia.
  const list = m && !m.off ? [...m.blocks, ...(night?.blocks ?? [])].map((b) => ({ ...b, from: m.id })) : [];
  list.push(...(base?.blocks ?? []).map((b) => ({ ...b, from: base!.id })));
  for (const em of r.models) if (em.evento && !em.off) list.push(...em.blocks.map((b) => ({ ...b, from: em.id })));
  const mv = r.moves?.[day];
  const out: DayBlock[] = mv
    ? list.flatMap((b) => (mv[b.id] ? mv[b.id].map((p, i) => ({ ...b, id: i ? `${b.id}~${i + 1}` : b.id, start: p.start, end: p.end, moved: { start: b.start, end: b.end } })) : [b]))
    : list;
  return out.sort((a, b) => toMin(a.start) - toMin(b.start) || a.name.localeCompare(b.name));
}

/** Bloco em andamento agora (minutos desde 0h). */
export function currentBlock<T extends RoutineBlock>(blocks: T[], nowMin: number): T | undefined {
  const inside = (b: T) => {
    const s = toMin(b.start);
    let e = toMin(b.end);
    if (e <= s) e += 1440; // passa da meia-noite
    return nowMin >= s && nowMin < e;
  };
  // Hora marcada primeiro; bloco "entre X e Y" só quando não há outro; "quando der" nunca é o de agora.
  return blocks.find((b) => !b.flex && inside(b)) ?? blocks.find((b) => b.flex === 'janela' && inside(b));
}

// ── Ajustes do M54: blocos flexíveis ────────────────────────────────────────

/** Bloco "quando der": sem horário (fica fora da linha do dia, numa faixa própria). */
export const isAnytime = (b: RoutineBlock): boolean => b.flex === 'quando';
/** Blocos com lugar na linha do dia (hora marcada ou "entre X e Y"). */
export const timedBlocks = <T extends RoutineBlock>(blocks: T[]): T[] => blocks.filter((b) => !isAnytime(b));
/** "entre 18:00 e 20:00", "quando der" ou "18:00 a 20:00". */
export const blockWhen = (b: RoutineBlock): string => (b.flex === 'quando' ? 'quando der' : b.flex === 'janela' ? `entre ${b.start} e ${b.end}` : `${b.start} a ${b.end}`);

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
  return habits.filter((h) => !h.archivedAt && !hide.has(h.id) && !inBlocks.has(h.id) && !h.time && (h.kind === 'abandonar' ? !isPaused(h, day) : isScheduled(h, day) && !isAuto(h, day)));
}

/** Hábitos ativos hoje (nem arquivados nem pausados), para escolher na rotina. `untimed` = só os sem horário ("Durante o dia"). */
export function activeHabits(habits: Habit[], day: string, untimed = false): Habit[] {
  return habits.filter((h) => !h.archivedAt && !isPaused(h, day) && (!untimed || !h.time));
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

/** M54.5: os pedaços de um bloco dividido ("<id>~2") dividem a marca do bloco. */
export const markKey = (id: string): string => id.replace(/~\d+$/, '');
/** É o 2º (ou outro) pedaço de um bloco dividido? Pedaços não contam de novo. */
export const isExtraPiece = (id: string): boolean => /~\d+$/.test(id);

export const markOf = (r: Rotinas, day: string, blockId: string): BlockMark | undefined => r.marks[day]?.[markKey(blockId)];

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
  const m = r.marks[day] ?? {};
  // Começo leve: bloco opcional só entra na conta quando é feito (nunca cobra).
  const blocks = blocksFor(r, day).filter((b) => !isFreeBlock(b) && !isExtraPiece(b.id) && !(isOptional(r, day, b) && m[b.id] !== 'feito'));
  return { done: blocks.filter((b) => m[b.id] === 'feito').length, skipped: blocks.filter((b) => m[b.id] === 'pulei').length, total: blocks.length };
}

/** A ligação "pratica:alongamento" combina com a prática concluída? (sem sub = qualquer uma do tipo) */
const practiceMatches = (link: string, type: string, sub: string): boolean => {
  if (!link.startsWith('pratica:')) return false;
  const [t, s] = link.slice(8).split(':');
  return t === type && (!s || !sub || s === sub);
};

/** Blocos do dia que passam no filtro (um bloco dividido conta uma vez). */
const dayBlocks = (r: Rotinas, day: string, ok: (b: DayBlock) => boolean): DayBlock[] => blocksFor(r, day).filter((b) => !isExtraPiece(b.id) && ok(b));
/** Blocos do dia ligados a uma prática. */
export const practiceBlocks = (r: Rotinas, type: string, sub: string, day: string): DayBlock[] => dayBlocks(r, day, (b) => practiceMatches(b.link, type, sub));
/** Blocos do dia ligados a um hábito. */
export const habitBlocks = (r: Rotinas, id: string, day: string): DayBlock[] => dayBlocks(r, day, (b) => b.link === `habito:${id}`);

/** Guarda (ou tira, com vazio) o valor de um dia, sem deixar dia vazio para trás. */
function withDay<T extends object>(map: Record<string, T>, day: string, value: T): Record<string, T> {
  const out = { ...map };
  if (Object.keys(value).length) out[day] = value;
  else delete out[day];
  return out;
}

/**
 * Só a marca dos blocos (e as tarefas que eles criaram na Agenda, N21B.1), sem mexer em hábitos.
 * `auto` (E79): ficou feito por outro registro, então não dá XP de novo.
 */
export function setMarks(day: string, blocks: Pick<RoutineBlock, 'id' | 'gen'>[], mark: BlockMark | undefined, auto = false): Up {
  return (d) => {
    const r = d.rotinas;
    const dayMarks = { ...(r.marks[day] ?? {}) };
    const autos = new Set(r.auto[day] ?? []);
    let tasks = d.tasks;
    for (const b of blocks) {
      const key = markKey(b.id);
      const before = dayMarks[key];
      if (mark) dayMarks[key] = mark;
      else delete dayMarks[key];
      if (mark === 'feito' && auto) autos.add(key);
      else autos.delete(key);
      const pre = `${TASK_ORIGIN}${day}/${key}/`;
      if (b.gen === 'tarefa' && (mark === 'feito' || before === 'feito') && tasks.some((t) => t.origin?.startsWith(pre))) {
        const on = mark === 'feito';
        const at = new Date().toISOString();
        tasks = tasks.map((t) => (t.origin?.startsWith(pre) && t.done !== on ? { ...t, done: on, doneAt: on ? at : null } : t));
      }
    }
    return { ...d, tasks, rotinas: { ...r, marks: withDay(r.marks, day, dayMarks), auto: withDay(r.auto, day, [...autos]) } };
  };
}

/**
 * O hábito do bloco acompanha o Feito e o Desfazer.
 * - Hábito com quantidade (água): Feito completa a meta (dividida, se o dia tem mais de um bloco dele); Desfazer tira só o que o Feito somou.
 * - Dois blocos do mesmo hábito: ele só desmarca quando nenhum deles está feito.
 */
function followHabit(day: string, b: RoutineBlock, on: boolean): Up {
  return (d) => {
    const h = d.habits.find((x) => x.id === b.link.slice(7));
    if (!h || h.kind === 'abandonar') return d;
    const mine = habitBlocks(d.rotinas, h.id, day);
    const doneNow = mine.filter((x) => markOf(d.rotinas, day, x.id) === 'feito').length;
    if (isQuantity(h)) {
      const key = markKey(b.id);
      const dayFilled = { ...(d.rotinas.filled[day] ?? {}) };
      let delta = 0;
      if (on) {
        const target = Math.round((h.goal! * Math.min(doneNow, mine.length)) / Math.max(1, mine.length) * 100) / 100;
        delta = isAuto(h, day) ? 0 : Math.max(0, target - amountOn(h, day));
        if (delta) dayFilled[key] = delta;
      } else {
        delta = -(dayFilled[key] ?? 0);
        delete dayFilled[key];
      }
      if (!delta) return d;
      return setAmount(h.id, day, amountOn(h, day) + delta)({ ...d, rotinas: { ...d.rotinas, filled: withDay(d.rotinas.filled, day, dayFilled) } });
    }
    const has = h.checks.includes(day);
    if (on ? has || isAuto(h, day) : !has || doneNow > 0) return d;
    const checks = on ? [...h.checks, day].sort() : h.checks.filter((x) => x !== day);
    return { ...d, habits: d.habits.map((x) => (x.id === h.id ? { ...x, checks } : x)) };
  };
}

/** Os hábitos acompanham o bloco (ligado a um hábito ou a uma prática). Já em dia: devolve o mesmo objeto. */
export function followBlock(day: string, b: RoutineBlock, on: boolean): Up {
  return (d) => {
    if (b.link.startsWith('habito:')) return followHabit(day, b, on)(d);
    if (!on || !b.link.startsWith('pratica:')) return d;
    const [t, s = ''] = b.link.slice(8).split(':');
    const mark = (h: Habit) => {
      const [ht, hs] = h.link.split(':');
      return h.kind !== 'abandonar' && !isQuantity(h) && !h.checks.includes(day) && !isAuto(h, day) && !h.archivedAt && !!h.link && ht === t && (!s || !hs || hs === s);
    };
    return d.habits.some(mark) ? { ...d, habits: d.habits.map((h) => (mark(h) ? { ...h, checks: [...h.checks, day].sort() } : h)) } : d;
  };
}

/**
 * Marca feito ✓ ou pulei (ou desfaz, com undefined).
 * Feito num bloco de hábito marca o hábito; desfazer desmarca. Bloco de prática marca os hábitos ligados àquela prática.
 * O caminho de volta (hábito, água, sono e treino concluem o bloco) fica em `umaVez.ts`.
 */
export function markBlock(day: string, b: RoutineBlock, mark: BlockMark | undefined): Up {
  return (d) => {
    const was = markOf(d.rotinas, day, b.id) === 'feito';
    const on = mark === 'feito';
    const next = setMarks(day, [b], mark)(d);
    return on === was ? next : followBlock(day, b, on)(next);
  };
}

/** Prática concluída (recordSession): os blocos de hoje ligados a ela ficam feitos. */
export function markPracticeBlocks(type: string, sub: string, day: string, auto = false): Up {
  return (d) => {
    const open = practiceBlocks(d.rotinas, type, sub, day).filter((b) => !markOf(d.rotinas, day, b.id));
    return open.length ? setMarks(day, open, 'feito', auto)(d) : d;
  };
}

export const sortBlocks = (blocks: RoutineBlock[]): RoutineBlock[] => [...blocks].sort((a, b) => toMin(a.start) - toMin(b.start));

/** Dias da semana (0 = domingo) que usam o modelo. */
export const daysOf = (r: Rotinas, id: string): number[] => r.week.map((x, i) => (x === id ? i : -1)).filter((i) => i >= 0);

// ── M54.3: fechamento com opções (noite longa ou curta) ─────────────────────

/**
 * A noite do dia: com uma opção só, ela entra sozinha; com 2 ou mais, só a escolhida.
 * Sem escolha ainda: nenhuma (os blocos da noite aparecem quando você escolhe).
 */
export function nightFor(r: Rotinas, day: string, m: DayModel | undefined = modelFor(r, day)): NightOption | undefined {
  const ns = m?.nights ?? [];
  if (ns.length === 1) return ns[0];
  const id = r.nights[day];
  return ns.find((n) => n.id === id);
}

/** O modelo de hoje tem 2 ou mais noites e ainda não foi escolhida nenhuma? */
export function nightPending(r: Rotinas, day: string): boolean {
  if (isSkipped(r, day)) return false;
  const m = modelFor(r, day);
  if (!m || m.id === FREE_ID || m.nights.length < 2) return false;
  return !m.nights.some((n) => n.id === r.nights[day]);
}

/** Hora de perguntar "Como vai ser a noite?": depois do horário do modelo, ou antes se os blocos do dia já acabaram. */
export function askNight(r: Rotinas, day: string, nowMin: number): boolean {
  if (!nightPending(r, day)) return false;
  const m = modelFor(r, day)!;
  if (nowMin >= toMin(m.nightAt)) return true;
  const blocks = timedBlocks(blocksFor(r, day));
  return !currentBlock(blocks, nowMin) && !blocks.some((b) => toMin(b.start) > nowMin);
}

/** Escolher a noite de hoje ('' desfaz a escolha). */
export const chooseNight = (day: string, nightId: string): Up =>
  set((r) => {
    const nights = { ...r.nights };
    if (nightId) nights[day] = nightId;
    else delete nights[day];
    return { ...r, nights };
  });

/** "22:00 Série, filme ou celular · 23:00 Preparar para dormir…" */
export const nightSummary = (n: NightOption): string => sortBlocks(n.blocks).map((b) => `${b.start} ${b.name}`).join(' · ');

// ── M54.3: resumo do dia, sem culpa ─────────────────────────────────────────

/** Fim do dia: o último bloco já começou (ou acabou) e a noite já foi escolhida. */
export function dayOver(r: Rotinas, day: string, nowMin: number): boolean {
  const blocks = blocksFor(r, day);
  if (!blocks.length || nightPending(r, day)) return false;
  return !timedBlocks(blocks).some((b) => toMin(b.start) > nowMin);
}

/** "Hoje: 5 de 7 blocos" (livres não entram: tempo livre nunca é falha). */
export function daySummary(r: Rotinas, day: string): string {
  const c = dayCount(r, day);
  return `Hoje: ${c.done} de ${c.total} ${c.total === 1 ? 'bloco' : 'blocos'}`;
}

// ── M54.3: Revisão semanal ───────────────────────────────────────────────────

export interface RoutineWeekItem {
  name: string;
  color: string;
  done: number;
  /** Marcados como "pulei". */
  skipped: number;
  total: number;
}

export interface RoutineWeek {
  done: number;
  total: number;
  /** Blocos com mais de um dia na semana e feitos em todos. */
  never: RoutineWeekItem[];
  /** O mais pulado (mais "pulei"; empate, o que mais ficou sem fazer), se algum foi marcado "pulei". */
  mostSkipped: RoutineWeekItem | undefined;
  items: RoutineWeekItem[];
}

/**
 * Blocos da semana (de `start` a `last`; o Progresso usa 4 semanas), agrupados pelo nome. Livres não entram.
 * Hoje só conta o que já foi marcado (o resto do dia ainda pode acontecer). Dia pulado ou livre não conta.
 */
export function routineWeek(r: Rotinas, start: string, last: string, today: string): RoutineWeek {
  const by = new Map<string, RoutineWeekItem>();
  for (let day = start; day <= last; day = addDays(day, 1)) {
    const marks = r.marks[day] ?? {};
    for (const b of blocksFor(r, day)) {
      if (isFreeBlock(b) || isExtraPiece(b.id)) continue;
      const m = marks[b.id];
      if (isOptional(r, day, b) && m !== 'feito') continue; // começo leve: opcional não cobra
      if (day >= today && !m) continue;
      const key = b.name.trim().toLowerCase();
      const it = by.get(key) ?? { name: b.name, color: b.color, done: 0, skipped: 0, total: 0 };
      it.total++;
      if (m === 'feito') it.done++;
      if (m === 'pulei') it.skipped++;
      by.set(key, it);
    }
  }
  const items = [...by.values()].sort((a, b) => b.done / b.total - a.done / a.total || b.total - a.total);
  // Mais pulado: só o que foi marcado "pulei" (dia sem marca não vira culpa); empate, o que mais ficou sem fazer.
  const missed = items.filter((x) => x.skipped > 0).sort((a, b) => b.skipped - a.skipped || b.total - b.done - (a.total - a.done) || b.total - a.total);
  return {
    done: items.reduce((s, x) => s + x.done, 0),
    total: items.reduce((s, x) => s + x.total, 0),
    never: items.filter((x) => x.total >= 2 && x.done === x.total),
    mostSkipped: missed[0],
    items,
  };
}

// ── M54.3: Missões da Jornada ────────────────────────────────────────────────

/**
 * Blocos que viram missão: os que pedem algo (não livres) e não são de hábito
 * (o hábito já é missão por si; cada coisa num lugar só).
 */
export const missionBlocks = (r: Rotinas, day: string) => blocksFor(r, day).filter((b) => !isFreeBlock(b) && !isExtraPiece(b.id) && !b.link.startsWith('habito:'));

/** Blocos feitos até `today` que dão XP na Jornada (livres não; os de hábito já contam pelo hábito; E79: os concluídos por outro registro também não). */
export function doneBlocksForXp(r: Rotinas, today: string): number {
  const habitIds = new Set(r.models.flatMap((m) => [...m.blocks, ...m.nights.flatMap((n) => n.blocks)]).filter((b) => !b.link || b.link.startsWith('habito:')).map((b) => b.id));
  let n = 0;
  for (const [day, m] of Object.entries(r.marks)) {
    if (day > today) continue;
    for (const [id, v] of Object.entries(m)) if (v === 'feito' && !habitIds.has(id) && !r.auto[day]?.includes(id)) n++;
  }
  return n;
}

// ── M54.5: sincronia com Agenda, Saúde e Carreira ───────────────────────────

/** Compromisso sem fim marcado ocupa 30 min na linha do dia. */
export const OUTSIDE_MIN = 30;
const STUDY_SLOT = 'ciclos/semana/';

/** Bloco "de fora": vem de outro módulo e não é copiado (mudar lá muda aqui). */
export interface OutsideBlock {
  id: string;
  start: string;
  end: string;
  name: string;
  source: 'Agenda' | 'Saúde' | 'Carreira';
  /** compromisso (pode bater com um bloco) ou remédio (só um lembrete na linha). */
  kind: 'evento' | 'remedio';
  /** Endereço que abre a origem. */
  to: string;
  meta: string;
  /** Remédio: as doses desse horário, para marcar "Tomei" na própria linha (E79). */
  doses?: Dose[];
}

/**
 * Blocos de fora do dia: compromissos com horário da Agenda, consultas da Saúde, reuniões e entregas da Carreira
 * (todos em `events`) e as doses de remédio com horário (as da mesma hora numa linha só). Os horários de estudo do cronograma ficam de fora:
 * o bloco de Estudos da rotina já cuida deles. Lembretes de notas também ficam de fora.
 */
export function outsideFor(d: Pick<AppData, 'events' | 'health'>, day: string): OutsideBlock[] {
  const out: OutsideBlock[] = [];
  for (const e of d.events) {
    if (e.date !== day || !HHMM.test(e.time)) continue;
    const o = e.origin ?? '';
    const source = o.startsWith('carreira/') ? 'Carreira' : o.startsWith('saude/') ? 'Saúde' : !o && !e.id.startsWith('nr-') ? 'Agenda' : null;
    if (!source || o.startsWith(STUDY_SLOT)) continue;
    out.push({ id: `ev-${e.id}`, start: e.time, end: fromMin(toMin(e.time) + OUTSIDE_MIN), name: e.title, source, kind: 'evento', to: o || 'agenda/hoje', meta: e.location ? `Compromisso · ${e.location}` : 'Compromisso' });
  }
  for (const { time, doses, open } of doseGroups(dosesOn(d, day))) {
    const [one] = doses;
    const many = doses.length > 1;
    const taken = doses.length - open.length;
    const meta = !open.length ? `Tomei às ${doses[doses.length - 1].taken}` : many ? `${taken ? `${taken} de ${doses.length} tomados · falta ` : ''}${doseNames(open)}` : one.med.dose || 'Remédio';
    out.push({ id: `rm-${many ? time : one.key}`, start: time, end: time, name: many ? `${doses.length} remédios` : doseNames(doses), source: 'Saúde', kind: 'remedio', to: 'saudehoje', meta, doses });
  }
  return out.sort((a, b) => toMin(a.start) - toMin(b.start) || a.name.localeCompare(b.name));
}

/** Antecedência para mostrar um compromisso de fora no cartão do Início (minutos). */
export const SOON_MIN = 30;

/**
 * Compromissos de fora para o cartão do Início: os que estão acontecendo agora ou começam em menos de
 * 30 minutos. Remédio não entra (já tem o próprio aviso).
 */
export function outsideSoon(outside: OutsideBlock[], now: number, soon = SOON_MIN): OutsideBlock[] {
  return outside.filter((o) => {
    if (o.kind !== 'evento') return false;
    const s = toMin(o.start);
    let e = toMin(o.end);
    if (e <= s) e += 1440;
    return (s <= now && now < e) || (s > now && s - now < soon);
  });
}

const span = (start: string, end: string): [number, number] => {
  const s = toMin(start);
  let e = toMin(end);
  if (e <= s) e += 1440;
  return [s, e];
};

/** Um compromisso caindo em cima de um bloco que pede algo (livre não: tempo livre aguenta). */
export interface Conflict {
  block: DayBlock;
  outside: OutsideBlock;
}

/** Conflitos do dia: compromissos que cruzam blocos ainda não marcados (remédio não conflita: é rápido). */
export function conflictsFor(blocks: DayBlock[], outside: OutsideBlock[], marks: Record<string, BlockMark> = {}): Conflict[] {
  const out: Conflict[] = [];
  for (const o of outside) {
    if (o.kind !== 'evento') continue;
    const [os, oe] = span(o.start, o.end);
    for (const b of blocks) {
      if (isFreeBlock(b) || b.flex || marks[markKey(b.id)]) continue;
      const [bs, be] = span(b.start, b.end);
      if (os < be && oe > bs) out.push({ block: b, outside: o });
    }
  }
  return out;
}

/** Sobra mínima para dividir um bloco em dois (minutos). */
const MIN_PIECE = 15;

/**
 * Ajustar: o que vai acontecer com o bloco.
 * - O compromisso cai no meio e sobra tempo dos dois lados: **divide** (antes e depois do compromisso).
 * - Cai no fim: o bloco fica com o começo e o resto é **empurrado** para depois do compromisso.
 * - Cai no começo: o bloco inteiro é **empurrado** para depois do compromisso (mesma duração).
 */
export function adjustPieces(block: Pick<RoutineBlock, 'start' | 'end'>, outside: Pick<OutsideBlock, 'start' | 'end'>): BlockPiece[] {
  const [bs, be] = span(block.start, block.end);
  let [os, oe] = span(outside.start, outside.end);
  if (oe <= bs) [os, oe] = [os + 1440, oe + 1440];
  const before = os - bs;
  const after = be - oe;
  if (before >= MIN_PIECE && after >= MIN_PIECE) return [{ start: fromMin(bs), end: fromMin(os) }, { start: fromMin(oe), end: fromMin(be) }];
  if (before >= MIN_PIECE) return [{ start: fromMin(bs), end: fromMin(os) }, { start: fromMin(oe), end: fromMin(oe + (be - os)) }];
  return [{ start: fromMin(oe), end: fromMin(oe + (be - bs)) }];
}

/** Texto do que o Ajustar fez ("Estudos divididos: 18:30–19:00 e 19:30–20:00"). */
export const piecesText = (ps: BlockPiece[]): string => ps.map((p) => `${p.start}–${p.end}`).join(' e ');

/** Guarda o ajuste do bloco só neste dia (os pedaços de antes, se houver, são juntados ao novo ajuste). */
export function adjustBlock(day: string, block: DayBlock, outside: Pick<OutsideBlock, 'start' | 'end'>): Up {
  return set((r) => {
    const key = markKey(block.id);
    const cur = r.moves[day]?.[key];
    const mine = adjustPieces(block, outside);
    // Bloco já dividido: troca só o pedaço que bateu, mantendo os outros.
    const idx = isExtraPiece(block.id) ? Number(block.id.split('~')[1]) - 1 : 0;
    const pieces = cur ? [...cur.slice(0, idx), ...mine, ...cur.slice(idx + 1)] : mine;
    return { ...r, moves: { ...r.moves, [day]: { ...(r.moves[day] ?? {}), [key]: pieces } } };
  });
}

/** Voltar o bloco ao horário do modelo (desfaz o Ajustar do dia). */
export function unadjustBlock(day: string, blockId: string): Up {
  return set((r) => {
    const dm = { ...(r.moves[day] ?? {}) };
    delete dm[markKey(blockId)];
    const moves = { ...r.moves };
    if (Object.keys(dm).length) moves[day] = dm;
    else delete moves[day];
    return { ...r, moves };
  });
}

/** Linha do dia com os blocos de fora no meio, por horário (blocos da rotina primeiro no empate). */
export type LineItem = { kind: 'bloco'; b: DayBlock } | { kind: 'fora'; o: OutsideBlock };
export function dayLine(blocks: DayBlock[], outside: OutsideBlock[]): LineItem[] {
  const items: LineItem[] = [...timedBlocks(blocks).map((b) => ({ kind: 'bloco' as const, b })), ...outside.map((o) => ({ kind: 'fora' as const, o }))];
  const st = (x: LineItem) => toMin(x.kind === 'bloco' ? x.b.start : x.o.start);
  return items.sort((a, b) => st(a) - st(b) || (a.kind === b.kind ? 0 : a.kind === 'bloco' ? -1 : 1));
}

// ── Ajustes do M54: Empurrar tudo ("cheguei atrasado") ──────────────────────

/** Minutos desde 0h do fim do bloco (passando da meia-noite, soma 24 h). */
const endOf = (b: Pick<RoutineBlock, 'start' | 'end'>): number => span(b.start, b.end)[1];

/**
 * Blocos que o "Empurrar tudo" move: os de hora marcada que ainda não acabaram e não foram marcados.
 * Blocos flexíveis ("entre X e Y", "quando der") e os de fora (reunião, remédio) ficam onde estão.
 */
export function pushTargets(r: Rotinas, day: string, nowMin: number): DayBlock[] {
  const marks = r.marks[day] ?? {};
  return blocksFor(r, day).filter((b) => !b.flex && !marks[markKey(b.id)] && endOf(b) > nowMin);
}

/** Empurrar tudo: os blocos que faltam vão `minutes` para frente, só neste dia. */
export function pushRest(day: string, minutes: number, nowMin: number): Up {
  return set((r) => {
    const targets = new Set(pushTargets(r, day, nowMin).map((b) => b.id));
    if (!targets.size) return r;
    const byKey = new Map<string, DayBlock[]>();
    for (const b of blocksFor(r, day)) {
      const k = markKey(b.id);
      if (![...targets].some((t) => markKey(t) === k)) continue;
      byKey.set(k, [...(byKey.get(k) ?? []), b]);
    }
    const dm = { ...(r.moves[day] ?? {}) };
    for (const [k, list] of byKey) {
      const idx = (id: string) => (isExtraPiece(id) ? Number(id.split('~')[1]) : 1);
      dm[k] = [...list]
        .sort((a, b) => idx(a.id) - idx(b.id))
        .map((b) => (targets.has(b.id) ? { start: fromMin(toMin(b.start) + minutes), end: fromMin(toMin(b.end) + minutes) } : { start: b.start, end: b.end }));
    }
    return { ...r, moves: { ...r.moves, [day]: dm } };
  });
}

/** Algum bloco de hoje está fora do horário do modelo (empurrado ou ajustado)? */
export const dayMoved = (r: Rotinas, day: string): boolean => Object.keys(r.moves[day] ?? {}).length > 0;

/** Voltar todos os blocos do dia ao horário do modelo (desfaz Empurrar tudo e Ajustar). */
export const resetDay = (day: string): Up =>
  set((r) => {
    const moves = { ...r.moves };
    delete moves[day];
    return { ...r, moves };
  });

// ── Ajustes do M54: começo leve ─────────────────────────────────────────────

/** Duração do começo leve: as 2 primeiras semanas. */
export const LIGHT_DAYS = 14;

/** Âncoras guardam o nome do bloco (minúsculo), para valer em todos os modelos. */
export const anchorKey = (name: string): string => name.trim().toLowerCase();

/** O começo leve vale neste dia? (das 2 primeiras semanas e não encerrado) */
export const lightOn = (r: Rotinas, day: string): boolean => !r.light.off && day >= r.light.since && day < addDays(r.light.since, LIGHT_DAYS);

/** Dias que faltam do começo leve (contando hoje). */
export const lightDaysLeft = (r: Rotinas, today: string): number =>
  Math.max(0, Math.round((fromISO(addDays(r.light.since, LIGHT_DAYS)).getTime() - fromISO(today).getTime()) / 86400000));

/** Bloco âncora (um dos 2 ou 3 escolhidos). */
export const isAnchor = (r: Rotinas, b: Pick<RoutineBlock, 'name'>): boolean => r.light.anchors.includes(anchorKey(b.name));

/** No começo leve, com âncoras escolhidas, os outros blocos (não livres) são opcionais: aparecem, mas não cobram. */
export const isOptional = (r: Rotinas, day: string, b: RoutineBlock): boolean =>
  !isFreeBlock(b) && r.light.anchors.length > 0 && lightOn(r, day) && !isAnchor(r, b);

/** Blocos que podem virar âncora: os nomes dos blocos com ligação de todos os modelos (sem repetir), na ordem do dia. */
export function anchorChoices(r: Rotinas): { key: string; name: string; color: string; start: string }[] {
  const seen = new Map<string, { key: string; name: string; color: string; start: string }>();
  for (const m of r.models) {
    if (m.id === FREE_ID) continue;
    for (const b of [...m.blocks, ...m.nights.flatMap((n) => n.blocks)]) {
      const key = anchorKey(b.name);
      if (isFreeBlock(b) || !key || seen.has(key)) continue;
      seen.set(key, { key, name: b.name.trim(), color: b.color, start: b.flex === 'quando' ? '99:99' : b.start });
    }
  }
  return [...seen.values()].sort((a, b) => a.start.localeCompare(b.start) || a.name.localeCompare(b.name));
}

export const setAnchors = (keys: string[]): Up => set((r) => ({ ...r, light: { ...r.light, anchors: [...new Set(keys.map(anchorKey).filter(Boolean))] } }));
/** Encerra o começo leve antes do tempo (todos os blocos passam a contar). */
export const endLight = (): Up => set((r) => ({ ...r, light: { ...r.light, off: true } }));
/** Recomeça o começo leve hoje (mais 2 semanas). */
export const restartLight = (today: string): Up => set((r) => ({ ...r, light: { ...r.light, since: today, off: false } }));

// ── Ajustes do M54: aprender com o uso (sugestões na Revisão) ────────────────

/** Quantas vezes um bloco precisa ser marcado "pulei" na semana para virar sugestão. */
export const TIP_SKIPS = 2;
/** A sugestão empurra o começo do bloco em 30 min. */
export const TIP_SHIFT = 30;

export interface RoutineTip {
  /** "<id do bloco>@<HH:MM>": "Agora não" guarda isto e a sugestão não volta nesse horário. */
  key: string;
  blockId: string;
  name: string;
  color: string;
  /** Horário de agora no modelo e o sugerido. */
  start: string;
  end: string;
  newStart: string;
  newEnd: string;
  skipped: number;
  total: number;
  /** "Estudos foi pulado 3 vezes às 18:30. Quer mudar para 19:00?" */
  text: string;
}

const lenMin = (start: string, end: string): number => {
  const d = toMin(end) - toMin(start);
  return d <= 0 ? d + 1440 : d;
};

/** Onde o bloco mora (modelo ou noite) e o bloco que vem logo depois dele ali. */
function findBlock(r: Rotinas, id: string): { b: RoutineBlock; next?: RoutineBlock } | undefined {
  for (const m of r.models) {
    for (const list of [m.blocks, ...m.nights.map((n) => n.blocks)]) {
      const b = list.find((x) => x.id === id);
      if (!b) continue;
      // O seguinte: no mesmo modelo, contando as noites (a noite segue o dia).
      const all = [...m.blocks, ...m.nights.flatMap((n) => n.blocks)].filter((x) => x.id !== id && !isAnytime(x));
      const next = all.filter((x) => toMin(x.start) >= toMin(b.start)).sort((a, c) => toMin(a.start) - toMin(c.start))[0];
      return { b, next };
    }
  }
  return undefined;
}

/**
 * Novo horário sugerido: começa 30 min depois. Se o fim também andar sem bater no bloco seguinte, anda junto;
 * se bater, o fim fica (o bloco encurta), desde que sobrem 15 min. Sem espaço: sem sugestão.
 */
export function tipTime(b: RoutineBlock, next: RoutineBlock | undefined): { start: string; end: string } | undefined {
  const len = lenMin(b.start, b.end);
  const s = toMin(b.start) + TIP_SHIFT;
  if (s + len >= 1440 + toMin(b.start)) return undefined;
  const limit = next ? toMin(next.start) + (toMin(next.start) < toMin(b.start) ? 1440 : 0) : Infinity;
  if (s + len <= limit) return { start: fromMin(s), end: fromMin(s + len) };
  const e = toMin(b.start) + len;
  if (e - s >= 15) return { start: fromMin(s), end: fromMin(e) };
  return undefined;
}

/**
 * Aprender com o uso: blocos com hora (não "quando der", não livres, não opcionais) marcados "pulei"
 * 2 ou mais vezes no período, no horário do modelo, e em pelo menos metade das vezes. No máximo 2 sugestões.
 */
export function routineTips(r: Rotinas, start: string, last: string, today: string): RoutineTip[] {
  const by = new Map<string, { skipped: number; total: number }>();
  // Bloco mudado por uma sugestão ("<id>><dia>"): só conta o que veio depois da mudança.
  const changed = new Map(r.tips.filter((x) => x.includes('>')).map((x) => x.split('>') as [string, string]));
  for (let day = start; day <= last; day = addDays(day, 1)) {
    const marks = r.marks[day] ?? {};
    for (const b of blocksFor(r, day)) {
      if (isFreeBlock(b) || isExtraPiece(b.id) || isAnytime(b) || isOptional(r, day, b)) continue;
      if (day <= (changed.get(b.id) ?? '')) continue;
      const m = marks[b.id];
      if (day >= today && !m) continue;
      const it = by.get(b.id) ?? { skipped: 0, total: 0 };
      it.total++;
      if (m === 'pulei') it.skipped++;
      by.set(b.id, it);
    }
  }
  const out: RoutineTip[] = [];
  for (const [id, c] of by) {
    if (c.skipped < TIP_SKIPS || c.skipped * 2 < c.total) continue;
    const f = findBlock(r, id);
    if (!f) continue;
    const key = `${id}@${f.b.start}`;
    if (r.tips.includes(key)) continue;
    const t = tipTime(f.b, f.next);
    if (!t) continue;
    const at = f.b.flex === 'janela' ? `entre ${f.b.start} e ${f.b.end}` : `às ${f.b.start}`;
    const to = f.b.flex === 'janela' ? `entre ${t.start} e ${t.end}` : `para ${t.start}`;
    out.push({
      key,
      blockId: id,
      name: f.b.name,
      color: f.b.color,
      start: f.b.start,
      end: f.b.end,
      newStart: t.start,
      newEnd: t.end,
      skipped: c.skipped,
      total: c.total,
      text: `${f.b.name} foi pulado ${c.skipped} vezes ${at}. Quer mudar ${to}?`,
    });
  }
  return out.sort((a, b) => b.skipped - a.skipped || toMin(a.start) - toMin(b.start)).slice(0, 2);
}

/** Mudar: o bloco passa a ter o novo horário no modelo (vale de hoje em diante); os "pulei" de antes deixam de contar. */
export const applyTip = (t: Pick<RoutineTip, 'blockId' | 'newStart' | 'newEnd'>, today: string): Up =>
  set((r) => {
    const fix = (list: RoutineBlock[]) => list.map((b) => (b.id === t.blockId ? { ...b, start: t.newStart, end: t.newEnd } : b));
    return {
      ...r,
      models: r.models.map((m) => ({ ...m, blocks: fix(m.blocks), nights: m.nights.map((n) => ({ ...n, blocks: fix(n.blocks) })) })),
      tips: [...r.tips.filter((x) => !x.startsWith(`${t.blockId}>`)), `${t.blockId}>${today}`],
    };
  });

/** Agora não: a sugestão some (volta só se o horário do bloco mudar). */
export const dismissTip = (key: string): Up => set((r) => ({ ...r, tips: [...new Set([...r.tips, key])] }));
