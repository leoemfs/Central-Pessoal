/**
 * O "voltar" do celular fecha a janela de cima: cada janela aberta (`useBackToClose`, em `ui.tsx`) ocupa uma entrada
 * no histórico do navegador. Fechada pelo X ou ao salvar, a entrada sai com `history.back()`, que **não é na hora**.
 * C46: janela que abre enquanto esse voltar ainda está a caminho espera ele chegar para criar a sua entrada; criada
 * antes, ela se perdia, e o voltar seguinte fechava a janela e ainda saía da tela.
 */
export interface Overlay {
  id: string;
  close: () => void;
  closedByBack: boolean;
  /** Já tem a entrada dela no histórico? */
  entered: boolean;
}

/** Janelas abertas, de baixo para cima. */
const overlays: Overlay[] = [];
/** Voltas que o próprio app pediu e ainda não chegaram. */
let ignorePops = 0;
let lastPopWasOverlay = false;
/** Troca de uma janela por outra em andamento (`swapEntries`), e a entrada que passa de mão em mão. */
let swapping = false;
let inherited: string | null = null;

const stateOverlay = () => (history.state as { overlay?: string } | null)?.overlay;

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    lastPopWasOverlay = true;
    if (ignorePops > 0) {
      ignorePops--;
      return;
    }
    const top = overlays[overlays.length - 1];
    if (top) {
      top.closedByBack = true;
      top.close();
      return;
    }
    lastPopWasOverlay = false;
  });
}

/** Cria a entrada das janelas que ainda não têm, sempre de baixo para cima. */
function enterAll() {
  for (const o of overlays) {
    if (o.entered || o.closedByBack) continue;
    o.entered = true;
    history.pushState({ overlay: o.id }, '');
  }
}

/** Uma janela abriu. */
export function openOverlay(close: () => void): Overlay {
  const o: Overlay = { id: inherited ?? Math.random().toString(36).slice(2), close, closedByBack: false, entered: inherited !== null };
  inherited = null;
  overlays.push(o);
  settled(enterAll);
  return o;
}

/** Uma janela fechou. */
export function closeOverlay(o: Overlay) {
  overlays.splice(overlays.indexOf(o), 1);
  // Se ainda estamos na entrada desta janela (não houve navegação no meio), volta uma posição.
  if (o.closedByBack || stateOverlay() !== o.id) return;
  if (swapping) {
    inherited = o.id;
    return;
  }
  ignorePops++;
  history.back();
}

/** O "voltar" chegou, mas a janela de cima continua aberta (ex.: caminhada em andamento): devolve a entrada dela ao histórico. */
export function keepOpenAfterBack() {
  const top = overlays[overlays.length - 1];
  if (!top?.closedByBack) return;
  top.closedByBack = false;
  history.pushState({ overlay: top.id }, '');
}

/** Para a navegação (router): o último "voltar" foi só para fechar uma janela? (lê e zera) */
export function popWasOverlay(): boolean {
  const v = lastPopWasOverlay;
  lastPopWasOverlay = false;
  return v;
}

/** Ao trocar de tela com janelas abertas: elas não voltam o histórico sozinhas; devolve quantas entradas ocupam. */
export function releaseOverlays(): number {
  overlays.forEach((o) => (o.closedByBack = true));
  return overlays.filter((o) => o.entered).length;
}

/** Fecha uma janela e abre outra dentro de `run`: a nova herda a entrada da antiga (`swapSheet`). */
export function swapEntries(run: () => void) {
  swapping = true;
  run();
  swapping = false;
  // Nada abriu no lugar: a entrada que sobrou sai do histórico.
  if (inherited) {
    inherited = null;
    ignorePops++;
    history.back();
  }
}

/** Está no meio de uma troca de janelas? */
export const isSwapping = () => swapping;

/** Espera o histórico voltar da entrada da janela que acabou de fechar. Sem nada a caminho, faz na hora. */
export function settled(then: () => void, start = performance.now()) {
  if (ignorePops > 0 && performance.now() - start < 500) setTimeout(() => settled(then, start), 10);
  else then();
}

/** Duas camadas para fechar (ex.: janela em cima da nota em tela cheia): faz a segunda só depois de a primeira sair do histórico. */
export const afterClose = (then: () => void) => void setTimeout(() => settled(then), 0);
