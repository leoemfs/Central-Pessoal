/**
 * N9.1 + N9.2: conta Google e sincronização automática pelo Drive (pasta escondida do app).
 *
 * - O login usa o Google Identity Services (só no navegador, sem servidor). O acesso vale ~1 hora;
 *   depois disso o app não abre janelas sozinho: aparece "Continuar sincronizando" (um toque).
 * - A situação da conexão é **deste aparelho** (localStorage), não vai nos dados nem no backup.
 * - Se outro aparelho salvou na nuvem, junta item por item (`mergeData`) antes de salvar.
 * - O que sobe e desce, por partes, está em `nuvemPartes.ts` (C32).
 * - No app Android (N4), o acesso vem do próprio Android (`contaAndroid.ts`) e se renova sem janela.
 */
import { useSyncExternalStore } from 'react';
import type { AppData } from './types';
import { deleteAttachment, downloadAttachment, DRIVE_FILE_SCOPE, DRIVE_SCOPE, exportFile, isAuthError, listAttachments, uploadAttachment, whoAmI, type CloudFile, type ExportFile } from './drive';
import { planFiles, referencedFiles } from './attachments';
import { billNeedsTap, CALENDAR_DAYS, diffEvents, wantedEvents } from './calendarSync';
import { notify } from './ui';
import { createTask, deleteList, deleteTask, ensureList, listTasks, TASKS_SCOPE, updateTask } from './gtasks';
import { applyToApp, planTasks } from './tasksSync';
import { CALENDAR_SCOPE, calendarExists, createCalendar, deleteCalendar, deleteEvent, insertEvent, listEvents, updateEvent } from './gcal';
import { addDays, todayISO } from './utils';
import { loadFile, localFileIds, removeFile, saveFile } from './files';
import { syncData } from './nuvemPartes';
import { uid } from './utils';
import { ACESSO_ANDROID, esquecerAcesso, lerFalha, noAppAndroid, pedirAcesso, textoFalha } from './contaAndroid';

/**
 * ID do cliente OAuth (Google Cloud Console › Clientes, termina em .apps.googleusercontent.com).
 * Não é segredo: vai no código do site. Vazio = o cartão "Conta Google" não aparece.
 */
const CLIENT_ID = '997356157870-6pk11auqsjpliq8eth7o3vp3tdcpeo7k.apps.googleusercontent.com';
export const GOOGLE_CLIENT_ID: string = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined) || CLIENT_ID;

const STATE_KEY = 'central-pessoal:google';
const TOKEN_KEY = 'central-pessoal:google-token';
/** Espera depois da última mudança antes de salvar (agrupa digitação). */
const SAVE_DELAY = 15_000;
/** Com o app aberto, confere a nuvem de tempos em tempos. */
const SYNC_EVERY = 5 * 60_000;

export type CloudStatus = 'ok' | 'salvando' | 'reconectar' | 'escolher' | 'offline' | 'erro';

export interface CloudState {
  email: string;
  name: string;
  /** Id deste aparelho (para saber quem salvou por último). */
  device: string;
  /** Quando este aparelho salvou (ou trouxe) a cópia pela última vez. */
  lastSavedAt: string | null;
  /** Data do Drive da cópia inteira que este aparelho conhece (a que salvou ou trouxe). */
  lastCloudTime: string | null;
  /** O mesmo para a lista das partes (C32). */
  lastPartsTime?: string | null;
  status: CloudStatus;
  /** Com status 'escolher': a cópia que está na nuvem. */
  cloud: CloudFile | null;
  /** N9.5, neste aparelho: 'ok', 'permissao' (falta dar acesso à agenda neste aparelho) ou 'erro'. */
  calendar?: 'ok' | 'permissao' | 'erro';
  /** Última vez que a agenda foi atualizada por este aparelho. */
  calendarAt?: string | null;
}

// ---------- estado (com aviso para as telas) ----------
function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem armazenamento: segue só na memória */
  }
}

