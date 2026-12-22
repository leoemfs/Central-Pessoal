/**
 * N21A: eventos modulares. Regras puras, sem interface.
 * - Cada evento (os próprios e a edição da Metamorfose) fica **ativo** ou **pausado**; pausar não apaga nada.
 * - Pausar o evento pausa junto os hábitos dele (decidido em 21/12); religar retoma só os que o evento pausou.
 * - Desafios são **peças**: pôr (vira hábito ou tarefa), tirar (o hábito é arquivado, o histórico fica) e trocar.
 * - O banco de desafios é um só (`metaChallenges`, decidido em 21/12), para a Metamorfose e para os eventos próprios.
 * N21B.2 (parte 2 do M74): o evento gera a rotina.
 * - Cada evento próprio com peças "todo dia" ganha um modelo em Rotinas (`rot-evt-<id>`), com um bloco "quando der" por peça,
 *   ligado ao hábito. Os blocos entram em todo dia, como os do "Todos os dias" (o modelo não ocupa o lugar do modelo do dia).
 * - Pôr, trocar e tirar peças atualizam o modelo; o que você mudou nos blocos (horário, o que gera) fica.
 * - Evento pausado: o modelo fica desligado (`off`), os blocos saem do dia e a Agenda tira as tarefas abertas que eles criaram
 *   (`syncRoutineAgenda`); as feitas ficam. Religar devolve os blocos (e as tarefas de hoje voltam).
 * - A Metamorfose faz o mesmo com o "Dia da Metamorfose": o Desafio do mês aceito entra no modelo, e pausar desliga o modelo.
 */
import type { AppData, DayModel, EventPause, EventPiece, Evento, MetaChallenge, Metamorfose } from './types.ts';
import { challengeHabit, challengeTask, habitLink, metaModelId, pieceBlock } from './metaDesafios.ts';
import { metaHabits } from './metaAcompanhamento.ts';
import { normalizePause } from './metamorfose.ts';
import { currentPause, pauseHabit, resumeHabit } from './habits.ts';
import { fromISO, uid } from './utils.ts';
import { markKey, NIGHT_AT } from './rotinas.ts';

const isRec = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => (typeof x === 'string' ? x : null);
const KINDS = ['diario', 'parar', 'unico'];

export function normalizeEventos(raw: unknown): Evento[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((x): x is Record<string, unknown> => isRec(x) && typeof x.id === 'string' && typeof x.name === 'string')
    .map((x) => ({
      id: x.id as string,
      name: (x.name as string).trim() || 'Evento',
      days: typeof x.days === 'number' && x.days > 0 ? Math.round(x.days) : null,
      startedAt: str(x.startedAt) ?? '',
      pause: normalizePause(x.pause),
      pieces: Array.isArray(x.pieces)
        ? x.pieces
            .filter((p): p is Record<string, unknown> => isRec(p) && typeof p.id === 'string' && typeof p.text === 'string' && typeof p.createdId === 'string' && KINDS.includes(p.kind as string))
            .map((p) => ({ id: p.id as string, text: p.text as string, kind: p.kind as EventPiece['kind'], createdId: p.createdId as string, at: str(p.at) ?? '' }))
        : [],
      ...(str(x.metodo) ? { metodo: x.metodo as string } : {}),
      createdAt: str(x.createdAt) ?? '',
      updatedAt: str(x.updatedAt) ?? '',
    }));
}

// ---------- Eventos próprios ----------

export function createEvento(d: AppData, name: string, days: number | null, today: string, id: string = uid()): AppData {
  const nome = name.trim();
  if (!nome) return d;
  const stamp = new Date().toISOString();
  const ev: Evento = { id, name: nome, days: days && days > 0 ? Math.round(days) : null, startedAt: today, pause: null, pieces: [], createdAt: stamp, updatedAt: stamp };
  return { ...d, eventos: [...d.eventos, ev] };
}

