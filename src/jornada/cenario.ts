/**
 * Cenário da Jornada no padrão novo (N2.19): céu em faixas pontilhadas, montanhas, mata e campo com caminho,
 * desenhados por código para cada hora do dia. A paisagem emenda dos lados (repete na largura da tela) e o
 * caminho fica no meio dela. Tudo com a mesma luz: de cima, à esquerda.
 */
import { blank, once, type Grid } from './arte.ts';
import type { SkyPhase } from './catalog.ts';
import { dither, INK, rnd, shape } from './pincel.ts';

interface Tones {
  /** Céu, de cima para o horizonte. */
  sky: string[];
  /** Montanhas de longe e de perto: sombra, meio, luz, neve. */
  far: string[];
  near: string[];
  /** Mata: do escuro ao claro. */
  wood: string[];
  /** Campo: do escuro (perto) ao claro (longe), mais o brilho das pontas. */
  grass: string[];
  path: string[];
  flowers: string[];
}
const TONES: Record<SkyPhase, Tones> = {
  manha: {
    sky: ['#3a8fe0', '#58a8ec', '#7cc0f4', '#a4d8fa', '#ccecfc', '#ecf8f4'],
    far: ['#8fb0dc', '#a6c4e8', '#c0d8f2', '#f4fbff'],
    near: ['#5f84b8', '#7a9fcc', '#9cbfe0', '#eef8ff'],
    wood: ['#14503c', '#1f7048', '#329250', '#57b45a'],
    grass: ['#22803c', '#339c44', '#4cb850', '#74d05c', '#a8e878'],
    path: ['#a87c50', '#c89c68', '#e0bc88', '#f2d8a8'],
    flowers: ['#ffffff', '#ffe066', '#ff9ac0', '#c8a0ff'],
  },
  tarde: {
    sky: ['#4a3a8c', '#8a4a9c', '#d0607c', '#f58a5c', '#ffb45c', '#ffe08a'],
    far: ['#a85a86', '#c4708a', '#e08c88', '#ffe0b8'],
    near: ['#6e3f78', '#8c4f80', '#b06a88', '#ffd0a8'],
    wood: ['#2e2a44', '#45404c', '#6a5a44', '#a07c40'],
    grass: ['#4a5a2c', '#667634', '#86903c', '#b0a848', '#e8cc68'],
    path: ['#7c4c38', '#a46a48', '#c88c5c', '#eab47c'],
    flowers: ['#fff0c8', '#ffc04a', '#ff8a7a', '#e0a0e0'],
  },
  noite: {
    sky: ['#0a0c26', '#0e1234', '#141a44', '#1c2656', '#283668', '#3a4a7c'],
    far: ['#20294e', '#2a3560', '#384676', '#8a9cc8'],
    near: ['#141a38', '#1c2448', '#28335c', '#7084b4'],
    wood: ['#081420', '#0c1e2a', '#123038', '#1c4648'],
    grass: ['#0c2a2c', '#123a38', '#1a4c42', '#24604c', '#3a8460'],
    path: ['#3a3248', '#4e4458', '#665a68', '#85788a'],
    flowers: ['#a8b4e0', '#d8cc88', '#b080b8', '#7c88d0'],
  },
  chuva: {
    sky: ['#3c4660', '#4a5670', '#5c6a84', '#707e96', '#8894a8', '#a4aebc'],
    far: ['#6a7690', '#7a86a0', '#8c98b0', '#c4ccd8'],
    near: ['#4c5874', '#5c6884', '#707c96', '#b4bccc'],
    wood: ['#143832', '#1c4c3c', '#2a6446', '#407c50'],
    grass: ['#1c5638', '#286a40', '#3a804a', '#549654', '#80b468'],
    path: ['#6a5448', '#84695a', '#a08470', '#bca08a'],
    flowers: ['#d8dce8', '#d8c878', '#cc90a8', '#a898cc'],
  },
};
export const skyTop = (phase: SkyPhase) => TONES[phase].sky[0];

