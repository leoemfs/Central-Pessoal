/**
 * Brincar com o bichinho usando o dedo (N2.24 parte 1): as contas do carinho, do petisco, do banho e da bolinha,
 * sem tela. Os gestos e os movimentos ficam em `modules/bichinhoPalco.ts`.
 * Medidas do pet em pixels do desenho; medidas da cena em pixels da tela, com a altura contada do chão para cima.
 */
import { faceOf, petGrid } from './imagens.ts';

export type PetZone = 'cabeca' | 'barriga' | 'costas';

/** Lado do rosto: meio dos olhos e linha do queixo. */
const eyesX = (id: string) => {
  const e = faceOf(id).eyes;
  return e.reduce((a, [x, , w]) => a + x + w / 2, 0) / e.length;
};
const chinY = (id: string) => Math.max(...faceOf(id).eyes.map(([, y, , h]) => y + h)) + 5;
export { eyesX as faceX };

/** Pets desenhados de frente: as costas são os dois lados do corpo. */
const FRONT = new Set(['coelho', 'coruja', 'sapinho', 'golem']);

/** Que parte do pet o dedo tocou, no desenho (`x`, `y`) dele. */
export function petZone(id: string, x: number, y: number): PetZone {
  const g = petGrid(id);
  const h = g.length;
  const w = g[0].length;
  const f = eyesX(id);
  const low = y > chinY(id);
  if (FRONT.has(id)) return !low ? 'cabeca' : Math.abs(x - f) > w * 0.28 ? 'costas' : 'barriga';
  const behind = faceOf(id).left ? x > f + 13 : x < f - 12;
  // Cavalo, unicórnio e grifo têm o corpo comprido: embaixo do lombo já é barriga.
  if (behind && y > h * 0.2) return w >= 60 && !faceOf(id).left && y > h * 0.6 ? 'barriga' : 'costas';
  return low ? 'barriga' : 'cabeca';
}

/** Tem pelo nesse ponto? A espuma só gruda no pet, nunca no ar. */
export const onFur = (id: string, x: number, y: number): boolean => !!petGrid(id)[Math.round(y)]?.[Math.round(x)];

/** A falinha de cada pet no balão. */
const SOUNDS: Record<string, string> = {
  gato: 'prrr…', cao: 'au, au!', coelho: 'nhic!', coruja: 'uhu!', beijaflor: 'piu!', esquilo: 'tchic!', tartaruga: 'hmmm…', raposa: 'iap!',
  lobo: 'auuu!', sapinho: 'croac!', golem: 'brum…', cavalo: 'iihí!', fenix: 'fiuu!', dragao: 'grrru!', grifo: 'criii!', unicornio: 'iihí!',
};
export const petSound = (id: string) => SOUNDS[id] ?? SOUNDS.gato;

// ---------- Banho ----------

/** 0 = fora do banho; depois ensaboar, enxaguar e secar. */
export type BathStep = 0 | 1 | 2 | 3;
export const BATH_STEPS = ['Ensaboar', 'Enxaguar', 'Secar'] as const;

// ---------- Bolinha (ou o brinquedo do quarto) ----------

export interface Ball {
  x: number;
  /** Altura da parte de baixo da bolinha. */
  y: number;
  vx: number;
  vy: number;
  rot: number;
  /** Segundos desde que saiu da mão. */
  t: number;
}

const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const GRAVITY = 1900;

/** Velocidade do lançamento, com limite, a partir do caminho do dedo: [momento em ms, x, y da tela (para baixo)]. */
export function throwSpeed(track: [number, number, number][], now: number): { vx: number; vy: number } {
  const last = track.filter(([t]) => now - t < 120);
  if (last.length < 2) return { vx: 0, vy: 0 };
  const [t0, x0, y0] = last[0];
  const [t1, x1, y1] = last[last.length - 1];
  const s = Math.max((t1 - t0) / 1000, 0.016);
  return { vx: lim(((x1 - x0) / s) * 0.8, -1100, 1100), vy: lim((-(y1 - y0) / s) * 0.8, -300, 1150) };
}

/** Um passo da bolinha solta: cai, quica no chão e nas paredes e vai parando. */
export function stepBall(b: Ball, dt: number, { r, floor, width }: { r: number; floor: number; width: number }): Ball {
  let { x, y, vx, vy } = b;
  vy -= GRAVITY * dt;
  x += vx * dt;
  y += vy * dt;
  const rot = b.rot + vx * dt * 1.4;
  if (y < floor) {
    y = floor;
    vy = Math.abs(vy) > 120 ? -vy * 0.55 : 0;
    vx *= 0.72;
  }
  if (x < r) {
    x = r;
    vx = Math.abs(vx) * 0.6;
  }
  if (x > width - r) {
    x = width - r;
    vx = -Math.abs(vx) * 0.6;
  }
  if (vy === 0) vx *= 0.94;
  return { x, y, vx, vy, rot, t: b.t + dt };
}
