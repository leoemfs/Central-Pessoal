import { antesDeTrocar, tocarCartao, vaiVoltar } from './abrirTela';
import { abrirGuia, fecharGuia, lerGuias, type Guia } from './telasAbertas';
import { barraFixa, moduloDaAba } from './barraFixa';
import { barFor } from './moduleBar';
import { asksBeforeHome, clean, forgetScreen, historyMoves, moduleKey, nextStack, noteScreen, replaceTop, resumeRoute, ROOT, type NavKind } from './navStack';
import { notify, popWasOverlay, releaseOverlays } from './ui';
import { useEffect, useState } from 'react';

export interface Route {
  /** Primeiro segmento: "financas" em #/financas/nova */
  path: string;
  /** Resto: "nova" em #/financas/nova */
  sub: string;
  /** Muda a cada navegação, para reagir mesmo quando o endereço se repete. */
  n: number;
}

function parse(n: number): Route {
  const [path = '', ...rest] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { path: path || 'inicio', sub: rest.join('/'), n };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parse(0));
  useEffect(() => {
    const onHash = () => {
      // E50: o voltar foi segurado na casa do módulo (o app avança de volta para ela): nada muda na tela.
      if (holding) return;
      setRoute((r) => parse(r.n + 1));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  return route;
}

// ---------- Voltar que sobe um nível (E20, refeito no E39) ----------
// Cada nível da trilha (Início › Estudos › Biblioteca) é uma entrada de verdade no histórico do navegador,
// criada no toque do usuário. O voltar do celular só desce as entradas: nada é recriado durante o voltar
// (recriar fazia o app fechar quando o voltar era apertado duas vezes bem rápido).
// Embaixo do Início fica uma entrada de guarda ("exit"): o primeiro voltar no Início mostra
// "Volte novamente para sair"; um segundo voltar enquanto o aviso aparece fecha o app.

type NavEntry = { nav: 'cp'; d: number } | { nav: 'exit' };

let trail: string[] = [ROOT];
let pending: (() => void) | null = null;
let armed = false; // a entrada de guarda está embaixo do Início?
let exitTimer = 0;
// E50: voltar da casa do módulo para o Início pede um segundo voltar.
let homeOk = false;
let homeTimer = 0;
let direct = false; // a seta ‹ do topo volta direto, sem aviso
let holding = false; // E50: voltando para a casa do módulo depois do 1º voltar
const KEY = 'cp-trilha';
const EXIT_MS = 3000;

const here = () => clean(window.location.hash);
const homeOf = (path: string) => barFor(path)?.items[1].section ?? null;
const navEntry = () => history.state as (NavEntry & { overlay?: string }) | null;
const onExitEntry = () => navEntry()?.nav === 'exit';
const fire = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

// E63: a última tela de cada módulo e os módulos usados (do mais novo ao mais antigo). Só nesta sessão.
const SEEN_KEY = 'cp-onde-parou';
let seen: { last: Record<string, string>; recent: string[] } = { last: {}, recent: [] };
try {
  const raw = JSON.parse(sessionStorage.getItem(SEEN_KEY) ?? 'null');
  if (raw && typeof raw.last === 'object' && Array.isArray(raw.recent)) seen = raw;
} catch {
  /* sem armazenamento: começa do zero */
}
/** E63: módulos usados, do mais novo ao mais antigo, com a tela onde cada um parou. */
export const recentScreens = (): { key: string; route: string }[] => seen.recent.map((key) => ({ key, route: seen.last[key] ?? key }));
/** E63: módulo de uma tela (Contas → financas). */
export const moduleOfRoute = (route: string) => moduleKey(route, homeOf);

// E63: miniatura de cada módulo (cópia da tela no momento em que você saiu dela; só para os cartões das Janelas).
const shots = new Map<string, string>();
let shownRoute = '';
/** E97: a trilha da tela que está à vista. */
let shownTrail: string[] = [];
/** Copia a tela que está à vista (sem ids, para não repetir os da tela de verdade). */
export function snapshotScreen() {
  const main = document.querySelector('main.main');
  if (!main || !shownRoute || document.documentElement.classList.contains('trancado')) return; // C33: bloqueado não vira miniatura
  const c = main.cloneNode(true) as HTMLElement;
  c.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
  shots.set(moduleKey(shownRoute, homeOf), c.innerHTML);
}
/** C33: ao trancar os módulos, as miniaturas guardadas (que podem mostrar o conteúdo deles) somem. */
export const clearShots = () => shots.clear();
export const screenShot = (key: string) => shots.get(key) ?? null;

/** E63: cartão empurrado para cima nas Recentes: o módulo sai da lista e volta a abrir pela casa. */
export function forgetRecent(key: string) {
  seen = forgetScreen(seen.last, seen.recent, key);
  shots.delete(key);
  try {
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    /* sem armazenamento */
  }
}

// E110: guias do computador e do tablet deitado. Ficam guardadas neste navegador, mesmo com a chave desligada (ligar já mostra as telas de agora).
const GUIAS_KEY = 'cp-guias';
let guias: Guia[] = lerGuias(null);
let saiu: Guia | null = null;
const ouvintes = new Set<() => void>();
try {
  guias = lerGuias(JSON.parse(localStorage.getItem(GUIAS_KEY) ?? 'null'));
} catch {
  /* sem armazenamento: só o Início */
}
export const guiasAbertas = (): Guia[] => guias;
/** A última guia que o limite fechou (para o aviso). */
export const ultimaQueSaiu = (): Guia | null => saiu;
export function ouvirGuias(cb: () => void) {
  ouvintes.add(cb);
  return () => void ouvintes.delete(cb);
}
function guardarGuias(novas: Guia[]) {
  guias = novas;
  try {
    localStorage.setItem(GUIAS_KEY, JSON.stringify(guias));
  } catch {
    /* sem armazenamento */
  }
  ouvintes.forEach((l) => l());
}

/** Abre a guia na tela onde parou; na que já está à vista, só volta ao alto da tela. */
export function irParaGuia(key: string) {
  const g = guias.find((x) => x.key === key);
  if (!g) return;
  if (moduleOfRoute(here()) === key) window.scrollTo(0, 0);
  else navigate(g.route, 'switch');
}

/** Fecha a guia: o módulo volta a abrir pela casa. Era a que está à vista: vai para a usada antes dela. */
export function fecharGuiaDe(key: string) {
  const r = fecharGuia(guias, key, moduleOfRoute(here()));
  if (r.guias === guias) return;
  if (r.ir) navigate(r.ir.route, 'switch');
  forgetRecent(key);
  guardarGuias(guias.filter((g) => g.key !== key));
}

function remember() {
  const tela = trail[trail.length - 1] ?? ROOT;
  seen = noteScreen(seen.last, seen.recent, tela, homeOf);
  const r = abrirGuia(guias, moduleOfRoute(tela), tela);
  if (r.saiu) saiu = r.saiu;
  guardarGuias(r.guias);
  try {
    sessionStorage.setItem(SEEN_KEY, JSON.stringify(seen));
    sessionStorage.setItem(KEY, JSON.stringify(trail));
  } catch {
    /* sem armazenamento: só não lembra a trilha ao recarregar */
  }
}

/** Está na guarda (depois do primeiro voltar no Início): recoloca o Início em cima dela. */
function rearm() {
  window.clearTimeout(exitTimer);
  exitTimer = 0;
  if (!onExitEntry()) return;
  history.pushState({ nav: 'cp', d: 0 }, '', `#/${ROOT}`);
  armed = true;
}

/** Leva o navegador até a trilha `next`: volta as entradas que sobram (e as janelas) e cria as que faltam. */
function apply(next: string[]) {
  rearm();
  const from = trail.length;
  trail = next;
  remember();
  const urlBefore = window.location.hash;
  let viaBack = false;
  const write = () => {
    // Depois de voltar, o navegador já avisa a troca de endereço; não avisa duas vezes.
    const browserWillNotify = viaBack && window.location.hash !== urlBefore;
    const top = trail.length - 1;
    const { push } = historyMoves(from, trail.length);
    if (push === 0) history.replaceState({ nav: 'cp', d: top }, '', `#/${trail[top]}`);
    else for (let d = top - push + 1; d <= top; d++) history.pushState({ nav: 'cp', d }, '', `#/${trail[d]}`);
    if (!browserWillNotify) fire();
  };
  const { back } = historyMoves(from, next.length, releaseOverlays());
  if (back > 0) {
    viaBack = true;
    pending = write;
    history.go(-back);
  } else write();
}

/** E50: a seta ‹ do topo volta direto (o aviso é só para o voltar do celular). */
export function backDirect() {
  direct = true;
  history.back();
}

/** E25: há para onde voltar (a seta ‹ do topo aparece)? */
export const canGoBack = () => trail.length > 1;

/** E27: a trilha atual (Início › … › tela), para o caminho do computador. */
export const getTrail = (): string[] => trail;

/** Abre uma tela. `switch` = barra de baixo e menu; `open` = links e botões dentro das telas. */
export function navigate(to: string, kind: NavKind = 'open') {
  trail = replaceTop(trail, here()); // o endereço pode ter sido limpo no lugar (ex.: financas/nova → financas)
  // E63: barra, Menu e Início abrem o módulo onde você parou.
  // E112: na barra Fixa, tocar num módulo abre sempre na 1ª aba.
  if (kind === 'switch' && !barraFixa()) to = resumeRoute(to, here(), seen.last, homeOf);
  apply(nextStack(trail, to, kind, homeOf, moduloDaAba));
}

export function go(to: string) {
  navigate(to, 'open');
}

/** Troca a tela atual no lugar (ações na própria página, como o botão +). */
export function goReplace(to: string) {
  apply(replaceTop(trail, to));
}

/** Limpa o endereço no lugar, sem trocar de tela (ex.: #/financas/nova → #/financas). */
export function cleanAddress(to: string) {
  trail = replaceTop(trail, to);
  shownTrail = trail;
  remember();
  history.replaceState(history.state, '', `#/${clean(to)}`);
}

/** Primeiro voltar no Início: avisa e espera um segundo voltar para sair. */
function askToLeave() {
  armed = false;
  notify('Volte novamente para sair');
  window.clearTimeout(exitTimer);
  // Passou o aviso sem voltar de novo: o Início volta a ter a guarda embaixo.
  exitTimer = window.setTimeout(rearm, EXIT_MS);
}

/** Liga o voltar que sobe um nível. Chamado uma vez, ao abrir o app. */
export function startNavigation() {
  // E63: antes de a tela trocar, guarda a miniatura da que está saindo.
  shownRoute = here();
  window.addEventListener('hashchange', () => {
    snapshotScreen();
    if (!holding) antesDeTrocar(shownTrail, trail); // E97: a tela cresce do cartão tocado e volta para ele
    shownTrail = trail;
    shownRoute = here();
  });
  let saved: string[] | null = null;
  try {
    saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null');
  } catch {
    saved = null;
  }
  const cur = here();
  const st = navEntry();
  if (st?.nav === 'cp' && Array.isArray(saved) && st.d === saved.length - 1 && saved[saved.length - 1] === cur) {
    // Recarregou a página: as entradas do histórico continuam lá.
    trail = saved;
    armed = true;
  } else {
    // Abriu agora (ou direto numa tela): guarda, Início e cada nível até a tela.
    trail = cur === ROOT ? [ROOT] : nextStack([ROOT], cur, 'switch', homeOf, moduloDaAba);
    history.replaceState({ nav: 'exit' }, '', `#/${ROOT}`);
    trail.forEach((to, d) => history.pushState({ nav: 'cp', d }, '', `#/${to}`));
    armed = true;
  }
  remember();

  shownTrail = trail;

  window.addEventListener('popstate', (e: PopStateEvent) => {
    vaiVoltar();
    const overlay = popWasOverlay();
    if (pending) {
      const f = pending;
      pending = null;
      f();
      return;
    }
    if (overlay) return;
    const st = e.state as (NavEntry & { overlay?: string }) | null;
    if (holding && st?.nav === 'cp' && st.d === 1) {
      // E50: voltou à casa do módulo (o avanço acima). A troca de endereço que ainda vem não muda a tela.
      window.setTimeout(() => (holding = false), 150);
      return;
    }
    if (st?.nav === 'exit') {
      trail = [ROOT];
      remember();
      askToLeave();
      return;
    }
    const wasDirect = direct;
    direct = false;
    if (st?.nav === 'cp' && !wasDirect && !homeOk && asksBeforeHome(trail, st.d, homeOf, moduloDaAba)) {
      // E50: primeiro voltar na casa do módulo: fica nela e avisa; um segundo voltar em 3 s vai ao Início.
      // Avança para a entrada que já existe (sem criar entrada nova: o Chrome pula entradas criadas sem toque
      // na tela, e o 2º voltar fechava o app).
      holding = true;
      history.forward();
      window.setTimeout(() => (holding = false), 1000); // garantia, se o navegador não avançar
      homeOk = true;
      notify('Volte novamente para ir ao Início');
      window.clearTimeout(homeTimer);
      homeTimer = window.setTimeout(() => (homeOk = false), EXIT_MS);
      return;
    }
    homeOk = false;
    if (st?.nav === 'cp' && st.d < trail.length) {
      // Voltar (ou avançar) de verdade: a trilha fica com os níveis até esta entrada.
      if (st.d < trail.length - 1) trail = trail.slice(0, st.d + 1);
      remember();
      const want = `#/${trail[st.d]}`;
      if (window.location.hash !== want) {
        history.replaceState({ nav: 'cp', d: st.d }, '', want);
        fire();
      }
      return;
    }
    // Endereço trocado "por fora" (link colado, endereço digitado) ou entrada desconhecida:
    // abre por cima da trilha e marca a entrada com o nível dela.
    trail = nextStack(trail, here(), 'open', homeOf, moduloDaAba);
    remember();
    history.replaceState({ nav: 'cp', d: trail.length - 1 }, '', window.location.hash);
  });

  // Tocar na tela enquanto o aviso de sair aparece: fica no app (a guarda volta na hora).
  const stay = () => {
    homeOk = false; // tocar na tela cancela também o aviso de ir ao Início
    if (!armed && onExitEntry()) rearm();
  };
  window.addEventListener('pointerdown', stay, true);
  window.addEventListener('keydown', stay, true);

  // Links do app (<a href="#/...">) passam pelo mesmo caminho. data-nav="switch" na barra e no menu.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href^="#/"]') as HTMLAnchorElement | null;
    if (!a || a.target) return;
    e.preventDefault();
    tocarCartao(a);
    navigate(a.getAttribute('href')!.slice(2), a.dataset.nav === 'switch' ? 'switch' : 'open');
  });
}

/** Executa uma ação pedida pelo endereço (ex.: #/financas/nova) e limpa o endereço. */
/** E69: endereço "#/<base>/editar/<id>" (vindo da central de avisos) abre o item já para editar. */
export function useEditLink(route: Route, base: string, open: (id: string) => void) {
  useEffect(() => {
    if (!route.sub.startsWith('editar/')) return;
    open(decodeURIComponent(route.sub.slice(7)));
    cleanAddress(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);
}

export function useSubAction(route: Route, base: string, actions: Record<string, () => void>) {
  useEffect(() => {
    const fn = actions[route.sub];
    if (!fn) return;
    fn();
    cleanAddress(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);
}
