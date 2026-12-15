import { useMemo, useState } from 'react';
import { useStore } from '../../store';
import { balances, billsDue, leftover, payBill, quickCategories, quickExpense, quickIncome, recentExpenses, repeatExpense, unpayBill } from '../../finWidgets';
import { addDays, formatMoney, todayISO } from '../../utils';
import { MoneyInput, notify, Sheet } from '../../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../../widgetUi';
import type { AppData } from '../../types';

/**
 * E81, módulo 1: widgets de Finanças no Início, cada um com o seu P, M e G.
 * - Sobra do mês (antigo "Resumo do mês"): sobra e quanto dá por dia; + Gasto e + Entrada num toque; G com os últimos gastos e ↺.
 * - Contas a vencer: Paguei em cada conta (a mesma ação do sino: o aviso some sozinho), com Desfazer.
 * - Saldos (novo): só números, saldo de cada conta; G com o total dos últimos 6 meses.
 */
type Z = 'P' | 'M' | 'G';

const whole = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
/** Valor do número grande: sem centavos a partir de R$ 100. */
const big = (n: number) => (Math.abs(n) >= 100 ? whole.format(n) : formatMoney(n));
/** Valor das linhas: exato, sem ",00" quando é redondo. */
const exact = (n: number) => (Number.isInteger(n) ? whole.format(n) : formatMoney(n));
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const monthName = (m: string) => MONTHS[Number(m.slice(5, 7)) - 1];

function dueLabel(due: string, today: string): string {
  if (due === today) return 'hoje';
  if (due === addDays(today, -1)) return 'ontem';
  if (due === addDays(today, 1)) return 'amanhã';
  if (due < today) return `venceu ${due.slice(8, 10)}/${due.slice(5, 7)}`;
  return `dia ${Number(due.slice(8, 10))}`;
}

/** Desfazer de um lançamento: tira o que entrou depois de `before` (ids que não existiam). */
function undoNew(before: AppData) {
  const exp = new Set(before.expenses.map((e) => e.id));
  const inc = new Set(before.incomes.map((i) => i.id));
  const ser = new Set(before.series.map((s) => s.id));
  return (d: AppData): AppData => ({
    ...d,
    expenses: d.expenses.filter((e) => exp.has(e.id)),
    incomes: d.incomes.filter((i) => inc.has(i.id)),
    series: d.series.filter((s) => ser.has(s.id)),
  });
}

// ---------- Sobra do mês ----------

export function LeftoverWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const l = useMemo(() => leftover(data, today), [data, today]);
  const recent = useMemo(() => (size === 'G' ? recentExpenses(data, 4) : []), [data, size]);
  const [sheet, setSheet] = useState<'gasto' | 'entrada' | null>(null);
  const neg = l.sobra < 0;
  const value = (
    <WBig tone={neg ? 'red' : undefined}>
      {big(Math.abs(l.sobra))}
      {size !== 'P' && <small> {neg ? 'faltando' : 'sobrando'}</small>}
    </WBig>
  );
  const meta = neg ? (size === 'P' ? 'faltando' : 'Contas acima das entradas') : l.perDay > 0 ? `${big(l.perDay)}/dia até ${l.endDay}` : `até ${l.endDay}`;
  const repeat = (id: string) => {
    const before = data;
    const e = data.expenses.find((x) => x.id === id);
    update((d) => repeatExpense(d, id, today));
    notify('Gasto lançado de novo', e ? `${e.description} · ${formatMoney(e.amount)}` : undefined, { action: { label: 'Desfazer', fn: () => update(undoNew(before)) } });
  };
  return (
    <W to="financas" label="Sobra do mês" size={size}>
      <WHead>{size === 'P' ? `SOBRA · ${monthName(today).slice(0, 3).toUpperCase()}` : `FINANÇAS · ${monthName(today).toUpperCase()}`}</WHead>
      {value}
      <WMeta>{meta}</WMeta>
      {size === 'G' &&
        (recent.length ? (
          <div className="wd-list">
            {recent.map((e) => (
              <WRow key={e.id} detail={exact(e.amount)} action={<WSmallBtn label={`Lançar de novo: ${e.description}`} onClick={() => repeat(e.id)}>↺</WSmallBtn>}>
                {e.description}
              </WRow>
            ))}
          </div>
        ) : (
          <WMeta>Seus últimos gastos aparecem aqui, com ↺ para lançar de novo.</WMeta>
        ))}
      <WBtns
        items={[
          { label: '+ Gasto', onClick: () => setSheet('gasto') },
          ...(size === 'P' ? [] : [{ label: '+ Entrada', onClick: () => setSheet('entrada') }]),
        ]}
      />
      {sheet === 'gasto' && <QuickExpenseSheet onClose={() => setSheet(null)} />}
      {sheet === 'entrada' && <QuickIncomeSheet onClose={() => setSheet(null)} />}
    </W>
  );
}

