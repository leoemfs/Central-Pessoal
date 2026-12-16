import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { useStore } from './store';
import { EditBar, startEditing, useEditScreen, type CardDef } from './Cards';
import { HOME_SCREEN, HOME_WIDGETS, homeGrid } from './homeCards';
import { isListWidget } from './listWidgets';
import { addToStack, addWidget, dayPart, gridFromLayout, isStack, moveSlot, orderStack, removeSlot, rotateIndex, rotateKey, setGirar, setSize, shownSize, SIZES, stackSlots, toAdd, toggleColor, unstack, widgetTone, type WSize, type WSlot } from './widgetGrid';
import { MODULES } from './setup';
import { Icon, notify, Sheet, Toggle } from './ui';
import { DragGrip, useDrop, type Dragging } from './cardDrag';

/**
 * E81 (base, parte 1): Início em grade de widgets, no estilo da tela de início do iPhone.
 * - Segurar um widget (ou ⋮ › Personalizar): tudo treme; arrastar muda o lugar e os outros abrem espaço na hora.
 * - No modo de edição: × tira, P · M · G troca o tamanho, o botão de cor deixa o widget no cartão padrão, "+ Adicionar widget".
 * - Cor: Colorido e Flat seguem a cor do módulo; Monocromático usa tons da cor de destaque.
 * E81 (parte 2), pilhas como no iPhone (prévia https://claude.ai/artifact/6RNATyruK9AYUwaDvX5CXr):
 * - Deslizar para cima/baixo na pilha troca o widget; bolinhas na lateral mostram quantos há e qual está à vista.
 * - No Personalizar, soltar um widget no meio de outro do mesmo tamanho cria a pilha (na borda, só troca de lugar).
 * - Tocar na pilha no Personalizar abre "Editar pilha": ordem, tirar, "+ Adicionar" e a chave "Girar sozinha".
 */
const HOLD = 450;
const HOLD_EDITING = 160;
const SIZE_NAME: Record<WSize, string> = { P: 'Pequeno', M: 'Médio', G: 'Grande' };
const MODULE_ORDER = MODULES.map((m) => m.id);
/** Tamanhos que o widget já tem desenhados; o cartão antigo é só G. */
const sizesOf = (c: CardDef | undefined): WSize[] => (c?.sizes ? SIZES.filter((z) => c.sizes![z] !== undefined) : ['G']);
const nodeOf = (c: CardDef | undefined, z: WSize) => (c?.sizes ? c.sizes[z] : c?.node);
const moduleName = (id: string) => MODULES.find((m) => m.id === id)?.label ?? 'Geral';
const modOf = (id: string) => (isListWidget(id) ? 'arquivo' : HOME_WIDGETS.find((w) => w.id === id)?.mod);
/** Catálogo de "+ Adicionar widget": o fixo e mais um widget por lista (os cartões `lista:<id>` que o Início montou). */
const catalogOf = (byId: Map<string, CardDef>) => [
  ...HOME_WIDGETS,
  ...[...byId.values()].filter((c) => isListWidget(c.id)).map((c) => ({ id: c.id, label: c.label, mod: 'arquivo' })),
];
const SIZE_RANK: Record<WSize, number> = { P: 0, M: 1, G: 2 };
/** Tamanho na tela de cada widget de um lugar e o do lugar (o maior). Altura fixa só se todos têm o desenho do tamanho. */
function slotSizes(s: WSlot, members: string[], byId: Map<string, CardDef>) {
  const each = members.map((id) => shownSize(s.tamanho, sizesOf(byId.get(id))));
  const z = each.reduce<WSize>((a, b) => (SIZE_RANK[b] > SIZE_RANK[a] ? b : a), each[0] ?? 'G');
  return { each, z, fixed: members.every((id) => !!byId.get(id)?.sizes) };
}

