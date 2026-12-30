import { test } from 'node:test';
import assert from 'node:assert/strict';
import { coursesDone, studyAttrs, studyDays, studyDone, studyGoing, studySeals, studyWeek, studyWeekBonus, topicsPerDay } from './estudosJornada.ts';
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

/** O curso "x" com área própria e uma segunda trilha de 1 tópico. */
function courseInArea(): StudyData {
  const s = course();
  return {
    ...s,
    areas: [{ id: 'ar', name: 'Música', desc: '' }],
    themes: [{ id: 'th', areaId: 'ar', name: 'Teoria' }],
    tracks: [...s.tracks, { id: 'pk-x-tr-b', themeId: 'th', name: 'Trilha B', desc: '', topics: [{ id: 'pk-x-t3', name: 'Três' }] }],
    cycles: [...s.cycles, { ...s.cycles[0], id: 'c2', name: 'B', trackId: 'pk-x-tr-b', topics: [{ id: 'pk-x-t3', status: 'afazer', doneAt: null }] }],
  };
}
const doneIn = (s: StudyData, topic: string, day: string): StudyData => ({ ...s, cycles: s.cycles.map((c) => (c.topics.some((t) => t.id === topic) ? setTopicStatus(c, topic, 'feito', day) : c)) });

test('N7: selo por área sobe de comum para raro e épico, e desmarcar volta', () => {
  assert.deepEqual(studySeals(emptyStudy()), [], 'sem nada começado, nenhum selo');
  let s = courseInArea();
  assert.deepEqual(studySeals(s).map((x) => [x.name, x.level, x.next?.need]), [['Música', 0, 1]]);
  s = doneIn(s, 'pk-x-t1', '2026-12-15');
  assert.equal(studySeals(s)[0].level, 0, 'concluir sem explicar ainda não dá o selo');
  s = page(s, 'p1', { explain: 'Com minhas palavras.' });
  assert.deepEqual(studySeals(s)[0], { areaId: 'ar', name: 'Música', level: 1, next: { rule: 'Concluir 1 trilha inteira', have: 1, need: 2 } });
  s = doneIn(s, 'pk-x-t2', '2026-12-16');
  assert.deepEqual(studySeals(s)[0], { areaId: 'ar', name: 'Música', level: 2, next: { rule: 'Concluir 1 curso inteiro', have: 2, need: 3 } });
  assert.equal(coursesDone(s), 0);
  s = doneIn(s, 'pk-x-t3', '2026-12-17');
  assert.deepEqual([studySeals(s)[0].level, studySeals(s)[0].next, coursesDone(s)], [3, null, 1]);
  s = { ...s, cycles: s.cycles.map((c) => (c.id === 'c2' ? setTopicStatus(c, 'pk-x-t3', 'afazer', '2026-12-18') : c)) };
  assert.deepEqual([studySeals(s)[0].level, coursesDone(s)], [2, 0]);
});

test('N7: formulário convertido não vale selo nem Coruja', () => {
  const s = JSON.parse(JSON.stringify(doneIn(doneIn(doneIn(courseInArea(), 'pk-x-t1', MON), 'pk-x-t2', MON), 'pk-x-t3', MON)).replaceAll('pk-x-', 'pk-formulario-x-').replace('"id":"x"', '"id":"formulario-x"')) as StudyData;
  assert.equal(studyDone(s).courses.length, 1, 'os pontos de antes continuam');
  assert.deepEqual([studySeals(s), coursesDone(s)], [[], 0]);
});

test('N7: dias de estudo juntam tópico explicado, revisão e foco, sem repetir', () => {
  let s = page(doneIn(course(), 'pk-x-t1', '2026-12-15'), 'p1', { explain: 'Sim.' });
  s = { ...s, reviewDays: ['2026-12-15', '2026-12-16'], focus: [{ id: 'f', topicId: null, trackId: null, startedAt: '2026-12-17T12:00:00', minutes: 12 }, { id: 'g', topicId: null, trackId: null, startedAt: '2026-12-18T12:00:00', minutes: 5 }] as unknown as StudyData['focus'] };
  assert.deepEqual(studyDays(s, '2026-12-01', '2026-12-31'), ['2026-12-15', '2026-12-16', '2026-12-17']);
  assert.deepEqual(studyDays(s, '2026-12-16', '2026-12-16'), ['2026-12-16']);
  assert.deepEqual([...topicsPerDay(s)], [['2026-12-15', 1]]);
});
