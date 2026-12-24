/**
 * E81, módulo 1: regras dos widgets de Finanças no Início (Sobra do mês, Contas a vencer, Saldos).
 * Parte 2: Confirmações, Orçamento, Vale e Guardar hoje.
 * Os botões chamam as mesmas regras do módulo e do sino: pagar no widget paga no módulo e o aviso some sozinho.
 */
import type { AppData, Desafio, Expense, SavingsBox } from './types.ts';
import { guardado, guardarNoDesafio, guardouNoPeriodo, lembrete, periodoDe, valorSugerido } from './desafios.ts';
import { addExpense, openBills, payExpense, payInvoice, unpayExpense, unpayInvoice, type Bill } from './finance.ts';
import { addIncome, monthBalance, receiveIncome } from './incomes.ts';
import { budgetRows } from './budget.ts';
import { voucherStatus } from './vouchers.ts';
import { balance as boxBalance, deposit, planStatus } from './boxes.ts';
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
export function payWay(d: AppData, categoryId: string) {
  const prev = recentExpenses(d, Infinity).find((e) => e.categoryId === categoryId && !e.voucherId);
  if (prev?.cardId && d.cards.some((c) => c.id === prev.cardId)) return { method: 'cartao' as const, cardId: prev.cardId, accountId: null };
  const method = prev && prev.method !== 'cartao' && prev.method !== 'vale' ? prev.method : 'pix';
  const accountId = prev?.accountId && d.accounts.some((a) => a.id === prev.accountId) ? prev.accountId : defaultAccount(d.accounts, method);
  return { method, cardId: null, accountId };
}

/** Nome de um gasto novo: a descrição ou, se ficou vazia, o nome da categoria (widget e formulário do +). */
export function expenseName(d: AppData, categoryId: string | null, description = ''): string {
  return description.trim() || d.categories.find((c) => c.id === categoryId)?.name || 'Gasto';
}

