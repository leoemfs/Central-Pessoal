import { useState } from 'react';
import { useStore } from '../../store';
import {
  addExpense, editExpense, invoiceChoices, invoiceDueDate, invoiceMonthFor, KIND_LABEL, PAYMENT_LABEL, splitAmount,
  type ExpensePatch, type Scope,
} from '../../finance';
import type { Expense, ExpenseKind, PaymentMethod } from '../../types';
import { addMonths, dayOf, formatDMY, formatMoney, formatMonth, todayISO } from '../../utils';
import { CategoryBadge, Chips, Field, Icon, MoneyInput, notify, Sheet, Toggle, type IconName } from '../../ui';
import { CategorySheet } from './CategorySheet';
import { CardForm } from './CardForm';
import { ScopeSheet } from './ScopeSheet';
import { AccountPicker, useBalanceHint, useCategoryOf } from './shared';
import { voucherBalance } from '../../vouchers';
import { ACCOUNT_METHODS, defaultAccount } from '../../accounts';
import { expenseName, quickCategories } from '../../finWidgets';
import type { Entendido } from '../../falar';

const KINDS: { value: ExpenseKind; icon: IconName; hint: string }[] = [
  { value: 'avulsa', icon: 'receipt', hint: 'Uma vez só' },
  { value: 'fixa', icon: 'repeat', hint: 'Todo mês, sem prazo' },
  { value: 'parcelada', icon: 'installments', hint: 'Com prazo definido' },
];

const METHODS: PaymentMethod[] = ['pix', 'debito', 'dinheiro', 'boleto', 'cartao', 'vale'];
/** Formas de pagamento em que normalmente a despesa já nasce paga. */
const PAID_ON_THE_SPOT: PaymentMethod[] = ['pix', 'debito', 'dinheiro'];

