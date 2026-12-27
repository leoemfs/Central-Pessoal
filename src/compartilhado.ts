import type { Compartilhado, Destino } from './guardar';
import { lerCompartilhado } from './guardar';

/**
 * M34 + M81: Compartilhar do celular › MyKhaos (Android, app instalado; `share_target` no manifest).
 * O Android abre o app com ?titulo=&texto=&link=. Isso vira a folha "Guardar no MyKhaos", no Início, e o endereço fica limpo.
 * Escolheu Filme ou série: segue para "Novo filme ou série" (#/listas/compartilhado), já preenchido.
 */
const KEY = 'cp-compartilhado';
/** A última escolha em cada site, só neste aparelho. */
const ONDE = 'cp-guardar-onde';

/** Antes da navegação começar (main.tsx). */
export function catchShared() {
  const s = lerCompartilhado(window.location.search);
  if (!s) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    return;
  }
  window.history.replaceState(null, '', `${window.location.pathname}#/inicio/guardar`);
}

export function sharedNow(): Compartilhado | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Compartilhado | null;
  } catch {
    return null;
  }
}

export function forgetShared() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento */
  }
}

export function ondeGuardou(): Record<string, Destino> {
  try {
    const v = JSON.parse(localStorage.getItem(ONDE) ?? '{}') as Record<string, Destino> | null;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function lembraOnde(site: string, destino: Destino) {
  if (!site) return;
  try {
    const { [site]: _, ...resto } = ondeGuardou();
    localStorage.setItem(ONDE, JSON.stringify(Object.fromEntries([...Object.entries(resto).slice(-39), [site, destino]])));
  } catch {
    /* sem armazenamento: só não lembra */
  }
}
