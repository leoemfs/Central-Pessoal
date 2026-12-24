import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { allNotices } from './notices.ts';
import { cardLocked, gateOf, hideLocked } from './trancados.ts';
import type { AppData } from './types.ts';
import { upcoming } from './upcoming.ts';

const today = '2026-12-23';
const base = (): AppData => {
  const d = emptyData();
  const ev = (id: string, title: string, origin?: string) => ({ id, title, date: today, time: '', location: '', description: '', ...(origin ? { origin } : {}) });
  return {
    ...d,
    events: [ev('e1', 'Jantar'), ev('e2', 'Reunião secreta', 'carreira/abrir-m-1'), ev('e3', 'Aniversário de Ana', 'aniversarios/abrir-p1')],
    tasks: [{ id: 't1', title: 'Comprar pão', notes: '', due: today, priority: 'media', tag: '', done: false, createdAt: today, doneAt: null }] as AppData['tasks'],
    expenses: [{ id: 'x1', description: 'Aluguel', amount: 900, dueDate: today, categoryId: 'c', kind: 'avulsa', seriesId: null, cardId: null, paidAt: null, purchaseDate: today }] as unknown as AppData['expenses'],
    destravar: { ...d.destravar, now: { taskId: 't1', text: 'Comprar pão', step: '' } },
  };
};
const titles = (d: AppData) => upcoming(d, today).days.flatMap((x) => x.items.map((i) => i.title));

test('sem módulo trancado, os dados são os mesmos', () => {
  const d = base();
  assert.equal(hideLocked(d, []), d);
});

test('Próximos: a conta e a cópia de outro módulo somem; o resto fica', () => {
  assert.deepEqual(titles(base()), ['Aniversário de Ana', 'Jantar', 'Reunião secreta', 'Comprar pão', 'Aluguel']);
  assert.deepEqual(titles(hideLocked(base(), ['financas', 'carreira', 'pessoas'])), ['Jantar', 'Comprar pão']);
});

test('sino: nada do módulo trancado', () => {
  const names = (locked: string[]) => allNotices(hideLocked(base(), locked), today, new Date(`${today}T08:00:00`)).map((n) => n.title);
  assert.ok(names([]).includes('Aluguel') && names([]).includes('Comprar pão'));
  assert.ok(!names(['financas']).includes('Aluguel') && names(['financas']).includes('Comprar pão'));
  const semAgenda = names(['agenda']);
  assert.ok(!semAgenda.includes('Comprar pão') && !semAgenda.includes('Jantar'));
});

test('a cópia não mexe nos dados de verdade, e o "Agora" sai com a tarefa', () => {
  const d = base();
  const h = hideLocked(d, ['agenda']);
  assert.equal(h.destravar.now, null);
  assert.equal(d.destravar.now?.text, 'Comprar pão');
  assert.equal(d.events.length, 3);
  assert.deepEqual(d.settings.hiddenModules, []);
});

test('telas que pedem o PIN: as do módulo, Tarefas com a Agenda, e o Backup', () => {
  assert.equal(gateOf(['financas'], 'contas', ''), 'financas');
  assert.equal(gateOf(['agenda'], 'tarefas', 'nova'), 'agenda');
  assert.equal(gateOf(['financas'], 'ajustes', 'backup'), 'backup');
  assert.equal(gateOf(['financas'], 'ajustes', 'seguranca'), null);
  assert.equal(gateOf(['financas'], 'inicio', ''), null);
  assert.equal(gateOf([], 'ajustes', 'backup'), null);
});

test('cartões do Início do módulo trancado', () => {
  assert.ok(cardLocked(['financas'], 'mes') && cardLocked(['diario'], 'diario') && cardLocked(['arquivo'], 'lista:1'));
  assert.ok(!cardLocked(['financas'], 'tempo') && !cardLocked([], 'mes'));
});

test('E90: Humor do dia fica no Início com o Diário trancado, e a cópia não leva nenhum humor', () => {
  assert.ok(!cardLocked(['diario'], 'humor') && cardLocked(['diario'], 'diario'));
  const d = { ...base(), moods: { [today]: { v: 2, tags: ['Sono'], note: '', journalId: null } } } as AppData;
  assert.deepEqual(hideLocked(d, ['diario']).moods, {});
  assert.equal(d.moods[today].v, 2);
});
