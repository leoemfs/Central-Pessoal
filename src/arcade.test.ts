import test from 'node:test';
import assert from 'node:assert/strict';
import { BODY, DIZZY, HOLES, micePace, miceStep, miceTap, MOUSE_SECONDS, newMice, newRain, RAIN_SECONDS, rainDrop, rainPace, rainStep, type Drop } from './jornada/arcade.ts';
import { fichasFor, finishGame, GAME_ACHIEVEMENTS, GAMES } from './jornada/games.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';
import { normalizeLayout } from './cardLayout.ts';

const W = 206;
const GROUND = 300;
/** Sorteio repetível. */
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const drop = (kind: Drop['kind'], x: number, y = GROUND - 20): Drop => ({ kind, x, y });

test('Chuva: petisco soma, pedra tira 2 (sem ficar negativo), deixa tonto e a seguinte não conta', () => {
  const s = newRain(W);
  s.next = 99;
  s.drops = [drop('coxinha', s.x), drop('estrela', s.x + 5), drop('biscoito', s.x + 80)];
  assert.deepEqual(rainStep(s, 0.01, W, GROUND), ['coxinha', 'estrela'], 'só pega o que está em cima dele');
  assert.equal(s.score, 7);
  s.drops = [drop('pedra', s.x)];
  assert.deepEqual(rainStep(s, 0.01, W, GROUND), ['pedra']);
  assert.equal(s.score, 5);
  assert.equal(s.dizzy, DIZZY);
  const x = s.x;
  s.goal = 20;
  s.drops = [drop('pedra', s.x)];
  assert.deepEqual(rainStep(s, 0.05, W, GROUND), [], 'tonto: a segunda pedra não conta');
  assert.equal(s.x, x, 'tonto: não anda');
  for (let i = 0; i < 22; i++) rainStep(s, 0.05, W, GROUND);
  assert.ok(s.x < x, 'depois de 1 segundo volta a andar');
  assert.equal(s.hits, 1);
  s.score = 1;
  s.safe = 0;
  s.drops = [drop('pedra', s.x)];
  rainStep(s, 0.01, W, GROUND);
  assert.equal(s.score, 0);
});

test('Chuva: o pet não sai da tela, acelera com o tempo e nada cai duas vezes seguidas no mesmo lugar', () => {
  const s = newRain(W);
  s.next = 99;
  s.goal = -500;
  for (let i = 0; i < 40; i++) rainStep(s, 0.05, W, GROUND);
  assert.equal(s.x, BODY.half);
  assert.ok(rainPace(RAIN_SECONDS).speed > rainPace(0).speed && rainPace(RAIN_SECONDS).every < rainPace(0).every);
  const rand = seeded(7);
  let last: number | undefined;
  for (let i = 0; i < 500; i++) {
    const d = rainDrop(i / 12, W, last, rand);
    assert.ok(d.x >= 14 && d.x <= W - 14, `dentro da tela: ${d.x}`);
    if (last !== undefined) assert.ok(Math.abs(d.x - last) >= 26, 'longe da anterior');
    last = d.x;
  }
});

test('Ratinho: tocar vale uma vez só; toca vazia não perde nada; ouriço tira 2', () => {
  const s = newMice();
  assert.equal(miceTap(s, 0), null);
  s.holes[0] = { kind: 'rato', phase: 'fora', left: 1 };
  s.holes[1] = { kind: 'queijo', phase: 'fora', left: 1 };
  s.holes[2] = { kind: 'ourico', phase: 'fora', left: 1 };
  s.holes[3] = { kind: 'rato', phase: 'desce', left: 0.1 };
  assert.equal(miceTap(s, 0), 1);
  assert.equal(miceTap(s, 0), null, 'segundo toque no mesmo não conta');
  assert.equal(miceTap(s, 1), 3);
  assert.equal(miceTap(s, 2), -2);
  assert.equal(miceTap(s, 3), null, 'já desceu');
  assert.deepEqual([s.score, s.caught, s.spikes], [2, 2, 1]);
});

test('Ratinho: numa partida inteira saem bichos bastantes, sem passar do limite nem repetir a toca', () => {
  const s = newMice();
  const rand = seeded(42);
  const seen = { rato: 0, queijo: 0, ourico: 0 };
  let prev = -1;
  while (s.t < MOUSE_SECONDS) {
    const last = s.last;
    miceStep(s, 1 / 60, rand);
    assert.ok(s.holes.filter(Boolean).length <= micePace(MOUSE_SECONDS).most);
    if (s.last !== last) {
      assert.notEqual(s.last, prev);
      prev = s.last;
      seen[s.holes[s.last]!.kind]++;
    }
  }
  assert.equal(s.holes.length, HOLES);
  assert.ok(seen.rato + seen.queijo >= 40, `dá para pegar 30: saíram ${seen.rato + seen.queijo}`);
  assert.ok(seen.ourico >= 5);
});

test('N2.25: fichas, recordes e conquistas dos dois jogos', () => {
  assert.deepEqual([0, 5, 24, 60].map((n) => fichasFor('chuva', n)), [0, 1, 3, 5]);
  assert.deepEqual([0, 5, 20, 60].map((n) => fichasFor('ratinho', n)), [0, 1, 3, 5]);
  let st = finishGame(defaultJourneyState(), 'chuva', 42, 45, '2026-12-27', { chuva_limpa: 0 }).state;
  st = finishGame(st, 'ratinho', 26, 40, '2026-12-27', { ratinho_pegos: 24, ratinho_limpo: 24 }).state;
  const done = GAME_ACHIEVEMENTS.filter((a) => a.have(st) >= a.need).map((a) => a.id);
  assert.deepEqual(done, ['chuva40', 'ouricoAmigo']);
  assert.equal(normalizeJourney(JSON.parse(JSON.stringify(st))).games.records.ratinho_pegos, 24, 'passa pelo backup');
});

test('N2.26: a ordem dos cartões fica como a pessoa deixou e jogo novo entra no fim', () => {
  const cards = GAMES.map((g) => ({ id: g.id, label: g.name }));
  assert.deepEqual(normalizeLayout(cards, undefined).order, GAMES.map((g) => g.id));
  const antes = ['sudoku', 'pulo', 'corrida', 'respira', 'memoria', 'pescaria'];
  assert.deepEqual(normalizeLayout(cards, { order: antes, hidden: [] }).order, [...antes, 'chuva', 'ratinho', 'g2048', 'brilho', 'trio', 'piano']);
});
