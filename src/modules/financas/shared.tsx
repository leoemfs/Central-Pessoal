import type { ReactNode } from 'react';
import type { Category, CreditCard } from '../../types';
import { useStore } from '../../store';
import { billStatus, type Bill, type Invoice } from '../../finance';
import { formatMoney, todayISO } from '../../utils';
import { accountBalance } from '../../accounts';
import { Icon, Pill } from '../../ui';

const NO_CATEGORY: Category = { id: '', name: 'Sem categoria', icon: 'tag', color: '#94a3b8' };

export function useCategoryOf() {
  const { data } = useStore();
  return (id: string): Category => data.categories.find((c) => c.id === id) ?? NO_CATEGORY;
}

export function CreditCardVisual({ name, color, mini, children }: { name: string; color: string; mini?: boolean; children?: ReactNode }) {
  return (
    <div className={`credit-card${mini ? ' mini' : ''}`} style={{ background: color }} aria-hidden={mini}>
      <div className="cc-top">
        <span className="chip" />
        {!mini && <Icon name="contactless" size={22} />}
      </div>
      {!mini && <div className="cc-name">{name || 'Meu cartão'}</div>}
      {!mini && (
        <div className="cc-bottom">
          <span>{children}</span>
          <span className="brand-dots">
            <span />
            <span />
          </span>
        </div>
      )}
    </div>
  );
}

export function BillStatusPill({ bill, today = todayISO() }: { bill: Pick<Bill, 'paidAt' | 'dueDate'>; today?: string }) {
  const s = billStatus(bill, today);
  if (s === 'pago') return <Pill tone="green">Pago</Pill>;
  if (s === 'vencida') return <Pill tone="red">Vencida</Pill>;
  if (s === 'hoje') return <Pill tone="orange">Vence hoje</Pill>;
  return <Pill tone="orange">Pendente</Pill>;
}

export function InvoiceStatusPill({ invoice, today = todayISO() }: { invoice: Invoice; today?: string }) {
  if (invoice.status === 'paga') return <Pill tone="green">Paga</Pill>;
  if (invoice.paidAmount > 0) return <Pill tone={invoice.dueDate < today ? 'red' : 'orange'}>Paga em parte</Pill>;
  if (invoice.dueDate < today) return <Pill tone="red">Vencida</Pill>;
  if (invoice.status === 'fechada') return <Pill tone="orange">Fechada</Pill>;
  return <Pill tone="blue">Aberta</Pill>;
}

export function cardById(cards: CreditCard[], id: string | null): CreditCard | undefined {
  return id ? cards.find((c) => c.id === id) : undefined;
}

/**
 * M59: escolher a conta (banco, conta digital, carteira). Sem contas cadastradas, não aparece.
 * `none`: texto da opção "sem conta" (sem ele, a opção não aparece).
 */
export function AccountPicker({ value, onChange, label, hint, none = 'Sem conta', showBalance = true }: { value: string | null; onChange: (id: string | null) => void; label: string; hint?: ReactNode; none?: string | false; showBalance?: boolean }) {
  const { data } = useStore();
  if (!data.accounts.length) return null;
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="chips wrap" role="radiogroup" aria-label={label}>
        {data.accounts.map((a) => (
          <button key={a.id} type="button" role="radio" aria-checked={value === a.id} className={`chip-btn${value === a.id ? ' on' : ''}`} onClick={() => onChange(a.id)}>
            <span className="dot" style={{ background: a.color }} /> {a.name}
            {showBalance && <span className="chip-count">{formatMoney(accountBalance(data, a))}</span>}
          </button>
        ))}
        {none && (
          <button type="button" role="radio" aria-checked={value === null} className={`chip-btn${value === null ? ' on' : ''}`} onClick={() => onChange(null)}>
            {none}
          </button>
        )}
      </div>
      {hint && <span className="muted small">{hint}</span>}
    </div>
  );
}

/** M59: texto "Saldo do X: antes → depois" para quem vai mexer numa conta. */
export function useBalanceHint() {
  const { data } = useStore();
  return (accountId: string | null, delta: number, extra = 0): string | undefined => {
    const a = accountId ? data.accounts.find((x) => x.id === accountId) : undefined;
    if (!a) return undefined;
    const bal = accountBalance(data, a) + extra;
    return `Saldo de ${a.name}: ${formatMoney(bal)}${delta ? ` → ${formatMoney(bal + delta)}` : ''}.`;
  };
}
