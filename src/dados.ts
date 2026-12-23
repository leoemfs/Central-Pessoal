/**
 * C7: onde os dados do app moram no aparelho. Cada parte tem a sua gaveta (`parte:<nome>`) e só a
 * que mudou é regravada, tudo numa transação só (ou grava tudo, ou nada).
 *
 * - **Migração:** até a v0.300 tudo ficava num registro único (`data`). Na primeira abertura ele é
 *   separado em partes e **fica guardado como reserva**, sem ser mais mexido.
 * - **Versão antiga aberta em outra aba (ou volta de versão):** ela continua gravando em `data`. Se ele
 *   ficar mais novo do que era na migração (`base`), o que tem lá é juntado na abertura seguinte.
 * - **Duas abas:** cada gravação aumenta `rev`. Se outra aba gravou antes, junta (como faz com a nuvem)
 *   em vez de passar por cima.
 * - **C4:** se o banco falhar, a cópia inteira vai para o localStorage; ao abrir, vale a mais nova.
 */
import type { AppData } from './types';
import { dbReserve, dbTransaction } from './db';
import { normalize } from './data';
import { diffParts, joinParts, splitParts } from './partes';
import { latestStamp, pickNewest } from './reserva';
import { mergeData } from './sync';

const SINGLE = 'data';
const INDEX = 'partes';
const PART = 'parte:';

interface Index {
  rev: number;
  /** Data da última alteração do registro único que já está nas partes. */
  base: string;
}

/** O que esta aba sabe que está gravado. `stale`: falta gravar o índice. Nulo = não deu para ler. */
let known: (Index & { parts: Map<string, unknown>; stale: boolean }) | null = null;

/** Uma leitura ou gravação por vez, na ordem em que foram pedidas. */
let queue: Promise<unknown> = Promise.resolve();
function inOrder<T>(fn: () => Promise<T>): Promise<T> {
  const p = queue.then(fn, fn);
  queue = p.catch(() => undefined);
  return p;
}

async function readDisk() {
  const parts = new Map<string, unknown>();
  let index: Index | undefined;
  let single: unknown;
  await dbTransaction('readonly', (s) => {
    const range = IDBKeyRange.bound(PART, `${PART}\uffff`);
    const names = s.getAllKeys(range);
    const values = s.getAll(range);
    values.onsuccess = () => names.result.forEach((n, i) => parts.set(String(n).slice(PART.length), values.result[i]));
    const i = s.get(INDEX);
    i.onsuccess = () => (index = i.result);
    const o = s.get(SINGLE);
    o.onsuccess = () => (single = o.result);
  });
  const base = latestStamp(single);
  if (!index) return { raw: single, known: { rev: 0, base, parts: new Map<string, unknown>(), stale: true } };
  const saved = joinParts(parts);
  if (base > index.base) return { raw: mergeData(normalize(saved), normalize(single)) as unknown, known: { rev: index.rev, base, parts, stale: true } };
  return { raw: saved as unknown, known: { ...index, parts, stale: false } };
}

/** Só olha o que está guardado, para exportar (tela de erro). */
export async function peekData(): Promise<unknown> {
  const disk = await readDisk().catch(() => null);
  return pickNewest(disk?.raw, dbReserve.get(SINGLE)).value;
}

/** Lê os dados guardados (undefined = nenhum), sem passar por `normalize`. */
export const readData = (): Promise<unknown> =>
  inOrder(async () => {
    const disk = await readDisk().catch(() => null);
    known = disk?.known ?? null;
    return pickNewest(disk?.raw, dbReserve.get(SINGLE)).value;
  });

export interface Saved {
  where: 'ok' | 'reserva';
  /** Gravou algo (as outras abas precisam saber). */
  changed: boolean;
  /** O que ficou gravado: os mesmos dados, ou eles juntados com os que outra aba tinha gravado. */
  data: AppData;
}

/** Grava o que mudou. Dá erro só se nem o banco nem a reserva aceitarem. */
export const saveData = (data: AppData): Promise<Saved> =>
  inOrder(async () => {
    let d = data;
    try {
      for (let i = 0; i < 5; i++) {
        if (known) {
          const now = known;
          const next = splitParts(d);
          const { put, del } = diffParts(now.parts, next);
          const changed = put.length > 0 || del.length > 0;
          if (!changed && !now.stale) {
            dbReserve.remove(SINGLE);
            return { where: 'ok', changed, data: d };
          }
          let conflict = false;
          await dbTransaction('readwrite', (s) => {
            // Tudo é pedido de uma vez, sem esperar a conferência: ao sair do app pode não dar tempo de voltar aqui.
            const at = s.get(INDEX);
            at.onsuccess = () => {
              if (((at.result as Index | undefined)?.rev ?? 0) === now.rev) return;
              conflict = true;
              s.transaction.abort();
            };
            for (const [name, value] of put) s.put(value, PART + name);
            for (const name of del) s.delete(PART + name);
            s.put({ rev: now.rev + 1, base: now.base } satisfies Index, INDEX);
          }).catch((e: unknown) => {
            if (!conflict) throw e;
          });
          if (!conflict) {
            known = { rev: now.rev + 1, base: now.base, parts: next, stale: false };
            dbReserve.remove(SINGLE);
            return { where: 'ok', changed: true, data: d };
          }
        }
        const disk = await readDisk();
        known = disk.known;
        if (disk.raw !== undefined) d = mergeData(d, normalize(disk.raw));
      }
    } catch (e) {
      console.warn('Central Pessoal: o banco do aparelho falhou; gravando na reserva', e);
    }
    dbReserve.set(SINGLE, d);
    return { where: 'reserva', changed: true, data: d };
  });