let state: CloudState | null = read<CloudState>(STATE_KEY);
// Ficou "salvando" quando o app fechou, ou na escolha de cópia da v0.40 (o N9.2 junta sozinho): volta ao normal.
if (state && (state.status === 'salvando' || state.status === 'escolher')) state = { ...state, status: 'ok', cloud: null };
const listeners = new Set<() => void>();

function set(next: CloudState | null) {
  state = next;
  write(STATE_KEY, next);
  listeners.forEach((fn) => fn());
}
const patch = (p: Partial<CloudState>) => state && set({ ...state, ...p });

/** E51: situação da sincronização agora (para o atalho da gaveta avisar o resultado). */
export const cloudStatus = (): CloudStatus | null => state?.status ?? null;

export function useCloud(): CloudState | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state,
  );
}

/** Há mudanças depois da última cópia na nuvem? */
export function hasUnsaved(d: AppData, s: CloudState | null): boolean {
  if (!s) return false;
  if (!s.lastSavedAt) return true;
  const last = s.lastSavedAt;
  return Object.values(d.stamps).some((t) => t > last);
}

// ---------- login (Google Identity Services) ----------
interface TokenResponse {
  access_token?: string;
  expires_in?: number;
  /** Permissões dadas (separadas por espaço). */
  scope?: string;
  error?: string;
}
interface Gis {
  accounts: {
    oauth2: {
      initTokenClient(cfg: {
        client_id: string;
        scope: string;
        callback: (r: TokenResponse) => void;
        error_callback?: (e: { type: string }) => void;
      }): { requestAccessToken(o?: { prompt?: string; login_hint?: string }): void };
      revoke(token: string, done?: () => void): void;
    };
  };
}
declare global {
  interface Window {
    google?: Gis;
  }
}

let gisPromise: Promise<Gis> | null = null;
/** Prepara o login antes do toque, para a janela abrir na hora. No app Android não há o que preparar. */
export const loadGis = (): Promise<unknown> => (noAppAndroid() ? Promise.resolve() : gisScript());

/** Carrega o script do Google (uma vez). */
function gisScript(): Promise<Gis> {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google);
  if (!gisPromise) {
    gisPromise = new Promise<Gis>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true;
      s.onload = () => (window.google?.accounts?.oauth2 ? resolve(window.google) : reject(new Error('Google indisponível')));
      s.onerror = () => reject(new Error('Sem conexão com o Google'));
      document.head.appendChild(s);
    });
    gisPromise.catch(() => (gisPromise = null));
  }
  return gisPromise;
}

interface StoredToken {
  token: string;
  exp: number;
  scope?: string;
}
/** Acesso guardado e ainda válido (com 1 minuto de folga), ou null. */
function storedToken(): string | null {
  const t = read<StoredToken>(TOKEN_KEY);
  return t && t.exp > Date.now() + 60_000 ? t.token : null;
}
const tokenHas = (scope: string) => (read<StoredToken>(TOKEN_KEY)?.scope ?? '').split(' ').includes(scope);
/** O acesso guardado inclui a agenda (N9.5)? */
const tokenHasCalendar = () => tokenHas(CALENDAR_SCOPE);
/** O acesso guardado inclui o Google Tarefas (N9.6)? */
const tokenHasTasks = () => tokenHas(TASKS_SCOPE);
/** Lembretes no Google Agenda ligados (configuração que vale para todos os aparelhos)? */
const calendarOn = () => getData()?.settings.googleCalendar.on === true;

/**
 * Abre a janela do Google (precisa vir de um toque). Com a agenda ligada, pede as duas permissões; `extra` é a do exportar (N9.4).
 * No app Android a janela só aparece na 1ª vez de cada permissão; com `janela` = false, nunca aparece.
 */
