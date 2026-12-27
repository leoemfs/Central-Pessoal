/**
 * Contas do Siga o brilho (N2.25 parte 2, 27/12), sem nada de tela: 4 cristais acendem em ordem e a pessoa repete.
 * O tempo é em segundos, igual em qualquer aparelho. `rand` é o sorteio (0 a 1), trocado nos testes.
 */
import type { Rand } from './arcade.ts';

export const CRYSTALS = 4;
/** Tamanho da primeira sequência. */
export const GLOW_START = 2;
/** Erros que não acabam a partida: a sequência passa de novo. */
export const GLOW_CHANCES = 1;

export interface Glow {
  seq: number[];
  /** Quantos da sequência já foram repetidos nesta vez. */
  at: number;
  misses: number;
  /** Maior sequência repetida, e a maior antes do primeiro erro. */
  score: number;
  clean: number;
}

/** Mais um cristal no fim (o mesmo nunca acende 3 vezes seguidas). */
export function glowNext(s: Glow, rand: Rand = Math.random) {
  const n = s.seq.length;
  const stop = n > 1 && s.seq[n - 1] === s.seq[n - 2] ? s.seq[n - 1] : -1;
  const free = Array.from({ length: CRYSTALS }, (_, i) => i).filter((i) => i !== stop);
  s.seq.push(free[Math.min(free.length - 1, Math.floor(rand() * free.length))]);
  s.at = 0;
}

export function newGlow(rand: Rand = Math.random): Glow {
  const s: Glow = { seq: [], at: 0, misses: 0, score: 0, clean: 0 };
  for (let i = 0; i < GLOW_START; i++) glowNext(s, rand);
  return s;
}

/** Ritmo: quanto maior a sequência, mais rápido (até a de 12). */
export function glowPace(n: number) {
  const k = Math.max(0, Math.min(1, (n - GLOW_START) / 10));
  return { on: 0.6 - 0.32 * k, gap: 0.24 - 0.12 * k };
}

/** Pausa antes do primeiro cristal acender. */
export const GLOW_LEAD = 0.9;
/** Na hora `t` da apresentação: a posição que está acesa, -1 se nenhuma, `null` quando acabou. */
export function glowShow(n: number, t: number): number | null {
  const { on, gap } = glowPace(n);
  const x = t - GLOW_LEAD;
  if (x < 0) return -1;
  const i = Math.floor(x / (on + gap));
  if (i >= n) return null;
  return x - i * (on + gap) < on ? i : -1;
}

/** Toque num cristal. `errou` = ainda tem chance e recomeça a mesma sequência; `fim` = acabou a partida. */
export function glowTap(s: Glow, i: number): 'certo' | 'completou' | 'errou' | 'fim' {
  if (s.seq[s.at] !== i) {
    s.at = 0;
    return ++s.misses > GLOW_CHANCES ? 'fim' : 'errou';
  }
  if (++s.at < s.seq.length) return 'certo';
  s.score = s.seq.length;
  if (!s.misses) s.clean = s.score;
  return 'completou';
}
