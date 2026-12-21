/**
 * N21C: trava de sobrecarga. Regras puras, sem interface.
 * - A carga soma 1 ponto por compromisso ativo: hábito (fora a base sono e água), rotina em uso na semana,
 *   desafio "uma vez" ainda aberto e evento ativo (os próprios e a Metamorfose Ativa). O que está pausado não conta.
 * - Limite: 10 pontos. Passar dele trava só o que **aumenta** a carga (pôr peça, criar ou religar evento,
 *   aceitar desafio); trocar peça, tirar ou pausar nunca trava.
 * - A trava mostra "pause algo antes" com a lista do que dá para pausar (base na carga da Metamorfose, N13).
 */
import type { AppData } from './types.ts';
import { currentItems } from './metaProposta.ts';
import { currentEdition } from './metamorfose.ts';
import { metaModelId } from './metaDesafios.ts';
import { pauseHabit } from './habits.ts';
import { setEventoPaused, setMetaPaused } from './eventos.ts';

export const CARGA_LIMIT = 10;

export type CargaKind = 'evento' | 'rotina' | 'desafio' | 'habito';

export interface CargaItem {
  /** Id do hábito, do evento, do modelo de rotina ou da tarefa. A Metamorfose usa "meta:<id>". */
  id: string;
  kind: CargaKind;
  name: string;
  note: string;
  /** Dá para pausar direto daqui (hábito "parar de", rotina e tarefa não). */
  canPause: boolean;
  /** Ordem para sugerir pausa dentro do grupo: menor = pausa primeiro. */
  score: number;
}

const ORDER: Record<CargaKind, number> = { evento: 0, rotina: 1, desafio: 2, habito: 3 };

/** Tudo o que ocupa a carga hoje, já na ordem de sugestão (eventos, rotinas, desafios, hábitos). */
export function cargaItems(d: AppData, today: string): CargaItem[] {
  const out: CargaItem[] = [];
  const meta = currentEdition(d);
  const metaOn = meta?.status === 'ativa' && !meta.pause;
  // Eventos ativos.
  if (meta && metaOn) out.push({ id: `meta:${meta.id}`, kind: 'evento', name: `Metamorfose ${meta.year}`, note: 'Evento ativo', canPause: true, score: 1 });
  for (const e of d.eventos) if (!e.pause) out.push({ id: e.id, kind: 'evento', name: e.name, note: `Evento ativo · ${e.pieces.length} peça${e.pieces.length === 1 ? '' : 's'}`, canPause: true, score: 0 });
  // Rotinas em uso: modelos escolhidos na semana (sem o "Todos os dias" e sem os gerados por evento, que já contam no evento).
  const metaModels = new Set(d.metamorfoses.map((m) => metaModelId(m.year)));
  const used = [...new Set(d.rotinas.week.filter(Boolean))];
  for (const id of used) {
    const m = d.rotinas.models.find((x) => x.id === id);
    if (!m || m.base || m.evento || m.off || metaModels.has(m.id) || !m.blocks.length) continue;
    const dias = d.rotinas.week.filter((x) => x === id).length;
    out.push({ id: m.id, kind: 'rotina', name: m.name, note: `Rotina · ${dias} dia${dias === 1 ? '' : 's'} na semana`, canPause: false, score: 0 });
  }
  // Desafios "uma vez" ainda abertos (de eventos ativos e da Metamorfose ativa).
  const openTask = (id: string) => d.tasks.find((t) => t.id === id && !t.done);
  for (const e of d.eventos) {
    if (e.pause) continue;
    for (const p of e.pieces) if (p.kind === 'unico' && openTask(p.createdId)) out.push({ id: p.createdId, kind: 'desafio', name: p.text, note: `Desafio de ${e.name} · tarefa aberta`, canPause: false, score: 0 });
  }
  if (meta && metaOn) {
    for (const m of meta.monthly ?? []) if (m.kind === 'unico' && openTask(m.createdId)) out.push({ id: m.createdId, kind: 'desafio', name: m.text, note: 'Desafio da Metamorfose · tarefa aberta', canPause: false, score: 0 });
  }
  // Hábitos ativos (a mesma conta da Metamorfose, sem os ciclos de estudo).
  for (const i of currentItems(d, today)) if (i.kind === 'habito') out.push({ id: i.id, kind: 'habito', name: i.name, note: i.note, canPause: i.canPause, score: i.score });
  return out.sort((a, b) => ORDER[a.kind] - ORDER[b.kind] || a.score - b.score);
}

/** Pontos de carga (1 por item). */
export const carga = (d: AppData, today: string) => cargaItems(d, today).length;

/** A mudança passa do limite? Devolve a carga nova quando trava; null = pode. Só trava o que aumenta a carga. */
export function overload(before: AppData, after: AppData, today: string): number | null {
  const a = carga(after, today);
  return a > CARGA_LIMIT && a > carga(before, today) ? a : null;
}

/** Texto da trava. */
export const overloadText = (n: number) => `A carga ficaria em ${n} de ${CARGA_LIMIT}. Pause algo antes.`;

/** Pausa um item da lista (evento, Metamorfose ou hábito). Rotina e tarefa não pausam daqui. */
export function pauseCarga(d: AppData, item: Pick<CargaItem, 'id' | 'kind' | 'canPause'>, today: string): AppData {
  if (!item.canPause) return d;
  if (item.kind === 'evento') {
    return item.id.startsWith('meta:') ? setMetaPaused(d, item.id.slice(5), true, today) : setEventoPaused(d, item.id, true, today);
  }
  if (item.kind === 'habito') return pauseHabit(item.id, today, null)(d);
  return d;
}
