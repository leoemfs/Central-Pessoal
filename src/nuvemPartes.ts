/**
 * C32: a cópia no Google Drive, por partes. A cada mudança sobem só as partes que mudaram.
 *
 * Na pasta escondida do app ficam:
 * - `parte-<nome>`: uma parte dos dados. **Nunca é alterada**: mudou, sobe um arquivo novo.
 * - `partes.json`: a lista do que vale agora (parte → arquivo + resumo do conteúdo). É gravada por
 *   último, então quem lê vê tudo como era antes ou tudo como ficou, nunca pela metade. Parte pequena
 *   vai dentro da própria lista.
 * - `dados.json`: a cópia inteira de antes. Serve para aparelho na versão antiga (que só conhece ela)
 *   e de reserva. É renovada uma vez por dia; se um aparelho antigo salvou há menos de um dia, a cada
 *   mudança.
 *
 * O resumo do conteúdo dispensa guardar o que já subiu: parte com o mesmo resumo não sobe nem desce.
 */
import type { AppData } from './types.ts';
import { normalize } from './data.ts';
import { createPart, deleteAttachment, downloadData, DriveError, fileTime, findCopies, listParts, uploadData, uploadIndex, type CloudFile } from './drive.ts';
import { joinParts, splitParts } from './partes.ts';
import { mergeData } from './sync.ts';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
/** Parte menor que isto (em letras) vai dentro da lista, para não virar um arquivo à toa. */
const INLINE_MAX = 1000;
/** Quantos arquivos sobem ou descem ao mesmo tempo. */
const AT_ONCE = 6;

type Entry = { h: string; id: string } | { h: string; v: unknown };

/** O conteúdo de `partes.json`. */
interface Index {
  parts: Record<string, Entry>;
  /** Data do Drive do `dados.json` que já está nas partes. Outra data = um aparelho antigo salvou nele. */
  base: string;
  /** Quando se viu um aparelho antigo salvar pela última vez. */
  oldAt?: string;
  /** Arquivos trocados → quando. Apagados depois de 1 hora (outro aparelho pode estar lendo). */
  trash: Record<string, string>;
}

/** O que este aparelho já conhece da nuvem (datas do Drive). */
export interface Known {
  whole: string | null;
  parts: string | null;
}

// ---------- resumo do conteúdo ----------

/** JSON com as chaves em ordem: o mesmo conteúdo dá o mesmo texto em qualquer aparelho. */
function canonical(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) =>
    typeof v === 'object' && v !== null && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v,
  );
}

/** Os dados nunca são alterados no lugar: o mesmo objeto tem sempre o mesmo resumo. */
const memo = new WeakMap<object, string>();

export async function hashOf(value: unknown): Promise<string> {
  const obj = typeof value === 'object' && value !== null ? value : null;
  const saved = obj && memo.get(obj);
  if (saved) return saved;
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(canonical(value))));
  const h = [...bytes.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  if (obj) memo.set(obj, h);
  return h;
}

/** Partes que vão para a nuvem. `legacy` é de cada aparelho e a junção não usa (segue no `dados.json`). */
function cloudParts(d: AppData): Map<string, unknown> {
  const parts = splitParts(d);
  parts.delete('legacy');
  return parts;
}

async function hashParts(parts: Map<string, unknown>): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const [name, value] of parts) out.set(name, await hashOf(value));
  return out;
}

async function sameData(a: AppData, b: AppData): Promise<boolean> {
  const [x, y] = [await hashParts(cloudParts(a)), await hashParts(cloudParts(b))];
  return x.size === y.size && [...x].every(([name, h]) => y.get(name) === h);
}

/** Roda `fn` para cada item, alguns ao mesmo tempo. */
async function each<T>(items: T[], fn: (x: T) => Promise<void>): Promise<void> {
  const left = [...items];
  const worker = async () => {
    for (let x = left.shift(); x !== undefined; x = left.shift()) await fn(x);
  };
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, left.length) }, worker));
}

const isMissing = (e: unknown) => e instanceof DriveError && e.status === 404;

// ---------- ler ----------

