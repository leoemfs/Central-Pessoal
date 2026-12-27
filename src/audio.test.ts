import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audioTitle, baseType, clock, nextSpeed, normalizeAudios, pickMime, speedLabel, summarizeWave, WAVE } from './audio.ts';
import { planFiles, referencedFiles } from './attachments.ts';
import { emptyData } from './data.ts';
import { newNote, isBlankNote, transformNote } from './notas.ts';
import { fixJournal, fixNote } from './sanitize.ts';
import { trackChanges } from './sync.ts';
import type { AudioRef } from './types.ts';

const som = (id: string): AudioRef => ({ id, name: '', type: 'audio/webm', size: 10, secs: 42, wave: [] });

test('tempo, título e velocidade', () => {
  assert.equal(clock(42.9), '0:42');
  assert.equal(clock(600), '10:00');
  assert.equal(clock(Infinity), '0:00');
  assert.equal(audioTitle(new Date(2026, 11, 27, 14, 5)), 'Áudio de 27/12, 14:05');
  assert.deepEqual([1, 1.5, 2].map(nextSpeed), [1.5, 2, 1]);
  assert.equal(speedLabel(1.5), '1,5x');
});

test('desenho da voz: sempre 40 riscos, com o mais alto em 100', () => {
  assert.deepEqual(summarizeWave([]), []);
  const curto = summarizeWave([0.1, 0.4]);
  assert.equal(curto.length, WAVE);
  assert.equal(curto[0], 25);
  assert.equal(curto[WAVE - 1], 100);
  assert.equal(Math.max(...summarizeWave(Array.from({ length: 6000 }, (_, i) => i / 9000))), 100);
  assert.deepEqual(new Set(summarizeWave([0, 0, 0])), new Set([0]));
});

test('formato: o primeiro que o aparelho grava, guardado sem o codec', () => {
  assert.equal(pickMime((m) => m === 'audio/mp4'), 'audio/mp4');
  assert.equal(pickMime(() => false), '');
  assert.equal(baseType('audio/webm;codecs=opus'), 'audio/webm');
  assert.equal(baseType('text/html'), 'audio/webm');
});

test('dados antigos: sem áudio vira lista vazia, e o que veio torto não trava', () => {
  assert.deepEqual(fixNote({ id: 'n' }, '2026-12-27T10:00:00.000Z').audios, []);
  assert.deepEqual(fixJournal({ id: 'j' }, '2026-12-27T10:00:00.000Z').audios, []);
  assert.deepEqual(normalizeAudios([null, { id: '' }, { id: 'a', secs: 'x', wave: [50, 'y', 900] }, { id: 'a' }]), [
    { id: 'a', name: '', type: 'audio/webm', size: 0, secs: 0, wave: [50, 0, 100] },
  ]);
});

test('nota só com áudio não é nota vazia', () => {
  assert.equal(isBlankNote(newNote('n', 'nota', '')), true);
  assert.equal(isBlankNote(newNote('n', 'nota', '', { audios: [som('a')] })), false);
});

test('o arquivo vai para o Drive e, com a nota ou o registro apagado, sai dos dois lugares', () => {
  const base = emptyData();
  const note = newNote('n', 'nota', '2026-12-27T10:00:00.000Z', { title: 'Ideia', audios: [som('a')] });
  const com = { ...base, notes: [note], journal: [fixJournal({ id: 'j', audios: [som('b')] }, '2026-12-27T10:00:00.000Z')] };
  assert.deepEqual([...referencedFiles(com)].sort(), ['a', 'b']);
  assert.deepEqual(planFiles(referencedFiles(com), new Set(['a', 'b']), new Set(), com.deleted).upload.sort(), ['a', 'b']);
  const sem = trackChanges(com, { ...com, notes: [], journal: [] }, '2026-12-27T11:00:00.000Z');
  const plan = planFiles(referencedFiles(sem), new Set(['a', 'b']), new Set(['a', 'b']), sem.deleted);
  assert.deepEqual([plan.deleteCloud.sort(), plan.deleteLocal.sort()], [['a', 'b'], ['a', 'b']]);
});

test('transformar a nota guarda o áudio na nota arquivada', () => {
  const d = { ...emptyData(), notes: [newNote('n', 'nota', '', { title: 'Ligar', audios: [som('a')] })] };
  const out = transformNote(d, 'n', { kind: 'tarefa', date: '' }, 't', '2026-12-27T10:00:00.000Z');
  assert.equal(out.notes[0].archived, true);
  assert.ok(referencedFiles(out).has('a'));
});
