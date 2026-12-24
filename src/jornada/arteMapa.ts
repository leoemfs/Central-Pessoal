/**
 * Mapa da Campanha no padrão novo (N2.19): grama, lago, árvores, pedras e a trilha, desenhados por código.
 * No mapa, um pixel do desenho vale um pixel da tela, como os ícones das regiões.
 */
import { blank, once, type Grid } from './arte.ts';
import { dither, INK, rnd, shape } from './pincel.ts';

const GRASS = ['#154a2b', '#1b5e33', '#23743b', '#2e8a42', '#58b257'];

/** Grama com manchas claras e escuras, tufos e flores; emenda dos quatro lados. */
export const MAP_TILE = 192;
export const mapSrc = () =>
  once('mapa', () => {
    const n = MAP_TILE;
    const w = (2 * Math.PI) / n;
    const g: Grid = Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (_, x) => {
        const p = 1.5 + Math.sin(x * w + Math.sin(y * w) * 1.4) * 0.8 + Math.sin(y * w * 2 + x * w) * 0.6 + Math.sin((x * 3 - y * 2) * w) * 0.35;
        const v = Math.max(0, Math.min(2.99, p));
        const i = Math.floor(v);
        return (v - i - 0.55) / 0.45 > dither(x, y) ? GRASS[i + 1] : GRASS[i];
      }),
    );
    const put = (x: number, y: number, c: string) => {
      g[(y + n) % n][(x + n) % n] = c;
    };
    for (let k = 0; k < 190; k++) {
      const x = Math.floor(rnd(k, 1) * n);
      const y = Math.floor(rnd(k, 2) * n);
      if (rnd(k, 3) < 0.84) {
        put(x, y, GRASS[4]);
        put(x + 1, y - 1, GRASS[4]);
        put(x + 2, y, GRASS[3]);
        put(x + 1, y + 1, GRASS[0]);
      } else {
        const f = ['#ffffff', '#ffe066', '#ff9ac0'][Math.floor(rnd(k, 4) * 3)];
        put(x, y, f);
        put(x + 2, y, f);
        put(x + 1, y - 1, f);
        put(x + 1, y + 1, f);
        put(x + 1, y, '#f5b027');
      }
    }
    return g;
  });

/** Lago com margem de areia, água mais funda no meio, brilhos e uma vitória-régia. */
export const LAKE_W = 92;
export const lakeSrc = () =>
  once('lago', () => {
    const h = 50;
    const water = ['#13609c', '#1f7fc0', '#3a9ed8', '#74c4ee'];
    const at = (x: number, y: number) => {
      const dx = (x + 0.5 - LAKE_W / 2) / (LAKE_W / 2);
      const dy = (y + 0.5 - h / 2) / (h / 2);
      const a = Math.atan2(dy, dx);
      return 1 - Math.hypot(dx, dy) - (Math.sin(a * 3 + 0.6) * 0.07 + Math.sin(a * 5) * 0.04 + 0.08);
    };
    const g: Grid = Array.from({ length: h }, (_, y) =>
      Array.from({ length: LAKE_W }, (_, x) => {
        const d = at(x, y);
        if (d < 0) return null;
        if (d < 0.05) return y > h / 2 ? '#a87c50' : '#c89c68';
        if (d < 0.1) return rnd(x >> 1, y) > 0.8 ? '#c89c68' : '#e8cc96';
        if (d < 0.14) return y < h / 2 ? '#0e4a7c' : '#b8e4f8';
        const p = Math.max(0, Math.min(2.99, 2.7 - (d - 0.14) * 4.4));
        const i = Math.floor(p);
        return (p - i - 0.4) / 0.6 > dither(x, y) ? water[i + 1] : water[i];
      }),
    );
    for (const [x, y, len] of [[24, 17, 9], [40, 13, 6], [58, 20, 11], [33, 27, 7], [50, 34, 9], [66, 28, 5]]) for (let i = 0; i < len; i++) g[y][x + i] = i > 0 && i < len - 1 ? '#d8f2ff' : '#74c4ee';
    // Vitória-régia, com uma flor.
    for (const [cx, cy, r] of [[29, 34, 5], [62, 14, 4]])
      for (let y = -2; y <= 2; y++)
        for (let x = -r; x <= r; x++) if ((x / r) ** 2 + (y / 2.4) ** 2 <= 1 && !(x > 1 && y === 0)) g[cy + y][cx + x] = y === 2 ? '#1f7048' : x < 0 && y < 1 ? '#7ad05c' : '#3aa04a';
    g[33][28] = g[32][29] = g[33][30] = '#ff9ac0';
    g[33][29] = '#ffe066';
    return g;
  });

