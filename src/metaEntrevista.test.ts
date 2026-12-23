import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { startEdition } from './metamorfose.ts';
import { diagnosis, DONE_KEY, interviewDone, knownFacts, openQuestions, pendencias, progress, resumeAt, screens, setAnswer, settlePending, splitAnswer } from './metaEntrevista.ts';
import type { AppData, Task } from './types.ts';

const T = '2026-12-10';
const task = (id: string, p: Partial<Task>): Task => ({ id, title: id, notes: '', due: null, priority: 'media' as Task['priority'], tag: '', done: false, createdAt: '2026-12-01', doneAt: null, ...p });

test('N13 1b: pergunta só o que falta (tempo livre e áreas do Você já respondem)', () => {
  const d = emptyData();
  const all = openQuestions(d).map((q) => q.id);
  assert.ok(all.includes('tempo') && all.includes('mudar'));
  const sabe: AppData = { ...d, profile: { ...d.profile, free: 45, areas: ['Saúde'], onboarding: { ...d.profile.onboarding, state: 'feito' } } };
  const ids = openQuestions(sabe).map((q) => q.id);
  assert.ok(!ids.includes('tempo') && !ids.includes('mudar'));
  assert.equal(screens(sabe)[0].kind, 'sabe');
  assert.equal(screens(sabe).at(-1)!.kind, 'diag');
  assert.ok(knownFacts(sabe, T).some((f) => f.label === 'Tempo livre' && f.text.includes('45 min')));
});

test('N13 1b: respostas guardadas na edição, progresso, continuar e concluir', () => {
  let d = startEdition(emptyData(), 2027, T);
  const id = d.metamorfoses[0].id;
  assert.equal(resumeAt(d, d.metamorfoses[0]), 0, 'sem respostas começa pelo que a Central já sabe');
  d = setAnswer(d, id, 'mudar', 'Sono · Dinheiro');
  const ed = d.metamorfoses[0];
  assert.deepEqual(splitAnswer(ed.answers.mudar), ['Sono', 'Dinheiro']);
  assert.equal(progress(d, ed).done, 1);
  const i = resumeAt(d, ed);
  const s = screens(d)[i];
  assert.ok(s.kind === 'q' && s.q.id === 'energia');
  d = setAnswer(d, id, 'mudar', '  ');
  assert.equal(d.metamorfoses[0].answers.mudar, undefined, 'vazio apaga');
  assert.equal(interviewDone(d.metamorfoses[0]), false);
  d = setAnswer(d, id, DONE_KEY, T);
  assert.equal(interviewDone(d.metamorfoses[0]), true);
});

test('N13 1b: pendências antigas e organização (feito, adiar, deixar ir)', () => {
  let d: AppData = { ...emptyData(), tasks: [
    task('atrasada', { due: '2026-11-01' }),
    task('parada', { createdAt: '2026-09-01T10:00' }),
    task('nova', {}),
    task('ok', { due: '2026-12-20' }),
    task('feita', { due: '2026-10-01', done: true }),
  ] };
  assert.deepEqual(pendencias(d, T).map((t) => t.id), ['parada', 'atrasada']);
  d = settlePending(d, 'atrasada', 'adiar', T);
  assert.equal(d.tasks.find((t) => t.id === 'atrasada')!.due, '2026-12-17');
  d = settlePending(d, 'parada', 'feito', T);
  assert.equal(d.tasks.find((t) => t.id === 'parada')!.doneAt, T);
  d = settlePending(d, 'nova', 'deixar', T);
  assert.ok(!d.tasks.some((t) => t.id === 'nova'));
  assert.equal(pendencias(d, T).length, 0);
});

test('N13 1b: diagnóstico começa pela base sono · água · rotina e avisa carga alta', () => {
  const base = startEdition(emptyData(), 2027, T);
  const lines = diagnosis(base, { answers: { energia: 'Sono ruim', tempo: '30 min' } }, T);
  assert.deepEqual(lines.slice(0, 3).map((l) => l.title), ['Sono', 'Água', 'Rotina']);
  assert.ok(lines[0].warn, 'sono ruim pede atenção');
  assert.ok(lines.find((l) => l.title === 'Carga')!.text.includes('30 min'));
  const muitos: AppData = { ...base, habits: Array.from({ length: 6 }, (_, i) => ({ ...({} as AppData['habits'][number]), id: `h${i}`, name: `H${i}`, kind: 'construir', checks: [], days: [0, 1, 2, 3, 4, 5, 6], pauses: [], archivedAt: null, createdAt: '2026-01-01', amounts: {} } as AppData['habits'][number])) };
  assert.ok(diagnosis(muitos, { answers: {} }, T).find((l) => l.title === 'Carga')!.warn);
});

test('adiar 1 semana solta a tarefa da rotina (senão ela sumiria na virada do dia)', () => {
  const d: AppData = { ...emptyData(), tasks: [task('r', { due: T, origin: `rotinas/${T}/b1/0` })] };
  const t = settlePending(d, 'r', 'adiar', T).tasks[0];
  assert.equal(t.due, '2026-12-17');
  assert.equal('origin' in t, false);
});
