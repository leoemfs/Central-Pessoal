import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalizeHabit } from './data.ts';
import { addExpense, payExpense, splitAmount, type ExpenseInput } from './finance.ts';
import { defaultReviewWeek, weekReview, weekStart } from './review.ts';
import type { AppData } from './types.ts';

test('semana começa na segunda; na segunda a revisão abre a semana anterior', () => {
  assert.equal(weekStart('2026-11-04'), '2026-11-02'); // quarta
  assert.equal(weekStart('2026-11-08'), '2026-11-02'); // domingo
  assert.equal(weekStart('2026-11-09'), '2026-11-09'); // segunda
  assert.equal(defaultReviewWeek('2026-11-09'), '2026-11-02');
  assert.equal(defaultReviewWeek('2026-11-08'), '2026-11-02');
});

test('revisão junta núcleo, finanças, agenda e diário da semana', () => {
  const TODAY = '2026-11-08'; // domingo, fim da semana 02–08/11
  let d: AppData = {
    ...emptyData(),
    cards: [{ id: 'c', name: 'PicPay', closingDay: 10, dueDay: 17, limit: null, color: '#22c55e', paidInvoices: {}, createdAt: '' }],
    categories: [{ id: 'a', name: 'Alimentação', icon: 'utensils', color: '#f97316' }, { id: 'b', name: 'Compras', icon: 'bag', color: '#22c55e' }],
    habits: [
      normalizeHabit({ id: 'r', name: 'Fio dental', kind: 'ritual', createdAt: '2026-10-01T08:00:00', checks: ['2026-11-02', '2026-11-03', '2026-11-05'] }),
      normalizeHabit({ id: 'q', name: 'Refri', kind: 'abandonar', startDate: '2026-10-01', slips: ['2026-11-04'] }),
    ],
    events: [{ id: 'e', title: 'Dentista', date: '2026-11-04', time: '', location: '', description: '' }, { id: 'f', title: 'Viagem', date: '2026-11-12', time: '', location: '', description: '' }],
    tasks: [{ id: 't', title: 'X', notes: '', due: '2026-11-03', priority: 'media', tag: '', done: true, createdAt: '', doneAt: '2026-11-03T10:00:00' }],
    journal: [{ id: 'j', createdAt: '2026-11-05T21:00:00', title: 'Dia bom', summary: '', content: '', tag: '', photos: [], updatedAt: '' }],
  };
  const inp = (p: Partial<ExpenseInput>): ExpenseInput => ({ kind: 'avulsa', description: 'M', categoryId: 'a', method: 'pix', cardId: null, date: '2026-11-03', amounts: [100], paidAt: null, ...p });
  d = addExpense(d, inp({ paidAt: '2026-11-03' }), TODAY);
  d = addExpense(d, inp({ kind: 'parcelada', method: 'cartao', cardId: 'c', categoryId: 'b', date: '2026-11-06', amounts: splitAmount(600, 6) }), TODAY);
  d = addExpense(d, inp({ description: 'Luz', date: '2026-11-12', amounts: [180] }), TODAY);
  d = addExpense(d, inp({ description: 'Gás', date: '2026-11-01', amounts: [90] }), TODAY); // semana anterior, ainda aberto
  d = payExpense(d, d.expenses.find((e) => e.description === 'Gás')!.id, '2026-11-04', 90);

  const r = weekReview(d, '2026-11-02', TODAY);
  assert.equal(r.end, '2026-11-08');
  assert.deepEqual([r.routineDone, r.routineScheduled], [3, 7]);
  assert.equal(r.quitting[0].slips, 1);
  assert.equal(r.spent, 700, 'R$ 100 no pix + compra de R$ 600 no cartão (pelo total)');
  assert.equal(r.byCategory[0].categoryId, 'b');
  assert.equal(r.paid, 190, 'mercado pago dia 03 + gás pago dia 04');
  assert.ok(r.nextBills.some((b) => b.title === 'Luz'));
  assert.equal(r.events, 1);
  assert.equal(r.nextEvents, 1);
  assert.equal(r.tasksDone, 1);
  assert.equal(r.journal.length, 1);
});

