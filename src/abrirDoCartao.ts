/**
 * M91: uma tela que abre crescendo do cartão tocado e volta para ele ao sair, como no Google Keep.
 * Peça única (só no celular): a nota aberta chama direto; as telas com endereço próprio (Listas e Estudos, E97) passam por `abrirTela.ts`.
 *
 * - `janela` é a tela aberta: durante a animação ela flutua (`data-cresce`, CSS "M91") e muda de tamanho.
 * - `pagina` é o conteúdo dela, sempre do tamanho da tela inteira: só desliza e aumenta, sem quebrar linha de novo.
 * - `par`: o texto do cartão e o mesmo texto na tela (o título de um vira o título do outro).
 * - `de` null: não há cartão à vista; a tela só aparece ou some suave.
 */
const ABRE_MS = 360;
const FECHA_MS = 300;
const CURVA = 'cubic-bezier(.2,0,0,1)';

export interface AbrirDoCartao {
  janela: HTMLElement;
  pagina: HTMLElement;
  de: HTMLElement | null;
  par?: [HTMLElement, HTMLElement] | null;
  /** Some na primeira metade (a barra de cima da tela). */
  barra?: HTMLElement | null;
  abre: boolean;
  /** Chamada uma vez, quando acaba (ou na hora, com "reduzir movimento"). */
  pronto: () => void;
}

/** "Reduzir movimento" ligado no aparelho. */
export const calmo = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fundo que se vê atrás do elemento (linha de lista é transparente: vale o cartão em volta). */
function fundo(el: HTMLElement): string {
  for (let e: HTMLElement | null = el; e; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    if (c && c !== 'transparent' && !/^rgba\(.*, 0\)$/.test(c)) return c;
  }
  return getComputedStyle(document.body).backgroundColor;
}

/** Começo e meio da primeira linha de texto (sem contar um ícone antes dela), e o tamanho da letra. */
function linha(el: HTMLElement): { x: number; y: number; letra: number } {
  const cs = getComputedStyle(el);
  const letra = parseFloat(cs.fontSize) || 16;
  const textos = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  while (textos.nextNode()) {
    if (!textos.currentNode.nodeValue?.trim()) continue;
    const trecho = document.createRange();
    trecho.selectNodeContents(textos.currentNode);
    const q = trecho.getClientRects()[0];
    if (q) return { x: q.left, y: q.top + q.height / 2, letra };
  }
  // Campo de texto ou texto vazio: pela caixa.
  const r = el.getBoundingClientRect();
  const alta = el instanceof HTMLInputElement ? r.height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) : parseFloat(cs.lineHeight) || letra * 1.4;
  return { x: r.left + parseFloat(cs.paddingLeft), y: r.top + parseFloat(cs.paddingTop) + alta / 2, letra };
}

/** Devolve a função que termina na hora (abrir outra coisa no meio da animação). */
export function abrirDoCartao({ janela, pagina, de, par, barra, abre, pronto }: AbrirDoCartao): () => void {
  if (calmo()) {
    pronto();
    return () => {};
  }
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const ms = abre ? ABRE_MS : FECHA_MS;
  const anims: Animation[] = [];
  /** Os quadros vão sempre do cartão para a tela; ao fechar, tocam de trás para a frente. */
  const anima = (el: HTMLElement, quadros: Keyframe[], easing = CURVA) => {
    const k = quadros.map((q, i) => ({ offset: i / (quadros.length - 1), ...q }));
    anims.push(el.animate(abre ? k : k.reverse().map((q) => ({ ...q, offset: 1 - q.offset! })), { duration: ms, easing, fill: 'both' }));
  };

  // Tudo é medido antes de a janela mudar de tamanho.
  const corTela = getComputedStyle(janela).backgroundColor;
  janela.dataset.cresce = '';
  pagina.style.width = `${W}px`;
  pagina.style.height = `${H}px`;
  const sombra = document.createElement('div');
  sombra.className = 'cresce-sombra';
  document.body.appendChild(sombra);
  anima(sombra, [{ opacity: 0 }, { opacity: 0.6 }], 'linear');

  let copia: HTMLElement | null = null;
  if (!de) {
    anima(janela, [{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }]);
  } else {
    const r = de.getBoundingClientRect();
    const cs = getComputedStyle(de);
    // Bola do +: raio de verdade (999px ou 50%), senão a tela cresce arredondada demais.
    const raio = Math.min(cs.borderTopLeftRadius.includes('%') ? (parseFloat(cs.borderTopLeftRadius) / 100) * r.width : parseFloat(cs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
    const borda = parseFloat(cs.borderTopWidth) && par ? cs.borderTopColor : 'transparent';
    if (par) {
      const a = linha(par[0]);
      const b = linha(par[1]);
      const s = a.letra / b.letra;
      const c = { x: a.x - r.left, y: a.y - r.top };
      // Tela rolada, com o título lá em cima: ela encolhe pelo que está à vista, sem deixar um vazio no alto.
      b.y = Math.max(b.y, c.y / s);
      copia = de.cloneNode(true) as HTMLElement;
      copia.classList.add('cresce-copia');
      copia.removeAttribute('data-drag-id');
      copia.setAttribute('aria-hidden', 'true');
      copia.style.cssText = `width:${r.width}px`;
      anima(pagina, [{ transform: `translate(${c.x - b.x * s}px, ${c.y - b.y * s}px) scale(${s})` }, { transform: 'translate(0px, 0px) scale(1)' }]);
      anima(pagina, [{ opacity: 0 }, { opacity: 0, offset: 0.12 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], 'linear');
      anima(copia, [{ transform: 'translate(0px, 0px) scale(1)' }, { transform: `translate(${b.x - c.x / s}px, ${b.y - c.y / s}px) scale(${1 / s})` }]);
      anima(copia, [{ opacity: 1 }, { opacity: 1, offset: 0.08 }, { opacity: 0, offset: 0.45 }, { opacity: 0 }], 'linear');
      janela.appendChild(copia);
    } else anima(pagina, [{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], 'linear');
    if (barra) anima(barra, [{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], 'linear');
    anima(janela, [
      { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: `${raio}px`, backgroundColor: fundo(de), boxShadow: `0 0 0 1px ${borda}` },
      { left: '0px', top: '0px', width: `${W}px`, height: `${H}px`, borderRadius: '0px', backgroundColor: corTela, boxShadow: '0 0 0 1px transparent' },
    ]);
    de.style.visibility = 'hidden';
  }

  let acabou = false;
  const acaba = () => {
    if (acabou) return;
    acabou = true;
    window.clearTimeout(limite);
    pronto();
    delete janela.dataset.cresce;
    pagina.style.width = pagina.style.height = '';
    if (de) de.style.visibility = '';
    copia?.remove();
    sombra.remove();
    anims.forEach((a) => a.cancel());
  };
  // Aba escondida pausa as animações: o limite garante que a tela não fica presa no meio.
  const limite = window.setTimeout(acaba, ms + 250);
  Promise.all(anims.map((a) => a.finished)).then(acaba, () => {});
  return acaba;
}
