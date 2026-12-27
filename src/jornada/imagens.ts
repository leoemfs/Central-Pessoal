/**
 * Todos os desenhos da Jornada, no padrão novo (N2.19), prontos para <img src>. Trocar uma peça aqui muda em todas as telas.
 * O personagem fica em `heroi.ts` e o cenário (céu, montanhas, campo) em `cenario.ts`.
 */
import { blank, decode, gray, light, mix, once, paint, recolor, tint, type Grid } from './arte.ts';
import { SHAPES, SPRITES } from './arteData.ts';
import type { Item, SkyPhase } from './catalog.ts';
import { PET_VARIANTS } from './petsData.ts';

export { avatarIcon } from './heroi.ts';

export const artGrid = (id: string): Grid => decode(SHAPES, SPRITES, id);
export const hasArt = (id: string) => Object.hasOwn(SPRITES, id);
export const art = (id: string) => once(id, () => artGrid(id));
/** Largura do desenho, em pixels dele. */
export const artW = (id: string) => SHAPES[SPRITES[id][0]][0];

// ---------- Itens ----------

export const itemIcon = (item: Item): string => art(`i:${item.id}`);

/** Móvel da sala (N2.23). */
export const furnitureIcon = (id: string): string => art(`m:${id}`);
export const furnitureW = (id: string) => artW(`m:${id}`);

// ---------- Pets ----------

/** Pet com a pelagem escolhida (a primeira, se nenhuma; o gatinho, se o pet não existir). */
export const petKey = (id: string, variant?: string | null) => {
  const pet = Object.hasOwn(PET_VARIANTS, id) ? id : 'gato';
  const v = PET_VARIANTS[pet].find((x) => x.id === variant) ?? PET_VARIANTS[pet][0];
  return `p:${pet}:${v.id}`;
};
export const petGrid = (id: string, variant?: string | null) => artGrid(petKey(id, variant));
export const petIcon = (id: string, variant?: string | null): string => art(petKey(id, variant));
export const petW = (id: string) => artW(petKey(id));

/**
 * Onde ficam os olhos (para fechar), o chapéu, o lacinho e o cachecol de cada pet, em pixels do desenho.
 * Olhos: [x, y, largura, altura]. Chapéu: centro e linha em que ele apoia. Lacinho: centro. Cachecol: centro e topo.
 */
