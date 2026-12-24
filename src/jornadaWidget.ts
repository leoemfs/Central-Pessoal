/**
 * E81 (pacote 6A): regras do widget Jornada do Início (nível, missão do dia e baús), em P, M e G.
 * Cumprir uma missão daqui é a mesma regra do módulo de onde ela vem (e do sino: o aviso some), sempre com Desfazer.
 */
import type { AppData } from './types.ts';
import { isFreeDay } from './diaLivre.ts';
import { finishTask, reopenTask } from './agendaWidgets.ts';
import { payBill, saveNow, undoSave, unpayBill } from './finWidgets.ts';
import { restoreHabit, tapHabit } from './nucleoWidgets.ts';
import { blocksFor, markBlock } from './rotinas.ts';
import { missionsToday, type Mission } from './jornada/missions.ts';
import { homeCard, type HomeCard } from './jornada/rules.ts';

export interface JourneyDay {
  card: HomeCard;
  /** Dia livre: sem missões. */
  free: boolean;
  missions: Mission[];
  done: number;
  /** A próxima por fazer que dá para resolver daqui. */
  next: Mission | null;
}

/**
 * O dia da Jornada para o widget; `null` = a Jornada não aparece no Início (não desbloqueada ou não escolhida).
 * `full` = dados inteiros (o nível conta tudo); `d` = sem os módulos trancados, para o nome das missões não vazar.
 */
export function journeyDay(full: AppData, d: AppData, today: string): JourneyDay | null {
  const card = homeCard(full, today);
  if (!card) return null;
  const missions = card.ready ? missionsToday(d, today) : [];
  return {
    card,
    free: isFreeDay(d, today),
    missions,
    done: missions.filter((m) => m.done).length,
    next: missions.find((m) => !m.done && m.action.type !== 'none') ?? null,
  };
}

/** As `max` missões que aparecem na lista: as por fazer têm preferência, na ordem do dia. */
export function shownMissions(list: Mission[], max: number): Mission[] {
  const pick = new Set([...list.filter((m) => !m.done), ...list.filter((m) => m.done)].slice(0, max));
  return list.filter((m) => pick.has(m));
}

type Up = (d: AppData) => AppData;
export type MissionTap = { label: string; run: Up; undo: Up } | { label: string; to: string };

/** O que o botão da missão faz (com o Desfazer) ou para onde ela leva. */
export function missionTap(d: AppData, m: Mission, today: string): MissionTap | null {
  const a = m.action;
  if (m.done || a.type === 'none') return null;
  if (a.type === 'go') return { label: m.kind === 'diario' ? 'Escrever' : 'Abrir', to: a.to };
  if (a.type === 'habit') {
    const h = d.habits.find((x) => x.id === a.id);
    return h ? { label: 'Fiz', run: (x) => tapHabit(x, a.id, today), undo: (x) => restoreHabit(x, h) } : null;
  }
  if (a.type === 'task') return { label: 'Feita', run: (x) => finishTask(x, a.id), undo: (x) => reopenTask(x, a.id) };
  if (a.type === 'bill') return { label: 'Paguei', run: (x) => payBill(x, a.id, today), undo: (x) => unpayBill(x, a.id) };
  if (a.type === 'box') {
    const b = d.boxes.find((x) => x.id === a.id);
    return b ? { label: 'Guardei', run: (x) => saveNow(x, a.id, today), undo: undoSave(b) } : null;
  }
  const b = blocksFor(d.rotinas, today).find((x) => x.id === a.id);
  return b ? { label: 'Feito', run: markBlock(today, b, 'feito'), undo: markBlock(today, b, undefined) } : null;
}