/** Fichas de escolha: todas à mostra, quebrando linha (regra E76). */
function Choice({ label, options, value, onChange }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="chips wrap" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={`chip-btn${value === o.value ? ' on' : ''}`} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** + Gasto: valor e uma das categorias mais usadas (a última já marcada). Salvar e pronto. */
function QuickExpenseSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const q = useMemo(() => quickCategories(data, today), [data, today]);
  const [cents, setCents] = useState(0);
  const [cat, setCat] = useState(q.last ?? '');
  const name = (id: string) => data.categories.find((c) => c.id === id)?.name ?? '';
  const save = () => {
    if (!cents || !cat) return;
    const before = data;
    update((d) => quickExpense(d, { amount: cents / 100, categoryId: cat }, today));
    notify('Gasto lançado', `${name(cat)} · ${formatMoney(cents / 100)}`, { action: { label: 'Desfazer', fn: () => update(undoNew(before)) } });
    onClose();
  };
  return (
    <Sheet
      title="Novo gasto"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!cents || !cat} onClick={save}>
          Salvar
        </button>
      }
    >
      <MoneyInput cents={cents} onChange={setCents} large label="Valor" autoFocus />
      {q.ids.length > 0 ? (
        <Choice label="Categoria" options={q.ids.map((id) => ({ value: id, label: name(id) }))} value={cat} onChange={setCat} />
      ) : (
        <p className="muted small">Crie uma categoria em Finanças para lançar gastos.</p>
      )}
      <p className="muted small">Entra hoje, pago do mesmo jeito do último gasto dessa categoria. Para detalhes, use Finanças.</p>
    </Sheet>
  );
}

/** + Entrada: valor e a fonte (a primeira já marcada). Entra hoje, já recebida. */
function QuickIncomeSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const sources = data.incomeSources;
  const [cents, setCents] = useState(0);
  const [src, setSrc] = useState(sources[0]?.id ?? '');
  const save = () => {
    if (!cents || !src) return;
    const before = data;
    update((d) => quickIncome(d, { amount: cents / 100, sourceId: src }, today));
    notify('Entrada lançada', formatMoney(cents / 100), { action: { label: 'Desfazer', fn: () => update(undoNew(before)) } });
    onClose();
  };
  return (
    <Sheet
      title="Nova entrada"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!cents || !src} onClick={save}>
          Salvar
        </button>
      }
    >
      <MoneyInput cents={cents} onChange={setCents} large label="Valor" autoFocus />
      {sources.length > 0 && <Choice label="Fonte" options={sources.map((s) => ({ value: s.id, label: s.name }))} value={src} onChange={setSrc} />}
      <p className="muted small">Entra hoje, já recebida.</p>
    </Sheet>
  );
}

// ---------- Contas a vencer ----------