test('M7: revisão traz autocuidado, caixinhas e vales da semana', async () => {
  const { normalize } = await import('./data.ts');
  const { weekReview } = await import('./review.ts');
  const d = normalize({
    version: 2,
    sessions: [{ id: 's1', date: '2026-11-10', type: 'meditacao', minutes: 10 }, { id: 's2', date: '2026-11-11', type: 'treino', minutes: 40 }, { id: 's3', date: '2026-11-01', type: 'treino', minutes: 40 }],
    boxes: [{ id: 'b', name: 'Viagem', color: '#22c55e', target: 1000, plan: null, moves: [{ id: 'm1', date: '2026-11-10', amount: 100, kind: 'plano', reason: null }, { id: 'm2', date: '2026-11-12', amount: 30, kind: 'retirada', reason: 'outro' }, { id: 'm3', date: '2026-10-01', amount: 500, kind: 'extra', reason: null }], createdAt: '2026-10-01' }],
    vouchers: [{ id: 'v', name: 'VR', color: '#f97316', recharge: null, startBalance: 500, startDate: '2026-11-01', recharged: [], createdAt: '2026-11-01' }],
    expenses: [{ id: 'e', amount: 42, dueDate: '2026-11-11', paidAt: '2026-11-11', method: 'vale', voucherId: 'v', description: 'Almoço' }],
  });
  const r = weekReview(d, '2026-11-09', '2026-11-13');
  assert.deepEqual(r.care, { mindMinutes: 10, workouts: 1, moves: 0, yoga: 0, total: 2 });
  assert.equal(r.saved.deposited, 100);
  assert.equal(r.saved.withdrawn, 30);
  assert.deepEqual(r.saved.boxes, [{ name: 'Viagem', amount: 70 }]);
  assert.equal(r.vouchers[0].spent, 42);
  assert.equal(r.vouchers[0].balance, 458);
});

test('I4: Saúde e Carreira na revisão, só com o que foi usado', async () => {
  const { normalize } = await import('./data.ts');
  const { careerReview, healthReview } = await import('./review.ts');
  const { newAppt } = await import('./consultas.ts');
  const { newMed, doseKey } = await import('./remedios.ts');
  const { newMeeting, newProject } = await import('./carreira.ts');
  const START = '2026-11-02';
  const TODAY = '2026-11-06'; // sexta
  const d = normalize({ version: 2 });
  assert.equal(healthReview(d, START, TODAY), null, 'sem uso, sem bloco');
  assert.equal(careerReview(d, START, TODAY), null);

  const med = { ...newMed('m', '2026-11-05', ''), name: 'Vitamina', times: ['08:00', '20:00'] };
  const h: AppData = {
    ...d,
    health: {
      ...d.health,
      sleep: { '2026-11-03': { bed: '23:00', wake: '06:00', feel: null }, '2026-11-04': { bed: '23:00', wake: '07:00', feel: null }, '2026-11-01': { bed: '23:00', wake: '02:00', feel: null } },
      meds: [med],
      taken: { '2026-11-05': { [doseKey('m', '08:00')]: '08:00', [doseKey('m', '20:00')]: '20:00' }, '2026-11-06': { [doseKey('m', '08:00')]: '08:00' } },
      appts: [newAppt('a', 'consulta', '', { date: '2026-11-04', done: true }), newAppt('b', 'consulta', '', { date: '2026-11-05' }), newAppt('c', 'consulta', '', { date: '2026-10-05', done: true })],
    },
  };
  assert.deepEqual(healthReview(h, START, TODAY), { sleep: { average: 450, nights: 2 }, water: null, meds: { full: 1, days: 2 }, appts: 1 });
  const w: AppData = { ...d, health: { ...d.health, water: { ...d.health.water, days: { '2026-11-03': 2500, '2026-11-04': 300 } } } };
  assert.deepEqual(healthReview(w, START, TODAY), { sleep: null, water: { met: 1, days: 5 }, meds: null, appts: 0 });
  assert.equal(healthReview(w, '2026-11-09', TODAY), null, 'semana que ainda não começou');

  const c: AppData = {
    ...d,
    career: {
      ...d.career,
      meetings: [{ ...newMeeting('r1', '2026-11-04'), title: 'Equipe' }, newMeeting('vazia', '2026-11-04'), { ...newMeeting('r2', '2026-11-10'), title: 'Outra' }],
      projects: [
        { ...newProject('p', ''), name: 'P', deliveries: [{ id: '1', text: 'a', date: '2026-11-03', done: true }, { id: '2', text: 'b', date: '2026-11-05', done: false }, { id: '3', text: 'c', date: '2026-10-20', done: false }, { id: '4', text: 'd', date: '2026-11-08', done: false }, { id: '5', text: 'e', date: null, done: false }] },
        { ...newProject('q', ''), name: 'Q', status: 'concluido', deliveries: [{ id: '6', text: 'f', date: '2026-10-01', done: false }] },
      ],
    },
  };
  assert.deepEqual(careerReview(c, START, TODAY), { meetings: 1, deliveriesDone: 1, deliveries: 3, late: 2 });
  assert.deepEqual(careerReview(c, '2026-10-26', TODAY), { meetings: 0, deliveriesDone: 0, deliveries: 0, late: 1 });
});