async function askToken(withCalendar = calendarOn(), extra = '', janela = true): Promise<string> {
  const scopes = [DRIVE_SCOPE, ...(withCalendar ? [CALENDAR_SCOPE, TASKS_SCOPE] : []), extra].filter(Boolean);
  if (noAppAndroid()) {
    const r = await pedirAcesso({ scopes, essencial: DRIVE_SCOPE, email: state?.email ?? '', janela, escolher: !state });
    write(TOKEN_KEY, { token: r.token, exp: Date.now() + ACESSO_ANDROID, scope: r.scopes.join(' ') });
    return r.token;
  }
  const gis = await gisScript();
  return new Promise<string>((resolve, reject) => {
    const client = gis.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: scopes.join(' '),
      callback: (r) => {
        if (r.error || !r.access_token) return reject(new Error(r.error || 'sem acesso'));
        write(TOKEN_KEY, { token: r.access_token, exp: Date.now() + (r.expires_in ?? 3600) * 1000, scope: r.scope ?? '' });
        resolve(r.access_token);
      },
      error_callback: (e) => reject(new Error(e.type)),
    });
    client.requestAccessToken({ prompt: state ? '' : 'consent', login_hint: state?.email || undefined });
  });
}

/**
 * C33: "Esqueci o PIN". A pessoa entra no Google e o app confere se é a conta ligada a este aparelho.
 * O acesso não é guardado: entrar com outra conta aqui não pode mudar a da sincronização.
 */
export async function confirmAccount(): Promise<'ok' | 'outra' | 'cancelado' | 'erro'> {
  const email = state?.email;
  if (!email) return 'erro';
  let token: string | null;
  if (noAppAndroid()) {
    try {
      token = (await pedirAcesso({ scopes: [DRIVE_SCOPE], essencial: DRIVE_SCOPE, email: '', janela: true, escolher: true })).token;
    } catch (e) {
      return lerFalha(e).falha === 'cancelado' ? 'cancelado' : 'erro';
    }
  } else {
    let gis: Gis;
    try {
      gis = await gisScript();
    } catch {
      return 'erro';
    }
    token = await new Promise<string | null>((resolve) => {
      gis.accounts.oauth2
        .initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: DRIVE_SCOPE,
          callback: (r) => resolve(r.error ? null : (r.access_token ?? null)),
          error_callback: () => resolve(null),
        })
        .requestAccessToken({ prompt: 'select_account' });
    });
  }
  if (!token) return 'cancelado';
  try {
    return (await whoAmI(token)).email.toLowerCase() === email.toLowerCase() ? 'ok' : 'outra';
  } catch {
    return 'erro';
  }
}

// ---------- sincronização ----------
let getData: () => AppData | null = () => null;
let mergeSink: (remote: AppData) => void = () => undefined;
/** A loja informa como ler os dados atuais e como juntar os que vieram da nuvem. */
export function setDataSource(read: () => AppData | null, merge: (remote: AppData) => void) {
  getData = read;
  mergeSink = merge;
}

let busy = false;
let again = false;
let timer: number | undefined;

function failed(e: unknown) {
  if (isAuthError(e)) {
    write(TOKEN_KEY, null);
    patch({ status: 'reconectar' });
  } else if (typeof navigator !== 'undefined' && navigator.onLine === false) patch({ status: 'offline' });
  else patch({ status: 'erro' });
}

/** App Android: ficou sem acesso. Só pede um toque se for falta de permissão, não de internet. */
function semAcesso(e: unknown) {
  const { falha } = lerFalha(e);
  patch({ status: falha === 'internet' || navigator.onLine === false ? 'offline' : falha === 'janela' || falha === 'cancelado' ? 'reconectar' : 'erro' });
}

/**
 * Sincroniza agora: se outro aparelho salvou na nuvem, junta item por item (N9.2) e, se este
 * aparelho tem algo que a nuvem não tem, salva só as partes que mudaram (C32). Sem acesso válido, só abre
 * a janela do
 * Google se `interactive` (veio de um toque). No app Android, antes disso tenta renovar o acesso sem janela;
 * `again401` é a segunda tentativa, com um acesso novo, quando o Drive recusou o que estava guardado.
 */
