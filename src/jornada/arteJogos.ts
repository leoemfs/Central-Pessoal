/** Desenhos dos mini games feitos por código no padrão novo (N2.19): lago, trapiche, vara e as plataformas do Pulo. */
import { blank, once, type Grid } from './arte.ts';

const INK = '#141020';
const rnd = (a: number, b = 0) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Pinta o que está dentro da forma, com contorno escuro em volta. */
function shape(w: number, h: number, inside: (x: number, y: number) => boolean, tone: (x: number, y: number) => string): Grid {
  return Array.from({ length: h }, (_, y) =>
    Array.from({ length: w }, (_, x) => {
      if (!inside(x, y)) return null;
      const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
      return edge ? INK : tone(x, y);
    }),
  );
}

// ---------- Pescaria ----------

export const WATER_W = 160;
export const WATER_H = 120;
/** Água do lago: clara no horizonte, funda embaixo, com brilhos que ficam maiores perto da gente. */
export const waterSrc = () =>
  once('agua', () => {
    const c = ['#0a3a6a', '#0f5490', '#1a72b4', '#2e92cc', '#62b8e4', '#a8e0f8'];
    const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const g: Grid = Array.from({ length: WATER_H }, (_, y) => {
      const p = Math.max(0, Math.min(4.99, 5 - (y / WATER_H) * 5.6));
      const i = Math.floor(p);
      const k = Math.max(0, (p - i - 0.4) / 0.6);
      return Array.from({ length: WATER_W }, (_, x) => (y < 1 ? '#e8f8ff' : k > (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? c[i + 1] : c[i]));
    });
    for (let n = 0; n < 110; n++) {
      const y = 3 + Math.floor(rnd(n, 1) ** 1.4 * (WATER_H - 5));
      const len = 3 + Math.floor((y / WATER_H) * 9 + rnd(n, 2) * 3);
      const x = Math.floor(rnd(n, 3) * WATER_W);
      const tone = y < 30 ? c[5] : y < 70 ? c[4] : c[3];
      for (let i = 0; i < len; i++) {
        g[y][(x + i) % WATER_W] = tone;
        if (i > 0 && i < len - 1) g[y + 1][(x + i) % WATER_W] = c[Math.max(0, y < 30 ? 3 : y < 70 ? 2 : 1)];
      }
    }
    return g;
  });

/** Trapiche de tábuas, visto de lado, saindo da margem esquerda. */
export const PIER_W = 84;
export const pierSrc = () =>
  once('trapiche', () => {
    const wood = ['#5c3218', '#8a5428', '#a86a36', '#d09a5c'];
    const g = blank(PIER_W, 40);
    for (const px of [14, 58]) for (let y = 7; y < 40; y++) for (let x = px; x < px + 7; x++) g[y][x] = x === px || x === px + 6 || y === 39 ? INK : x === px + 1 ? wood[2] : x > px + 4 ? wood[0] : wood[1];
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < PIER_W; x++) {
        const j = x % 12;
        g[y][x] = y === 0 || y === 8 || x === PIER_W - 1 ? INK : j === 11 ? wood[0] : y === 1 ? wood[3] : y > 5 ? wood[0] : j === 0 ? wood[3] : rnd(Math.floor(x / 4), y) > 0.8 ? wood[1] : wood[2];
      }
    return g;
  });

/** Vara de pescar com a linha caindo na água, e a boia. */
export const ROD_W = 50;
export const ROD_H = 56;
export const rodSrc = () =>
  once('vara', () => {
    const g = blank(ROD_W, ROD_H);
    for (let i = 0; i < 44; i++) {
      const y = 38 - Math.round(i * 0.95 - (i * i) / 170);
      const thick = i < 14 ? 3 : i < 30 ? 2 : 1;
      for (let k = 0; k < thick; k++) if (g[y + k]) g[y + k][i] = i < 10 ? ['#d09a5c', '#8a5428', '#5c3218'][k] : ['#e0b468', '#8a5428', '#5c3218'][k];
    }
    const tip = g.findIndex((r) => r[43]);
    for (let y = tip; y < ROD_H; y++) g[y][44] = '#e8f0ff';
    return g;
  });
export const floatSrc = () =>
  once('boia', () => shape(9, 11, (x, y) => (y < 2 ? x === 4 && y >= 0 : (x - 4) ** 2 + (y - 6) ** 2 <= 17 && y < 11), (x, y) => (y < 2 ? '#8a5a10' : y < 6 ? (x < 4 ? '#ff8a8a' : '#e03040') : x < 4 ? '#ffffff' : '#c8d4e4')));

