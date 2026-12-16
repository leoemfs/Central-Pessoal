import { useEffect, useRef, useSyncExternalStore, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { useStore } from './store';
import { arrange, hideCard, moveCard, showCard, type CardInfo } from './cardLayout';
import { Icon, notify, useBackToClose } from './ui';
import { DragGrip, useDrop, type Dragging } from './cardDrag';

/**
 * Lápis ao lado da lupa: a tela que usa <CardScreen> fica personalizável.
 * A barra de cima mostra o lápis quando há uma tela assim aberta.
 */
let state: { screen: string | null; editing: boolean } = { screen: null, editing: false };
const listeners = new Set<() => void>();
const set = (next: Partial<typeof state>) => {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** E81: segurar um widget do Início entra no modo de edição (como o lápis do ⋮). */
export const startEditing = () => set({ editing: true });

export function useCardEditor() {
  const s = useSyncExternalStore(subscribe, () => state);
  return { screen: s.screen, editing: s.editing, toggle: () => set({ editing: !s.editing }) };
}

export interface CardDef extends CardInfo {
  node: ReactNode;
  /**
   * E81: desenho próprio de cada tamanho do widget no Início (P resumido · M com ações · G com tudo).
   * Sem isto, o cartão (`node`) entra só como G, inteiro.
   */
  sizes?: Partial<Record<'P' | 'M' | 'G', ReactNode>>;
}

const LOCK_TEXT = { top: 'Fixo no topo', keep: 'Aviso importante: não some, só muda de lugar' } as const;

/** Liga o lápis da barra de cima nesta tela; devolve se está editando. */
export function useEditScreen(screen: string): boolean {
  const { editing } = useSyncExternalStore(subscribe, () => state);
  useEffect(() => {
    set({ screen, editing: false });
    return () => set({ screen: null, editing: false });
  }, [screen]);
  return editing;
}

/** Faixa "Personalizando esta tela" com Restaurar padrão e Pronto. */
export function EditBar({ onReset }: { onReset: () => void }) {
  // O voltar do celular sai do modo de edição (em vez de sair da tela).
  useBackToClose(() => set({ editing: false }));
  return (
    <div className="editbar" role="status">
      <span>Personalizando esta tela</span>
      <button
        type="button"
        className="btn-reset"
        onClick={() => {
          onReset();
          notify('Voltou ao padrão');
        }}
      >
        Restaurar padrão
      </button>
      <button type="button" className="btn-done" onClick={() => set({ editing: false })}>
        Pronto
      </button>
    </div>
  );
}

/** Há algo que rola para o lado entre o toque e o cartão? (fileiras de fichas, carrosséis): ali o deslize é deles. */
function scrollsSideways(target: EventTarget | null, stop: HTMLElement): boolean {
  for (let el = target as HTMLElement | null; el && el !== stop; el = el.parentElement) {
    if (el.matches('input, textarea, select, [contenteditable="true"], [data-noswipe]')) return true;
    if (el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(el).overflowX)) return true;
  }
  return false;
}

/**
 * E69 parte 2: widget que sai do Início deslizando para a esquerda (com Desfazer).
 * Só o eixo de lado: rolar a tela para cima e para baixo continua normal.
 * O invólucro não tem caixa (display: contents), para não mudar o desenho do Início; quem se move é o próprio cartão.
 */
export function SwipeOut({ onOut, children }: { onOut: () => void; children: ReactNode }) {
  const s = useRef<{ x: number; y: number; axis: 'x' | 'y' | null; dx: number; el: HTMLElement } | null>(null);
  const dragged = useRef(false);
  const paint = (el: HTMLElement, x: number, anim: boolean) => {
    const w = el.offsetWidth || 300;
    el.style.transition = anim ? 'transform 0.2s ease, opacity 0.2s ease' : 'none';
    el.style.transform = x ? `translateX(${x}px)` : '';
    el.style.opacity = x ? String(Math.max(0.15, 1 + x / w)) : '';
  };
  const down = (e: RPointerEvent<HTMLDivElement>) => {
    dragged.current = false;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const el = e.currentTarget.firstElementChild as HTMLElement | null;
    if (!el || scrollsSideways(e.target, e.currentTarget)) return;
    s.current = { x: e.clientX, y: e.clientY, axis: null, dx: 0, el };
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st) return;
    const x = e.clientX - st.x;
    const y = e.clientY - st.y;
    if (!st.axis && Math.abs(x) + Math.abs(y) > 10) {
      st.axis = Math.abs(x) > Math.abs(y) * 1.2 && x < 0 ? 'x' : 'y';
      if (st.axis === 'x') {
        dragged.current = true;
        st.el.setPointerCapture?.(e.pointerId);
      }
    }
    if (st.axis === 'x') {
      st.dx = Math.min(0, x);
      paint(st.el, st.dx, false);
    }
  };
  const up = () => {
    const st = s.current;
    s.current = null;
    if (!st || st.axis !== 'x') return;
    if (st.dx < -(st.el.offsetWidth || 300) * 0.35) {
      paint(st.el, -(st.el.offsetWidth + 40), true);
      window.setTimeout(() => {
        onOut();
        paint(st.el, 0, false);
      }, 200);
    } else paint(st.el, 0, true);
  };
  return (
    <div
      className="swipe-out"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        if (s.current) paint(s.current.el, 0, true);
        s.current = null;
      }}
      // Depois de arrastar, o clique que vem junto não abre o que estava embaixo do dedo.
      onClickCapture={(e) => {
        if (dragged.current) {
          e.preventDefault();
          e.stopPropagation();
          dragged.current = false;
        }
      }}
    >
      {children}
    </div>
  );
}

