/**
 * N20B: "Virar desafio" dos métodos do Crescer. Regras puras, sem interface.
 * - As peças vêm do banco único (`metaChallenges`): vale o texto que a pessoa editou lá; o que falta usa a sugestão do app
 *   e entra no banco ao aceitar.
 * - Aceitar cria um evento próprio com o nome do método (`Evento.metodo`) e as peças marcadas, numa mudança só, para a
 *   trava de carga conferir tudo junto.
 */
import type { AppData, Evento, MetaChallenge } from './types.ts';
import type { Metodo } from './metodos.ts';
import { DEFAULT_CHALLENGES } from './metaDesafios.ts';
import { addPiece, createEvento, eventoDay } from './eventos.ts';
import { uid } from './utils.ts';

const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export interface PecaPronta {
  desafio: MetaChallenge;
  /** Já tem um hábito (não arquivado) ou uma tarefa aberta com o mesmo nome. */
  repetida: boolean;
  /** Vem marcada ao abrir a janela. */
  marcada: boolean;
}

/** Peças do método, na ordem dele. Repetida vem desmarcada. */
export function pecasDoMetodo(d: Pick<AppData, 'metaChallenges' | 'habits' | 'tasks'>, m: Metodo): PecaPronta[] {
  return m.pecas.flatMap((p) => {
    const desafio = d.metaChallenges.find((c) => c.id === p.desafio) ?? DEFAULT_CHALLENGES.find((c) => c.id === p.desafio);
    if (!desafio) return [];
    const nome = plain(desafio.text);
    const repetida = desafio.kind === 'unico'
      ? d.tasks.some((t) => !t.done && plain(t.title) === nome)
      : d.habits.some((h) => !h.archivedAt && plain(h.name) === nome);
    return [{ desafio, repetida, marcada: p.marcada && !repetida }];
  });
}

/** Aceita: evento do método + peças marcadas; as que não estavam no banco entram nele. Sem peça, nada muda. */
export function acceptMetodo(d: AppData, m: Metodo, desafioIds: string[], days: number | null, today: string, evId: string = uid()): AppData {
  const list = pecasDoMetodo(d, m).map((p) => p.desafio).filter((c) => desafioIds.includes(c.id));
  if (!list.length) return d;
  const novos = list.filter((c) => !d.metaChallenges.some((x) => x.id === c.id));
  let next = createEvento(d, m.nome, days, today, evId);
  next = {
    ...next,
    eventos: next.eventos.map((e) => (e.id === evId ? { ...e, metodo: m.id } : e)),
    metaChallenges: novos.length ? [...next.metaChallenges, ...novos.map((c) => ({ ...c }))] : next.metaChallenges,
  };
  return list.reduce((acc, c) => addPiece(acc, evId, c, today), next);
}

export type MetodoSituacao = 'aplicando' | 'pausado' | 'terminou';

/** O evento de um método que mais importa: ativo, depois pausado, depois o último que terminou. null = nunca virou desafio. */
export function eventoDoMetodo(d: Pick<AppData, 'eventos'>, metodoId: string, today: string): { ev: Evento; situacao: MetodoSituacao } | null {
  const ORDER: MetodoSituacao[] = ['aplicando', 'pausado', 'terminou'];
  const list = d.eventos
    .filter((e) => e.metodo === metodoId)
    .map((ev) => ({ ev, situacao: (eventoDay(ev, today).over ? 'terminou' : ev.pause ? 'pausado' : 'aplicando') as MetodoSituacao }));
  list.sort((a, b) => ORDER.indexOf(a.situacao) - ORDER.indexOf(b.situacao) || b.ev.startedAt.localeCompare(a.ev.startedAt));
  return list[0] ?? null;
}

/** "Dia 8 de 21 · 2 desafios" (ou "Pausado", "Terminou"). */
export function metodoResumo(r: { ev: Evento; situacao: MetodoSituacao }, today: string): string {
  const dia = eventoDay(r.ev, today);
  const n = r.ev.pieces.length;
  const quando = r.situacao === 'pausado' ? 'Pausado' : r.situacao === 'terminou' ? `Terminou: ${dia.of} dias` : dia.of ? `Dia ${dia.day} de ${dia.of}` : `Dia ${dia.day}`;
  return `${quando} · ${n} desafio${n === 1 ? '' : 's'}`;
}