export function BillsWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const bills = useMemo(() => billsDue(data, today), [data, today]);
  const pay = (key: string, title: string, amount: number) => {
    update((d) => payBill(d, key, today));
    notify('Conta paga', `${title} · ${formatMoney(amount)}`, { action: { label: 'Desfazer', fn: () => update((d) => unpayBill(d, key)) } });
  };
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const late = bills.filter((b) => b.dueDate < today).length;

  if (size === 'P') {
    const b = bills[0];
    return (
      <W to="financas" label="Contas a vencer" size="P">
        <WHead right={bills.length || undefined}>CONTAS</WHead>
        {b ? (
          <>
            <div className="wd-title">{b.title}</div>
            <WMeta>
              <span className={b.dueDate < today ? 'red' : ''}>{formatMoney(b.amount)} · {dueLabel(b.dueDate, today)}</span>
            </WMeta>
            <WBtns items={[{ label: 'Paguei', onClick: () => pay(b.key, b.title, b.amount) }]} />
          </>
        ) : (
          <>
            <WBig>Tudo pago</WBig>
            <WMeta>Nada vencendo em 7 dias</WMeta>
          </>
        )}
      </W>
    );
  }
  const shown = bills.slice(0, size === 'M' ? 2 : 5);
  return (
    <W to="financas" label="Contas a vencer" size={size}>
      <WHead right={bills.length ? (size === 'G' ? `${bills.length} · ${big(total)}` : late ? `${late} vencida${late > 1 ? 's' : ''}` : bills.length) : undefined}>CONTAS A VENCER</WHead>
      {bills.length === 0 ? (
        <>
          <WBig>Tudo pago</WBig>
          <WMeta>Nada vencendo nos próximos 7 dias</WMeta>
        </>
      ) : (
        <div className="wd-list">
          {shown.map((b) => (
            <WRow
              key={b.key}
              alert={b.dueDate < today}
              detail={dueLabel(b.dueDate, today)}
              action={<WSmallBtn label={`Paguei: ${b.title}`} onClick={() => pay(b.key, b.title, b.amount)}>Paguei</WSmallBtn>}
            >
              {b.title} · {exact(b.amount)}
            </WRow>
          ))}
          {bills.length > shown.length && <WMeta>e mais {bills.length - shown.length}</WMeta>}
        </div>
      )}
    </W>
  );
}

// ---------- Saldos ----------

export function BalancesWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const b = useMemo(() => balances(data, today), [data, today]);
  if (!b.rows.length) {
    return (
      <W to="contas" label="Saldos" size={size}>
        <WHead>SALDOS</WHead>
        <WMeta>Cadastre suas contas em Finanças para ver os saldos aqui.</WMeta>
      </W>
    );
  }
  if (size === 'P') {
    return (
      <W to="contas" label="Saldos" size="P">
        <WHead>SALDOS</WHead>
        <WBig tone={b.total < 0 ? 'red' : undefined}>{big(b.total)}</WBig>
        <WMeta>{b.rows.length === 1 ? b.rows[0].name : `em ${b.rows.length} contas`}</WMeta>
      </W>
    );
  }
  const rows = [...b.rows].sort((x, y) => y.balance - x.balance).slice(0, size === 'M' ? 2 : 4);
  // Barras da diferença entre os meses: o menor fica baixo, o maior no alto.
  const vals = b.history.map((h) => h.total);
  const lo = Math.min(...vals);
  const span = Math.max(...vals) - lo || 1;
  return (
    <W to="contas" label="Saldos" size={size}>
      <WHead right={`total ${big(b.total)}`}>SALDOS</WHead>
      <div className="wd-list">
        {rows.map((r) => (
          <WRow key={r.id} alert={r.balance < 0} detail={exact(r.balance)}>
            {r.name}
          </WRow>
        ))}
        {b.rows.length > rows.length && <WMeta>e mais {b.rows.length - rows.length}</WMeta>}
      </div>
      {size === 'G' && (
        <>
          <WHead>ÚLTIMOS 6 MESES</WHead>
          <div className="wd-cols" role="img" aria-label={b.history.map((h) => `${monthName(h.month)}: ${formatMoney(h.total)}`).join(', ')}>
            {b.history.map((h) => (
              <span key={h.month}>
                <i style={{ height: `${25 + ((h.total - lo) / span) * 75}%` }} className={h.total < 0 ? 'neg' : ''} />
                <small>{monthName(h.month).slice(0, 3)}</small>
              </span>
            ))}
          </div>
        </>
      )}
    </W>
  );
}
