/**
 * Contas do 2048 (N2.27, 27/12), sem nada de tela: tabuleiro 4×4 em `cells`, linha por linha, 0 = vazio.
 * Deslizar move tudo; duas iguais viram a próxima. `rand` é o sorteio (0 a 1), trocado nos testes.
 */
export type Rand = () => number;
export type Dir = 'cima' | 'baixo' | 'esquerda' | 'direita';
export const SIDE = 4;
export const GOAL = 2048;
/** Desfazer por partida. */
export const UNDOS = 3;
/** Fichas: 1 a cada tantos pontos, até o máximo por partida. */
export const POINTS_PER_FICHA = 1000;
export const MAX_FICHAS = 5;

/** Como estava o tabuleiro antes de uma jogada. */
interface Past {
  cells: number[];
  score: number;
}
export interface Board {
  cells: number[];
  score: number;
  /** Desfazer que ainda restam, e as últimas jogadas (a mais nova no fim). */
  undos: number;
  back: Past[];
  /** Já chegou na coroa: o aviso aparece uma vez só. */
  won: boolean;
}
/** Partida guardada: o tabuleiro, os milhares de pontos já contados e as fichas já dadas. */
export interface Saved2048 extends Board {
  mile: number;
  paid: number;
}

/** As 4 fileiras de cada direção, começando pela borda para onde as peças vão. */
const LINES = Object.fromEntries(
  (['cima', 'baixo', 'esquerda', 'direita'] as const).map((dir) => [
    dir,
    Array.from({ length: SIDE }, (_, a) =>
      Array.from({ length: SIDE }, (_, b) => {
        const k = dir === 'baixo' || dir === 'direita' ? SIDE - 1 - b : b;
        return dir === 'cima' || dir === 'baixo' ? k * SIDE + a : a * SIDE + k;
      }),
    ),
  ]),
) as Record<Dir, number[][]>;

export interface Slide {
  cells: number[];
  gained: number;
  /** De onde e para onde foi cada peça (as paradas também). */
  steps: [number, number][];
  /** Casas em que duas peças viraram uma. */
  joined: number[];
}

/** Desliza sem sortear peça nova. `null` = nada sai do lugar (não é jogada). */
export function slide(cells: number[], dir: Dir): Slide | null {
  const out = Array<number>(SIDE * SIDE).fill(0);
  const steps: [number, number][] = [];
  const joined: number[] = [];
  let gained = 0;
  for (const line of LINES[dir]) {
    let n = 0;
    // Só junta com uma peça que ainda não nasceu de outra junção nesta jogada.
    let open = false;
    for (const from of line) {
      const v = cells[from];
      if (!v) continue;
      if (open && out[line[n - 1]] === v) {
        const to = line[n - 1];
        out[to] = v * 2;
        gained += v * 2;
        joined.push(to);
        steps.push([from, to]);
        open = false;
      } else {
        out[line[n]] = v;
        steps.push([from, line[n]]);
        n++;
        open = true;
      }
    }
  }
  return steps.some(([a, b]) => a !== b) ? { cells: out, gained, steps, joined } : null;
}

/** Peça nova numa casa vazia: 2 em 9 de cada 10 vezes, senão 4. Devolve a casa. */
function spawn(cells: number[], rand: Rand): number {
  const free = cells.flatMap((v, i) => (v ? [] : [i]));
  const at = free[Math.min(free.length - 1, Math.floor(rand() * free.length))];
  cells[at] = rand() < 0.9 ? 2 : 4;
  return at;
}

export function newBoard(rand: Rand = Math.random): Board {
  const cells = Array<number>(SIDE * SIDE).fill(0);
  spawn(cells, rand);
  spawn(cells, rand);
  return { cells, score: 0, undos: UNDOS, back: [], won: false };
}

/** Uma jogada: desliza, soma os pontos e põe a peça nova (`born`). `crown` = chegou na coroa agora. */
export function move(b: Board, dir: Dir, rand: Rand = Math.random): (Slide & { board: Board; born: number; crown: boolean }) | null {
  const s = slide(b.cells, dir);
  if (!s) return null;
  const cells = [...s.cells];
  const born = spawn(cells, rand);
  const crown = !b.won && topTile(cells) >= GOAL;
  const back = b.undos ? [...b.back, { cells: b.cells, score: b.score }].slice(-b.undos) : [];
  return { ...s, born, crown, board: { cells, score: b.score + s.gained, undos: b.undos, back, won: b.won || crown } };
}

export const canUndo = (b: Board) => b.undos > 0 && b.back.length > 0;

/** Volta uma jogada (peças e pontos) e gasta um desfazer. */
export function undo(b: Board): Board {
  const past = b.back.at(-1);
  if (!b.undos || !past) return b;
  return { ...b, ...past, undos: b.undos - 1, back: b.back.slice(0, -1) };
}

/** Não há mais jogada: tabuleiro cheio e nenhuma peça igual ao lado. */
export const stuck = (cells: number[]) => !(Object.keys(LINES) as Dir[]).some((d) => slide(cells, d));

export const topTile = (cells: number[]) => Math.max(...cells);

/** Peça que existe: 0 (vazia) ou potência de 2, até a maior que cabe no tabuleiro. */
const okTile = (v: unknown) => v === 0 || (typeof v === 'number' && v >= 2 && v <= 131072 && Number.isInteger(Math.log2(v)));
const okCells = (x: unknown): x is number[] => Array.isArray(x) && x.length === SIDE * SIDE && x.every(okTile) && x.some(Boolean);
const count = (x: unknown, max = Number.MAX_SAFE_INTEGER) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0);

/** Partida guardada vinda de backup ou de outro aparelho: tabuleiro estragado = sem partida. */
export function normalize2048(x: unknown): Saved2048 | null {
  const g = (x && typeof x === 'object' ? x : {}) as Partial<Saved2048>;
  if (!okCells(g.cells)) return null;
  const undos = count(g.undos, UNDOS);
  const back = undos && Array.isArray(g.back) ? g.back.filter((p) => p && okCells(p.cells)).map((p) => ({ cells: p.cells, score: count(p.score) })).slice(-undos) : [];
  return { cells: g.cells, score: count(g.score), undos, back, won: g.won === true, mile: count(g.mile), paid: count(g.paid, MAX_FICHAS) };
}