export function renameEvento(d: AppData, id: string, name: string, days: number | null): AppData {
  const nome = name.trim();
  if (!nome) return d;
  return syncEventoModel(patchEvento(d, id, (e) => ({ ...e, name: nome, days: days && days > 0 ? Math.round(days) : null })), id);
}

/** Excluir o evento: as peças continuam como hábitos e tarefas soltos (nada se perde); se estava pausado, os hábitos voltam. */
export function removeEvento(d: AppData, id: string, today: string): AppData {
  const ev = d.eventos.find((e) => e.id === id);
  if (!ev) return d;
  const back = ev.pause ? resumeAll(d, ev.pause.habits, today) : d;
  const mid = eventoModelId(id);
  return { ...back, eventos: back.eventos.filter((e) => e.id !== id), rotinas: { ...back.rotinas, models: back.rotinas.models.filter((m) => m.id !== mid) } };
}

function patchEvento(d: AppData, id: string, f: (e: Evento) => Evento): AppData {
  const stamp = new Date().toISOString();
  return { ...d, eventos: d.eventos.map((e) => (e.id === id ? { ...f(e), updatedAt: stamp } : e)) };
}

/** "Dia 8 de 30" (`of` null = sem duração). Passou do fim: `over` e o dia fica no último. */
export function eventoDay(ev: Pick<Evento, 'startedAt' | 'days'>, today: string): { day: number; of: number | null; over: boolean } {
  const n = ev.startedAt && today >= ev.startedAt ? Math.round((fromISO(today).getTime() - fromISO(ev.startedAt).getTime()) / 86400000) + 1 : 1;
  return { day: ev.days ? Math.min(n, ev.days) : n, of: ev.days, over: !!ev.days && n > ev.days };
}

// ---------- Pausar e religar (vale para os dois tipos) ----------

/** Pausa os hábitos que ainda não estão pausados; devolve os ids que este evento pausou. */
function pauseAll(d: AppData, ids: string[], today: string): { d: AppData; paused: string[] } {
  const paused: string[] = [];
  let next = d;
  for (const id of ids) {
    const h = next.habits.find((x) => x.id === id);
    if (!h || h.archivedAt || h.kind === 'abandonar' || currentPause(h, today)) continue;
    next = pauseHabit(id, today, null)(next);
    paused.push(id);
  }
  return { d: next, paused };
}

function resumeAll(d: AppData, ids: string[], today: string): AppData {
  return ids.reduce((acc, id) => resumeHabit(id, today)(acc), d);
}

/** Hábitos ligados às peças de um evento próprio. */
export const eventoHabitIds = (ev: Pick<Evento, 'pieces'>) => ev.pieces.filter((p) => p.kind !== 'unico').map((p) => p.createdId);

export function setEventoPaused(d: AppData, id: string, paused: boolean, today: string): AppData {
  const ev = d.eventos.find((e) => e.id === id);
  if (!ev || !!ev.pause === paused) return d;
  if (paused) {
    const r = pauseAll(d, eventoHabitIds(ev), today);
    return setModelOff(patchEvento(r.d, id, (e) => ({ ...e, pause: { at: today, habits: r.paused } })), eventoModelId(id), true, today);
  }
  return setModelOff(patchEvento(resumeAll(d, ev.pause!.habits, today), id, (e) => ({ ...e, pause: null })), eventoModelId(id), false, today);
}

/** Metamorfose: pausa a edição e os hábitos dela (os da proposta e os desafios do mês). */
export function setMetaPaused(d: AppData, edId: string, paused: boolean, today: string): AppData {
  const ed = d.metamorfoses.find((m) => m.id === edId);
  if (!ed || !!ed.pause === paused) return d;
  const stamp = new Date().toISOString();
  const put = (x: AppData, pause: EventPause | null) => ({ ...x, metamorfoses: x.metamorfoses.map((m) => (m.id === edId ? { ...m, pause, updatedAt: stamp } : m)) });
  if (paused) {
    const r = pauseAll(d, metaHabits(d, ed, today).map((h) => h.id), today);
    return setModelOff(put(r.d, { at: today, habits: r.paused }), metaModelId(ed.year), true, today);
  }
  return setModelOff(put(resumeAll(d, ed.pause!.habits, today), null), metaModelId(ed.year), false, today);
}

