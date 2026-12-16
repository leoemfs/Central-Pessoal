import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyAttrs, studyDone, studyGoing, studyWeek, studyWeekBonus } from './estudosJornada.ts';
import { emptyStudy, newPage, normalizeStudy, setTopicStatus } from './estudos.ts';
import { answerIn, restoreQuestion } from './revisar.ts';
import type { StudyData, StudyQuestion } from './types.ts';

const NOW = '2026-12-16T10:00:00.000Z';
// Segunda-feira 14/12/2026.
const MON = '2026-12-14';

/** Curso "x" com uma trilha de 2 tópicos, notebook do curso e um ciclo. */
function course(): StudyData {
  const s = emptyStudy();
  const track = { id: 'pk-x-tr-a', themeId: 'th', name: 'Trilha A', desc: '', topics: [{ id: 'pk-x-t1', name: 'Um' }, { id: 'pk-x-t2', name: 'Dois' }] };
  const tp = { ...newPage('Trilha A', null, null, NOW), id: 'pk-x-pg-a' };
  const p1 = { ...newPage('Um', 'pk-x-t1', tp.id, NOW), id: 'p1' };
  const p2 = { ...newPage('Dois', 'pk-x-t2', tp.id, NOW), id: 'p2' };
  const cycle = { id: 'c', name: 'A', trackId: track.id, topics: track.topics.map((t) => ({ id: t.id, status: 'afazer' as const, doneAt: null })), notebookId: 'pk-x-nb', startedAt: MON, finishedAt: null, pausedAt: null, createdAt: NOW };
  return {
    ...s,
    tracks: [track as StudyData['tracks'][number]],
    cycles: [cycle],
    notebooks: [{ id: 'pk-x-nb', name: 'Curso X', desc: '', trackId: null, pages: [tp, p1, p2], log: [], createdAt: NOW, updatedAt: NOW }],
    packs: [{ id: 'x', name: 'Curso X', importedAt: NOW, parts: 1, project: null }],
  };
}

const done = (s: StudyData, topic: string, day: string): StudyData => ({ ...s, cycles: s.cycles.map((c) => setTopicStatus(c, topic, 'feito', day)) });
const page = (s: StudyData, id: string, patch: object): StudyData => ({ ...s, notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => (p.id === id ? { ...p, ...patch } : p)) })) });

test('tópico concluído só vale com explicação (INT +2 no dia em que foi concluído)', () => {
  let s = done(course(), 'pk-x-t1', '2026-12-15');
  assert.deepEqual(studyAttrs(s, '0000-01-01', '2026-12-31'), { INT: 0, SAB: 0, DIS: 0 });
  s = page(s, 'p1', { explain: 'Procura e devolve.' });
  assert.equal(studyAttrs(s, '0000-01-01', '2026-12-31').INT, 2);
  assert.equal(studyAttrs(s, '2026-12-16', '2026-12-31').INT, 0);
  // Desmarcar tira os pontos.
  s = { ...s, cycles: s.cycles.map((c) => setTopicStatus(c, 'pk-x-t1', 'afazer', '2026-12-16')) };
  assert.equal(studyAttrs(s, '0000-01-01', '2026-12-31').INT, 0);
});

test('curso concluído (INT +5, DIS +2), projeto (INT +3, SAB +2), questionário (INT +1) e prova (INT +3, SAB +1)', () => {
  let s = page(page(course(), 'p1', { explain: 'a' }), 'p2', { explain: 'b' });
  s = done(done(s, 'pk-x-t1', '2026-12-14'), 'pk-x-t2', '2026-12-16');
  assert.deepEqual(studyDone(s).courses, ['2026-12-16']);
  assert.deepEqual(studyAttrs(s, '0000-01-01', '2026-12-31'), { INT: 2 + 2 + 5, SAB: 0, DIS: 2 });
  s = { ...s, packs: s.packs.map((p) => ({ ...p, project: { name: 'P', text: '', items: [{ id: 'i', text: 'x', done: true }], doneAt: '2026-12-16' } })) };
  s = page(page(s, 'p1', { quizDone: '2026-12-16' }), 'pk-x-pg-a', { quizDone: '2026-12-16' });
  assert.deepEqual(studyAttrs(s, '0000-01-01', '2026-12-31'), { INT: 9 + 3 + 1 + 3, SAB: 2 + 1, DIS: 2 });
});

test('revisões: um ponto por dia; Desfazer tira o dia se não houver outra revisão', () => {
  const q: StudyQuestion = { id: 'q', q: 'O quê?', a: 'Isto', step: 0, due: '2026-12-16', seen: null };
  let s = page(course(), 'p1', { questions: [q, { ...q, id: 'q2' }] });
  s = answerIn(s, 'pk-x-nb', 'p1', 'q', 'sim', '2026-12-16');
  s = answerIn(s, 'pk-x-nb', 'p1', 'q2', 'sim', '2026-12-16');
  assert.deepEqual(s.reviewDays, ['2026-12-16']);
  assert.equal(studyAttrs(s, '0000-01-01', '2026-12-31').INT, 1);
  s = restoreQuestion(s, 'pk-x-nb', 'p1', { ...q, id: 'q2' }, '2026-12-16');
  assert.deepEqual(s.reviewDays, ['2026-12-16']);
  s = restoreQuestion(s, 'pk-x-nb', 'p1', q, '2026-12-16');
  assert.deepEqual(s.reviewDays, []);
});

test('missões da semana: revisar em 5 dias (+25) e 3 tópicos explicando (+20)', () => {
  let s = course();
  assert.equal(studyGoing(s), true);
  s = { ...s, reviewDays: ['2026-12-07', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'] };
  assert.deepEqual(studyWeek(s, MON, '2026-12-18'), { reviews: 5, topics: 0 });
  assert.deepEqual(studyWeekBonus(s, '2026-12-01T00:00:00Z', '2026-12-18'), { weeks: 1, xp: 25 });
  assert.deepEqual(studyWeekBonus(s, null, '2026-12-18'), { weeks: 0, xp: 0 });
  // Sem curso andando nem perguntas, as missões não aparecem.
  assert.equal(studyGoing(emptyStudy()), false);
});

test('dados antigos ganham reviewDays e quizDone com padrão', () => {
  const s = normalizeStudy({ notebooks: [{ id: 'n', pages: [{ id: 'p' }] }], reviewDays: ['2026-12-02', 'x', '2026-12-02', 3] });
  assert.deepEqual(s.reviewDays, ['2026-12-02', 'x']);
  assert.equal(s.notebooks[0].pages[0].quizDone, null);
});
