import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icon, useBackToClose, type IconName } from './ui';
import type { MenuEntry } from './menuItems';
import { NOTE_COLORS } from './noteColors';
import { isEditable } from './keyboard';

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
const WIDTH = 260;
const EASE = 'cubic-bezier(.2,0,0,1)';
/**
 * Embaixo do botão, alinhado pela direita dele. Se não couber até a barra de baixo (⋮ de um item da lista), abre para cima;
 * se ele sairia pela esquerda da tela (⋮ de um livro), alinha pela esquerda do botão.
 * E95: aberto por um ícone de uma barra (`data-pop-bar`: a da nota ou a das marcadas), encosta sempre no canto direito dela,
 * o mesmo lugar do ⋮; só o crescer parte do ícone tocado. `up`: mantém o lado escolhido ao abrir.
 */
function place(anchor: HTMLElement | null, rows = 0, up?: boolean): CSSProperties {
  const r = anchor?.getBoundingClientRect();
  if (!anchor || !r) return { top: 60, right: 8 };
  const W = window.innerWidth;
  const H = window.innerHeight;
  const bar = anchor.closest('[data-pop-bar]')?.getBoundingClientRect();
  const mid = r.left + r.width / 2;
  let side: CSSProperties;
  let from: string;
  if (bar || r.right - WIDTH >= 8) {
    const right = Math.max(8, W - (bar ?? r).right);
    side = { right };
    from = `calc(100% - ${W - right - mid}px)`;
  } else {
    const left = Math.max(8, Math.min(r.left, W - WIDTH - 8));
    side = { left };
    from = `${mid - left}px`;
  }
  if (up ?? (!!rows && r.bottom + rows * 48 + 100 > H && r.top > H / 2)) return { bottom: H - r.top + 6, maxHeight: r.top - 14, transformOrigin: `${from} 100%`, ...side };
  return { top: r.bottom + 6, maxHeight: H - r.bottom - 14, transformOrigin: `${from} 0`, ...side };
}

function MenuTip({ anchor }: { anchor: HTMLElement | null }) {
  const { maxHeight: _h, transformOrigin: _o, ...style } = place(anchor);
  return createPortal(
    <div className="page-menu-tip" style={style} role="status">
      Mais opções aqui
    </div>,
    document.body,
  );
}

/**
 * A janelinha colada no botão: fecha ao tocar fora, ao rolar, com Esc ou com o voltar do celular.
 * E95: `page` troca o conteúdo sem fechar (Lembrar mais tarde dentro do ⋮), e o tamanho acompanha.
 * O botão que abriu fica com `aria-expanded`, que dá a ele o fundo claro (CSS).
 */
export function Pop({ anchor, rows = 0, page = '', className = '', onClose, children, ...aria }: { anchor: HTMLElement | null; rows?: number; page?: string; className?: string; onClose: () => void; children: ReactNode; role: string; 'aria-label'?: string }) {
  useBackToClose(onClose);
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(() => place(anchor, rows));
  const close = useRef(onClose);
  close.current = onClose;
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
      if (Math.abs(window.scrollY - y0) > 24) close.current();
    };
    // O teclado abriu ou fechou: continua colado no botão (se ele ainda está à vista).
    const onResize = () => anchor?.getClientRects().length && setPos((p) => place(anchor, rows, p.bottom !== undefined));
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      close.current();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    document.addEventListener('keydown', onKey, true);
    anchor?.setAttribute('aria-expanded', 'true');
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('keydown', onKey, true);
      anchor?.setAttribute('aria-expanded', 'false');
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const size = useRef<[number, number] | null>(null);
  useLayoutEffect(() => {
    const el = box.current!;
    const was = size.current;
    const now: [number, number] = [el.offsetWidth, el.offsetHeight];
    size.current = now;
    el.scrollTop = 0;
    if (was && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([was, now].map(([w, h]) => ({ width: `${w}px`, height: `${h}px` })), { duration: 180, easing: EASE });
  }, [page]);
  // Digitando (Transformar, na barra de edição), o cursor fica no texto, senão o teclado fecha.
  useEffect(() => {
    if (!isEditable(document.activeElement)) box.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [page]);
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
      <div ref={box} className={`page-menu ${className}`} style={pos} {...aria}>
        {children}
      </div>
    </>,
    document.body,
  );
}

/** Uma opção do menu. `end`: texto curto à direita (hora, módulo). `on`: marcada. */
export function PopRow({ icon, label, end, on, danger, check, onClick }: { icon: IconName; label: string; end?: string; on?: boolean; danger?: boolean; check?: boolean; onClick: () => void }) {
  return (
    <button type="button" role={check ? 'menuitemcheckbox' : 'menuitem'} aria-checked={check ? !!on : undefined} className={on ? 'on' : danger ? 'danger' : undefined} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      <Icon name={icon} />
      <span>{label}</span>
      {end && <em>{end}</em>}
      {on && <Icon name="check" size={18} />}
    </button>
  );
}

/** Título dentro do menu; com `onBack`, volta para a lista do ⋮. */
export function PopTitle({ children, onBack }: { children: ReactNode; onBack?: () => void }) {
  return onBack ? (
    <button type="button" className="pop-back" onMouseDown={(e) => e.preventDefault()} onClick={onBack}>
      <Icon name="left" size={18} /> <span>{children}</span>
    </button>
  ) : (
    <div className="pop-t">{children}</div>
  );
}

/** "Nova etiqueta": a linha vira um campo ali mesmo. */
export function PopNew({ label, placeholder, maxLength, onCreate }: { label: string; placeholder: string; maxLength?: number; onCreate: (name: string) => void }) {
  const [name, setName] = useState<string | null>(null);
  if (name === null) return <PopRow icon="plus" label={label} onClick={() => setName('')} />;
  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate(name.trim());
    setName(null);
  };
  return (
    <form className="pop-new" onSubmit={save}>
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={placeholder} aria-label={label} maxLength={maxLength} autoComplete="off" enterKeyHint="done" />
      <button type="submit" aria-label="Criar" disabled={!name.trim()}><Icon name="check" /></button>
    </form>
  );
}

function MenuPop({ anchor, items, onPick, onClose }: { anchor: HTMLElement | null; items: MenuEntry[]; onPick: (id: string) => void; onClose: () => void }) {
  return (
    <Pop anchor={anchor} rows={items.length} onClose={onClose} role="menu">
      {items.map((it) => (
        <button key={it.id} type="button" role="menuitem" className={it.danger ? 'danger' : undefined} onClick={() => onPick(it.id)}>
          {it.icon && <Icon name={it.icon as IconName} />}
          <span>{it.label}</span>
        </button>
      ))}
    </Pop>
  );
}

/** M85: as bolinhas de cor, dentro do menu pequeno (⋮ da nota e barra de notas marcadas). */
export function PopColors({ value, onPick }: { value: string | null; onPick: (id: string) => void }) {
  return (
    <div className="pop-colors" role="radiogroup" aria-label="Cor do cartão">
      {[{ id: '', name: 'Sem cor' }, ...NOTE_COLORS].map((c) => (
        <button key={c.id || '_none'} type="button" role="radio" aria-checked={value === c.id} aria-label={c.name} title={c.name} className={`color-dot${c.id ? ` nc-${c.id}` : ' none'}${value === c.id ? ' on' : ''}`} onClick={() => onPick(c.id)}>
          {!c.id ? <Icon name="x" size={18} /> : value === c.id && <Icon name="check" size={18} />}
        </button>
      ))}
    </div>
  );
}
