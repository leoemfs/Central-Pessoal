import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moodNow, petAction, petWish, roomExtras } from './jornada/bichinho.ts';
import { onFur, petSound, petZone, stepBall, throwSpeed, type Ball } from './jornada/brincar.ts';
import { answers, befriend, defaultBond, friendship, knownTricks, nextTrick, normalizeBond, pickWish, trickPct, wishFits } from './jornada/amizade.ts';
import { fallsSideways, pawAt, petPaw, petSit } from './jornada/poses.ts';
import { PETS } from './jornada/catalog.ts';
import { faceOf, petGrid } from './jornada/imagens.ts';
import { finishGame, GAME_ACHIEVEMENTS } from './jornada/games.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';

const T0 = new Date('2026-11-16T10:00:00Z');
const later = (h: number) => new Date(T0.getTime() + h * 3_600_000);

test('bichinho: o humor desce devagar com o tempo, mas nunca abaixo de 20', () => {
  const v = { joy: 70, full: 60, rest: 80, clean: 60, at: T0.toISOString() };
  const m = moodNow(v, later(5));
  assert.deepEqual([m.joy, m.full, m.rest, m.clean], [55, 40, 70, 50]);
  const old = moodNow(v, later(500));
  assert.deepEqual([old.joy, old.full, old.rest, old.clean], [20, 20, 20, 20], 'nunca fica triste demais');
  assert.equal(moodNow({ ...v, at: '' }, later(50)).full, 60, 'sem data, não desce');
});

test('bichinho: ações sobem o humor; petisco custa 2 fichas', () => {
  let s = { ...defaultJourneyState(), vpet: { joy: 50, full: 40, rest: 50, clean: 30, at: T0.toISOString() } };
  assert.match(petAction(s, 'petisco', T0) as string, /Faltam fichas/);
  s = finishGame(s, 'corrida', 600, 60, '2026-11-16').state; // 5 fichas
  const fed = petAction(s, 'petisco', T0) as typeof s;
  assert.equal(fed.vpet.full, 70);
  assert.equal(fed.games.fichasSpent, 2);
  const played = petAction(fed, 'brincar', T0) as typeof s;
  assert.deepEqual([played.vpet.joy, played.vpet.rest], [66, 44]);
  assert.equal((petAction(played, 'dormir', T0) as typeof s).vpet.rest, 100);
  assert.equal((petAction(played, 'escovar', T0) as typeof s).vpet.clean, 45);
  assert.equal(petWish({ joy: 80, full: 30, rest: 80, clean: 80, at: '' }, 'Mingau'), 'Mingau está com fome');
  assert.equal(petWish({ joy: 80, full: 80, rest: 80, clean: 80, at: '' }, 'Mingau'), 'Mingau está feliz');
  assert.deepEqual(normalizeJourney({}).vpet, { joy: 70, full: 60, rest: 80, clean: 60, at: '' });
});

test('bichinho: enfeites do quarto de cada moradia', () => {
  assert.ok(roomExtras('castelo').includes('torch'));
  assert.deepEqual(roomExtras('nada'), []);
});

test('N2.18c: banheiro e lá fora', () => {
  const s = { ...defaultJourneyState(), vpet: { joy: 50, full: 50, rest: 50, clean: 30, at: T0.toISOString() } };
  assert.equal((petAction(s, 'banho', T0) as typeof s).vpet.clean, 100);
  assert.equal((petAction(s, 'dentes', T0) as typeof s).vpet.clean, 40);
  assert.deepEqual([(petAction(s, 'passear', T0) as typeof s).vpet.joy, (petAction(s, 'passear', T0) as typeof s).vpet.rest], [60, 42]);
  assert.equal((petAction(s, 'sol', T0) as typeof s).vpet.rest, 65);
});