/** Monta os dados da nuvem, baixando só o que é diferente do que há aqui. `broken`: partes que não deu para ler. */
async function readParts(token: string, index: Index, local: AppData, f: typeof fetch): Promise<{ data: AppData; broken: string[] }> {
  const mine = cloudParts(local);
  const hashes = await hashParts(mine);
  const parts = new Map<string, unknown>();
  const broken: string[] = [];
  await each(Object.entries(index.parts), async ([name, e]) => {
    if (hashes.get(name) === e.h) return void parts.set(name, mine.get(name));
    let value: unknown;
    if ('v' in e) value = e.v;
    else {
      try {
        value = await downloadData(token, e.id, f);
      } catch (err) {
        if (!isMissing(err)) throw err;
      }
      if (value === undefined || (await hashOf(value)) !== e.h) {
        // Fica a daqui no lugar: vazia, a junção acharia que o outro aparelho apagou tudo.
        broken.push(name);
        value = mine.get(name);
      }
    }
    if (value !== undefined) parts.set(name, value);
  });
  return { data: normalize(joinParts(parts)), broken };
}

// ---------- sincronizar ----------

/** A última lista lida ou gravada por este aparelho (evita baixar de novo). */
let cache: { time: string; id: string; index: Index } | null = null;

export interface SyncInput {
  token: string;
  device: string;
  data: AppData;
  known: Known;
  /** Há mudanças daqui que ainda não subiram. */
  unsaved: boolean;
  /** Chegaram dados da nuvem: juntar no aparelho. */
  onRemote: (remote: AppData) => void;
  /** O que passou a ser conhecido da nuvem (já juntado aqui, ou salvo por aqui). */
  onKnown: (known: Known) => void;
  now?: Date;
  f?: typeof fetch;
}

/** C59: a nuvem mudou desde o que este aparelho conhece? Um pedido pequeno, só com as datas dos arquivos. */
export async function cloudChanged(token: string, known: Known, f: typeof fetch = fetch): Promise<boolean> {
  const { whole, index } = await findCopies(token, f);
  return !index || index.modifiedTime !== known.parts || (!!whole && whole.modifiedTime !== known.whole);
}

/** Junta o que há de novo na nuvem e sobe o que ela não tem. Devolve os dados juntados. */
export async function syncData(o: SyncInput): Promise<AppData> {
  const f = o.f ?? fetch;
  const now = o.now ?? new Date();
  let data = o.data;
  let seen = o.known;
  let upload = o.unsaved;
  const learn = (k: Partial<Known>) => o.onKnown((seen = { ...seen, ...k }));
  const take = (remote: AppData) => {
    data = mergeData(data, remote);
    o.onRemote(remote);
  };

  // Outro aparelho gravou no meio do caminho: começa de novo com o que ele gravou.
  for (let attempt = 0; attempt < 4; attempt++) {
    // A busca do Drive pode levar um instante para mostrar o que acabou de ser gravado.
    if (attempt) await new Promise((r) => setTimeout(r, 500 * attempt));
    const { whole, index: file } = await findCopies(o.token, f);
    if (!file) upload = true; // primeira vez por partes
    const newParts = !!file && file.modifiedTime !== seen.parts;
    const newWhole = !!whole && whole.modifiedTime !== seen.whole;
    if (!upload && !newParts && !newWhole) return data;

    const index = file ? await readIndex(o.token, file, f) : null;
    const broken = new Set<string>();
    if (index && file && newParts) {
      const got = await readParts(o.token, index, data, f);
      if (got.broken.length) {
        // Trocaram a lista enquanto ela era lida? Então é só ler a nova.
        if ((await fileTime(o.token, file.id, f)) !== file.modifiedTime) continue;
        got.broken.forEach((n) => broken.add(n));
      }
      take(got.data);
      // O que chegou tem datas novas e pareceria mudança daqui: vale a comparação do conteúdo.
      upload = broken.size > 0 || !(await sameData(data, got.data));
      if (!broken.size) learn({ parts: file.modifiedTime });
    }

    /** Um aparelho na versão antiga salvou no `dados.json` depois da última gravação por partes. */
    const oldSaved = !!whole && !!index && whole.modifiedTime !== index.base;
    let wholeIsSame = false;
    if (whole && (broken.size || (newWhole && (!index || oldSaved)))) {
      const remote = normalize(await downloadData(o.token, whole.id, f));
      take(remote);
      wholeIsSame = await sameData(data, remote);
      upload = true;
    }
    if (whole) learn({ whole: whole.modifiedTime });
    if (!upload) return data;
    if (await writeParts({ ...o, f, now, data, whole, file, index, broken, oldSaved, wholeIsSame, learn })) return data;
  }
  throw new DriveError(409, 'Outro aparelho está salvando ao mesmo tempo');
}

