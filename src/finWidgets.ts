/**
 * E81, módulo 1: regras dos widgets de Finanças no Início (Sobra do mês, Contas a vencer, Saldos).
 * Os botões chamam as mesmas regras do módulo e do sino: pagar no widget paga no módulo e o aviso some sozinho.
 */
import type { AppData, Expense } from './types.ts';
import { addExpense, openBills, payExpense, payInvoice, unpayExpense, unpayInvoice, type Bill } from './finance.ts';
import { addIncome, monthBalance } from './incomes.ts';
import { accountBalance, defaultAccount, monthBalance as accountsMonth } from './accounts.ts';
import { addDays, addMonths, monthKey } from './utils.ts';

const lastDay = (month: string) => {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m, 0).getDate();
};

/** Sobra prevista do mês (tudo o que entra − tudo o que vence) e quanto dá por dia até o fim do mês (hoje incluído). */
export function leftover(d: AppData, today: string) {
  const month = monthKey(today);
  const b = monthBalance(d, month, today);
  const daysLeft = lastDay(month) - Number(today.slice(8, 10)) + 1;
  const perDay = b.planned > 0 ? Math.floor(b.planned / daysLeft) : 0;
  return { sobra: b.planned, perDay, daysLeft, endDay: `${String(lastDay(month)).padStart(2, '0')}/${month.slice(5)}`, ...b };
}

/** Gastos lançados à mão (avulsos), do mais novo para o mais antigo. */
export function recentExpenses(d: AppData, n = 3): Expense[] {
  return d.expenses
    .filter((e) => e.kind === 'avulsa' && !e.listId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, n);
}

/** Até `n` categorias mais usadas nos gastos avulsos dos últimos 90 dias; a última usada vem marcada. */
export function quickCategories(d: AppData, today: string, n = 4): { ids: string[]; last: string | null } {
  const from = addDays(today, -90);
  const recent = recentExpenses(d, Infinity).filter((e) => e.createdAt.slice(0, 10) >= from);
  const count = new Map<string, number>();
  for (const e of recent) count.set(e.categoryId, (count.get(e.categoryId) ?? 0) + 1);
  const valid = new Set(d.categories.map((c) => c.id));
  const ids = [...count.entries()].filter(([id]) => valid.has(id)).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  for (const c of d.categories) if (!ids.includes(c.id)) ids.push(c.id);
  const last = recent.find((e) => valid.has(e.categoryId))?.categoryId ?? ids[0] ?? null;
  const top = ids.slice(0, n);
  if (last && !top.includes(last)) top[top.length - 1] = last;
  return { ids: top, last };
}

/** Como pagar um gasto novo da categoria: igual ao último gasto dela (cartão, Pix, conta); sem nenhum, Pix na conta padrão. */
function payWay(d: AppData, categoryId: string) {
  const prev = recentExpenses(d, Infinity).find((e) => e.categoryId === categoryId && !e.voucherId);
  if (prev?.cardId && d.cards.some((c) => c.id === prev.cardId)) return { method: 'cartao' as const, cardId: prev.cardId, accountId: null };
  const method = prev && prev.method !== 'cartao' && prev.method !== 'vale' ? prev.method : 'pix';
  const accountId = prev?.accountId && d.accounts.some((a) => a.id === prev.accountId) ? prev.accountId : defaultAccount(d.accounts, method);
  return { method, cardId: null, accountId };
}

/** "+ Gasto" do widget: valor e categoria; o nome é o da categoria; fora do cartão já nasce pago hoje. */
export function quickExpense(d: AppData, p: { amount: number; categoryId: string; description?: string }, today: string): AppData {
  const way = payWay(d, p.categoryId);
  const name = p.description?.trim() || d.categories.find((c) => c.id === p.categoryId)?.name || 'Gasto';
  return addExpense(
    d,
    { kind: 'avulsa', description: name, categoryId: p.categoryId, method: way.method, cardId: way.cardId, date: today, amounts: [p.amount], paidAt: way.cardId ? null : today, accountId: way.accountId },
    today,
  );
}

/** ↺ do widget: lança de novo um gasto avulso, hoje, igual ao original. */
export function repeatExpense(d: AppData, id: string, today: string): AppData {
  const e = d.expenses.find((x) => x.id === id);
  if (!e) return d;
  const card = e.cardId && d.cards.some((c) => c.id === e.cardId) ? e.cardId : null;
  const method = card ? 'cartao' : e.method === 'cartao' ? 'pix' : e.method;
  return addExpense(
    d,
    { kind: 'avulsa', description: e.description, categoryId: e.categoryId, method, cardId: card, date: today, amounts: [e.amount], paidAt: card ? null : today, voucherId: e.voucherId ?? null, accountId: card ? null : (e.accountId ?? null) },
    today,
  );
}

/** "+ Entrada" do widget: valor e fonte; entra hoje, na conta da última entrada daquela fonte. */
export function quickIncome(d: AppData, p: { amount: number; sourceId: string }, today: string): AppData {
  const prev = [...d.incomes].filter((i) => i.sourceId === p.sourceId && !i.voucherId).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const accountId = prev?.accountId && d.accounts.some((a) => a.id === prev.accountId) ? prev.accountId : defaultAccount(d.accounts, 'pix');
  const name = d.incomeSources.find((s) => s.id === p.sourceId)?.name ?? 'Entrada';
  return addIncome(d, { description: name, sourceId: p.sourceId, amount: p.amount, date: today, recurring: false, receivedAt: today, accountId }, today);
}

/** Contas em aberto até 7 dias à frente (vencidas incluídas), como o aviso do sino. */
export function billsDue(d: AppData, today: string): Bill[] {
  return openBills(d, addDays(today, 7), today);
}

/** "Paguei": a mesma ação do "Feito" do sino (paga hoje, valor que falta, conta padrão). */
export function payBill(d: AppData, key: string, today: string): AppData {
  if (key.startsWith('fatura:')) {
    const [, cardId, month] = key.split(':');
    return payInvoice(d, cardId, month, today);
  }
  const e = d.expenses.find((x) => x.id === key);
  return e ? payExpense(d, e.id, today, e.amount) : d;
}

/** Desfazer do "Paguei". */
export function unpayBill(d: AppData, key: string): AppData {
  if (key.startsWith('fatura:')) {
    const [, cardId, month] = key.split(':');
    return unpayInvoice(d, cardId, month);
  }
  return unpayExpense(d, key);
}

/** Saldos: cada conta e o total; `history` = total no fim de cada um dos últimos `months` meses (o atual até hoje). */
export function balances(d: AppData, today: string, months = 6) {
  const rows = d.accounts.map((a) => ({ id: a.id, name: a.name, color: a.color, balance: accountBalance(d, a) }));
  const total = Math.round(rows.reduce((s, r) => s + r.balance, 0) * 100) / 100;
  const cur = monthKey(today);
  const history = Array.from({ length: months }, (_, k) => {
    const m = addMonths(cur, k - months + 1);
    return { month: m, total: accountsMonth(d, m, today).now };
  });
  return { rows, total, history };
}