/** Céu: `rows` linhas de altura, para repetir na largura. */
export const skySrc = (phase: SkyPhase, rows: number) =>
  once(`ceu:${phase}:${rows}`, () => {
    const c = TONES[phase].sky;
    return Array.from({ length: rows }, (_, y) => {
      const p = (y / (rows - 1)) * (c.length - 1);
      const i = Math.min(c.length - 2, Math.floor(p));
      // Faixas largas, com o pontilhado só na passagem.
      const k = Math.max(0, Math.min(1, (p - i - 0.3) / 0.7));
      return Array.from({ length: 4 }, (_, x) => (k > dither(x, y) ? c[i + 1] : c[i]));
    });
  });

/** Largura da paisagem, em pixels do desenho. */
export const LAND_W = 320;
/** Quanto a paisagem sobe acima da linha do chão. */
export const LAND_TOP = 46;

interface Peak {
  x: number;
  h: number;
  s: number;
}
function mountains(g: Grid, base: number, peaks: Peak[], c: string[], snow: number, seed: number) {
  for (let x = 0; x < LAND_W; x++) {
    let best = { h: 0, d: 0, i: 0 };
    peaks.forEach((p, i) => {
      let d = x - p.x;
      if (d > LAND_W / 2) d -= LAND_W;
      if (d < -LAND_W / 2) d += LAND_W;
      const h = p.h - Math.abs(d) * p.s + (rnd(Math.floor(x / 3), seed + i) - 0.5) * 2.4;
      if (h > best.h) best = { h, d, i };
    });
    const top = Math.round(base - best.h);
    for (let y = Math.max(0, top); y < base; y++) {
      const down = y - top;
      const p = peaks[best.i];
      // A crista desce em zigue-zague: à esquerda dela é luz, à direita é sombra.
      const crest = Math.round(Math.sin((y + best.i * 7) * 0.7) * 1.6 + (y - (base - p.h)) * 0.12);
      const side = best.d <= crest;
      const cap = p.h - (base - y) < snow + (Math.abs(best.d) % 5) - 2 && best.h > snow;
      let t = side ? 2 : 0;
      if (down > 1 && rnd(x >> 1, y + seed) > 0.86) t = 1;
      if (!side && best.d < crest + 4) t = 1;
      g[y][x] = cap ? (side ? c[3] : c[2]) : down === 0 && side ? c[2] : c[t];
      // Bruma perto do horizonte.
      if (base - y < 7 && dither(x, y) > (base - y) / 8) g[y][x] = c[2];
    }
  }
}

/** Mata redonda no horizonte: copas lado a lado, claras em cima e à esquerda. */
function woods(g: Grid, base: number, c: string[], h: number, seed: number, step: number) {
  for (let n = 0; n * step < LAND_W; n++) {
    const cx = n * step + Math.floor(rnd(n, seed) * 3);
    const r = 4 + Math.floor(rnd(n, seed + 1) * 4);
    const cy = base - h - Math.round(rnd(n, seed + 2) * 4 + Math.sin(n * 0.9 + seed) * 2);
    for (let y = cy - r; y < base; y++)
      for (let dx = -r; dx <= r; dx++) {
        const dy = Math.min(0, y - cy);
        if (dx * dx + dy * dy > r * r + 1 || !g[y]) continue;
        const l = -dx * 0.55 - (y - cy) * 0.85;
        const t = l > r * 0.62 ? 3 : l > r * 0.05 ? 2 : l > -r * 0.7 ? 1 : 0;
        const x = (cx + dx + LAND_W) % LAND_W;
        g[y][x] = c[t === 2 && rnd(x, y + seed) > 0.8 ? 1 : t];
      }
  }
}

