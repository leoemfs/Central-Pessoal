import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { accountBalance, accountMoves, addTransfer, adjustBalance, adjustWithEntry, defaultAccount, removeAccount, totalBalance } from './accounts.ts';
import { addExpense, payExpense, type ExpenseInput } from './finance.ts';
import { addIncome, receiveIncome } from './incomes.ts';
import { deposit, newBox, withdraw } from './boxes.ts';
import type { AppData, BankAccount } from './types.ts';

const nubank: BankAccount = { id: 'nu', name: 'Nubank', color: '#8b5cf6', kind: 'banco', startBalance: 1000, startDate: '2026-12-01', createdAt: '' };
const picpay: BankAccount = { id: 'pp', name: 'PicPay', color: '#22c55e', kind: 'banco', startBalance: 100, startDate: '2026-12-01', createdAt: '' };
const carteira: BankAccount = { id: 'ct', name: 'Carteira', color: '#eab308', kind: 'dinheiro', startBalance: 50, startDate: '2026-12-01', createdAt: '' };
const base = (): AppData => ({ ...emptyData(), accounts: [nubank, picpay, carteira], categories: [{ id: 'cat', name: 'Outros', icon: 'tag', color: '#94a3b8' }] });
const exp = (p: Partial<ExpenseInput>): ExpenseInput => ({ kind: 'avulsa', description: 'X', categoryId: 'cat', method: 'debito', cardId: null, date: '2026-12-05', amounts: [30], paidAt: '2026-12-05', ...p });
const bal = (d: AppData, id: string) => accountBalance(d, d.accounts.find((a) => a.id === id)!);

test('contas: despesa paga no débito desconta da conta; em aberto, ainda não', () => {
  let d = addExpense(base(), exp({ accountId: 'nu' }), '2026-12-05');
  assert.equal(bal(d, 'nu'), 970);
  d = addExpense(d, exp({ accountId: 'pp', paidAt: null, amounts: [20] }), '2026-12-05');
  assert.equal(bal(d, 'pp'), 100);
  const pend = d.expenses.find((e) => e.accountId === 'pp')!;
  d = payExpense(d, pend.id, '2026-12-06', 20);
  assert.equal(bal(d, 'pp'), 80);
});

test('contas: ao pagar, dá para escolher (ou trocar) a conta', () => {
  let d = addExpense(base(), exp({ paidAt: null }), '2026-12-05');
  const e = d.expenses[0];
  assert.equal(e.accountId, null);
  d = payExpense(d, e.id, '2026-12-05', 30, 'ct');
  assert.equal(bal(d, 'ct'), 20);
});

test('contas: crédito e vale não mexem na conta, mesmo se vier conta junto', () => {
  const d0 = { ...base(), cards: [{ id: 'c', name: 'Cartão', closingDay: 10, dueDay: 17, limit: null, color: '#000', paidInvoices: {}, createdAt: '' }] };
  const d = addExpense(d0, exp({ method: 'cartao', cardId: 'c', accountId: 'nu', paidAt: null }), '2026-12-05');
  assert.ok(!d.expenses[0].accountId);
  assert.equal(bal(d, 'nu'), 1000);
});

test('contas: conta fixa passa a conta para os próximos meses', () => {
  const d = addExpense(base(), exp({ kind: 'fixa', accountId: 'nu', paidAt: null }), '2026-12-05');
  assert.ok(d.expenses.length >= 2);
  assert.ok(d.expenses.every((e) => e.accountId === 'nu'));
  assert.equal(d.series[0].accountId, 'nu');
});

test('contas: o que aconteceu antes do cadastro já está no saldo informado', () => {
  const d = addExpense(base(), exp({ accountId: 'nu', date: '2026-11-20', paidAt: '2026-11-20' }), '2026-12-05');
  assert.equal(bal(d, 'nu'), 1000);
});

