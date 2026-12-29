import { useSyncExternalStore } from 'react';

/** E35.2: largura a partir da qual aparece a coluna "Sempre à vista" no computador (igual ao CSS). */
export const WIDE_QUERY = '(min-width: 1280px)';

const mq = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(WIDE_QUERY) : null);

function subscribe(cb: () => void) {
  const m = mq();
  if (!m) return () => {};
  m.addEventListener('change', cb);
  return () => m.removeEventListener('change', cb);
}

/** Verdadeiro quando a janela é larga o bastante para a coluna da direita. */
export function useWideScreen(): boolean {
  return useSyncExternalStore(subscribe, () => mq()?.matches ?? false, () => false);
}

/** E41: computador (barra lateral, sem a barra de cima do celular). Igual ao CSS (900 px). */
const deskMq = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 900px)') : null);

/** O mesmo que `useDesktop`, fora de um componente. */
export const deskNow = () => deskMq()?.matches ?? false;
export function useDesktop(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = deskMq();
      if (!m) return () => {};
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => deskMq()?.matches ?? false,
    () => false,
  );
}

/** E87: a partir daqui a coluna da direita mostra as Notificações (tablet deitado e computador). Igual ao CSS (1000 px). */
const colMq = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 1000px)') : null);
export function useNoticeColumn(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = colMq();
      if (!m) return () => {};
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => colMq()?.matches ?? false,
    () => false,
  );
}

/** E93 (parte 4): telas cheias em dois lados, no tablet deitado e no computador. Igual ao CSS ("telas cheias em dois lados"); o celular deitado fica de fora. */
const twoMq = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(min-width: 900px) and (min-height: 500px), (min-width: 1000px)') : null);
export function useTwoSides(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = twoMq();
      if (!m) return () => {};
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => twoMq()?.matches ?? false,
    () => false,
  );
}

/**
 * E72: no computador, o sino e o ⋮ do Início ficam na linha do "Bom dia" (sem a faixa vazia de cima).
 * O Início marca o lugar (`setHeadSlot`) e a moldura do app desenha os botões lá dentro.
 */
let headSlot: HTMLElement | null = null;
const slotListeners = new Set<() => void>();
export function setHeadSlot(el: HTMLElement | null) {
  if (headSlot === el) return;
  headSlot = el;
  slotListeners.forEach((l) => l());
}
export function useHeadSlot(): HTMLElement | null {
  return useSyncExternalStore(
    (cb) => {
      slotListeners.add(cb);
      return () => slotListeners.delete(cb);
    },
    () => headSlot,
    () => null,
  );
}
