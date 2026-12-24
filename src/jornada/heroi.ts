/**
 * Personagem vestido no padrão novo (N2.19): camadas desenhadas em `docs/futuro/pixel-art-nova/v3/heroi/heroi.py`.
 * Cada camada traz letras de papel (a–d pele, h/j/J cabelo, q–t tecido, u–x enfeite, D–I bota, m–o/y placa); aqui elas
 * viram cores. Fica separado do resto da arte porque é a única que o Início mostra.
 */
import { blank, decode, once, paint, type Grid } from './arte.ts';
import { HEROI_H, HEROI_POS, HEROI_W, SHAPES, SPRITES } from './arteHeroi.ts';
import type { AvatarLook, Outfit } from './catalog.ts';

export { HEROI_H, HEROI_W };

type Tones = Record<string, string>;
const tones = (keys: string, colors: string): Tones => Object.fromEntries(colors.split(' ').map((c, i) => [keys[i], `#${c}`]));

const FIXED: Tones = { ...tones('OeiWlz', '141020 24121a 4a2a1a ffffff 8a3a2a f08a8a'), ...tones('PQ', '231d3a 3d4460'), ...tones('123', '391016 5f2517 854d43') };

/** Pele e cabelo, do claro para o escuro (as amostras da criação do personagem usam o tom do meio). */
const SKIN: Record<string, Tones> = {
  clara: tones('abcd', 'ffe3c8 f6cda6 dda27a a86a50'),
  media: tones('abcd', 'f2b383 e69c6a c67451 8f4a36'),
  escura: tones('abcd', 'b0713f 8f5429 6d3a1c 44200f'),
};
const HAIR: Record<string, Tones> = {
  castanho: tones('jhJ', '3a1c14 63341f 8f5230'),
  preto: tones('jhJ', '141020 231d3a 443d68'),
  loiro: tones('jhJ', 'a0661c dca23a ffdf80'),
  ruivo: tones('jhJ', '6b1c0c b23e14 ee7a2e'),
};
export const SKINS: Record<string, string> = Object.fromEntries(Object.entries(SKIN).map(([k, t]) => [k, t.b]));
export const HAIRS: Record<string, string> = Object.fromEntries(Object.entries(HAIR).map(([k, t]) => [k, t.h]));

/** Tecido (q–t), enfeite (u–x), ombreira do tecido (k, y) e placa (m n o y), mais as camadas próprias da roupa. */
interface Cloth {
  tones: Tones;
  over: string[];
  back?: string;
}
const cloth = (fabric: string, trim: string, pad: string, over: string[], plate?: string, extra: { back?: string; pants?: string } = {}): Cloth => ({
  tones: { ...tones('qrst', fabric), ...tones('uvwx', trim), ...tones('k', pad), ...(plate ? tones('mnoy', plate) : {}), ...(extra.pants ? tones('PQ', extra.pants) : {}) },
  over,
  back: extra.back,
});
const GOLD = '9f4b05 d08a1c f5b027 ffea79';
const CLOTHES: Record<string, Cloth> = {
  aprendiz: cloth('502e23 77543c 987b57 b4a075', '6b4423 8b5a2b b8a77e e8dcb8', '9c757b', []),
  gibao: cloth('511a15 783d2a 9a6443 b58c61', '6b3410 a0661c c98a3a f0c878', '5b211a', ['costura']),
  malha: cloth('4a4b66 747c97 95a2b9 cadcf2', '6b2a20 8f3d1d b15429 d77647', '6f748c', ['malha']),
  manto: cloth('071074 1c3fac 3873cf 589bdc', GOLD, '3873cf', ['manto', 'estrelas']),
  mantoFloresta: cloth('185026 2d7733 4c9847 73b465', '6b5a1c 9a8a3a bca75c ecdc94', '4c9847', ['manto', 'folhas']),
  placas: cloth('1d1f3b 2b3a78 3f56a8 6782c9', GOLD, '6782a9', ['ombros', 'placa'], '3f4b72 6782a9 9dc6d9 e8f4fb', { pants: '2b2c42 565a7a' }),
  cristal: cloth('235b8b 45a6ce 67dcf2 b2fbff', '9a3a9a d060c8 f59be8 ffd9fa', '67dcf2', ['cristais', 'ombros', 'placa'], '2f7fb0 67dcf2 aef4fb ffffff', { pants: '1c3a6a 2f6aa8' }),
  armaduraMontanha: cloth('503e38 776559 988a78 b4aa94', '3a5b2f 4d7c32 6aa040 a0d468', '776559', ['ombros', 'placa', 'musgo'], '4a4540 7a746c a8a295 d0cbbd', { pants: '3a302c 5c5048' }),
  armaduraArena: cloth('72091a a91f1e cb503a e88a60', GOLD, 'a91f1e', ['ombros', 'placa'], '7a3a10 c0701c f0b040 ffe9a0', { back: 'capa', pants: '3b1a20 5c2c30' }),
};
const BOOTS: Record<string, { tones: Tones; over: string[] }> = {
  sapatos: { tones: tones('DEFGHI', '32110f 41211d 613224 905f40 b28b5c c7ac78'), over: ['canela'] },
  couro: { tones: tones('DEFGHI', '391016 491f26 6a352d 883f1e a85e41 c67451'), over: [] },
  ferro: { tones: tones('DEFGHI', '1d1f3b 3f4b72 6782a9 87adcb 9dc6d9 d5e9f6'), over: [] },
  aladas: { tones: tones('DEFGHI', '8a5a10 b98a2a e8c860 f8e8a0 fff6d8 ffffff'), over: ['asas'] },
  botasPantano: { tones: tones('DEFGHI', '0c200e 1e3d1c 3a5b2f 5d7c48 85a069 b2b87b'), over: [] },
};
/** Elmos que cobrem o cabelo inteiro. */
const COVERS = ['capuz'];
const has = (map: object, id: string | null | undefined): id is string => !!id && Object.hasOwn(map, id);

