/** Pincéis dos desenhos feitos por código (cenário, mapa e mini games), no padrão novo (N2.19). */
import type { Grid } from './arte.ts';

/** Contorno de fora de toda peça. */
export const INK = '#141020';

/** Pontilhado 4×4, para passar de uma cor para outra sem degradê liso. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const dither = (x: number, y: number) => (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** Sorteio estável (o desenho é sempre o mesmo). */
export const rnd = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/** Pinta o que está dentro da forma, com contorno escuro em volta. */
export const shape = (w: number, h: number, inside: (x: number, y: number) => boolean, tone: (x: number, y: number) => string): Grid =>
  Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      if (!inside(x, y)) return null;
      return !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1) ? INK : tone(x, y);
    }),
  );
