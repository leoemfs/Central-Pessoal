/**
 * N9.1: conversa com a API do Google Drive (v3), na pasta escondida do app (`appDataFolder`).
 * Só regras e chamadas HTTP: o login fica em `googleAuth.ts` e a tela em Configurações.
 * O `fetch` é recebido de fora para os testes poderem simular o Drive.
 */

/** Só a pasta do app: não dá acesso ao resto do Drive. */
export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
/** N9.4: só os arquivos que o próprio app criar na parte visível do Drive. */
export const DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file';
export const DATA_FILE = 'dados.json';
/** C32: a lista das partes. */
export const INDEX_FILE = 'partes.json';
const PART_FILE = 'parte-';

const API = 'https://www.googleapis.com/drive/v3';
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const FIELDS = 'id,modifiedTime,size,appProperties';

type Fetch = typeof fetch;

/** A cópia dos dados que está no Drive. */
export interface CloudFile {
  id: string;
  /** Data do Drive (serve para saber se outro aparelho salvou depois). */
  modifiedTime: string;
  /** Aparelho que salvou por último. */
  device: string;
  size: number;
}

export class DriveError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** 401: o acesso venceu (precisa entrar de novo). */
export const isAuthError = (e: unknown) => e instanceof DriveError && e.status === 401;