/** Personagem inteiro (60×86). Aparência ou item desconhecido cai no padrão. */
export function heroGrid(look: AvatarLook, outfit: Outfit): Grid {
  const { arma, colar } = outfit;
  const elmo = has(HEROI_POS, outfit.elmo) ? outfit.elmo : null;
  const c = CLOTHES[has(CLOTHES, outfit.armadura) ? outfit.armadura : 'aprendiz'];
  const b = BOOTS[has(BOOTS, outfit.botas) ? outfit.botas : 'sapatos'];
  const pal: Tones = { ...FIXED, ...SKIN[has(SKIN, look.skin) ? look.skin : 'media'], ...HAIR[has(HAIR, look.hair) ? look.hair : 'castanho'], ...c.tones, ...b.tones };
  const g = blank(HEROI_W, HEROI_H);
  const put = (id: string, from = 0) => {
    const [x, y] = HEROI_POS[id];
    const layer = decode(SHAPES, SPRITES, `h:${id}`, (t) => (t[0] === '#' ? t : (pal[t] ?? null)));
    // `from`: esconde o que está acima desta linha do quadro (cabelo embaixo do elmo).
    paint(g, from ? layer.map((r, j) => (y + j < from ? r.map(() => null) : r)) : layer, x, y);
  };
  if (c.back) put(c.back);
  if (arma?.startsWith('arco')) put('aljava');
  put('corpo');
  b.over.forEach((id) => put(id));
  c.over.forEach((id) => put(id));
  if (has(HEROI_POS, `n_${colar}`)) put(`n_${colar}`);
  put('testa');
  if (look.gender !== 'm') put('rostoF');
  if (!elmo || !COVERS.includes(elmo)) put(look.gender === 'm' ? 'cabeloM' : 'cabeloF', elmo ? 24 : 0);
  if (elmo) put(elmo);
  if (has(HEROI_POS, `a_${arma}`)) {
    put(`a_${arma}`);
    put('mao');
  }
  return g;
}

export const avatarIcon = (look: AvatarLook, outfit: Outfit): string =>
  once(`heroi:${look.gender}:${look.skin}:${look.hair}:${outfit.elmo}:${outfit.armadura}:${outfit.botas}:${outfit.arma}:${outfit.colar}`, () => heroGrid(look, outfit));
/** Só o rosto (28×28), para o topo da Jornada. */
export const faceIcon = (look: AvatarLook, outfit: Outfit): string =>
  once(`rosto:${look.gender}:${look.skin}:${look.hair}:${outfit.elmo}:${outfit.armadura}:${outfit.colar}`, () =>
    heroGrid(look, { ...outfit, arma: null })
      .slice(17, 45)
      .map((r) => r.slice(12, 40)),
  );