/** `preset` (M47): o que a voz entendeu, já preenchido para conferir. */
export function ExpenseForm({ editing, initialDate, preset, onClose }: { editing?: Expense; initialDate?: string; preset?: Extract<Entendido, { tipo: 'despesa' }>; onClose: () => void }) {
  const { data, update } = useStore();
  const categoryOf = useCategoryOf();
  const inSeries = Boolean(editing?.seriesId);
  // E79: despesa nova pelo + já vem com a categoria do último gasto, logo abaixo do valor (editar e voz seguem como eram).
  const isNew = !editing && !preset;

  const [cents, setCents] = useState(editing ? Math.round(editing.amount * 100) : (preset?.cents ?? 0));
  const [kind, setKind] = useState<ExpenseKind>(editing?.kind ?? (preset?.parcelas ? 'parcelada' : 'avulsa'));
  const [count, setCount] = useState(editing?.installments ?? preset?.parcelas?.count ?? 2);
  const [amountMode, setAmountMode] = useState<'parcela' | 'total'>(preset?.parcelas?.mode ?? 'parcela');
  const [method, setMethod] = useState<PaymentMethod>(editing?.method ?? preset?.method ?? 'pix');
  const [cardId, setCardId] = useState<string | null>(editing?.cardId ?? preset?.cardId ?? data.cards[0]?.id ?? null);
  const [voucherId, setVoucherId] = useState<string | null>(editing?.voucherId ?? preset?.voucherId ?? data.vouchers[0]?.id ?? null);
  const [voucherSheet, setVoucherSheet] = useState(false);
  // M59: conta de onde o dinheiro sai (débito, Pix, boleto, dinheiro).
  const [accountId, setAccountId] = useState<string | null>(editing ? (editing.accountId ?? null) : preset ? preset.accountId : defaultAccount(data.accounts, 'pix'));
  const balanceHint = useBalanceHint();
  const [date, setDate] = useState(editing ? (editing.purchaseDate ?? editing.dueDate) : (preset?.date ?? initialDate ?? todayISO()));
  const [description, setDescription] = useState(editing?.description ?? preset?.description ?? '');
  const [categoryId, setCategoryId] = useState<string | null>(() => (isNew ? quickCategories(data, todayISO()).last : (editing?.categoryId ?? preset?.categoryId ?? null)));
  const [paidNow, setPaidNow] = useState(!preset || PAID_ON_THE_SPOT.includes(preset.method));
  const [catListOpen, setCatListOpen] = useState(false);
  const [catSheet, setCatSheet] = useState(false);
  const [cardSheet, setCardSheet] = useState(false);
  const [pendingPatch, setPendingPatch] = useState<ExpensePatch | null>(null);
  // M8: fatura escolhida (null = a calculada pela data).
  const [invoice, setInvoice] = useState<string | null>(editing?.invoiceMonth ?? null);
  const [error, setError] = useState('');

  const isCard = method === 'cartao';
  const card = isCard ? data.cards.find((c) => c.id === cardId) : undefined;
  const isVoucher = method === 'vale';
  const voucher = isVoucher ? data.vouchers.find((v) => v.id === voucherId) : undefined;
  const lockMethod = inSeries; // em séries, forma de pagamento e cartão não mudam
  const usesAccount = ACCOUNT_METHODS.includes(method);
  const lockDate = inSeries && Boolean(editing?.cardId);
  // Conta fixa e parcelada precisam de nome: é ele que diz qual conta é qual nos meses seguintes.
  const descOptional = isNew && kind === 'avulsa';
  const value = cents / 100;
  const amounts = kind === 'parcelada' ? (amountMode === 'total' ? splitAmount(value, count) : Array<number>(count).fill(value)) : [value];

  const dateLabel = isCard || isVoucher ? 'Data da compra' : kind === 'parcelada' ? 'Vencimento da 1ª parcela' : kind === 'fixa' ? 'Primeiro vencimento' : 'Data de vencimento';

  // Faturas possíveis: pela data da compra; numa série já lançada, em volta da fatura atual.
  const choices = card && date ? (lockDate && editing?.invoiceMonth ? [addMonths(editing.invoiceMonth, -1), editing.invoiceMonth, addMonths(editing.invoiceMonth, 1)] : invoiceChoices(card, date)) : [];
  const autoInvoice = card && date ? (lockDate && editing?.invoiceMonth ? editing.invoiceMonth : invoiceMonthFor(card, date)) : null;
  const chosen = invoice && choices.includes(invoice) ? invoice : autoInvoice;

  let dateHint: string | undefined;
  if (card && date) {
    const inv = chosen ?? invoiceMonthFor(card, date);
    if (kind === 'parcelada' && !editing) {
      dateHint = `1ª parcela na fatura de ${formatMonth(inv).toLowerCase()} (vence ${formatDMY(invoiceDueDate(card, inv))}); última em ${formatMonth(addMonths(inv, count - 1)).toLowerCase()}.`;
    }
  } else if (voucher) {
    const bal = voucherBalance(data, voucher) + (editing?.voucherId === voucher.id ? editing.amount : 0);
    dateHint = `Já entra como paga. Saldo do ${voucher.name}: ${formatMoney(bal)}${cents > 0 ? ` → ${formatMoney(bal - cents / 100)}` : ''}.`;
  } else if (kind === 'fixa' && date && !editing) {
    dateHint = `Repete todo dia ${dayOf(date)}, até você encerrar.`;
  } else if (kind === 'parcelada' && date && !editing) {
    dateHint = `As próximas vencem todo dia ${dayOf(date)}.`;
  }

  function pickMethod(m: PaymentMethod) {
    setMethod(m);
    const cur = data.accounts.find((a) => a.id === accountId);
    if (ACCOUNT_METHODS.includes(m) && (!cur || cur.kind !== (m === 'dinheiro' ? 'dinheiro' : 'banco'))) setAccountId(defaultAccount(data.accounts, m));
    setPaidNow(PAID_ON_THE_SPOT.includes(m));
    if (m === 'vale') {
      // No vale não há conta fixa nem parcela: é sempre uma compra avulsa, já paga.
      setKind('avulsa');
      if (!data.vouchers.length) setVoucherSheet(true);
    }
  }

  function validate(): boolean {
    if (cents <= 0) return fail('Informe o valor.');
    if (!date) return fail('Informe a data.');
    if (!description.trim() && !descOptional) return fail('Descreva a despesa.');
    if (!categoryId) return fail('Escolha uma categoria.');
    if (isCard && !card) return fail('Escolha o cartão.');
    if (isVoucher && !voucher) return fail('Escolha o vale (ou cadastre um).');
    if (kind === 'parcelada' && (count < 2 || count > 120)) return fail('A quantidade de parcelas deve ser entre 2 e 120.');
    setError('');
    return true;
  }
  function fail(msg: string) {
    setError(msg);
    return false;
  }

  function submit() {
    if (!validate()) return;
    if (!editing) {
      const today = todayISO();
      update((d) =>
        addExpense(d, {
          kind,
          description: descOptional ? expenseName(d, categoryId, description) : description.trim(),
          categoryId: categoryId!,
          method,
          cardId: isCard ? cardId : null,
          date,
          amounts,
          paidAt: kind === 'avulsa' && !isCard && (paidNow || isVoucher) ? (date > today ? today : date) : null,
          voucherId: isVoucher ? voucherId : null,
          invoiceMonth: card && chosen !== invoiceMonthFor(card, date) ? chosen : null,
          accountId: usesAccount ? accountId : null,
        }),
      );
      if (card && chosen) notify(`Entra na fatura de ${formatMonth(chosen).toLowerCase()}`, `Vence ${formatDMY(invoiceDueDate(card, chosen))} · ${card.name}`);
      return onClose();
    }
    const patch: ExpensePatch = { description: description.trim(), categoryId: categoryId!, amount: value, date, method, cardId: isCard ? cardId : null, voucherId: isVoucher ? voucherId : null, invoiceMonth: card ? chosen : null, ...(usesAccount && !editing.cardId ? { accountId } : {}) };
    if (inSeries) return setPendingPatch(patch);
    update((d) => editExpense(d, editing.id, patch, 'one'));
    onClose();
  }

  function applyScope(scope: Scope) {
    if (!editing || !pendingPatch) return;
    update((d) => editExpense(d, editing.id, pendingPatch, scope));
    setPendingPatch(null);
    onClose();
  }

  const selectedCat = categoryId ? categoryOf(categoryId) : null;
  const amountLabel = kind === 'parcelada' ? (amountMode === 'total' ? 'Valor total da compra' : 'Valor de cada parcela') : 'Valor da despesa';

  const descField = (
    <Field label={descOptional ? 'Descrição (opcional)' : 'Descrição'} hint={descOptional && selectedCat && !description.trim() ? `Se ficar vazia, entra como "${selectedCat.name}".` : undefined}>
      <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Ex.: Parcela da moto, internet…" />
    </Field>
  );
  const catField = (
    <div className="field">
      <span className="field-label">Categoria</span>
      <div className="select-list">
        <button type="button" className="select-trigger" aria-expanded={catListOpen} onClick={() => setCatListOpen((o) => !o)}>
          {selectedCat ? <CategoryBadge icon={selectedCat.icon} color={selectedCat.color} size={30} /> : null}
          <span className={`grow${selectedCat ? '' : ' muted'}`}>{selectedCat ? selectedCat.name : 'Selecione uma categoria'}</span>
          <Icon name={catListOpen ? 'up' : 'down'} size={18} />
        </button>
        {catListOpen && (
          <>
            {data.categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className={c.id === categoryId ? 'on' : ''}
                onClick={() => {
                  setCategoryId(c.id);
                  setCatListOpen(false);
                }}
              >
                <CategoryBadge icon={c.icon} color={c.color} size={30} />
                <span>{c.name}</span>
              </button>
            ))}
            <button type="button" className="add" onClick={() => setCatSheet(true)}>
              <Icon name="plusCircle" /> Cadastrar nova categoria
            </button>
          </>
        )}
      </div>
    </div>
  );

  const payFields = (
    <>
        <div className="field">
          <span className="field-label">Pago com</span>
          {lockMethod ? (
            <p className="muted">
              {PAYMENT_LABEL[method]}
              {card ? ` · ${card.name}` : ''}
              {voucher ? ` · ${voucher.name}` : ''}
            </p>
          ) : (
            <Chips label="Forma de pagamento" value={method} onChange={pickMethod} options={METHODS.map((m) => ({ value: m, label: PAYMENT_LABEL[m] }))} />
          )}
        </div>

        {isCard && !lockMethod && (
          <div className="field">
            <span className="field-label">Cartão</span>
            <div className="chips wrap">
              {data.cards.map((c) => (
                <button key={c.id} type="button" className={`chip-btn${cardId === c.id ? ' on' : ''}`} aria-pressed={cardId === c.id} onClick={() => setCardId(c.id)}>
                  <span className="dot" style={{ background: c.color }} /> {c.name}
                </button>
              ))}
              <button type="button" className="chip-btn" onClick={() => setCardSheet(true)}>
                <Icon name="plus" size={16} /> {data.cards.length ? 'Novo cartão' : 'Cadastrar cartão'}
              </button>
            </div>
          </div>
        )}

        {isVoucher && !lockMethod && (
          <div className="field">
            <span className="field-label">Vale</span>
            <div className="chips wrap">
              {data.vouchers.map((v) => (
                <button key={v.id} type="button" className={`chip-btn${voucherId === v.id ? ' on' : ''}`} aria-pressed={voucherId === v.id} onClick={() => setVoucherId(v.id)}>
                  <span className="dot" style={{ background: v.color }} /> {v.name}
                </button>
              ))}
              <button type="button" className="chip-btn" onClick={() => setVoucherSheet(true)}>
                <Icon name="plus" size={16} /> {data.vouchers.length ? 'Novo vale' : 'Cadastrar vale'}
              </button>
            </div>
          </div>
        )}

        {usesAccount && (
          <AccountPicker
            label={method === 'dinheiro' ? 'Saiu de onde' : 'Saiu de qual conta'}
            value={accountId}
            onChange={setAccountId}
            hint={
              !accountId
                ? 'Sem conta: entra no mês e no orçamento, mas não mexe em nenhum saldo.'
                : (editing ? Boolean(editing.paidAt) : kind === 'avulsa' && paidNow)
                  ? balanceHint(accountId, editing?.paidAt && editing.accountId === accountId ? editing.amount - value : -value, 0)
                  : 'Sai do saldo dessa conta quando você marcar como paga.'
            }
          />
        )}
    </>
  );

  return (
    <>
      <Sheet
        size="two"
        title={editing ? 'Editar despesa' : 'Nova despesa'}
        onClose={onClose}
        footer={
          <>
            {error && <p className="form-error">{error}</p>}
            <button type="button" className="btn primary block" onClick={submit}>
              {editing ? 'Salvar alterações' : 'Salvar despesa'}
            </button>
          </>
        }
      >
        {!editing ? (
          <div className="option-cards" role="radiogroup" aria-label="Tipo de despesa">
            {KINDS.map((k) => (
              <button
                key={k.value}
                type="button"
                role="radio"
                aria-checked={kind === k.value}
                className={`option-card${kind === k.value ? ' on' : ''}`}
                onClick={() => {
                  setKind(k.value);
                  if (k.value !== 'avulsa' && isVoucher) setMethod('pix');
                }}
              >
                <span className="opt-icon">
                  <Icon name={k.icon} />
                </span>
                <strong>{KIND_LABEL[k.value]}</strong>
                <span className="muted">{k.hint}</span>
              </button>
            ))}
          </div>
        ) : (
          kind !== 'avulsa' && (
            <p className="muted small">
              {KIND_LABEL[kind]}
              {editing.installment && editing.installments ? ` · parcela ${editing.installment} de ${editing.installments}` : ''}. Ao salvar, você escolhe se a alteração vale só para esta ou também para as outras.
            </p>
          )
        )}

        <div className="sheet-cols">
        <div className="sheet-col">
        <Field label={amountLabel}>
          <MoneyInput cents={cents} onChange={setCents} label={amountLabel} large autoFocus={!editing && !preset?.cents} />
        </Field>

        {kind === 'parcelada' && !editing && (
          <div className="field">
            <span className="field-label">Quantidade de parcelas</span>
            <div className="toggle-row">
              <div className="stepper">
                <button type="button" aria-label="Menos uma parcela" onClick={() => setCount((c) => Math.max(2, c - 1))}>
                  −
                </button>
                <output aria-live="polite">{count} vezes</output>
                <button type="button" aria-label="Mais uma parcela" onClick={() => setCount((c) => Math.min(120, c + 1))}>
                  +
                </button>
              </div>
            </div>
            <Chips
              label="Valor informado"
              value={amountMode}
              onChange={setAmountMode}
              options={[
                { value: 'parcela', label: 'Informei a parcela' },
                { value: 'total', label: 'Informei o total' },
              ]}
            />
            {cents > 0 && (
              <div className="preview-box">
                <span className="muted small">Serão gerados {count} lançamentos</span>
                <strong>
                  {count}x de {formatMoney(amounts[0])}
                </strong>
                <span className="muted small">
                  Total {formatMoney(amounts.reduce((a, b) => a + b, 0))}
                  {amounts[count - 1] !== amounts[0] ? ` · última parcela ${formatMoney(amounts[count - 1])}` : ''}
                </span>
              </div>
            )}
          </div>
        )}

        {isNew && (
          <>
            {catField}
            {descField}
          </>
        )}
        {!isNew && payFields}
        </div>
        <div className="sheet-col">
        {isNew && payFields}
        <Field label={dateLabel} hint={lockDate ? 'A data da compra fica; a fatura dá para trocar logo abaixo.' : dateHint}>
          <input type="date" className="input" value={date} disabled={lockDate} onChange={(e) => setDate(e.target.value)} />
        </Field>

        {card && choices.length > 0 && (
          <div className="field">
            <span className="field-label">{kind === 'parcelada' ? 'A 1ª parcela entra na fatura de' : 'Entra na fatura de'}</span>
            <div className="chips wrap" role="radiogroup" aria-label="Fatura">
              {choices.map((m) => (
                <button key={m} type="button" role="radio" aria-checked={chosen === m} className={`chip-btn${chosen === m ? ' on' : ''}`} onClick={() => setInvoice(m)}>
                  {formatMonth(m).split(' ')[0].toLowerCase()} · vence {formatDMY(invoiceDueDate(card, m)).slice(0, 5)}
                </button>
              ))}
            </div>
            <span className="muted small">
              {chosen === autoInvoice ? 'Calculada pela data e pelo fechamento do cartão.' : 'Escolhida por você (ex.: o banco já pôs a compra nessa fatura).'}
            </span>
          </div>
        )}

        {!isNew && (
          <>
            {descField}
            {catField}
          </>
        )}

        {kind === 'avulsa' && !isCard && !isVoucher && !editing && (
          <div className="toggle-row">
            <div>
              <strong>Já está paga</strong>
              <span className="muted small">{paidNow ? 'Entra como paga.' : 'Fica pendente até você marcar como paga.'}</span>
            </div>
            <Toggle checked={paidNow} onChange={setPaidNow} label="Já está paga" />
          </div>
        )}
        </div>
        </div>
      </Sheet>

      {catSheet && (
        <CategorySheet
          onClose={() => setCatSheet(false)}
          onSaved={(c) => {
            setCategoryId(c.id);
            setCatListOpen(false);
          }}
        />
      )}
      {cardSheet && <CardForm onClose={() => setCardSheet(false)} onSaved={(c) => setCardId(c.id)} />}
      {voucherSheet && <CardForm startAs="vale" onClose={() => setVoucherSheet(false)} onSavedVoucher={(v) => setVoucherId(v.id)} />}
      {pendingPatch && editing && <ScopeSheet mode="edit" expense={editing} onPick={applyScope} onClose={() => setPendingPatch(null)} />}
    </>
  );
}
