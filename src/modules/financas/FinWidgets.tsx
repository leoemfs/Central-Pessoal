import { useMemo, useState } from 'react';
import { useStore } from '../../store';
import { budgetTight, confirmIncome, incomesToConfirm, savePlans, saveNow, undoSave, vouchersInfo, balances, billsDue, leftover, payBill, quickCategories, quickExpense, quickIncome, recentExpenses, repeatExpense, unpayBill } from '../../finWidgets';
import { addDays, formatMoney, todayISO } from '../../utils';
import { MoneyInput, notify, Sheet } from '../../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../../widgetUi';
import type { AppData } from '../../types';
import { unreceiveIncome } from '../../incomes';
import { snoozeNotice, snoozeUntil } from '../../notices';

/**
 * E81, módulo 1: widgets de Finanças no Início, cada um com o seu P, M e G.
 * - Sobra do mês (antigo "Resumo do mês"): sobra e quanto dá por dia; + Gasto e + Entrada num toque; G com os últimos gastos e ↺.
 * - Contas a vencer: Paguei em cada conta (a mesma ação do sino: o aviso some sozinho), com Desfazer.
 * - Saldos (novo): só números, saldo de cada conta; G com o total dos últimos 6 meses.
 * Parte 2:
 * - Confirmações (novo): "O salário caiu?" com Sim (o mesmo "Sim" do sino) e Ainda não (adia o aviso até amanhã).
 * - Orçamento: a categoria mais apertada, "faltam R$ 180 · R$ 12/dia", com a barra.
 * - Vale: saldo e quanto dá por dia até a recarga; G com os últimos gastos no vale.
 * - Guardar hoje: o valor do plano da caixinha com Guardei (conta como o plano), com Desfazer.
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
    <WBig cabe tone={neg ? 'red' : undefined}>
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
        <WBig cabe tone={b.total < 0 ? 'red' : undefined}>{big(b.total)}</WBig>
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

// ---------- Parte 2: Confirmações ----------

const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

export function ConfirmWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const list = useMemo(() => incomesToConfirm(data, today, new Date()), [data, today]);
  const yes = (id: string, title: string, amount: number) => {
    update((d) => confirmIncome(d, id, today));
    notify('Entrada confirmada', `${title} · ${formatMoney(amount)}`, { action: { label: 'Desfazer', fn: () => update((d) => unreceiveIncome(d, id)) } });
  };
  const notYet = (key: string) => {
    const now = new Date();
    update((d) => snoozeNotice(d, key, snoozeUntil('amanha0', now), now));
    notify('Pergunto de novo amanhã');
  };
  const when = (c: { date: string; late: boolean }) => (c.late ? `previsto ${dm(c.date)}` : 'previsto hoje');
  if (!list.length) {
    return (
      <W to="financas/receitas" label="Confirmações" size={size}>
        <WHead>CONFIRMAR</WHead>
        <WBig>Tudo certo</WBig>
        <WMeta>Nenhuma entrada esperando confirmação</WMeta>
      </W>
    );
  }
  if (size === 'P') {
    const c = list[0];
    return (
      <W to="financas/receitas" label="Confirmações" size="P">
        <WHead right={list.length > 1 ? list.length : undefined}>CONFIRMAR</WHead>
        <div className="wd-title">{c.title} caiu?</div>
        <WMeta>
          <span className={c.late ? 'red' : ''}>{exact(c.amount)} · {when(c)}</span>
        </WMeta>
        <WBtns items={[{ label: 'Sim', onClick: () => yes(c.id, c.title, c.amount) }, { label: 'Ainda não', onClick: () => notYet(c.key) }]} />
      </W>
    );
  }
  const shown = list.slice(0, size === 'M' ? 2 : 5);
  return (
    <W to="financas/receitas" label="Confirmações" size={size}>
      <WHead right={list.length}>CAIU NA CONTA?</WHead>
      <div className="wd-list">
        {shown.map((c) => (
          <WRow
            key={c.key}
            alert={c.late}
            action={
              <>
                <WSmallBtn ghost label={`Ainda não: ${c.title}`} onClick={() => notYet(c.key)}>Ainda não</WSmallBtn>
                <WSmallBtn label={`Sim, ${c.title} caiu`} onClick={() => yes(c.id, c.title, c.amount)}>Sim</WSmallBtn>
              </>
            }
          >
            {c.title} · {exact(c.amount)}
            {size === 'G' && <small className="wd-sub">{when(c)}</small>}
          </WRow>
        ))}
        {list.length > shown.length && <WMeta>e mais {list.length - shown.length}</WMeta>}
      </div>
    </W>
  );
}

// ---------- Parte 2: Orçamento ----------

function Bar({ pct, tone }: { pct: number; tone: 'green' | 'orange' | 'red' }) {
  return (
    <i className={`wd-bar ${tone}`} aria-hidden="true">
      <b style={{ width: `${Math.min(100, Math.max(0, pct * 100))}%` }} />
    </i>
  );
}

export function BudgetWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const rows = useMemo(() => budgetTight(data, today), [data, today]);
  const left = (r: (typeof rows)[number]) => (r.pct > 1.001 ? `passou ${exact(-r.left)}` : `faltam ${exact(r.left)}`);
  const perDay = (r: (typeof rows)[number]) => (r.pct <= 1.001 && r.perDay ? ` · ${exact(Math.floor(r.perDay))}/dia` : '');
  if (!rows.length) {
    return (
      <W to="controle" label="Orçamento" size={size}>
        <WHead>ORÇAMENTO</WHead>
        <WMeta>Defina quanto gastar por categoria em Finanças › Controle para ver o que falta aqui.</WMeta>
      </W>
    );
  }
  if (size === 'P') {
    const r = rows[0];
    const over = r.pct > 1.001;
    return (
      <W to="controle" label="Orçamento" size="P">
        <WHead>ORÇAMENTO</WHead>
        <div className="wd-title">{r.name}</div>
        <WBig tone={over ? 'red' : undefined}>
          {big(Math.abs(r.left))}
          <small> {over ? 'passou' : 'faltam'}</small>
        </WBig>
        <WMeta>{over ? `${Math.round(r.pct * 100)}% usado` : r.perDay ? `${exact(Math.floor(r.perDay))}/dia` : `${Math.round(r.pct * 100)}% usado`}</WMeta>
        <Bar pct={r.pct} tone={r.tone} />
      </W>
    );
  }
  const shown = rows.slice(0, size === 'M' ? 2 : 5);
  const budget = rows.reduce((s, r) => s + r.budget, 0);
  const spent = rows.reduce((s, r) => s + r.spent, 0);
  return (
    <W to="controle" label="Orçamento" size={size}>
      <WHead right={size === 'G' ? `${big(spent)} de ${big(budget)}` : undefined}>ORÇAMENTO · {monthName(today).toUpperCase()}</WHead>
      <div className="wd-list">
        {shown.map((r) => (
          <div key={r.categoryId} className="wd-brow">
            <WRow alert={r.pct > 1.001} detail={`${left(r)}${perDay(r)}`}>
              {r.name}
            </WRow>
            <Bar pct={r.pct} tone={r.tone} />
          </div>
        ))}
        {rows.length > shown.length && <WMeta>e mais {rows.length - shown.length}</WMeta>}
      </div>
    </W>
  );
}

// ---------- Parte 2: Vale ----------

export function VoucherWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const v = useMemo(() => vouchersInfo(data, today), [data, today]);
  const meta = (r: (typeof v.rows)[number]) => (r.next ? (r.perDay !== null && r.balance > 0 ? `${exact(Math.floor(r.perDay))}/dia até ${dm(r.next)}` : `recarga em ${dm(r.next)}`) : 'sem recarga automática');
  if (!v.rows.length) {
    return (
      <W to="contas/cartoes" label="Vale" size={size}>
        <WHead>VALE</WHead>
        <WMeta>Cadastre seu vale-alimentação ou refeição em Finanças › Cartões para ver o saldo aqui.</WMeta>
      </W>
    );
  }
  const first = v.rows[0];
  if (size === 'P' || (size === 'M' && v.rows.length === 1)) {
    return (
      <W to="contas/cartoes" label="Vale" size={size}>
        <WHead right={size === 'M' && first.recharge ? `recarga ${big(first.recharge)}` : undefined}>{size === 'P' ? first.name.toUpperCase() : `VALE · ${first.name.toUpperCase()}`}</WHead>
        <WBig cabe tone={first.low || first.balance < 0 ? 'red' : undefined}>{big(first.balance)}</WBig>
        <WMeta>{meta(first)}</WMeta>
        {size === 'M' && first.recharge ? <Bar pct={Math.max(0, first.balance) / first.recharge} tone={first.low ? 'red' : 'green'} /> : null}
      </W>
    );
  }
  const shown = v.rows.slice(0, size === 'M' ? 2 : 3);
  return (
    <W to="contas/cartoes" label="Vale" size={size}>
      <WHead>VALE</WHead>
      <div className="wd-list">
        {shown.map((r) => (
          <WRow key={r.id} alert={r.low || r.balance < 0} detail={meta(r)}>
            {r.name} · {exact(r.balance)}
          </WRow>
        ))}
      </div>
      {size === 'G' && v.recent.length > 0 && (
        <>
          <WHead>ÚLTIMOS GASTOS NO VALE</WHead>
          <div className="wd-list">
            {v.recent.map((e) => (
              <WRow key={e.id} detail={dm(e.purchaseDate ?? e.dueDate)}>
                {e.description} · {exact(e.amount)}
              </WRow>
            ))}
          </div>
        </>
      )}
    </W>
  );
}

// ---------- Parte 2: Guardar hoje ----------

export function SaveWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const plans = useMemo(() => savePlans(data, today), [data, today]);
  const pending = plans.filter((p) => p.pending);
  const save = (id: string) => {
    const dz = id.startsWith('dz:') ? data.desafios.find((x) => x.id === id.slice(3)) : undefined;
    const before = data.boxes.find((b) => b.id === (dz ? dz.boxId : id));
    const p = plans.find((x) => x.id === id);
    if (!before || !p) return;
    update((d) => saveNow(d, id, today));
    notify('Guardado', `${formatMoney(p.amount)} em ${p.name}`, { action: { label: 'Desfazer', fn: () => update(undoSave(before, dz)) } });
  };
  const progress = (p: (typeof plans)[number]) => (p.target ? `${big(p.balance)} de ${big(p.target)}` : p.balance > 0 ? `${big(p.balance)} guardados` : 'nada guardado ainda');
  if (!plans.length) {
    return (
      <W to="financas/caixinhas" label="Guardar hoje" size={size}>
        <WHead>GUARDAR HOJE</WHead>
        <WMeta>Crie uma caixinha com plano ou um desafio de economia para lembrar aqui.</WMeta>
      </W>
    );
  }
  if (size === 'P') {
    const p = pending[0];
    return (
      <W to="financas/caixinhas" label="Guardar hoje" size="P">
        <WHead right={pending.length > 1 ? pending.length : undefined}>GUARDAR HOJE</WHead>
        {p ? (
          <>
            <div className="wd-title">{p.name}</div>
            <WBig cabe>{big(p.amount)}</WBig>
            <WBtns items={[{ label: 'Guardei', onClick: () => save(p.id) }]} />
          </>
        ) : (
          <>
            <WBig>Em dia</WBig>
            <WMeta>Próxima: {plans[0].name}, {dm(plans[0].next)}</WMeta>
          </>
        )}
      </W>
    );
  }
  const shown = plans.slice(0, size === 'M' ? 2 : 5);
  return (
    <W to="financas/caixinhas" label="Guardar hoje" size={size}>
      <WHead right={pending.length ? `${pending.length} para hoje` : 'em dia'}>GUARDAR HOJE</WHead>
      <div className="wd-list">
        {shown.map((p) => (
          <div key={p.id} className="wd-brow">
            <WRow
              detail={p.pending ? undefined : `✓ próxima ${dm(p.next)}`}
              action={p.pending ? <WSmallBtn label={`Guardei ${formatMoney(p.amount)} em ${p.name}`} onClick={() => save(p.id)}>Guardei</WSmallBtn> : undefined}
            >
              {p.name} · {exact(p.amount)}
              {size === 'G' && <small className="wd-sub">{progress(p)}</small>}
            </WRow>
            {size === 'G' && p.target ? <Bar pct={p.balance / p.target} tone="green" /> : null}
          </div>
        ))}
        {plans.length > shown.length && <WMeta>e mais {plans.length - shown.length}</WMeta>}
      </div>
    </W>
  );
}