test('contas: salário recebido soma na conta; previsto, só quando marcar recebido', () => {
  let d = addIncome(base(), { description: 'Salário', sourceId: 's', amount: 4000, date: '2026-12-05', recurring: true, receivedAt: '2026-12-05', accountId: 'nu' }, '2026-12-05');
  assert.equal(bal(d, 'nu'), 5000);
  const jan = d.incomes.find((i) => i.date === '2027-01-05')!;
  assert.equal(jan.accountId, 'nu');
  d = addIncome(d, { description: 'Freela', sourceId: 's', amount: 300, date: '2026-12-10', recurring: false, receivedAt: null, accountId: 'pp' }, '2026-12-05');
  assert.equal(bal(d, 'pp'), 100);
  d = receiveIncome(d, d.incomes.find((i) => i.description === 'Freela')!.id, '2026-12-10', 300);
  assert.equal(bal(d, 'pp'), 400);
});

test('contas: guardar na caixinha tira da conta dela; tirar devolve (motivo opcional)', () => {
  const box = { ...newBox({ name: 'Reserva', target: null, color: '#000', plan: null, accountId: 'pp' }) };
  let d: AppData = { ...base(), boxes: [box] };
  d = deposit(box.id, 60, '2026-12-05', false)(d);
  assert.equal(bal(d, 'pp'), 40);
  d = withdraw(box.id, 25, '2026-12-06', null)(d);
  assert.equal(bal(d, 'pp'), 65);
  assert.equal(d.boxes[0].moves[1].reason, null);
  assert.deepEqual(accountMoves(d, d.accounts[1]).map((m) => m.amount), [25, -60]);
});

test('contas: transferência sai de uma e entra na outra; o total não muda', () => {
  const before = totalBalance(base());
  const d = addTransfer(base(), { fromId: 'nu', toId: 'pp', amount: 200, date: '2026-12-05' });
  assert.equal(bal(d, 'nu'), 800);
  assert.equal(bal(d, 'pp'), 300);
  assert.equal(totalBalance(d), before);
  assert.equal(addTransfer(base(), { fromId: 'nu', toId: 'nu', amount: 10, date: '2026-12-05' }).transfers.length, 0);
});

test('contas: ajustar saldo bate com o banco sem mexer no histórico', () => {
  let d = addExpense(base(), exp({ accountId: 'nu' }), '2026-12-05');
  d = adjustBalance(d, 'nu', 950.5);
  assert.equal(bal(d, 'nu'), 950.5);
  assert.equal(d.expenses.length, 1);
});

test('contas: ajustar saldo pode lançar a diferença como gasto ou entrada (M68)', () => {
  const opt = { categoryId: 'cat', sourceId: 'sal', date: '2026-12-05' };
  let d: AppData = { ...base(), incomeSources: [{ id: 'sal', name: 'Salário', icon: 'tag', color: '#22c55e' }] as AppData['incomeSources'] };
  d = adjustWithEntry(d, 'nu', 920, opt);
  assert.equal(bal(d, 'nu'), 920);
  const e = d.expenses[0];
  assert.deepEqual([e.amount, e.categoryId, e.method, e.paidAt, e.accountId, e.description], [80, 'cat', 'debito', '2026-12-05', 'nu', 'Ajuste de saldo']);
  assert.equal(d.accounts.find((a) => a.id === 'nu')!.startBalance, 1000);
  d = adjustWithEntry(d, 'ct', 40, { ...opt, description: 'Lanche' });
  assert.equal(d.expenses[1].method, 'dinheiro');
  assert.equal(d.expenses[1].description, 'Lanche');
  d = adjustWithEntry(d, 'pp', 150, opt);
  assert.equal(bal(d, 'pp'), 150);
  assert.deepEqual([d.incomes[0].amount, d.incomes[0].receivedAt, d.incomes[0].accountId], [50, '2026-12-05', 'pp']);
  assert.equal(adjustWithEntry(d, 'pp', 150, opt), d);
});

