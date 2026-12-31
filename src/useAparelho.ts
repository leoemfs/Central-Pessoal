import { useSyncExternalStore } from 'react';

/** E111: o grupo deste aparelho é o Computador? (Mouse; o mesmo critério de `toque.ts`: o dedo é celular ou tablet.) */
const mq = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(pointer: coarse)') : null;
export const noComputador = (): boolean => !!mq && !mq.matches;

export function useComputador(): boolean {
  return useSyncExternalStore(
    (cb) => {
      mq?.addEventListener('change', cb);
      return () => mq?.removeEventListener('change', cb);
    },
    noComputador,
    () => false,
  );
}