test('N2.18d: loja do bichinho gasta fichas; o que é seu fica e passa a ser usado', async () => {
  const { buyPetItem } = await import('./jornada/bichinho.ts');
  let s = defaultJourneyState();
  assert.match(buyPetItem(s, 'bow') as string, /Faltam 10 fichas/);
  for (let i = 0; i < 4; i++) s = finishGame(s, 'corrida', 600, 60, '2026-11-16').state; // 20 fichas
  s = buyPetItem(s, 'bow') as typeof s;
  assert.deepEqual([s.petRoom.wear, s.games.fichasSpent], ['bow', 10]);
  s = buyPetItem(s, 'bow') as typeof s; // tirar não gasta de novo
  assert.deepEqual([s.petRoom.wear, s.games.fichasSpent], [null, 10]);
  s = buyPetItem(s, 'yarn') as typeof s; // 8 das 10 que sobraram
  assert.equal(s.petRoom.toy, 'yarn');
  assert.match(buyPetItem(s, 'bed2') as string, /Faltam/);
  assert.match(petAction(s, 'patinho', T0) as string, /Loja/);
  s = finishGame(s, 'respira', 1, 60, '2026-11-16').state;
  s = finishGame(s, 'respira', 2, 60, '2026-11-16').state;
  s = buyPetItem(s, 'duck') as typeof s;
  assert.ok(typeof petAction(s, 'patinho', T0) !== 'string');
  const n = normalizeJourney({ petRoom: { owned: ['bow', 'xx'], toy: 'mouse', bed: 'bed2', wear: 'bow' } }).petRoom;
  assert.deepEqual(n, { owned: ['bow'], toy: 'ball', bed: 'bed', wear: 'bow' }, 'só vale o que é seu');
});

test('N2.24: cada parte do pet reage de um jeito, e as três existem nos 16 pets', () => {
  const at = (id: string, x: number, y: number) => petZone(id, x, y);
  assert.deepEqual([at('gato', 27, 10), at('gato', 27, 26), at('gato', 6, 20)], ['cabeca', 'barriga', 'costas']);
  assert.deepEqual([at('dragao', 15, 20), at('dragao', 16, 45), at('dragao', 40, 45)], ['cabeca', 'barriga', 'costas'], 'olha para a esquerda');
  assert.deepEqual([at('cavalo', 25, 32), at('cavalo', 25, 45)], ['costas', 'barriga'], 'lombo e embaixo dele');
  for (const { id } of PETS) {
    const g = petGrid(id);
    const zones = new Set<string>();
    g.forEach((r, y) => r.forEach((c, x) => c && zones.add(petZone(id, x, y))));
    assert.equal(zones.size, 3, `${id}: ${[...zones]}`);
    const [mx, my] = faceOf(id).mouth;
    assert.ok([-2, -1, 0, 1, 2].some((d) => onFur(id, mx + d, my) || onFur(id, mx, my + d)), `${id}: a boca fica no desenho`);
    assert.equal(petZone(id, mx, my) !== 'costas', true, `${id}: a boca não fica nas costas`);
    assert.ok(petSound(id), id);
  }
  assert.equal(onFur('gato', 0, 33), false, 'a espuma não gruda no ar');
  assert.equal(onFur('gato', -3, 99), false);
});

test('N2.24: a bolinha sai com a força do dedo, cai, quica e para sempre dentro do cenário', () => {
  assert.deepEqual(throwSpeed([[0, 10, 10]], 5), { vx: 0, vy: 0 }, 'soltou parado: só cai');
  assert.deepEqual(throwSpeed([[0, 0, 0], [900, 50, 50]], 1000), { vx: 0, vy: 0 }, 'movimento antigo não conta');
  const v = throwSpeed([[0, 0, 300], [50, 20, 280], [100, 40, 260]], 100);
  assert.deepEqual([Math.round(v.vx), Math.round(v.vy)], [320, 320], 'para a direita e para cima');
  const max = throwSpeed([[0, 0, 900], [20, 900, 0]], 20);
  assert.deepEqual([max.vx, max.vy], [1100, 1150], 'força máxima');
  const box = { r: 30, floor: 12, width: 390 };
  for (const vx of [-1100, -200, 0, 500, 1100]) {
    let b: Ball = { x: 200, y: 100, vx, vy: 900, rot: 0, t: 0 };
    let top = 0;
    for (let i = 0; i < 60 * 6; i++) {
      b = stepBall(b, 1 / 60, box);
      top = Math.max(top, b.y);
      assert.ok(b.x >= box.r && b.x <= box.width - box.r && b.y >= box.floor, 'dentro do cenário');
    }
    assert.ok(top > 250, 'subiu antes de cair');
    assert.ok(b.y === box.floor && Math.abs(b.vx) < 1 && b.vy === 0, 'parou no chão');
  }
});