/** E73: arrastar com o mouse (computador). `onDrop` recebe o cartão e o cartão antes do qual ele cai (nulo: no fim). */
export interface CardDrag {
  onDrop: (d: Dragging, before: string | null) => void;
}

export function CardScreen({ screen, cards, swipeOut = false, drag }: { screen: string; cards: CardDef[]; swipeOut?: boolean; drag?: CardDrag }) {
  const { data, update } = useStore();
  const editing = useEditScreen(screen);
  const canDrag = !!drag && !editing;
  const drop = useDrop(() => canDrag, (d, target) => drag?.onDrop(d, target === 'fim' ? null : target));
  const layout = data.settings.cards[screen];
  const { shown, hidden } = arrange(cards, layout);
  const movable = shown.filter((c) => c.lock !== 'top');
  const save = (next: ReturnType<typeof moveCard> | null) =>
    update((d) => {
      const cardsSettings = { ...d.settings.cards };
      if (next) cardsSettings[screen] = next;
      else delete cardsSettings[screen];
      return { ...d, settings: { ...d.settings, cards: cardsSettings } };
    });

  return (
    <>
      {editing && <EditBar onReset={() => save(null)} />}
      {shown.map((c) => {
        const i = movable.indexOf(c);
        return (
          <div
            key={c.id}
            className={`card-slot${editing ? ' editing' : ''}${canDrag ? ' drag' : ''}${drop.dragging?.lifted && drop.dragging.id === c.id ? ' dragging' : ''}${drop.over === c.id ? ' drop-before' : ''}`}
            {...(canDrag ? drop.props(c.id) : {})}
          >
            {canDrag && c.lock !== 'top' && <DragGrip id={c.id} from="inicio" label={c.label} />}
            <div className="card-slot-body" data-empty={`${c.label} (aparece quando houver algo)`}>
              {swipeOut && !editing && !c.lock ? (
                <SwipeOut
                  onOut={() => {
                    const before = layout;
                    save(hideCard(cards, layout, c.id));
                    notify(`${c.label} saiu do Início`, 'Volta em ⋮ › Personalizar cartões.', { action: { label: 'Desfazer', fn: () => save(before ?? null) } });
                  }}
                >
                  {c.node}
                </SwipeOut>
              ) : (
                c.node
              )}
            </div>
            {editing && (
              <div className="card-slot-ctl">
                <span className="card-slot-name">
                  {c.lock === 'top' && <Icon name="lock" size={14} />} <strong>{c.label}</strong>
                  {c.lock && <span className="muted small">{LOCK_TEXT[c.lock]}</span>}
                </span>
                {c.lock !== 'top' && (
                  <>
                    <button type="button" aria-label={`Subir ${c.label}`} disabled={i === 0} onClick={() => save(moveCard(cards, layout, c.id, -1))}>
                      <Icon name="up" size={18} />
                    </button>
                    <button type="button" aria-label={`Descer ${c.label}`} disabled={i === movable.length - 1} onClick={() => save(moveCard(cards, layout, c.id, 1))}>
                      <Icon name="down" size={18} />
                    </button>
                  </>
                )}
                {!c.lock && (
                  <button type="button" aria-label={`Ocultar ${c.label}`} onClick={() => save(hideCard(cards, layout, c.id))}>
                    <Icon name="eyeOff" size={18} />
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
      {canDrag && drop.dragging?.from === 'coluna' && (
        <div className={`drop-zone${drop.over === 'fim' ? ' over' : ''}`} {...drop.props('fim')}>
          Solte aqui · volta ao Início
        </div>
      )}
      {editing && hidden.length > 0 && (
        <div className="hidden-cards">
          <h4>Cartões ocultos</h4>
          {hidden.map((c) => (
            <div key={c.id} className="hidden-card-row">
              <span>{c.label}</span>
              <button type="button" onClick={() => save(showCard(cards, layout, c.id))}>
                Mostrar
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