async function call(f: Fetch, token: string, url: string, init: RequestInit = {}): Promise<Response> {
  const res = await f(url, { ...init, headers: { ...(init.headers as Record<string, string>), Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new DriveError(res.status, `Drive respondeu ${res.status}`);
  return res;
}

function toCloud(x: Record<string, unknown>): CloudFile {
  const props = (x.appProperties ?? {}) as Record<string, string>;
  return { id: String(x.id), modifiedTime: String(x.modifiedTime ?? ''), device: props.device ?? '', size: Number(x.size ?? 0) };
}

/** Procura a cópia inteira e a lista das partes (C32); null no que ainda não existe. */
export async function findCopies(token: string, f: Fetch = fetch): Promise<{ whole: CloudFile | null; index: CloudFile | null }> {
  const q = encodeURIComponent(`(name = '${DATA_FILE}' or name = '${INDEX_FILE}') and trashed = false`);
  const res = await call(f, token, `${API}/files?spaces=appDataFolder&q=${q}&orderBy=modifiedTime desc&pageSize=100&fields=files(name,${FIELDS})`);
  const files = ((await res.json()) as { files?: Record<string, unknown>[] }).files ?? [];
  // A mais nova de cada nome (a lista já vem nessa ordem).
  const pick = (name: string) => {
    const x = files.find((y) => y.name === name);
    return x ? toCloud(x) : null;
  };
  return { whole: pick(DATA_FILE), index: pick(INDEX_FILE) };
}

/** Data do Drive de um arquivo, agora. */
export async function fileTime(token: string, id: string, f: Fetch = fetch): Promise<string> {
  const res = await call(f, token, `${API}/files/${encodeURIComponent(id)}?fields=modifiedTime`);
  return String(((await res.json()) as { modifiedTime?: string }).modifiedTime ?? '');
}

export async function downloadData(token: string, id: string, f: Fetch = fetch): Promise<unknown> {
  const res = await call(f, token, `${API}/files/${encodeURIComponent(id)}?alt=media`);
  return res.json();
}

/** Cria (sem `existingId`) ou substitui um arquivo JSON na pasta do app. */
async function uploadJson(token: string, name: string, json: string, appProperties: Record<string, string>, existingId: string | null, f: Fetch): Promise<CloudFile> {
  const boundary = `central${Date.now().toString(36)}`;
  const meta = existingId ? { appProperties } : { name, parents: ['appDataFolder'], mimeType: 'application/json', appProperties };
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${json}\r\n--${boundary}--`;
  const url = existingId
    ? `${UPLOAD}/files/${encodeURIComponent(existingId)}?uploadType=multipart&fields=${FIELDS}`
    : `${UPLOAD}/files?uploadType=multipart&fields=${FIELDS}`;
  const res = await call(f, token, url, { method: existingId ? 'PATCH' : 'POST', headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body });
  return toCloud((await res.json()) as Record<string, unknown>);
}

/** Cria ou substitui a cópia inteira dos dados. */
export const uploadData = (token: string, json: string, device: string, existingId: string | null, f: Fetch = fetch): Promise<CloudFile> =>
  uploadJson(token, DATA_FILE, json, { device }, existingId, f);

/** Cria ou substitui a lista das partes. */
export const uploadIndex = (token: string, json: string, device: string, existingId: string | null, f: Fetch = fetch): Promise<CloudFile> =>
  uploadJson(token, INDEX_FILE, json, { device }, existingId, f);

/** Sobe uma parte dos dados, sempre em arquivo novo. Devolve o id no Drive. */
export const createPart = async (token: string, name: string, json: string, f: Fetch = fetch): Promise<string> =>
  (await uploadJson(token, PART_FILE + name, json, {}, null, f)).id;

/** Todos os arquivos de partes (para a faxina). */
export async function listParts(token: string, f: Fetch = fetch): Promise<{ id: string; createdTime: string }[]> {
  const q = encodeURIComponent(`name contains '${PART_FILE}' and trashed = false`);
  const res = await call(f, token, `${API}/files?spaces=appDataFolder&q=${q}&pageSize=1000&fields=files(id,name,createdTime)`);
  const body = (await res.json()) as { files?: { id: string; name: string; createdTime: string }[] };
  return (body.files ?? []).filter((x) => x.name.startsWith(PART_FILE));
}

/** Nome e e-mail da conta, para mostrar em Configurações. */
export async function whoAmI(token: string, f: Fetch = fetch): Promise<{ email: string; name: string }> {
  const res = await call(f, token, `${API}/about?fields=user(emailAddress,displayName)`);
  const body = (await res.json()) as { user?: { emailAddress?: string; displayName?: string } };
  return { email: body.user?.emailAddress ?? '', name: body.user?.displayName ?? '' };
}

// ---------- N9.3: arquivos (fotos e anexos) ----------

/** Nome do arquivo no Drive para o id do app. */
export const attachmentName = (id: string) => `arquivo-${id}`;

/** Arquivos guardados na pasta do app: id do app → id do Drive. */
export async function listAttachments(token: string, f: Fetch = fetch): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  const q = encodeURIComponent("name contains 'arquivo-' and trashed = false");
  let page = '';
  do {
    const res = await call(f, token, `${API}/files?spaces=appDataFolder&q=${q}&pageSize=1000&fields=nextPageToken,files(id,name)${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`);
    const body = (await res.json()) as { files?: { id: string; name: string }[]; nextPageToken?: string };
    for (const x of body.files ?? []) if (x.name.startsWith('arquivo-')) out.set(x.name.slice('arquivo-'.length), x.id);
    page = body.nextPageToken ?? '';
  } while (page);
  return out;
}

/** Acima disto (5 MB) o Google pede o envio em duas etapas. */
const SIMPLE_UPLOAD_MAX = 5 * 1024 * 1024;

/** Envia um arquivo com os dados dele: cria, ou substitui o `existingId`. Devolve o id no Drive. */
async function sendFile(token: string, meta: Record<string, unknown> & { mimeType: string }, blob: Blob, existingId: string | null, f: Fetch): Promise<string> {
  const target = existingId ? `/${encodeURIComponent(existingId)}` : '';
  const method = existingId ? 'PATCH' : 'POST';
  if (blob.size > SIMPLE_UPLOAD_MAX) {
    const start = await call(f, token, `${UPLOAD}/files${target}?uploadType=resumable&fields=id`, {
      method,
      headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': meta.mimeType },
      body: JSON.stringify(meta),
    });
    const to = start.headers.get('Location');
    if (!to) throw new DriveError(0, 'Drive não abriu o envio');
    const done = await call(f, token, to, { method: 'PUT', headers: { 'Content-Type': meta.mimeType }, body: blob });
    return String(((await done.json()) as { id: string }).id);
  }
  const boundary = `central${Date.now().toString(36)}`;
  const body = new Blob([
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${boundary}\r\nContent-Type: ${meta.mimeType}\r\n\r\n`,
    blob,
    `\r\n--${boundary}--`,
  ]);
  const res = await call(f, token, `${UPLOAD}/files${target}?uploadType=multipart&fields=id`, { method, headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body });
  return String(((await res.json()) as { id: string }).id);
}

export const uploadAttachment = (token: string, id: string, blob: Blob, f: Fetch = fetch): Promise<string> =>
  sendFile(token, { name: attachmentName(id), parents: ['appDataFolder'], mimeType: blob.type || 'application/octet-stream' }, blob, null, f);

export async function downloadAttachment(token: string, driveId: string, f: Fetch = fetch): Promise<Blob> {
  const res = await call(f, token, `${API}/files/${encodeURIComponent(driveId)}?alt=media`);
  return res.blob();
}

export async function deleteAttachment(token: string, driveId: string, f: Fetch = fetch): Promise<void> {
  await call(f, token, `${API}/files/${encodeURIComponent(driveId)}`, { method: 'DELETE' });
}

// ---------- N9.4: exportar para a pasta visível "Central Pessoal" ----------

export const EXPORT_FOLDER = 'Central Pessoal';
const FOLDER_TYPE = 'application/vnd.google-apps.folder';

/** Procura, na parte visível, o que o app criou com esta marca (vale mesmo se a pessoa mudar o nome). */
async function findMarked(token: string, mark: string, f: Fetch): Promise<string | null> {
  const q = encodeURIComponent(`appProperties has { key='central' and value='${mark}' } and trashed = false`);
  const res = await call(f, token, `${API}/files?spaces=drive&q=${q}&orderBy=createdTime&pageSize=1&fields=files(id)`);
  return ((await res.json()) as { files?: { id: string }[] }).files?.[0]?.id ?? null;
}

/** Id da pasta "Central Pessoal"; cria se não existe (ou se foi para a lixeira). */
export async function ensureExportFolder(token: string, f: Fetch = fetch): Promise<string> {
  const found = await findMarked(token, 'pasta', f);
  if (found) return found;
  const res = await call(f, token, `${API}/files?fields=id`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8' },
    body: JSON.stringify({ name: EXPORT_FOLDER, mimeType: FOLDER_TYPE, appProperties: { central: 'pasta' } }),
  });
  return String(((await res.json()) as { id: string }).id);
}

export interface ExportFile {
  name: string;
  blob: Blob;
  /** Com marca (ex.: `curriculo-classico`), exportar de novo atualiza o mesmo arquivo; sem marca, cria outro. */
  mark?: string;
}

/** Põe o arquivo na pasta visível e devolve o id da pasta (para abrir). */
export async function exportFile(token: string, file: ExportFile, f: Fetch = fetch): Promise<string> {
  const folder = await ensureExportFolder(token, f);
  const existing = file.mark ? await findMarked(token, file.mark, f) : null;
  const meta = { name: file.name, mimeType: file.blob.type || 'application/octet-stream' };
  // Ao atualizar, fica onde a pessoa deixou (ela pode ter mudado de pasta).
  await sendFile(token, existing ? meta : { ...meta, parents: [folder], ...(file.mark ? { appProperties: { central: file.mark } } : {}) }, file.blob, existing, f);
  return folder;
}
