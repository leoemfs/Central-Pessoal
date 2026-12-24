/**
 * N18 parte 2: "Fazer junto". Quem acompanha (pet, personagem ou o bonequinho neutro) lê um livro na mesinha,
 * ao lado do cronômetro do Destravar. Cada cena tem dois quadros (quem lê sobe e desce 1 pixel, como quem respira,
 * e o vapor da caneca muda). Arte do padrão novo (N2.19).
 */
import { blank, light, once, paint, type Grid } from './arte.ts';
import type { AvatarLook, Outfit } from './catalog.ts';
import { heroGrid, SKINS } from './heroi.ts';
import { artGrid, faceOf, petGrid, petKey } from './imagens.ts';

/** Tamanho mínimo da cena, para não pular ao trocar de companhia (cavalo e unicórnio pedem mesa maior). */
const MIN_W = 66;
const MIN_TOP = 56;
const BOOK_H = 15;

/** Mesa na largura pedida: repete o meio do tampo. */
function table(w: number): Grid {
  const g = artGrid('d:mesa');
  const half = g[0].length >> 1;
  return g.map((r) => Array.from({ length: w }, (_, x) => (x < half ? r[x] : x >= w - half ? r[r.length - (w - x)] : r[half])));
}

/** Patinha ou mão segurando o livro. */
function paw(color: string): Grid {
  const o = '#141020';
  return [
    [null, o, o, o, null],
    [o, color, color, color, o],
    [o, color, color, color, o],
    [o, color, color, color, o],
    [null, o, o, o, null],
  ];
}

/** `who` atrás da mesa, lendo. `cx` = meio do rosto; `chin` = linha do queixo; `color` = cor da mão ou pata. */
export function juntoScene(who: Grid, cx: number, chin: number, color: string, frame: 0 | 1 = 0): Grid {
  const ox = Math.max(1, (MIN_W >> 1) - cx);
  const mid = ox + cx;
  const book = artGrid('d:livro');
  const w = Math.max(MIN_W, mid + (book[0].length >> 1) + 2, ox + who[0].length + 1);
  const top = Math.max(MIN_TOP, chin + BOOK_H - 2);
  const desk = table(w);
  const g = blank(w, top + desk.length);
  paint(g, who, ox, top - BOOK_H + 2 - chin + frame);
  for (let y = top; y < g.length; y++) g[y].fill(null);
  paint(g, desk, 0, top - 1);
  const bx = mid - (book[0].length >> 1);
  const by = top + 1 - book.length + 1;
  paint(g, book, bx, by);
  paint(g, paw(color), bx - 3, by + 7);
  paint(g, paw(color), bx + book[0].length - 2, by + 7);
  const mug = artGrid('d:caneca');
  const mx = mid < w - 30 ? w - mug[0].length - 2 : 2;
  const my = top + 2 - mug.length;
  paint(g, mug, mx, my);
  for (const [x, y] of frame ? [[4, -2], [3, -3], [3, -4], [6, -3], [6, -4]] : [[3, -2], [4, -3], [4, -4], [6, -2], [7, -3]]) if (g[my + y] && !g[my + y][mx + x]) g[my + y][mx + x] = '#e8ecf8';
  return g;
}

/** A cor de pelo que mais aparece (sem contar o contorno e as sombras). */
export function mainColor(g: Grid): string {
  const n = new Map<string, number>();
  for (const r of g) for (const c of r) if (c && light(c) > 60) n.set(c, (n.get(c) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#d8d4e4';
}

const frames = (key: string, who: () => Grid, cx: number, chin: number, color: (g: Grid) => string): [string, string] => {
  let g: Grid | null = null;
  const one = (f: 0 | 1) => once(`junto:${key}:${f}`, () => ((g ??= who()), juntoScene(g, cx, chin, color(g), f)));
  return [one(0), one(1)];
};
export const juntoDoll = () => frames('boneco', () => artGrid('d:boneco'), 21, 32, () => '#dcdaea');
/** Sem arma: ninguém lê de espada na mão. */
export const juntoAvatar = (look: AvatarLook, outfit: Outfit) =>
  frames(`eu:${look.gender}:${look.skin}:${look.hair}:${outfit.elmo}:${outfit.armadura}:${outfit.colar}`, () => heroGrid(look, { ...outfit, arma: null }), 30, 42, () => SKINS[look.skin] ?? SKINS.media);
export function juntoPet(id: string, variant?: string | null) {
  const f = faceOf(id);
  const cx = Math.round(f.eyes.reduce((s, e) => s + e[0] + e[2] / 2, 0) / f.eyes.length);
  return frames(petKey(id, variant), () => petGrid(id, variant), cx, f.scarf[1] - 2, mainColor);
}
