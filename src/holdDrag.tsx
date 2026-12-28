import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { reorder } from './cardLayout';

/**
 * E84 (15/12): segurar e arrastar para mudar a ordem (menu da gaveta).
 * - Segurar meio segundo solta o item; mexer o dedo antes disso é rolagem (nada muda).
 * - Arrastando, os outros abrem espaço deslizando (sem tremer, sem mudar tamanho ou cor).
 * - Soltar fixa a posição (`onDrop` recebe a ordem nova). Toque rápido continua abrindo, como hoje.
 * Cada item do grupo precisa de `data-drag-id`; o grupo é o elemento do `ref`.
 * Também nos cartões dos Mini games (N2.26), onde quem rola perto da borda é a página.
 * M84: com `onHold`, segurar só avisa (Notas marca a nota); mexer o dedo sem soltar é que levanta o item (`onLift`).
 */
export const HOLD_MS = 450;
const SLOP = 8;

/** Arrastando agora, ou acabou de soltar (para a gaveta não abrir o item nem fechar junto). */
export const holdDrag = { active: false, until: 0 };

interface Drag {
  id: string;
  float: HTMLElement;
  ox: number;
  oy: number;
}

interface HoldOpts {
  onHold?: (id: string) => void;
  onLift?: () => void;
  /** Estes dois podem trocar de lugar? (ex.: nota fixada não se mistura com as soltas) */
  canSwap?: (a: string, b: string) => boolean;
}

