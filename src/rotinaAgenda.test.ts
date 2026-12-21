import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { markBlock, skipDay, normalizeRotinas } from './rotinas.ts';
import { EVENT_PREFIX, generates, genLabel, syncRoutineAgenda } from './rotinaAgenda.ts';
import type { AppData, RoutineBlock } from './types.ts';

const DAY = '2026-12-20'; // domingo
const block = (x: Partial<RoutineBlock>): RoutineBlock => ({ id: 'b1', start: '09:00', end: '10:00', name: 'Limpeza', link: '', color: '#22c55e', ...x });

function withBlocks(blocks: RoutineBlock[]): AppData {
  const d = normalize({});
  const model = { id: 'm-dom', name: 'Domingo', color: '#22c55e', base: false, hideHabits: [], blocks, nights: [], nightAt: '21:30' };
  return { ...d, rotinas: { ...d.rotinas, models: [model], week: ['m-dom', '', '', '', '', '', ''], overrides: {}, skipped: [], marks: {}, made: {} } };
}

test('N21B.1: bloco sem escolha não gera nada; rótulos', () => {
  const d = withBlocks([block({})]);
  assert.equal(syncRoutineAgenda(d, DAY), d);
  assert.equal(generates(block({ gen: 'compromisso', flex: 'quando' })), false);
  assert.equal(genLabel(block({ gen: 'tarefa', subs: ['a', 'b'] })), '2 tarefas na Agenda');
});

test('N21B.1: tarefa com subtarefas vira uma tarefa por subtarefa, só hoje, sem repetir', () => {
  let d = withBlocks([block({ gen: 'tarefa', subs: ['Lavar banheiro', 'Trocar lençóis'] })]);
  d = syncRoutineAgenda(d, DAY);
  assert.deepEqual(d.tasks.map((t) => [t.title, t.due, t.tag]), [['Lavar banheiro', DAY, 'Rotina'], ['Trocar lençóis', DAY, 'Rotina']]);
  assert.equal(syncRoutineAgenda(d, DAY), d);
  // Outro dia da semana (sem modelo): nada novo; a aberta de ontem sai.
  const next = syncRoutineAgenda(d, '2026-12-21');
  assert.equal(next.tasks.length, 0);
});

test('N21B.1: apagou na Agenda não volta no mesmo dia', () => {
  let d = syncRoutineAgenda(withBlocks([block({ gen: 'tarefa' })]), DAY);
  d = { ...d, tasks: [] };
  assert.equal(syncRoutineAgenda(d, DAY).tasks.length, 0);
});

test('N21B.1: feito vale nos dois lugares', () => {
  const b = block({ gen: 'tarefa', subs: ['A', 'B'] });
  let d = syncRoutineAgenda(withBlocks([b]), DAY);
  // Agenda → Rotinas: as duas feitas = bloco feito.
  d = { ...d, tasks: d.tasks.map((t) => ({ ...t, done: true })) };
  d = syncRoutineAgenda(d, DAY);
  assert.equal(d.rotinas.marks[DAY]?.b1, 'feito');
  // Reabriu uma = bloco volta a "ainda não".
  d = syncRoutineAgenda({ ...d, tasks: d.tasks.map((t, i) => (i ? { ...t, done: false } : t)) }, DAY);
  assert.equal(d.rotinas.marks[DAY]?.b1, undefined);
  // Rotinas → Agenda: marcar o bloco feito marca as tarefas; desfazer reabre.
  d = markBlock(DAY, b, 'feito')(d);
  assert.ok(d.tasks.every((t) => t.done));
  assert.equal(syncRoutineAgenda(d, DAY).rotinas.marks[DAY]?.b1, 'feito');
  d = markBlock(DAY, b, undefined)(d);
  assert.ok(d.tasks.every((t) => !t.done));
});

test('N21B.1: pulei o bloco ou o dia tira as abertas e o compromisso; feitas ficam', () => {
  const t = block({ gen: 'tarefa', subs: ['A', 'B'] });
  const e = block({ id: 'b2', name: 'Almoço com família', start: '12:00', end: '13:00', gen: 'compromisso' });
  let d = syncRoutineAgenda(withBlocks([t, e]), DAY);
  assert.equal(d.events.filter((x) => x.id.startsWith(EVENT_PREFIX)).length, 1);
  assert.equal(d.events[0].time, '12:00');
  d = { ...d, tasks: d.tasks.map((x, i) => (i === 0 ? { ...x, done: true } : x)) };
  d = syncRoutineAgenda(skipDay(DAY, true)(d), DAY);
  assert.deepEqual(d.tasks.map((x) => x.title), ['A']);
  assert.equal(d.events.length, 0);
});

test('N21B.1: compromisso acompanha o bloco empurrado', () => {
  let d = syncRoutineAgenda(withBlocks([block({ gen: 'compromisso' })]), DAY);
  d = { ...d, rotinas: { ...d.rotinas, moves: { [DAY]: { b1: [{ start: '09:30', end: '10:30' }] } } } };
  d = syncRoutineAgenda(d, DAY);
  assert.equal(d.events[0].time, '09:30');
});

test('N21B.1: normalize guarda gen, subs, made e a origem da tarefa', () => {
  const r = normalizeRotinas({ models: [{ id: 'x', blocks: [{ id: 'a', gen: 'tarefa', subs: ['  Lavar ', '', 3] }, { id: 'b', gen: 'outro' }] }], made: { [DAY]: ['t:a/0'] } }, []);
  assert.equal(r.models[0].blocks[0].gen, 'tarefa');
  assert.deepEqual(r.models[0].blocks[0].subs, ['Lavar']);
  assert.equal(r.models[0].blocks[1].gen, undefined);
  assert.deepEqual(r.made, { [DAY]: ['t:a/0'] });
  const d = normalize({ tasks: [{ id: 't', title: 'x', origin: 'rotinas/2026-12-20/a/0' }, { id: 'u', title: 'y', origin: 5 }] });
  assert.equal(d.tasks[0].origin, 'rotinas/2026-12-20/a/0');
  assert.equal('origin' in d.tasks[1], false);
});