/** Paisagem inteira, com `ground` linhas de campo. `track`: caminho deitado (corrida), em vez do que vem de frente. */
function land(phase: SkyPhase, ground: number, track = false): Grid {
  const t = TONES[phase];
  const H = LAND_TOP + ground;
  const g = blank(LAND_W, H);
  const base = LAND_TOP;
  mountains(g, base, [{ x: 34, h: 38, s: 0.95 }, { x: 78, h: 28, s: 0.9 }, { x: 128, h: 34, s: 1 }, { x: 196, h: 40, s: 1.05 }, { x: 236, h: 27, s: 0.9 }, { x: 288, h: 33, s: 0.95 }], t.far, 11, 3);
  mountains(g, base, [{ x: 8, h: 21, s: 0.75 }, { x: 58, h: 24, s: 0.8 }, { x: 108, h: 18, s: 0.7 }, { x: 160, h: 20, s: 0.65 }, { x: 222, h: 25, s: 0.8 }, { x: 268, h: 18, s: 0.7 }], t.near, 5, 9);
  woods(g, base + 1, t.wood, 7, 5, 9);
  woods(g, base + 2, t.wood.map((_, i) => t.wood[Math.max(0, i - 1)]), 3, 11, 8);
  // Campo: claro lá longe, escuro perto da gente.
  const c = t.grass;
  const mid = LAND_W / 2;
  for (let y = base; y < H; y++) {
    const d = (y - base) / ground;
    const half = 5 + (y - base) * (17 / ground) + Math.sin(y * 0.9) * 0.8;
    for (let x = 0; x < LAND_W; x++) {
      const wave = Math.sin(x * (Math.PI / 40) + 1) * 0.06 + Math.sin(x * (Math.PI / 16)) * 0.03;
      const p = Math.max(0, Math.min(2.99, (1 - d + wave) * 3.2 - 0.1));
      const i = Math.floor(p);
      const k = (p - i - 0.45) / 0.55;
      g[y][x] = k > dither(x, y) ? c[i + 1] : rnd(x >> 1, y + 50) > 0.965 ? c[Math.max(0, i - 1)] : c[i];
      const dx = x - mid + Math.sin(y * 0.35) * 1.5;
      const off = Math.abs(dx);
      const edge = half + (rnd(x > mid ? 1 : 2, y >> 1) - 0.5) * 2.4;
      const lane = y - base - 4;
      if (track) {
        const speck = rnd(x >> 1, y);
        if (lane >= 0 && lane < 13) g[y][x] = lane === 0 || lane === 12 ? t.path[rnd(x >> 2, lane) > 0.3 ? 0 : 1] : speck > 0.92 ? t.path[1] : speck < 0.08 || lane === 1 ? t.path[3] : t.path[2];
      } else if (off < edge) {
        const speck = rnd(x >> 1, y);
        g[y][x] = off > edge - 1.2 ? t.path[0] : off > edge - 2.6 && dx > 0 ? t.path[1] : speck > 0.93 ? t.path[1] : speck < 0.1 ? t.path[3] : t.path[2];
      }
    }
  }
  for (let x = 0; x < LAND_W; x++) if (track || Math.abs(x - mid) > 6) {
    if (rnd(x, 21) > 0.45) g[base - 1][x] = c[3];
    if (rnd(x, 22) > 0.8) g[base - 2][x] = c[4];
  }
  // Moitas, pedrinhas e flores.
  for (let n = 0; n < ground * 5; n++) {
    const y = base + 3 + Math.floor(rnd(n, 31) * (ground - 5));
    const x = 3 + Math.floor(rnd(n, 32) * (LAND_W - 8));
    const half = 8 + (y - base) * (17 / ground);
    if (track ? y < base + 19 : Math.abs(x + 1 - mid) < half) continue;
    const kind = rnd(n, 33);
    if (kind < 0.62) {
      g[y][x] = c[4];
      g[y - 1][x + 1] = c[4];
      g[y][x + 2] = c[3];
      g[y + 1][x + 1] = c[0];
    } else if (kind < 0.9) {
      const f = t.flowers[Math.floor(rnd(n, 34) * t.flowers.length)];
      g[y][x] = f;
      g[y][x + 2] = f;
      g[y - 1][x + 1] = f;
      g[y + 1][x + 1] = c[0];
      g[y][x + 1] = '#f5b027';
    } else {
      g[y][x] = t.near[2];
      g[y][x + 1] = t.near[1];
      g[y + 1][x] = t.near[1];
      g[y + 1][x + 1] = t.near[0];
    }
  }
  return g;
}
export const landSrc = (phase: SkyPhase, ground: number) => once(`terra:${phase}:${ground}`, () => land(phase, ground));
/** Só o que está longe (montanhas e mata) e só o campo com a pista: as duas camadas da corrida andam em velocidades diferentes. */
export const hillsSrc = (phase: SkyPhase) => once(`longe:${phase}`, () => land(phase, 8).slice(0, LAND_TOP));
export const trackSrc = (phase: SkyPhase, rows: number) => once(`pista:${phase}:${rows}`, () => land(phase, rows, true).slice(LAND_TOP - 2));

