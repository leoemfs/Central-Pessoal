import { test } from 'node:test';
import assert from 'node:assert/strict';
import { agoLabel, avatarOf, byLongestAway, inLabel, nextBirthday, normalizePeople, peopleOf, relationOptions, telHref, toggleSeen, toggleTalked, lastContact, lastSeen, contactStatus, overdueContacts, photosWith, contactNoticeTitle, visitEvents, syncVisitEvents, upcomingBirthdays, validBirthday, whatsHref } from './pessoas.ts';
import { normalize } from './data.ts';
import type { JournalEntry, Person } from './types.ts';

const P = (o: Partial<Person>): Person => ({ id: o.name ?? 'x', name: '', relation: '', group: 'familia', emoji: '', birthday: null, birthYear: null, why: '', phone: '', address: '', seen: [], talked: [], every: 0, visit: null, createdAt: '', ...o });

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
import { allNotices, noticeDone } from './notices.ts';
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

// ---------- N17.3 Visitas e contato ----------

test('dados antigos: sem intervalo, sem "Falei" e sem visita; valores ruins voltam ao padrão', () => {
  const [a, b] = normalizePeople([{ id: 'a' }, { id: 'b', every: 12, talked: ['2026-12-01', 'x'], visit: { date: '2026-12-20', time: '9h' } }]);
  assert.equal(a.every, 0);
  assert.deepEqual(a.talked, []);
  assert.equal(a.visit, null);
  assert.equal(b.every, 0);
  assert.deepEqual(b.talked, ['2026-12-01']);
  assert.deepEqual(b.visit, { date: '2026-12-20', time: '' });
  assert.equal(normalizePeople([{ id: 'c', every: 30 }])[0].every, 30);
});

test('Falei hoje conta como contato; "viu" ganha no mesmo dia', () => {
  let p = P({ seen: ['2026-12-01'] });
  p = toggleTalked(p, '2026-12-10');
  assert.equal(lastSeen(p), '2026-12-10');
  assert.deepEqual(lastContact(p), { day: '2026-12-10', how: 'falou' });
  p = toggleSeen(p, '2026-12-10');
  assert.deepEqual(lastContact(p), { day: '2026-12-10', how: 'viu' });
  assert.deepEqual(toggleTalked(p, '2026-12-10').talked, []);
});

test('prazo: sem intervalo não avisa; sem contato conta do dia em que entrou', () => {
  assert.equal(contactStatus(P({ seen: ['2026-01-01'] }), '2026-12-15'), null);
  const nova = P({ every: 30, createdAt: '2026-12-01T10:00:00.000Z' });
  assert.equal(contactStatus(nova, '2026-12-15')!.late, -16);
  const vo = P({ id: 'vo', name: 'Vó Maria', every: 30, seen: ['2026-11-05'] });
  const c = contactStatus(vo, '2026-12-15')!;
  assert.equal(c.due, '2026-12-05');
  assert.equal(c.late, 10);
  assert.equal(contactNoticeTitle(c), 'Vó Maria: faz 5 semanas sem contato');
});

test('atrasados: o mais atrasado primeiro; visita marcada segura o aviso', () => {
  const a = P({ id: 'a', name: 'Ana', every: 7, talked: ['2026-12-01'] });
  const b = P({ id: 'b', name: 'Beto', every: 30, seen: ['2026-10-01'] });
  const c = P({ id: 'c', name: 'Caio', every: 7, seen: ['2026-12-14'] });
  assert.deepEqual(overdueContacts([a, b, c], '2026-12-15').map((x) => x.person.id), ['b', 'a']);
  const bVisit = { ...b, visit: { date: '2026-12-20', time: '' } };
  assert.deepEqual(overdueContacts([a, bVisit, c], '2026-12-15').map((x) => x.person.id), ['a']);
});

test('sino: contato atrasado é aviso leve e "Falei hoje" tira', () => {
  const vo = P({ id: 'vo', name: 'Vó Maria', relation: 'avó', every: 30, seen: ['2026-11-05'] });
  const d = { ...emptyData(), people: [vo] };
  const ns = allNotices(d, '2026-12-15', new Date(2026, 11, 15, 8)).filter((n) => n.kind === 'contato');
  assert.equal(ns.length, 1);
  assert.equal(ns[0].key, 'contato:vo:2026-12-05');
  assert.equal(ns[0].group, 'hoje');
  assert.equal(ns[0].done, 'Falei hoje');
  assert.match(ns[0].meta, /Avó · combinado: todo mês · viu em 05\/11/);
  const after = noticeDone(d, ns[0], '2026-12-15');
  assert.deepEqual(after.people[0].talked, ['2026-12-15']);
  assert.equal(allNotices(after, '2026-12-15', new Date(2026, 11, 15, 8)).filter((n) => n.kind === 'contato').length, 0);
  // Módulo guardado: nada.
  const hidden = { ...d, settings: { ...d.settings, hiddenModules: ['pessoas'] } };
  assert.equal(allNotices(hidden, '2026-12-15', new Date(2026, 11, 15, 8)).filter((n) => n.kind === 'contato').length, 0);
});

