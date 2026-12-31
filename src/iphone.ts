/**
 * E101 parte 2: o que só o iPhone (e o iPad) precisa. Marca `html.ios`; no Android e no computador, nada daqui roda.
 * - `--tela`: a altura que o app ocupa de verdade. No app instalado, o `vh` do iPhone conta também a faixa da hora,
 *   e as janelas subiam além do visível.
 * - Página de trás parada: o dedo numa janela, no menu ou na barra não puxa a tela de baixo (o iPhone ignora `overflow: hidden`).
 */
interface Aparelho {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}
/** iPhone ou iPad, em qualquer navegador: todos usam o motor do Safari. O iPad se apresenta como Mac, mas tem toque. */
export const ehIPhone = (n: Aparelho): boolean => /iP(hone|ad|od)/.test(n.userAgent) || (n.platform === 'MacIntel' && (n.maxTouchPoints ?? 0) > 1);
export const noIPhone = (): boolean => typeof navigator !== 'undefined' && ehIPhone(navigator);

export interface Caixa {
  scrollHeight: number;
  clientHeight: number;
  scrollWidth: number;
  clientWidth: number;
  /** `overflow-y` e `overflow-x` já calculados. */
  y: string;
  x: string;
}
const rola = (o: string) => o === 'auto' || o === 'scroll';
/** O dedo andou `dx`, `dy`: esta caixa tem o que rolar nesse sentido? */
export const temRolagem = (c: Caixa, dx: number, dy: number): boolean =>
  Math.abs(dx) > Math.abs(dy) ? rola(c.x) && c.scrollWidth > c.clientWidth + 1 : rola(c.y) && c.scrollHeight > c.clientHeight + 1;

/** Tudo o que fica por cima da página (a barra de baixo já não rola nada: `touch-action: none`). */
const POR_CIMA = '.pull-shade, .pull-drawer, .sheet-backdrop, .fullscreen, .page-menu-shade, .page-menu, .voz';

const TREMIDA = 8;

export function initIPhone() {
  if (!noIPhone()) return;
  const root = document.documentElement;
  root.classList.add('ios');
  // Com o teclado aberto a medida não vale: espera ele fechar.
  const medir = () => !document.body?.classList.contains('kb-open') && root.style.setProperty('--tela', `${window.innerHeight}px`);
  medir();
  window.addEventListener('resize', medir);
  window.addEventListener('orientationchange', () => window.setTimeout(medir, 300));

  let dedo: { x: number; y: number; alvo: Element; cima: Element } | null = null;
  document.addEventListener('touchstart', (e) => {
    const alvo = e.target as Element;
    const cima = alvo.closest?.(POR_CIMA);
    dedo = cima ? { x: e.touches[0].clientX, y: e.touches[0].clientY, alvo, cima } : null;
  }, { capture: true, passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!dedo || !e.cancelable || e.touches.length > 1 || dedo.alvo.matches('input[type=range]')) return;
    const dx = e.touches[0].clientX - dedo.x;
    const dy = e.touches[0].clientY - dedo.y;
    // Um toque sempre treme um pouco: segurar antes disso engoliria o toque no botão. O iPhone só começa a rolar com uns 10 px.
    if (Math.hypot(dx, dy) < TREMIDA) return;
    // Mexendo no cursor do texto.
    if (document.activeElement?.matches('input, textarea, [contenteditable="true"]') && document.activeElement.contains(dedo.alvo)) return;
    for (let el: Element | null = dedo.alvo; el; el = el === dedo.cima ? null : el.parentElement) {
      const s = getComputedStyle(el);
      if (temRolagem({ scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth, y: s.overflowY, x: s.overflowX }, dx, dy)) return;
    }
    e.preventDefault();
  }, { passive: false });
  // Janela não anda para o lado: o iPhone às vezes desloca sozinho para mostrar o cursor.
  document.addEventListener('scroll', (e) => {
    const el = e.target as HTMLElement;
    if (el instanceof HTMLElement && el.scrollLeft && el.matches('.sheet-body, .iv-body')) el.scrollLeft = 0;
  }, { capture: true, passive: true });
}

/** Teclado aberto: traz o campo em uso para dentro da parte da janela que sobrou à vista. */
export function mostraCampo(campo: Element | null) {
  const caixa = campo?.closest<HTMLElement>('.sheet-body, .iv-body');
  if (!campo || !caixa) return;
  const f = campo.getBoundingClientRect();
  const c = caixa.getBoundingClientRect();
  // Em cima, sobra lugar para o nome do campo.
  if (f.top < c.top + 34) caixa.scrollTop -= c.top + 34 - f.top;
  else if (f.bottom > c.bottom - 12) caixa.scrollTop += Math.min(f.bottom - c.bottom + 12, f.top - c.top - 34);
}