const WOOD = ['#14503c', '#1f7048', '#329250', '#57b45a', '#8ed86a'];
const BARK = ['#4a2a18', '#7a4a28', '#a86e3c'];
/** Árvore redonda, pinheiro e pedra: enfeites pequenos do mapa. */
export const MAP_DECOR = { arvore: 27, pinheiro: 21, pedra: 17 } as const;
export type MapDecor = keyof typeof MAP_DECOR;
const DECOR: Record<MapDecor, () => Grid> = {
  arvore: () => {
    const lumps = [[13, 9, 8.6], [7, 14, 6.4], [20, 14, 6.4], [13, 16, 7.4]];
    const crown = (x: number, y: number) => lumps.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    const trunk = (x: number, y: number) => y >= 20 && y < 31 && Math.abs(x - 13) <= (y > 28 ? 4 : 2.5);
    return shape(27, 32, (x, y) => crown(x, y) || trunk(x, y), (x, y) => {
      if (!crown(x, y)) return x < 13 ? BARK[2] : x > 14 ? BARK[0] : BARK[1];
      const l = (13 - x) * 0.5 + (12 - y) * 0.9 + (rnd(x >> 1, y >> 1) - 0.5) * 5;
      return WOOD[l > 6 ? 4 : l > 1.5 ? 3 : l > -4 ? 2 : l > -8 ? 1 : 0];
    });
  },
  pinheiro: () => {
    const c = 10;
    const leaves = (x: number, y: number) => [[1, 11], [8, 19], [15, 27]].some(([a, b], i) => y >= a && y <= b && Math.abs(x - c) <= ((y - a) / (b - a)) * (5 + i * 2.2) + 0.6);
    const trunk = (x: number, y: number) => y >= 26 && y < 33 && Math.abs(x - c) <= 2;
    return shape(21, 34, (x, y) => leaves(x, y) || trunk(x, y), (x, y) => {
      if (!leaves(x, y)) return x < c ? BARK[2] : BARK[0];
      const l = (c - x) * 0.8 - ((y - 1) % 7) * 0.7 + 2 + (rnd(x, y >> 1) - 0.5) * 2;
      return ['#0f3f38', '#17584a', '#24785a', '#46a070'][l > 3 ? 3 : l > 0 ? 2 : l > -4 ? 1 : 0];
    });
  },
  pedra: () =>
    shape(17, 12, (x, y) => ((x - 6) / 6.4) ** 2 + ((y - 7) / 5) ** 2 <= 1 || ((x - 12) / 4.6) ** 2 + ((y - 8) / 3.6) ** 2 <= 1, (x, y) => {
      const l = (8 - x) * 0.4 + (6 - y) * 0.9 + (rnd(x, y) - 0.5);
      return ['#4a4e6a', '#6c7290', '#9aa2bc', '#ccd4e4'][l > 2.6 ? 3 : l > 0 ? 2 : l > -2.6 ? 1 : 0];
    }),
};
export const mapDecorSrc = (id: MapDecor) => once(`mapa:${id}`, DECOR[id]);

/** Pedra da trilha: cinza por andar, dourada depois que a região termina. */
export const STEP_W = 11;
export const stepSrc = (done: boolean) =>
  once(`trilha:${done}`, () => {
    const c = done ? ['#8a5a10', '#d8982a', '#f8c848', '#fff0a8'] : ['#4c4658', '#7c7488', '#a8a0b0', '#d4ccd8'];
    const g = shape(STEP_W, 8, (x, y) => ((x - 5) / 5.4) ** 2 + ((y - 3.4) / 3.7) ** 2 <= 1, (x, y) => (y === 1 || (x < 3 && y < 4) ? c[3] : y > 5 ? c[1] : c[2]));
    const s = blank(STEP_W, 9);
    g.forEach((r, y) => r.forEach((v, x) => (s[y][x] = v === INK ? (y > 5 ? c[0] : '#0f3f24') : v)));
    for (let x = 2; x < STEP_W - 2; x++) s[8][x] = '#0f3f24';
    return s;
  });