async function readIndex(token: string, file: CloudFile, f: typeof fetch): Promise<Index> {
  if (cache?.id === file.id && cache.time === file.modifiedTime) return cache.index;
  const raw = (await downloadData(token, file.id, f)) as Partial<Index>;
  const index: Index = { parts: raw.parts ?? {}, base: raw.base ?? '', oldAt: raw.oldAt, trash: raw.trash ?? {} };
  cache = { id: file.id, time: file.modifiedTime, index };
  return index;
}

interface WriteInput {
  token: string;
  device: string;
  data: AppData;
  now: Date;
  f: typeof fetch;
  whole: CloudFile | null;
  file: CloudFile | null;
  index: Index | null;
  broken: Set<string>;
  oldSaved: boolean;
  wholeIsSame: boolean;
  learn: (k: Partial<Known>) => void;
}

/** Sobe as partes diferentes e, por último, a lista. Falso = outro aparelho gravou antes (nada mudou na nuvem). */
async function writeParts(w: WriteInput): Promise<boolean> {
  const { token, f, index, file } = w;
  const at = w.now.toISOString();
  const age = (iso: string) => w.now.getTime() - Date.parse(iso);
  const parts = cloudParts(w.data);
  const hashes = await hashParts(parts);
  const before = index?.parts ?? {};
  const next: Index = { parts: {}, base: w.whole?.modifiedTime ?? '', oldAt: w.oldSaved ? at : index?.oldAt, trash: {} };
  await each([...parts], async ([name, value]) => {
    const h = hashes.get(name)!;
    const old = before[name];
    if (old?.h === h && !w.broken.has(name)) next.parts[name] = old;
    else {
      const json = JSON.stringify(value);
      next.parts[name] = json.length <= INLINE_MAX ? { h, v: value } : { h, id: await createPart(token, name, json, f) };
    }
  });

  // Arquivos trocados: esperam 1 hora antes de serem apagados.
  const due: string[] = [];
  for (const [id, since] of Object.entries(index?.trash ?? {})) {
    if (age(since) > HOUR) due.push(id);
    else next.trash[id] = since;
  }
  const used = new Set(Object.values(next.parts).flatMap((e) => ('id' in e ? [e.id] : [])));
  for (const e of Object.values(before)) if ('id' in e && !used.has(e.id)) next.trash[e.id] = at;

  if (file && (await fileTime(token, file.id, f)) !== file.modifiedTime) return false;

  const daily = !w.whole || age(w.whole.modifiedTime) > DAY;
  const oldAround = !!next.oldAt && age(next.oldAt) < DAY && !w.wholeIsSame;
  if (daily || oldAround) {
    const saved = await uploadData(token, JSON.stringify(w.data), w.device, w.whole?.id ?? null, f);
    next.base = saved.modifiedTime;
    w.learn({ whole: saved.modifiedTime });
  }
  const saved = await uploadIndex(token, JSON.stringify(next), w.device, file?.id ?? null, f);
  cache = { id: saved.id, time: saved.modifiedTime, index: next };
  w.learn({ parts: saved.modifiedTime });

  // Limpeza: um problema aqui não desfaz nada (o que sobrar sai na faxina do dia).
  await cleanUp(token, next, due, daily, age, f).catch(() => undefined);
  return true;
}

async function cleanUp(token: string, index: Index, due: string[], daily: boolean, age: (iso: string) => number, f: typeof fetch) {
  const drop = new Set(due);
  if (daily) {
    // Sobras de envios que não chegaram ao fim.
    const inUse = new Set([...Object.keys(index.trash), ...Object.values(index.parts).flatMap((e) => ('id' in e ? [e.id] : []))]);
    for (const x of await listParts(token, f)) if (!inUse.has(x.id) && age(x.createdTime) > DAY) drop.add(x.id);
  }
  await each([...drop], (id) => deleteAttachment(token, id, f).catch(() => undefined));
}
