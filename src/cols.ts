/**
 * E88 parte 3: telas de módulo em 2 colunas, em telas grandes.
 * Cada cartão, na ordem da tela (a de Personalizar cartões), entra na coluna mais curta.
 */
export interface ColItem {
  /** Ocupa as 2 colunas (título de parte, texto solto, faixa de edição). */
  full: boolean;
  /** Altura em pixels. */
  h: number;
  /** Coluna fixa, no modo texto e apoio (E93): 0 = conteúdo, 1 = apoio. */
  pin?: 0 | 1;
}
export interface ColSpot {
  col: 0 | 1 | 'full';
  top: number;
}

/** Os que ficam na largura toda: os marcados e o cartão sozinho entre dois deles (meia tela vazia fica estranho). */
export function widen(full: boolean[]): boolean[] {
  return full.map((f, i) => f || ((i === 0 || full[i - 1]) && (i === full.length - 1 || full[i + 1])));
}

/** `keep`: colunas já escolhidas (abrir ou encolher um cartão não faz os outros trocarem de lado). */
export function placeCols(items: ColItem[], gap: number, keep?: ColSpot['col'][]): { spots: ColSpot[]; height: number } {
  const end = [0, 0];
  const spots = items.map((it, i): ColSpot => {
    if (it.full) {
      const top = Math.max(end[0], end[1]);
      end[0] = end[1] = top + it.h + gap;
      return { col: 'full', top };
    }
    const kept = keep?.[i];
    const col = it.pin ?? (kept === 0 || kept === 1 ? kept : end[1] < end[0] ? 1 : 0);
    const top = end[col];
    end[col] = top + it.h + gap;
    return { col, top };
  });
  return { spots, height: Math.max(0, Math.max(end[0], end[1]) - gap) };
}

/**
 * E108: a lista comprida da tela desce para baixo dos cartões pequenos do mesmo trecho (o trecho acaba no próximo item da largura toda).
 * Devolve a ordem de colocar os itens; a ordem no código (a do celular) não muda.
 */
export function sinkLists(full: boolean[], list: boolean[]): number[] {
  const out: number[] = [];
  let held: number[] = [];
  full.forEach((f, i) => {
    if (list[i]) return void held.push(i);
    if (f) {
      out.push(...held);
      held = [];
    }
    out.push(i);
  });
  return [...out, ...held];
}

/** Título de parte e nota de apoio (`head`) andam colados ao cartão que vem depois: cada grupo ocupa um lugar só (E89). */
export function groupHeads(head: boolean[]): number[][] {
  const out: number[][] = [];
  head.forEach((_, i) => {
    if (i > 0 && head[i - 1]) out[out.length - 1].push(i);
    else out.push([i]);
  });
  return out;
}
