import { useCallback, useRef } from 'react';
import { swipeAxis, swipeDirection } from './swipe';

/** Marca no evento que um elemento de dentro já cuida do gesto (o de fora não troca o mês de novo). */
const CLAIMED = Symbol('swipe-month');

/**
 * E45: arrastar o elemento para o lado troca o mês (esquerda = próximo, direita = anterior).
 * O elemento acompanha o dedo; soltando no meio do caminho, volta para o lugar.
 * Devolve um `ref` para pôr no elemento (funciona também em elemento que aparece depois, como numa aba).
 */
export function useSwipeMonth(onPrev: () => void, onNext: () => void) {
  const prev = useRef(onPrev);
  const next = useRef(onNext);
  prev.current = onPrev;
  next.current = onNext;
  return useCallback((el: HTMLElement | null) => {
    if (!el) return;
    el.style.touchAction = 'pan-y';
    // A troca de aba por deslize (Segmented) não age aqui: aqui o deslize troca o mês.
    el.setAttribute('data-noswipe', '');
    let x0 = 0;
    let y0 = 0;
    let id: number | null = null;
    let axis: boolean | null = null;
    let moved = false;
    const reset = () => {
      el.style.transition = 'transform 0.2s ease, opacity 0.2s ease';
      el.style.transform = '';
      el.style.opacity = '';
    };
    const down = (e: PointerEvent) => {
      const ev = e as PointerEvent & { [CLAIMED]?: boolean };
      if (ev[CLAIMED] || (e.pointerType === 'mouse' && e.button !== 0)) return;
      // Fileiras que rolam para o lado e campos de texto cuidam do próprio gesto.
      if ((e.target as Element).closest('input, textarea, select, .chips, .segmented.scroll')) return;
      ev[CLAIMED] = true;
      id = e.pointerId;
      x0 = e.clientX;
      y0 = e.clientY;
      axis = null;
      moved = false;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      const dy = e.clientY - y0;
      if (axis === null) axis = swipeAxis(dx, dy);
      if (!axis) return;
      moved = true;
      el.style.transition = 'none';
      el.style.transform = `translateX(${dx * 0.5}px)`;
      el.style.opacity = String(Math.max(0.5, 1 - Math.abs(dx) / 500));
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      if (!moved) return;
      const dir = swipeDirection(e.clientX - x0, e.clientY - y0);
      reset();
      if (dir === 1) next.current();
      else if (dir === -1) prev.current();
    };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      if (moved) reset();
    };
    // Depois de arrastar, soltar o dedo em cima de um dia não abre aquele dia.
    const click = (e: MouseEvent) => {
      if (!moved) return;
      moved = false;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    el.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      el.removeEventListener('click', click, true);
      el.style.touchAction = '';
      el.removeAttribute('data-noswipe');
    };
  }, []);
}
