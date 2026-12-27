import test from 'node:test';
import assert from 'node:assert/strict';
import { GLOW_LEAD, glowNext, glowPace, glowShow, glowTap, newGlow } from './jornada/brilho.ts';
import { newRun, runJump, runStep } from './jornada/corrida.ts';
import { fichasFor, finishGame, GAME_ACHIEVEMENTS, GAMES } from './jornada/games.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';
import { COLS, lines, near, newGems, ROWS, trioMoves, trioShuffle, trioSwap, type Gem } from './jornada/trio.ts';

/** Sorteio repetível. */
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const board = (rows: string[]): Gem[] => [...rows.join('')].map((c, key) => ({ key: key + 1000, gem: Number(c) }));

test('Siga o brilho: começa com 2, cresce de 1 em 1 e nunca acende o mesmo 3 vezes seguidas', () => {
  const s = newGlow(seeded(3));
  assert.equal(s.seq.length, 2);
  for (let i = 0; i < 400; i++) glowNext(s, seeded(i * 97 + 5));
  assert.equal(s.seq.length, 402);
  assert.ok(s.seq.every((v, i) => v >= 0 && v < 4 && !(i > 1 && v === s.seq[i - 1] && v === s.seq[i - 2])));
});

test('Siga o brilho: o primeiro erro repete a sequência, o segundo acaba; "sem errar" para no primeiro erro', () => {
  const s = newGlow(() => 0);
  s.seq = [0, 1];
  assert.equal(glowTap(s, 0), 'certo');
  assert.equal(glowTap(s, 1), 'completou');
  assert.deepEqual([s.score, s.clean], [2, 2]);
  s.seq = [0, 1, 2];
  s.at = 0;
  glowTap(s, 0);
  assert.equal(glowTap(s, 3), 'errou');
  assert.equal(s.at, 0, 'recomeça do primeiro');
  for (const i of [0, 1, 2]) glowTap(s, i);
  assert.deepEqual([s.score, s.clean], [3, 2]);
  s.at = 0;
  assert.equal(glowTap(s, 3), 'fim');
  assert.equal(s.score, 3);
});

test('Siga o brilho: apaga entre um cristal e outro, acelera e avisa quando acaba', () => {
  const { on, gap } = glowPace(3);
  assert.equal(glowShow(3, 0), -1);
  assert.equal(glowShow(3, GLOW_LEAD + 0.01), 0);
  assert.equal(glowShow(3, GLOW_LEAD + on + gap / 2), -1);
  assert.equal(glowShow(3, GLOW_LEAD + on + gap + 0.01), 1);
  assert.equal(glowShow(3, GLOW_LEAD + 3 * (on + gap) + 0.01), null);
  assert.ok(glowPace(12).on < glowPace(2).on && glowPace(12).on > 0.2);
  assert.deepEqual(glowPace(40), glowPace(12));
});

const CALM = ['012340', '123401', '234012', '340123', '401234', '012340', '123401'];

test('Trio: o tabuleiro novo não vem com nada junto e sempre tem troca; embaralhar usa as mesmas pedras', () => {
  for (let n = 1; n < 40; n++) {
    const cells = newGems(seeded(n));
    assert.equal(cells.length, COLS * ROWS);
    assert.equal(lines(cells).length, 0);
    assert.ok(trioMoves(cells).length);
  }
  assert.equal(trioMoves(board(CALM)).length, 0, 'este não tem nenhuma troca');
  const mixed = trioShuffle(board(CALM), seeded(9));
  assert.ok(trioMoves(mixed).length && !lines(mixed).length);
  assert.deepEqual(mixed.map((g) => g.key).sort(), board(CALM).map((g) => g.key).sort());
});

test('Trio: troca sem juntar não vale; só vizinhas trocam; 3, 4 e 5 iguais', () => {
  assert.equal(trioSwap(board(CALM), 0, 1), null);
  assert.equal(trioSwap(board(CALM), 0, 2), null);
  assert.ok(near(0, 1) && near(0, COLS) && !near(COLS - 1, COLS), 'o fim de uma linha não é vizinho do começo da outra');
  const first = (rows: string[], a: number, b: number) => trioSwap(board(rows), a, b, seeded(4))![0];
  const three = first(['001234', '230123', ...CALM.slice(2)], 2, 8);
  assert.deepEqual([three.gone.sort(), three.points, three.chain], [[0, 1, 2], 30, 1]);
  assert.equal(first(['001034', '230123', ...CALM.slice(2)], 2, 8).points, 80);
  assert.equal(first(['001004', '230123', ...CALM.slice(2)], 2, 8).points, 150);
});