test('contas: excluir a conta solta o que estava ligado a ela', () => {
  let d = addExpense(base(), exp({ accountId: 'nu' }), '2026-12-05');
  d = addTransfer(d, { fromId: 'nu', toId: 'pp', amount: 10, date: '2026-12-05' });
  d = removeAccount(d, 'nu');
  assert.equal(d.accounts.length, 2);
  assert.equal(d.expenses[0].accountId, null);
  assert.equal(d.transfers.length, 0);
});

test('contas: conta sugerida pela forma de pagamento', () => {
  const accs = base().accounts;
  assert.equal(defaultAccount(accs, 'dinheiro'), 'ct');
  assert.equal(defaultAccount(accs, 'pix'), 'nu');
  assert.equal(defaultAccount(accs, 'cartao'), null);
  assert.equal(defaultAccount([], 'pix'), null);
});

test('contas: backup antigo ganha listas vazias; contas e transferências passam pelo normalize', () => {
  const old = normalize({ version: 2 } as unknown);
  assert.deepEqual(old.accounts, []);
  assert.deepEqual(old.transfers, []);
  const d = normalize({ version: 2, accounts: [{ id: 'a', name: '', startBalance: 'x' }], transfers: [{ id: 't', fromId: 'a', toId: 'b', amount: -5, date: '2026-12-01' }], boxes: [{ id: 'b', name: 'R', moves: [] }] } as unknown);
  assert.equal(d.accounts[0].name, 'Conta');
  assert.equal(d.accounts[0].startBalance, 0);
  assert.equal(d.accounts[0].kind, 'banco');
  assert.equal(d.transfers.length, 0);
  assert.equal(d.boxes[0].accountId, null);
});

test('contas (M59 c): fatura paga por uma conta desconta dela; reabrir devolve', async () => {
  const { payInvoice, unpayInvoice } = await import('./finance.ts');
  const d0 = { ...base(), cards: [{ id: 'c', name: 'Visa', closingDay: 1, dueDay: 10, limit: null, color: '#000', paidInvoices: {}, createdAt: '' }] };
  let d = addExpense(d0, exp({ method: 'cartao', cardId: 'c', paidAt: null, amounts: [200] }), '2026-12-05');
  const month = d.expenses[0].invoiceMonth!;
  d = payInvoice(d, 'c', month, '2026-12-10', 'nu');
  assert.equal(bal(d, 'nu'), 800);
  assert.equal(accountMoves(d, d.accounts[0])[0].label, 'Fatura Visa');
  d = unpayInvoice(d, 'c', month);
  assert.equal(bal(d, 'nu'), 1000);
  d = payInvoice(d, 'c', month, '2026-12-10');
  assert.equal(bal(d, 'nu'), 1000);
  d = payInvoice(d, 'c', month, '2026-12-10', 'pp');
  assert.equal(removeAccount(d, 'pp').cards[0].invoiceAccounts?.[month], undefined);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).cards[0].invoiceAccounts, { [month]: 'pp' });
});

test('contas (M59 c): Balanço do mês (começo, agora, entrou, saiu; transferência não conta)', async () => {
  const { monthBalance } = await import('./accounts.ts');
  let d = addExpense(base(), exp({ accountId: 'nu', amounts: [100], date: '2026-12-03', paidAt: '2026-12-03' }), '2026-12-03');
  d = addTransfer(d, { fromId: 'nu', toId: 'pp', amount: 50, date: '2026-12-04' });
  const nov = monthBalance(d, '2026-11', '2026-12-10');
  assert.equal(nov.rows.length, 0);
  d = addExpense(d, exp({ accountId: 'nu', amounts: [40], date: '2027-01-02', paidAt: '2027-01-02' }), '2027-01-02');
  const dez = monthBalance(d, '2026-12', '2027-01-05');
  assert.deepEqual([dez.start, dez.now, dez.inflow, dez.outflow], [1150, 1050, 0, 100]);
  const jan = monthBalance(d, '2027-01', '2027-01-05');
  assert.deepEqual([jan.start, jan.now, jan.outflow], [1050, 1010, 40]);
});
