/**
 * N9.3: fotos do Diário, anexos (PDF e imagem, N9.3b) e áudios (M56.1) guardados à parte dos dados.
 * Os dados só têm a referência (`{ id, type, w, h }`); o arquivo fica no aparelho (IndexedDB) e,
 * com a conta Google ligada, no Drive (pasta escondida, `arquivo-<id>`).
 * Como a referência é um item com id, apagar a foto (ou o registro) entra nas exclusões e a
 * sincronização apaga o arquivo nos dois lugares.
 */
import type { AppData, AudioRef, FileRef } from './types.ts';

/** Tamanho máximo de cada anexo. */
export const MAX_FILE_BYTES = 20 * 1024 * 1024;

/** O que dá para anexar: PDF ou imagem; null = outro tipo. */
export function attachKind(name: string, type = ''): 'pdf' | 'image' | null {
  if (type === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (type.startsWith('image/') || (!type && /\.(jpe?g|png|webp|gif|bmp|heic|heif|avif)$/i.test(name))) return 'image';
  return null;
}

/** Imagem anexada vira JPEG: o nome acompanha. */
export const jpegName = (name: string) => `${name.replace(/\.[a-z0-9]{2,5}$/i, '') || 'Imagem'}.jpg`;

/** Anexos vindos de dados antigos, backup ou nuvem. */
export function normalizeFiles(raw: unknown): FileRef[] {
  const seen = new Set<string>();
  const out: FileRef[] = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const r = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id || seen.has(r.id)) continue;
    seen.add(r.id);
    const type = r.type === 'application/pdf' ? 'application/pdf' : 'image/jpeg';
    const name = typeof r.name === 'string' && r.name.trim() ? r.name : type === 'application/pdf' ? 'Arquivo.pdf' : 'Imagem.jpg';
    out.push({ id: r.id, name, type, size: typeof r.size === 'number' && r.size > 0 ? r.size : 0 });
  }
  return out;
}

/** Todos os arquivos que os dados usam. */
export function referencedFiles(d: AppData): Set<string> {
  const ids = new Set<string>();
  const add = (files?: (FileRef | AudioRef)[]) => files?.forEach((f) => ids.add(f.id));
  for (const e of d.journal) {
    for (const p of e.photos) ids.add(p.id);
    add(e.audios);
  }
  for (const n of d.notes) add(n.audios);
  for (const n of d.study.notebooks)
    for (const p of n.pages) {
      add(p.files);
      add(p.audios);
    }
  for (const m of d.career.meetings) add(m.files);
  for (const j of d.career.jobs) add(j.files);
  return ids;
}

export interface FilePlan {
  /** Estão no aparelho e faltam na nuvem. */
  upload: string[];
  /** Estão na nuvem e faltam no aparelho. */
  download: string[];
  /** Foram excluídos: apagar na nuvem (id → id do Drive). */
  deleteCloud: string[];
  /** Foram excluídos: apagar do aparelho. */
  deleteLocal: string[];
}

/**
 * O que fazer com os arquivos numa sincronização.
 * Só apaga o que foi **excluído** (está em `deleted`): um arquivo que outro aparelho acabou de subir,
 * mas cujos dados ainda não chegaram aqui, não é apagado por engano.
 */
export function planFiles(referenced: Set<string>, local: Set<string>, cloud: Set<string>, deleted: Record<string, string>): FilePlan {
  const gone = (id: string) => !referenced.has(id) && id in deleted;
  return {
    upload: [...referenced].filter((id) => local.has(id) && !cloud.has(id)),
    download: [...referenced].filter((id) => cloud.has(id) && !local.has(id)),
    deleteCloud: [...cloud].filter(gone),
    deleteLocal: [...local].filter(gone),
  };
}
