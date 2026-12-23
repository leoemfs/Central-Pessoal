/**
 * C7: os dados são gravados em partes (despesas, diário, notas…), e só as que mudaram.
 * Aqui ficam as regras puras: separar, juntar e achar o que mudou. A gravação está em `db.ts`.
 *
 * `stamps` (a data de alteração de cada item) muda a cada toque e cresce com o uso: por isso é
 * dividida em pedaços menores, e só os pedaços tocados são gravados.
 */
type Rec = Record<string, unknown>;

/** Em quantos pedaços `stamps` é dividida. Pode mudar: ao abrir, todos os pedaços são juntados. */
const STAMP_PIECES = 32;
const STAMP_PREFIX = 'stamps/';

function pieceOf(id: string): string {
  if (id.startsWith('@')) return '@';
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return String(h % STAMP_PIECES);
}

/** Separa os dados em partes. Cada parte é o mesmo objeto dos dados (sem copiar), menos `stamps`. */
export function splitParts(data: object): Map<string, unknown> {
  const out = new Map<string, unknown>();
  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) continue;
    if (key !== 'stamps' || typeof value !== 'object' || value === null) {
      out.set(key, value);
      continue;
    }
    for (const [id, at] of Object.entries(value)) {
      const name = STAMP_PREFIX + pieceOf(id);
      let piece = out.get(name) as Rec | undefined;
      if (!piece) out.set(name, (piece = {}));
      piece[id] = at;
    }
  }
  return out;
}

/** Junta as partes de volta nos dados inteiros. */
export function joinParts(parts: Map<string, unknown>): Rec {
  const out: Rec = {};
  const stamps: Rec = {};
  for (const [name, value] of parts) {
    if (name.startsWith(STAMP_PREFIX)) Object.assign(stamps, value);
    else out[name] = value;
  }
  return { stamps, ...out };
}

const isPlain = (x: object) => {
  const p = Object.getPrototypeOf(x);
  return p === Object.prototype || p === null;
};

/** Mesmo conteúdo? O que é o mesmo objeto nem é percorrido, por isso é rápido num toque comum. */
export function sameContent(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every((x, i) => sameContent(x, b[i]));
  if (Array.isArray(b) || !isPlain(a) || !isPlain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k) && sameContent((a as Rec)[k], (b as Rec)[k]));
}

/** O que gravar (`put`) e o que tirar (`del`) para o aparelho passar de `saved` para `next`. */
export function diffParts(saved: Map<string, unknown>, next: Map<string, unknown>): { put: [string, unknown][]; del: string[] } {
  return {
    put: [...next].filter(([name, value]) => !saved.has(name) || !sameContent(saved.get(name), value)),
    del: [...saved.keys()].filter((name) => !next.has(name)),
  };
}
