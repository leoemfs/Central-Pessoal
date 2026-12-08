/**
 * M59: contas com saldo (banco, conta digital, carteira).
 * Saldo = saldo informado (e ajustes) + receitas recebidas − despesas pagas na conta
 *         − guardado nas caixinhas que ficam nela + tirado delas ± transferências,
 * contando só o que aconteceu a partir do dia do cadastro (`startDate`).
 * Sem dependência de interface.
 */
import type { AccountTransfer, AppData, BankAccount, PaymentMethod } from './types.ts';
import { sum, todayISO, uid } from './utils.ts';

export const ACCOUNT_COLORS = ['#8b5cf6', '#22c55e', '#3b82f6', '#eab308', '#ec4899', '#f97316', '#14b8a6', '#94a3b8'];

/** Formas de pagamento que tiram dinheiro de uma conta na hora em que a despesa é paga. */
export const ACCOUNT_METHODS: PaymentMethod[] = ['pix', 'debito', 'boleto', 'dinheiro'];

type Rec = Record<string, unknown>;
const num = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
const isDate = (x: unknown): x is string => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

export function normalizeAccount(a: Rec): BankAccount {
  return {
    id: a.id as string,
    name: typeof a.name === 'string' && a.name.trim() ? a.name : 'Conta',
    color: typeof a.color === 'string' ? a.color : ACCOUNT_COLORS[0],
    kind: a.kind === 'dinheiro' ? 'dinheiro' : 'banco',
    startBalance: num(a.startBalance) ?? 0,
    startDate: isDate(a.startDate) ? a.startDate : todayISO(),
    createdAt: typeof a.createdAt === 'string' ? a.createdAt : new Date().toISOString(),
  };
}

export function normalizeTransfer(t: Rec): AccountTransfer | null {
  const amount = num(t.amount);
  if (typeof t.id !== 'string' || typeof t.fromId !== 'string' || typeof t.toId !== 'string' || !amount || amount <= 0 || !isDate(t.date)) return null;
  return {
    id: t.id,
    fromId: t.fromId,
    toId: t.toId,
    amount,
    date: t.date,
    note: typeof t.note === 'string' ? t.note : '',
    createdAt: typeof t.createdAt === 'string' ? t.createdAt : new Date().toISOString(),
  };
}

export function newAccount(p: { name: string; color: string; kind: BankAccount['kind']; balance: number }, today: string = todayISO()): BankAccount {
  return { id: uid(), name: p.name.trim(), color: p.color, kind: p.kind, startBalance: p.balance, startDate: today, createdAt: new Date().toISOString() };
}

export function addAccount(d: AppData, a: BankAccount): AppData {
  return { ...d, accounts: [...d.accounts, a] };
}

export function editAccount(d: AppData, id: string, patch: Partial<Pick<BankAccount, 'name' | 'color' | 'kind'>>): AppData {
  return { ...d, accounts: d.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)) };
}

/** Exclui a conta. O que estava ligado a ela continua, só que sem conta. */
export function removeAccount(d: AppData, id: string): AppData {
  const off = <T extends { accountId?: string | null }>(x: T): T => (x.accountId === id ? { ...x, accountId: null } : x);
  return {
    ...d,
    accounts: d.accounts.filter((a) => a.id !== id),
    transfers: d.transfers.filter((t) => t.fromId !== id && t.toId !== id),
    expenses: d.expenses.map(off),
    series: d.series.map(off),
    incomes: d.incomes.map(off),
    incomeSeries: d.incomeSeries.map(off),
    boxes: d.boxes.map(off),
  };
}

/** Um movimento da conta, para o extrato. Valor positivo entra; negativo sai. */
export interface AccountMove {
  key: string;
  date: string;
  label: string;
  detail: string;
  amount: number;
}

type Src = Pick<AppData, 'expenses' | 'incomes' | 'boxes' | 'transfers' | 'accounts'>;

/** Tudo o que mexeu na conta desde o cadastro, do mais novo para o mais antigo. */
export function accountMoves(d: Src, acc: BankAccount): AccountMove[] {
  const from = acc.startDate;
  const nameOf = (id: string) => d.accounts.find((a) => a.id === id)?.name ?? 'outra conta';
  const moves: AccountMove[] = [];
  for (const e of d.expenses) {
    if (e.accountId !== acc.id || e.cardId || e.voucherId || !e.paidAt || e.paidAt < from) continue;
    moves.push({ key: `e:${e.id}`, date: e.paidAt, label: e.description, detail: 'Despesa', amount: -e.amount });
  }
  for (const i of d.incomes) {
    if (i.accountId !== acc.id || i.voucherId || !i.receivedAt || i.receivedAt < from) continue;
    moves.push({ key: `i:${i.id}`, date: i.receivedAt, label: i.description, detail: 'Receita', amount: i.amount });
  }
  for (const b of d.boxes) {
    if (b.accountId !== acc.id) continue;
    for (const m of b.moves) {
      if (m.date < from) continue;
      const out = m.kind !== 'retirada';
      moves.push({ key: `b:${m.id}`, date: m.date, label: b.name, detail: out ? 'Guardado na caixinha' : 'Tirado da caixinha', amount: out ? -m.amount : m.amount });
    }
  }
  for (const t of d.transfers) {
    if (t.date < from) continue;
    if (t.fromId === acc.id) moves.push({ key: `t:${t.id}`, date: t.date, label: `Para ${nameOf(t.toId)}`, detail: t.note || 'Transferência', amount: -t.amount });
    if (t.toId === acc.id) moves.push({ key: `t:${t.id}`, date: t.date, label: `De ${nameOf(t.fromId)}`, detail: t.note || 'Transferência', amount: t.amount });
  }
  return moves.sort((a, b) => b.date.localeCompare(a.date));
}

export function accountBalance(d: Src, acc: BankAccount): number {
  return sum([acc.startBalance, ...accountMoves(d, acc).map((m) => m.amount)]);
}

/** Soma do saldo de todas as contas. */
export function totalBalance(d: Src): number {
  return sum(d.accounts.map((a) => accountBalance(d, a)));
}

/** Ajusta o saldo para bater com o banco: a diferença entra no saldo informado (nada do histórico muda). */
export function adjustBalance(d: AppData, id: string, newBalance: number): AppData {
  const acc = d.accounts.find((a) => a.id === id);
  if (!acc) return d;
  const diff = Math.round((newBalance - accountBalance(d, acc)) * 100) / 100;
  return { ...d, accounts: d.accounts.map((a) => (a.id === id ? { ...a, startBalance: Math.round((a.startBalance + diff) * 100) / 100 } : a)) };
}

export function addTransfer(d: AppData, p: { fromId: string; toId: string; amount: number; date: string; note?: string }): AppData {
  if (p.fromId === p.toId || p.amount <= 0) return d;
  const t: AccountTransfer = { id: uid(), fromId: p.fromId, toId: p.toId, amount: p.amount, date: p.date, note: (p.note ?? '').trim(), createdAt: new Date().toISOString() };
  return { ...d, transfers: [...d.transfers, t] };
}

export function removeTransfer(d: AppData, id: string): AppData {
  return { ...d, transfers: d.transfers.filter((t) => t.id !== id) };
}

/** Conta sugerida para uma forma de pagamento: dinheiro → carteira; o resto → primeiro banco. */
export function defaultAccount(accounts: BankAccount[], method: PaymentMethod): string | null {
  if (!ACCOUNT_METHODS.includes(method)) return null;
  const want = method === 'dinheiro' ? 'dinheiro' : 'banco';
  return (accounts.find((a) => a.kind === want) ?? accounts[0])?.id ?? null;
}
