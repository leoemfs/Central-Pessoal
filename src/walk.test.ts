import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { linkMatches, recordSession, STRETCH, WARMUP } from './practices.ts';
import { FIGURES, stretchFigure } from './bonecos.ts';
import { defaultWalkPrefs, jogStats, normalizeWalkPrefs, pace, parseKm, phaseAt, withGps } from './walk.ts';

test('com trote: troca de caminhar para trotar no tempo certo e repete', () => {
  assert.deepEqual(phaseAt(0, 2, 1), { jog: false, left: 120, index: 0 });
  assert.deepEqual(phaseAt(119, 2, 1), { jog: false, left: 1, index: 0 });
  assert.deepEqual(phaseAt(120, 2, 1), { jog: true, left: 60, index: 1 });
  assert.deepEqual(phaseAt(180, 2, 1), { jog: false, left: 120, index: 2 });
  assert.deepEqual(phaseAt(300, 2, 1), { jog: true, left: 60, index: 3 });
});

test('conta os trechos e o tempo de trote', () => {
  assert.deepEqual(jogStats(100, 2, 1), { rounds: 0, seconds: 0 });
  assert.deepEqual(jogStats(150, 2, 1), { rounds: 1, seconds: 30 });
  assert.deepEqual(jogStats(180, 2, 1), { rounds: 1, seconds: 60 });
  assert.deepEqual(jogStats(1800, 2, 1), { rounds: 10, seconds: 600 });
});

test('distância digitada e ritmo', () => {
  assert.equal(parseKm('2,5'), 2.5);
  assert.equal(parseKm(' 3.18 '), 3.18);
  for (const t of ['', '0', 'abc', '1,2,3', '-2']) assert.equal(parseKm(t), null, t);
  assert.equal(pace(1800, 3), '10:00');
  assert.equal(pace(1000, 3), '5:33');
  assert.equal(pace(1800, null), null);
});

test('escolhas lembradas: dados antigos ganham o padrão e valores estranhos são corrigidos', () => {
  assert.deepEqual(normalize({}).settings.walkPrefs, defaultWalkPrefs());
  assert.deepEqual(normalizeWalkPrefs({ mode: 'voar', walk: 9, jog: 1, goal: 7 }), defaultWalkPrefs());
  const p = { mode: 'trote', walk: 4, jog: 2, goal: 0, warmup: false, gps: true, goalKm: 3, saveRoute: true };
  assert.deepEqual(normalize(JSON.parse(JSON.stringify({ settings: { walkPrefs: p } }))).settings.walkPrefs, p);
  assert.equal(normalizeWalkPrefs({ ...p, gps: false }).goalKm, 0, 'meta em km só com GPS');
  assert.equal(normalizeWalkPrefs({ ...p, goal: 30 }).goalKm, 0, 'uma meta só');
});

test('sessão com trote guarda os intervalos e continua ligada ao hábito de caminhada', () => {
  const d = recordSession({ type: 'caminhada', sub: 'trote', title: 'Caminhada com trote', minutes: 30, intervals: { walk: 2, jog: 1, rounds: 10 } }, '2026-12-24')(emptyData());
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).sessions[0].intervals, { walk: 2, jog: 1, rounds: 10 });
  assert.equal(linkMatches('caminhada', 'caminhada', 'trote'), true);
});

test('aquecimento de 3 minutos, com boneco próprio em cada movimento', () => {
  assert.equal(WARMUP.moves.reduce((a, m) => a + m[1], 0), 180);
  for (const m of [...WARMUP.moves, ...STRETCH['depois-caminhada'].moves]) {
    assert.ok(FIGURES[stretchFigure(m[0])], m[0]);
    if (!m[0].startsWith('Respirar')) assert.notEqual(stretchFigure(m[0]), 'respirar', m[0]);
  }
});

test('E98 parte 4: desligar o GPS (na tela ou nas Configurações) tira a meta em km e mantém o resto', () => {
  const p = { ...defaultWalkPrefs(), gps: true, goal: 0, goalKm: 5, saveRoute: true, warmup: false };
  const off = withGps(p, false);
  assert.deepEqual(off, { ...p, gps: false, goalKm: 0 });
  assert.deepEqual(normalizeWalkPrefs(off), off);
});
