import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agoLabel, avatarOf, byLongestAway, inLabel, nextBirthday, normalizePeople, peopleOf, relationOptions, telHref, toggleSeen, upcomingBirthdays, validBirthday, whatsHref } from './pessoas.ts';
import { normalize } from './data.ts';
import type { Person } from './types.ts';

const P = (o: Partial<Person>): Person => ({ id: o.name ?? 'x', name: '', relation: '', group: 'familia', emoji: '', birthday: null, birthYear: null, why: '', phone: '', seen: [], createdAt: '', ...o });

test('dados antigos ganham a lista de pessoas vazia', () => {
  assert.deepEqual(normalize({}).people, []);
});

test('normalizePeople conserta campos ruins', () => {
  const [p] = normalizePeople([{ id: 'a', name: 'Ana', group: 'xx', birthday: '02-30', birthYear: 'x', seen: ['2026-12-01', 'ruim', '2026-12-10', '2026-12-01'] }, { name: 'sem id' }]);
  assert.equal(p.group, 'outros');
  assert.equal(p.birthday, null);
  assert.equal(p.birthYear, null);
  assert.deepEqual(p.seen, ['2026-12-10', '2026-12-01']);
  assert.equal(normalizePeople('x').length, 0);
});

test('aniversário válido aceita 29/02 e recusa 31/04', () => {
  assert.equal(validBirthday('02-29'), '02-29');
  assert.equal(validBirthday('04-31'), null);
});

test('próximo aniversário: ainda este ano, já passou e idade', () => {
  const a = nextBirthday(P({ birthday: '12-18', birthYear: 1995 }), '2026-12-15')!;
  assert.equal(a.date, '2026-12-18');
  assert.equal(a.days, 3);
  assert.equal(a.age, 31);
  const b = nextBirthday(P({ birthday: '03-02' }), '2026-12-15')!;
  assert.equal(b.date, '2027-03-02');
  assert.equal(b.age, null);
  assert.equal(nextBirthday(P({ birthday: '12-15' }), '2026-12-15')!.days, 0);
});

test('29/02 em ano que não é bissexto vira 28/02', () => {
  assert.equal(nextBirthday(P({ birthday: '02-29' }), '2026-12-15')!.date, '2027-02-28');
  assert.equal(nextBirthday(P({ birthday: '02-29' }), '2027-12-15')!.date, '2028-02-29');
});

test('aniversários em ordem do mais perto', () => {
  const list = upcomingBirthdays([P({ name: 'Pedro', birthday: '03-02' }), P({ name: 'Ana', birthday: '12-18' }), P({ name: 'Sem' })], '2026-12-15');
  assert.deepEqual(list.map((b) => b.person.name), ['Ana', 'Pedro']);
});

test('Vi hoje marca e desmarca o dia', () => {
  const p = toggleSeen(P({ seen: ['2026-12-01'] }), '2026-12-15');
  assert.deepEqual(p.seen, ['2026-12-15', '2026-12-01']);
  assert.deepEqual(toggleSeen(p, '2026-12-15').seen, ['2026-12-01']);
});

test('textos de tempo', () => {
  assert.equal(agoLabel('2026-12-15', '2026-12-15'), 'hoje');
  assert.equal(agoLabel('2026-12-14', '2026-12-15'), 'ontem');
  assert.equal(agoLabel('2026-11-09', '2026-12-15'), 'há 5 semanas');
  assert.equal(inLabel(1), 'amanhã');
  assert.equal(inLabel(77), 'em 3 meses');
});

test('Visitas: quem nunca foi visto e quem está longe há mais tempo vêm primeiro', () => {
  const list = byLongestAway([P({ name: 'Mãe', seen: ['2026-12-13'] }), P({ name: 'Vó', seen: ['2026-11-09'] }), P({ name: 'Novo' })]);
  assert.deepEqual(list.map((p) => p.name), ['Novo', 'Vó', 'Mãe']);
});

test('grupos, sugestões e avatar', () => {
  const ps = [P({ name: 'Rafa', group: 'amigos', relation: 'Amigo de infância' }), P({ name: 'Ana', group: 'amigos' }), P({ name: 'Mãe' })];
  assert.deepEqual(peopleOf(ps, 'amigos').map((p) => p.name), ['Ana', 'Rafa']);
  assert.equal(relationOptions(ps)[0], 'amigo de infância');
  assert.equal(avatarOf({ name: 'vó Maria', emoji: '' }), 'V');
  assert.equal(avatarOf({ name: 'Ana', emoji: '🌻' }), '🌻');
});

test('links de contato', () => {
  assert.equal(telHref('(11) 98765-4321'), 'tel:+5511987654321');
  assert.equal(whatsHref('(11) 98765-4321'), 'https://wa.me/5511987654321');
  assert.equal(whatsHref('123'), null);
});
