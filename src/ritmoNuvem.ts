/**
 * C59: o ritmo da sincronização (quando enviar, quando conferir a nuvem). Regras puras, usadas em `cloud.ts`.
 */
const MIN = 60_000;

/** Espera depois da última mudança antes de enviar (agrupa a digitação). */
export const SAVE_DELAY = 4_000;
/** Com o app à vista, confere neste intervalo só a data dos arquivos da nuvem. */
export const CHECK_EVERY = 20_000;
/** De tempos em tempos, a sincronização inteira (traz também o que mudou no Google Tarefas). */
export const FULL_EVERY = 5 * MIN;
/** Deu erro: espera isto para tentar de novo sozinho. */
export const RETRY_AFTER = MIN;
/** Foto de outro aparelho que ainda não chegou à nuvem: quantas conferências seguidas procuram por ela. */
export const FILE_TRIES = 6;

export interface Rhythm {
  now: number;
  /** Quando começou a última sincronização inteira (0 = nenhuma). */
  lastSync: number;
  status: string;
  online: boolean;
  /**
   * Um envio já está marcado para daqui a pouco. Não serve "há mudança por enviar": com o relógio do outro
   * aparelho adiantado, o que veio dele pareceria mudança daqui, e a nuvem não seria mais conferida.
   */
  waiting: boolean;
}

/** O que fazer agora: sincronizar tudo, só conferir a data na nuvem, ou nada. */
export function nextStep(r: Rhythm): 'tudo' | 'data' | 'nada' {
  if (!r.online || r.status === 'salvando') return 'nada';
  const since = r.now - r.lastSync;
  if (since >= FULL_EVERY) return 'tudo';
  if (r.status === 'reconectar') return 'nada';
  if (r.status === 'erro') return since >= RETRY_AFTER ? 'tudo' : 'nada';
  // O envio marcado também lê a nuvem.
  return r.waiting ? 'nada' : 'data';
}

/** Fotos ou Agenda: só quando algo delas mudou desde a última vez que deu certo, ou na sincronização inteira. */
export const extraDue = (key: string, doneKey: string | null, whole: boolean) => whole || key !== doneKey;