test('visita marcada vira compromisso; a que passou fica, a trocada sai', () => {
  const ana = P({ id: 'ana', name: 'Ana', relation: 'mãe', visit: { date: '2026-12-20', time: '15:00' } });
  let d = syncVisitEvents({ ...emptyData(), people: [ana] }, '2026-12-15');
  assert.deepEqual(d.events.map((e) => [e.id, e.date, e.time, e.origin]), [['pes-v-ana-2026-12-20', '2026-12-20', '15:00', 'visitas/abrir-ana']]);
  assert.match(d.events[0].title, /Visita: Ana/);
  assert.equal(syncVisitEvents(d, '2026-12-15'), d);
  // Trocou o dia antes da visita: a antiga sai.
  d = syncVisitEvents({ ...d, people: [{ ...ana, visit: { date: '2026-12-22', time: '' } }] }, '2026-12-15');
  assert.deepEqual(d.events.map((e) => e.date), ['2026-12-22']);
  // Depois da visita, ela fica na Agenda mesmo marcando a próxima.
  d = syncVisitEvents({ ...d, people: [{ ...ana, visit: { date: '2027-01-10', time: '' } }] }, '2026-12-25');
  assert.deepEqual(d.events.map((e) => e.date).sort(), ['2026-12-22', '2027-01-10']);
  assert.equal(visitEvents({ ...d, settings: { ...d.settings, hiddenModules: ['pessoas'] } }, '2026-12-25').length, 0);
  // Pessoa saiu da lista: as visitas dela saem.
  assert.equal(syncVisitEvents({ ...d, people: [] }, '2026-12-25').events.length, 0);
});

// ---------- N17.4 Vida fora do celular ----------
import { offlinePhrase, messageInvite, weekCompany, OFFLINE_EVERY } from './pessoas.ts';
import { dayToques } from './toques.ts';

test('frase do Início aparece só de vez em quando e nunca sem pessoas', () => {
  const people = [P({ name: 'Ana' })];
  const days = Array.from({ length: 9 }, (_, i) => `2026-12-${String(10 + i).padStart(2, '0')}`);
  const shown = days.filter((d) => offlinePhrase(people, d));
  assert.equal(shown.length, 9 / OFFLINE_EVERY);
  assert.equal(offlinePhrase([], shown[0]), null);
});

test('convite de mensagem: atrasado primeiro, some se já falou com alguém hoje', () => {
  const ana = P({ name: 'Ana', seen: ['2026-12-10'] });
  const bia = P({ name: 'Bia', seen: ['2026-11-01'], every: 7 });
  assert.equal(messageInvite([ana, bia], '2026-12-15')?.name, 'Bia');
  assert.equal(messageInvite([ana, P({ name: 'Caio' })], '2026-12-15')?.name, 'Caio');
  assert.equal(messageInvite([ana, { ...bia, talked: ['2026-12-15'] }], '2026-12-15'), null);
  assert.equal(messageInvite([], '2026-12-15'), null);
});

test('com quem você esteve: só dias da semana, quem viu primeiro', () => {
  const ana = P({ name: 'Ana', talked: ['2026-12-15', '2026-12-14'] });
  const bia = P({ name: 'Bia', seen: ['2026-12-16'] });
  const caio = P({ name: 'Caio', seen: ['2026-12-01'] });
  const w = weekCompany([ana, bia, caio], '2026-12-14', '2026-12-20');
  assert.deepEqual(w.map((c) => [c.person.name, c.seen, c.talked]), [['Bia', 1, 0], ['Ana', 0, 2]]);
});

test('toque de Pessoas: só depois da sessão longa, respeita Dia livre, silêncio e dispensa', () => {
  const d0 = normalize({ people: [P({ name: 'Ana Souza', createdAt: '2026-12-01T10:00:00Z' })] });
  const has = (d: typeof d0, now = '15:00', min = 25, dis: Record<string, string> = {}) => dayToques(d, '2026-12-15', now, dis, min).some((t) => t.id === 'pessoas');
  assert.equal(has(d0, '15:00', 5), false);
  assert.equal(has(d0), true);
  assert.match(dayToques(d0, '2026-12-15', '15:00', {}, 25).find((t) => t.id === 'pessoas')!.title, /Ana/);
  assert.equal(has(d0, '23:00'), false);
  assert.equal(has({ ...d0, freeDay: { day: '2026-12-15' } as typeof d0.freeDay }), false);
  assert.equal(has(d0, '15:00', 25, { 'toque:pessoas:2026-12-15': '2026-12-15' }), false);
  const off = { ...d0, settings: { ...d0.settings, notices: { ...d0.settings.notices, toques: { ...d0.settings.notices.toques, items: { ...d0.settings.notices.toques.items, pessoas: { on: false, time: '' } } } } } };
  assert.equal(has(off), false);
  assert.equal(has({ ...d0, people: [] }), false);
});