/** "+ Gasto" do widget: valor e categoria; o nome é o da categoria; fora do cartão já nasce pago hoje. */
export function quickExpense(d: AppData, p: { amount: number; categoryId: string; description?: string }, today: string): AppData {
  const way = payWay(d, p.categoryId);
  const name = expenseName(d, p.categoryId, p.description);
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

// ---------- Parte 2 ----------

/** Receita prevista até hoje e ainda não confirmada (a mesma lista do sino: até 31 dias para trás). */
export interface ToConfirm {
  id: string;
  /** Chave do aviso no sino (`receita:<id>:<data>`), para o "Ainda não" adiar o mesmo aviso. */
  key: string;
  title: string;
  amount: number;
  date: string;
  late: boolean;
}

/** Confirmações: receitas a confirmar, tirando as adiadas ("Ainda não") e as tiradas no sino. A mais antiga primeiro. */
export function incomesToConfirm(d: AppData, today: string, now: Date): ToConfirm[] {
  const st = d.settings.notices;
  const t = now.toISOString();
  return d.incomes
    .filter((i) => !i.receivedAt && i.date <= today && i.date >= addDays(today, -31))
    .map((i) => ({ id: i.id, key: `receita:${i.id}:${i.date}`, title: i.description, amount: i.amount, date: i.date, late: i.date < today }))
    .filter((c) => !(c.key in (st?.dismissed ?? {})) && !((st?.snoozed ?? {})[c.key] > t))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** "Sim": a mesma regra do "Sim" do sino (recebida hoje, com o valor previsto): o aviso some. Desfazer: `unreceiveIncome`. */
export function confirmIncome(d: AppData, id: string, today: string): AppData {
  const i = d.incomes.find((x) => x.id === id);
  return i ? receiveIncome(d, i.id, today, i.amount) : d;
}

/** Orçamento: categorias com orçamento, a mais apertada primeiro (a que passou, depois a de maior % usado). */
export function budgetTight(d: AppData, today: string) {
  const rows = budgetRows(d, monthKey(today), today).filter((r) => r.budget > 0);
  const name = (id: string) => d.categories.find((c) => c.id === id)?.name ?? 'Categoria';
  return rows
    .map((r) => ({ ...r, name: name(r.categoryId) }))
    .sort((a, b) => Number(b.pct > 1.001) - Number(a.pct > 1.001) || Number(a.onlyFixed) - Number(b.onlyFixed) || b.pct - a.pct);
}

/** Vale: saldo de cada vale, quanto dá por dia até a recarga e os últimos gastos no vale. */
export function vouchersInfo(d: AppData, today: string, n = 3) {
  const rows = d.vouchers.map((v) => ({ id: v.id, name: v.name, color: v.color, recharge: v.recharge?.amount ?? null, ...voucherStatus(d, v, today) }));
  const recent = d.expenses
    .filter((e) => e.voucherId && (e.purchaseDate ?? e.dueDate) <= today)
    .sort((a, b) => (b.purchaseDate ?? b.dueDate).localeCompare(a.purchaseDate ?? a.dueDate) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, n);
  return { rows, recent };
}

/** Guardar hoje: caixinhas com plano e desafios em andamento (N19B), os pendentes primeiro; cada um com o valor e a próxima vez. */
export function savePlans(d: AppData, today: string) {
  const plans = d.boxes
    .map((b) => ({ b, st: planStatus(b, today) }))
    .filter((x): x is { b: SavingsBox; st: NonNullable<ReturnType<typeof planStatus>> } => x.st !== null)
    .map(({ b, st }) => ({ id: b.id, name: b.name, color: b.color, amount: st.amount, pending: st.pending, next: st.next, balance: boxBalance(b), target: b.target ?? null }));
  const desafios = (d.desafios ?? []).flatMap((x) => {
    const b = d.boxes.find((y) => y.id === x.boxId);
    if (x.situacao !== 'ativo' || !b || b.realizedAt) return [];
    const valor = valorSugerido(x, b, today);
    if (valor === null) return [];
    const l = lembrete(x, b, today);
    const per = periodoDe(x, today);
    // Próxima vez: hoje (pendente); o dia do adiar; ou o começo do próximo período (já guardou ou pulou).
    const feito = per && (x.pulados.includes(per.key) || guardouNoPeriodo(x, b, per));
    const next = l || !per ? (per?.start ?? x.inicio) : feito ? addDays(per.end, 1) : (x.adiadoAte ?? today);
    return [{ id: `dz:${x.id}`, name: x.nome, color: b.color, amount: valor, pending: !!l, next, balance: guardado(x, b), target: x.meta }];
  });
  return [...plans, ...desafios].sort((a, b) => Number(b.pending) - Number(a.pending) || a.next.localeCompare(b.next));
}

/** "Guardei": guarda hoje o valor do plano, contando como o plano (a mesma regra do "Guardar" da caixinha). No desafio, o valor sugerido. */
export function saveNow(d: AppData, id: string, today: string): AppData {
  if (id.startsWith('dz:')) {
    const x = d.desafios.find((y) => y.id === id.slice(3));
    const valor = x ? valorSugerido(x, d.boxes.find((b) => b.id === x.boxId), today) : null;
    return x && valor ? guardarNoDesafio(x.id, valor, today)(d) : d;
  }
  const b = d.boxes.find((x) => x.id === id);
  return b?.plan ? deposit(id, b.plan.amount, today, true)(d) : d;
}

/** Desfazer do "Guardei": a caixinha (e o desafio, se houver) volta como estava. */
export function undoSave(before: SavingsBox, desafio?: Desafio) {
  return (d: AppData): AppData => ({
    ...d,
    boxes: d.boxes.map((b) => (b.id === before.id ? before : b)),
    desafios: desafio ? d.desafios.map((x) => (x.id === desafio.id ? desafio : x)) : d.desafios,
  });
}
