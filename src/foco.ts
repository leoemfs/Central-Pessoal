/**
 * M16: Foco em Estudos (Pomodoro e Cronômetro).
 * - A sessão em andamento fica só neste aparelho (localStorage), para continuar fora da tela e depois de recarregar.
 * - O tempo é calculado pelos horários (não por um contador), então não se perde com o app em segundo plano.
 * - Pomodoro: foco · pausa · foco · pausa · foco · pausa · foco · pausa longa, e repete. Só o foco conta como estudo.
 * - Ao parar, a sessão vira um registro em `study.focus` (tópico, minutos e o registro de início, pausas e retomadas).
 */
import type { FocusEvent, FocusMode, FocusPrefs, FocusSession, StudyData } from './types.ts';

export const defaultFocusPrefs = (): FocusPrefs => ({ focus: 25, short: 5, long: 15, rounds: 4 });

/** Tempos em uma linha: "25 · 5 · 15, a cada 4" (foco, pausa, pausa longa e de quantos em quantos focos ela vem). */
export const focusPrefsLabel = (p: FocusPrefs): string => `${p.focus} · ${p.short} · ${p.long}, a cada ${p.rounds}`;

export type FocusPhase = 'foco' | 'pausa' | 'longa';
export const PHASE_LABEL: Record<FocusPhase, string> = { foco: 'Foco', pausa: 'Pausa', longa: 'Pausa longa' };

/** Sessão em andamento. `acc` = milissegundos já contados antes de `since` (quando rodando). */
export interface FocusRun {
  mode: FocusMode;
  topicId: string | null;
  label: string;
  prefs: FocusPrefs;
  startedAt: string;
  running: boolean;
  since: number;
  acc: number;
  log: FocusEvent[];
  /** Quantas fases do Pomodoro já foram anotadas no registro (para avisar a troca uma vez só). */
  phases: number;
  /** N18: sessão do Destravar: para sozinha em `target` (ms). Ausente = Foco comum. */
  unlock?: { taskId: string | null; target: number };
}

const MIN = 60_000;

/** Tempo contado (pausas fora). */
export const elapsed = (r: FocusRun, now: number): number => r.acc + (r.running ? Math.max(0, now - r.since) : 0);

/** Duração de cada fase do ciclo do Pomodoro (em ms), na ordem. */
function cycle(p: FocusPrefs): { phase: FocusPhase; ms: number }[] {
  const out: { phase: FocusPhase; ms: number }[] = [];
  for (let i = 1; i <= p.rounds; i++) {
    out.push({ phase: 'foco', ms: p.focus * MIN });
    out.push(i === p.rounds ? { phase: 'longa', ms: p.long * MIN } : { phase: 'pausa', ms: p.short * MIN });
  }
  return out;
}

export interface PomoState {
  phase: FocusPhase;
  /** Rodada atual (1 a `rounds`). */
  round: number;
  /** Número da fase desde o começo (0 = primeiro foco). */
  index: number;
  remaining: number;
  total: number;
  /** Tempo de foco acumulado (o que conta como estudo). */
  focusMs: number;
  /** Tempo contado em que esta fase terminou (para saber o horário da troca). */
  endsAt: number;
}

/** Em que ponto do Pomodoro está, com `ms` de tempo contado. */
export function pomoAt(ms: number, p: FocusPrefs): PomoState {
  const c = cycle(p);
  const cycleMs = c.reduce((s, x) => s + x.ms, 0);
  const focusPerCycle = p.focus * MIN * p.rounds;
  const full = Math.floor(ms / cycleMs);
  let rest = ms - full * cycleMs;
  let focusMs = full * focusPerCycle;
  let base = full * cycleMs;
  for (let i = 0; i < c.length; i++) {
    const f = c[i];
    if (rest < f.ms) {
      if (f.phase === 'foco') focusMs += rest;
      return { phase: f.phase, round: Math.floor(i / 2) + 1, index: full * c.length + i, remaining: f.ms - rest, total: f.ms, focusMs, endsAt: base + f.ms };
    }
    if (f.phase === 'foco') focusMs += f.ms;
    rest -= f.ms;
    base += f.ms;
  }
  // Não chega aqui (rest < cycleMs), mas mantém o tipo.
  return { phase: 'foco', round: 1, index: (full + 1) * c.length, remaining: c[0].ms, total: c[0].ms, focusMs, endsAt: base + c[0].ms };
}

