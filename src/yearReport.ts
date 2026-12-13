/**
 * M65: visão anual das Finanças (Relatórios › Ano): receitas, despesas e o que foi
 * guardado mês a mês, gastos do ano por categoria e comparação com o ano anterior.
 * No ano em andamento, a comparação usa o mesmo período (janeiro até o mês atual).
 */
import type { AppData } from './types.ts';
import { monthKey, sum, todayISO } from './utils.ts';
import { monthSpend } from './budget.ts';
import { monthIncomes } from './incomes.ts';
import { savedInMonth } from './boxes.ts';

export interface YearMonth {
  month: string;
  income: number;
  expense: number;
}

export interface YearCategory {
  categoryId: string;
  amount: number;
  share: number;
}

export interface YearChange {
  categoryId: string;
  delta: number;
}

/** Os 12 meses do ano ("2026" → "2026-01" … "2026-12"). */
export function yearMonths(year: number): string[] {
  return Array.from({ length: 12 }, (_, i) => `${year}-${String(i + 1).padStart(2, '0')}`);
}

function totals(d: AppData, months: string[], today: string) {
  const cats = new Map<string, number>();
  let income = 0;
  let expense = 0;
  let saved = 0;
  const rows: YearMonth[] = months.map((m) => {
    const spend = monthSpend(d, m, today);
    for (const [id, c] of spend) cats.set(id, (cats.get(id) ?? 0) + c.total);
    const e = sum([...spend.values()].map((c) => c.total));
    const i = sum(monthIncomes(d, m).map((x) => x.amount));
    income += i;
    expense += e;
    saved += savedInMonth(d.boxes, m);
    return { month: m, income: i, expense: e };
  });
  return { rows, cats, income: sum([income]), expense: sum([expense]), saved: sum([saved]) };
}

const ratio = (now: number, before: number) => (before > 0 ? now / before - 1 : null);

export function yearReport(d: AppData, year: number, today: string = todayISO()) {
  const cur = monthKey(today);
  const months = yearMonths(year);
  const t = totals(d, months, today);
  const categories: YearCategory[] = [...t.cats.entries()]
    .filter(([, v]) => v > 0)
    .map(([categoryId, amount]) => ({ categoryId, amount: sum([amount]), share: t.expense ? amount / t.expense : 0 }))
    .sort((a, b) => b.amount - a.amount);

  // Comparação: no ano em andamento, só até o mês atual, nos dois anos.
  const partial = months.includes(cur);
  const upTo = partial ? Number(cur.slice(5, 7)) : 12;
  const a = partial ? totals(d, months.slice(0, upTo), today) : t;
  const b = totals(d, yearMonths(year - 1).slice(0, upTo), today);
  const hasPrev = b.expense > 0 || b.income > 0;
  const changes: YearChange[] = [...new Set([...a.cats.keys(), ...b.cats.keys()])]
    .filter((id) => (b.cats.get(id) ?? 0) >= 100)
    .map((id) => ({ categoryId: id, delta: (a.cats.get(id) ?? 0) / b.cats.get(id)! - 1 }))
    .sort((x, y) => y.delta - x.delta);
  const rise = changes[0] && changes[0].delta > 0.05 ? changes[0] : null;
  const last = changes[changes.length - 1];
  const fall = last && last.delta < -0.05 ? last : null;

  return {
    year,
    months: t.rows,
    income: t.income,
    expense: t.expense,
    balance: sum([t.income, -t.expense]),
    saved: t.saved,
    categories,
    partial,
    /** Último mês contado na comparação (1 a 12). */
    upTo,
    compare: hasPrev
      ? { expense: ratio(a.expense, b.expense), income: ratio(a.income, b.income), rise, fall }
      : null,
  };
}
