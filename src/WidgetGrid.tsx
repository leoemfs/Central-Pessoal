import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { useStore } from './store';
import { EditBar, startEditing, useEditScreen, type CardDef } from './Cards';
import { HOME_SCREEN, HOME_WIDGETS, homeGrid } from './homeCards';
import { addWidget, gridFromLayout, moveSlot, removeSlot, setSize, shownSize, SIZES, toAdd, toggleColor, widgetTone, type WSize, type WSlot } from './widgetGrid';
import { MODULES } from './setup';
import { Icon, notify, Sheet } from './ui';
import { DragGrip, useDrop, type Dragging } from './cardDrag';

/**
 * E81 (base, parte 1): Início em grade de widgets, no estilo da tela de início do iPhone.
 * - Segurar um widget (ou ⋮ › Personalizar): tudo treme; arrastar muda o lugar e os outros abrem espaço na hora.
 * - No modo de edição: × tira, P · M · G troca o tamanho, o botão de cor deixa o widget no cartão padrão, "+ Adicionar widget".
 * - Cor: Colorido e Flat seguem a cor do módulo; Monocromático usa tons da cor de destaque.
 * As pilhas (vários widgets num lugar) ficam para a parte 2: o layout já guarda `widgets` e `girar`.
 */
const HOLD = 450;
const HOLD_EDITING = 160;
const SIZE_NAME: Record<WSize, string> = { P: 'Pequeno', M: 'Médio', G: 'Grande' };
const MODULE_ORDER = MODULES.map((m) => m.id);
/** Tamanhos que o widget já tem desenhados; o cartão antigo é só G. */
const sizesOf = (c: CardDef | undefined): WSize[] => (c?.sizes ? SIZES.filter((z) => c.sizes![z] !== undefined) : ['G']);
const nodeOf = (c: CardDef | undefined, z: WSize) => (c?.sizes ? c.sizes[z] : c?.node);
const moduleName = (id: string) => MODULES.find((m) => m.id === id)?.label ?? 'Geral';

interface Press {
  id: string;
  pid: number;
  x: number;
  y: number;
  timer: number;
  el: HTMLElement;
}
interface Drag {
  id: string;
  grabX: number;
  grabY: number;
  x: number;
  y: number;
  /** Último lugar trocado (e quando), para não ficar indo e voltando entre dois widgets de tamanhos diferentes. */
  last: { id: string; at: number } | null;
}