/** Tempo de foco (o que conta como estudo) até agora. */
export function focusMs(r: FocusRun, now: number): number {
  const ms = elapsed(r, now);
  return r.mode === 'crono' ? ms : pomoAt(ms, r.prefs).focusMs;
}

export function startRun(p: { mode: FocusMode; topicId: string | null; label: string; prefs: FocusPrefs; now: number }): FocusRun {
  const at = new Date(p.now).toISOString();
  return { mode: p.mode, topicId: p.topicId, label: p.label, prefs: p.prefs, startedAt: at, running: true, since: p.now, acc: 0, log: [{ at, kind: 'inicio' }], phases: 0 };
}

export function pauseRun(r: FocusRun, now: number): FocusRun {
  if (!r.running) return r;
  return { ...r, running: false, acc: elapsed(r, now), log: [...r.log, { at: new Date(now).toISOString(), kind: 'pausa' }] };
}

export function resumeRun(r: FocusRun, now: number): FocusRun {
  if (r.running) return r;
  return { ...r, running: true, since: now, log: [...r.log, { at: new Date(now).toISOString(), kind: 'retomada' }] };
}

/**
 * Anota no registro as trocas de fase do Pomodoro que já aconteceram (com o horário certo, mesmo que o app
 * estivesse fechado). Devolve a sessão (igual, se nada mudou) e a última fase nova, para avisar.
 */
export function syncPhases(r: FocusRun, now: number): { run: FocusRun; changed: FocusPhase | null } {
  if (r.mode !== 'pomo') return { run: r, changed: null };
  const st = pomoAt(elapsed(r, now), r.prefs);
  if (st.index <= r.phases) return { run: r, changed: null };
  const c = cycle(r.prefs);
  const log = [...r.log];
  for (let i = r.phases + 1; i <= st.index; i++) {
    // Início da fase i em tempo contado; vira horário de verdade dentro do trecho que está rodando.
    let start = 0;
    for (let k = 0; k < i; k++) start += c[k % c.length].ms;
    const phase = c[i % c.length].phase;
    const real = r.running ? r.since + (start - r.acc) : now;
    log.push({ at: new Date(Math.min(now, Math.max(r.since, real))).toISOString(), kind: phase === 'pausa' ? 'intervalo' : phase });
  }
  return { run: { ...r, log, phases: st.index }, changed: st.phase };
}

/** N18: 2 minutos do Destravar, no modo Cronômetro. O tempo para sozinho no alvo, mesmo com o app fechado. */
export function startUnlock(p: { taskId: string | null; label: string; minutes: number; prefs: FocusPrefs; now: number }): FocusRun {
  return { ...startRun({ mode: 'crono', topicId: null, label: `Destravar: ${p.label}`, prefs: p.prefs, now: p.now }), unlock: { taskId: p.taskId, target: p.minutes * MIN } };
}

/** Id do começo desta sessão (o mesmo do início ao fim, para nunca contar duas vezes). */
export const unlockId = (r: FocusRun) => `dst-${r.startedAt}`;

/** Chegou no alvo? Pausa exatamente nele. Senão, devolve a mesma sessão. */
export function unlockTick(r: FocusRun, now: number): FocusRun {
  if (!r.unlock || !r.running || elapsed(r, now) < r.unlock.target) return r;
  const at = r.since + (r.unlock.target - r.acc);
  return { ...r, running: false, acc: r.unlock.target, log: [...r.log, { at: new Date(at).toISOString(), kind: 'pausa' }] };
}

