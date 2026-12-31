import { useEffect, useState } from 'react';
import { useStore } from '../../store';
import { deleteExpense, KIND_LABEL, paidDate, payExpense, PAYMENT_LABEL, unpayExpense, type Scope } from '../../finance';
import { formatDMY, formatMoney, formatMonth, pad } from '../../utils';
import { ask, Icon, Pill, Sheet } from '../../ui';
import { afterBillPaid } from '../../cloud';
import { ExpenseForm } from './ExpenseForm';
import { PaySheet } from './PaySheet';
import { EscopoMenu } from '../../EscopoMenu';
import { expenseScopes } from '../../escopo';
import { useMenuList } from '../../PageMenu';
import { BillStatusPill, cardById, useCategoryOf } from './shared';
import { ACCOUNT_METHODS } from '../../accounts';

export function ExpenseDetail({ id, onClose, onOpenInvoice }: { id: string; onClose: () => void; onOpenInvoice?: (cardId: string, month: string) => void }) {
  const { data, update } = useStore();
  const categoryOf = useCategoryOf();
  const [editing, setEditing] = useState(false);
  const [paying, setPaying] = useState(false);
  const deleting = useMenuList<'delete'>();
  const e = data.expenses.find((x) => x.id === id);

  useEffect(() => {
    if (!e) onClose();
  }, [e, onClose]);
  if (!e) return null;

  const cat = categoryOf(e.categoryId);
  const card = cardById(data.cards, e.cardId);
  const paidAt = paidDate(e, data.cards);

  function remove(scope: Scope) {
    update((d) => deleteExpense(d, id, scope));
    deleting.close();
    onClose();
  }

  async function askDelete(at: HTMLElement) {
    if (e!.seriesId) return deleting.open(at, 'delete');
    if (await ask(`Excluir "${e!.description}"?`)) remove('one');
  }

  return (
    <>
      <Sheet title="Detalhes da despesa" badge={<BillStatusPill bill={{ paidAt, dueDate: e.dueDate }} />} onClose={onClose}>
        <div>
          <h3 className="detail-title">{e.description}</h3>
          <p className="muted">{cat.name}</p>
        </div>
        <dl className="detail-rows">
          <div>
            <dt>Tipo</dt>
            <dd>{KIND_LABEL[e.kind]}</dd>
          </div>
          {e.kind === 'parcelada' && e.installment && e.installments && (
            <div>
              <dt>Parcela</dt>
              <dd>
                {pad(e.installment)} de {pad(e.installments)}
              </dd>
            </div>
          )}
          {e.listId && (
            <div>
              <dt>Origem</dt>
              <dd>
                {data.lists.some((l) => l.id === e.listId) ? (
                  <a className="link" href={`#/listas/${e.listId}`} onClick={onClose}>
                    Veio da lista {data.lists.find((l) => l.id === e.listId)!.name}
                  </a>
                ) : (
                  'Veio de uma lista'
                )}
              </dd>
            </div>
          )}
          <div>
            <dt>Valor</dt>
            <dd>{formatMoney(e.amount)}</dd>
          </div>
          {card && e.purchaseDate && (
            <div>
              <dt>Data da compra</dt>
              <dd>{formatDMY(e.purchaseDate)}</dd>
            </div>
          )}
          <div>
            <dt>{card ? 'Vencimento da fatura' : 'Vencimento'}</dt>
            <dd>{formatDMY(e.dueDate)}</dd>
          </div>
          <div>
            <dt>Categoria</dt>
            <dd>{cat.name}</dd>
          </div>
          <div>
            <dt>Pago com</dt>
            <dd>{card ? card.name : e.voucherId ? `Vale · ${data.vouchers.find((v) => v.id === e.voucherId)?.name ?? ''}` : `${PAYMENT_LABEL[e.method]}${e.accountId && data.accounts.some((a) => a.id === e.accountId) ? ` · ${data.accounts.find((a) => a.id === e.accountId)!.name}` : ''}`}</dd>
          </div>
          <div>
            <dt>Situação</dt>
            <dd>{paidAt ? <Pill tone="green">Pago em {formatDMY(paidAt)}</Pill> : <Pill tone="orange">A pagar</Pill>}</dd>
          </div>
        </dl>

        {card && e.invoiceMonth ? (
          <button type="button" className="pay-cta" onClick={() => onOpenInvoice?.(card.id, e.invoiceMonth!)}>
            <Icon name="card" size={28} />
            <strong>Ver fatura de {formatMonth(e.invoiceMonth).toLowerCase()}</strong>
            <span className="muted small">Compras no cartão são pagas junto com a fatura.</span>
          </button>
        ) : paidAt ? (
          <button type="button" className="pay-cta" onClick={() => update((d) => unpayExpense(d, id))}>
            <Icon name="undo" size={28} />
            <strong>Desmarcar pagamento</strong>
            <span className="muted small">Volta para "a pagar" e atualiza os indicadores.</span>
          </button>
        ) : (
          <button type="button" className="pay-cta" onClick={() => setPaying(true)}>
            <Icon name="checkCircle" size={30} />
            <strong>Marcar como paga</strong>
            <span className="muted small">Atualiza automaticamente os indicadores financeiros.</span>
          </button>
        )}

        <div className="btn-row">
          <button type="button" className="btn soft" onClick={() => setEditing(true)}>
            <Icon name="edit" size={18} /> Editar
          </button>
          <button type="button" className="btn danger" onClick={(ev) => askDelete(ev.currentTarget)}>
            <Icon name="trash" size={18} /> Excluir
          </button>
        </div>
      </Sheet>

      {editing && <ExpenseForm editing={e} onClose={() => setEditing(false)} />}
      {deleting.menu && <EscopoMenu excluir at={deleting.menu.at} opts={expenseScopes(e, true)} onPick={remove} onClose={deleting.dismiss} />}
      {paying && (
        <PaySheet
          title="Marcar como paga"
          cents={Math.round(e.amount * 100)}
          editableAmount
          note={e.kind === 'fixa' ? 'Se o valor mudou (ex.: conta de luz), ele vira a previsão dos próximos meses.' : undefined}
          account={!card && !e.voucherId && ACCOUNT_METHODS.includes(e.method) && data.accounts.length ? (e.accountId ?? null) : undefined}
          onClose={() => setPaying(false)}
          onConfirm={(date, cents, accountId) => {
            update((d) => payExpense(d, id, date, cents / 100, accountId));
            afterBillPaid();
            setPaying(false);
          }}
        />
      )}
    </>
  );
}