export async function syncNow(interactive = false, again401 = false): Promise<void> {
  if (!state || !getData()) return;
  if (busy) {
    again = true;
    return;
  }
  let token = storedToken();
  if (!token) {
    const android = noAppAndroid();
    if (!interactive && !android) return void patch({ status: 'reconectar' });
    busy = android; // a renovação demora um instante: outra sincronização não pode começar no meio
    try {
      token = await askToken(calendarOn(), '', interactive);
    } catch (e) {
      busy = false;
      if (android) semAcesso(e);
      return; // no navegador, a pessoa fechou a janela: fica como estava
    }
  }
  busy = true;
  let renew = false;
  patch({ status: 'salvando' });
  // Mudanças feitas durante a sincronização ficam para a próxima.
  const started = new Date().toISOString();
  try {
    const toSave = await syncData({
      token,
      device: state.device,
      data: getData()!,
      known: { whole: state.lastCloudTime, parts: state.lastPartsTime ?? null },
      unsaved: hasUnsaved(getData()!, state),
      onRemote: mergeSink,
      onKnown: (k) => patch({ lastCloudTime: k.whole, lastPartsTime: k.parts }),
    });
    // Fotos: um problema aqui não desfaz a sincronização dos dados (tenta de novo na próxima).
    await syncFiles(token, toSave).catch((e: unknown) => {
      if (isAuthError(e)) throw e;
    });
    // N9.5: lembretes no Google Agenda (um problema aqui também não desfaz a sincronização).
    await syncCalendar(token, toSave).catch(() => patch({ calendar: 'erro' }));
    patch({ status: 'ok', lastSavedAt: started, cloud: null });
  } catch (e) {
    if (isAuthError(e) && noAppAndroid() && !again401) {
      await esquecerAcesso(token);
      write(TOKEN_KEY, null);
      renew = true;
    } else failed(e);
  } finally {
    busy = false;
    if (again) {
      again = false;
      scheduleSave();
    }
  }
  if (renew) await syncNow(interactive, true);
}

/** Até quantos arquivos sobem ou descem por vez (o resto vai na próxima sincronização). */
const FILES_PER_SYNC = 10;

/** N9.3: fotos e anexos. Sobe os que faltam na nuvem, baixa os que faltam aqui e apaga os excluídos. */
async function syncFiles(token: string, d: AppData) {
  const referenced = referencedFiles(d);
  const cloud = await listAttachments(token);
  const plan = planFiles(referenced, await localFileIds(), new Set(cloud.keys()), d.deleted);
  // Um arquivo com problema não segura os outros (tenta de novo na próxima sincronização).
  let failedFiles = 0;
  const each = async (ids: string[], fn: (id: string) => Promise<unknown>) => {
    for (const id of ids) {
      try {
        await fn(id);
      } catch (e) {
        if (isAuthError(e)) throw e;
        failedFiles++;
      }
    }
  };
  await each(plan.upload.slice(0, FILES_PER_SYNC), async (id) => {
    const blob = await loadFile(id);
    if (blob) await uploadAttachment(token, id, blob);
  });
  await each(plan.download.slice(0, FILES_PER_SYNC), async (id) => saveFile(id, await downloadAttachment(token, cloud.get(id)!)));
  await each(plan.deleteCloud, (id) => deleteAttachment(token, cloud.get(id)!));
  await each(plan.deleteLocal, removeFile);
  // Ficou algo para depois: continua em seguida.
  if (!failedFiles && (plan.upload.length > FILES_PER_SYNC || plan.download.length > FILES_PER_SYNC)) again = true;
}

/** Muda a configuração da agenda, com data de alteração (para valer nos outros aparelhos). */
function withCalendar(d: AppData, p: Partial<AppData['settings']['googleCalendar']>): AppData {
  const now = new Date().toISOString();
  return { ...d, settings: { ...d.settings, googleCalendar: { ...d.settings.googleCalendar, ...p } }, stamps: { ...d.stamps, '@settings': now, '@settings.googleCalendar': now } };
}

const timeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo';

/** Agenda "MyKhaos": acha a guardada ou cria (e guarda o id nas configurações). */
async function ensureCalendar(token: string, d: AppData): Promise<string> {
  const saved = d.settings.googleCalendar.calendarId;
  if (saved && (await calendarExists(token, saved))) return saved;
  const id = await createCalendar(token, timeZone());
  mergeSink(withCalendar(d, { calendarId: id }));
  return id;
}

