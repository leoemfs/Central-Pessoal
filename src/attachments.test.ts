import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attachKind, jpegName, normalizeFiles, planFiles, referencedFiles } from './attachments.ts';
import { isBlankJob, isBlankMeeting, newJob, newMeeting, nextMeeting } from './carreira.ts';
import { emptyData, normalize } from './data.ts';
import { newPage } from './estudos.ts';
import { trackChanges } from './sync.ts';
import type { AppData, JournalEntry } from './types.ts';

const entry = (id: string, photos: string[]): JournalEntry => ({
  id, createdAt: '2026-11-11T10:00:00.000Z', title: 'Dia', summary: '', content: '', tag: '', updatedAt: '',
  photos: photos.map((p) => ({ id: p, type: 'image/jpeg', w: 10, h: 10 })),
});
const S = (...x: string[]) => new Set(x);

test('fotos usadas pelos registros do Diário', () => {
  const d: AppData = { ...emptyData(), journal: [entry('e1', ['f1', 'f2']), entry('e2', ['f3'])] };
  assert.deepEqual([...referencedFiles(d)].sort(), ['f1', 'f2', 'f3']);
});

test('plano: sobe o que falta na nuvem, baixa o que falta no aparelho', () => {
  const p = planFiles(S('a', 'b', 'c'), S('a', 'b'), S('b', 'c'), {});
  assert.deepEqual(p.upload, ['a']);
  assert.deepEqual(p.download, ['c']);
  assert.deepEqual(p.deleteCloud, []);
  assert.deepEqual(p.deleteLocal, []);
});

test('plano: só apaga o que foi excluído (arquivo novo de outro aparelho fica)', () => {
  const p = planFiles(S(), S('velha', 'nova'), S('velha', 'nova'), { velha: 'T' });
  assert.deepEqual(p.deleteCloud, ['velha']);
  assert.deepEqual(p.deleteLocal, ['velha']);
});

test('tirar a foto ou excluir o registro entra nas exclusões', () => {
  const a: AppData = { ...emptyData(), journal: [entry('e1', ['f1', 'f2'])] };
  const semFoto = trackChanges(a, { ...a, journal: [entry('e1', ['f1'])] }, 'T1');
  assert.ok('f2' in semFoto.deleted);
  const semRegistro = trackChanges(semFoto, { ...semFoto, journal: [] }, 'T2');
  assert.ok('f1' in semRegistro.deleted && 'e1' in semRegistro.deleted);
});

// ---------- N9.3b: anexos ----------

const file = (id: string) => ({ id, name: `${id}.pdf`, type: 'application/pdf', size: 10 });
function comAnexos(): AppData {
  const d = emptyData();
  const now = '2026-12-22T10:00:00.000Z';
  const page = { ...newPage('Junções', null, null, now), files: [file('pg')] };
  return {
    ...d,
    study: { ...d.study, notebooks: [{ id: 'n1', name: 'SQL', desc: '', trackId: null, pages: [page], log: [], createdAt: now, updatedAt: now }] },
    career: { ...d.career, meetings: [{ ...newMeeting('m1', '2026-12-22'), title: 'Avanços', repeatDays: 7, files: [file('sl')] }], jobs: [{ ...newJob('j1', '2026-12-22', now), role: 'Analista', files: [file('cv')] }] },
  };
}

test('anexos de Estudos, reuniões e vagas contam como usados, e continuam depois do normalize', () => {
  const d = comAnexos();
  assert.deepEqual([...referencedFiles(d)].sort(), ['cv', 'pg', 'sl']);
  const back = normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual([...referencedFiles(back)].sort(), ['cv', 'pg', 'sl']);
  assert.deepEqual(back.career.jobs[0].files, [file('cv')]);
});

test('tirar um anexo, ou excluir a vaga ou o notebook, entra nas exclusões', () => {
  const d = comAnexos();
  const semSlides = trackChanges(d, { ...d, career: { ...d.career, meetings: d.career.meetings.map((m) => ({ ...m, files: [] })) } }, 'T1');
  assert.ok('sl' in semSlides.deleted && !('m1' in semSlides.deleted));
  const semNada = trackChanges(semSlides, { ...semSlides, career: { ...semSlides.career, jobs: [] }, study: { ...semSlides.study, notebooks: [] } }, 'T2');
  assert.ok('cv' in semNada.deleted && 'pg' in semNada.deleted);
});

test('próxima reunião da série não leva os arquivos; ficha só com arquivo não é vazia', () => {
  const m = comAnexos().career.meetings[0];
  assert.deepEqual(nextMeeting(m, 'm2')?.files, []);
  assert.equal(isBlankMeeting({ ...newMeeting('x', '2026-12-22'), files: [file('a')] }), false);
  assert.equal(isBlankJob({ ...newJob('x', '2026-12-22', ''), files: [file('a')] }), false);
});

test('tipos aceitos, nome da imagem e dados estranhos', () => {
  assert.equal(attachKind('CV.PDF'), 'pdf');
  assert.equal(attachKind('foto.png', 'image/png'), 'image');
  assert.equal(attachKind('slides.pptx', 'application/vnd.ms-powerpoint'), null);
  assert.equal(jpegName('Esquema v1.2.png'), 'Esquema v1.2.jpg');
  assert.deepEqual(normalizeFiles(undefined), []);
  assert.deepEqual(normalizeFiles([null, { id: '' }, { id: 'a' }, { id: 'a' }]), [{ id: 'a', name: 'Imagem.jpg', type: 'image/jpeg', size: 0 }]);
});
