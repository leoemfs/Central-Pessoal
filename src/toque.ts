/**
 * E93 parte 2: marca o tablet usado com o dedo (`html.tablet`). O CSS dá 44 px de área de toque aos botões
 * e o "mouse por cima" só vale enquanto o dedo encosta (`vite.config.ts`). Com mouse, nada muda.
 */
export function ehTablet(dedo: boolean, largura: number, altura: number): boolean {
  return dedo && Math.min(largura, altura) >= 600;
}

/** E105: celular usado com o dedo (`html.celular`): a mesma camada de toque do tablet, sem mudar tamanho nem espaço de nada. */
export function ehCelular(dedo: boolean, largura: number, altura: number): boolean {
  return dedo && Math.min(largura, altura) < 600;
}

export function initToque() {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  const dedo = window.matchMedia('(pointer: coarse)');
  // Medidas do aparelho, não da janela: abrir o teclado ou dividir a tela não muda nada.
  const marcar = () => {
    const { width, height } = window.screen;
    document.documentElement.classList.toggle('tablet', ehTablet(dedo.matches, width, height));
    document.documentElement.classList.toggle('celular', ehCelular(dedo.matches, width, height));
  };
  marcar();
  // Encaixou ou tirou o mouse, ou abriu um aparelho dobrável.
  dedo.addEventListener('change', marcar);
  window.addEventListener('resize', marcar);
}
