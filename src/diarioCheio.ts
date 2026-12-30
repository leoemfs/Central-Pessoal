import type { JournalEntry } from './types';

/**
 * E97 parte 3: o registro do Diário em tela cheia (só no celular), escrito como a nota. Sair guarda sozinho, então
 * estas regras dizem o que é um registro vazio (não é criado) e se algo mudou mesmo (abrir e sair não grava nada).
 */

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const dois = (n: number) => String(n).padStart(2, '0');

/** A data apagadinha ao lado da seta: "30 de dez · 21:40"; de outro ano, "30/12/2025 · 21:40". */
export function dataDoTopo(iso: string, agora: Date): string {
  const d = new Date(iso);
  const hora = `${dois(d.getHours())}:${dois(d.getMinutes())}`;
  if (d.getFullYear() === agora.getFullYear()) return `${d.getDate()} de ${MESES[d.getMonth()]} · ${hora}`;
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} · ${hora}`;
}

/** Dia e hora dos campos em ISO. Sem mudança (ou com o dia apagado), vale o de antes, com os segundos dele. */
export function quandoFoi(antes: string, dia: string, hora: string): string {
  const d = new Date(antes);
  const mesmoDia = dia === `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
  if (!dia || (mesmoDia && hora === `${dois(d.getHours())}:${dois(d.getMinutes())}`)) return antes;
  const novo = new Date(`${dia}T${hora || '00:00'}:00`);
  return Number.isNaN(novo.getTime()) ? antes : novo.toISOString();
}

/** Nada escrito, sem foto nem áudio. Tocar na pergunta do dia (que vira o título) e sair também não conta. */
export function registroVazio(e: Pick<JournalEntry, 'title' | 'summary' | 'content' | 'photos' | 'audios' | 'prompt'>): boolean {
  const titulo = e.title.trim();
  return (!titulo || titulo === e.prompt) && !e.summary.trim() && !e.content.trim() && !e.photos.length && !e.audios?.length;
}

const ids = (x: { id: string }[] | undefined) => (x ?? []).map((i) => i.id).join();

/** O registro mudou? (sem contar a data da última alteração) */
export function registroMudou(a: JournalEntry, b: JournalEntry): boolean {
  return (
    a.createdAt !== b.createdAt ||
    a.title !== b.title ||
    a.summary !== b.summary ||
    a.content !== b.content ||
    a.tag !== b.tag ||
    (a.prompt ?? '') !== (b.prompt ?? '') ||
    (a.color ?? '') !== (b.color ?? '') ||
    ids(a.photos) !== ids(b.photos) ||
    ids(a.audios) !== ids(b.audios) ||
    (a.people ?? []).join() !== (b.people ?? []).join() ||
    JSON.stringify(a.doc ?? null) !== JSON.stringify(b.doc ?? null)
  );
}
