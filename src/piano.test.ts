import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fichasFor, finishGame, GAME_ACHIEVEMENTS, GAMES } from './jornada/games.ts';
import { LANES, newPiano, PIANO_LOCK, pianoLane, pianoNote, pianoRow, pianoSpeed, pianoStep, pianoTap, SONGS } from './jornada/piano.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';
import { CRYSTAL_NOTES, noteHz, noteNumber } from './jornada/som.ts';

const hit = (s: ReturnType<typeof newPiano>) => pianoTap(s, pianoLane(s, s.at));
const wrong = (s: ReturnType<typeof newPiano>) => pianoTap(s, (pianoLane(s, s.at) + 1) % LANES);

test('Notas: número e frequência certos; os 4 cristais têm notas diferentes', () => {
  assert.deepEqual(['C4', 'A4', 'D#5', 'E2'].map(noteNumber), [60, 69, 75, 40]);
  assert.equal(noteHz(69), 440);
  assert.equal(Math.round(noteHz(60)), 262);
  assert.throws(() => noteNumber('H4'));
  assert.equal(new Set(CRYSTAL_NOTES).size, 4);
});

test('Músicas: começo conhecido, tamanho certo e notas que o celular consegue tocar', () => {
  const name = (n: number) => ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][n % 12];
  const start = (i: number, n: number) => SONGS[i].notes.slice(0, n).map((x) => name(x.notes[0])).join(' ');
  assert.equal(start(0, 14), 'C C G G A A G F F E E D D C');
  assert.equal(start(1, 14), 'E E F G G F E D C C D E E D');
  assert.equal(start(2, 14), 'E D# E D# E B D C A E A C E A');
  assert.deepEqual(SONGS.map((s) => s.notes.length), [42, 57, 93]);
  assert.deepEqual(SONGS.slice(0, 2).map((s) => s.length), [48, 64], '12 e 16 compassos de 4');
  for (const s of SONGS) {
    for (const n of s.notes) assert.ok(n.beats >= 1 && n.beats <= 3 && n.notes.every((x) => x >= 40 && x <= 84), s.id);
    assert.ok(s.notes.at(-1)!.beats > 1, `${s.id}: respiro antes de recomeçar`);
  }
});

test('Teclas: a mesma coluna nunca vem 3 vezes seguidas; nota comprida deixa linha vazia', () => {
  const s = newPiano('brilha');
  pianoLane(s, 400);
  assert.ok(s.lanes.every((l, i) => l >= 0 && l < LANES && !(i > 1 && l === s.lanes[i - 1] && l === s.lanes[i - 2])));
  assert.deepEqual([5, 6, 7].map((n) => pianoRow(s, n)), [5, 6, 8]);
  assert.equal(pianoRow(s, 42), 48, 'a segunda volta continua de onde parou');
  assert.equal(pianoNote(s, 42), pianoNote(s, 0));
});

test('Espera o primeiro toque; depois desce, mais rápido a cada tecla e a cada volta', () => {
  const s = newPiano('ode');
  for (let i = 0; i < 100; i++) assert.equal(pianoStep(s, 0.05), null);
  assert.equal(s.pos, -1, 'parado, a primeira tecla fica à vista');
  assert.equal(hit(s), 'certo');
  pianoStep(s, 0.05);
  assert.ok(s.pos > -1);
  assert.ok(pianoSpeed(s, 10) > pianoSpeed(s, 1));
  assert.ok(pianoSpeed(s, 57) - pianoSpeed(s, 56) > 0.25);
  assert.equal(pianoSpeed(s, 5000), 7);
});

test('Mesma descida em 60 e 120 Hz', () => {
  const run = (hz: number) => {
    const s = newPiano('brilha');
    hit(s);
    for (let i = 0; i < hz; i++) pianoStep(s, 1 / hz);
    return s.pos;
  };
  assert.ok(Math.abs(run(60) - run(120)) < 1e-9);
});

test('Erro: o primeiro para o piano e espera; toque no embalo não conta; o segundo acaba', () => {
  const s = newPiano('brilha');
  hit(s);
  assert.equal(wrong(s), 'errou');
  assert.equal(wrong(s), null, 'no embalo do erro, não conta');
  assert.equal(s.misses, 1);
  for (let t = 0; t < PIANO_LOCK + 0.1; t += 0.05) pianoStep(s, 0.05);
  const { pos } = s;
  pianoStep(s, 1);
  assert.ok(s.pos <= pos, 'parado até tocar na certa');
  assert.equal(hit(s), 'certo');
  assert.equal(s.at, 2);
  assert.equal(wrong(s), 'fim');
});

test('Deixar passar é erro, e a tecla volta a aparecer', () => {
  const s = newPiano('brilha');
  hit(s);
  let r = null;
  for (let i = 0; i < 200 && !r; i++) r = pianoStep(s, 0.05);
  assert.equal(r, 'errou');
  for (let i = 0; i < 20; i++) pianoStep(s, 0.05);
  assert.ok(Math.abs(pianoRow(s, 1) - s.pos - 1) < 0.01);
  assert.equal(hit(s), 'certo');
});

test('Tecla ainda fora da tela não conta o toque', () => {
  const s = newPiano('elise');
  assert.equal(pianoTap(s, (pianoLane(s, 0) + 1) % LANES, 1), null);
  assert.equal(s.misses, 0);
});

test('Recital: só a volta inteira sem errar; depois de um erro, a volta seguinte ainda vale', () => {
  const s = newPiano('brilha');
  for (let i = 0; i < 41; i++) assert.equal(hit(s), 'certo');
  wrong(s);
  s.lock = 0;
  assert.equal(hit(s), 'musica');
  assert.equal(s.clean, 0);
  for (let i = 0; i < 42; i++) hit(s);
  assert.equal(s.clean, 1);
  assert.equal(s.at, 84);
});

test('Fichas, conquistas e o silenciar passam pelo backup', () => {
  assert.deepEqual([0, 24, 25, 100, 400].map((n) => fichasFor('piano', n)), [0, 0, 1, 4, 5]);
  assert.ok(GAMES.some((g) => g.id === 'piano' && g.ready));
  let s = finishGame(defaultJourneyState(), 'piano', 104, 60, '2026-12-28', { piano_limpo: 2 }).state;
  s = normalizeJourney(JSON.parse(JSON.stringify({ ...s, games: { ...s.games, mute: true } })));
  assert.deepEqual(GAME_ACHIEVEMENTS.filter((a) => a.have(s) >= a.need).map((a) => a.id), ['piano100', 'pianoRecital']);
  assert.equal(s.games.mute, true);
  assert.equal(normalizeJourney({ games: { records: {} } }).games.mute, false, 'backup antigo: com som');
});