/** Sombra oval no chão (transparente), com `w` pixels de largura. */
export const shadowSrc = (w: number) =>
  once(`sombra:${w}`, () => {
    const h = Math.max(3, Math.round(w / 7)) | 1;
    return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (((x + 0.5 - w / 2) / (w / 2)) ** 2 + ((y + 0.5 - h / 2) / (h / 2)) ** 2 <= 1 ? '#14102050' : null)));
  });

/** Pote da caixinha no gramado: as moedas sobem conforme a meta (0 a 1). */
export const POT_W = 17;
export const potSrc = (pct: number) => {
  const level = Math.round(Math.max(0, Math.min(1, pct)) * 11);
  return once(`pote-cena:${level}`, () => {
    const lid = (x: number, y: number) => y >= 0 && y < 5 && x > 2 && x < 14;
    const body = (x: number, y: number) => y > 3 && y < 21 && (y < 7 ? x > 3 && x < 13 : x >= (y === 7 || y === 20 ? 2 : y === 8 || y === 19 ? 1 : 0) && x <= (y === 7 || y === 20 ? 14 : y === 8 || y === 19 ? 15 : 16));
    return shape(POT_W, 21, (x, y) => lid(x, y) || body(x, y), (x, y) => {
      if (y < 4) return y === 1 ? '#a86e3c' : x > 10 ? '#5c3218' : '#8a5428';
      if (y === 4) return INK;
      if (x === 3 && y > 8 && y < 15) return '#f4fbff';
      const top = 20 - level;
      if (level && y >= top) return y === top ? '#ffea79' : x > 12 ? '#9f4b05' : (x + (y % 2) * 2) % 4 === 0 ? '#ffea79' : (x + y) % 5 === 0 ? '#d08a1c' : '#f5b027';
      return y < 7 ? (x < 8 ? '#c6e8fb' : '#8cbbe0') : x + y > 24 ? '#4a6aa0' : x > 12 ? '#5b82b4' : '#7ba6d0';
    });
  });
};

/** Arco-íris depois da chuva (meio transparente). */
export const RAINBOW_W = 132;
export const rainbowSrc = () =>
  once('arco-iris', () => {
    const c = ['#f04050', '#ff8a3a', '#ffd84a', '#5cc860', '#4a98f0', '#8a68e8'];
    const r = RAINBOW_W / 2;
    return Array.from({ length: r }, (_, y) =>
      Array.from({ length: RAINBOW_W }, (_, x) => {
        const d = r - Math.hypot(x + 0.5 - r, r - y - 0.5);
        const i = Math.floor(d / 2);
        return d >= 0 && i < c.length ? `${c[i]}8c` : null;
      }),
    );
  });

// ---------- Quarto, banheiro e quintal do bichinho virtual ----------