// ---------- Pulo nas nuvens ----------

export type PlatKind = 'galho' | 'pedra' | 'nuvem' | 'some';
/** Quantas linhas da plataforma ficam acima do ponto em que o pet pisa (folhas, topo da nuvem). */
export const PLAT_TOP = 4;
export function platGrid(kind: PlatKind, w: number): Grid {
  const h = 20;
  if (kind === 'galho') {
    const c = ['#4a2814', '#6e3e1e', '#945a2c', '#bc8246'];
    const g = shape(w, h, (x, y) => y >= PLAT_TOP && y < 15 && x >= 0 && x < w && !((x === 0 || x === w - 1) && (y < PLAT_TOP + 2 || y > 12)), (x, y) => {
      if (x > w - 9) return (x - (w - 5)) ** 2 + (y - 9.5) ** 2 < 5 ? '#c89058' : (x - (w - 5)) ** 2 + (y - 9.5) ** 2 < 12 ? '#8a5428' : '#e0b478';
      return y === PLAT_TOP + 1 ? c[3] : y > 12 ? c[0] : rnd(Math.floor(x / 5), y) > 0.68 ? c[1] : c[2];
    });
    for (let x = 5; x < w - 12; x += 11 + (x % 3)) for (const [dx, dy, t] of [[0, 1, 1], [1, 0, 2], [2, 0, 3], [3, 1, 2], [1, 1, 2], [2, 1, 1], [0, 2, 0], [1, 2, 1], [2, 2, 0], [3, 2, 0], [4, 1, 1]] as const) g[PLAT_TOP - 2 + dy][x + dx] = ['#1e4a24', '#2e7a34', '#4aa040', '#9ae070'][t];
    return g;
  }
  if (kind === 'pedra') {
    const c = ['#4a4558', '#6e6880', '#918ba4', '#bcb8ca'];
    const low = (x: number) => 10 + Math.round(4.5 * Math.sin(((x + 0.5) / w) * Math.PI) + rnd(x >> 2, w) * 2.5);
    const g = shape(w, h, (x, y) => x >= 0 && x < w && y >= PLAT_TOP && y <= low(x) && !((x === 0 || x === w - 1) && y === PLAT_TOP), (x, y) => {
      if (y === PLAT_TOP + 1) return '#7ad060';
      if (y === PLAT_TOP + 2) return rnd(x, 3) > 0.45 ? '#3a8a34' : c[2];
      if (y > low(x) - 3) return c[0];
      return rnd(x >> 1, y) > 0.86 ? c[3] : (x + y * 2) % 13 === 0 ? c[1] : y < 9 ? c[2] : c[1];
    });
    return g;
  }
  const pink = kind === 'some';
  const c = pink ? ['#c05a98', '#e88abc', '#f8b8dc', '#fff0fa'] : ['#8aa8d0', '#b8d0ec', '#dcecfa', '#ffffff'];
  const count = Math.max(5, Math.round(w / 8.5));
  const puffs = Array.from({ length: count }, (_, i) => {
    const k = i / (count - 1);
    const r = 5 + Math.sin(k * Math.PI) * 2.4 + (i % 2);
    return { x: r + k * (w - 1 - r * 2), y: 11 - Math.sin(k * Math.PI) * 1.5, r };
  });
  const g = shape(w, h, (x, y) => y < 17 && puffs.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 <= p.r * p.r), (x, y) => {
    const p = puffs.reduce((a, b) => ((x - b.x) ** 2 + (y - b.y) ** 2 < (x - a.x) ** 2 + (y - a.y) ** 2 ? b : a));
    const l = -(x - p.x) * 0.5 - (y - p.y);
    return l > p.r * 0.35 ? c[3] : l > -p.r * 0.25 ? c[2] : l > -p.r * 0.75 ? c[1] : c[0];
  });
  // Contorno da cor da nuvem, mais leve que o preto.
  for (const r of g) r.forEach((v, x) => v === INK && (r[x] = pink ? '#8a3a70' : '#5a78a8'));
  if (pink) for (const [k, y] of [[0.25, 7], [0.55, 10], [0.8, 8]]) { const x = Math.round(k * w); g[y][x] = g[y - 1][x] = g[y + 1][x] = g[y][x - 1] = g[y][x + 1] = '#ffffff'; }
  return g;
}
export const platSrc = (kind: PlatKind, w: number) => once(`plataforma:${kind}:${w}`, () => platGrid(kind, w));
