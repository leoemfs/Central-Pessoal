import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalize } from './data.ts';
import { removeTodo } from './carreira.ts';
import { deliveryBack, itemBack, moodTagBack, musicCatBack, napBack, priceBack, putBack, reasonBack, sleepBack, todoBack } from './desfazer.ts';
import { deletePriceEntry, removeItem } from './lists.ts';
import { removeMoodTag, toggleMoodPin } from './mood.ts';
import { removeReason } from './queroAprender.ts';
import { addNap, removeNap, removeSleep } from './saude.ts';
import type { AppData, WorkProject } from './types.ts';

const base = (): AppData => normalize(undefined);

test('putBack devolve no lugar de antes e não repete', () => {
  assert.deepEqual(putBack(['a', 'c'], 'b', 1), ['a', 'b', 'c']);
  assert.deepEqual(putBack(['a'], 'b', 9), ['a', 'b']);
  assert.deepEqual(putBack(['a'], 'b', -1), ['a', 'b']);
  assert.deepEqual(putBack(['a', 'b'], 'b', 0), ['a', 'b']);
});

test('cochilo e noite voltam; dia já anotado de novo fica como está', () => {
  const nap = { start: '13:00', end: '13:30' };
  const d = addNap('2026-12-29', { start: '16:00', end: '16:20' })(addNap('2026-12-29', nap)(base()));
  const gone = removeNap('2026-12-29', 0)(d);
  assert.equal(gone.health.naps['2026-12-29'].length, 1);
  const back = napBack('2026-12-29', nap)(gone);
  assert.deepEqual(back.health.naps, d.health.naps);
  assert.deepEqual(napBack('2026-12-29', nap)(back).health.naps, d.health.naps);

  const night = { bed: '23:00', wake: '07:00', feel: null };
  const s = { ...base(), health: { ...base().health, sleep: { '2026-12-29': night } } };
  assert.deepEqual(sleepBack('2026-12-29', night)(removeSleep('2026-12-29')(s)).health.sleep, s.health.sleep);
  const other = { ...night, bed: '22:00' };
  const again = { ...s, health: { ...s.health, sleep: { '2026-12-29': other } } };
  assert.equal(sleepBack('2026-12-29', night)(again).health.sleep['2026-12-29'].bed, '22:00');
});

test('combinado e entrega voltam na mesma posição, sem mexer no resto', () => {
  const d = normalize({ version: 2, career: { meetings: [{ id: 'm1', title: 'Equipe', date: '2026-12-29', todos: [{ id: 'a', text: 'A', done: false }, { id: 'b', text: 'B', done: true }, { id: 'c', text: 'C', done: false }] }] } });
  const m = d.career.meetings[0];
  const back = todoBack('m1', m.todos[1], 1)(removeTodo('b')(d));
  assert.deepEqual(back.career.meetings[0].todos, m.todos);

  const p = { id: 'p', name: 'Novo nome', deliveries: [{ id: 'x', text: 'X', date: null, done: false }] } as unknown as WorkProject;
  const out = deliveryBack(p, { id: 'w', text: 'W', date: null, done: false }, 0);
  assert.deepEqual(out.deliveries.map((x) => x.id), ['w', 'x']);
  assert.equal(out.name, 'Novo nome');
});

test('preço e item da lista voltam no lugar', () => {
  const price = (id: string) => ({ id, variantId: 'v', storeId: 's', price: 5, date: '2026-12-01' });
  const d = { ...base(), prices: [price('1'), price('2'), price('3')] } as unknown as AppData;
  assert.deepEqual(priceBack(d.prices[1], 1)(deletePriceEntry('2')(d)).prices, d.prices);
  const l = normalize({ version: 2, lists: [{ id: 'l1', name: 'Mercado', items: [{ id: 'i1', text: 'Leite' }, { id: 'i2', text: 'Pão' }] }] });
  assert.deepEqual(itemBack('l1', l.lists[0].items[0], 0)(removeItem('l1', 'i1')(l)).lists[0].items, l.lists[0].items);
});

test('etiqueta do Humor volta com a estrela, e o que mudou depois fica', () => {
  const b = base();
  const d = toggleMoodPin('Praia')({ ...b, settings: { ...b.settings, moodTags: ['Praia', 'Trilha'] } });
  const after = toggleMoodPin('Trilha')(removeMoodTag('Praia')(d));
  const back = moodTagBack('Praia', d.settings)(after).settings;
  assert.deepEqual(back.moodTags, ['Praia', 'Trilha']);
  assert.ok(back.moodPinned.includes('Praia') && back.moodPinned.includes('Trilha'));
});

test('motivo e categoria de música voltam nos que eram deles e não foram trocados', () => {
  const s = base().study;
  const wish = (id: string, cat: string) => ({ id, title: id, cat }) as unknown as (typeof s.wishes)[number];
  const w = { ...s, wishCats: ['Um', 'Dois', 'Três'], wishes: [wish('1', 'Dois'), wish('2', 'Dois'), wish('3', '')] };
  const gone = removeReason(w, 'Dois');
  const moved = { ...gone, wishes: gone.wishes.map((x) => (x.id === '2' ? { ...x, cat: 'Um' } : x)) };
  const back = reasonBack('Dois', w)(moved);
  assert.deepEqual(back.wishCats, ['Um', 'Dois', 'Três']);
  assert.deepEqual(back.wishes.map((x) => x.cat), ['Dois', 'Um', '']);

  const song = (id: string, cat: string | null) => ({ id, title: id, url: '', cat, createdAt: '' });
  const m = { ...s, musicCats: ['Foco', 'Relaxar'], music: [song('1', 'Foco'), song('2', null)] };
  const out = musicCatBack('Foco', m)({ ...m, musicCats: ['Relaxar'], music: [song('1', null), song('2', null)] });
  assert.deepEqual(out.musicCats, ['Foco', 'Relaxar']);
  assert.deepEqual(out.music.map((x) => x.cat), ['Foco', null]);
});
