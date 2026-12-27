import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { decode, mix, paint, tint, toPng, type Grid } from './jornada/arte.ts';
import { LAKE_W, lakeSrc, MAP_DECOR, MAP_TILE, mapDecorSrc, mapSrc, stepSrc, type MapDecor } from './jornada/arteMapa.ts';
import { PET_SHOP } from './jornada/bichinho.ts';
import { FURNITURE, HOMES, ITEMS, PETS, REGION_NAMES } from './jornada/catalog.ts';
import { chapters, type RegionId } from './jornada/campaign.ts';
import { ENTRADAS, entradaDe, telaDe } from './jornada/entradas.ts';
import { floorSrc, landSrc, SALA_FLOOR, skySrc, wallSrc } from './jornada/cenario.ts';
import { avatarIcon, faceIcon, heroGrid, HAIRS, HEROI_H, HEROI_W, SKINS } from './jornada/heroi.ts';
import { art, artGrid, artW, bossIcon, chestIcon, FACES, furnitureIcon, furnitureW, FOAM_Y, hasArt, homeGrid, homeIcon, itemIcon, medalIcon, navIcon, npcIcon, petAsleep, petFace, petGrid, petIcon, petKey, regionIcon, trophyIcon, TUB_Y, tubPetY } from './jornada/imagens.ts';
import { PET_VARIANTS } from './jornada/petsData.ts';
import { GAME_TABS } from './jornada/tabs.ts';

const PNG = /^data:image\/png;base64,iVBORw0KGgo/;
const LOOK = { gender: 'f', skin: 'media', hair: 'castanho' } as const;
const PHASES = ['manha', 'tarde', 'noite', 'chuva'] as const;
/** Largura e altura escritas dentro do PNG. */
const size = (src: string) => {
  const b = Buffer.from(src.split(',')[1], 'base64');
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
};

test('arte: lê a peça, pinta por cima e vira PNG', () => {
  const g = decode([[2, '.AB2']], { x: [0, 'ff0000 00ff00'] }, 'x');
  assert.deepEqual(g, [[null, '#ff0000'], ['#00ff00', '#00ff00']]);
  assert.throws(() => decode([], {}, 'nada'), /Arte sem desenho/);
  const base: Grid = [['#000000', null], [null, null]];
  assert.deepEqual(paint(base, [['#ffffff', null]], 1, 1), [['#000000', null], [null, '#ffffff']], 'não apaga nem sai do quadro');
  assert.equal(mix('#000000', '#ffffff', 0.5), '#808080');
  assert.deepEqual(tint([['#000000', null]], '#ffffff', 1), [['#ffffff', null]]);
  const png = toPng([['#ff0000', null, '#00ff0080']]);
  assert.match(png, PNG);
  assert.deepEqual(size(png), [3, 1]);
});

test('arte: todo item, pet, pelagem, casa, baú, região, chefe e rosto tem desenho', () => {
  for (const it of ITEMS) assert.match(itemIcon(it), PNG, it.id);
  for (const p of PETS) {
    for (const v of PET_VARIANTS[p.id]) assert.equal(petKey(p.id, v.id), `p:${p.id}:${v.id}`, 'cada pelagem tem o seu desenho');
    assert.equal(new Set(PET_VARIANTS[p.id].map((v) => petIcon(p.id, v.id))).size, PET_VARIANTS[p.id].length, `${p.id}: pelagens diferentes`);
    assert.equal(petIcon(p.id, 'qualquer'), petIcon(p.id), 'pelagem desconhecida cai na primeira');
  }
  for (const f of FURNITURE) {
    assert.match(furnitureIcon(f.id), PNG, f.id);
    assert.ok(furnitureW(f.id) <= 80, `${f.id} cabe na sala`);
  }
  for (const h of HOMES) {
    for (const phase of PHASES) assert.ok(homeGrid(h.id, phase).flat().some(Boolean), `${h.id} ${phase}`);
    assert.notEqual(homeIcon(h.id, 'noite'), homeIcon(h.id, 'manha'));
  }
  for (const k of ['bronze', 'prata', 'dourado', 'cristal', 'lendario']) assert.notEqual(chestIcon(k, false), chestIcon(k, true), k);
  for (const r of Object.keys(REGION_NAMES)) assert.match(regionIcon(r), PNG, r);
  for (const n of ['lume', 'nina', 'tork'] as const) assert.match(npcIcon(n), PNG);
  for (const c of chapters(null)) if (c.boss) assert.match(bossIcon(c.boss.id), PNG);
  for (const b of ['lobo', 'ogro', 'goblin', 'serpente', 'guardiao', 'sombra', 'gigante', 'caos']) assert.match(bossIcon(b), PNG);
  for (const t of GAME_TABS) if (t.id !== 'pet') assert.match(navIcon(t.id), PNG, t.id);
  assert.notEqual(medalIcon(3, true), medalIcon(3, false));
  assert.notEqual(trophyIcon(true), trophyIcon(false));
});

