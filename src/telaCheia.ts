import { useEffect, type RefObject } from 'react';

/** O que a nota (M85) e o registro do Diário (E97) em tela cheia têm em comum, no celular. */

/** C36: aqui a barra de edição só aparece digitando (igual ao CSS); sem digitar, o que é dela fica no ⋮. */
export const barHides = () => window.matchMedia('(max-width: 899px) and (pointer: coarse)').matches;

/** A faixa do relógio do celular acompanha a cor da tela (`cor`: id de NOTE_COLORS, '' = sem cor). */
export function useCorDoRelogio(tela: RefObject<HTMLElement | null>, ligado: boolean, cor: string) {
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!ligado || !meta || !tela.current) return;
    const was = meta.getAttribute('content') ?? '#000000';
    const css = getComputedStyle(tela.current);
    // Direto da cor escolhida: enquanto a tela cresce, o fundo ainda está mudando.
    meta.setAttribute('content', css.getPropertyValue(cor ? '--nc-bg' : '--bg').trim() || css.backgroundColor);
    return () => meta.setAttribute('content', was);
  }, [tela, ligado, cor]);
}

/** Tocar no espaço vazio embaixo do texto continua a escrever no fim dele. */
export function escreverNoFim(tela: Element) {
  const text = tela.querySelector<HTMLElement>('.ed-content[contenteditable="true"]');
  const range = window.getSelection();
  if (!text || !range) return;
  text.focus();
  range.selectAllChildren(text);
  range.collapseToEnd();
}