/** N9.5 + N9.6: agenda "MyKhaos" (só de ida) e lista "MyKhaos" do Google Tarefas (ida e volta). */
async function syncCalendar(token: string, d: AppData) {
  const g = d.settings.googleCalendar;
  if (!g.on) return;
  let missing = false;
  if (tokenHasCalendar()) await syncEvents(token, d);
  else missing = true;
  if (g.tasks) {
    if (tokenHasTasks()) await syncTasks(token, d);
    else missing = true;
  }
  patch({ calendar: missing ? 'permissao' : 'ok', calendarAt: new Date().toISOString() });
}

/** N9.6: tarefas ↔ Google Tarefas. */
async function syncTasks(token: string, d: AppData) {
  const listId = await ensureList(token, d.settings.googleCalendar.tasksList);
  if (listId !== d.settings.googleCalendar.tasksList) mergeSink(withCalendar(d, { tasksList: listId }));
  const google = await listTasks(token, listId);
  const cur = getData() ?? d;
  const plan = planTasks(cur, google);
  for (const t of plan.create) await createTask(token, listId, t);
  for (const u of plan.update) await updateTask(token, listId, u.id, u.task);
  for (const id of plan.remove) await deleteTask(token, listId, id);
  const fromGoogle = applyToApp(getData() ?? cur, plan);
  if (fromGoogle) mergeSink(fromGoogle);
}

/** N9.5: deixa a agenda "MyKhaos" igual ao que o app tem (só de ida). */
async function syncEvents(token: string, d: AppData) {
  const calId = await ensureCalendar(token, d);
  const today = todayISO();
  const tz = timeZone();
  const wanted = wantedEvents(d, today);
  const existing = await listEvents(token, calId, new Date(`${today}T00:00:00`).toISOString(), new Date(`${addDays(today, CALENDAR_DAYS + 1)}T00:00:00`).toISOString());
  const plan = diffEvents(wanted, existing);
  for (const w of plan.insert) await insertEvent(token, calId, w, tz);
  for (const w of plan.update) await updateEvent(token, calId, w, tz);
  for (const id of plan.remove) await deleteEvent(token, calId, id);
}

/** Liga os lembretes no Google Agenda (vem de um toque: pede a permissão nova). */
export async function enableCalendar(): Promise<'ok' | 'cancelado' | 'erro'> {
  const d = getData();
  if (!state || !d) return 'erro';
  let token: string;
  try {
    token = await askToken(true);
  } catch {
    return 'cancelado';
  }
  if (!tokenHasCalendar()) return 'cancelado'; // a pessoa desmarcou a agenda na janela do Google
  try {
    const calId = await ensureCalendar(token, d);
    const cur = getData() ?? d;
    mergeSink(withCalendar(cur, { on: true, calendarId: calId }));
    patch({ calendar: 'ok' });
    // A configuração entra nos dados no próximo instante; sincroniza logo depois.
    window.setTimeout(() => void syncNow(false), 300);
    return 'ok';
  } catch {
    patch({ calendar: 'erro' });
    return 'erro';
  }
}

/** Desliga os lembretes; com `removeCalendar`, apaga a agenda "MyKhaos" do Google. */
export async function disableCalendar(removeCalendar: boolean): Promise<void> {
  const d = getData();
  if (!d) return;
  const calId = d.settings.googleCalendar.calendarId;
  const listId = d.settings.googleCalendar.tasksList;
  if (removeCalendar && (calId || listId)) {
    try {
      const token = storedToken() && tokenHasCalendar() ? storedToken()! : await askToken(true);
      if (calId) await deleteCalendar(token, calId);
      if (listId && tokenHasTasks()) await deleteList(token, listId);
    } catch {
      /* ficam lá; dá para apagar no Google */
    }
  }
  mergeSink(withCalendar(d, { on: false, calendarId: removeCalendar ? null : calId, tasksList: removeCalendar ? null : listId }));
  patch({ calendar: undefined, calendarAt: null });
}

