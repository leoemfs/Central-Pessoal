/**
 * E81, pacote 2D: regras do widget "Rotina de agora" do Início, em P, M e G (era o cartão fixo do topo).
 * Sem rotina no dia (sem modelo, dia livre ou pulado): nulo, e o widget some da grade.
 */
import type { AppData, BlockMark, NightOption } from './types.ts';
import {
  askNight, blocksFor, blockTime, conflictsFor, currentBlock, dayCount, FREE_ID, isAnytime, isOptional, markOf, modelFor, outsideFor, outsideSoon, toMin,
  type Conflict, type DayBlock, type OutsideBlock,
} from './rotinas.ts';

type Count = { done: number; skipped: number; total: number };

export interface RoutineDayView {
  /** agora = há um bloco acontecendo · proximo = tempo livre até o próximo · fim = blocos com horário encerrados. */
  kind: 'agora' | 'proximo' | 'fim';
  count: Count;
  cur?: DayBlock;
  mark?: BlockMark;
  optional: boolean;
  /** Minutos que faltam no bloco de agora e quanto já passou (0 a 100). */
  left: number;
  pct: number;
  /** Blocos com horário que ainda vão começar. */
  later: DayBlock[];
  /** Minutos até o próximo bloco. */
  wait: number;
  /** "Quando der" ainda sem marcar. */
  anytime: DayBlock[];
  /** Compromisso de fora acontecendo ou começando em menos de 30 min. */
  soon?: OutsideBlock;
  /** O compromisso cai em cima do bloco de agora (pede Ajustar). */
  clash?: Conflict;
}

export type RoutineView = RoutineDayView | { kind: 'noite'; count: Count; nights: NightOption[] };

export function routineView(d: Pick<AppData, 'rotinas' | 'events' | 'health'>, day: string, now: number): RoutineView | null {
  const r = d.rotinas;
  const model = modelFor(r, day);
  const count = dayCount(r, day);
  if (model && askNight(r, day, now)) return { kind: 'noite', count, nights: model.nights };
  const blocks = blocksFor(r, day);
  if (!blocks.length) return null;
  const cur = currentBlock(blocks, now);
  const later = blocks.filter((b) => !isAnytime(b) && toMin(b.start) > now && b !== cur && !markOf(r, day, b.id));
  const time = cur ? blockTime(cur, now) : { left: 0, pct: 0 };
  const soon = model?.id === FREE_ID ? [] : outsideSoon(outsideFor(d, day), now);
  const clash = cur ? conflictsFor([cur], soon, r.marks[day])[0] : undefined;
  return {
    kind: cur ? 'agora' : later.length ? 'proximo' : 'fim',
    count,
    cur,
    mark: cur && markOf(r, day, cur.id),
    optional: !!cur && isOptional(r, day, cur),
    left: time.left,
    pct: time.pct,
    later,
    wait: later.length ? toMin(later[0].start) - now : 0,
    anytime: blocks.filter((b) => isAnytime(b) && b !== cur && !markOf(r, day, b.id)),
    soon: clash?.outside ?? soon[0],
    clash,
  };
}
