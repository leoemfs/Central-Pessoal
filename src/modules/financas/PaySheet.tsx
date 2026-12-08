import { useState } from 'react';
import { formatMoney, todayISO } from '../../utils';
import { Field, Icon, MoneyInput, Sheet } from '../../ui';
import { AccountPicker } from './shared';

/**
 * Confirma um pagamento informando a data (e, se permitido, o valor realmente pago).
 * M59: com `account` (não undefined), pergunta também a conta (de onde saiu, ou onde caiu).
 */
export function PaySheet({ title, cents: initialCents, editableAmount, note, onConfirm, onClose, confirmLabel = 'Confirmar pagamento', dateLabel = 'Data do pagamento', amountLabel = 'Valor pago', account, accountLabel = 'Saiu de qual conta' }: { title: string; cents: number; editableAmount: boolean; note?: string; onConfirm: (date: string, cents: number, accountId?: string | null) => void; onClose: () => void; confirmLabel?: string; dateLabel?: string; amountLabel?: string; account?: string | null; accountLabel?: string }) {
  const [date, setDate] = useState(todayISO());
  const [cents, setCents] = useState(initialCents);
  const [accountId, setAccountId] = useState<string | null>(account ?? null);
  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!date || cents <= 0} onClick={() => (account === undefined ? onConfirm(date, cents) : onConfirm(date, cents, accountId))}>
          <Icon name="check" /> {confirmLabel}
        </button>
      }
    >
      {account !== undefined && <AccountPicker label={accountLabel} value={accountId} onChange={setAccountId} />}
      <Field label={dateLabel} hint="Pode ser diferente da data prevista.">
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      {editableAmount ? (
        <Field label={amountLabel} hint={note}>
          <MoneyInput cents={cents} onChange={setCents} label={amountLabel} large />
        </Field>
      ) : (
        <div className="preview-box">
          <span className="muted small">Valor</span>
          <strong>{formatMoney(cents / 100)}</strong>
        </div>
      )}
    </Sheet>
  );
}