interface Face {
  eyes: [number, number, number, number][];
  hat: [number, number];
  bow: [number, number];
  scarf: [number, number];
  /** Boca (ou ponta do bico): até onde vai o petisco e onde ele segura a bolinha (N2.24). */
  mouth: [number, number];
  /** Pescoço fino: cachecol menor. */
  thin?: boolean;
  /** O desenho olha para a esquerda (os outros olham para a direita). */
  left?: boolean;
  /** Recorte do rosto, para ícones pequenos: x, y, lado. */
  head: [number, number, number];
}
export const FACES: Record<string, Face> = {
  gato: { eyes: [[19, 12, 5, 4], [30, 12, 5, 4]], hat: [25, 7], bow: [14, 6], scarf: [27, 21], mouth: [27, 19], head: [9, 0, 29] },
  cao: { eyes: [[17, 8, 4, 4], [26, 8, 5, 4]], hat: [22, 3], bow: [14, 5], scarf: [24, 16], mouth: [24, 15], head: [9, -4, 28] },
  coelho: { eyes: [[6, 22, 4, 4], [18, 22, 4, 4]], hat: [14, 20], bow: [21, 17], scarf: [14, 32], mouth: [14, 29], head: [0, 0, 34] },
  coruja: { eyes: [[9, 12, 3, 3], [21, 12, 3, 3]], hat: [17, 5], bow: [6, 6], scarf: [16, 18], mouth: [17, 17], head: [0, -4, 33] },
  beijaflor: { eyes: [[27, 7, 5, 4]], hat: [27, 6], bow: [23, 7], scarf: [24, 14], mouth: [42, 9], thin: true, head: [14, -4, 30] },
  esquilo: { eyes: [[24, 13, 4, 5], [35, 13, 4, 5]], hat: [31, 9], bow: [23, 8], scarf: [30, 23], mouth: [32, 20], thin: true, head: [18, -1, 25] },
  tartaruga: { eyes: [[32, 10, 3, 5], [39, 11, 4, 4]], hat: [37, 5], bow: [29, 6], scarf: [35, 19], mouth: [37, 18], head: [22, -2, 27] },
  raposa: { eyes: [[16, 12, 5, 4], [26, 12, 4, 4]], hat: [23, 6], bow: [14, 5], scarf: [24, 20], mouth: [23, 19], head: [9, -2, 28] },
  lobo: { eyes: [[17, 12, 5, 4], [27, 12, 5, 4]], hat: [23, 6], bow: [15, 5], scarf: [25, 20], mouth: [25, 19], head: [9, -2, 28] },
  sapinho: { eyes: [[8, 4, 7, 7], [28, 4, 7, 7]], hat: [21, 8], bow: [21, 7], scarf: [21, 18], mouth: [21, 15], head: [0, -6, 43] },
  golem: { eyes: [[17, 10, 7, 4], [30, 10, 6, 4]], hat: [27, 2], bow: [17, 3], scarf: [27, 20], mouth: [27, 18], head: [11, -4, 31] },
  cavalo: { eyes: [[53, 14, 6, 5]], hat: [56, 6], bow: [49, 8], scarf: [51, 28], mouth: [67, 27], head: [34, 0, 37] },
  fenix: { eyes: [[31, 21, 8, 6]], hat: [35, 12], bow: [27, 13], scarf: [33, 33], mouth: [48, 28], head: [16, 0, 35] },
  dragao: { eyes: [[13, 21, 6, 6]], hat: [15, 13], bow: [8, 14], scarf: [22, 33], mouth: [4, 31], left: true, head: [0, 0, 39] },
  grifo: { eyes: [[46, 15, 6, 3]], hat: [47, 9], bow: [40, 7], scarf: [48, 29], mouth: [58, 25], head: [28, 0, 37] },
  unicornio: { eyes: [[54, 19, 4, 5]], hat: [53, 15], bow: [49, 9], scarf: [50, 31], mouth: [66, 32], head: [36, 0, 35] },
};
export const faceOf = (id: string) => FACES[id] ?? FACES.gato;

/** Banheiro do bichinho: altura da banheira no chão e linha de cima da espuma, em pixels do desenho. */
export const TUB_Y = 10;
export const FOAM_Y = TUB_Y + 33;
/** Altura do pet dentro da banheira: o rosto fica acima da espuma, e os pés, escondidos atrás dela. */
export function tubPetY(id: string): number {
  const chin = Math.max(...faceOf(id).eyes.map(([, y, , h]) => y + h)) + 6;
  return Math.max(TUB_Y + 4, FOAM_Y - petGrid(id).length + chin);
}

/** Pet de olhos fechados (dormindo, no banho): o olho vira pelo, com uma linha curva. */
export function petAsleep(id: string, variant?: string | null): Grid {
  const g = petGrid(id, variant).map((r) => [...r]);
  for (const [x, y, w, h] of faceOf(id).eyes) {
    for (let i = x; i < x + w; i++) {
      // A cor vem do pelo logo acima (ou abaixo, se em cima for linha escura).
      const near = [g[y - 1]?.[i], g[y - 2]?.[i], g[y + h]?.[i], g[y - 1]?.[x - 1]].find((c) => c && light(c) > 48) ?? '#8b8798';
      for (let j = y; j < y + h; j++) g[j][i] = near;
    }
    const lid = y + h - 2;
    for (let i = x; i < x + w; i++) g[i === x || i === x + w - 1 ? lid - 1 : lid][i] = '#24121a';
  }
  return g;
}
export const petSleepIcon = (id: string, variant?: string | null) => once(`dorme:${petKey(id, variant)}`, () => petAsleep(id, variant));

