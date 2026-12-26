import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { groupHeads, placeCols, widen, type ColSpot } from './cols';

const GAP = 16;
/** Celular, em pé ou deitado, fica de fora. Sem olhar só a altura: o teclado do tablet deitado também a encolhe. */
const BIG = '(min-width: 700px) and (min-height: 500px), (min-width: 1000px)';
/** Texto com apoio ao lado: a partir daqui, como no Diário (o tablet em pé segue numa coluna). */
const DESK = '(min-width: 900px)';
/** Ficam na largura toda: títulos de parte, textos soltos, as faixas de Personalizar e o que tiver `data-full`. */
const FULL = 'p, h2, .section-head, .ev-head, .chips, .editbar, .hidden-cards, [data-full]';
/** Títulos e notas que andam colados ao cartão seguinte (Configurações). */
const HEAD = 'h3.set-block, .set-note';
/** Espaço entre o título e o seu cartão. */
const HEAD_GAP = 4;

/** Presos no topo ao rolar: a área deles na grade vai até o fim, senão sairiam junto com a própria linha. */
const STUCK = '.editbar, .market-add, .cols-stick';

/** Os cartões de verdade: entra nos invólucros sem caixa (display: contents) e pula janelas e vazios. */
function collect(root: HTMLElement, out: HTMLElement[] = []): HTMLElement[] {
  for (const el of root.children) {
    if (!(el instanceof HTMLElement)) continue;
    const st = getComputedStyle(el);
    if (st.display === 'contents') collect(el, out);
    else if (st.display !== 'none' && st.position !== 'fixed' && st.position !== 'absolute') out.push(el);
  }
  return out;
}

/**
 * E88 (partes 3 e 4): em tela grande, a tela do módulo usa a largura toda e os cartões vão para 2 colunas.
 * A largura é a mesma em todas as telas (`--mid-w` em styles.css, E89). No celular, o invólucro não tem caixa: nada muda.
 * `min`: largura do miolo a partir da qual cabem as 2 colunas.
 *
 * E93 (parte 3), `apoio`: o conteúdo (texto ou lista principal) à esquerda, com largura de leitura, e o que tiver
 * `data-apoio` à direita. A ordem no código é a do celular; `data-full` fica na largura toda, em cima.
 * `children` pode ser uma função: recebe se as 2 colunas estão valendo, para a tela que separa um cartão em dois.
 */
export function Cols({ children, min = 700, apoio = false }: { children: ReactNode | ((on: boolean) => ReactNode); min?: number; apoio?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [split, setSplit] = useState(false);
  useLayoutEffect(() => {
    const root = ref.current;
    const parent = root?.parentElement;
    if (!root || !parent) return;
    const mq = window.matchMedia(apoio ? DESK : BIG);
    let items: HTMLElement[] = [];
    let cols: ColSpot['col'][] = [];
    const clear = (el: HTMLElement) => {
      el.style.gridColumn = '';
      el.style.gridRow = '';
    };
    const sizes = new ResizeObserver(() => layout());

    function layout() {
      const ps = getComputedStyle(parent!);
      const width = parent!.clientWidth - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
      const on = mq.matches && width >= min;
      root!.classList.toggle('on', on);
      setSplit(on);
      const next = on ? collect(root!) : [];
      const same = next.length === items.length && next.every((el, i) => el === items[i]);
      if (!same) {
        for (const el of items) if (!next.includes(el)) (clear(el), sizes.unobserve(el));
        for (const el of next) if (!items.includes(el)) sizes.observe(el);
        items = next;
        cols = [];
      }
      if (!on) return;
      const heads = items.map((el) => el.matches(HEAD));
      const groups = groupHeads(heads);
      const pins = groups.map((g) => (items[g[0]].closest('[data-apoio]') ? 1 : 0) as 0 | 1);
      const alone = !pins.includes(1); // sem apoio nenhum na tela, o conteúdo fica com a largura toda
      const full = apoio
        ? groups.map((g) => alone || items[g[0]].matches('.editbar, [data-full]'))
        : widen(groups.map((g) => g.every((i) => heads[i]) || items[g[g.length - 1]].matches(FULL)));
      // Primeiro a largura de cada um, depois a altura que ele tem nela.
      groups.forEach((g, n) => {
        for (const i of g) {
          const el = items[i];
          if (full[n]) el.style.gridColumn = '1 / -1';
          else if (apoio) el.style.gridColumn = String(pins[n] + 1);
          else if (!el.style.gridColumn || el.style.gridColumn === '1 / -1') el.style.gridColumn = '1';
        }
      });
      const heights = items.map((el) => {
        const st = getComputedStyle(el);
        return Math.ceil(el.offsetHeight + parseFloat(st.marginTop) + parseFloat(st.marginBottom));
      });
      const tall = (g: number[]) => g.reduce((sum, i) => sum + heights[i], HEAD_GAP * (g.length - 1));
      const { spots, height } = placeCols(groups.map((g, n) => ({ full: full[n], h: tall(g), pin: apoio ? pins[n] : undefined })), GAP, cols);
      cols = spots.map((s) => s.col);
      groups.forEach((g, n) => {
        const { col } = spots[n];
        let top = spots[n].top;
        for (const i of g) {
          const el = items[i];
          if (col !== 'full') el.style.gridColumn = String(col + 1);
          const h = el.matches(STUCK) ? height - top : heights[i];
          el.style.gridRow = `${top + 1} / span ${Math.max(1, h)}`;
          top += heights[i] + HEAD_GAP;
        }
      });
    }

    layout();
    sizes.observe(parent);
    const changes = new MutationObserver(layout);
    changes.observe(root, { childList: true, subtree: true });
    mq.addEventListener('change', layout);
    return () => {
      sizes.disconnect();
      changes.disconnect();
      mq.removeEventListener('change', layout);
    };
  }, [min, apoio]);
  return (
    <div ref={ref} className={apoio ? 'cols2 apoio' : 'cols2'}>
      {typeof children === 'function' ? children(split) : children}
    </div>
  );
}