export const unlockReached = (r: FocusRun) => !!r.unlock && !r.running && r.acc >= r.unlock.target;

/** "Continuar mais 10": soma ao alvo e volta a contar. */
export function unlockMore(r: FocusRun, minutes: number, now: number): FocusRun {
  return r.unlock ? resumeRun({ ...r, unlock: { ...r.unlock, target: r.unlock.target + minutes * MIN } }, now) : r;
}

/** Fecha a sessão: o registro que fica em Estudos. `null` se teve menos de 1 minuto de foco. */
export function finishRun(r: FocusRun, now: number, id: string): FocusSession | null {
  const minutes = Math.round(focusMs(r, now) / MIN);
  if (minutes < 1) return null;
  const at = new Date(now).toISOString();
  const { run } = syncPhases(r, now);
  return { id, mode: r.mode, topicId: r.topicId, label: r.label, startedAt: r.startedAt, endedAt: at, minutes, log: [...run.log, { at, kind: 'fim' }] };
}

export const EVENT_LABEL: Record<FocusEvent['kind'], string> = {
  inicio: 'Iniciou',
  pausa: 'Pausou',
  retomada: 'Retomou',
  foco: 'Foco',
  intervalo: 'Pausa',
  longa: 'Pausa longa',
  fim: 'Parou',
};

