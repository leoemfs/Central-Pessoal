/**
 * Contas do Trio de cristais (N2.25 parte 2, 27/12), sem nada de tela. Tabuleiro 6 × 7, numerado da esquerda
 * para a direita e de cima para baixo. `rand` é o sorteio (0 a 1), trocado nos testes.
 */
import type { Rand } from './arcade.ts';

export const COLS = 6;
export const ROWS = 7;
/** Tipos de pedra: rubi, safira, esmeralda, topázio e ametista. */
export const GEMS = 5;
export const TRIO_MOVES = 20;

/** Pedra: `key` é quem ela é (para cair na tela sem trocar de lugar na página), `gem` é o tipo. */
export interface Gem {
  key: number;
  gem: number;
}
/** Uma leva de pedras que se juntaram (`gone`, casas). `cells` = o tabuleiro depois da queda, já com as novas. */
export interface TrioStep {
  gone: number[];
  points: number;
  chain: number;
  cells: Gem[];
}

let seq = 0;
const fresh = (rand: Rand): Gem => ({ key: ++seq, gem: Math.min(GEMS - 1, Math.floor(rand() * GEMS)) });

/** Pedras em linha: 3 valem 30, 4 valem 80, 5 ou mais valem 150. */
export const linePoints = (n: number) => (n < 3 ? 0 : n === 3 ? 30 : n === 4 ? 80 : 150);

/** Linhas de 3 ou mais iguais, deitadas ou em pé. */
export function lines(cells: Gem[]): number[][] {
  const out: number[][] = [];
  const scan = (at: (i: number) => number, n: number) => {
    for (let i = 0; i < n; ) {
      let j = i + 1;
      while (j < n && cells[at(j)].gem === cells[at(i)].gem) j++;
      if (j - i >= 3) out.push(Array.from({ length: j - i }, (_, k) => at(i + k)));
      i = j;
    }
  };
  for (let r = 0; r < ROWS; r++) scan((i) => r * COLS + i, COLS);
  for (let c = 0; c < COLS; c++) scan((i) => i * COLS + c, ROWS);
  return out;
}

export const near = (a: number, b: number) => (Math.abs(a - b) === COLS ? true : Math.abs(a - b) === 1 && Math.floor(a / COLS) === Math.floor(b / COLS));

export const swapped = (cells: Gem[], a: number, b: number) => cells.map((g, i) => (i === a ? cells[b] : i === b ? cells[a] : g));

/** Trocas que juntam alguma coisa. */
export function trioMoves(cells: Gem[]): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < cells.length; i++)
    for (const j of [i + 1, i + COLS]) if (j < cells.length && near(i, j) && lines(swapped(cells, i, j)).length) out.push([i, j]);
  return out;
}

/** Sem nenhuma troca possível: as mesmas pedras em outra ordem. */
export function trioShuffle(cells: Gem[], rand: Rand = Math.random): Gem[] {
  for (let n = 0; n < 200; n++) {
    const next = [...cells];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.min(i, Math.floor(rand() * (i + 1)));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (!lines(next).length && trioMoves(next).length) return next;
  }
  return newGems(rand);
}

/** Tabuleiro novo: sem nada já junto e com pelo menos uma troca possível. */
export function newGems(rand: Rand = Math.random): Gem[] {
  for (;;) {
    const cells = Array.from({ length: COLS * ROWS }, () => fresh(rand));
    if (!lines(cells).length && trioMoves(cells).length) return cells;
  }
}

/** Troca duas vizinhas. `null` = não juntou nada (as pedras voltam e a jogada não conta). Cada leva seguida multiplica os pontos: ×2, ×3… */
export function trioSwap(cells: Gem[], a: number, b: number, rand: Rand = Math.random): TrioStep[] | null {
  if (!near(a, b)) return null;
  let now = swapped(cells, a, b);
  const steps: TrioStep[] = [];
  for (let found = lines(now); found.length; found = lines(now)) {
    const chain = steps.length + 1;
    const gone = [...new Set(found.flat())];
    const next = [...now];
    for (let c = 0; c < COLS; c++) {
      const left: Gem[] = [];
      for (let r = ROWS - 1; r >= 0; r--) if (!gone.includes(r * COLS + c)) left.push(now[r * COLS + c]);
      for (let r = ROWS - 1; r >= 0; r--) next[r * COLS + c] = left[ROWS - 1 - r] ?? fresh(rand);
    }
    steps.push({ gone, points: chain * found.reduce((s, l) => s + linePoints(l.length), 0), chain, cells: next });
    now = next;
  }
  return steps.length ? steps : null;
}
