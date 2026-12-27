import test from 'node:test';
import assert from 'node:assert/strict';
import { canUndo, move, newBoard, normalize2048, slide, stuck, topTile, undo, type Board, type Dir } from './jornada/g2048.ts';
import { DAILY_MINUTES, end2048, fichas, finishGame, GAME_ACHIEVEMENTS, keep2048, playedToday } from './jornada/games.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';

/** Sorteio repetível. */
const seeded = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646;
const row = (...r: number[]) => [...r, ...Array<number>(12).fill(0)];
const board = (cells: number[], score = 0): Board => ({ cells, score, undos: 3, back: [], won: false });
const DAY = '2026-12-27';

test('2048: junta de duas em duas, a partir da borda, e uma peça nascida agora não junta de novo', () => {
  assert.deepEqual(slide(row(2, 2, 2, 2), 'esquerda')!.cells, row(4, 4, 0, 0));
  assert.deepEqual(slide(row(2, 2, 2, 0), 'esquerda')!.cells, row(4, 2, 0, 0));
  assert.deepEqual(slide(row(2, 2, 2, 0), 'direita')!.cells, row(0, 0, 2, 4));
  assert.deepEqual(slide(row(4, 2, 2, 0), 'esquerda')!.cells, row(4, 4, 0, 0));
  assert.deepEqual(slide(row(2, 0, 0, 2), 'esquerda')!.joined, [0]);
  assert.equal(slide(row(2, 2, 2, 2), 'esquerda')!.gained, 8);
  assert.equal(slide(row(2, 4, 8, 16), 'esquerda'), null, 'nada sai do lugar: não é jogada');
  const col = Array<number>(16).fill(0);
  col[0] = col[8] = 8;
  assert.equal(slide(col, 'baixo')!.cells[12], 16);
  assert.equal(slide(col, 'cima')!.cells[0], 16);
  // Cada peça sabe de onde saiu e aonde chegou (é o que anima a tela).
  assert.deepEqual(slide(row(0, 2, 0, 2), 'esquerda')!.steps, [[1, 0], [3, 0]]);
});

test('2048: cada jogada soma, põe uma peça nova, e 3 desfazer por partida voltam peças e pontos', () => {
  let b = board(row(2, 2, 0, 0));
  const first = b;
  for (const dir of ['esquerda', 'direita', 'baixo', 'cima'] as Dir[]) {
    const before = b.cells.filter(Boolean).length;
    const r = move(b, dir, seeded(7))!;
    assert.equal(r.board.cells.filter(Boolean).length, before - r.joined.length + 1);
    b = r.board;
  }
  assert.equal(b.back.length, 3, 'só guarda o que dá para desfazer');
  for (let i = 0; i < 3; i++) b = undo(b);
  assert.equal(b.undos, 0);
  assert.equal(canUndo(b), false);
  assert.equal(undo(b), b);
  assert.deepEqual(move(b, 'baixo', seeded(3))!.board.back, []);
  const one = undo(move(first, 'esquerda', seeded(7))!.board);
  assert.deepEqual([one.cells, one.score, one.undos], [first.cells, 0, 2]);
});

test('2048: acaba sem jogada, e a coroa avisa uma vez só', () => {
  const full = [2, 4, 2, 4, 4, 2, 4, 2, 2, 4, 2, 4, 4, 2, 4, 2];
  assert.equal(stuck(full), true);
  assert.equal(stuck([...full.slice(0, 15), 4]), false, 'cheio, mas com par');
  assert.equal(stuck(row(2, 4, 8, 16)), false);
  const r = move(board(row(1024, 1024, 0, 0)), 'esquerda', seeded(2))!;
  assert.deepEqual([r.crown, r.board.won, topTile(r.board.cells)], [true, true, 2048]);
  assert.equal(move(r.board, 'direita', seeded(2))!.crown, false, 'segue jogando sem avisar de novo');
  // Partidas inteiras ao acaso: sempre acabam, só com peças válidas.
  for (let n = 1; n <= 20; n++) {
    const rand = seeded(n * 99);
    let b = newBoard(rand);
    assert.equal(b.cells.filter(Boolean).length, 2);
    while (!stuck(b.cells)) b = move(b, (['cima', 'baixo', 'esquerda', 'direita'] as Dir[])[Math.floor(rand() * 4)], rand)?.board ?? b;
    assert.ok(normalize2048(b), 'o tabuleiro final é válido');
  }
});

