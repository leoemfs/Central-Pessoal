/**
 * M78: índice flutuante do Notebook. Regras puras: os títulos do texto (tirados do `doc` da página, sem campo novo)
 * e as páginas que aparecem na lista. A tela fica em `src/modules/estudos/Indice.tsx`.
 */
import type { RichNode, StudyNotebook, StudyPage } from './types.ts';

export interface DocHeading {
  text: string;
  /** Recuo: 0 para o maior título usado na página, 1 e 2 para os de dentro. */
  depth: number;
}

const plain = (n: RichNode): string => (typeof n.text === 'string' ? n.text : n.type === 'hardBreak' ? ' ' : (n.content ?? []).map(plain).join(''));

/**
 * Títulos 1 a 3 na ordem do texto, inclusive os de dentro de alternantes e listas. Título vazio não entra.
 * A posição na lista é a mesma do título na tela: é por ela (e não pelo nome) que o app pula até o trecho.
 */
export function docHeadings(doc: RichNode | null | undefined): DocHeading[] {
  const found: { text: string; level: number }[] = [];
  const walk = (n: RichNode) => {
    if (n.type === 'heading') {
      const text = plain(n).replace(/\s+/g, ' ').trim();
      const level = Number(n.attrs?.level);
      if (text) found.push({ text, level: level >= 1 && level <= 3 ? level : 1 });
      return;
    }
    n.content?.forEach(walk);
  };
  if (doc) walk(doc);
  const top = Math.min(...found.map((h) => h.level));
  return found.map((h) => ({ text: h.text, depth: h.level - top }));
}

/** Até aqui o índice mostra todas as subpáginas; acima disso (cursos), só as da página principal aberta. */
export const INDEX_ALL = 15;

export interface IndexRow {
  page: StudyPage;
  depth: 0 | 1;
  /** Subpáginas que ficaram recolhidas (abrem ao entrar na página). */
  hidden: number;
}

/** Páginas do notebook na ordem de leitura, com as subpáginas recuadas. */
export function indexRows(nb: Pick<StudyNotebook, 'pages'>, openId: string): IndexRow[] {
  const open = nb.pages.find((p) => p.id === openId);
  const branch = open?.parentId ?? open?.id;
  const all = nb.pages.length <= INDEX_ALL;
  return nb.pages
    .filter((p) => !p.parentId)
    .flatMap((p): IndexRow[] => {
      const kids = nb.pages.filter((x) => x.parentId === p.id);
      const show = all || p.id === branch;
      return [{ page: p, depth: 0, hidden: show ? 0 : kids.length }, ...(show ? kids.map((k): IndexRow => ({ page: k, depth: 1, hidden: 0 })) : [])];
    });
}

/**
 * Onde estou: o último título que já passou da linha de leitura. `tops` = altura de cada título na tela
 * (null = escondido num alternante fechado). -1 = antes do primeiro título.
 */
export function currentHeading(tops: (number | null)[], line: number): number {
  let at = -1;
  tops.forEach((t, i) => {
    if (t !== null && t <= line) at = i;
  });
  return at;
}
