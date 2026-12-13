import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, seedCategories } from './data.ts';
import { addExpense } from './finance.ts';
import { addIncome } from './incomes.ts';
import { yearMonths, yearReport } from './yearReport.ts';
import type { AppData } from './types.ts';

const TODAY = '2026-03-10';
const cat = (d: AppData, name: string) => d.categories.find((c) => c.name === name)!.id;
function spend(d: AppData, name: string, date: string, amount: number): AppData {
  return addExpense(d, { kind: 'avulsa', description: name, categoryId: cat(d, name), method: 'pix', cardId: null, date, amounts: [amount], paidAt: null }, date);
}
function earn(d: AppData, date: string, amount: number): AppData {
  return addIncome(d, { description: 'Salário', sourceId: d.incomeSources[0]?.id ?? 'x', amount, date, recurring: false, receivedAt: date }, date);
}

test('ano: 12 meses', () => {
  assert.deepEqual(yearMonths(2026).slice(0, 2), ['2026-01', '2026-02']);
  assert.equal(yearMonths(2026).length, 12);
});

test('ano: totais, mês a mês, categorias e comparação no mesmo período', () => {
  let d = seedCategories(emptyData());
  d = spend(d, 'Lazer', '2026-01-05', 300);
  d = spend(d, 'Alimentação', '2026-02-05', 700);
  d = earn(d, '2026-01-05', 2000);
  d = earn(d, '2026-02-05', 2000);
  // Ano anterior: jan a mar contam; dezembro fica fora da comparação.
  d = spend(d, 'Lazer', '2025-01-05', 200);
  d = spend(d, 'Alimentação', '2025-02-05', 1000);
  d = spend(d, 'Alimentação', '2025-12-05', 5000);
  d = earn(d, '2025-01-05', 3000);
  const r = yearReport(d, 2026, TODAY);
  assert.equal(r.income, 4000);
  assert.equal(r.expense, 1000);
  assert.equal(r.balance, 3000);
  assert.equal(r.months[0].expense, 300);
  assert.equal(r.months[1].income, 2000);
  assert.equal(r.categories[0].categoryId, cat(d, 'Alimentação'));
  assert.equal(r.categories[0].share, 0.7);
  assert.equal(r.partial, true);
  assert.equal(r.upTo, 3);
  assert.ok(r.compare);
  assert.ok(Math.abs(r.compare.expense! - (1000 / 1200 - 1)) < 1e-9);
  assert.equal(r.compare.rise?.categoryId, cat(d, 'Lazer'));
  assert.equal(r.compare.fall?.categoryId, cat(d, 'Alimentação'));
});

test('ano: sem ano anterior, sem comparação', () => {
  let d = seedCategories(emptyData());
  d = spend(d, 'Lazer', '2026-01-05', 300);
  const r = yearReport(d, 2026, TODAY);
  assert.equal(r.compare, null);
  assert.equal(yearReport(d, 2025, TODAY).expense, 0);
});
