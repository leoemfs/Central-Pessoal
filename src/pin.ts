/**
 * C33: bloqueio do app por PIN de 4 números (opcional, desligado por padrão).
 * Vale só para este aparelho: fica no localStorage, fora dos dados (não sincroniza nem vai no backup).
 * O PIN é guardado embaralhado (PBKDF2 com sal). Protege de curiosos com o aparelho na mão; não codifica os dados.
 */
const PIN_KEY = 'central-pessoal:pin';
const TRIES_KEY = 'central-pessoal:pin-erros';

export const PIN_SIZE = 4;
export const MAX_TRIES = 5;
/** Espera depois de errar MAX_TRIES vezes. */
export const PENALTY_MS = 30_000;
/** Minutos fora do app até pedir de novo (0 = na hora). */
export const PIN_WAITS = [0, 1, 5, 30] as const;
export const DEFAULT_WAIT = 1;
/** O que o PIN tranca: o app inteiro ou só os módulos escolhidos (parte 2). */
export type PinMode = 'app' | 'modulos';

export interface PinConfig {
  salt: string;
  hash: string;
  wait: number;
  mode: PinMode;
  /** Módulos trancados (ids de `MODULES`); só valem no modo 'modulos'. */
  modules: string[];
}
export interface PinTries {
  n: number;
  /** Até quando esperar (ms), ou 0. */
  until: number;
}

// ---------- regras puras ----------
export const isPin = (s: string) => /^\d{4}$/.test(s);

/** Lê o que estava guardado; qualquer coisa estranha vira "sem PIN". */
export function parsePin(raw: string | null): PinConfig | null {
  try {
    const c = JSON.parse(raw ?? 'null') as Partial<PinConfig> | null;
    if (!c || typeof c.salt !== 'string' || typeof c.hash !== 'string' || !c.salt || !c.hash) return null;
    return {
      salt: c.salt,
      hash: c.hash,
      wait: (PIN_WAITS as readonly number[]).includes(c.wait as number) ? (c.wait as number) : DEFAULT_WAIT,
      mode: c.mode === 'modulos' ? 'modulos' : 'app',
      modules: Array.isArray(c.modules) ? c.modules.filter((m): m is string => typeof m === 'string') : [],
    };
  } catch {
    return null;
  }
}

export function parseTries(raw: string | null): PinTries {
  try {
    const t = JSON.parse(raw ?? 'null') as Partial<PinTries> | null;
    return { n: Number.isInteger(t?.n) && t!.n! > 0 ? t!.n! : 0, until: Number.isFinite(t?.until) ? t!.until! : 0 };
  } catch {
    return { n: 0, until: 0 };
  }
}

/** Voltou ao app: já é hora de pedir o PIN? (relógio que andou para trás também pede) */
export function lockDue(leftAt: number, now: number, wait: number): boolean {
  return now < leftAt || now - leftAt >= wait * 60_000;
}

/** Mais um erro. Ao chegar no limite, começa a espera e a conta zera. */
export function afterMiss(t: PinTries, now: number): PinTries {
  const n = t.n + 1;
  return n >= MAX_TRIES ? { n: 0, until: now + PENALTY_MS } : { n, until: 0 };
}

/** Quanto falta da espera (nunca mais que o normal, mesmo se o relógio mudar). */
export function waitLeft(t: PinTries, now: number): number {
  return Math.min(PENALTY_MS, Math.max(0, t.until - now));
}

export function missText(t: PinTries): string {
  const left = MAX_TRIES - t.n;
  return `PIN incorreto. ${left === 1 ? 'Resta 1 tentativa' : `Restam ${left} tentativas`}`;
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 150_000 }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// ---------- neste aparelho ----------
const listeners = new Set<() => void>();
const get = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const put = (key: string, value: unknown) => {
  if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, JSON.stringify(value));
};

export const pinRaw = () => get(PIN_KEY);
export const readPin = () => parsePin(pinRaw());
export const readTries = () => parseTries(get(TRIES_KEY));

export function onPinChange(fn: () => void): () => void {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** Guarda o PIN novo (mantém o tempo escolhido). Falha se o aparelho não deixa guardar. */
export async function savePin(pin: string): Promise<void> {
  const salt = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const old = readPin();
  put(PIN_KEY, { salt, hash: await hashPin(pin, salt), wait: old?.wait ?? DEFAULT_WAIT, mode: old?.mode ?? 'app', modules: old?.modules ?? [] } satisfies PinConfig);
  put(TRIES_KEY, null);
  unlocked = true; // acabou de provar que é a dona do PIN
  listeners.forEach((f) => f());
}

export function setPin(change: Partial<Pick<PinConfig, 'wait' | 'mode' | 'modules'>>) {
  const c = readPin();
  if (!c) return;
  put(PIN_KEY, { ...c, ...change });
  listeners.forEach((f) => f());
}

export function removePin() {
  put(PIN_KEY, null);
  put(TRIES_KEY, null);
  listeners.forEach((f) => f());
}

// ---------- módulos trancados (parte 2) ----------
/** Já digitou o PIN nesta abertura do app? Vale para todos os módulos, até bloquear de novo. */
let unlocked = false;
export function setUnlocked(on: boolean) {
  if (unlocked === on) return;
  unlocked = on;
  listeners.forEach((f) => f());
}

/** Módulos trancados agora, separados por vírgula ('' = nenhum). */
export function lockedKey(): string {
  const c = unlocked ? null : readPin();
  return c?.mode === 'modulos' ? c.modules.join(',') : '';
}

/** Confere o PIN e conta os erros (guardados: recarregar a página não zera). */
export async function tryPin(pin: string): Promise<boolean> {
  const c = readPin();
  if (!c) return true;
  if (waitLeft(readTries(), Date.now()) > 0) return false;
  if ((await hashPin(pin, c.salt)) === c.hash) {
    put(TRIES_KEY, null);
    return true;
  }
  put(TRIES_KEY, afterMiss(readTries(), Date.now()));
  return false;
}
