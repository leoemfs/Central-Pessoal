import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { addExpense, getInvoice } from './finance.ts';
import { addIncome } from './incomes.ts';
import { allNotices } from './notices.ts';
import { balances, billsDue, leftover, payBill, quickCategories, quickExpense, quickIncome, recentExpenses, repeatExpense, unpayBill } from './finWidgets.ts';
import type { AppData, CreditCard } from './types.ts';

const TODAY = '2026-12-15';
const card: CreditCard = { id: 'c1', name: 'Nubank', closingDay: 10, dueDay: 17, limit: null, color: '#8b5cf6', paidInvoices: {}, createdAt: '' };

function base(): AppData {
  const d = emptyData();
  return {
    ...d,
    cards: [card],
    categories: [
      { id: 'mer', name: 'Mercado', icon: 'cart', color: '#22c55e' },
      { id: 'tra', name: 'Transporte', icon: 'car', color: '#3b82f6' },
      { id: 'out', name: 'Outros', icon: 'tag', color: '#94a3b8' },
    ],
    incomeSources: [{ id: 'sal', name: 'Salário', icon: 'coins', color: '#22c55e' }],
    accounts: [{ id: 'a1', name: 'Itaú', color: '#f97316', kind: 'banco', startBalance: 1000, startDate: '2026-01-01', createdAt: '' } as AppData['accounts'][number]],
  };
}
const spend = (d: AppData, p: { cat: string; amount: number; card?: boolean; date?: string; desc?: string }) =>
  addExpense(d, { kind: 'avulsa', description: p.desc ?? 'X', categoryId: p.cat, method: p.card ? 'cartao' : 'pix', cardId: p.card ? 'c1' : null, date: p.date ?? TODAY, amounts: [p.amount], paidAt: p.card ? null : (p.date ?? TODAY), accountId: p.card ? null : 'a1' }, TODAY);

test('Sobra do mês: entradas − contas do mês, e quanto dá por dia até o dia 31 (hoje incluído)', () => {
  let d = addIncome(base(), { description: 'Salário', sourceId: 'sal', amount: 3000, date: '2026-12-05', recurring: false, receivedAt: '2026-12-05' }, TODAY);
  d = spend(d, { cat: 'mer', amount: 400 });
  const l = leftover(d, TODAY);
  assert.equal(l.sobra, 2600);
  assert.equal(l.daysLeft, 17);
  assert.equal(l.perDay, Math.floor(2600 / 17));
  assert.equal(l.endDay, '31/12');
  assert.equal(leftover(spend(base(), { cat: 'mer', amount: 50 }), TODAY).perDay, 0);
});

test('+ Gasto: a categoria mais usada vem primeiro e a última usada vem marcada', () => {
  let d = base();
  d = spend(d, { cat: 'tra', amount: 10 });
  d = spend(d, { cat: 'tra', amount: 10 });
  d = spend(d, { cat: 'mer', amount: 10 });
  // createdAt igual no mesmo instante: força a ordem
  d = { ...d, expenses: d.expenses.map((e, k) => ({ ...e, createdAt: `2026-12-1${k}T10:00:00Z` })) };
  const q = quickCategories(d, TODAY);
  assert.deepEqual(q.ids.slice(0, 2), ['tra', 'mer']);
  assert.equal(q.last, 'mer');
  assert.equal(quickCategories(base(), TODAY).last, 'mer');
});

test('+ Gasto: nasce pago hoje, com o nome da categoria e o jeito de pagar do último gasto dela', () => {
  let d = spend(base(), { cat: 'mer', amount: 80, card: true, date: '2026-12-01' });
  d = quickExpense(d, { amount: 25.5, categoryId: 'mer' }, TODAY);
  const e = d.expenses.at(-1)!;
  assert.equal(e.description, 'Mercado');
  assert.equal(e.cardId, 'c1');
  assert.equal(e.paidAt, null);
  d = quickExpense(d, { amount: 12, categoryId: 'tra' }, TODAY);
  const t = d.expenses.at(-1)!;
  assert.equal(t.method, 'pix');
  assert.equal(t.paidAt, TODAY);
  assert.equal(t.accountId, 'a1');
});

test('↺ repetir: lança o mesmo gasto hoje e ele vira o mais recente', () => {
  let d = spend(base(), { cat: 'tra', amount: 23.8, date: '2026-12-10', desc: 'Uber' });
  const id = d.expenses[0].id;
  d = repeatExpense(d, id, TODAY);
  assert.equal(d.expenses.length, 2);
  const r = d.expenses[1];
  assert.equal(r.description, 'Uber');
  assert.equal(r.amount, 23.8);
  assert.equal(r.paidAt, TODAY);
  assert.equal(r.accountId, 'a1');
  assert.equal(recentExpenses(d, 3).length, 2);
});

test('+ Entrada: entra hoje na conta, com o nome da fonte', () => {
  const d = quickIncome(base(), { amount: 600, sourceId: 'sal' }, TODAY);
  const i = d.incomes[0];
  assert.equal(i.description, 'Salário');
  assert.equal(i.receivedAt, TODAY);
  assert.equal(i.accountId, 'a1');
});

test('Paguei no widget paga no módulo e o aviso some do sino; Desfazer volta', () => {
  let d = addExpense(base(), { kind: 'avulsa', description: 'Luz', categoryId: 'out', method: 'boleto', cardId: null, date: '2026-12-14', amounts: [182], paidAt: null }, TODAY);
  const now = new Date('2026-12-15T10:00:00');
  const bill = billsDue(d, TODAY)[0];
  assert.equal(bill.title, 'Luz');
  assert.ok(allNotices(d, TODAY, now).some((n) => n.kind === 'conta'));
  const paid = payBill(d, bill.key, TODAY);
  assert.equal(paid.expenses[0].paidAt, TODAY);
  assert.equal(billsDue(paid, TODAY).length, 0);
  assert.ok(!allNotices(paid, TODAY, now).some((n) => n.kind === 'conta'));
  assert.equal(unpayBill(paid, bill.key).expenses[0].paidAt, null);
  // Fatura do cartão
  d = spend(base(), { cat: 'mer', amount: 300, card: true, date: '2026-12-05' });
  const fat = billsDue(d, TODAY).find((b) => b.type === 'fatura')!;
  assert.ok(fat);
  const p2 = payBill(d, fat.key, TODAY);
  assert.equal(getInvoice(p2, p2.cards[0], '2026-12', TODAY).paidAt, TODAY);
  const back = unpayBill(p2, fat.key);
  assert.equal(getInvoice(back, back.cards[0], '2026-12', TODAY).paidAt, null);
});

test('Saldos: cada conta, o total e o total no fim dos últimos 6 meses', () => {
  const d = spend(base(), { cat: 'mer', amount: 100 });
  const b = balances(d, TODAY);
  assert.equal(b.rows[0].balance, 900);
  assert.equal(b.total, 900);
  assert.equal(b.history.length, 6);
  assert.equal(b.history[0].month, '2026-07');
  assert.equal(b.history[4].total, 1000);
  assert.equal(b.history[5].total, 900);
});
