import { test } from 'node:test';
import assert from 'node:assert/strict';
import { audioName, audioTime, BARS, nextRate, normalizeAudios, peaksOf, pickMime, rateLabel, relogio } from './audios.ts';
import { planFiles, referencedFiles } from './attachments.ts';
import { emptyData, normalize } from './data.ts';
import { newPage } from './estudos.ts';
import { onlyInJournal } from './mood.ts';
import { isBlankNote, newNote, switchKind, transformNote } from './notas.ts';
import { trackChanges } from './sync.ts';
import type { AppData, AudioRef, JournalEntry } from './types.ts';

const NOW = '2026-12-27T21:14:00.000Z';
const audio = (id: string, secs = 84): AudioRef => ({ id, name: `Áudio ${id}`, type: 'audio/webm', size: 1000, secs, peaks: '0123456789' });
const entry = (audios: AudioRef[]): JournalEntry => ({ id: 'e1', createdAt: NOW, title: 'Dia', summary: '', content: '', tag: '', photos: [], audios, updatedAt: NOW });
function comAudios(): AppData {
  const d = emptyData();
  const page = { ...newPage('PROCV', null, null, NOW), audios: [audio('pg')] };
  return {
    ...d,
    notes: [newNote('n1', 'nota', NOW, { title: 'Viagem', audios: [audio('nt')] })],
    journal: [entry([audio('di')])],
    study: { ...d.study, notebooks: [{ id: 'nb', name: 'Excel', desc: '', trackId: null, pages: [page], log: [], createdAt: NOW, updatedAt: NOW }] },
  };
}

test('relógio, velocidade e título sugerido', () => {
  assert.deepEqual([0, 7.9, 84, 600].map(relogio), ['0:00', '0:07', '1:24', '10:00']);
  assert.equal(relogio(Infinity), '0:00');
  assert.deepEqual([1, 1.5, 2].map(nextRate), [1.5, 2, 1]);
  assert.deepEqual([1, 1.5, 2].map(rateLabel), ['1x', '1,5x', '2x']);
  assert.equal(audioName(new Date(2026, 11, 27, 21, 4)), 'Áudio de domingo, 27/12, 21:04');
});

test('onda: sempre o mesmo número de barrinhas, com o mais alto em 9', () => {
  assert.equal(peaksOf([]), '0'.repeat(BARS));
  assert.equal(peaksOf([0, 0, 0], 3), '000');
  assert.equal(peaksOf([0.01, 0.02], 2), '59');
  assert.equal(peaksOf([0, 0.1, 0.2, 0.05], 2), '59');
  for (const n of [1, 7, 40, 6000]) assert.match(peaksOf(Array.from({ length: n }, (_, i) => (i % 9) / 9)), /^\d{40}$/);
});

test('formato: webm quando dá, mp4 no iPhone, ou o que o navegador escolher', () => {
  assert.equal(pickMime(() => true), 'audio/webm;codecs=opus');
  assert.equal(pickMime((t) => t === 'audio/mp4'), 'audio/mp4');
  assert.equal(pickMime(() => false), '');
});

test('dados antigos ou estragados: sem áudio vira lista vazia, e o que falta ganha padrão', () => {
  assert.deepEqual(normalizeAudios(undefined), []);
  assert.deepEqual(normalizeAudios([null, { name: 'x' }, { id: 'a', type: 'text/html', secs: -3, peaks: 'abc' }, { id: 'a' }]), [{ id: 'a', name: 'Áudio', type: 'audio/webm', size: 0, secs: 0, peaks: '' }]);
  const d = normalize({ notes: [{ id: 'n', title: 'Velha' }], journal: [{ id: 'j', createdAt: NOW }] });
  assert.deepEqual([d.notes[0].audios, d.journal[0].audios], [[], []]);
});

test('os áudios de notas, Diário e notebooks continuam depois do normalize e vão para o Drive', () => {
  const d = normalize(JSON.parse(JSON.stringify(comAudios())));
  assert.deepEqual(d.notes[0].audios, [audio('nt')]);
  assert.deepEqual(d.journal[0].audios, [audio('di')]);
  assert.deepEqual(d.study.notebooks[0].pages[0].audios, [audio('pg')]);
  assert.deepEqual([...referencedFiles(d)].sort(), ['di', 'nt', 'pg']);
  assert.deepEqual(planFiles(referencedFiles(d), new Set(['nt', 'di', 'pg']), new Set(), {}).upload.sort(), ['di', 'nt', 'pg']);
});

test('tirar o áudio ou excluir a nota apaga o arquivo nos dois lugares', () => {
  const d = comAudios();
  const sem = trackChanges(d, { ...d, notes: [], journal: [entry([])] }, 'T1');
  assert.ok('nt' in sem.deleted && 'di' in sem.deleted && !('pg' in sem.deleted));
  const all = new Set(['nt', 'di', 'pg']);
  const plan = planFiles(referencedFiles(sem), all, all, sem.deleted);
  assert.deepEqual([plan.deleteCloud.sort(), plan.deleteLocal.sort()], [['di', 'nt'], ['di', 'nt']]);
});

test('nota só com áudio não é nota vazia, e o áudio fica nela ao virar ideia ou tarefa', () => {
  const n = newNote('n1', 'nota', NOW, { audios: [audio('a')] });
  assert.equal(isBlankNote(n), false);
  assert.equal(isBlankNote({ ...n, audios: [] }), true);
  assert.deepEqual(switchKind(n, NOW).audios, [audio('a')]);
  const out = transformNote({ ...emptyData(), notes: [{ ...n, title: 'Ligar' }] }, 'n1', { kind: 'tarefa' }, 't1', NOW);
  assert.deepEqual(out.notes[0].audios, [audio('a')]);
});

test('registro do humor com áudio só se edita no Diário', () => {
  const moods = { '2026-12-27': { journalId: 'e1' } } as unknown as AppData['moods'];
  assert.equal(onlyInJournal({ moods, journal: [entry([audio('a')])] }, '2026-12-27'), true);
  assert.equal(onlyInJournal({ moods, journal: [entry([])] }, '2026-12-27'), false);
});

test('etiqueta da lista soma os áudios', () => {
  assert.equal(audioTime(), '');
  assert.equal(audioTime([]), '');
  assert.equal(audioTime([audio('a', 84), audio('b', 40)]), '2:04');
});