export function useHoldDrag(ids: string[], onDrop: (ids: string[]) => void, opts: HoldOpts = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState<string[] | null>(null);
  const [dragId, setDragId] = useState<string | null>(null);
  const order = live ?? ids;
  const orderRef = useRef(order);
  orderRef.current = order;
  const dropRef = useRef(onDrop);
  dropRef.current = onDrop;
  const optsRef = useRef(opts);
  optsRef.current = opts;
  const before = useRef<Map<string, DOMRect> | null>(null);
  const moving = useRef(new Map<string, number>());

  const cells = () => [...(ref.current?.querySelectorAll<HTMLElement>(':scope > [data-drag-id]') ?? [])];

  // Os outros deslizam até o lugar novo (FLIP: mede antes, troca, anima a diferença).
  useLayoutEffect(() => {
    const was = before.current;
    before.current = null;
    if (!was || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    for (const el of cells()) {
      const id = el.dataset.dragId!;
      const a = was.get(id);
      if (!a || id === dragId) continue;
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (!dx && !dy) continue;
      moving.current.set(id, performance.now() + 200);
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 200, easing: 'ease' });
    }
  }, [live]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let press: { el: HTMLElement; id: string; x: number; y: number; timer: number } | null = null;
    let drag: Drag | null = null;
    /** M84: já segurou (o item está marcado), mas o dedo ainda não andou. */
    let held: { id: string; x: number; y: number } | null = null;
    /** Último item trocado: só troca com ele de novo depois de o dedo sair de cima (cartões de alturas diferentes). */
    let swapped = '';
    const place = (x: number, y: number) => {
      if (!drag) return;
      const r = box.getBoundingClientRect();
      drag.float.style.left = `${x - drag.ox - r.left}px`;
      drag.float.style.top = `${y - drag.oy - r.top}px`;
    };
    // Fora da gaveta: dedo parado perto da borda da tela rola a página, e o item solto continua embaixo dele.
    const finger = { x: 0, y: 0 };
    let edge = 0;
    const edgeScroll = () => {
      const top = 90;
      const bottom = window.innerHeight - 110;
      const by = finger.y < top ? finger.y - top : finger.y > bottom ? finger.y - bottom : 0;
      if (!by) return;
      window.scrollBy(0, Math.max(-9, Math.min(9, by / 6)));
      place(finger.x, finger.y);
    };
    const buzz = () => {
      try {
        navigator.vibrate?.(15);
      } catch {
        /* sem vibração */
      }
    };
    const start = () => {
      if (!press) return;
      const { el, id, x, y } = press;
      press = null;
      if (!optsRef.current.onHold) return lift(el, id, x, y);
      held = { id, x, y };
      holdDrag.active = true;
      buzz();
      optsRef.current.onHold(id);
    };
    const lift = (el: HTMLElement, id: string, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const float = el.cloneNode(true) as HTMLElement;
      float.removeAttribute('data-drag-id');
      float.removeAttribute('href');
      float.classList.add('drag-float');
      float.setAttribute('aria-hidden', 'true');
      float.style.width = `${r.width}px`;
      float.style.height = `${r.height}px`;
      box.appendChild(float);
      swapped = '';
      drag = { id, float, ox: x - r.left, oy: y - r.top };
      place(x, y);
      Object.assign(finger, { x, y });
      if (!box.closest('.pull-body')) edge = window.setInterval(edgeScroll, 16);
      holdDrag.active = true;
      setDragId(id);
      setLive([...orderRef.current]);
      if (!optsRef.current.onHold) buzz();
    };
    const down = (e: PointerEvent) => {
      if (e.button > 0 || drag || held) return;
      const el = (e.target as Element).closest<HTMLElement>('[data-drag-id]');
      if (!el || el.parentElement !== box) return;
      press = { el, id: el.dataset.dragId!, x: e.clientX, y: e.clientY, timer: window.setTimeout(start, HOLD_MS) };
    };
    const move = (e: PointerEvent) => {
      if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > SLOP) {
        window.clearTimeout(press.timer);
        press = null;
      }
      if (held && Math.hypot(e.clientX - held.x, e.clientY - held.y) > SLOP) {
        const { id, x, y } = held;
        held = null;
        const el = box.querySelector<HTMLElement>(`:scope > [data-drag-id="${CSS.escape(id)}"]`);
        optsRef.current.onLift?.();
        if (el) lift(el, id, x, y);
        else holdDrag.active = false;
      }
      if (!drag) return;
      Object.assign(finger, { x: e.clientX, y: e.clientY });
      place(e.clientX, e.clientY);
      const t = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-drag-id]');
      const tid = t?.dataset.dragId;
      if (tid !== swapped) swapped = '';
      const free = tid && tid !== swapped && tid !== drag.id && (moving.current.get(tid) ?? 0) < performance.now();
      if (t && t.parentElement === box && free && optsRef.current.canSwap?.(drag.id, tid) !== false) {
        swapped = tid;
        const next = reorder(orderRef.current, drag.id, tid);
        if (next !== orderRef.current) {
          before.current = new Map(cells().map((c) => [c.dataset.dragId!, c.getBoundingClientRect()]));
          setLive(next);
        }
      }
      // Perto da borda, a lista rola sozinha.
      const scroller = box.closest<HTMLElement>('.pull-body');
      if (scroller) {
        const sr = scroller.getBoundingClientRect();
        if (e.clientY > sr.bottom - 36) scroller.scrollTop += 8;
        else if (e.clientY < sr.top + 36) scroller.scrollTop -= 8;
      }
    };
    const up = () => {
      if (press) {
        window.clearTimeout(press.timer);
        press = null;
      }
      window.clearInterval(edge);
      // Segurou e soltou sem mexer: o item fica marcado, e o toque que sobra não abre nada.
      if (held) {
        held = null;
        holdDrag.active = false;
        holdDrag.until = performance.now() + 120;
        return;
      }
      if (!drag) return;
      const d = drag;
      drag = null;
      holdDrag.active = false;
      holdDrag.until = performance.now() + 450;
      const final = orderRef.current;
      dropRef.current(final);
      setLive(null);
      setDragId(null);
      // O item solto desliza até o lugar e some (o de verdade aparece ali).
      const hole = box.querySelector<HTMLElement>(`:scope > [data-drag-id="${CSS.escape(d.id)}"]`);
      const done = () => d.float.remove();
      if (!hole || matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
      const br = box.getBoundingClientRect();
      const hr = hole.getBoundingClientRect();
      d.float.style.transition = 'left .18s ease, top .18s ease';
      d.float.style.left = `${hr.left - br.left}px`;
      d.float.style.top = `${hr.top - br.top}px`;
      window.setTimeout(done, 190);
    };
    // Arrastando: a lista não rola nem a gaveta desce.
    const touchMove = (e: TouchEvent) => {
      if (drag || held) e.preventDefault();
    };
    const click = (e: MouseEvent) => {
      if (drag || performance.now() < holdDrag.until) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    const menu = (e: Event) => {
      if ((e.target as Element).closest('[data-drag-id]')) e.preventDefault();
    };
    box.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    box.addEventListener('touchmove', touchMove, { passive: false });
    box.addEventListener('click', click, true);
    box.addEventListener('contextmenu', menu);
    return () => {
      if (press) window.clearTimeout(press.timer);
      window.clearInterval(edge);
      drag?.float.remove();
      holdDrag.active = false;
      box.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      box.removeEventListener('touchmove', touchMove);
      box.removeEventListener('click', click, true);
      box.removeEventListener('contextmenu', menu);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { ref, order, dragId };
}