test('2048: 1 ficha a cada 1.000 pontos, até 5, sem repetir ao desfazer nem ao continuar', () => {
  const cells = row(512, 2, 0, 0);
  let s = keep2048(defaultJourneyState(), board(cells, 990), 60, DAY).state;
  assert.equal(fichas(s), 0);
  s = keep2048(s, board(cells, 2100), 60, DAY).state;
  assert.equal(fichas(s), 2);
  assert.equal(s.games.plays.length, 1, 'a mesma sentada é uma linha só');
  assert.equal(playedToday(s, DAY), 120);
  s = keep2048(s, board(cells, 1900), 0, DAY).state;
  s = keep2048(s, board(cells, 2200), 0, '2026-12-28').state;
  assert.equal(fichas(s), 2, 'desfez e refez, ou voltou no outro dia: os mesmos 2.000 pontos não contam de novo');
  const r = end2048(s, board(cells, 9240), 30, '2026-12-28');
  assert.deepEqual([r.fichas, r.record, fichas(r.state)], [5, true, 5]);
  assert.deepEqual([r.state.games.g2048, r.state.games.records.g2048], [null, 9240]);
  const again = end2048(r.state, board(cells, 3000), 30, '2026-12-28');
  assert.deepEqual([again.fichas, again.record, again.state.games.records.g2048], [3, false, 9240]);
  const won = (st: typeof s) => GAME_ACHIEVEMENTS.filter((a) => a.have(st) >= a.need).map((a) => a.id);
  assert.deepEqual(won(s), ['soma512'], 'a conquista vale com a partida ainda no meio');
  assert.deepEqual(won(keep2048(s, board(row(2048, 2, 0, 0), 1), 0, DAY).state), ['soma512', 'coroa2048']);
});

test('2048: depois dos 30 minutos do dia não dá fichas, e o tempo longo não se perde ao reabrir o app', () => {
  let s = defaultJourneyState();
  for (let i = 0; i < 3; i++) s = finishGame(s, 'corrida', 10, 600, DAY).state;
  const before = fichas(s);
  s = keep2048(s, board(row(64, 2, 0, 0), 3000), 60, DAY).state;
  assert.equal(fichas(s), before);
  s = keep2048(s, board(row(64, 2, 0, 0), 4000), 60, '2026-12-28').state;
  assert.equal(fichas(s), before + 1, 'no dia seguinte, só os pontos novos');
  let long = defaultJourneyState();
  for (let i = 0; i < 40; i++) long = keep2048(long, board(row(64, 2, 0, 0), 100), 50, DAY).state;
  assert.equal(playedToday(normalizeJourney(long), DAY), 2000);
  assert.ok(playedToday(long, DAY) > DAILY_MINUTES * 60);
});

test('2048: a partida guardada volta igual do backup, e tabuleiro estragado vira nenhuma', () => {
  const b = move(move(newBoard(seeded(5)), 'esquerda', seeded(6))?.board ?? newBoard(seeded(5)), 'baixo', seeded(8))!.board;
  const s = keep2048(defaultJourneyState(), b, 20, DAY).state;
  assert.deepEqual(normalizeJourney(JSON.parse(JSON.stringify(s))).games.g2048, s.games.g2048);
  for (const bad of [undefined, null, {}, { cells: [2, 4] }, { cells: row(3, 0, 0, 0) }, { cells: row(0, 0, 0, 0) }, { cells: 'x' }]) assert.equal(normalize2048(bad), null);
  const fixed = normalize2048({ cells: row(2, 0, 0, 0), undos: 99, back: [{ cells: [1] }, null], score: -5, paid: 80 })!;
  assert.deepEqual([fixed.undos, fixed.back, fixed.score, fixed.paid, fixed.won], [3, [], 0, 5, false]);
});
