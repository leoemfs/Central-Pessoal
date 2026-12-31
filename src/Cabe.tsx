import { type HTMLAttributes, useLayoutEffect, useRef } from 'react';
import { escalaQueCabe } from './escala';

function ajustar(el: HTMLElement, min?: number) {
  el.style.removeProperty('--cabe');
  delete el.dataset.cabe;
  if (!el.clientWidth || el.scrollWidth <= el.clientWidth) return;
  // "muito": a letra ficaria pequena demais; o CSS da peça pode ceder outra coisa (ex.: o nome da linha quebra na tabela).
  for (const modo of ['pouco', 'muito']) {
    el.dataset.cabe = modo;
    const k = escalaQueCabe(el.clientWidth, (e) => {
      el.style.setProperty('--cabe', String(e));
      return el.scrollWidth;
    }, min);
    if (k >= 0.85 && el.scrollWidth <= el.clientWidth) break;
  }
  if (el.scrollWidth > el.clientWidth) el.dataset.cabe = 'nao'; // nem no menor tamanho
}

/**
 * C51: o texto fica numa linha só e a letra diminui **só quando não cabe** (valor em dinheiro, nome da barra de baixo).
 * O CSS da peça usa `calc(tamanho * var(--cabe, 1))`. Onde já cabe, nada muda.
 */
export function Cabe({ as: Tag = 'span', min, ...props }: HTMLAttributes<HTMLElement> & { as?: 'span' | 'div'; min?: number }) {
  const ref = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    if (ref.current) ajustar(ref.current, min);
  });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const larguras = () => `${el.clientWidth}|${el.parentElement?.clientWidth}`;
    let antes = larguras();
    const olho = new ResizeObserver(() => {
      if (larguras() === antes) return; // só a altura mudou (a própria letra)
      ajustar(el, min);
      antes = larguras();
    });
    olho.observe(el);
    if (el.parentElement) olho.observe(el.parentElement);
    let vivo = true;
    void document.fonts?.ready.then(() => vivo && ajustar(el, min));
    return () => {
      vivo = false;
      olho.disconnect();
    };
  }, [min]);
  return <Tag ref={(el: HTMLElement | null) => { ref.current = el; }} {...props} />;
}
