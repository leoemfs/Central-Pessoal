import { readShared, type Shared } from './assistir';

/**
 * M34: Compartilhar do celular › MyKhaos (Android, app instalado; `share_target` no manifest).
 * O Android abre o app com ?titulo=&texto=&link=. Isso vira a tela "Novo filme ou série", e o endereço fica limpo.
 */
const KEY = 'cp-compartilhado';

/** Antes da navegação começar (main.tsx). */
export function catchShared() {
  const s = readShared(window.location.search);
  if (!s) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    return;
  }
  window.history.replaceState(null, '', `${window.location.pathname}#/listas/compartilhado`);
}

export function sharedNow(): Shared | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Shared | null;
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