export type ExportResult = { result: 'ok'; folder: string } | { result: 'cancelado' | 'offline' | 'erro' };

/**
 * N9.4: põe um arquivo na pasta visível "Central Pessoal" do Drive (vem de um toque). Na 1ª vez, o
 * Google pede a permissão nova. O arquivo só é montado depois do acesso, para a janela abrir na hora.
 */
export async function exportToDrive(make: () => Promise<ExportFile>): Promise<ExportResult> {
  if (!state) return { result: 'erro' };
  if (navigator.onLine === false) return { result: 'offline' };
  let token = tokenHas(DRIVE_FILE_SCOPE) ? storedToken() : null;
  if (!token) {
    try {
      token = await askToken(calendarOn(), DRIVE_FILE_SCOPE);
    } catch {
      return { result: 'cancelado' };
    }
    if (!tokenHas(DRIVE_FILE_SCOPE)) return { result: 'cancelado' }; // desmarcou a permissão na janela
  }
  try {
    return { result: 'ok', folder: await exportFile(token, await make()) };
  } catch (e) {
    if (isAuthError(e)) failed(e);
    return { result: 'erro' };
  }
}

/** C19: pagou uma conta sem acesso válido ao Google: avisa, com um botão para tirar o aviso de lá já. */
export function afterBillPaid() {
  const g = getData()?.settings.googleCalendar;
  if (!g || !billNeedsTap(g, !!state, !!storedToken())) return;
  notify('Conta paga', 'O aviso dela ainda está no Google Agenda. Toque em Atualizar para tirar.', { action: { label: 'Atualizar', fn: () => void syncNow(true) } });
}

/** Mudou algo: sincroniza daqui a pouco (se estiver conectado). */
export function scheduleSave() {
  if (!state) return;
  window.clearTimeout(timer);
  timer = window.setTimeout(() => void syncNow(false), SAVE_DELAY);
}

/** Saindo do app: tenta salvar já o que estiver pendente. */
export function flushSave() {
  const d = getData();
  if (!state || !d || !hasUnsaved(d, state)) return;
  window.clearTimeout(timer);
  void syncNow(false);
}

let started = false;
/** App aberto: sincroniza agora, ao voltar para o app e a cada 5 minutos com ele aberto. */
export function startCloud() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const visible = () => document.visibilityState === 'visible';
  void syncNow(false);
  document.addEventListener('visibilitychange', () => visible() && void syncNow(false));
  window.setInterval(() => visible() && void syncNow(false), SYNC_EVERY);
}

/**
 * "Entrar com Google" (vem de um toque). Se já houver dados na nuvem, junta com os deste aparelho.
 * No app Android, o login que não deu certo volta com o motivo (`aviso`), para saber o que falta no cadastro.
 */
export async function connect(): Promise<'ok' | 'cancelado' | 'erro' | { aviso: string }> {
  let token: string;
  try {
    token = await askToken();
  } catch (e) {
    return noAppAndroid() ? { aviso: textoFalha(lerFalha(e)) } : 'cancelado';
  }
  try {
    const who = await whoAmI(token);
    const device = state?.device || uid();
    set({ email: who.email, name: who.name, device, lastSavedAt: null, lastCloudTime: null, lastPartsTime: null, status: 'ok', cloud: null });
    await syncNow(false);
    return state?.status === 'ok' ? 'ok' : 'erro';
  } catch (e) {
    failed(e);
    return 'erro';
  }
}

/** Sair da conta: os dados ficam no aparelho; só para de salvar na nuvem. */
export function disconnect() {
  const token = storedToken();
  window.clearTimeout(timer);
  write(TOKEN_KEY, null);
  set(null);
  if (token && noAppAndroid()) void esquecerAcesso(token);
  else if (token) window.google?.accounts.oauth2.revoke(token);
}

// A internet voltou: tenta salvar o que ficou esperando.
if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    if (state?.status === 'offline' || state?.status === 'erro') {
      patch({ status: 'ok' });
      scheduleSave();
    }
  });
}