export const isMetaPaused = (ed: Pick<Metamorfose, 'pause'>) => !!ed.pause;

// ---------- Peças ----------

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

/** Já tem esta peça? (mesmo texto) */
export const hasPiece = (ev: Pick<Evento, 'pieces'>, text: string) => ev.pieces.some((p) => plain(p.text) === plain(text));

/** Põe um desafio no evento: vira hábito ("todo dia", "parar de") ou tarefa ("uma vez"). Evento pausado: o hábito já nasce pausado. */
export function addPiece(d: AppData, evId: string, c: Pick<MetaChallenge, 'text' | 'kind'>, today: string): AppData {
  const ev = d.eventos.find((e) => e.id === evId);
  if (!ev || hasPiece(ev, c.text)) return d;
  let next: AppData;
  let createdId: string;
  if (c.kind === 'unico') {
    const t = { ...challengeTask(c.text), notes: `Desafio do evento ${ev.name}`, tag: ev.name };
    createdId = t.id;
    next = { ...d, tasks: [...d.tasks, t] };
  } else {
    const h = challengeHabit(c.text, c.kind, today, d.habits.length);
    createdId = h.id;
    next = { ...d, habits: [...d.habits, h] };
  }
  let pause = ev.pause;
  if (pause && c.kind !== 'unico') {
    const r = pauseAll(next, [createdId], today);
    next = r.d;
    pause = { ...pause, habits: [...pause.habits, ...r.paused] };
  }
  const piece: EventPiece = { id: uid(), text: c.text, kind: c.kind, createdId, at: today };
  return syncEventoModel(patchEvento(next, evId, (e) => ({ ...e, pause, pieces: [...e.pieces, piece] })), evId);
}

/** Tira a peça: o hábito é arquivado (o histórico fica); a tarefa ainda aberta sai, a feita fica. */
export function removePiece(d: AppData, evId: string, pieceId: string, today: string): AppData {
  const ev = d.eventos.find((e) => e.id === evId);
  const p = ev?.pieces.find((x) => x.id === pieceId);
  if (!ev || !p) return d;
  let next: AppData = d;
  if (p.kind === 'unico') {
    next = { ...d, tasks: d.tasks.filter((t) => t.id !== p.createdId || t.done) };
  } else {
    const wasPaused = ev.pause?.habits.includes(p.createdId);
    if (wasPaused) next = resumeHabit(p.createdId, today)(next);
    next = { ...next, habits: next.habits.map((h) => (h.id === p.createdId && !h.archivedAt ? { ...h, archivedAt: today } : h)) };
  }
  const out = patchEvento(next, evId, (e) => ({
    ...e,
    pause: e.pause ? { ...e.pause, habits: e.pause.habits.filter((x) => x !== p.createdId) } : null,
    pieces: e.pieces.filter((x) => x.id !== pieceId),
  }));
  return syncEventoModel(out, evId);
}

/** Troca uma peça por outro desafio, sem refazer o evento (a nova entra no lugar da antiga). */
export function swapPiece(d: AppData, evId: string, pieceId: string, c: Pick<MetaChallenge, 'text' | 'kind'>, today: string): AppData {
  const ev = d.eventos.find((e) => e.id === evId);
  const i = ev?.pieces.findIndex((x) => x.id === pieceId) ?? -1;
  if (!ev || i < 0 || hasPiece(ev, c.text)) return d;
  const added = addPiece(removePiece(d, evId, pieceId, today), evId, c, today);
  return patchEvento(added, evId, (e) => {
    const nova = e.pieces[e.pieces.length - 1];
    const rest = e.pieces.slice(0, -1);
    return { ...e, pieces: [...rest.slice(0, i), nova, ...rest.slice(i)] };
  });
}

