import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon, useBackToClose, type IconName } from './ui';
import type { MenuEntry } from './menuItems';
import { NOTE_COLORS } from './noteColors';

/**
 * E41: ações da tela que vão para o menu ⋮ da barra de cima.
 * A tela chama usePageMenu([...]); ao sair, as ações somem sozinhas.
 */
export interface PageAction extends MenuEntry {
  run: () => void;
}

const owners = new Map<number, PageAction[]>();
let snapshot: PageAction[] = [];
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => {
  snapshot = [...owners.values()].flat();
  listeners.forEach((l) => l());
};

export function usePageMenu(items: (PageAction | false | null | undefined)[]) {
  const list = items.filter((i): i is PageAction => !!i);
  const latest = useRef(list);
  latest.current = list;
  const [id] = useState(() => ++seq);
  const key = list.map((i) => `${i.id}:${i.label}`).join('|');
  useEffect(() => {
    owners.set(
      id,
      latest.current.map((i) => ({ ...i, run: () => latest.current.find((x) => x.id === i.id)?.run() })),
    );
    emit();
    return () => {
      owners.delete(id);
      emit();
    };
  }, [id, key]);
}

export function useCurrentPageMenu(): PageAction[] {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => snapshot,
  );
}

/** Botão ⋮ e a lista de opções. `tip`: mostra uma vez o balão "Mais opções aqui". */
export function PageMenuButton({ items, onPick, tip, onTipSeen, label = 'Mais opções', className = '', size }: { label?: string; className?: string; size?: number; items: MenuEntry[]; onPick: (id: string) => void; tip?: boolean; onTipSeen?: () => void }) {
  const [open, setOpen] = useState(false);
  const btn = useRef<HTMLButtonElement>(null);
  const [tipOn, setTipOn] = useState(false);
  /** Hora em que o menu fechou: o toque no ⋮ que fecha o menu não pode abri-lo de novo (C22). */
  const closedAt = useRef(0);
  const close = () => {
    closedAt.current = Date.now();
    setOpen(false);
  };
  useEffect(() => {
    if (!tip) return;
    setTipOn(true);
    const t = window.setTimeout(() => {
      setTipOn(false);
      onTipSeen?.();
    }, 6000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tip]);
  function toggle() {
    if (tipOn) {
      setTipOn(false);
      onTipSeen?.();
    }
    if (!open && Date.now() - closedAt.current < 500) return;
    setOpen((v) => !v);
  }
  /** Fecha o menu e só depois faz a ação (o voltar do menu termina antes de abrir outra tela ou janela). */
  function pick(id: string) {
    let done = false;
    const run = () => {
      if (done) return;
      done = true;
      window.removeEventListener('popstate', run);
      onPick(id);
    };
    window.addEventListener('popstate', run);
    window.setTimeout(run, 400);
    close();
  }
  return (
    <>
      <button ref={btn} type="button" className={`icon-btn page-menu-btn${open ? ' on' : ''} ${className}`} onClick={toggle} aria-label={label} aria-haspopup="menu" aria-expanded={open}>
        <Icon name="moreV" size={size} />
      </button>
      {tipOn && !open && <MenuTip anchor={btn.current} />}
      {open && <MenuPop anchor={btn.current} items={items} onPick={pick} onClose={close} />}
    </>
  );
}

/** Largura contada para o menu caber na tela. */
const WIDTH = 250;
/**
 * Embaixo do botão, alinhado pela direita dele. Se não couber até a barra de baixo (⋮ de um item da lista), abre para cima;
 * se ele sairia pela esquerda da tela (⋮ de um livro), alinha pela esquerda do botão.
 */
function place(anchor: HTMLElement | null, rows = 0) {
  const r = anchor?.getBoundingClientRect();
  if (!r) return { top: 60, right: 8 };
  const side = r.right - WIDTH >= 8 ? { right: Math.max(8, window.innerWidth - r.right) } : { left: Math.max(8, Math.min(r.left, window.innerWidth - WIDTH - 8)) };
  if (rows && r.bottom + rows * 52 + 100 > window.innerHeight && r.top > window.innerHeight / 2) return { bottom: window.innerHeight - r.top + 6, ...side };
  return { top: r.bottom + 6, ...side };
}

function MenuTip({ anchor }: { anchor: HTMLElement | null }) {
  return createPortal(
    <div className="page-menu-tip" style={place(anchor)} role="status">
      Mais opções aqui
    </div>,
    document.body,
  );
}

/** A janelinha colada no botão: fecha ao tocar fora, ao rolar, com Esc ou com o voltar do celular. */
function Pop({ anchor, rows = 0, className = '', onClose, children, ...aria }: { anchor: HTMLElement | null; rows?: number; className?: string; onClose: () => void; children: ReactNode; role: string; 'aria-label'?: string }) {
  useBackToClose(onClose);
  // Fecha ao encostar o dedo fora (inclusive começando a rolar) e ao rolar a página.
  useEffect(() => {
    let y0 = window.scrollY;
    let h0 = window.innerHeight;
    const onScroll = () => {
      // O teclado fechando muda a altura da página e a empurra: não foi o dedo que rolou.
      if (window.innerHeight !== h0) {
        h0 = window.innerHeight;
        y0 = window.scrollY;
      }
      if (Math.abs(window.scrollY - y0) > 24) onClose();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return createPortal(
    <>
      <div
        className="page-menu-shade"
        onPointerDown={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={onClose}
      />
      <div className={`page-menu ${className}`} style={place(anchor, rows)} onKeyDown={(e) => e.key === 'Escape' && onClose()} {...aria}>
        {children}
      </div>
    </>,
    document.body,
  );
}

function MenuPop({ anchor, items, onPick, onClose }: { anchor: HTMLElement | null; items: MenuEntry[]; onPick: (id: string) => void; onClose: () => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  return (
    <Pop anchor={anchor} rows={items.length} onClose={onClose} role="menu">
      {items.map((it, i) => (
        <button key={it.id} ref={i === 0 ? first : undefined} type="button" role="menuitem" className={it.search ? 'search' : it.danger ? 'danger' : undefined} onClick={() => onPick(it.id)}>
          {it.icon && <Icon name={it.icon as IconName} size={18} />}
          <span>{it.label}</span>
        </button>
      ))}
    </Pop>
  );
}

/** M85: as bolinhas de cor num menu pequeno, colado no botão (⋮ da nota e barra de notas marcadas). */
export function ColorPop({ anchor, value, onPick, onClose }: { anchor: HTMLElement | null; value: string | null; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <Pop anchor={anchor} rows={2} className="color-pop" onClose={onClose} role="radiogroup" aria-label="Cor do cartão">
      {[{ id: '', name: 'Sem cor' }, ...NOTE_COLORS].map((c) => (
        <button key={c.id || '_none'} type="button" role="radio" aria-checked={value === c.id} aria-label={c.name} title={c.name} className={`color-dot${c.id ? ` nc-${c.id}` : ' none'}${value === c.id ? ' on' : ''}`} onClick={() => onPick(c.id)}>
          {!c.id ? <Icon name="x" size={18} /> : value === c.id && <Icon name="check" size={18} />}
        </button>
      ))}
    </Pop>
  );
}