/** Pedras empilhadas. Cores: rejunte, sombra, meio, base, luz. */
function stones(w: number, h: number, bw: number, bh: number, c: string[], seed: number): Grid {
  return Array.from({ length: h }, (_, y) => {
    const row = Math.floor(y / bh);
    const by = y % bh;
    const cols = w / bw;
    return Array.from({ length: w }, (_, x) => {
      const sx = (x + (row % 2 ? bw >> 1 : 0)) % w;
      const col = Math.floor(sx / bw) % cols;
      const bx = sx % bw;
      const v = rnd(col + seed, row * 3 + seed);
      if (bx === 0 || by === 0) return c[0];
      // Cantos comidos: a pedra não é um retângulo perfeito.
      if ((bx === 1 || bx === bw - 1) && (by === 1 || by === bh - 1)) return c[0];
      if (by === bh - 1 || bx === bw - 1) return c[1];
      if (by === 1 || bx === 1) return c[4];
      const speck = rnd(x + seed, y * 7 + seed);
      if (speck > 0.95) return c[1];
      if (speck < 0.04) return c[4];
      return v > 0.62 ? c[2] : c[3];
    });
  });
}
/** Tábuas deitadas. Cores: fresta, sombra, base, luz. */
function planks(w: number, h: number, bh: number, c: string[], seed: number): Grid {
  return Array.from({ length: h }, (_, y) => {
    const row = Math.floor(y / bh);
    const by = y % bh;
    const joint = Math.floor(rnd(row, seed) * w);
    return Array.from({ length: w }, (_, x) => {
      if (by === bh - 1) return c[0];
      const j = (x - joint + w) % (w / 2);
      if (j === 0) return c[0];
      if (by === 0) return c[3];
      if ((j === 2 || j === w / 2 - 2) && by === (bh >> 1)) return c[0];
      const grain = rnd(Math.floor((x + row * 13) / 7), y + seed);
      return grain > 0.82 ? c[1] : grain < 0.1 ? c[3] : c[2];
    });
  });
}

