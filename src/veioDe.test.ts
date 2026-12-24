import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { cameFrom, entryStart, fromEntry, fromNote, fromTodo } from './veioDe.ts';
import { allTodos, toggleTodo } from './afazeres.ts';
import { settle } from './umaVez.ts';
import type { AppData } from './types.ts';
import { addRepeat } from './repete.ts';
import { newMeeting } from './carreira.ts';

const base = () => {
  const d = normalize({
    notes: [{ id: 'n1', title: 'Viagem' }, { id: 'n2', title: 'App', kind: 'ideia' }, { id: 'n3', title: 'Velha', archived: true }],
    journal: [{ id: 'j1', createdAt: '2026-12-01T10:00:00.000Z', title: '', summary: '', content: '- ligar para a Ana\nresto' }],
  });
  const m = { ...newMeeting('m1', '2026-12-10'), title: 'Alinhamento', todos: [{ id: 't1', text: 'Mandar planilha', done: false }] };
  return { ...d, career: { ...d.career, meetings: [m] } };
};

test('I7: caminho de volta de cada origem', () => {
  const d = base();
  assert.equal(cameFrom(d, fromNote({ id: 'n1' }))?.to, 'arquivo/abrir-n1');
  assert.equal(cameFrom(d, fromNote({ id: 'n2' }))?.to, 'ideias/abrir-n2');
  assert.equal(cameFrom(d, fromNote({ id: 'n3' }))?.to, 'notasarq/abrir-n3');
  assert.deepEqual(cameFrom(d, fromEntry({ id: 'j1' })), { label: 'Veio do Diário', name: 'ligar para a Ana', to: 'diario/abrir-j1' });
  assert.equal(cameFrom(d, fromTodo('m1', 't1'))?.to, 'carreira/abrir-m-m1');
  for (const x of [undefined, '', 'nota/apagada', 'outro/x']) assert.equal(cameFrom(d, x), null);
  assert.equal(entryStart({ title: '', summary: '', content: '' }), '');
});

test('I7: combinado que virou tarefa aparece uma vez só em Tarefas', () => {
  const d = base();
  assert.equal(allTodos(d).length, 1);
  const t = normalize({ tasks: [{ id: 'a', title: 'Mandar planilha', from: fromTodo('m1', 't1') }] }).tasks[0];
  assert.equal(t.from, 'combinado/m1/t1');
  assert.deepEqual(allTodos({ ...d, tasks: [t] }).map((x) => x.source), ['tarefa']);
});

test('I7: compromisso que se repete leva a origem; valor estranho some', () => {
  const f = { title: 'X', date: '2026-12-23', time: '', location: '', description: '', remind: true, people: [], from: 'nota/n1' };
  const d = addRepeat(base(), f, { freq: 'semana', until: '2027-01-10' }, '2026-12-23', 's1');
  assert.ok(d.events.length > 1 && d.events.every((e) => e.from === 'nota/n1'));
  assert.equal('from' in normalize({ events: [{ id: 'e', date: '2026-12-23', from: 3 }] }).events[0], false);
});

test('E79: combinado e tarefa são concluídos e reabertos juntos, também na próxima reunião da série', () => {
  const todo = { id: 'x', text: 'Planilha', done: false };
  const meeting = (id: string, date: string) => ({ id, title: '1:1', date, todos: [todo, { id: 'y', text: 'Outro', done: false }] });
  let d = normalize({ career: { meetings: [meeting('m1', '2026-12-15'), meeting('m2', '2026-12-22')] }, tasks: [{ id: 't', title: 'Planilha', from: 'combinado/m1/x', createdAt: '2026-12-15T10:00:00Z' }, { id: 'u', title: 'Solta', createdAt: '2026-12-15T10:00:00Z' }] });
  const up = (fn: (d: AppData) => AppData) => (d = settle(d, fn(d), { today: '2026-12-23', now: '10:00' }));
  const state = () => [d.tasks.find((t) => t.id === 't')!.done, ...d.career.meetings.map((m) => m.todos[0].done)];
  up(toggleTodo({ source: 'tarefa', parentId: 't', itemId: 't' }));
  assert.deepEqual(state(), [true, true, true]);
  up(toggleTodo({ source: 'combinado', parentId: 'm2', itemId: 'x' }));
  assert.deepEqual(state(), [false, false, false]);
  assert.equal(d.tasks.find((t) => t.id === 't')!.doneAt, null);
  up(toggleTodo({ source: 'combinado', parentId: 'm1', itemId: 'x' }));
  assert.deepEqual(state(), [true, true, true]);
  assert.ok(d.tasks.find((t) => t.id === 't')!.doneAt);
  // Os outros não mudam, e o combinado repetido na série aparece uma vez em Tarefas.
  assert.ok(d.career.meetings.every((m) => !m.todos[1].done) && !d.tasks.find((t) => t.id === 'u')!.done);
  assert.deepEqual(allTodos(d).filter((t) => t.source === 'combinado').map((t) => t.key), ['combinado:m2:y']);
});
