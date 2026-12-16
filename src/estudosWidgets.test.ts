import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyStudy } from './estudos.ts';
import { finishTopic, focusWeek, hoursLabel, restoreCycle, studyNowList, studyTodayNext } from './estudosWidgets.ts';
import type { FocusSession, StudyCycle, StudyData } from './types.ts';

const cycle = (id: string, startedAt: string, topics: StudyCycle['topics'], extra: Partial<StudyCycle> = {}): StudyCycle => ({
  id, name: `Ciclo ${id}`, trackId: 'tr', topics, notebookId: null, startedAt, finishedAt: null, pausedAt: null, createdAt: startedAt, ...extra,
});
const study = (cycles: StudyCycle[], focus: FocusSession[] = []): StudyData => ({ ...emptyStudy(), cycles, focus });

test('Estudando agora: ciclo mais recente primeiro, tópico "Estudando" antes do "A estudar"; parados e concluídos ficam fora', () => {
  const s = study([
    cycle('a', '2026-12-01', [{ id: 't1', status: 'feito', doneAt: '2026-12-02' }, { id: 't2', status: 'afazer', doneAt: null }, { id: 't3', status: 'andando', doneAt: null }]),
    cycle('b', '2026-12-10', [{ id: 't4', status: 'afazer', doneAt: null }]),
    cycle('c', '2026-12-12', [{ id: 't5', status: 'afazer', doneAt: null }], { pausedAt: '2026-12-13' }),
    cycle('d', '2026-12-14', [{ id: 't6', status: 'feito', doneAt: '2026-12-14' }]),
  ]);
  const l = studyNowList(s);
  assert.deepEqual(l.map((x) => x.cycle.id), ['b', 'a']);
  assert.equal(l[1].topicId, 't3');
  assert.equal(l[1].done, 1);
  assert.equal(l[1].total, 3);
});

test('✓ Concluí marca o tópico como no ciclo, e o Desfazer devolve o ciclo', () => {
  const s = study([cycle('a', '2026-12-01', [{ id: 't1', status: 'andando', doneAt: null }, { id: 't2', status: 'afazer', doneAt: null }])]);
  const snap = s.cycles[0];
  const s2 = finishTopic(s, 'a', 't1', '2026-12-16');
  assert.deepEqual(s2.cycles[0].topics[0], { id: 't1', status: 'feito', doneAt: '2026-12-16' });
  assert.equal(studyNowList(s2)[0].topicId, 't2');
  assert.deepEqual(restoreCycle(s2, snap), s);
});

test('Horas da semana: segunda a domingo, com o total', () => {
  const f = (startedAt: string, minutes: number): FocusSession => ({ id: startedAt, mode: 'crono', topicId: null, label: '', startedAt, endedAt: startedAt, minutes, log: [] });
  const w = focusWeek([f('2026-12-14T10:00:00', 30), f('2026-12-14T15:00:00', 20), f('2026-12-16T09:00:00', 45), f('2026-12-13T09:00:00', 99)], '2026-12-16');
  assert.equal(w.days[0].day, '2026-12-14');
  assert.equal(w.days[6].day, '2026-12-20');
  assert.equal(w.days[0].minutes, 50);
  assert.equal(w.total, 95);
});

test('hoursLabel', () => {
  assert.equal(hoursLabel(45), '45 min');
  assert.equal(hoursLabel(120), '2 h');
  assert.equal(hoursLabel(135), '2 h 15');
});

test('Cartão Hoje (M72e): próximo tópico e, se o ciclo é de um curso, a página do texto', () => {
  assert.equal(studyTodayNext(study([])), null);
  const free = study([cycle('a', '2026-12-01', [{ id: 't1', status: 'afazer', doneAt: null }])]);
  assert.deepEqual([studyTodayNext(free)!.courseId, studyTodayNext(free)!.pageId], [null, null]);
  const page = { id: 'pg1', parentId: null, name: 'T1', topicId: 't1' } as StudyData['notebooks'][number]['pages'][number];
  const s: StudyData = {
    ...study([cycle('a', '2026-12-01', [{ id: 't1', status: 'andando', doneAt: null }], { trackId: 'pk-py-tr-1' })]),
    notebooks: [{ id: 'pk-py-nb', name: 'Python', desc: '', trackId: null, pages: [page], log: [], createdAt: '', updatedAt: '' }],
  };
  const n = studyTodayNext(s)!;
  assert.equal(n.topicId, 't1');
  assert.equal(n.courseId, 'py');
  assert.equal(n.notebookId, 'pk-py-nb');
  assert.equal(n.pageId, 'pg1');
});
