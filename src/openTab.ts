import { useEffect, useRef, useSyncExternalStore } from 'react';

/**
 * E62: a aba aberta na tela (as abas do módulo, `Segmented` com `swipe`), para a barra de baixo marcar
 * a parte certa (ex.: Cartões, dentro de Contas) e voltar à primeira aba.
 */
interface Tabs {
  value: string;
  first: () => void;
}
let current: Tabs | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export function usePublishTab(on: boolean, value: string, first: () => void) {
  const latest = useRef(first);
  latest.current = first;
  useEffect(() => {
    if (!on) return;
    const mine: Tabs = { value, first: () => latest.current() };
    current = mine;
    emit();
    return () => {
      if (current !== mine) return;
      current = null;
      emit();
    };
  }, [on, value]);
}

export function useOpenTab(): string | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current?.value ?? null,
  );
}

/** Volta à primeira aba da tela. */
export const firstTab = () => current?.first();
