/**
 * N18 parte 2: "Fazer junto". Quem acompanha (pet, avatar ou o bonequinho neutro) lê um livro na mesinha,
 * ao lado do cronômetro do Destravar. Um pixel do desenho = um pixel dos desenhos novos (24 de largura).
 * Cada cena tem dois quadros (a pessoa ou o bicho sobe e desce 1 pixel, como quem respira).
 */
import { blank, grid, paint, type Grid } from './art.ts';

const mirror = (half: string[]) => half.map((r) => r + [...r].reverse().join(''));

/** Bonequinho neutro, 24×24: sem cabelo, sem roupa, só um cachecol verde. */
export const DOLL = mirror([
  '.....OOOOOOO', '...OOLLLLLLL', '..OLLLLCCCCC', '..OLLCCCCCCC', '.OLLCCCCCCCC', '.OLCCCCCCCCC', '.OCCCCCCCCCC', '.OCCCCEWCCCC',
  '.OCCCCEECCCC', '.OCCCCEECCCC', '.OCCPPCCCCCC', '.OCCPPCCCCCM', '..OCCCCCCCCC', '..ODCCCCCCCC', '...ODDCCCCCC', '....OOGGGGGG',
  '....OGGGGGGG', '...OOggggggg', '..OCCCCCCCCC', '..OCCCCCCCCC', '..OCCDCCCCCC', '..ODCDCCCCCC', '..ODCDCCCCCC', '..ODCDCCCCCC',
]);
const DOLL_PAL = { C: '#d4d4d8', L: '#f4f4f5', D: '#a1a1aa', E: '#27272a', W: '#ffffff', P: '#f9a8b4', M: '#52525b', G: '#22c55e', g: '#15803d' };
export const DOLL_PAW = DOLL_PAL.C;
export const dollGrid = (): Grid => grid(DOLL, DOLL_PAL, 24);

const desk = (w: number) => [
  'O'.repeat(w), `O${'l'.repeat(w - 2)}O`, `O${'m'.repeat(w - 2)}O`, 'O'.repeat(w),
  ...['OmmO', 'OmmO', 'OOOO'].map((leg) => `..${leg}${'.'.repeat(w - 12)}${leg}..`),
];
const BOOK = [
  '.OOOOOOOO..OOOOOOOO.', 'OWWWWWWWWOOWWWWWWWWO', 'OGGGGGGGGggGGGGGGGGO', 'OGLLLLLLGggGLLLLLLGO',
  'OGGGGGGGGggGGGGGGGGO', 'OGGGGGGGGggGGGGGGGGO', 'OGGGGGGGGggGGGGGGGGO', 'OOOOOOOOOOOOOOOOOOOO',
];
const MUG = ['OOOOO.', 'OwwwOO', 'OwwwwO', 'OwwwOO', 'OOOOO.'];
const PAW = ['OOO', 'OCC', 'OCC', 'OOO'];

/** Tamanho mínimo da cena, para não pular ao trocar de companhia (cavalo e unicórnio pedem mesa maior). */
const MIN_W = 40;
const MIN_TOP = 39;

/** `who` atrás da mesa, lendo. `paw` = cor da mão ou pata; `lift` = quanto sobe (bichos baixinhos). */
export function juntoScene(who: Grid, paw: string, frame: 0 | 1 = 0, lift = 0): Grid {
  const top = Math.max(MIN_TOP, who.length + lift);
  const w = Math.max(MIN_W, who[0].length + (who[0].length % 2));
  const mid = w / 2;
  const table = desk(w);
  const g = blank(w, top + table.length);
  paint(g, who, Math.round((w - who[0].length) / 2), top - who.length - lift + frame);
  for (let y = top; y < g.length; y++) g[y].fill(null);
  paint(g, grid(table, { l: '#c08a55', m: '#8a5a34' }, w), 0, top);
  paint(g, grid(BOOK, { W: '#f5f5f7', G: '#22c55e', g: '#15803d', L: '#86efac' }, 20), mid - 10, top - 8);
  paint(g, grid(PAW, { C: paw }, 3), mid - 12, top - 5);
  paint(g, grid(PAW.map((r) => [...r].reverse().join('')), { C: paw }, 3), mid + 9, top - 5);
  paint(g, grid(MUG, { w: '#e4e4e7' }, 6), 1, top - 5);
  return g;
}

/** Só cabeça e peito do avatar (64×60), que é o que aparece atrás da mesa. Com elmo, começa mais em cima. */
export const avatarBust = (g: Grid, helmet: boolean): Grid => g.slice(helmet ? 0 : 10, 44).map((r) => r.slice(4, 44));