/** `onDrop` (computador): cartão solto com o mouse antes de outro (nulo: no fim), vindo do Início ou da coluna "Sempre à vista". */
export function WidgetGrid({ cards, onDrop }: { cards: CardDef[]; onDrop?: (d: Dragging, before: string | null) => void }) {
  const { data, update } = useStore();
  const editing = useEditScreen(HOME_SCREEN);
  const layout = data.settings.cards[HOME_SCREEN];
  const saved = homeGrid(data.settings.homeGrid, layout);
  const [live, setLive] = useState<WSlot[] | null>(null);
  const grid = live ?? saved;
  const [adding, setAdding] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const byId = new Map(cards.map((c) => [c.id, c]));
  const { iconColors, iconStyle } = data.settings;

  const save = (g: WSlot[]) => update((d) => ({ ...d, settings: { ...d.settings, homeGrid: g } }));
  /** Muda a grade a partir do que está gravado agora (toques seguidos não se perdem). */
  const change = (fn: (g: WSlot[]) => WSlot[]) =>
    update((d) => ({ ...d, settings: { ...d.settings, homeGrid: fn(homeGrid(d.settings.homeGrid, d.settings.cards[HOME_SCREEN])) } }));
  const gridRef = useRef<HTMLDivElement>(null);
  const press = useRef<Press | null>(null);
  const drag = useRef<Drag | null>(null);
  const liveRef = useRef<WSlot[] | null>(null);
  liveRef.current = live;
  const savedRef = useRef(saved);
  savedRef.current = saved;
  const swallowClick = useRef(false);

  // E73: arrastar com o mouse (alça ⋮⋮) dentro do Início e entre ele e a coluna "Sempre à vista" (computador).
  const canDrag = !!onDrop && !editing;
  const drop = useDrop(
    () => canDrag,
    (d, target) => onDrop?.(d, target === 'fim' ? null : target),
  );

  /** Põe o widget arrastado embaixo do dedo (a posição de layout muda quando os outros abrem espaço). */
  const paint = () => {
    const d = drag.current;
    const g = gridRef.current;
    const el = d && g?.querySelector<HTMLElement>(`[data-wid="${d.id}"]`);
    if (!d || !g || !el) return;
    const r = g.getBoundingClientRect();
    el.style.transform = `translate(${d.x - d.grabX - r.left - el.offsetLeft}px, ${d.y - d.grabY - r.top - el.offsetTop}px) scale(1.04)`;
  };
  useLayoutEffect(paint, [live]);
  // Ao entrar no Personalizar segurando um widget, a faixa de cima empurra a grade: a tela acompanha, e o widget fica embaixo do dedo.
  const topBefore = useRef<number | null>(null);
  useLayoutEffect(() => {
    const g = gridRef.current;
    if (editing && g && topBefore.current !== null) window.scrollBy(0, g.getBoundingClientRect().top - topBefore.current);
    topBefore.current = null;
  }, [editing]);

  const retarget = () => {
    const d = drag.current;
    const g = gridRef.current;
    const cur = liveRef.current;
    if (!d || !g || !cur) return;
    for (const el of g.querySelectorAll<HTMLElement>('[data-wid]')) {
      const id = el.dataset.wid!;
      if (id === d.id) continue;
      const r = el.getBoundingClientRect();
      if (d.x < r.left || d.x > r.right || d.y < r.top || d.y > r.bottom) continue;
      if (d.last && d.last.id === id && performance.now() - d.last.at < 400) return;
      const from = cur.findIndex((s) => s.widgets[0] === d.id);
      const to = cur.findIndex((s) => s.widgets[0] === id);
      if (from < 0 || to < 0) return;
      d.last = { id, at: performance.now() };
      setLive(moveSlot(cur, from, to));
      return;
    }
  };

  // Durante o arrasto: segue o dedo pela janela, rola a tela perto das bordas e não deixa o celular rolar sozinho.
  useEffect(() => {
    if (!dragId) return;
    let raf = 0;
    const loop = () => {
      const d = drag.current;
      if (d) {
        const edge = 90;
        const dy = d.y < edge ? -Math.ceil((edge - d.y) / 8) : d.y > window.innerHeight - edge - 40 ? Math.ceil((d.y - (window.innerHeight - edge - 40)) / 8) : 0;
        if (dy) {
          window.scrollBy(0, dy);
          paint();
          retarget();
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      d.x = e.clientX;
      d.y = e.clientY;
      paint();
      retarget();
    };
    const end = () => {
      const d = drag.current;
      const g = gridRef.current;
      const el = d && g?.querySelector<HTMLElement>(`[data-wid="${d.id}"]`);
      if (el) el.style.transform = '';
      drag.current = null;
      const next = liveRef.current;
      if (next) save(next);
      setLive(null);
      setDragId(null);
      // Só o clique que vem junto com o soltar é ignorado; o próximo toque vale.
      window.setTimeout(() => (swallowClick.current = false), 80);
    };
    const noScroll = (e: TouchEvent) => e.preventDefault();
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    document.addEventListener('touchmove', noScroll, { passive: false });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
      document.removeEventListener('touchmove', noScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragId]);

  const cancelPress = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  };

  const down = (e: RPointerEvent<HTMLDivElement>, id: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if ((e.target as HTMLElement).closest('.wslot-ctl, .wslot-x')) return;
    // No computador, fora do modo de edição, o mouse serve para clicar (a alça ⋮⋮ e o ⋮ › Personalizar continuam).
    if (e.pointerType === 'mouse' && !editing) return;
    cancelPress();
    const el = e.currentTarget;
    const x = e.clientX;
    const y = e.clientY;
    const timer = window.setTimeout(
      () => {
        const r = el.getBoundingClientRect();
        press.current = null;
        if (!editing) {
          topBefore.current = gridRef.current?.getBoundingClientRect().top ?? null;
          startEditing();
        }
        swallowClick.current = true;
        navigator.vibrate?.(12);
        drag.current = { id, grabX: x - r.left, grabY: y - r.top, x, y, last: null };
        setLive(savedRef.current);
        setDragId(id);
      },
      editing ? HOLD_EDITING : HOLD,
    );
    press.current = { id, pid: e.pointerId, x, y, timer, el };
  };
  const moveBeforeHold = (e: RPointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (p && Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) > 8) cancelPress();
  };

  const remove = (i: number, label: string) => {
    const before = saved;
    change((g) => removeSlot(g, i));
    notify(`${label} saiu do Início`, undefined, { action: { label: 'Desfazer', fn: () => save(before) } });
  };

  const shown = grid.filter((s) => byId.has(s.widgets[0]));
  const options = toAdd(
    HOME_WIDGETS.filter((w) => byId.has(w.id)),
    saved,
    MODULE_ORDER,
  );

  return (
    <>
      {editing && (
        <>
          <EditBar onReset={() => save(gridFromLayout(HOME_WIDGETS, undefined))} />
          <button type="button" className="btn soft block wgrid-add" onClick={() => setAdding(true)}>
            <Icon name="plus" size={18} /> Adicionar widget
          </button>
        </>
      )}
      <div
        ref={gridRef}
        className={`wgrid${editing ? ' editing' : ''}${dragId ? ' dragging' : ''}`}
        onClickCapture={(e) => {
          if (swallowClick.current) {
            e.preventDefault();
            e.stopPropagation();
            swallowClick.current = false;
          }
        }}
      >
        {shown.map((s, k) => {
          const id = s.widgets[0];
          const c = byId.get(id)!;
          const info = HOME_WIDGETS.find((w) => w.id === id);
          const i = grid.indexOf(s);
          const tone = widgetTone(info?.mod, s.semCor, iconColors, iconStyle);
          const has = sizesOf(c);
          const z0 = shownSize(s.tamanho, has);
          return (
            <div
              key={id}
              data-wid={id}
              className={`wslot size-${z0}${c.sizes ? ' fixed' : ''}${tone ? ' toned' : ''}${dragId === id ? ' lifted' : ''}${drop.over === id ? ' drop-before' : ''}${drop.dragging?.lifted && drop.dragging.id === id ? ' dragging' : ''}`}
              data-tone={tone ?? undefined}
              style={{ animationDelay: `${(k % 3) * -0.09}s` }}
              onPointerDown={(e) => down(e, id)}
              onPointerMove={moveBeforeHold}
              onPointerUp={cancelPress}
              onPointerCancel={cancelPress}
              onContextMenu={(e) => e.preventDefault()}
              {...(canDrag ? drop.props(id) : {})}
            >
              {canDrag && <DragGrip id={id} from="inicio" label={c.label} />}
              <div className="wslot-body" data-empty={`${c.label} (aparece quando houver algo)`}>
                {nodeOf(c, z0)}
              </div>
              {editing && (
                <>
                  <button type="button" className="wslot-x" aria-label={`Tirar ${c.label} do Início`} onClick={() => remove(i, c.label)}>
                    <Icon name="x" size={14} />
                  </button>
                  <div className="wslot-ctl" role="group" aria-label={`Tamanho e cor de ${c.label}`}>
                    {SIZES.map((z) => {
                      const soon = !has.includes(z);
                      return (
                        <button
                          key={z}
                          type="button"
                          className={`${z0 === z ? 'on' : ''}${soon ? ' soon' : ''}`}
                          aria-pressed={z0 === z}
                          aria-label={soon ? `${SIZE_NAME[z]}: ${c.label} (em breve)` : `${SIZE_NAME[z]}: ${c.label}`}
                          title={soon ? 'Em breve: este widget ainda não tem este tamanho' : SIZE_NAME[z]}
                          onClick={() => (soon ? notify(`${c.label} no tamanho ${SIZE_NAME[z]}: em breve`, 'Por enquanto ele aparece no Grande.') : change((g) => setSize(g, i, z)))}
                        >
                          {z}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      className={`wslot-color${s.semCor ? '' : ' on'}`}
                      aria-pressed={s.semCor}
                      aria-label={s.semCor ? `Voltar a cor: ${c.label}` : `Sem cor: ${c.label}`}
                      title={s.semCor ? 'Voltar a cor' : 'Sem cor'}
                      onClick={() => change((g) => toggleColor(g, i))}
                    >
                      <Icon name="palette" size={15} />
                    </button>
                  </div>
                </>
              )}
            </div>
          );
        })}
        {canDrag && drop.dragging?.from === 'coluna' && (
          <div className={`drop-zone${drop.over === 'fim' ? ' over' : ''}`} {...drop.props('fim')}>
            Solte aqui · volta ao Início
          </div>
        )}
      </div>
      {adding && <AddWidgetSheet groups={options} cards={byId} iconColors={iconColors} iconStyle={iconStyle} onAdd={(id, z) => change((g) => addWidget(g, id, z))} onClose={() => setAdding(false)} />}
    </>
  );
}

/** "+ Adicionar widget": os widgets fora do Início, por módulo, já no tamanho escolhido. */
function AddWidgetSheet({
  groups,
  cards,
  iconColors,
  iconStyle,
  onAdd,
  onClose,
}: {
  groups: ReturnType<typeof toAdd>;
  cards: Map<string, CardDef>;
  iconColors: 'mono' | 'cores';
  iconStyle: 'classico' | 'flat';
  onAdd: (id: string, size: WSize) => void;
  onClose: () => void;
}) {
  const [size, setSizeOf] = useState<WSize>('M');
  const pick = (id: string, label: string) => {
    onAdd(id, size);
    notify(`${label} entrou no Início`);
    onClose();
  };
  return (
    <Sheet title="Adicionar widget" onClose={onClose}>
      <div className="wadd-sizes" role="group" aria-label="Tamanho">
        {SIZES.map((z) => (
          <button key={z} type="button" className={size === z ? 'on' : ''} aria-pressed={size === z} onClick={() => setSizeOf(z)}>
            {z} · {SIZE_NAME[z]}
          </button>
        ))}
      </div>
      {groups.length === 0 && <p className="muted">Todos os widgets já estão no Início.</p>}
      {groups.map((g) => (
        <section key={g.mod || 'geral'} className="wadd-group">
          <h4>{g.mod ? moduleName(g.mod) : 'Geral'}</h4>
          <div className="wgrid wadd-list">
            {g.widgets.map((w) => {
              const tone = widgetTone(w.mod, false, iconColors, iconStyle);
              const c = cards.get(w.id);
              const has = sizesOf(c);
              const z0 = shownSize(size, has);
              return (
                <div
                  key={w.id}
                  role="button"
                  tabIndex={0}
                  className={`wslot size-${z0}${c?.sizes ? ' fixed' : ''} wadd-item${tone ? ' toned' : ''}`}
                  data-tone={tone ?? undefined}
                  aria-label={`Adicionar ${w.label} (${SIZE_NAME[size]})`}
                  onClick={() => pick(w.id, w.label)}
                  onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(w.id, w.label))}
                >
                  <span className="wadd-name">
                    <Icon name="plusCircle" size={16} /> {w.label}
                    {z0 !== size && <span className="wadd-soon">{SIZE_NAME[size]} em breve</span>}
                  </span>
                  <span className="wslot-body" aria-hidden="true" data-empty="Aparece quando houver algo">
                    {nodeOf(c, z0)}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </Sheet>
  );
}
