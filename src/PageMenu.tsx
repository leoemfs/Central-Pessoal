import { Fragment, useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { CategoryBadge, Icon, useBackToClose, type IconName } from './ui';
import { isEditable } from './keyboard';
import { fieldMenuSide, fieldMenuWidth, type MenuEntry } from './menuItems';
import { navigate } from './router';
import { moduleSettingsLabel, moduleSettingsPath, type SettingsModule } from './settingsPages';
import { NOTE_COLORS } from './noteColors';

/**
 * E41: ações da tela que vão para o menu ⋮ da barra de cima.
 * A tela chama usePageMenu([...]); ao sair, as ações somem sozinhas.
 */
export interface PageAction extends MenuEntry {
  run: () => void;
}

/** E98 parte 4: "Ajustes de X" no ⋮ do módulo, por último entre as ações da tela. Abre direto no bloco dele em Configurações. */
export function moduleSettingsAction(m: SettingsModule): PageAction {
  return { id: 'ajustes-modulo', label: moduleSettingsLabel(m), icon: 'settings', run: () => navigate(moduleSettingsPath(m)) };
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
  /** A opção que está perguntando antes de fazer (`ask`), no mesmo menu. */
  const [asking, setAsking] = useState<MenuEntry | null>(null);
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
    setAsking(null);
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
  const q = asking?.ask;
  const rows = (): MenuRow[] =>
    q
      ? [{ title: q.title }, ...(q.text ? [{ text: q.text }] : []), { icon: 'trash', label: q.yes ?? 'Excluir', danger: true, run: () => pick(asking.id) }, { icon: 'x', label: 'Cancelar', run: () => setAsking(null) }]
      : items.map((it) => ({ id: it.id, icon: it.icon as IconName, label: it.label, danger: it.danger, run: () => (it.ask ? setAsking(it) : pick(it.id)) }));
  return (
    <>
      <button ref={btn} type="button" className={`icon-btn page-menu-btn${open ? ' on' : ''} ${className}`} onClick={toggle} aria-label={label} aria-haspopup="menu" aria-expanded={open}>
        <Icon name="moreV" size={size} />
      </button>
      {tipOn && !open && <MenuTip anchor={btn.current} />}
      {open &&
        (items.some((i) => i.ask) ? (
          <MenuList anchor={btn.current} view={q ? 'pergunta' : 'mais'} rows={rows()} label={label} onClose={close} />
        ) : (
          <MenuPop anchor={btn.current} items={items} onPick={pick} onClose={close} />
        ))}
    </>
  );
}

/** Largura contada para o menu caber na tela. */
const WIDTH = 268;
/** E95: nestas barras, o menu de qualquer ícone abre no canto direito, o mesmo lugar do ⋮. */
const BARS = '.editor-bar, .sel-bar';
/**
 * Embaixo do botão, alinhado pela direita dele. Se não couber até a barra de baixo (⋮ de um item da lista), abre para cima;
 * se ele sairia pela esquerda da tela (⋮ de um livro), alinha pela esquerda do botão. Comprido demais, rola por dentro.
 */
function place(anchor: HTMLElement | null, rows = 0, width = WIDTH) {
  const r = anchor?.getBoundingClientRect();
  if (!r) return { top: 60, right: 8 };
  const right = anchor!.closest(BARS)?.getBoundingClientRect().right ?? r.right;
  const side = right - width >= 8 ? { right: Math.max(8, window.innerWidth - right) } : { left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)) };
  if (rows && r.bottom + rows * 52 + 100 > window.innerHeight && r.top > window.innerHeight / 2) return { bottom: window.innerHeight - r.top + 6, maxHeight: r.top - 14, ...side };
  return { top: r.bottom + 6, maxHeight: Math.max(180, window.innerHeight - r.bottom - 14), ...side };
}