/** "05:07" ou "1:02:03". */
export function clock(ms: number): string {
  const s = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Minutos de foco por tópico num dia (ou intervalo), do maior para o menor. */
export function focusByTopic(sessions: FocusSession[], from: string, to = from): { key: string; topicId: string | null; label: string; minutes: number }[] {
  const map = new Map<string, { key: string; topicId: string | null; label: string; minutes: number }>();
  for (const s of sessions) {
    const day = localDay(s.startedAt);
    if (day < from || day > to) continue;
    const key = s.topicId ?? `livre:${s.label}`;
    const cur = map.get(key) ?? { key, topicId: s.topicId, label: s.label, minutes: 0 };
    cur.minutes += s.minutes;
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => b.minutes - a.minutes);
}

/** Total de minutos de foco num intervalo de dias. */
export const focusMinutes = (sessions: FocusSession[], from: string, to = from) => sessions.filter((s) => inDays(s.startedAt, from, to)).reduce((n, s) => n + s.minutes, 0);

/** Dias (AAAA-MM-DD) com pelo menos `min` minutos de foco. */
export function focusDays(sessions: FocusSession[], min = 10): string[] {
  const per = new Map<string, number>();
  for (const s of sessions) per.set(localDay(s.startedAt), (per.get(localDay(s.startedAt)) ?? 0) + s.minutes);
  return [...per].filter(([, m]) => m >= min).map(([d]) => d);
}

const pad = (n: number) => String(n).padStart(2, '0');
export function localDay(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
const inDays = (iso: string, from: string, to: string) => {
  const d = localDay(iso);
  return d >= from && d <= to;
};

// ---------- E79: o Foco conta como estudo do dia ----------

/** Minutos de Foco no dia que já valem como estudo (o mesmo mínimo da Inteligência na Jornada). */
export const MIN_STUDY = 10;

/** Sessão de estudo? As do Destravar (uma tarefa qualquer) moram no mesmo histórico, mas não são estudo. */
export const isStudyFocus = (f: Pick<FocusSession, 'topicId' | 'label'>): boolean => !!f.topicId || !f.label.startsWith('Destravar: ');

/** O que foi estudado: o tópico, ou o nome do estudo livre. A mesma chave nos horários da Semana e no Foco. */
export const studyKey = (topicId: string | null, name: string): string => topicId ?? `livre:${name || 'Estudo livre'}`;

/** Minutos de estudo no Foco por dia e assunto: dia → chave → minutos. */
export function studyFocus(sessions: FocusSession[]): Map<string, Map<string, number>> {
  const out = new Map<string, Map<string, number>>();
  for (const f of sessions) {
    if (!isStudyFocus(f)) continue;
    const day = localDay(f.startedAt);
    const per = out.get(day) ?? new Map<string, number>();
    const key = studyKey(f.topicId, f.label);
    per.set(key, (per.get(key) ?? 0) + f.minutes);
    out.set(day, per);
  }
  return out;
}

/** Guarda a sessão em Estudos; um tópico ainda "A estudar" passa para "Estudando". */
export function addSession(s: StudyData, f: FocusSession): StudyData {
  const cycles = f.topicId
    ? s.cycles.map((c) => (c.finishedAt || !c.topics.some((t) => t.id === f.topicId && t.status === 'afazer') ? c : { ...c, topics: c.topics.map((t) => (t.id === f.topicId ? { ...t, status: 'andando' as const } : t)) }))
    : s.cycles;
  return { ...s, cycles, focus: [f, ...s.focus] };
}

// ---------- Dados ----------

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const KINDS: FocusEvent['kind'][] = ['inicio', 'pausa', 'retomada', 'foco', 'intervalo', 'longa', 'fim'];
const num = (x: unknown, d: number, lo: number, hi: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.min(hi, Math.max(lo, Math.round(x))) : d);

export function normalizeFocusPrefs(raw: unknown): FocusPrefs {
  const r = isRec(raw) ? raw : {};
  const d = defaultFocusPrefs();
  return { focus: num(r.focus, d.focus, 1, 180), short: num(r.short, d.short, 1, 60), long: num(r.long, d.long, 1, 90), rounds: num(r.rounds, d.rounds, 1, 12) };
}

export function normalizeFocus(raw: unknown): FocusSession[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is Rec => isRec(x) && typeof x.id === 'string' && typeof x.startedAt === 'string')
    .map((x) => ({
      id: x.id as string,
      mode: x.mode === 'crono' ? 'crono' : 'pomo',
      topicId: typeof x.topicId === 'string' ? x.topicId : null,
      label: typeof x.label === 'string' ? x.label : 'Estudo livre',
      startedAt: x.startedAt as string,
      endedAt: typeof x.endedAt === 'string' ? x.endedAt : (x.startedAt as string),
      minutes: num(x.minutes, 0, 0, 24 * 60),
      log: Array.isArray(x.log) ? x.log.filter((l): l is FocusEvent => isRec(l) && typeof l.at === 'string' && KINDS.includes(l.kind as FocusEvent['kind'])) : [],
    }));
}

/** Lê a sessão em andamento guardada no aparelho (ou null se não há ou está estragada). */
export function parseRun(raw: string | null): FocusRun | null {
  if (!raw) return null;
  try {
    const r = JSON.parse(raw) as Rec;
    if (!isRec(r) || typeof r.startedAt !== 'string' || typeof r.since !== 'number' || typeof r.acc !== 'number') return null;
    return {
      mode: r.mode === 'crono' ? 'crono' : 'pomo',
      topicId: typeof r.topicId === 'string' ? r.topicId : null,
      label: typeof r.label === 'string' ? r.label : 'Estudo livre',
      prefs: normalizeFocusPrefs(r.prefs),
      startedAt: r.startedAt,
      running: r.running === true,
      since: r.since,
      acc: r.acc,
      log: Array.isArray(r.log) ? r.log.filter((l): l is FocusEvent => isRec(l) && typeof l.at === 'string' && KINDS.includes(l.kind as FocusEvent['kind'])) : [],
      phases: typeof r.phases === 'number' ? r.phases : 0,
      ...(isRec(r.unlock) && typeof r.unlock.target === 'number' ? { unlock: { taskId: typeof r.unlock.taskId === 'string' ? r.unlock.taskId : null, target: r.unlock.target } } : {}),
    };
  } catch {
    return null;
  }
}
