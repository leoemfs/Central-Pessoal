import { useSyncExternalStore } from 'react';

/** O modo Vidro (Texturas avançadas, E78) está ligado? O `App` avisa; as peças de `ui.tsx`, que não leem os dados, perguntam aqui. */
let ligado = false;
const ouvintes = new Set<() => void>();

export function avisarVidro(v: boolean) {
  if (v === ligado) return;
  ligado = v;
  ouvintes.forEach((o) => o());
}

export function useVidro(): boolean {
  return useSyncExternalStore(
    (o) => {
      ouvintes.add(o);
      return () => ouvintes.delete(o);
    },
    () => ligado,
    () => false,
  );
}