/** Hora do dia, atualizada a cada minuto (para "Girar sozinha"). */
function useHour() {
  const [hour, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const t = window.setInterval(() => setHour(new Date().getHours()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return hour;
}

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
  /** Borda de um widget do mesmo tamanho: só troca de lugar depois de um instante parado ali (o meio empilha). */
  pending: { id: string; at: number } | null;
  /** Widget sob o meio do dedo: soltar aqui cria a pilha. */
  stackOn: string | null;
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
  const [stackOn, setStackOn] = useState<string | null>(null);
  const [editStack, setEditStack] = useState<number | null>(null);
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
    const mine = g.querySelector<HTMLElement>(`[data-wid="${d.id}"]`);
    const hover = (id: string | null) => {
      if (d.stackOn !== id) {
        d.stackOn = id;
        setStackOn(id);
        if (id) navigator.vibrate?.(8);
      }
    };
    for (const el of g.querySelectorAll<HTMLElement>('[data-wid]')) {
      const id = el.dataset.wid!;
      if (id === d.id) continue;
      const r = el.getBoundingClientRect();
      if (d.x < r.left || d.x > r.right || d.y < r.top || d.y > r.bottom) continue;
      const from = cur.findIndex((s) => s.widgets.includes(d.id));
      const to = cur.findIndex((s) => s.widgets.includes(id));
      if (from < 0 || to < 0) return;
      const now = performance.now();
      if (mine && el.dataset.z === mine.dataset.z) {
        // Mesmo tamanho: o meio empilha; a borda troca de lugar depois de um instante.
        if (Math.abs(d.x - (r.left + r.width / 2)) < r.width / 4 && Math.abs(d.y - (r.top + r.height / 2)) < r.height / 4) {
          d.pending = null;
          hover(id);
          return;
        }
        hover(null);
        if (!d.pending || d.pending.id !== id) {
          d.pending = { id, at: now };
          return;
        }
        if (now - d.pending.at < 350) return;
      } else hover(null);
      if (d.last && d.last.id === id && now - d.last.at < 400) return;
      d.last = { id, at: now };
      d.pending = null;
      setLive(moveSlot(cur, from, to));
      return;
    }
    hover(null);
    d.pending = null;
  };

  // Durante o arrasto: segue o dedo pela janela, rola a tela perto das bordas e não deixa o celular rolar sozinho.
  useEffect(() => {
    if (!dragId) return;
    let raf = 0;
    const loop = () => {
      const d = drag.current;
      if (d) {
        retarget();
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
      let next = liveRef.current;
      if (next && d?.stackOn) {
        const from = next.findIndex((s) => s.widgets.includes(d.id));
        const to = next.findIndex((s) => s.widgets.includes(d.stackOn!));
        if (from >= 0 && to >= 0) {
          next = stackSlots(next, from, to);
          notify('Pilha criada', 'Toque nela para editar. Fora do Personalizar, deslize para cima ou para baixo para trocar.');
        }
      }
      setStackOn(null);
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
        drag.current = { id, grabX: x - r.left, grabY: y - r.top, x, y, last: null, pending: null, stackOn: null };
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

  const shown = grid.filter((s) => s.widgets.some((w) => byId.has(w)));
  // A pilha se desfez (ficou um só) ou saiu: o "Editar pilha" fecha.
  const stackOpen = editStack !== null && !!saved[editStack] && isStack(saved[editStack]);
  useEffect(() => {
    if (editStack !== null && !stackOpen) setEditStack(null);
  }, [editStack, stackOpen]);
  const options = toAdd(
    catalogOf(byId).filter((w) => byId.has(w.id)),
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
          const members = s.widgets.filter((w) => byId.has(w));
          const id = members[0];
          const c = byId.get(id)!;
          const stack = members.length > 1;
          const label = stack ? 'A pilha' : c.label;
          const i = grid.indexOf(s);
          const tone = widgetTone(modOf(id), s.semCor, iconColors, iconStyle);
          const has = SIZES.filter((z) => members.some((m) => sizesOf(byId.get(m)).includes(z)));
          const { each, z: z0, fixed } = slotSizes(s, members, byId);
          return (
            <div
              key={id}
              data-wid={id}
              data-z={z0}
              className={`wslot size-${z0}${fixed ? ' fixed' : ''}${stack ? ' wstack' : ''}${tone ? ' toned' : ''}${dragId === id ? ' lifted' : ''}${stackOn === id ? ' stack-on' : ''}${drop.over === id ? ' drop-before' : ''}${drop.dragging?.lifted && drop.dragging.id === id ? ' dragging' : ''}`}
              data-tone={tone ?? undefined}
              style={{ animationDelay: `${(k % 3) * -0.09}s` }}
              onPointerDown={(e) => down(e, id)}
              onPointerMove={moveBeforeHold}
              onPointerUp={cancelPress}
              onPointerCancel={cancelPress}
              onContextMenu={(e) => e.preventDefault()}
              onClick={(e) => {
                if (editing && stack && !(e.target as HTMLElement).closest('.wslot-ctl, .wslot-x')) setEditStack(i);
              }}
              {...(canDrag ? drop.props(id) : {})}
            >
              {canDrag && <DragGrip id={id} from="inicio" label={c.label} />}
              {stack ? (
                <StackBody s={s} members={members} sizes={each} fixed={fixed} byId={byId} iconColors={iconColors} iconStyle={iconStyle} />
              ) : (
                <div className="wslot-body" data-empty={`${c.label} (aparece quando houver algo)`}>
                  {nodeOf(c, z0)}
                </div>
              )}
              {editing && (
                <>
                  <button type="button" className="wslot-x" aria-label={`Tirar ${stack ? 'a pilha' : c.label} do Início`} onClick={() => remove(i, label)}>
                    <Icon name="x" size={14} />
                  </button>
                  {stack && (
                    <button type="button" className="wslot-stackbtn" aria-label={`Editar pilha (${members.length} widgets)`} onClick={() => setEditStack(i)}>
                      <Icon name="layers" size={14} /> {members.length}
                    </button>
                  )}
                  <div className="wslot-ctl" role="group" aria-label={`Tamanho e cor de ${stack ? 'a pilha' : c.label}`}>
                    {SIZES.map((z) => {
                      const soon = !has.includes(z);
                      return (
                        <button
                          key={z}
                          type="button"
                          className={`${z0 === z ? 'on' : ''}${soon ? ' soon' : ''}`}
                          aria-pressed={z0 === z}
                          aria-label={soon ? `${SIZE_NAME[z]}: ${c.label} (em breve)` : `${SIZE_NAME[z]}: ${label}`}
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
                      aria-label={s.semCor ? `Voltar a cor: ${label}` : `Sem cor: ${label}`}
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
      {editStack !== null && stackOpen && (
        <EditStackSheet
          s={saved[editStack]}
          grid={saved}
          byId={byId}
          onChange={(fn) => change((g) => fn(g, editStack))}
          onUndo={(before) => save(before)}
          onClose={() => setEditStack(null)}
        />
      )}
      {adding && <AddWidgetSheet groups={options} cards={byId} iconColors={iconColors} iconStyle={iconStyle} onAdd={(id, z) => change((g) => addWidget(g, id, z))} onClose={() => setAdding(false)} />}
    </>
  );
}

/**
 * Pilha fora do Personalizar: os widgets um embaixo do outro numa caixa que rola e para em cada um (como no iPhone).
 * Bolinhas na lateral: quantos há e qual está à vista (tocar leva até ele).
 * "Girar sozinha": ao mudar a parte do dia, vai para o widget da hora; deslizar continua valendo.
 */
function StackBody({
  s,
  members,
  sizes,
  fixed,
  byId,
  iconColors,
  iconStyle,
}: {
  s: WSlot;
  members: string[];
  sizes: WSize[];
  fixed: boolean;
  byId: Map<string, CardDef>;
  iconColors: 'mono' | 'cores';
  iconStyle: 'classico' | 'flat';
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const [height, setHeight] = useState<number | null>(null);
  const [vis, setVis] = useState<boolean[]>([]);
  const hour = useHour();
  const pages = () => [...(ref.current?.children ?? [])] as HTMLElement[];

  /** Página mais perto do topo da caixa; a altura da caixa acompanha a dela (cartões antigos não têm altura fixa). */
  const settle = () => {
    const el = ref.current;
    if (!el) return;
    const ps = pages();
    let best = 0;
    let dist = Infinity;
    ps.forEach((p, k) => {
      if (!p.offsetHeight) return;
      const dd = Math.abs(p.offsetTop - el.scrollTop);
      if (dd < dist) {
        dist = dd;
        best = k;
      }
    });
    setCur(best);
    const h = ps[best]?.offsetHeight;
    if (h) setHeight(h);
  };
  const goTo = (k: number, smooth: boolean) => {
    const el = ref.current;
    const p = pages()[k];
    if (!el || !p || !p.offsetHeight) return;
    el.scrollTo({ top: p.offsetTop, behavior: smooth ? 'smooth' : 'auto' });
    setCur(k);
    setHeight(p.offsetHeight);
  };

  // Quais widgets têm algo para mostrar (os vazios somem, como fora da pilha).
  useLayoutEffect(() => {
    const v = pages().map((p) => p.childNodes.length > 0);
    if (v.join() !== vis.join()) setVis(v);
  });
  // Altura certa ao abrir e quando o conteúdo muda (dados que chegam depois).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => settle());
    pages().forEach((p) => ro.observe(p));
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [members.join()]);
  // Girar sozinha: ao ligar e a cada parte do dia, mostra o widget da hora.
  const part = s.girar ? dayPart(hour) : null;
  useLayoutEffect(() => {
    if (part) goTo(rotateIndex(members.map((id) => rotateKey(id, modOf(id))), hour), false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part, members.join()]);
  // Para de rolar: assenta na página (scrollend onde houver; senão, um instante depois do último movimento).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let t = 0;
    const onScroll = () => {
      window.clearTimeout(t);
      t = window.setTimeout(settle, 140);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(t);
      el.removeEventListener('scroll', onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shownK = vis.map((v, k) => (v ? k : -1)).filter((k) => k >= 0);
  return (
    <>
      <div ref={ref} className="wslot-body wstack-body" style={height && !fixed ? { height } : undefined}>
        {members.map((id, k) => {
          const c = byId.get(id);
          const tone = widgetTone(modOf(id), s.semCor, iconColors, iconStyle);
          return (
            <article key={id} className={`wstack-page${tone ? ' toned' : ''}`} data-tone={tone ?? undefined} aria-label={c?.label}>
              {nodeOf(c, sizes[k])}
            </article>
          );
        })}
      </div>
      {shownK.length > 1 && (
        <div className="wstack-dots" role="group" aria-label="Widgets da pilha">
          {shownK.map((k, n) => (
            <button
              key={members[k]}
              type="button"
              className={k === cur ? 'on' : ''}
              aria-label={`${byId.get(members[k])?.label ?? 'Widget'} (${n + 1} de ${shownK.length})`}
              aria-current={k === cur}
              onClick={() => goTo(k, true)}
            />
          ))}
        </div>
      )}
    </>
  );
}

/** "Editar pilha": ordem (arrastar pela alça), tirar (deslizar para o lado ou ×), "+ Adicionar" e "Girar sozinha". */
function EditStackSheet({
  s,
  grid,
  byId,
  onChange,
  onUndo,
  onClose,
}: {
  s: WSlot;
  grid: WSlot[];
  byId: Map<string, CardDef>;
  onChange: (fn: (g: WSlot[], i: number) => WSlot[]) => void;
  onUndo: (before: WSlot[]) => void;
  onClose: () => void;
}) {
  const members = s.widgets.filter((w) => byId.has(w));
  const [order, setOrder] = useState<string[] | null>(null);
  const list = order ?? members;
  const [adding, setAdding] = useState(false);
  const [swipe, setSwipe] = useState<{ id: string; dx: number } | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const sw = useRef<{ id: string; x: number; y: number; pid: number; on: boolean } | null>(null);
  const zOf = (id: string) => shownSize(s.tamanho, sizesOf(byId.get(id)));
  const z0 = zOf(members[0]);

  const take = (id: string) => {
    const before = grid;
    onChange((g, i) => unstack(g, i, id));
    notify(`${byId.get(id)?.label ?? 'Widget'} voltou ao Início`, members.length === 2 ? 'Ficou um só: a pilha se desfez.' : 'Saiu da pilha e ficou logo ao lado dela.', {
      action: { label: 'Desfazer', fn: () => onUndo(before) },
    });
  };

  // Arrastar pela alça: o widget vai para a posição sob o dedo.
  const grab = (e: RPointerEvent<HTMLButtonElement>, id: string) => {
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    let cur = [...list];
    const move = (ev: PointerEvent) => {
      const rows = [...(listRef.current?.children ?? [])] as HTMLElement[];
      let to = rows.findIndex((r) => {
        const b = r.getBoundingClientRect();
        return ev.clientY < b.top + b.height / 2;
      });
      if (to < 0) to = rows.length - 1;
      const from = cur.indexOf(id);
      if (to === from) return;
      cur = [...cur];
      cur.splice(from, 1);
      cur.splice(to, 0, id);
      setOrder(cur);
    };
    const up = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', up);
      handle.removeEventListener('pointercancel', up);
      if (cur.join() !== members.join()) onChange((g, i) => orderStack(g, i, cur));
      setOrder(null);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', up);
    handle.addEventListener('pointercancel', up);
  };

  // Deslizar a linha para o lado tira o widget da pilha.
  const rowDown = (e: RPointerEvent<HTMLLIElement>, id: string) => {
    if ((e.target as HTMLElement).closest('button')) return;
    sw.current = { id, x: e.clientX, y: e.clientY, pid: e.pointerId, on: false };
  };
  const rowMove = (e: RPointerEvent<HTMLLIElement>) => {
    const p = sw.current;
    if (!p || p.pid !== e.pointerId) return;
    const dx = e.clientX - p.x;
    if (!p.on) {
      if (Math.abs(e.clientY - p.y) > 10) return void (sw.current = null);
      if (Math.abs(dx) < 10) return;
      p.on = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setSwipe({ id: p.id, dx: Math.min(0, dx) });
  };
  const rowUp = () => {
    const p = sw.current;
    sw.current = null;
    if (p?.on && swipe && swipe.dx < -90) take(p.id);
    setSwipe(null);
  };

  const options = toAdd(
    catalogOf(byId).filter((w) => byId.has(w.id) && !members.includes(w.id) && zOf(w.id) === z0),
    s.widgets.map((w) => ({ tamanho: s.tamanho, semCor: false, widgets: [w], girar: false })),
    MODULE_ORDER,
  ).flatMap((g) => g.widgets);

  return (
    <Sheet title="Editar pilha" onClose={onClose}>
      <ul className="wstack-list" ref={listRef}>
        {list.map((id) => {
          const c = byId.get(id);
          const mod = modOf(id);
          const dx = swipe?.id === id ? swipe.dx : 0;
          return (
            <li
              key={id}
              className={dx < -90 ? 'out' : ''}
              onPointerDown={(e) => rowDown(e, id)}
              onPointerMove={rowMove}
              onPointerUp={rowUp}
              onPointerCancel={rowUp}
            >
              <span className="wstack-row" style={dx ? { transform: `translateX(${dx}px)` } : undefined}>
                <button type="button" className="wstack-grip" aria-label={`Arrastar ${c?.label} para mudar a ordem`} onPointerDown={(e) => grab(e, id)}>
                  <Icon name="grip" size={18} />
                </button>
                <span className="wstack-name">
                  <strong>{c?.label}</strong>
                  <span className="muted small">{mod ? moduleName(mod) : 'Geral'}</span>
                </span>
                <button type="button" className="icon-btn" aria-label={`Tirar ${c?.label} da pilha`} onClick={() => take(id)}>
                  <Icon name="x" size={16} />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <p className="muted small">Arraste pela alça para mudar a ordem; deslize para o lado para tirar (ele volta ao Início, ao lado da pilha). Com um só, a pilha se desfaz.</p>
      {adding ? (
        <section className="wadd-group">
          <h4>Adicionar à pilha</h4>
          {options.length === 0 && <p className="muted">Nenhum outro widget deste tamanho para adicionar.</p>}
          <ul className="wstack-list">
            {options.map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  className="wstack-row wstack-add"
                  onClick={() => {
                    onChange((g, i) => addToStack(g, i, w.id));
                    notify(`${w.label} entrou na pilha`);
                    setAdding(false);
                  }}
                >
                  <Icon name="plusCircle" size={18} />
                  <span className="wstack-name">
                    <strong>{w.label}</strong>
                    <span className="muted small">{w.mod ? moduleName(w.mod) : 'Geral'}{inGridOf(grid, w.id) ? ' · sai do lugar onde está' : ''}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <button type="button" className="btn soft block" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Adicionar
        </button>
      )}
      <div className="toggle-row">
        <div>
          <strong>Girar sozinha</strong>
          <span className="muted small">Mostra o widget da hora: manhã Tempo e Água, tarde Agenda e Finanças, noite Diário.</span>
        </div>
        <Toggle checked={s.girar} onChange={(v) => onChange((g, i) => setGirar(g, i, v))} label="Girar sozinha" />
      </div>
    </Sheet>
  );
}

const inGridOf = (grid: WSlot[], id: string) => grid.some((s) => s.widgets.includes(id));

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
