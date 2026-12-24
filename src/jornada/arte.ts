/**
 * Pixel art da Jornada no padrão novo (N2.19): lê as peças geradas (`arteData.ts` e `arteHeroi.ts`) e entrega
 * imagens prontas para <img src>. As peças têm muitas cores, então saem em PNG (bem mais leves que um SVG com
 * um retângulo por pixel). Um pixel do desenho = um pixel da imagem; o tamanho na tela quem dá é cada tela.
 */

/** Desenho: linhas de cores (`#rrggbb`, ou `#rrggbbaa` nas sombras); vazio = transparente. */
export type Grid = (string | null)[][];
export type Shapes = [number, string][];
export type Sprites = Record<string, [number, string]>;

export const blank = (w: number, h: number): Grid => Array.from({ length: h }, () => Array<string | null>(w).fill(null));

/** Pinta `src` por cima de `dst` (só as células com cor), a partir de (x, y). */
export function paint(dst: Grid, src: Grid, x: number, y: number): Grid {
  src.forEach((row, j) =>
    row.forEach((c, i) => {
      if (c && dst[y + j] && x + i >= 0 && x + i < dst[0].length) dst[y + j][x + i] = c;
    }),
  );
  return dst;
}

const KEYS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-/:;<=>?@[]^_{|}~';

/** Desenho da peça: `tone` traduz cada cor da lista (nas camadas do personagem, a letra do papel). */
export function decode(shapes: Shapes, sprites: Sprites, id: string, tone: (c: string) => string | null = (c) => `#${c}`): Grid {
  const s = sprites[id];
  if (!s) throw new Error(`Arte sem desenho: ${id}`);
  const [w, data] = shapes[s[0]];
  const pal = s[1].split(' ').map(tone);
  const flat: (string | null)[] = [];
  for (const m of data.matchAll(/([^0-9])(\d*)/g)) {
    const c = m[1] === '.' ? null : pal[KEYS.indexOf(m[1])];
    for (let n = m[2] ? Number(m[2]) : 1; n > 0; n--) flat.push(c);
  }
  return Array.from({ length: flat.length / w }, (_, y) => flat.slice(y * w, (y + 1) * w));
}

// ---------- PNG com paleta, sem compressão (pequeno e igual em qualquer aparelho) ----------

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
function chunk(type: string, body: number[]): number[] {
  const data = [...type].map((c) => c.charCodeAt(0));
  for (const v of body) data.push(v);
  let c = 0xffffffff;
  for (const b of data) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
  return [...u32(body.length), ...data, ...u32((c ^ 0xffffffff) >>> 0)];
}

export function toPng(g: Grid): string {
  const h = g.length;
  const w = g[0].length;
  const index = new Map<string, number>();
  const raw: number[] = [];
  for (const row of g) {
    raw.push(0);
    for (const c of row) {
      if (c && !index.has(c)) index.set(c, index.size + 1);
      raw.push(c ? index.get(c)! : 0);
    }
  }
  const pal = [0, 0, 0];
  const alpha = [0];
  for (const c of index.keys()) {
    for (let i = 1; i < 7; i += 2) pal.push(parseInt(c.slice(i, i + 2), 16));
    alpha.push(c.length > 7 ? parseInt(c.slice(7, 9), 16) : 255);
  }
  let a = 1;
  let b = 0;
  for (const v of raw) {
    a = (a + v) % 65521;
    b = (b + a) % 65521;
  }
  const zip = [0x78, 0x01];
  for (let i = 0; i < raw.length; i += 65535) {
    const part = raw.slice(i, i + 65535);
    zip.push(i + 65535 >= raw.length ? 1 : 0, part.length & 255, part.length >> 8, ~part.length & 255, (~part.length >> 8) & 255);
    for (const v of part) zip.push(v);
  }
  zip.push(...u32(((b << 16) | a) >>> 0));
  const bytes = [137, 80, 78, 71, 13, 10, 26, 10, ...chunk('IHDR', [...u32(w), ...u32(h), 8, 3, 0, 0, 0]), ...chunk('PLTE', pal), ...chunk('tRNS', alpha), ...chunk('IDAT', zip), ...chunk('IEND', [])];
  let bin = '';
  for (const v of bytes) bin += String.fromCharCode(v);
  return `data:image/png;base64,${btoa(bin)}`;
}

const memo = new Map<string, string>();
/** Guarda a imagem pronta: a mesma peça aparece em várias telas. */
export function once(key: string, make: () => Grid): string {
  let v = memo.get(key);
  if (!v) {
    if (memo.size > 500) memo.clear();
    v = toPng(make());
    memo.set(key, v);
  }
  return v;
}

// ---------- Ajustes de cor e de quadro ----------

const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const hex = (v: number[]) => `#${v.map((x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('')}`;
/** Mistura duas cores (0 = só `a`, 1 = só `b`). */
export const mix = (a: string, b: string, k: number) => {
  const y = rgb(b);
  return hex(rgb(a).map((v, i) => v * (1 - k) + y[i] * k));
};
export const light = (c: string) => {
  const [r, g, b] = rgb(c);
  return r * 0.3 + g * 0.59 + b * 0.11;
};

/** Troca cada cor pela resposta de `f` (uma conta por cor). */
export function recolor(g: Grid, f: (c: string) => string): Grid {
  const m = new Map<string, string>();
  return g.map((r) =>
    r.map((c) => {
      if (!c) return null;
      if (!m.has(c)) m.set(c, f(c));
      return m.get(c)!;
    }),
  );
}
/** Mistura todas as cores com `to` (casas e árvore à noite, à tarde e na chuva). */
export const tint = (g: Grid, to: string, k: number): Grid => recolor(g, (c) => mix(c, to, k));
/** Cinza (troféus e medalhas ainda não conquistados). */
export const gray = (g: Grid, k = 0.75): Grid =>
  recolor(g, (c) => {
    const v = light(c) * k;
    return hex([v, v, v]);
  });
