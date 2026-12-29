/**
 * M91: uma tela cheia que nasce do cartão tocado e volta para ele, como no Google Keep.
 * A janela (`win`) muda de lugar e de tamanho; o conteúdo (`inner`, já do tamanho da tela) cresce junto,
 * e o título do cartão vira o título da tela (`pair`), enquanto um aparece e o outro some.
 * Sem `card`, a tela só aparece (ou some) suave. Peça única: outras telas só chamam (E97).
 */
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface MorphOpts {
  opening: boolean;
  /** Presa à tela (`position: fixed`), com o tamanho da tela; corta o que passa dela. */
  win: HTMLElement;
  inner: HTMLElement;
  /** De onde nasce ou para onde volta: um cartão ou um botão. */
  card: HTMLElement | null;
  /** O mesmo texto nos dois lados: no cartão e dentro de `inner`. Sem ele, o conteúdo só aparece no fim (botão +). */
  pair?: [HTMLElement, HTMLElement] | null;
  /** Barra de dentro, que só aparece na segunda metade. */
  bar?: HTMLElement | null;
  done: () => void;
}

const px = (n: number) => `${n}px`;
const num = (v: string) => parseFloat(v) || 0;
/** Onde as letras começam (o cartão pode ter um ícone antes do título). */
function textLeft(el: HTMLElement): number {
  const node = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
  if (!node) return el.getBoundingClientRect().left;
  const range = document.createRange();
  range.selectNodeContents(node);
  return range.getBoundingClientRect().left;
}

/** Começa a animação; a função devolvida termina na hora (outro toque no meio do caminho). */
export function morph({ opening, win, inner, card, pair, bar, done }: MorphOpts): () => void {
  const W = window.innerWidth;
  const H = window.innerHeight;
  const duration = opening ? 360 : 300;
  const anims: Animation[] = [];
  /** Os passos vão sempre do cartão para a tela; na volta, ao contrário. */
  const run = (el: Element, steps: Keyframe[], easing = 'cubic-bezier(.2,0,0,1)') => {
    let k = steps.map((s, i) => ({ offset: i / (steps.length - 1), ...s }));
    if (!opening) k = k.reverse().map((s) => ({ ...s, offset: 1 - (s.offset as number) }));
    anims.push(el.animate(k, { duration, easing, fill: 'both' }));
  };
  const dim = document.createElement('div');
  dim.className = 'morph-dim';
  // Abrindo, segura os toques na lista; fechando, ela já responde.
  dim.style.pointerEvents = opening ? 'auto' : 'none';
  document.body.appendChild(dim);
  let ghost: HTMLElement | null = null;
  let over = false;
  const end = () => {
    if (over) return;
    over = true;
    dim.remove();
    ghost?.remove();
    if (card) card.style.visibility = '';
    done();
    anims.forEach((a) => a.cancel());
  };

  run(dim, [{ opacity: 0 }, { opacity: 0.6 }], 'linear');
  if (!card) run(win, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }]);
  else {
    const r = card.getBoundingClientRect();
    const cs = getComputedStyle(card);
    const box = { left: px(r.left), top: px(r.top), width: px(r.width), height: px(r.height) };
    if (pair) {
      const [from, to] = pair;
      const f = from.getBoundingClientRect();
      const t = to.getBoundingClientRect();
      const o = inner.getBoundingClientRect();
      const ts = getComputedStyle(to);
      // Letra do cartão ÷ letra da tela: com os dois no mesmo tamanho e lugar, um vira o outro sem pulo.
      const s = num(getComputedStyle(from).fontSize) / num(ts.fontSize) || 1;
      const cx = textLeft(from) - r.left;
      const cy = f.top - r.top;
      const tx = t.left - o.left + num(ts.paddingLeft);
      // Título rolado para fora da vista: o texto que está na tela some no lugar, sem correr até o começo.
      const away = t.bottom <= o.top + (bar?.offsetHeight ?? 0) ? inner.scrollTop : 0;
      const ty = t.top - o.top + num(ts.paddingTop) + away;
      ghost = card.cloneNode(true) as HTMLElement;
      ghost.classList.add('morph-ghost');
      ghost.removeAttribute('data-drag-id');
      ghost.style.width = px(r.width);
      ghost.style.height = px(r.height);
      win.appendChild(ghost);
      run(inner, [{ transform: `translate(${px(cx - tx * s)}, ${px(cy - ty * s)}) scale(${s})` }, { transform: 'translate(0px, 0px) scale(1)' }]);
      run(inner, [{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], 'linear');
      run(ghost, [{ transform: 'translate(0px, 0px) scale(1)' }, { transform: `translate(${px(tx - cx / s)}, ${px(ty - cy / s)}) scale(${1 / s})` }]);
      run(ghost, [{ opacity: 1 }, { opacity: 1, offset: 0.08 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }], 'linear');
    } else run(inner, [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], 'linear');
    if (bar) run(bar, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], 'linear');
    run(win, [
      { ...box, borderRadius: cs.borderTopLeftRadius, backgroundColor: cs.backgroundColor, boxShadow: `0 0 0 1px ${num(cs.borderTopWidth) ? cs.borderTopColor : 'transparent'}` },
      { left: '0px', top: '0px', width: px(W), height: px(H), borderRadius: '0px', backgroundColor: getComputedStyle(win).backgroundColor, boxShadow: '0 0 0 1px transparent' },
    ]);
    card.style.visibility = 'hidden';
  }
  void Promise.all(anims.map((a) => a.finished)).then(end, () => undefined);
  return end;
}