test('Trio: as pedras caem sem trocar de coluna, as novas entram por cima e a cadeia multiplica', () => {
  const rand = seeded(21);
  let cells = newGems(rand);
  let longest = 0;
  for (let n = 0; n < 60; n++) {
    const [a, b] = trioMoves(cells)[0] ?? [0, 0];
    if (a === b) {
      cells = newGems(rand);
      continue;
    }
    const steps = trioSwap(cells, a, b, rand)!;
    steps.forEach((s, i) => {
      assert.equal(s.chain, i + 1);
      assert.equal(s.points % (s.chain * 10), 0);
      assert.equal(new Set(s.cells.map((g) => g.key)).size, COLS * ROWS, 'nenhuma pedra repetida');
      if (i) {
        const was = new Map(steps[i - 1].cells.map((g, at) => [g.key, at]));
        s.cells.forEach((g, at) => was.has(g.key) && assert.ok(was.get(g.key)! % COLS === at % COLS && was.get(g.key)! <= at));
      }
    });
    longest = Math.max(longest, steps.length);
    cells = steps.at(-1)!.cells;
    assert.equal(lines(cells).length, 0, 'só para quando nada mais junta');
  }
  assert.ok(longest > 1);
});

test('Fichas, recordes e as 4 conquistas; nada depende da lista de partidas (C39)', () => {
  assert.deepEqual([0, 2, 5, 10, 30].map((n) => fichasFor('brilho', n)), [0, 1, 2, 5, 5]);
  assert.deepEqual([590, 600, 2000, 3000, 9000].map((n) => fichasFor('trio', n)), [0, 1, 3, 5, 5]);
  assert.ok(['brilho', 'trio'].every((id) => GAMES.some((g) => g.id === id && g.ready)));
  let s = defaultJourneyState();
  s = finishGame(s, 'brilho', 11, 90, '2026-12-27', { brilho_limpo: 10 }).state;
  s = finishGame(s, 'trio', 3010, 120, '2026-12-27', { trio_cadeia: 5 }).state;
  s = finishGame(s, 'trio', 900, 120, '2026-12-27', { trio_cadeia: 2 }).state;
  s = normalizeJourney(JSON.parse(JSON.stringify({ ...s, games: { ...s.games, plays: [] } })));
  const done = GAME_ACHIEVEMENTS.filter((a) => a.have(s) >= a.need).map((a) => a.id);
  assert.deepEqual(done.sort(), ['brilho8', 'brilhoLimpo', 'trio3000', 'trioCadeia']);
  // Depois dos 30 minutos do dia: recorde sim, ficha não.
  for (let i = 0; i < 3; i++) s = finishGame(s, 'trio', 600, 600, '2026-12-28').state;
  const late = finishGame(s, 'trio', 5000, 60, '2026-12-28');
  assert.deepEqual([late.fichas, late.record], [0, true]);
});

test('Corrida: mesma distância e mesmo pulo em 60, 90 e 120 Hz', () => {
  const play = (hz: number) => {
    const r = newRun();
    let top = 0;
    let air = 0;
    for (let i = 0; i < hz * 10; i++) {
      if (i === hz) runJump(r);
      runStep(r, 1 / hz);
      top = Math.min(top, r.y);
      if (r.y < 0) air += 1 / hz;
    }
    return { dist: r.dist, top, air };
  };
  const base = play(60);
  assert.ok(base.dist > 2700 && base.dist < 2900, `10 s: ${base.dist}`);
  assert.ok(base.top < -95 && base.top > -105, `altura do pulo: ${base.top}`);
  for (const hz of [90, 120]) {
    const r = play(hz);
    assert.ok(Math.abs(r.dist - base.dist) < 5 && Math.abs(r.top - base.top) < 1 && Math.abs(r.air - base.air) < 0.03, `${hz} Hz`);
  }
});
