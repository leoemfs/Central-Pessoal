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

// ---------- N17.2: Agenda e avisos ----------
import { birthdayEvents, birthdayNotices, birthdayNoticeTitle, birthdayOn, removePerson, savePerson, syncBirthdayEvents } from './pessoas.ts';
import { emptyData } from './data.ts';
import { allNotices } from './notices.ts';
import { homeCardOn, modeOf, normalizeModes, setMode } from './widgets.ts';

test('birthdayOn: 29/02 vira 28/02 fora do ano bissexto', () => {
  assert.equal(birthdayOn('02-29', 2027), '2027-02-28');
  assert.equal(birthdayOn('02-29', 2028), '2028-02-29');
});

test('aniversários entram na Agenda este ano e no próximo, e saem com a pessoa', () => {
  const ana = P({ id: 'ana', name: 'Ana', relation: 'mãe', birthday: '03-10', birthYear: 1960 });
  let d = savePerson(ana)(emptyData());
  const evs = d.events.filter((e) => e.origin === 'aniversarios/abrir-ana');
  assert.deepEqual(evs.map((e) => e.date).sort(), [`${new Date().getFullYear()}-03-10`, `${new Date().getFullYear() + 1}-03-10`]);
  assert.match(evs[0].title, /Aniversário: Ana \(\d+\)/);
  // Sem mudança, devolve o mesmo objeto.
  assert.equal(syncBirthdayEvents(d), d);
  // Mudou a data: atualiza; o 🔔 escolhido fica.
  d = { ...d, events: d.events.map((e) => ({ ...e, remind: false })) };
  d = savePerson({ ...ana, birthday: '04-01' })(d);
  assert.ok(d.events.filter((e) => e.origin?.startsWith('aniversarios/')).every((e) => e.date.endsWith('-04-01') && e.remind === false));
  d = removePerson('ana')(d);
  assert.equal(d.events.length, 0);
});

test('módulo guardado: aniversários saem da Agenda', () => {
  const d = savePerson(P({ id: 'b', name: 'Bia', birthday: '05-05' }))(emptyData());
  const hidden = { ...d, settings: { ...d.settings, hiddenModules: ['pessoas'] } };
  assert.equal(birthdayEvents(hidden).length, 0);
  assert.equal(syncBirthdayEvents(hidden).events.length, 0);
});

test('sino: no dia e até 3 dias antes, com chaves diferentes', () => {
  const people = [P({ id: 'a', name: 'Ana', birthday: '12-15', birthYear: 1990 }), P({ id: 'b', name: 'Beto', birthday: '12-18' }), P({ id: 'c', name: 'Caio', birthday: '12-19' })];
  const list = birthdayNotices(people, '2026-12-15');
  assert.deepEqual(list.map((b) => b.person.id), ['a', 'b']);
  assert.equal(birthdayNoticeTitle(list[0]), 'Hoje é aniversário de Ana');
  assert.equal(birthdayNoticeTitle(list[1]), 'Aniversário de Beto em 3 dias');
  const d = syncBirthdayEvents({ ...emptyData(), people }, '2026-12-15');
  const ns = allNotices(d, '2026-12-15', new Date(2026, 11, 15, 8));
  const bday = ns.filter((n) => n.kind === 'aniversario');
  assert.deepEqual(bday.map((n) => n.key), ['aniversario:a:2026-12-15:dia', 'aniversario:b:2026-12-18:antes']);
  assert.equal(bday[0].group, 'hoje');
  assert.match(bday[0].meta, /faz 36/);
  // O compromisso da Agenda não repete o aviso.
  assert.equal(ns.filter((n) => n.kind === 'compromisso').length, 0);
});

test('Aniversários começa como "Os dois" (aviso e widget)', () => {
  assert.equal(modeOf({}, 'aniversarios'), 'ambos');
  assert.ok(homeCardOn({}, 'aniversario'));
  assert.deepEqual(setMode({}, 'aniversarios', 'ambos'), {});
  assert.deepEqual(setMode({}, 'aniversarios', 'aviso'), { aniversarios: 'aviso' });
  assert.deepEqual(normalizeModes({ aniversarios: 'aviso', contas: 'aviso' }), { aniversarios: 'aviso' });
  assert.equal(homeCardOn({ aniversarios: 'aviso' }, 'aniversario'), false);
});