/** Só o rosto, num quadrado (barra do jogo). */
export const petFace = (id: string, variant?: string | null) =>
  once(`rosto:${petKey(id, variant)}`, () => {
    const g = petGrid(id, variant);
    const [x, y, s] = faceOf(id).head;
    return paint(blank(s, s), g, -x, -y);
  });

// ---------- Moradas, árvore, sol e lua ----------

/** A luz de cada hora do dia sobre casas e árvore. */
const LIGHT: Record<SkyPhase, [string, number] | null> = { manha: null, tarde: ['#e8703a', 0.16], noite: ['#101a4a', 0.46], chuva: ['#5c6a84', 0.24] };
const inLight = (g: Grid, phase: SkyPhase) => (LIGHT[phase] ? tint(g, ...LIGHT[phase]) : g);
/** Janelas que acendem à noite e na chuva: [x, y, largura, altura]. */
const WINDOWS: Record<string, [number, number, number, number][]> = {
  casinha: [[10, 29, 6, 7], [31, 29, 6, 7]],
  pedra: [[11, 37, 7, 6], [36, 37, 7, 6]],
  torre: [[11, 37, 6, 7]],
  castelinho: [[21, 24, 2, 2], [6, 32, 3, 3], [31, 31, 3, 3]],
  castelo: [[9, 46, 4, 5], [62, 46, 4, 5], [9, 61, 4, 5], [62, 61, 4, 5], [35, 34, 4, 5]],
  cabana: [[33, 24, 7, 10]],
};
export function homeGrid(id: string, phase: SkyPhase): Grid {
  const home = hasArt(`c:${id}`) ? id : 'casinha';
  const day = artGrid(`c:${home}`);
  const g = inLight(day, phase);
  if (phase !== 'noite' && phase !== 'chuva') return g;
  const out = g.map((r) => [...r]);
  for (const [x, y, w, h] of WINDOWS[home] ?? [])
    for (let j = y; j < y + h; j++)
      for (let i = x; i < x + w; i++) {
        const c = day[j]?.[i];
        if (!c) continue;
        const b = parseInt(c.slice(5, 7), 16);
        const r = parseInt(c.slice(1, 3), 16);
        // Vidro (azulado) vira luz de lampião; o que já era fogo ou luz continua aceso.
        out[j][i] = b >= r && light(c) > 40 ? mix('#ffb83a', '#fff0a0', 1 - (j - y) / h) : light(c) > 90 && r > b ? c : g[j][i];
      }
  return out;
}
export const homeIcon = (id: string, phase: SkyPhase = 'manha') => once(`casa:${id}:${phase}`, () => homeGrid(id, phase));
export const homeW = (id: string) => artW(hasArt(`c:${id}`) ? `c:${id}` : 'c:casinha');
export const treeIcon = (phase: SkyPhase) => once(`arvore:${phase}`, () => inLight(artGrid('e:arvore'), phase));
export const TREE_W = artW('e:arvore');
export const sunIcon = (phase: SkyPhase) => (phase === 'tarde' ? once('sol:tarde', () => recolor(artGrid('e:sol'), (c) => mix(c, '#ff7a3a', 0.42))) : art('e:sol'));
export const MOON_ICON = art('e:lua');
const CLOUD: Record<SkyPhase, [string, number]> = { manha: ['#ffffff', 0], tarde: ['#ff9a6a', 0.5], noite: ['#1c2656', 0.8], chuva: ['#55617a', 0.62] };
/** Nuvens (1 média, 2 pequena, 3 grande), na cor do céu de cada hora. */
export const cloudIcon = (n: 1 | 2 | 3, phase: SkyPhase) => once(`nuvem:${n}:${phase}`, () => tint(artGrid(`e:nuvem${n}`), ...CLOUD[phase]));
export const cloudW = (n: 1 | 2 | 3) => artW(`e:nuvem${n}`);