test('N17.5b: widget "Faz tempo que não vê"', async () => {
  const { missingPeople, missLabel, MISS_DAYS } = await import('./pessoas.ts');
  const today = '2026-12-15';
  const list = [
    P({ name: 'Ana', every: 7, seen: ['2026-11-20'] }), // 25 dias; prazo de 7: 18 dias atrasada
    P({ name: 'Bia', every: 30, seen: ['2026-12-01'] }), // dentro do prazo
    P({ name: 'Caio', seen: ['2026-10-01'] }), // sem intervalo, 75 dias
    P({ name: 'Duda', talked: ['2026-12-01'] }), // sem intervalo, 14 dias: fica fora
    P({ name: 'Edu', every: 7, seen: ['2026-11-01'], visit: { date: '2026-12-20', time: '' } }), // visita marcada segura
    P({ name: 'Fê', createdAt: '2026-09-01T10:00:00.000Z' }), // nunca vista, na lista há mais de 30 dias
    P({ name: 'Gil', seen: [today], every: 7 }), // vista hoje
  ];
  const m = missingPeople(list, today);
  assert.deepEqual(m.map((x) => x.person.name), ['Ana', 'Fê', 'Caio']);
  assert.equal(missLabel(m[0]), 'faz 3 semanas');
  assert.equal(missLabel(m[1]), 'ainda sem encontro anotado');
  assert.equal(missingPeople(list, today, 1).length, 1);
  assert.equal(missingPeople([P({ name: 'Hugo', seen: [`2026-11-${String(15 - (MISS_DAYS - 30)).padStart(2, '0')}`] })], today).length, 1);
  assert.deepEqual(missingPeople([], today), []);
});

test('N17.5b: Diário guarda com quem foi o dia', async () => {
  const { peopleNames } = await import('./pessoas.ts');
  const ppl = [P({ id: 'a', name: 'Ana' }), P({ id: 'b', name: 'Bruno' })];
  assert.deepEqual(peopleNames(ppl, ['b', 'sumiu', 'a']), ['Ana', 'Bruno']);
  assert.deepEqual(peopleNames(ppl, undefined), []);
  const d = normalize({ journal: [{ id: 'j1', title: 'Almoço', people: ['a', 3, 'a', ''] }, { id: 'j2', title: 'Velho' }] });
  assert.deepEqual(d.journal.map((j) => j.people), [['a'], []]);
});

test('N17.6: "O que significa pra você" guarda texto maior (até 1000)', () => {
  const longo = 'a'.repeat(1200);
  const [p] = normalizePeople([{ id: 'x', name: 'Vó', why: longo }]);
  assert.equal(p.why.length, 1000);
  assert.equal(normalizePeople([{ id: 'y', name: 'Tio', why: 'b'.repeat(500) }])[0].why.length, 500);
});

test('N17.8: endereço é guardado, e dados antigos ganham o campo vazio', () => {
  const [a, b] = normalizePeople([{ id: 'a', name: 'Ana', address: 'Rua das Flores, 10' }, { id: 'b', name: 'Bia' }]);
  assert.equal(a.address, 'Rua das Flores, 10');
  assert.equal(b.address, '');
});

test('4E: Fotos juntos vêm dos registros do Diário com a pessoa marcada, da mais nova para a mais antiga', () => {
  const e = (id: string, day: string, photos: string[], people?: string[]) => ({ id, createdAt: `${day}T12:00:00.000Z`, photos: photos.map((p) => ({ id: p, type: 'image/jpeg', w: 1, h: 1 })), people }) as unknown as JournalEntry;
  const journal = [e('1', '2026-12-01', ['a', 'b'], ['ana']), e('2', '2026-12-10', ['c'], ['bia', 'ana']), e('3', '2026-12-11', ['d'], ['bia']), e('4', '2026-12-12', ['f']), e('5', '2026-12-13', [], ['ana'])];
  assert.deepEqual(photosWith(journal, 'ana').map((p) => p.id), ['c', 'a', 'b']);
  assert.deepEqual(photosWith(journal, 'zeca'), []);
});
