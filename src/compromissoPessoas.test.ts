import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventsWith, isMapLink, joinNames, locationLabel, mapUrl, markMet, metAsks, metAskTitle, metAskYes } from './pessoas.ts';
import { allNotices, noticeDone } from './notices.ts';
import { normalize } from './data.ts';
import type { AppData, CalendarEvent, Person } from './types.ts';

const P = (o: Partial<Person>): Person => ({ id: o.name ?? 'x', name: '', relation: '', group: 'familia', emoji: '', birthday: null, birthYear: null, why: '', phone: '', address: '', seen: [], talked: [], every: 0, visit: null, createdAt: '', ...o });
const E = (o: Partial<CalendarEvent>): CalendarEvent => ({ id: 'e', title: 'TCC do Pedro', date: '2026-12-17', time: '19:00', location: '', description: '', ...o });
const base = (people: Person[], events: CalendarEvent[]): AppData => ({ ...normalize({}), people, events });

test('N17.7: compromisso antigo ganha pessoas vazias; ids repetidos ou inválidos saem', () => {
  const d = normalize({ events: [{ id: 'a', title: 'X', date: '2026-12-17' }, { id: 'b', title: 'Y', date: '2026-12-17', people: ['p', 'p', 3, ''] }] });
  assert.deepEqual(d.events[0].people, []);
  assert.deepEqual(d.events[1].people, ['p']);
});

test('N17.7: nomes juntos e próximos com a pessoa', () => {
  assert.equal(joinNames(['Pedro']), 'Pedro');
  assert.equal(joinNames(['Pedro', 'Ana', 'Lu']), 'Pedro, Ana e Lu');
  const evs = [E({ id: '1', date: '2026-12-24', people: ['p'] }), E({ id: '2', date: '2026-12-17', people: ['p', 'a'] }), E({ id: '3', date: '2026-12-10', people: ['p'] }), E({ id: '4', date: '2026-12-18' })];
  assert.deepEqual(eventsWith(evs, 'p', '2026-12-16').map((e) => e.id), ['2', '1']);
});

test('N17.7: depois do dia, pergunta se viu; "Vi" marca o dia do compromisso', () => {
  const pedro = P({ id: 'p', name: 'Pedro' });
  const ana = P({ id: 'a', name: 'Tia Ana' });
  const d = base([pedro, ana], [E({ id: 'tcc', people: ['p', 'a'] })]);
  assert.equal(metAsks(d, '2026-12-17').length, 0); // no dia, ainda não
  const [ask] = metAsks(d, '2026-12-18');
  assert.equal(ask.people.length, 2);
  assert.equal(metAskTitle(ask), 'Você viu Pedro e Tia Ana?');
  assert.equal(metAskYes(2), 'Vi os dois');
  assert.equal(metAsks(d, '2026-12-20').length, 0); // passou do prazo
  const after = markMet(d, 'tcc');
  assert.deepEqual(after.people.map((p) => p.seen), [['2026-12-17'], ['2026-12-17']]);
  assert.equal(metAsks(after, '2026-12-18').length, 0);
  // Pelo sino: Vi marca e tira o aviso; com Pessoas escondido, nada aparece.
  const n = allNotices(d, '2026-12-18', new Date(2026, 11, 18, 9)).find((x) => x.kind === 'encontro');
  assert.ok(n);
  assert.deepEqual(n.ask, { yes: 'Vi os dois', no: 'Não fui' });
  const done = noticeDone(d, n, '2026-12-18');
  assert.ok(done.people.every((p) => p.seen.includes('2026-12-17')));
  const hidden = { ...d, settings: { ...d.settings, hiddenModules: ['pessoas'] } };
  assert.equal(metAsks(hidden, '2026-12-18').length, 0);
});

test('N17.7: Ver no mapa abre o link ou busca o texto', () => {
  assert.equal(mapUrl(''), null);
  assert.equal(mapUrl('https://maps.app.goo.gl/x7Kq'), 'https://maps.app.goo.gl/x7Kq');
  assert.equal(mapUrl('Auditório da faculdade'), 'https://www.google.com/maps/search/?api=1&query=Audit%C3%B3rio%20da%20faculdade');
  assert.equal(isMapLink('https://maps.app.goo.gl/x7Kq'), true);
  assert.equal(locationLabel('https://maps.app.goo.gl/x7Kq'), 'Google Maps');
  assert.equal(locationLabel('Rua A, 10'), 'Rua A, 10');
});