// ---------- Baús, moedas e ícones ----------

export const chestIcon = (kind: string, open: boolean) => art(`b:${hasArt(`b:${kind}`) ? kind : 'bronze'}${open ? ':a' : ''}`);
export const COIN_ICON = art('s:moeda');
/** Ficha dos mini games (N2.18a): moeda só do bichinho virtual. */
export const FICHA_ICON = art('s:ficha');
export const GEM_ICON = art('s:cristal');
export const FLAME_ICON = art('s:chama');
export const STAR_ICON = art('s:estrela');
export const HEART_ICON = art('s:coracao');
export const FLAG_ICON = art('s:bandeira');
export const LOCK_ICON = art('u:cadeado');
/** Ícones da barra do jogo. */
export const navIcon = (id: string) => art(`n:${id}`);

const FULL = 34;
/** Pote da caixinha: as moedas sobem conforme a meta (0 a 1). */
export const jarIcon = (pct: number) => {
  const level = Math.round(Math.max(0, Math.min(1, pct)) * 14) / 14;
  return once(`pote:${level}`, () => {
    const coins = artGrid('u:jarra');
    const empty = artGrid('u:jarraV');
    const top = Math.round(FULL - level * (FULL - 11));
    return empty.map((r, y) => (level && y >= top ? r.map((c, x) => (y === top && c && c !== '#141020' && coins[y][x] !== '#141020' ? '#ffea79' : coins[y][x])) : r));
  });
};

// ---------- Personagens, chefes e regiões da campanha ----------

export const npcIcon = (id: 'lume' | 'nina' | 'tork') => art(`f:${id}`);
export const bossIcon = (id: string) => art(`x:${id}`);
export const regionIcon = (id: string) => art(`r:${id}`);

// ---------- Medalhas e troféu ----------

/** Fita (sombra, brilho, meio, base e listra) e metal (brilho, sombra, contorno, base) de cada título. */
const MEDAL = ['#1a3a8a', '#88c0ff', '#2a5ac0', '#4a88f0', '#c02030', '#fff4a0', '#d09020', '#8a5a10', '#f5c838'];
const MEDAL_TONES = [
  '0e4a24 8af0a0 1f8a44 3db85c ffe070 fff4a0 d09020 8a5a10 f5c838',
  '1a3a8a 88c0ff 2a5ac0 4a88f0 c02030 ffffff 8a98b4 47587a c4d0e4',
  '6a1020 ff9a8a a82030 e04848 ffe070 fff4a0 d09020 8a5a10 f5c838',
  '3a1a6a d0a8ff 5a2a9a 8c4feb ffffff e8ffff 2fa0b8 0e5a78 6fe0f0',
  '7a2c08 ffc890 b85a14 f08a30 fff0c0 f0c090 a0602c 5a2e12 cc8a4c',
  '7a1a4a ffc8de b03a7a f080b0 ffffff fffbe0 d8b050 8a6a20 ffe48a',
].map((t) => t.split(' ').map((c) => `#${c}`));
/** Medalha do título (cinza enquanto não foi conquistado). */
export const medalIcon = (index: number, earned: boolean) =>
  once(`medalha:${earned ? index % MEDAL_TONES.length : 'x'}`, () => {
    const g = artGrid('s:medalha');
    return earned ? recolor(g, (c) => MEDAL_TONES[index % MEDAL_TONES.length][MEDAL.indexOf(c)] ?? c) : gray(g, 0.62);
  });
/** Troféu dourado (conquistado) ou cinza (ainda não). */
export const trophyIcon = (earned: boolean) => (earned ? art('s:trofeu') : once('trofeu:x', () => gray(artGrid('s:trofeu'), 0.5)));
