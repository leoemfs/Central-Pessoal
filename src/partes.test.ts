import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { diffParts, joinParts, sameContent, splitParts } from './partes.ts';
import { trackChanges } from './sync.ts';
import type { AppData, Task } from './types.ts';

const task = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, notes: '', due: null, priority: 'media', tag: '', done: false, createdAt: '2026-12-01', doneAt: null, ...p });
const base = (): AppData => {
  const tasks = Array.from({ length: 300 }, (_, i) => task(`t${i}`));
  return trackChanges(emptyData(), { ...emptyData(), tasks }, '2026-12-01T10:00:00.000Z');
};

test('separar e juntar devolve os mesmos dados', () => {
  const d = base();
  assert.deepEqual(joinParts(splitParts(d)), { ...d });
  assert.deepEqual(normalize(joinParts(splitParts(d))), normalize(d));
  assert.deepEqual(joinParts(new Map()), { stamps: {} });
});

test('nada mudou: nada a gravar, mesmo com objetos novos (abrir o app)', () => {
  const d = base();
  assert.deepEqual(diffParts(splitParts(d), splitParts(structuredClone(d))), { put: [], del: [] });
});

test('marcar uma tarefa grava só as tarefas e os pedaços de data dela', () => {
  const d = base();
  const next = trackChanges(d, { ...d, tasks: d.tasks.map((t) => (t.id === 't5' ? { ...t, done: true } : t)) }, '2026-12-02T10:00:00.000Z');
  const { put, del } = diffParts(splitParts(d), splitParts(next));
  const names = put.map(([n]) => n);
  assert.deepEqual(del, []);
  assert.equal(names.filter((n) => n.startsWith('stamps/')).length, 2);
  assert.deepEqual(names.filter((n) => !n.startsWith('stamps/')), ['tasks']);
});

test('gravar só a diferença deixa o aparelho igual aos dados novos (inclusive excluir)', () => {
  const d = base();
  const disk = splitParts(d);
  let now = d;
  for (let i = 0; i < 300; i++) {
    const next = trackChanges(now, { ...now, tasks: now.tasks.slice(1) }, `2026-12-03T10:00:${String(i % 60).padStart(2, '0')}.000Z`);
    const { put, del } = diffParts(disk, splitParts(next));
    for (const [n, v] of put) disk.set(n, v);
    for (const n of del) disk.delete(n);
    now = next;
  }
  assert.equal(now.tasks.length, 0);
  assert.deepEqual(joinParts(disk), { ...now });
});

test('sameContent: ordem das chaves não importa; lista, valor e campo a mais importam', () => {
  assert.ok(sameContent({ a: 1, b: [1, { c: null }] }, { b: [1, { c: null }], a: 1 }));
  assert.ok(!sameContent([1, 2], [2, 1]));
  assert.ok(!sameContent({ a: 1 }, { a: 1, b: undefined }));
  assert.ok(!sameContent({ a: undefined }, { b: undefined }));
  assert.ok(!sameContent({}, []));
  assert.ok(!sameContent(null, {}));
});