/** E99: a lista de um campo do formulário: colada nele e da largura dele (`fieldMenuWidth`), embaixo ou em cima (`fieldMenuSide`). */
function placeCampo(anchor: HTMLElement | null, rows: number) {
  const r = anchor?.getBoundingClientRect();
  if (!r) return { top: 60, right: 8 };
  const { up, room } = fieldMenuSide(r, window.innerHeight, rows);
  return { ...(up ? { bottom: window.innerHeight - r.top + 6 } : { top: r.bottom + 6 }), maxHeight: room, ...fieldMenuWidth(r, window.innerWidth) };
}

function MenuTip({ anchor }: { anchor: HTMLElement | null }) {
  return createPortal(
    <div className="page-menu-tip" style={place(anchor)} role="status">
      Mais opções aqui
    </div>,
    document.body,
  );
}

/**
 * O toque fora só fecha o menu. Ele some já ao encostar o dedo, então o clique desse mesmo toque cairia no que está
 * embaixo (ex.: "Feita" de outro aviso). Só passa para outro botão de menu, que abre no lugar deste.
 */
function onlyClose() {
  const stop = (e: MouseEvent) => {
    off();
    if ((e.target as Element | null)?.closest?.('[aria-haspopup="menu"]')) return;
    e.preventDefault();
    e.stopPropagation();
  };
  const off = () => {
    window.removeEventListener('click', stop, true);
    window.removeEventListener('pointerdown', off, true);
    window.clearTimeout(t);
  };
  window.addEventListener('click', stop, true);
  window.addEventListener('pointerdown', off, true);
  const t = window.setTimeout(off, 700);
}

