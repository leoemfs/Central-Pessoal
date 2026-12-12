import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData, Habit, Metamorfose } from './types.ts';
import { activeEdition, markFor, marks, metaHabits, metaWeek } from './metaAcompanhamento.ts';
import { allNotices } from './notices.ts';

const habit = (id: string, extra: Partial<Habit> = {}) => ({ id, name: id, archivedAt: null, ...extra }) as unknown as Habit;

function ativa(d: AppData, signedAt = '2026-12-15', status: Metamorfose['status'] = 'ativa'): AppData {
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status, createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: { newHabits: ['Ler'], choices: { velho: 'integrar', outro: 'pausar' }, goals: [], created: ['novo', 'modelo'], acceptedAt: '2026-12-10' },
    commitment: status === 'ativa' ? { text: 'x', name: 'Leo', signedAt, past: [] } : null,
    updatedAt: '',
  } as unknown as Metamorfose;
  return { ...d, metamorfoses: [ed] };
}

test('N13 p3: bloco só com a edição Ativa (compromisso assinado)', () => {
  const d = emptyData();
  assert.equal(activeEdition(d), undefined);
  assert.equal(activeEdition(ativa(d, '2026-12-15', 'andamento')), undefined);
  assert.equal(activeEdition(ativa(d))?.year, 2027);
});

test('N13 p3: hábitos da Metamorfose = criados no aceite + integrados, sem os arquivados', () => {
  const d = ativa({ ...emptyData(), habits: [habit('novo'), habit('velho'), habit('outro'), habit('solto'), habit('x', { archivedAt: '2027-01-01' })] });
  const ed = activeEdition(d)!;
  assert.deepEqual(metaHabits(d, ed, '2027-02-01').map((h) => h.id), ['novo', 'velho']);
  const sem = { ...d, habits: d.habits.map((h) => (h.id === 'novo' ? { ...h, archivedAt: '2027-01-20' } : h)) };
  assert.deepEqual(metaHabits(sem, ed, '2027-02-01').map((h) => h.id), ['velho']);
});

test('N13 p3: sono e água da semana contam só os dias que já passaram', () => {
  const d = emptyData();
  d.health.sleep = { '2027-01-04': { bed: '23:00', wake: '07:00', feel: null }, '2027-01-05': { bed: '00:00', wake: '07:00', feel: null }, '2027-01-12': { bed: '22:00', wake: '06:00', feel: null } };
  d.health.water.days = { '2027-01-04': d.health.water.goal, '2027-01-05': 100, '2027-01-06': d.health.water.goal };
  const w = metaWeek(d, '2027-01-04', '2027-01-05');
  assert.deepEqual(w, { nights: 2, sleepAvg: 450, waterDays: 1, days: 2 });
  assert.equal(metaWeek(d, '2027-01-04', '2027-02-01').waterDays, 2);
});

test('N13 p3: marcos de 3, 6 e 9 meses contam de 1º/01 (ou da assinatura, se depois)', () => {
  const d = ativa(emptyData());
  assert.deepEqual(marks(activeEdition(d)!).map((m) => m.date), ['2027-04-01', '2027-07-01', '2027-10-01']);
  const tarde = ativa(emptyData(), '2027-01-20');
  assert.deepEqual(marks(activeEdition(tarde)!).map((m) => m.date), ['2027-04-20', '2027-07-20', '2027-10-20']);
});

test('N13 p3: aviso do marco fica 14 dias no sino e respeita a chave', () => {
  const d = ativa(emptyData());
  assert.equal(markFor(d, '2027-03-31'), null);
  assert.equal(markFor(d, '2027-04-01')?.months, 3);
  assert.equal(markFor(d, '2027-04-14')?.months, 3);
  assert.equal(markFor(d, '2027-04-15'), null);
  assert.equal(markFor(d, '2027-07-05')?.months, 6);
  assert.equal(markFor({ ...d, settings: { ...d.settings, specialEvents: false } }, '2027-04-01'), null);
  const n = allNotices(d, '2027-07-02', new Date('2027-07-02T12:00:00')).find((x) => x.key === 'metamorfose:2027:6m');
  assert.ok(n, 'aviso de 6 meses no sino');
  assert.equal(n.edit.to, 'eventos');
});
