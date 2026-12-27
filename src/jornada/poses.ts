/**
 * Poses dos truques do bichinho (N2.24 parte 2), feitas a partir do desenho de cada pet, em qualquer pelagem:
 * sentado, a patinha levantada e a pegada dos botões. Pet novo ou redesenhado: conferir `SIT` aqui.
 */
import { blank, light, mix, once, type Grid } from './arte.ts';
import { faceOf, petGrid, petKey } from './imagens.ts';
import { chinY, faceX } from './brincar.ts';

const OUT = '#141020';
/** De quatro patas: o quadril desce e a frente fica em pé. Os outros abaixam o corpo inteiro. */
const FOUR = new Set(['gato', 'cao', 'raposa', 'lobo', 'tartaruga', 'cavalo', 'unicornio', 'grifo', 'dragao']);
/** Quantos pixels descem. */
const SIT: Record<string, number> = { gato: 6, cao: 6, raposa: 6, lobo: 6, tartaruga: 5, cavalo: 20, unicornio: 20, grifo: 15, dragao: 9, coelho: 4, coruja: 5, golem: 11, esquilo: 3, sapinho: 4, beijaflor: 0, fenix: 3 };
/** Altos ou de asas: caem de lado; os outros viram de barriga para cima. */
const SIDEWAYS = new Set(['coelho', 'coruja', 'golem', 'esquilo', 'fenix', 'beijaflor']);
export const fallsSideways = (id: string) => SIDEWAYS.has(id);
const mirror = (g: Grid): Grid => g.map((r) => [...r].reverse());

/** Quanto a cabeça desce ao sentar (para o chapéu, o lacinho e o cachecol irem junto). */
export const sitDrop = (id: string) => (FOUR.has(id) ? 0 : (SIT[id] ?? 0));

export function petSit(id: string, variant?: string | null): Grid {
  const left = !!faceOf(id).left;
  const g = left ? mirror(petGrid(id, variant)) : petGrid(id, variant);
  const h = g.length;
  const w = g[0].length;
  const four = FOUR.has(id);
  const big = w >= 58;
  // Do pescoço para trás, cada coluna desce um pouco mais, até o quadril encostar no chão.
  const neck = (left ? w - faceX(id) : faceX(id)) - (big ? w * 0.08 : 7);
  const hip = w * (big ? 0.3 : 0.16);
  const out = blank(w, h);
  for (let x = 0; x < w; x++) {
    const d = Math.round((SIT[id] ?? 0) * (four ? Math.max(0, Math.min(1, (neck - x) / (neck - hip))) : 1));
    for (let y = 0; y < h - d; y++) out[y + d][x] = g[y][x];
    if (d && out[h - 1][x]) out[h - 1][x] = OUT;
  }
  return left ? mirror(out) : out;
}
export const petSitIcon = (id: string, variant?: string | null) => once(`senta:${petKey(id, variant)}`, () => petSit(id, variant));

const PAW = ['..ooooo..', '.oaoaoao.', 'oapapapao', 'oaaaaaaao', 'oaapppaao', 'oaapppaao', '.oaaaaao.', '.odaaado.', '..odddo..'];
export const PAW_W = PAW[0].length;
/** A cor do pé: a mais comum (e mais clara) nas últimas linhas, do lado da frente. */
function footColor(id: string, variant?: string | null): string {
  const g = petGrid(id, variant);
  const h = g.length;
  const w = g[0].length;
  const n = new Map<string, number>();
  for (let y = h - Math.max(6, Math.round(h * 0.12)); y < h - 1; y++)
    for (let x = 0; x < w; x++) {
      if (FOUR.has(id) && (faceOf(id).left ? x > w * 0.6 : x < w * 0.45)) continue;
      const c = g[y][x]?.slice(0, 7);
      if (c && c !== OUT) n.set(c, (n.get(c) ?? 0) + 0.4 + light(c) / 255);
    }
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '#d8d4e4';
}
export function petPaw(id: string, variant?: string | null): Grid {
  const a = footColor(id, variant);
  const color: Record<string, string> = { o: OUT, a, d: mix(a, '#000000', 0.2), p: '#f08aa0' };
  return PAW.map((r) => [...r].map((c) => color[c] ?? null));
}
export const petPawIcon = (id: string, variant?: string | null) => once(`pata:${petKey(id, variant)}`, () => petPaw(id, variant));
/** Onde a patinha levantada encosta no peito (canto de cima, no desenho do pet). */
export function pawAt(id: string): [number, number] {
  const g = petSit(id);
  const h = g.length;
  const w = g[0].length;
  const left = !!faceOf(id).left;
  const chin = chinY(id) + (['coelho', 'coruja', 'golem'].includes(id) ? sitDrop(id) : 0);
  const row = Math.min(h - 6, Math.round(chin + (h - chin) * 0.4));
  const body = (x: number) => [row - 1, row, row + 1].some((y) => g[y][x]);
  let x = left ? 0 : w - 1;
  while (x >= 0 && x < w && !body(x)) x += left ? 1 : -1;
  return [left ? x - 6 : x - 2, row - 6];
}

/** Pegada: o ícone de Truques. */
export const PAWPRINT_ICON = once('pegada', () => {
  const pads = [[3.5, 8.5, 2.2, 2.7], [7.3, 4.2, 2.2, 2.9], [12.7, 4.2, 2.2, 2.9], [16.5, 8.5, 2.2, 2.7], [10, 12.4, 4.6, 3.7]];
  const g = blank(20, 18);
  for (const [cx, cy, rx, ry] of pads)
    g.forEach((r, y) =>
      r.forEach((_, x) => {
        const [a, b] = [(x + 0.5 - cx) / rx, (y + 0.5 - cy) / ry];
        if (a * a + b * b <= 1) r[x] = a + b < -0.5 ? '#ffc2d8' : a + b > 0.8 ? '#c04f86' : '#f07fae';
      }),
    );
  return g.map((r, y) => r.map((c, x) => c ?? ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b]?.[x + a]) ? OUT : null)));
});