test('N2.24 parte 2: a amizade só sobe, tem limite por dia e ensina os truques em ordem', () => {
  const D1 = new Date(2026, 11, 27, 10);
  let r = befriend(defaultBond(), 'gato', false, D1);
  assert.deepEqual([r.gain, friendship(r.bond, 'gato'), r.bond.wishes], [1, 1, 0], 'cuidar vale 1');
  r = befriend(r.bond, 'gato', true, D1);
  assert.deepEqual([r.gain, friendship(r.bond, 'gato'), r.bond.wishes], [5, 6, 1], 'atender o pedido vale 5');
  r = befriend(r.bond, 'gato', true, D1);
  assert.equal(r.learned?.id, 'sentar');
  for (let i = 0; i < 10; i++) r = befriend(r.bond, 'gato', true, D1);
  assert.deepEqual([r.gain, friendship(r.bond, 'gato'), r.bond.wishes], [0, 20, 12], 'no máximo 20 por dia; o pedido ainda conta');
  assert.equal(befriend(r.bond, 'cao', false, D1).gain, 1, 'cada pet tem a sua amizade e o seu limite');
  assert.deepEqual([nextTrick(r.bond, 'gato')?.id, Math.round(trickPct(r.bond, 'gato'))], ['girar', 33]);

  let b = r.bond;
  const learned: string[] = [];
  for (let day = 28; day < 36; day++)
    for (let i = 0; i < 4; i++) {
      const x = befriend(b, 'gato', true, new Date(2026, 11, day, 10));
      assert.ok(friendship(x.bond, 'gato') >= friendship(b, 'gato'), 'nunca desce');
      if (x.learned) learned.push(x.learned.id);
      b = x.bond;
    }
  assert.deepEqual(learned, ['girar', 'patinha', 'morto']);
  assert.deepEqual([knownTricks(b, 'gato').length, nextTrick(b, 'gato'), trickPct(b, 'gato'), knownTricks(b, 'cao').length], [4, undefined, 100, 0]);
});

test('N2.24 parte 2: amizade no backup (valor padrão e dado estranho)', () => {
  assert.deepEqual(normalizeJourney({}).petBond, defaultBond());
  const b = { pts: { gato: 42 }, day: '2026-12-27', today: { gato: 6 }, wishes: 3 };
  assert.deepEqual(normalizeJourney(JSON.parse(JSON.stringify({ petBond: b }))).petBond, b, 'vai e volta igual');
  assert.deepEqual(normalizeBond({ pts: { gato: -5, cao: 'x', lobo: 3.7 }, day: 'ontem', today: [1], wishes: null }), { pts: { lobo: 3 }, day: '', today: {}, wishes: 0 });
});

test('N2.24 parte 2: ele pede o que está mais baixo, sem repetir, e nunca o que não dá para atender', () => {
  const v = { joy: 60, full: 30, rest: 80, clean: 80, at: '' };
  assert.equal(pickWish('quarto', v, true, ''), 'petisco');
  assert.equal(pickWish('quarto', v, false, ''), 'brincar', 'sem fichas, não pede petisco');
  assert.equal(pickWish('quarto', v, true, 'petisco'), 'brincar');
  assert.equal(pickWish('quarto', { ...v, full: 90, clean: 20 }, true, ''), 'banho');
  const full = { joy: 100, full: 100, rest: 100, clean: 100, at: '' };
  for (const place of ['quarto', 'banheiro', 'fora'] as const) assert.equal(pickWish(place, full, true, ''), place === 'fora' ? 'passear' : 'carinho', 'de bem com tudo, pede companhia');
  assert.deepEqual([wishFits('banho', 'banheiro'), wishFits('petisco', 'fora'), answers('bolinha', 'brincar'), answers('petisco', ''), answers('escovar', 'banho')], [true, false, true, false, false]);
});

test('N2.24 parte 2: todos os pets sentam no mesmo tamanho e a patinha encosta no corpo', () => {
  for (const { id } of PETS) {
    const g = petGrid(id);
    const sit = petSit(id);
    assert.deepEqual([sit.length, sit[0].length], [g.length, g[0].length], id);
    assert.ok(sit[sit.length - 1].some(Boolean), `${id}: sentado, encosta no chão`);
    const [x, y] = pawAt(id);
    const paw = petPaw(id);
    let touch = 0;
    paw.forEach((r, j) => r.forEach((c, i) => c && sit[y + j]?.[x + i] && touch++));
    assert.ok(touch >= 3 && touch < 60, `${id}: a patinha toca o peito (${touch})`);
    assert.equal(typeof fallsSideways(id), 'boolean');
  }
});

test('N2.24 parte 2: conquistas do bichinho no Codex', () => {
  const have = (petBond: object) => Object.fromEntries(['truque1', 'truque4', 'pedidos20', 'amigos3'].map((id) => [id, GAME_ACHIEVEMENTS.find((a) => a.id === id)!.have(normalizeJourney({ petBond }))]));
  assert.deepEqual(have({}), { truque1: 0, truque4: 0, pedidos20: 0, amigos3: 0 });
  assert.deepEqual(have({ pts: { gato: 160, cao: 12, lobo: 9 }, wishes: 21 }), { truque1: 1, truque4: 4, pedidos20: 21, amigos3: 2 });
});
