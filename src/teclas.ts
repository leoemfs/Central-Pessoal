import { useEffect, useRef } from 'react';
import { atalhoDe, guiaDe, proximoFoco, type Atalho } from './atalhos';
import { isEditable } from './keyboard';

/**
 * E93 parte 2: o teclado na tela. As regras (qual tecla faz o quê) ficam em `atalhos.ts`.
 * `Atalhos.tsx` liga tudo isto uma vez só, no App.
 */

/** Tudo o que abre por cima da tela. */
const POR_CIMA = '.sheet-backdrop, .fullscreen, .page-menu, .coach, .voz, [aria-modal="true"]:not([aria-hidden="true"])';

/** A janela ou tela cheia de cima (a última que abriu). */
function janelaDeCima(): HTMLElement | null {
  const todas = document.querySelectorAll<HTMLElement>('.sheet-backdrop, .fullscreen');
  return todas[todas.length - 1] ?? null;
}

const onde = (e: KeyboardEvent) => {
  const t = e.target instanceof HTMLElement ? e.target : null;
  return { digitando: !!t && (t.isContentEditable || isEditable(t)), janela: !!document.querySelector(POR_CIMA) };
};
const modos = (e: KeyboardEvent) => ({ ctrl: e.ctrlKey, meta: e.metaKey, alt: e.altKey, shift: e.shiftKey, altGr: e.getModifierState('AltGraph') });

export function lerAtalho(e: KeyboardEvent): Atalho | null {
  if (e.defaultPrevented || e.isComposing) return null;
  return atalhoDe({ key: e.key, ...modos(e) }, onde(e));
}

/** E110: a posição da guia pedida pelo teclado (Alt + 1 a 8). */
export function guiaDaTecla(e: KeyboardEvent): number | null {
  if (!e.altKey || e.defaultPrevented || e.isComposing) return null;
  return guiaDe(e.code, modos(e), onde(e));
}

// ---------- ← e → ----------

const navs: symbol[] = [];

/** ← e → trocam o mês ou a semana. Com duas linhas dessas na tela, vale a de cima (o cabeçalho). */
export function useSetas(onPrev: () => void, onNext: () => void) {
  const fns = useRef({ onPrev, onNext });
  fns.current = { onPrev, onNext };
  useEffect(() => {
    const eu = Symbol('nav');
    navs.push(eu);
    const onKey = (e: KeyboardEvent) => {
      if (navs[0] !== eu) return;
      const a = lerAtalho(e);
      if (a !== 'antes' && a !== 'depois') return;
      // Estes usam as setas para outra coisa.
      if (e.target instanceof Element && e.target.closest('input, select, audio, video, [role="slider"]')) return;
      e.preventDefault();
      if (a === 'antes') fns.current.onPrev();
      else fns.current.onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      navs.splice(navs.indexOf(eu), 1);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

// ---------- Tab dentro da janela ----------

const FOCAVEL = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, audio[controls], video[controls], [tabindex], [contenteditable="true"]';

function focaveis(caixa: HTMLElement): HTMLElement[] {
  return [...caixa.querySelectorAll<HTMLElement>(FOCAVEL)].filter((el) => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden');
}

/** Onde o foco estava antes de o Tab entrar na janela: volta para lá quando ela fecha. */
const antes = new WeakMap<Element, HTMLElement>();

export function devolverFoco(janela: Element | null | undefined) {
  const alvo = janela && antes.get(janela);
  if (alvo?.isConnected && (!document.activeElement || document.activeElement === document.body)) alvo.focus({ preventScroll: true });
}

export function prenderTab(e: KeyboardEvent) {
  if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey) return;
  const janela = janelaDeCima();
  // Um menu (⋮, cores) aberto por cima da janela tem a vez.
  const caixa = (janela && document.querySelector<HTMLElement>('.page-menu')) || janela;
  if (!caixa || caixa.closest('[inert]')) return;
  const ativo = document.activeElement as HTMLElement | null;
  const dentro = !!ativo && caixa.contains(ativo);
  if (!dentro && ativo && ativo !== document.body && !antes.has(caixa)) antes.set(caixa, ativo);
  const lista = focaveis(caixa);
  const i = dentro ? lista.indexOf(ativo) : -1;
  const ir = dentro && i < 0 ? null : proximoFoco(lista.length, i, e.shiftKey);
  if (ir !== null) {
    e.preventDefault();
    lista[ir].focus();
    return;
  }
  // Se o navegador pular para fora (o último da janela nem sempre é o último da lista), volta para a ponta.
  window.setTimeout(() => {
    const agora = document.activeElement;
    if (!caixa.isConnected || !document.hasFocus() || (agora && caixa.contains(agora))) return;
    const l = focaveis(caixa);
    l[e.shiftKey ? l.length - 1 : 0]?.focus();
  }, 0);
}

// ---------- Ctrl + Enter ----------

/** O botão principal do pé da janela (ou o marcado com `data-salvar`). Pergunta de confirmação não tem: ali só no clique. */
function botaoSalvar(janela: HTMLElement): HTMLButtonElement | null {
  if (janela.querySelector('[data-confirm]')) return null;
  const pe = janela.querySelectorAll<HTMLButtonElement>('.sheet-foot .btn.primary');
  return janela.querySelector<HTMLButtonElement>('[data-salvar]') ?? pe[pe.length - 1] ?? janela.querySelector<HTMLButtonElement>('form button[type="submit"]');
}

export function salvarJanela(e: KeyboardEvent) {
  if (lerAtalho(e) !== 'salvar') return;
  const janela = janelaDeCima();
  if (!janela || janela.closest('[inert]') || !botaoSalvar(janela)) return;
  // Antes de o campo ver o Enter: senão ele também salvaria, ou pularia uma linha no texto.
  e.preventDefault();
  e.stopPropagation();
  if (e.repeat) return;
  // Como num clique de verdade: primeiro o campo termina o que estava fazendo, depois o botão age.
  const campo = document.activeElement as HTMLElement | null;
  campo?.blur?.();
  window.setTimeout(() => {
    const b = janela.isConnected ? botaoSalvar(janela) : null;
    if (b && !b.disabled) b.click();
    // Não salvou (faltou algo): o cursor volta para o campo.
    window.setTimeout(() => {
      if (campo?.isConnected && janela.isConnected && janelaDeCima() === janela && (!document.activeElement || document.activeElement === document.body)) campo.focus({ preventScroll: true });
    }, 60);
  }, 0);
}