const STONE = ['#3a3642', '#5a5664', '#7a7684', '#8e8a98', '#b0acba'];
const WALLS: Record<string, () => Grid> = {
  // Lona da barraca: gomos com luz à esquerda.
  cabana: () => {
    const c = ['#8a5a24', '#b07a34', '#cc9648', '#e0b468', '#f0d090'];
    const tone = [1, 2, 3, 4, 4, 3, 3, 3, 2, 2, 2, 2, 1, 1, 0, 0];
    return Array.from({ length: 48 }, (_, y) => Array.from({ length: 64 }, (_, x) => (rnd(x, y) > 0.97 ? c[Math.max(0, tone[x % 16] - 1)] : c[tone[x % 16]])));
  },
  // Papel de parede com raminhos.
  casinha: () => {
    const g = Array.from({ length: 48 }, () => Array<string | null>(64).fill('#f6e6c4'));
    for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) if (x % 16 === 0) g[y][x] = '#ead4a4';
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 4; k++) {
        const x = k * 16 + 8;
        const y = r * 12 + (k % 2 ? 8 : 2);
        const put = (dx: number, dy: number, c: string) => (g[(y + dy) % 48][x + dx] = c);
        put(0, 0, '#e8788a'); put(-1, 1, '#e8788a'); put(1, 1, '#c8586e'); put(0, 1, '#ffd84a'); put(0, 2, '#c8586e');
        put(0, 3, '#6aa04a'); put(1, 4, '#6aa04a'); put(-1, 4, '#4c7d32');
      }
    return g;
  },
  pedra: () => stones(64, 48, 16, 12, STONE, 5),
  torre: () => stones(64, 48, 16, 12, ['#22284a', '#38426c', '#4e5a8a', '#5e6c9e', '#8492c2'], 9),
  castelinho: () => stones(64, 48, 16, 12, ['#3e2d30', '#5a4749', '#806862', '#997f71', '#c3a995'], 13),
  castelo: () => stones(64, 48, 32, 12, ['#5a4a3c', '#8a7660', '#b8a488', '#cbb99a', '#ece0c6'], 17),
  // Azulejos do banheiro, com uma faixa azul.
  banheiro: () =>
    Array.from({ length: 48 }, (_, y) =>
      Array.from({ length: 64 }, (_, x) => {
        const bx = x % 16;
        const by = y % 12;
        const band = Math.floor(y / 12) === 3;
        if (bx === 0 || by === 0) return '#9cb4cc';
        if (bx === 15 || by === 11) return band ? '#2f7fb0' : '#c4d6e6';
        if (bx === 1 || by === 1) return band ? '#aef4fb' : '#ffffff';
        if (band && Math.abs(bx - 8) + Math.abs(by - 6) < 4) return '#ffffff';
        return band ? '#67b8e0' : bx + by > 20 ? '#dce8f2' : '#eaf2fa';
      }),
    ),
};
/** Rodapé e sombra da parede no chão, mais o piso de cada casa. */
const FLOORS: Record<string, { base: string[]; make: (w: number, h: number) => Grid }> = {
  cabana: {
    base: ['#3a5b1c', '#6aa040', '#4a7a2c'],
    make: (w, h) => {
      const c = ['#3a6a24', '#4c8430', '#5e9c3a', '#86bc50'];
      return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { const v = rnd(x, y); const t = Math.sin(x * 0.12 + y * 0.5) * 0.18; return v > 0.94 ? c[3] : v < 0.1 ? c[0] : dither(x, y) > 0.55 + t ? c[2] : c[1]; }));
    },
  },
  casinha: { base: ['#4a2a14', '#c98a4c', '#8a5a2b'], make: (w, h) => planks(w, h, 9, ['#4e2a14', '#8a5428', '#a86a36', '#c98a50'], 3) },
  pedra: { base: ['#2a2632', '#8e8a98', '#5a5664'], make: (w, h) => stones(w, h, 32, 10, ['#2a2632', '#444050', '#5a5666', '#666272', '#86829a'], 23) },
  torre: { base: ['#1a1430', '#8a68c8', '#4a2f86'], make: (w, h) => planks(w, h, 9, ['#22103f', '#3f2470', '#52308c', '#7048b0'], 7) },
  castelinho: { base: ['#2a1410', '#c89058', '#7a4a28'], make: (w, h) => planks(w, h, 9, ['#3a1410', '#6e2a1c', '#8a3a24', '#b05a38'], 11) },
  castelo: {
    base: ['#4a3c30', '#ece0c6', '#a89478'],
    make: (w, h) => {
      const g = stones(w, h, 32, 10, ['#4c4452', '#6c6474', '#8a8292', '#9890a0', '#b8b0c0'], 29);
      const mid = w / 2;
      for (let y = 0; y < h; y++) for (let x = mid - 26; x < mid + 26; x++) { const d = Math.min(x - mid + 26, mid + 25 - x); g[y][x] = d === 0 ? '#5c1018' : d < 3 ? '#f0c040' : d === 3 ? '#8a5a10' : rnd(x, y) > 0.93 ? '#a01c28' : d < 6 ? '#a01c28' : '#c02838'; }
      return g;
    },
  },
  banheiro: {
    base: ['#4a7898', '#ffffff', '#9cb4cc'],
    make: (w, h) =>
      Array.from({ length: h }, (_, y) =>
        Array.from({ length: w }, (_, x) => {
          const bx = x % 16;
          const by = y % 10;
          const blue = (Math.floor(x / 16) + Math.floor(y / 10)) % 2 === 0;
          if (bx === 0 || by === 0) return '#6a90b0';
          if (bx === 1 || by === 1) return blue ? '#a4d4f0' : '#ffffff';
          if (bx === 15 || by === 9) return blue ? '#4a8ab8' : '#b8cce0';
          return blue ? '#6cb0dc' : '#dce8f4';
        }),
      ),
  },
};
/** Linhas de chão do quarto e do banheiro. */
export const ROOM_FLOOR = 46;
/** Linhas de chão da sala (N2.23): mais fundo, para caber quem está na frente. */
export const SALA_FLOOR = 82;
export const ROOM_W = 160;
export const wallSrc = (room: string) => once(`parede:${room}`, () => (WALLS[room] ?? WALLS.casinha)());
export const floorSrc = (room: string, rows = ROOM_FLOOR) =>
  once(`chao:${room}:${rows}`, () => {
    const { base, make } = FLOORS[room] ?? FLOORS.casinha;
    const g = make(ROOM_W, rows);
    for (let x = 0; x < ROOM_W; x++) {
      g[0][x] = base[0];
      g[1][x] = base[1];
      for (let y = 2; y < 5; y++) g[y][x] = base[2];
      g[5][x] = base[0];
      // Sombra do rodapé no piso.
      if (dither(x, 6) > 0.3) g[6][x] = base[0];
      if (dither(x, 7) > 0.7) g[7][x] = base[0];
    }
    return g;
  });