/** Contagem para as fichas: ativos e pausados (eventos próprios + Metamorfose em andamento). */
export function eventCounts(evs: Pick<Evento, 'pause'>[], meta?: Pick<Metamorfose, 'pause'> | null): { ativos: number; pausados: number } {
  const all = [...evs, ...(meta ? [meta] : [])];
  const pausados = all.filter((e) => !!e.pause).length;
  return { ativos: all.length - pausados, pausados };
}

// ---------- N21B.2: o evento gera a rotina ----------

/** Id do modelo de rotina de um evento próprio. */
export const eventoModelId = (evId: string) => `rot-evt-${evId}`;

/**
 * Deixa o modelo do evento igual às peças "todo dia": cria, põe e tira os blocos das peças; os blocos que você mudou
 * (horário, o que gera) e os que você criou à mão ficam. Sem bloco nenhum, o modelo sai. O nome segue o do evento.
 */
export function syncEventoModel(d: AppData, evId: string): AppData {
  const ev = d.eventos.find((e) => e.id === evId);
  if (!ev) return d;
  const mid = eventoModelId(evId);
  const r = d.rotinas;
  const old = r.models.find((m) => m.id === mid);
  const daily = ev.pieces.filter((p) => p.kind === 'diario');
  const links = new Set(daily.map((p) => habitLink(p.createdId)));
  // Tira os blocos das peças que saíram (os blocos criados à mão ficam).
  const kept = (old?.blocks ?? []).filter((b) => !b.id.startsWith(`${mid}-`) || links.has(b.link));
  const have = new Set(kept.map((b) => b.link));
  const added = daily.filter((p) => !have.has(habitLink(p.createdId))).map((p) => pieceBlock(d, mid, p.id, p.createdId, p.text));
  const blocks = [...kept, ...added];
  const others = r.models.filter((m) => m.id !== mid);
  if (!blocks.length) return old ? { ...d, rotinas: { ...r, models: others } } : d;
  const model: DayModel = old
    ? { ...old, name: ev.name, blocks, evento: evId, off: !!ev.pause }
    : { id: mid, name: ev.name, color: '#a78bfa', base: false, blocks, hideHabits: [], nights: [], nightAt: NIGHT_AT, evento: evId, off: !!ev.pause };
  if (old && JSON.stringify(old) === JSON.stringify(model)) return d;
  return { ...d, rotinas: { ...r, models: old ? r.models.map((m) => (m.id === mid ? model : m)) : [...r.models, model] } };
}

/**
 * Liga ou desliga o modelo (evento pausado). Ao religar, esquece o que a rotina já tinha criado hoje para os blocos dele,
 * para as tarefas e o compromisso de hoje voltarem (a pausa tinha tirado as abertas).
 */
export function setModelOff(d: AppData, mid: string, off: boolean, today: string): AppData {
  const r = d.rotinas;
  const m = r.models.find((x) => x.id === mid);
  if (!m || !!m.off === off) return d;
  const models = r.models.map((x) => (x.id === mid ? (off ? { ...x, off: true } : withoutOff(x)) : x));
  let made = r.made;
  if (!off && r.made[today]) {
    const keys = new Set([...m.blocks, ...m.nights.flatMap((n) => n.blocks)].map((b) => markKey(b.id)));
    const left = r.made[today].filter((k) => !keys.has(k.slice(2).split('/')[0]));
    made = left.length ? { ...r.made, [today]: left } : Object.fromEntries(Object.entries(r.made).filter(([day]) => day !== today));
  }
  return { ...d, rotinas: { ...r, models, made } };
}

function withoutOff(m: DayModel): DayModel {
  const { off: _off, ...rest } = m;
  return rest;
}
