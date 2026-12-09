import { useState, useSyncExternalStore, type DragEvent } from 'react';
import { Icon } from './ui';

/**
 * E73: arrastar cartões com o mouse (só no computador) entre o Início e a coluna "Sempre à vista",
 * e reordenar arrastando. Quem arrasta é a alça ⋮⋮ (aparece ao passar o mouse); o cartão inteiro vai junto na imagem.
 */
export type DragFrom = 'inicio' | 'coluna';
export interface Dragging {
  id: string;
  from: DragFrom;
  /** Já saiu do lugar (o cartão fica apagado só depois que o navegador "fotografa" a imagem do arrasto). */
  lifted?: boolean;
}

let current: Dragging | null = null;
const listeners = new Set<() => void>();
const set = (next: Dragging | null) => {
  current = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** O cartão sendo arrastado agora (ou nada). */
export function useDragging(): Dragging | null {
  return useSyncExternalStore(subscribe, () => current, () => null);
}

/** Alça ⋮⋮ do cartão: começa o arrasto. */
export function DragGrip({ id, from, label }: { id: string; from: DragFrom; label: string }) {
  const start = (e: DragEvent<HTMLSpanElement>) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
    const slot = e.currentTarget.parentElement;
    if (slot) e.dataTransfer.setDragImage(slot, 24, 20);
    set({ id, from });
    // Espera o navegador "fotografar" o cartão antes de apagá-lo no lugar.
    window.setTimeout(() => current?.id === id && set({ id, from, lifted: true }), 0);
  };
  return (
    <span className="drag-grip" draggable onDragStart={start} onDragEnd={() => set(null)} title={`Arrastar ${label}`} aria-hidden="true">
      <Icon name="grip" size={16} />
    </span>
  );
}

/**
 * Lugares onde se pode soltar (cada um com um nome: o id do cartão de baixo, ou "fim").
 * `accept` diz se o cartão arrastado pode cair aqui; `onDrop` recebe o cartão e o lugar.
 */
export function useDrop(accept: (d: Dragging) => boolean, onDrop: (d: Dragging, target: string) => void) {
  const dragging = useDragging();
  const [over, setOver] = useState<string | null>(null);
  const ok = !!dragging && accept(dragging);
  const props = (target: string) => ({
    onDragOver: (e: DragEvent) => {
      if (!ok) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (over !== target) setOver(target);
    },
    onDragLeave: (e: DragEvent) => {
      if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node | null)) setOver((o) => (o === target ? null : o));
    },
    onDrop: (e: DragEvent) => {
      if (!ok || !dragging) return;
      e.preventDefault();
      setOver(null);
      set(null);
      onDrop(dragging, target);
    },
  });
  return { dragging, ok, over: ok ? over : null, props };
}