test('arte: todo desenho citado nas telas existe', () => {
  const src = new URL('./', import.meta.url);
  const files = [...readdirSync(new URL('modules/', src)).filter((f) => f.startsWith('Jornada')).map((f) => `modules/${f}`), 'jornada/imagens.ts', 'jornada/junto.ts'];
  const ids = files.flatMap((f) => [...readFileSync(new URL(f, src), 'utf8').matchAll(/['"]([a-z]:[a-zA-Z0-9:]+)['"]/g)].map((m) => m[1]));
  assert.ok(ids.length > 40, 'achou os nomes');
  for (const id of new Set(ids)) assert.ok(hasArt(id), id);
});

test('arte: o personagem veste qualquer item, com qualquer pele e cabelo', () => {
  const pick = (slot: string) => [null, ...ITEMS.filter((i) => i.slot === slot).map((i) => i.id)];
  const bare = avatarIcon(LOOK, {});
  assert.deepEqual(size(bare), [HEROI_W, HEROI_H]);
  for (const slot of ['elmo', 'armadura', 'botas', 'arma', 'colar'] as const)
    for (const id of pick(slot).slice(1)) if (!ITEMS.find((i) => i.id === id)!.starter) assert.notEqual(avatarIcon(LOOK, { [slot]: id }), bare, `${id} aparece no corpo`);
  for (const gender of ['f', 'm'] as const)
    for (const elmo of pick('elmo')) for (const arma of pick('arma')) assert.match(avatarIcon({ ...LOOK, gender }, { elmo, arma, armadura: 'placas', botas: 'aladas', colar: 'perola' }), PNG);
  const looks = Object.keys(SKINS).flatMap((skin) => Object.keys(HAIRS).map((hair) => avatarIcon({ gender: 'm', skin, hair }, {})));
  assert.equal(new Set(looks).size, looks.length);
  // Aparência ou item desconhecido (backup antigo) não quebra nem corta o cabelo.
  assert.match(avatarIcon({ gender: 'm', skin: '??', hair: '??' }, {}), PNG);
  assert.deepEqual(heroGrid(LOOK, { elmo: 'nada', arma: 'nada', armadura: 'nada' }), heroGrid(LOOK, {}));
  assert.deepEqual(size(faceIcon(LOOK, { elmo: 'chapeu' })), [28, 28]);
});

test('arte: todo pet tem rosto marcado (dorme de olho fechado, usa roupinha e aparece na barra)', () => {
  for (const p of PETS) {
    assert.ok(FACES[p.id], p.id);
    const awake = petGrid(p.id);
    const asleep = petAsleep(p.id);
    assert.deepEqual([asleep.length, asleep[0].length], [awake.length, awake[0].length]);
    const changed = asleep.flat().filter((c, i) => c !== awake.flat()[i]).length;
    assert.ok(changed > 4 && changed < 140, `${p.id}: só os olhos mudam (${changed})`);
    assert.match(petFace(p.id), PNG);
  }
});

test('arte: objetos do bichinho e cenário', () => {
  const bichinho = readFileSync(new URL('./modules/JornadaBichinho.tsx', import.meta.url), 'utf8');
  for (const x of PET_SHOP) assert.match(bichinho, new RegExp(`\\b${x.id}: '`), `${x.id} da loja tem desenho`);
  for (const phase of PHASES) {
    assert.match(landSrc(phase, 28), PNG);
    assert.deepEqual(size(skySrc(phase, 60)), [4, 60]);
  }
  for (const h of [...HOMES.map((x) => x.id), 'banheiro']) assert.ok(PNG.test(wallSrc(h)) && PNG.test(floorSrc(h)), h);
  for (const h of HOMES) assert.equal(size(floorSrc(h.id, SALA_FLOOR))[1], SALA_FLOOR, `${h.id}: chão da sala mais fundo que o do quarto`);
  assert.deepEqual(size(mapSrc()), [MAP_TILE, MAP_TILE]);
  assert.equal(size(lakeSrc())[0], LAKE_W);
  for (const [id, w] of Object.entries(MAP_DECOR)) assert.equal(size(mapDecorSrc(id as MapDecor))[0], w);
  assert.notEqual(stepSrc(true), stepSrc(false));
  assert.equal(size(art('s:moeda'))[0], artW('s:moeda'));
  assert.equal(artGrid('s:moeda')[0].length, artW('s:moeda'));
});

test('entradas: cada região cobre a tela antes de mostrar a cena e some no fim', () => {
  const ids = Object.keys(ENTRADAS) as RegionId[];
  assert.equal(ids.length, 9);
  for (const id of ids) {
    const e = ENTRADAS[id];
    for (const [w, h, dpr] of [[412, 915, 2], [320, 568, 1], [1920, 1080, 1]]) {
      const t = telaDe(e, w, h, dpr);
      /** Quadradinhos pintados (pelo centro) num quadro da animação. */
      const painted = (k: number) => {
        const on = new Set<number>();
        const c = {
          fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
          fillRect(x: number, y: number, rw: number, rh: number) {
            if (c.globalAlpha < 0.05 || /,0(\.0\d*)?\)$/.test(c.fillStyle)) return;
            const mid = (v: number) => Math.max(0, Math.ceil(v / t.size - 0.5));
            for (let j = mid(y); j < Math.min(t.rows, (y + rh) / t.size - 0.5); j++) for (let i = mid(x); i < Math.min(t.cols, (x + rw) / t.size - 0.5); i++) on.add(j * t.cols + i);
          },
          strokeRect() {},
        };
        e.paint(c, t, k);
        return on.size / (t.cols * t.rows);
      };
      assert.ok(painted(e.open - 0.001) > 0.985, `${id} cobre tudo (${painted(e.open - 0.001)})`);
      assert.ok(painted(0.99) < 0.12, `${id} some no fim (${painted(0.99)})`);
    }
  }
  const v = { chapters: chapters(null), current: 0, done: false };
  assert.equal(entradaDe(v), ENTRADAS.vila);
  assert.equal(entradaDe({ ...v, current: v.chapters.length - 1 }), ENTRADAS.castelo);
  assert.equal(entradaDe({ ...v, current: v.chapters.length - 1, done: true }), ENTRADAS.vila, 'campanha concluída: a padrão');
});

test('banheiro do bichinho: no banho, o rosto de todo pet fica acima da espuma e os pés não aparecem embaixo da banheira', () => {
  for (const { id } of PETS) {
    const y = tubPetY(id);
    const eyes = Math.max(...FACES[id].eyes.map(([, top, , h]) => top + h));
    assert.ok(y + petGrid(id).length - eyes > FOAM_Y, `${id}: olhos atrás da espuma`);
    assert.ok(y > TUB_Y && y < FOAM_Y, `${id}: pés fora da banheira`);
  }
});
