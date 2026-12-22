import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import type { AppData, Habit, Metamorfose, Task } from './types.ts';
import { signCommitment, startEdition } from './metamorfose.ts';
import { eggWaiting, metaPet } from './metaPet.ts';
import { addStep, cleanPhrase, finishSelf, firstSteps, hatched, lostItems, saveSelf, selfIsStep, smallerHabit, toggleStep } from './metaVersao.ts';
import { overload } from './carga.ts';
import { consistency } from './habits.ts';

const T = '2026-12-22';
const habit = (id: string, p: Partial<Habit> = {}): Habit => ({
  id, name: id, color: '#fff', kind: 'construir', checks: ['2026-02-01', '2026-02-02'], days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [], startDate: '2026-02-01',
  goal: null, unit: '', step: 1, amounts: {}, attrs: [], link: '', createdAt: '2026-02-01T10:00:00.000Z', pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const base = (): AppData => {
  const d = startEdition({ ...emptyData(), habits: [], tasks: [] }, 2027, T);
  return { ...d, settings: { ...d.settings, specialEvents: true } };
};
const ed = (d: AppData): Metamorfose => d.metamorfoses[0];
const accept = (d: AppData): AppData => ({ ...d, metamorfoses: d.metamorfoses.map((m) => ({ ...m, proposal: { newHabits: ['Ler 2 páginas'], choices: {}, quits: [], once: [], goals: [], created: [], acceptedAt: T } })) });

test('N13.2: a frase da pessoa perde o começo repetido', () => {
  assert.equal(cleanPhrase('Eu sou alguém que… cumpre o que promete.'), 'cumpre o que promete');
  assert.equal(cleanPhrase('  …lê  '), 'lê');
});

test('N13.2: versão menor do hábito (quantidade, número no nome, dias)', () => {
  assert.equal(smallerHabit(habit('x', { goal: 15, unit: 'páginas' })).goal, 8);
  assert.equal(smallerHabit(habit('Treinar 40 min')).name, 'Treinar 20 min');
  assert.equal(smallerHabit(habit('Ler 10 páginas')).name, 'Ler 5 páginas');
  assert.deepEqual(smallerHabit(habit('Academia')).days, [1, 3, 5]);
  assert.deepEqual(smallerHabit(habit('Academia', { days: [1, 3, 5] })).days, [1, 3]);
});

test('N13.2: o que se perdeu no tempo vem dos módulos; recente, ativo e pausado por evento ficam fora', () => {
  const d0 = base();
  const task = (id: string, due: string | null, p: Partial<Task> = {}): Task => ({ id, title: id, notes: '', due, priority: 'media', tag: '', done: false, createdAt: '2026-01-10T10:00:00.000Z', doneAt: null, ...p });
  const box = { id: 'b', name: 'Viagem', color: '', target: 1000, deadline: null, plan: { amount: 100, every: 'mes' as const, startDate: '2026-01-01' }, moves: [{ id: 'm', date: '2026-07-01', amount: 350, kind: 'extra' as const, reason: null, note: '' }], marks: [], realizedAt: null, accountId: null, createdAt: '2026-01-01' };
  const cycle = { id: 'c', name: 'Inglês', trackId: '', topics: [{ id: 't1', status: 'feito' as const, doneAt: '2026-08-01' }, { id: 't2', status: 'afazer' as const, doneAt: null }], notebookId: null, startedAt: '2026-07-01', finishedAt: null, pausedAt: null, createdAt: '' };
  const d: AppData = {
    ...d0,
    habits: [
      habit('arq', { archivedAt: '2026-03-10' }), habit('ativo'), habit('pausado', { pauses: [{ from: '2026-10-01', to: null }] }),
      habit('pausaNova', { pauses: [{ from: '2026-12-20', to: null }] }), habit('doEvento', { pauses: [{ from: '2026-10-01', to: null }] }),
      habit('dup', { archivedAt: '2026-03-10' }), habit('dup2', { name: 'dup' }),
    ],
    eventos: [{ id: 'e', name: 'E', days: null, startedAt: '2026-09-01', createdAt: '2026-09-01', pieces: [], pause: { at: '2026-10-01', habits: ['doEvento'] } } as unknown as AppData['eventos'][number]],
    tasks: [task('velha', '2026-10-01'), task('ontem', '2026-12-21'), task('semPrazo', null), task('feita', null, { done: true })],
    boxes: [box],
    study: { ...d0.study, cycles: [cycle] },
    career: { ...d0.career, goals: [{ id: 'g', area: 'voce', title: 'Meta', note: '', deadline: '2026-11-01', steps: [], doneAt: null, createdAt: '' }] },
  };
  assert.deepEqual(lostItems(d, ed(d), T).map((i) => i.key), ['habito:arq', 'habito:pausado', 'ciclo:c', 'caixinha:b', 'meta:g', 'tarefa:velha', 'tarefa:semPrazo']);

  // Retomar menor em tudo.
  const all = (c: 'retomar' | 'ir') => finishSelf(saveSelf(d, ed(d).id, { picks: Object.fromEntries(lostItems(d, ed(d), T).map((i) => [i.key, c])) }), ed(d).id, T);
  const r = all('retomar');
  const arq = r.habits.find((h) => h.id === 'arq')!;
  assert.deepEqual([arq.archivedAt, arq.days, arq.pauses], [null, [1, 3, 5], [{ from: '2026-03-10', to: '2026-12-21' }]]);
  assert.equal(consistency(arq, T), null, 'o tempo arquivado não conta como falta');
  assert.equal(r.habits.find((h) => h.id === 'pausado')!.pauses[0].to, '2026-12-21');
  assert.deepEqual(r.boxes[0].plan, { amount: 50, every: 'mes', startDate: T });
  assert.equal(r.career.goals[0].deadline, '2027-03-22');
  assert.equal(r.tasks.find((t) => t.id === 'velha')!.due, '2026-12-29');
  assert.equal(ed(r).self!.lost.length, 7);
  assert.equal(ed(r).self!.doneAt, T);
  assert.equal(lostItems(r, ed(r), T).length, 0);

  // Deixar ir: o dinheiro e o histórico ficam.
  const g = all('ir');
  assert.deepEqual([g.boxes[0].target, g.boxes[0].plan, g.boxes[0].moves.length], [null, null, 1]);
  assert.equal(g.habits.find((h) => h.id === 'pausado')!.archivedAt, T);
  assert.equal(g.habits.find((h) => h.id === 'arq')!.archivedAt, '2026-03-10');
  assert.equal(g.study.cycles[0].pausedAt, T);
  assert.equal(g.career.goals.length, 0);
  assert.deepEqual(g.tasks.map((t) => t.id), ['ontem', 'feita']);
  // O que se deixou ir não volta na edição seguinte.
  const next = startEdition(g, 2028, '2027-12-05');
  assert.ok(!lostItems(next, next.metamorfoses.find((m) => m.year === 2028)!, '2027-12-05').some((i) => i.key === 'habito:arq'));
});

test('N13.2: rascunho não mexe em nada; ritual no automático volta a ser de marcar', () => {
  const d = { ...base(), habits: [habit('rit', { kind: 'ritual', archivedAt: '2026-06-01', auto: [{ from: '2026-05-01', to: null }] })] };
  const s = saveSelf(d, ed(d).id, { picks: { 'habito:rit': 'retomar' } });
  assert.deepEqual(s.habits, d.habits);
  const h = finishSelf(s, ed(s).id, T).habits[0];
  assert.deepEqual([h.kind, h.auto[0].to], ['construir', '2026-12-21']);
});

test('N13.2: retomar respeita a trava de sobrecarga', () => {
  // 9 hábitos + a rotina que já vem no app = 10 pontos.
  const d = { ...base(), habits: [...Array.from({ length: 9 }, (_, i) => habit(`h${i}`)), habit('arq', { archivedAt: '2026-03-10' })] };
  const s = saveSelf(d, ed(d).id, { picks: { 'habito:arq': 'retomar' } });
  assert.equal(overload(s, finishSelf(s, ed(s).id, T), T), 11);
});

test('N13.2: o ovo só nasce com o primeiro passo, e não volta atrás', () => {
  const d0 = base();
  const id = ed(d0).id;
  assert.equal(selfIsStep(ed(d0)), true);
  let d = accept(finishSelf(saveSelf(d0, id, { phrases: ['dorme bem'] }), id, T));
  assert.equal(toggleStep(d, id, 'frase:dorme bem', T), d, 'antes de assinar não há passo');
  d = signCommitment(d, id, 'x', 'Leo', T);
  assert.equal(metaPet(d, T), null);
  assert.equal(eggWaiting(d), 2027);
  assert.deepEqual(firstSteps(ed(d)).map((s) => s.id), ['frase:dorme bem', 'habito:Ler 2 páginas']);
  assert.ok(firstSteps(ed(d)).every((s) => s.minutes <= 5));
  d = addStep(d, id, 'Ligar para a minha mãe');
  assert.equal(hatched(ed(d)), false);
  d = toggleStep(d, id, 'frase:dorme bem', T);
  assert.equal(metaPet(d, T)?.phase, 'ovo');
  assert.equal(eggWaiting(d), null);
  d = toggleStep(d, id, 'frase:dorme bem', T);
  assert.equal(firstSteps(ed(d))[0].doneAt, null);
  assert.equal(hatched(ed(d)), true);
  // Rever o compromisso não mexe no ovo.
  assert.equal(hatched(ed(signCommitment(d, id, 'y', 'Leo', T))), true);
});

test('N13.2: edição já Ativa mantém o pet e a nova versão é opcional', () => {
  const d0 = accept(base());
  const id = ed(d0).id;
  const old = normalize({ ...d0, metamorfoses: [{ ...ed(d0), self: undefined, firstSteps: undefined, status: 'ativa', commitment: { text: 'x', name: 'L', signedAt: '2026-12-15', past: [] } }] });
  assert.deepEqual([ed(old).self, ed(old).firstSteps, selfIsStep(ed(old))], [null, null, false]);
  assert.equal(metaPet(old, T)?.phase, 'ovo');
  const re = signCommitment(old, id, 'y', 'L', T);
  assert.equal(metaPet(re, T)?.phase, 'ovo');
  const done = finishSelf(saveSelf(old, id, { phrases: ['lê todo dia'] }), id, T);
  assert.equal(hatched(ed(toggleStep(done, id, 'frase:lê todo dia', T))), true);
  assert.equal(metaPet(done, T)?.phase, 'ovo');
});

test('N13.2: backup guarda tudo e limpa formato estranho', () => {
  const d0 = base();
  const id = ed(d0).id;
  let d = signCommitment(accept(finishSelf(saveSelf(d0, id, { phrases: ['dorme bem'], letter: 'Oi' }), id, T)), id, 'x', 'L', T);
  d = toggleStep(d, id, 'frase:dorme bem', T);
  const back = normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(ed(back).self, ed(d).self);
  assert.deepEqual(ed(back).firstSteps, ed(d).firstSteps);
  const odd = normalize({ ...d, metamorfoses: [{ ...ed(d), self: { phrases: 'x', picks: { 'nada:1': 'ir', 'habito:1': 'ops' }, lost: [{ key: 'x' }] }, firstSteps: { items: [1] } }] });
  assert.deepEqual(ed(odd).self, { phrases: [], letter: '', picks: {}, lost: [], doneAt: null });
  assert.deepEqual(ed(odd).firstSteps, { items: [], hatchedAt: null });
});
