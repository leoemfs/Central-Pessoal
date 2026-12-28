/** Desenhos dos mini games feitos por código no padrão novo (N2.19): lago, trapiche, vara e as plataformas do Pulo. */
import { blank, once, type Grid } from './arte.ts';
import { dither, INK, rnd, shape } from './pincel.ts';

// ---------- Pescaria ----------

export const WATER_W = 160;
export const WATER_H = 120;
/** Água do lago: clara no horizonte, funda embaixo, com brilhos que ficam maiores perto da gente. */
export const waterSrc = () =>
  once('agua', () => {
    const c = ['#0a3a6a', '#0f5490', '#1a72b4', '#2e92cc', '#62b8e4', '#a8e0f8'];
    const g: Grid = Array.from({ length: WATER_H }, (_, y) => {
      const p = Math.max(0, Math.min(4.99, 5 - (y / WATER_H) * 5.6));
      const i = Math.floor(p);
      const k = Math.max(0, (p - i - 0.4) / 0.6);
      return Array.from({ length: WATER_W }, (_, x) => (y < 1 ? '#e8f8ff' : k > dither(x, y) ? c[i + 1] : c[i]));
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

// ---------- Siga o brilho ----------

/** Luz em volta do cristal aceso: anéis pontilhados, mais ralos para fora. */
export const GLOW_W = 92;
export const glowSrc = (color: string) =>
  once(`brilho:${color}`, () =>
    Array.from({ length: GLOW_W }, (_, y) =>
      Array.from({ length: GLOW_W }, (_, x) => {
        const d = Math.hypot(x - GLOW_W / 2 + 0.5, y - GLOW_W / 2 + 0.5) / (GLOW_W / 2);
        return (1 - d) * 1.35 > dither(x, y) ? color : null;
      }),
    ),
  );

// ---------- Piano do pet (N2.28) ----------

export const KEY_W = 44;
export const KEY_H = 58;
/** Coluna: a tecla mais a divisão. */
export const LANE_W = KEY_W + 2;
export type KeyKind = 'normal' | 'vez' | 'certa' | 'erro';
/** 4 tons da tecla (do escuro ao claro) e 2 da patinha. */
const KEY_TONES: Record<KeyKind, [string[], string[]]> = {
  normal: [['#171029', '#251b40', '#33265a', '#5a4690'], ['#4a3a7c', '#6a56a8']],
  vez: [['#1c1236', '#2f2154', '#432f78', '#a78bfa'], ['#e0b010', '#fde047']],
  certa: [['#127a3e', '#1fae58', '#3cd87a', '#a8f8c4'], ['#c8ffdc', '#ffffff']],
  erro: [['#7a1230', '#b01c40', '#e03a58', '#ff9aa8'], ['#ffc8d0', '#ffffff']],
};
const PAW = ['...##...##...', '..####.####..', '..####.####..', '.#.##...##.#.', '###.......###', '###..###..###', '.#..#####..#.', '...#######...', '..#########..', '..#########..', '..#########..', '...###.###...'];
/** Tecla escura com a patinha: luz do alto à esquerda e a frente em baixo. */
export const keySrc = (kind: KeyKind) =>
  once(`tecla:${kind}`, () => {
    const [t, paw] = KEY_TONES[kind];
    const g = shape(KEY_W, KEY_H, (x, y) => x >= 0 && y >= 0 && x < KEY_W && y < KEY_H && Math.min(x, KEY_W - 1 - x) + Math.min(y, KEY_H - 1 - y) > 2, (x, y) => {
      if (y <= 2 || x <= 2) return t[3];
      if (y === KEY_H - 8) return INK;
      if (y > KEY_H - 8 || x >= KEY_W - 4) return t[0];
      return (0.45 - (y - 3) / (KEY_H - 11)) * 1.8 > dither(x, y) ? t[2] : t[1];
    });
    for (let y = 0; y < PAW.length * 2; y++) for (let x = 0; x < 26; x++) if (PAW[y >> 1][x >> 1] === '#') g[12 + y][9 + x] = y > 21 || (y > 17 && x > 17) ? paw[0] : paw[1];
    return g;
  });
/** Coluna de marfim, que se repete. */
export const laneSrc = () =>
  once('marfim', () => Array.from({ length: 64 }, (_, y) => Array.from({ length: LANE_W }, (_, x) => (x === LANE_W - 1 ? '#8c7f9c' : x === KEY_W ? '#cfc4cf' : x === 0 ? '#ffffff' : rnd(Math.floor(x / 5), y) > 0.94 ? '#e9dfdc' : '#f4ece4'))));

/** Letras `#` viram pixels de `s` × `s`, com contorno e luz em cima e à esquerda. */
function stamp(rows: string[], s: number, tone: string, light: string): Grid {
  const on = (x: number, y: number) => x > 0 && y > 0 && rows[Math.floor((y - 1) / s)]?.[Math.floor((x - 1) / s)] === '#';
  return Array.from({ length: rows.length * s + 2 }, (_, y) =>
    Array.from({ length: rows[0].length * s + 2 }, (_, x) => (on(x, y) ? (on(x, y - 1) && on(x - 1, y) ? tone : light) : on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1) ? INK : null)),
  );
}
const NOTES = [
  ['...####', '...#..#', '...#..#', '...#...', '...#...', '.###...', '####...', '####...', '.##....'],
  ['..########', '..########', '..#......#', '..#......#', '..#......#', '.##.....##', '###....###', '###....###', '.#......#.'],
];
/** Notas que sobem do pet: colcheia (0) e duas juntas (1). */
export const NOTE_W = [16, 22];
export const noteSrc = (kind: 0 | 1, tone: string, light: string) => once(`nota:${kind}:${tone}`, () => stamp(NOTES[kind], 2, tone, light));

const SPEAKER = ['.....#', '....##', '...###', '######', '######', '######', '...###', '....##', '.....#'];
const WAVES = ['...#.', '....#', '.#..#', '..#.#', '..#.#', '..#.#', '.#..#', '....#', '...#.'];
const CROSS = ['.....', '.....', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '.....', '.....'];
/** Alto-falante do botão de silenciar. */
export const SOUND_W = 12;
export const soundSrc = (on: boolean) =>
  once(`som:${on}`, () => SPEAKER.map((r, y) => [...`${r}.${(on ? WAVES : CROSS)[y]}`].map((c, x) => (c !== '#' ? null : x > 6 && !on ? '#ff8a8a' : '#f4f4f5'))));
