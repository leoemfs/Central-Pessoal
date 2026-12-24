/**
 * Backup com senha (C9): o arquivo é codificado com AES-GCM, e a chave sai da senha (PBKDF2).
 * Sem a senha não há como abrir. A dica vai legível no arquivo.
 *
 * Três linhas: marca, cabeçalho (JSON) e conteúdo (base64). A marca não é JSON de propósito:
 * uma versão antiga do app recusa o arquivo em vez de importar vazio.
 */
const MARK = 'MYKHAOS-BACKUP-COM-SENHA';
/** Marca até a v0.333: os backups antigos continuam abrindo (E92). */
const OLD_MARK = 'CPHUB-BACKUP-COM-SENHA';
const ROUNDS = 600_000;
export const MIN_PASSWORD = 8;
export const MAX_HINT = 80;

interface Head {
  v: 1;
  rounds: number;
  salt: string;
  iv: string;
  /** Resumo do conteúdo codificado: separa "arquivo com defeito" de "senha errada". */
  sum: string;
  hint: string;
}

export type OpenResult = { ok: true; text: string } | { ok: false; why: 'senha' | 'defeito' };

const enc = new TextEncoder();

function toB64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const digest = async (b: Uint8Array<ArrayBuffer>) => toB64(new Uint8Array(await crypto.subtle.digest('SHA-256', b)));

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, rounds: number, use: 'encrypt' | 'decrypt'): Promise<CryptoKey> {
  // NFC: a mesma letra acentuada pode vir escrita de dois jeitos, conforme o teclado.
  const raw = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, raw, { name: 'AES-GCM', length: 256 }, false, [use]);
}

/** O que falta para a senha servir, ou null. */
export function passwordProblem(password: string, again: string, hint: string): string | null {
  if (password.length < MIN_PASSWORD) return `A senha precisa de no mínimo ${MIN_PASSWORD} caracteres.`;
  if (password !== again) return 'As duas senhas estão diferentes.';
  if (hint.normalize('NFC').toLowerCase().includes(password.normalize('NFC').toLowerCase())) return 'A dica não pode conter a senha: ela fica visível no arquivo.';
  return null;
}

export const isProtected = (text: string) => text.startsWith(MARK) || text.startsWith(OLD_MARK);

export async function protect(text: string, password: string, hint = '', rounds = ROUNDS): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await keyFrom(password, salt, rounds, 'encrypt');
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
  const head: Head = { v: 1, rounds, salt: toB64(salt), iv: toB64(iv), sum: await digest(body), hint: hint.trim().slice(0, MAX_HINT) };
  return `${MARK}\n${JSON.stringify(head)}\n${toB64(body)}\n`;
}

function parse(text: string): { head: Head; body: string } | null {
  const [mark, line, body] = text.split(/\r?\n/);
  if ((mark !== MARK && mark !== OLD_MARK) || !line || !body) return null;
  try {
    const h = JSON.parse(line) as Partial<Head>;
    // O limite de voltas evita que um arquivo estragado trave o aparelho.
    if (h.v !== 1 || !Number.isInteger(h.rounds) || h.rounds! < 1 || h.rounds! > 5_000_000) return null;
    if (typeof h.salt !== 'string' || typeof h.iv !== 'string' || typeof h.sum !== 'string') return null;
    return { head: { ...(h as Head), hint: typeof h.hint === 'string' ? h.hint.slice(0, MAX_HINT) : '' }, body };
  } catch {
    return null;
  }
}

/** Dica do arquivo protegido; null = arquivo com defeito. */
export const hintOf = (text: string): string | null => parse(text)?.head.hint ?? null;

export async function unprotect(text: string, password: string): Promise<OpenResult> {
  const p = parse(text);
  if (!p) return { ok: false, why: 'defeito' };
  let salt, iv, body;
  try {
    [salt, iv, body] = [fromB64(p.head.salt), fromB64(p.head.iv), fromB64(p.body)];
  } catch {
    return { ok: false, why: 'defeito' };
  }
  if ((await digest(body)) !== p.head.sum) return { ok: false, why: 'defeito' };
  const key = await keyFrom(password, salt, p.head.rounds, 'decrypt');
  try {
    return { ok: true, text: new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, body)) };
  } catch {
    return { ok: false, why: 'senha' };
  }
}

// ---------- a chave "Proteger com senha", só neste aparelho ----------
const KEY = 'central-pessoal:backup-senha';
export function protectOn(): boolean {
  try {
    return localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}
export function setProtectOn(on: boolean): void {
  try {
    if (on) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // sem localStorage, vale só até fechar a tela
  }
}
