/**
 * E82: texto com formatação em Notas e no Diário.
 * - `doc` guarda a formatação (mesmo formato das páginas do Notebook).
 * - `content` continua sendo o texto simples (busca, prévias, "Transformar", caixinhas, backups antigos).
 * - Se os dois não batem (o texto mudou por fora, ex.: caixinhas ou dados antigos), vale o `content`.
 */
import type { RichNode } from './types.ts';

const isRec = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Texto de um trecho em linha (sem quebras de bloco). */
function inline(n: RichNode): string {
  if (typeof n.text === 'string') return n.text;
  if (n.type === 'hardBreak') return '\n';
  return (n.content ?? []).map(inline).join('');
}

/** Linhas de um bloco (parágrafo, título, lista, citação…). */
function lines(n: RichNode): string[] {
  switch (n.type) {
    case 'paragraph':
    case 'heading':
    case 'codeBlock':
    case 'detailsSummary':
      return inline(n).split('\n');
    case 'horizontalRule':
    case 'image':
      return [];
    // M70: o card de vídeo guarda o link no texto simples.
    case 'videoCard':
      return typeof n.attrs?.url === 'string' ? [n.attrs.url] : [];
    default:
      return (n.content ?? []).flatMap(lines);
  }
}

/** Texto simples do documento: um bloco por linha (itens de lista sem marcador). */
export function docToPlain(doc: RichNode | null | undefined): string {
  if (!doc) return '';
  return lines(doc).join('\n').replace(/\s+$/, '');
}

/** Documento a partir do texto simples: cada linha vira um parágrafo. */
export function plainToDoc(text: string): RichNode {
  const ls = text.split('\n');
  return {
    type: 'doc',
    content: ls.map((l) => (l ? { type: 'paragraph', content: [{ type: 'text', text: l }] } : { type: 'paragraph' })),
  };
}

/** O documento a abrir no editor: o guardado, se ainda bate com o texto; senão, um novo a partir do texto. */
export function docFor(content: string, doc: RichNode | null | undefined): RichNode {
  return doc && docToPlain(doc) === content.replace(/\s+$/, '') ? doc : plainToDoc(content);
}

/** Tem alguma formatação que o texto simples não guarda? (negrito, lista, realce…) */
export function hasFormat(doc: RichNode | null | undefined): boolean {
  if (!doc) return false;
  if (doc.marks?.length) return true;
  if (!['doc', 'paragraph', 'text'].includes(doc.type)) return true;
  return (doc.content ?? []).some(hasFormat);
}

/** Conferência ao abrir os dados: documento bem formado ou null. */
export function fixDoc(raw: unknown): RichNode | null {
  const ok = (x: unknown): x is RichNode => isRec(x) && typeof x.type === 'string' && (x.content === undefined || (Array.isArray(x.content) && x.content.every(ok)));
  return ok(raw) && raw.type === 'doc' ? raw : null;
}
