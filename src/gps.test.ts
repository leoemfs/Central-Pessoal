import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { recordSession } from './practices.ts';
import { addFix, drawRoute, holdTrack, metersBetween, newTrack, normalizeRoute, slimRoute, startTrack, trackKm, type LatLon, type Track } from './gps.ts';

/** Metros para o norte a partir de um ponto fixo. */
const north = (m: number) => -23.5 + m / 111_195;
const fix = (m: number, s: number, acc = 8) => ({ lat: north(m), lon: -46.6, acc, t: s * 1000 });
/** Anda de `from` a `to` segundos a 1,5 m/s, um ponto a cada 2 s. */
function walk(tr: Track, from: number, to: number, m0 = 0) {
  for (let s = from; s <= to; s += 2) tr = addFix(tr, fix(m0 + (s - from) * 1.5, s));
  return tr;
}

test('distância entre dois pontos', () => {
  assert.ok(Math.abs(metersBetween([0, 0], [0, 1]) - 111_195) < 5);
  assert.equal(metersBetween([-23.5, -46.6], [-23.5, -46.6]), 0);
});

test('soma a caminhada e não conta antes de começar', () => {
  assert.equal(addFix(newTrack(), fix(0, 1)).pieces.length, 0);
  const tr = walk(startTrack(newTrack(), 0), 2, 1002);
  assert.ok(Math.abs(tr.meters - 1500) < 10, String(tr.meters));
  assert.equal(trackKm(tr), 1.5);
  assert.equal(tr.lost, 0);
  assert.equal(tr.pieces.length, 1);
});

test('ignora sinal ruim, saltos impossíveis e o tremor de quem está parado', () => {
  let tr = walk(startTrack(newTrack(), 0), 2, 102);
  const before = tr.meters;
  tr = addFix(tr, fix(170, 104, 60));
  tr = addFix(tr, fix(2000, 105));
  for (let s = 106; s < 200; s += 2) tr = addFix(tr, fix(150 + (s % 4 ? 3 : -3), s));
  assert.ok(Math.abs(tr.meters - before) < 6, String(tr.meters - before));
  assert.equal(tr.lost, 0);
});

test('sem sinal: soma em linha reta, conta o tempo e abre outro pedaço', () => {
  let tr = walk(startTrack(newTrack(), 0), 2, 102);
  tr = walk(tr, 582, 682, 870);
  assert.ok(Math.abs(tr.meters - 1020) < 10, String(tr.meters));
  assert.equal(tr.lost, 480_000);
  assert.equal(tr.estimated, true);
  assert.equal(tr.pieces.length, 2);
  assert.equal(holdTrack(tr, 682_000 + 60_000).lost, 540_000);
});

test('sem nenhum sinal: tudo fica sem medida', () => {
  const tr = holdTrack(startTrack(newTrack(), 0), 300_000);
  assert.equal(tr.lost, 300_000);
  assert.equal(trackKm(tr), null);
  assert.equal(tr.estimated, false);
});

test('pausa: o que andou em pausa não conta, nem vira tempo sem sinal', () => {
  let tr = walk(startTrack(newTrack(), 0), 2, 102);
  tr = holdTrack(tr, 103_000);
  tr = addFix(tr, fix(400, 200));
  tr = walk(startTrack(tr, 400_000), 402, 502, 600);
  assert.ok(Math.abs(tr.meters - 300) < 10, String(tr.meters));
  assert.equal(tr.lost, 0);
  assert.equal(tr.estimated, false);
  assert.equal(tr.pieces.length, 2);
});

test('caminho guardado fica leve e volta igual do backup', () => {
  const long: LatLon[] = Array.from({ length: 5000 }, (_, i) => [north(i * 3), -46.6 + Math.sin(i / 40) / 1000]);
  const slim = slimRoute([long]);
  assert.ok(slim[0].length <= 400 && slim[0].length > 20, String(slim[0].length));
  const s = { type: 'caminhada' as const, sub: '', title: 'Caminhada', minutes: 30, km: 3 };
  const back = (d: unknown) => normalize(JSON.parse(JSON.stringify(d))).sessions[0];
  assert.deepEqual(back(recordSession({ ...s, route: slim }, '2026-12-24')(emptyData())).route, slim);
  assert.equal('route' in back(recordSession(s, '2026-12-24')(emptyData())), false);
  assert.equal(normalizeRoute([[[1, 2], ['x', 3]], 'nada']), null);
});

test('desenho: cabe no quadro, com o trecho sem sinal separado', () => {
  const d = drawRoute([[[0, 0], [0, 0.01]], [[0, 0.02], [0.01, 0.02]]], 300, 150)!;
  assert.equal(d.lines.length, 2);
  assert.equal(d.gaps.length, 1);
  for (const n of [...d.start, ...d.end]) assert.ok(n >= 0 && n <= 300);
  assert.ok(d.end[1] < d.start[1], 'norte para cima');
  assert.equal(drawRoute([[[0, 0]]], 300, 150), null);
});
