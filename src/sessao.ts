/**
 * N17.4: quanto tempo seguido a pessoa está no app agora (para o convite de mandar mensagem).
 * Conta desde que o app abriu; se ficou fora (app escondido) por mais de `PAUSE_MIN` minutos, recomeça.
 */
const PAUSE_MIN = 5;
let start = Date.now();
let hiddenAt: number | null = null;

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = Date.now();
    else {
      if (hiddenAt !== null && Date.now() - hiddenAt > PAUSE_MIN * 60_000) start = Date.now();
      hiddenAt = null;
    }
  });
}

/** Minutos seguidos no app até agora. */
export const sessionMinutes = (): number => Math.floor((Date.now() - start) / 60_000);