/** E99: na lista de um campo, as setas do teclado, Home e End andam pelas opções, como na lista do computador. */
function andar(key: string, box: HTMLElement): boolean {
  const all = [...box.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  const at = all.indexOf(document.activeElement as HTMLButtonElement);
  const to = key === 'ArrowDown' ? Math.min(at + 1, all.length - 1) : key === 'ArrowUp' ? Math.max(at - 1, 0) : key === 'Home' ? 0 : key === 'End' ? all.length - 1 : null;
  if (to === null) return false;
  all[to]?.focus();
  return true;
}

/** A janelinha colada no botão: fecha ao tocar fora, ao rolar, com Esc ou com o voltar do celular. */
function Pop({ anchor, rows = 0, width, campo, box, className = '', onClose, children, ...rest }: { anchor: HTMLElement | null; rows?: number; width?: number; campo?: boolean; box?: RefObject<HTMLDivElement | null>; className?: string; onClose: () => void; children: ReactNode; role: string; 'aria-label'?: string; onMouseDown?: (e: ReactMouseEvent) => void }) {
  const own = useRef<HTMLDivElement>(null);
  const ref = box ?? own;
  useBackToClose(onClose);
  // O lugar é medido ao abrir e quando a lista ou a tela mudam de tamanho: a linha do botão pode andar (Subir, Descer) com o menu parado.
  const [turn, again] = useReducer((n: number) => n + 1, 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const at = useMemo(() => (campo ? placeCampo(anchor, rows) : { ...place(anchor, rows, width), width }), [anchor, rows, width, campo, turn]);
  useEffect(() => {
    // Teclado abrindo ou fechando dentro de uma janela: ela encolhe, então o botão volta para a vista e o menu vai atrás dele.
    const onResize = () => {
      if (anchor?.closest('.sheet-body')) anchor.scrollIntoView({ block: 'nearest' });
      again();
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [anchor]);
  // Cresce a partir do ícone tocado, que fica com um fundo claro enquanto o menu está aberto (`aria-expanded` no CSS).
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !anchor) return;
    const a = anchor.getBoundingClientRect();
    // `offsetLeft` não conta o `scale` da animação que está começando.
    el.style.transformOrigin = `${a.left + a.width / 2 - el.offsetLeft}px ${el.style.bottom ? '100%' : '0'}`;
    anchor.setAttribute('aria-expanded', 'true');
    return () => anchor.setAttribute('aria-expanded', 'false');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);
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
          onlyClose();
          onClose();
        }}
        onClick={onClose}
      />
      <div ref={ref} className={`page-menu ${className}`} style={at}
        onKeyDown={(e) => {
          if (campo && andar(e.key, e.currentTarget)) return e.preventDefault();
          if (e.key !== 'Escape') return;
          e.stopPropagation(); // Esc fecha só o menu, não a janela que está embaixo.
          onClose();
        }} {...rest}>
        {/* Quem rola é a parte de dentro: o vidro e a borda (E78) ficam parados no painel. */}
        <div className="page-menu-in">{children}</div>
        <i className="vd-sob" aria-hidden="true" />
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

// ---------- E95: menu pequeno montado pela tela (no lugar das janelas grandes com lista curta) ----------

/** Uma parte do menu: título, título que volta, texto, linha tocável ou um pedaço pronto (bolinhas de cor, campo). */
export type MenuRow =
  | { title: string }
  | { back: string; run: () => void }
  | { text: string }
  | { node: ReactNode; key: string }
  | { /** Só quando dois nomes podem ser iguais. */ id?: string; icon?: IconName; /** Bolinha colorida no lugar do ícone. */ dot?: string; /** Selo colorido da categoria no lugar do ícone. */ badge?: { icon: string; color: string }; label: string; /** Linha apagada embaixo do nome: o que acontece ao escolher (excluir, valer para todos). */ sub?: string; /** Texto apagado no fim da linha (hora, módulo). */ end?: string; on?: boolean; danger?: boolean; /** Apagada, sem toque (a linha continua no lugar). */ off?: boolean; run: () => void };

/**
 * Lista curta de escolha colada no botão. `view` diz qual lista está aberta: trocar de `view` troca o conteúdo no mesmo
 * menu, com o tamanho deslizando. Janela de baixo (`Sheet`) fica para o que tem campo para preencher ou muito conteúdo.
 * `campo` (E99): a lista é de um campo do formulário; fica da largura dele e já abre com a escolhida à vista.
 */
export function MenuList({ anchor, view, rows, label, campo, onClose }: { anchor: HTMLElement | null; view: string; rows: MenuRow[]; label: string; campo?: boolean; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const size = useRef<{ view: string; w: number; h: number } | null>(null);
  // Com texto no fim da linha, o menu alarga até o nome mais comprido caber numa linha só ("Ainda hoje, mais tarde · 18:00").
  const width = rows.some((r) => 'sub' in r && r.sub) ? 324 : rows.reduce((w, r) => ('end' in r && r.end ? Math.max(w, r.label.length + (r.on ? 4 : 0) > 16 ? 324 : 284) : w), 252);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const was = size.current;
    const now = { view, w: el.offsetWidth, h: el.offsetHeight };
    size.current = now;
    if (was?.view === view) return;
    const list = el.firstElementChild as HTMLElement;
    const on = campo ? list.querySelector<HTMLElement>('.menu-r.on') : null;
    list.scrollTop = on ? on.offsetTop - (list.clientHeight - on.offsetHeight) / 2 : 0;
    if (was && !matchMedia('(prefers-reduced-motion: reduce)').matches) el.animate([{ width: `${was.w}px`, height: `${was.h}px` }, { width: `${now.w}px`, height: `${now.h}px` }], { duration: 180, easing: 'cubic-bezier(.2,0,0,1)' });
    // Escrevendo (menu aberto pela barra de edição): o cursor fica no texto, senão o teclado fecha.
    if (!isEditable(document.activeElement)) (on ?? el.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
  });
  // Lista de um campo: ao fechar, o teclado continua no campo, como na lista do computador.
  useEffect(() => () => {
    if (campo && document.activeElement === document.body) anchor?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Pop
      box={box}
      anchor={anchor}
      rows={rows.length}
      width={width}
      campo={campo}
      className={`menu-list${campo ? ' menu-campo' : ''}`}
      onClose={onClose}
      role="menu"
      aria-label={label}
      onMouseDown={(e) => {
        if (!isEditable(e.target as Element)) e.preventDefault();
      }}
    >
      {rows.map((r, i) =>
        'title' in r ? (
          <div key={`t${i}`} className="menu-t"><span>{r.title}</span></div>
        ) : 'back' in r ? (
          <button key="volta" type="button" className="menu-t" aria-label={`Voltar de ${r.back}`} onClick={r.run}><Icon name="left" size={18} /> {r.back}</button>
        ) : 'text' in r ? (
          <p key={`p${i}`} className="menu-p">{r.text}</p>
        ) : 'node' in r ? (
          <Fragment key={r.key}>{r.node}</Fragment>
        ) : (
          <button key={r.id ?? r.label} type="button" role={r.on === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={r.on} disabled={r.off} className={`menu-r${r.on ? ' on' : ''}${r.danger ? ' danger' : ''}`} onClick={r.run}>
            {r.badge ? <CategoryBadge {...r.badge} size={30} /> : r.icon ? <Icon name={r.icon} size={18} /> : r.dot && <i className="menu-dot" style={{ background: r.dot }} />}
            <span>{r.label}{r.sub && <small>{r.sub}</small>}</span>
            {r.end && <em>{r.end}</em>}
            {r.on && <Icon name="check" size={18} />}
          </button>
        ),
      )}
    </Pop>
  );
}

/** Qual menu pequeno está aberto na tela, em que botão e em que lista. */
export function useMenuList<V extends string>() {
  const [menu, setMenu] = useState<{ at: HTMLElement; view: V } | null>(null);
  const shut = useRef<{ at: HTMLElement | null; t: number }>({ at: null, t: 0 });
  return {
    menu,
    /** Abre; o toque no mesmo botão que acabou de fechar o menu não abre de novo (C22). */
    open(at: HTMLElement, view: V) {
      if (shut.current.at === at && Date.now() - shut.current.t < 500) return;
      setMenu({ at, view });
    },
    /** Troca a lista no mesmo menu. */
    swap: (view: V) => setMenu((m) => m && { ...m, view }),
    /** Escolheu algo: fecha. */
    close: () => setMenu(null),
    /** Tocou fora (`onClose` do `MenuList`): fecha e guarda a hora, para o mesmo toque não abrir de novo. */
    dismiss() {
      if (menu) shut.current = { at: menu.at, t: Date.now() };
      setMenu(null);
    },
  };
}

/** Campo de nome dentro de um menu pequeno (nova etiqueta, nova categoria, renomear). Já abre com o cursor nele. */
export function MenuForm({ value = '', label, button, maxLength = 40, valor, onSave }: { value?: string; label: string; /** O que o ✓ faz. */ button: string; maxLength?: number; /** Campo de dinheiro: teclado de números, e vazio também salva (tira o valor). */ valor?: boolean; onSave: (name: string) => void }) {
  const [name, setName] = useState(value);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
    input.current?.select();
  }, []);
  const save = (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (v || valor) onSave(v);
  };
  return (
    <form className="menu-form" onSubmit={save}>
      <input ref={input} value={name} maxLength={maxLength} onChange={(e) => setName(e.target.value)} placeholder={valor ? 'Ex.: 3.000' : 'Nome'} inputMode={valor ? 'decimal' : undefined} aria-label={label} autoComplete="off" enterKeyHint="done" />
      <button type="submit" aria-label={button}><Icon name="check" size={20} /></button>
    </form>
  );
}

/** M85: as bolinhas de cor do cartão, dentro de um menu pequeno. `value` null = as marcadas têm cores diferentes. */
export function ColorDots({ value, onPick }: { value: string | null; onPick: (id: string) => void }) {
  return (
    <div className="menu-cores" role="radiogroup" aria-label="Cor do cartão">
      {[{ id: '', name: 'Sem cor' }, ...NOTE_COLORS].map((c) => (
        <button key={c.id || '_none'} type="button" role="radio" aria-checked={value === c.id} aria-label={c.name} title={c.name} className={`color-dot${c.id ? ` nc-${c.id}` : ' none'}${value === c.id ? ' on' : ''}`} onClick={() => onPick(c.id)}>
          {!c.id ? <Icon name="x" size={18} /> : value === c.id && <Icon name="check" size={18} />}
        </button>
      ))}
    </div>
  );
}
