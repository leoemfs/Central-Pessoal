import { mostraCampo } from './iphone';

/**
 * E42: teclado do celular aberto.
 * - `body.kb-open` enquanto um campo de texto está em uso com o teclado aberto: a barra de baixo e o + somem.
 * - `--kb`: altura do teclado que fica por cima da página (0 quando o navegador já encolhe a tela),
 *   para a barra de formatação do editor ficar colada em cima do teclado.
 * - `--vvh`: altura que sobra à vista (M81: a folha Escrever cabe inteira acima do teclado).
 *
 * C36 (28/12): o `index.html` pede ao navegador que encolha a página com o teclado (`interactive-widget=resizes-content`),
 * e a barra fica presa no rodapé sem conta nenhuma (`--kb` = 0). Onde ele não aceita (iPhone), a conta continua,
 * mas só é refeita quando o deslize para: refazer a cada movimento era o que fazia a barra tremer.
 */
const EDITABLE = 'input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range]):not([type=color]):not([type=file]), textarea, select, [contenteditable="true"]';
/** Onde fechar o teclado termina a edição (a barra some junto). No Notebook não: lá quem termina é o Salvar (C20). */
const LEAVES = '.notes-editor, .v-diario, .dia-cheio';
const SLIDE_MS = 120;

export function isEditable(el: Element | null): boolean {
  return !!el && el.matches?.(EDITABLE) === true;
}

export function initKeyboard() {
  if (typeof window === 'undefined' || !window.matchMedia?.('(pointer: coarse)').matches) return;
  const vv = window.visualViewport;
  const root = document.documentElement;
  let tallest = window.innerHeight;
  let wasOpen = false;
  let slide = 0;
  let campo: Element | null = null;
  let wasVvh: string | undefined;
  let espera = 0;
  /** Na hora e de novo quando o teclado termina de subir (o iPhone também rola por conta própria). */
  const mostraJa = (el: Element) => {
    requestAnimationFrame(() => mostraCampo(el));
    window.clearTimeout(espera);
    espera = window.setTimeout(() => document.activeElement === el && mostraCampo(el), 350);
  };
  const last: Record<string, string> = {};
  const put = (name: string, px: number) => {
    const v = `${px}px`;
    if (last[name] === v) return;
    last[name] = v;
    root.style.setProperty(name, v);
  };
  const update = () => {
    window.clearTimeout(slide);
    tallest = Math.max(tallest, window.innerHeight);
    const visible = vv ? vv.height + vv.offsetTop : window.innerHeight;
    // Teclado aberto: a área visível ficou bem menor que a tela inteira.
    const open = tallest - (vv ? vv.height : window.innerHeight) > 150;
    const field = document.activeElement;
    // C36: fechou o teclado (voltar do celular) com o cursor ainda no texto: a edição termina.
    if (wasOpen && !open && isEditable(field) && field!.closest(LEAVES)) (field as HTMLElement).blur();
    wasOpen = open;
    // Parte da tela coberta pelo teclado (quando o navegador não encolhe a página).
    put('--kb', Math.max(0, Math.round(window.innerHeight - visible)));
    put('--vvh', Math.round(vv ? vv.height : window.innerHeight));
    document.body.classList.toggle('kb-open', open && isEditable(document.activeElement));
    // E101: no iPhone a janela encolhe para caber em cima do teclado: o campo em uso não pode ficar escondido.
    if (root.classList.contains('ios')) {
      const agora = open ? field : null;
      if (agora && (agora !== campo || wasVvh !== last['--vvh'])) mostraJa(agora);
      campo = agora;
      wasVvh = last['--vvh'];
    }
  };
  vv?.addEventListener('resize', update);
  // Deslizando a tela com o teclado aberto: espera parar.
  vv?.addEventListener('scroll', () => {
    window.clearTimeout(slide);
    slide = window.setTimeout(update, SLIDE_MS);
  });
  window.addEventListener('resize', update);
  // Girou a tela: a medida da tela inteira muda. Com o teclado aberto a página já vem encolhida, então usa a do aparelho.
  window.addEventListener('orientationchange', () => {
    window.setTimeout(() => {
      const { width, height } = window.screen;
      const full = Math.abs(window.innerWidth - width) <= Math.abs(window.innerWidth - height) ? height : width;
      tallest = isEditable(document.activeElement) ? full * 0.8 : 0;
      update();
    }, 300);
  });
  document.addEventListener('focusin', () => window.setTimeout(update, 50));
  document.addEventListener('focusout', () => window.setTimeout(update, 50));
  if (root.classList.contains('ios')) update();
}
