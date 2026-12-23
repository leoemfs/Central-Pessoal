/** C8: faturas numa passada só dão o mesmo resultado da conta antiga. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { getInvoice, invoiceClosingDate, invoiceDueDate, invoiceMonths, monthBills, openBills, payInvoice, type Invoice } from './finance.ts';
import type { AppData, CreditCard, Expense } from './types.ts';
import { addMonths, sum } from './utils.ts';

// As contas de antes do C8, guardadas aqui para comparar.
const oldMonths = (d: AppData, cardId: string) => [...new Set(d.expenses.filter((e) => e.cardId === cardId && e.invoiceMonth).map((e) => e.invoiceMonth as string))].sort();
function oldPaid(d: AppData, card: CreditCard, month: string): number {
  const date = card.paidInvoices[month];
  if (!date) return 0;
  const stored = card.paidAmounts?.[month];
  if (typeof stored === 'number') return stored;
  return sum(d.expenses.filter((e) => e.cardId === card.id && e.invoiceMonth === month && (e.purchaseDate ?? '') <= date).map((e) => e.amount));
}
function oldInvoice(d: AppData, card: CreditCard, month: string, today: string): Invoice {
  const items = d.expenses.filter((e) => e.cardId === card.id && e.invoiceMonth === month).sort((a, b) => (b.purchaseDate ?? '').localeCompare(a.purchaseDate ?? ''));
  const closingDate = invoiceClosingDate(card, month);
  const lastPaidAt = card.paidInvoices[month] ?? null;
  const total = sum(items.map((i) => i.amount));
  const paidAmount = oldPaid(d, card, month);
  const remaining = Math.max(0, sum([total, -paidAmount]));
  const paidAt = lastPaidAt && remaining === 0 ? lastPaidAt : null;
  return { card, month, dueDate: invoiceDueDate(card, month), closingDate, items, total, paidAt, paidAmount, remaining, lastPaidAt, status: paidAt ? 'paga' : today >= closingDate ? 'fechada' : 'aberta' };
}

const TODAY = '2026-12-23';

/** 3 cartões (um sem compras) e 1.200 despesas embaralhadas em 24 meses, algumas fora do cartão ou sem fatura. */
function sample(): AppData {
  let x = 77;
  const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
  const card = (id: string, paid: Partial<CreditCard> = {}): CreditCard => ({ id, name: id.toUpperCase(), closingDay: 10, dueDay: 17, limit: null, color: '#fff', paidInvoices: {}, createdAt: '', ...paid }) as CreditCard;
  const cards = [
    card('a', { paidInvoices: { '2026-03': '2026-03-17', '2026-04': '2026-04-05', '2026-05': '2026-05-17' }, paidAmounts: { '2026-05': 100 } }),
    card('b', { paidInvoices: { '2026-02': '2026-02-17' } }),
    card('vazio'),
  ];
  const expenses = Array.from({ length: 1200 }, (_, i) => {
    const m = addMonths('2025-06', Math.floor(rnd() * 24));
    const cardId = rnd() < 0.25 ? null : rnd() < 0.5 ? 'a' : 'b';
    const day = `${m}-${String(1 + Math.floor(rnd() * 28)).padStart(2, '0')}`;
    return { id: `e${i}`, description: `D${i}`, categoryId: 'c', amount: Math.round(rnd() * 30000) / 100, dueDate: day, paidAt: rnd() < 0.5 ? day : null, cardId, purchaseDate: rnd() < 0.05 ? null : day, invoiceMonth: cardId && rnd() > 0.02 ? m : null, kind: 'avulsa' } as unknown as Expense;
  });
  return { ...emptyData(), cards, expenses };
}

function same(d: AppData) {
  for (const c of d.cards) {
    assert.deepEqual(invoiceMonths(d, c.id), oldMonths(d, c.id));
    for (const m of [...oldMonths(d, c.id), '2030-01']) assert.deepEqual(getInvoice(d, c, m, TODAY), oldInvoice(d, c, m, TODAY));
  }
}

test('C8: faturas, meses e valores pagos iguais aos de antes', () => {
  const d = sample();
  assert.ok(oldMonths(d, 'a').length > 20);
  same(d);
  same(d); // de novo, já com as compras separadas
});

test('C8: compra nova, apagada, mudada de fatura ou fatura paga aparecem na hora', () => {
  const d = sample();
  same(d);
  const [first] = d.expenses.filter((e) => e.cardId === 'a' && e.invoiceMonth);
  same({ ...d, expenses: [...d.expenses, { ...first, id: 'nova', amount: 999 }] });
  same({ ...d, expenses: d.expenses.filter((e) => e.id !== first.id) });
  same({ ...d, expenses: d.expenses.map((e) => (e.id === first.id ? { ...e, invoiceMonth: '2027-12' } : e)) });
  same(payInvoice(d, 'a', first.invoiceMonth!, TODAY));
  same(d);
});

test('C8: contas em aberto e contas do mês saem com as mesmas faturas', () => {
  const d = sample();
  const open = openBills(d, '2027-06-30', TODAY).filter((b) => b.type === 'fatura');
  const want = d.cards.flatMap((c) => oldMonths(d, c.id).map((m) => oldInvoice(d, c, m, TODAY))).filter((i) => !i.paidAt && i.dueDate <= '2027-06-30');
  assert.deepEqual(open.map((b) => [b.key, b.amount]).sort(), want.map((i) => [`fatura:${i.card.id}:${i.month}`, i.remaining]).sort());
  assert.deepEqual(monthBills(d, '2026-05', TODAY).filter((b) => b.invoice).map((b) => b.amount), [oldInvoice(d, d.cards[0], '2026-05', TODAY).total, oldInvoice(d, d.cards[1], '2026-05', TODAY).total], 'mesmo vencimento: por nome');
});
