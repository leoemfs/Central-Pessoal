/**
 * M59: tela Contas (barra de Finanças, à direita): abas Contas · Cartões.
 * Contas: bancos, contas digitais e carteira, com saldo, extrato, ajuste e transferência.
 * Cartões: crédito (faturas) e vales (VR/VA), que antes moravam numa aba da casa de Finanças.
 */
import { Cabe } from '../../Cabe';
import { EscreverLinha } from '../../EscreverLinha';
import { useMemo, useState } from 'react';
import type { ViewProps } from '../../App';
import { useStore } from '../../store';
import { useSubAction } from '../../router';
import { ACCOUNT_COLORS, accountBalance, accountMoves, addAccount, addTransfer, adjustBalance, adjustWithEntry, editAccount, newAccount, removeAccount, totalBalance } from '../../accounts';
import { cardUsed, getInvoice, openInvoiceMonth } from '../../finance';
import type { BankAccount, VoucherCard } from '../../types';
import { addMonths, formatDMY, formatMoney, formatMonth, monthKey, todayISO } from '../../utils';
import { ask, Empty, Field, Icon, MoneyInput, MonthNav, notify, PageHeader, Progress, Segmented, Sheet, Toggle, type IconName } from '../../ui';
import { Cols } from '../../Cols';
import { quickCategories } from '../../finWidgets';
import { usePageMenu } from '../../PageMenu';
import { useListView } from '../../listView';
import { CardForm } from './CardForm';
import { InvoiceSheet } from './InvoiceSheet';
import { VoucherDetail, VoucherForm, VoucherTile } from './Vale';
import { CreditCardVisual, InvoiceStatusPill } from './shared';

type Tab = 'contas' | 'cartoes';
const KIND_LABEL: Record<BankAccount['kind'], string> = { banco: 'Banco ou conta digital', dinheiro: 'Dinheiro vivo' };

export function Contas({ route }: ViewProps) {
  const { data } = useStore();
  const today = todayISO();
  const [tab, setTab] = useState<Tab>(route.sub === 'cartoes' ? 'cartoes' : 'contas');
  const [month, setMonth] = useState(monthKey(today));
  const [form, setForm] = useState<BankAccount | 'new' | null>(null);
  const [transfer, setTransfer] = useState(false);
  const [cardForm, setCardForm] = useState(false);
  const [addMenu, setAddMenu] = useState(false);
  // E103: Contas e Cartões guardam cada uma a sua escolha de grade ou lista.
  const contasView = useListView('contas');
  const cartoesView = useListView('cartoes');
  const has = tab === 'contas' ? data.accounts.length > 0 : data.cards.length + data.vouchers.length > 0;
  usePageMenu([has && (tab === 'contas' ? contasView : cartoesView).action, data.accounts.length > 1 && { id: 'transferir', label: 'Transferir entre contas', icon: 'swap', run: () => setTransfer(true) }]);

  useSubAction(route, 'contas', {
    cartoes: () => setTab('cartoes'),
    nova: () => (setTab('contas'), setForm('new')),
    'novo-cartao': () => (setTab('cartoes'), setCardForm(true)),
    transferir: () => setTransfer(true),
    menu: () => setAddMenu(true),
  });

  const ADD: { id: string; label: string; hint: string; icon: IconName; run: () => void }[] = [
    { id: 'conta', label: 'Nova conta', hint: 'Banco, conta digital ou carteira', icon: 'bank', run: () => (setTab('contas'), setForm('new')) },
    ...(data.accounts.length > 1 ? [{ id: 'transferir', label: 'Transferir entre contas', hint: 'Ex.: do banco para o PicPay', icon: 'swap' as IconName, run: () => setTransfer(true) }] : []),
    { id: 'cartao', label: 'Novo cartão', hint: 'Crédito ou vale (VR/VA)', icon: 'card', run: () => (setTab('cartoes'), setCardForm(true)) },
  ];

  return (
    <>
      <PageHeader
        title="Contas"
        actions={tab === 'cartoes' ? <MonthNav label={formatMonth(month)} onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} pick={{ month, onPick: setMonth, onToday: () => setMonth(monthKey(today)) }} /> : undefined}
        tabs={<Segmented label="Contas" swipe value={tab} onChange={setTab} options={[{ value: 'contas', label: 'Contas' }, { value: 'cartoes', label: 'Cartões' }]} />}
      />
      <Cols>{tab === 'contas' ? <ContasTab onNew={() => setForm('new')} onEdit={(a) => setForm(a)} /> : <CartoesTab month={month} />}</Cols>

      {form && <AccountForm account={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
      {transfer && <TransferSheet onClose={() => setTransfer(false)} />}
      {cardForm && <CardForm onClose={() => setCardForm(false)} />}
      {addMenu && (
        <Sheet title="Adicionar em Contas" onClose={() => setAddMenu(false)}>
          <div className="quick-list">
            <EscreverLinha onOpen={() => setAddMenu(false)} />
            {ADD.map((a) => (
              <button key={a.id} type="button" className="tile" onClick={() => (setAddMenu(false), a.run())}>
                <span className="tile-icon">
                  <Icon name={a.icon} />
                </span>
                <span className="tile-text">
                  <strong>{a.label}</strong>
                  <span className="muted">{a.hint}</span>
                </span>
                <Icon name="right" size={18} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

function ContasTab({ onNew, onEdit }: { onNew: () => void; onEdit: (a: BankAccount) => void }) {
  const { data } = useStore();
  const view = useListView('contas');
  const [open, setOpen] = useState<string | null>(null);
  if (!data.accounts.length) {
    return (
      <section className="card">
        <Empty>Nenhuma conta ainda. Cadastre o banco, o PicPay, o Mercado Pago ou a carteira com o saldo de hoje: depois, o que você pagar no débito, Pix ou dinheiro sai do saldo, e o que receber entra.</Empty>
        <button type="button" className="btn primary block" onClick={onNew}>
          <Icon name="plus" /> Cadastrar conta
        </button>
      </section>
    );
  }
  return (
    <>
      <section className="card">
        <span className="muted small">Total nas contas</span>
        <strong className="acc-total">{formatMoney(totalBalance(data))}</strong>
        <span className="muted small">Fora das caixinhas e dos vales.</span>
      </section>
      <section className="card">
        <ul className={view.cls}>
          {data.accounts.map((a) => {
            const bal = accountBalance(data, a);
            return (
              <li key={a.id}>
                <button type="button" className="row" onClick={() => setOpen(a.id)}>
                  <span className="acc-badge" style={{ background: a.color }}>
                    <Icon name={a.kind === 'dinheiro' ? 'wallet' : 'bank'} size={20} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{a.name}</span>
                    <span className="row-meta">{KIND_LABEL[a.kind]}</span>
                  </div>
                  <Cabe className={`amount${bal < 0 ? ' red' : ''}`}>{formatMoney(bal)}</Cabe>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {open && <AccountDetail id={open} onClose={() => setOpen(null)} onEdit={(a) => (setOpen(null), onEdit(a))} />}
    </>
  );
}

function AccountDetail({ id, onClose, onEdit }: { id: string; onClose: () => void; onEdit: (a: BankAccount) => void }) {
  const { data } = useStore();
  const [adjust, setAdjust] = useState(false);
  const [transfer, setTransfer] = useState(false);
  const [all, setAll] = useState(false);
  const a = data.accounts.find((x) => x.id === id);
  if (!a) return null;
  const bal = accountBalance(data, a);
  const moves = accountMoves(data, a);
  const shown = all ? moves : moves.slice(0, 20);
  const boxes = data.boxes.filter((b) => b.accountId === a.id && !b.realizedAt);
  return (
    <>
      <Sheet title={a.name} onClose={onClose}>
        <div className="preview-box">
          <span className="muted small">Saldo agora</span>
          <strong className={`acc-total${bal < 0 ? ' red' : ''}`}>{formatMoney(bal)}</strong>
        </div>
        <div className="acc-actions">
          <button type="button" className="btn" onClick={() => setAdjust(true)}>
            <Icon name="edit" size={18} /> Ajustar saldo
          </button>
          {data.accounts.length > 1 && (
            <button type="button" className="btn" onClick={() => setTransfer(true)}>
              <Icon name="swap" size={18} /> Transferir
            </button>
          )}
          <button type="button" className="btn soft" onClick={() => onEdit(a)}>
            <Icon name="edit" size={18} /> Editar
          </button>
        </div>
        {boxes.length > 0 && <p className="muted small">Caixinhas nesta conta: {boxes.map((b) => b.name).join(', ')} (o dinheiro delas não entra no saldo).</p>}
        <h3 className="acc-sub">Extrato</h3>
        {moves.length === 0 ? (
          <p className="muted small">Nada ainda desde {formatDMY(a.startDate)}, quando o saldo era {formatMoney(a.startBalance)}.</p>
        ) : (
          <ul className="list">
            {shown.map((m) => (
              <li key={m.key} className="row">
                <div className="row-body">
                  <span className="row-title">{m.label}</span>
                  <span className="row-meta">
                    {m.detail} · {formatDMY(m.date)}
                  </span>
                </div>
                <strong className={m.amount < 0 ? 'red' : 'green'}>
                  {m.amount < 0 ? '−' : '+'} {formatMoney(Math.abs(m.amount))}
                </strong>
              </li>
            ))}
          </ul>
        )}
        {moves.length > shown.length && (
          <button type="button" className="link" onClick={() => setAll(true)}>
            Ver tudo ({moves.length})
          </button>
        )}
      </Sheet>
      {adjust && <AdjustSheet account={a} onClose={() => setAdjust(false)} />}
      {transfer && <TransferSheet fromId={a.id} onClose={() => setTransfer(false)} />}
    </>
  );
}

function AccountForm({ account, onClose }: { account?: BankAccount; onClose: () => void }) {
  const { data, update } = useStore();
  const [name, setName] = useState(account?.name ?? '');
  const [kind, setKind] = useState<BankAccount['kind']>(account?.kind ?? 'banco');
  const [color, setColor] = useState(account?.color ?? ACCOUNT_COLORS[data.accounts.length % ACCOUNT_COLORS.length]);
  const [cents, setCents] = useState(0);
  const [error, setError] = useState('');
  function save() {
    if (!name.trim()) return setError(kind === 'dinheiro' ? 'Dê um nome (ex.: Carteira).' : 'Dê um nome (ex.: Nubank, PicPay).');
    if (account) update((d) => editAccount(d, account.id, { name: name.trim(), kind, color }));
    else {
      update((d) => addAccount(d, newAccount({ name, kind, color, balance: cents / 100 })));
      notify('Conta cadastrada', `${name.trim()} · ${formatMoney(cents / 100)}`);
    }
    onClose();
  }
  async function del() {
    if (!account || !(await ask(`Excluir ${account.name}?`, { text: 'As despesas, entradas e caixinhas ligadas a ela continuam, só que sem conta.' }))) return;
    update((d) => removeAccount(d, account.id));
    notify('Conta excluída', account.name);
    onClose();
  }
  return (
    <Sheet
      title={account ? 'Editar conta' : 'Nova conta'}
      onClose={onClose}
      footer={
        <>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn primary block" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      <Field label="Nome">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Nubank, PicPay, Mercado Pago, Carteira" autoFocus={!account} />
      </Field>
      <Segmented label="Tipo" value={kind} onChange={setKind} options={[{ value: 'banco', label: 'Banco ou conta digital' }, { value: 'dinheiro', label: 'Dinheiro vivo' }]} />
      {!account && (
        <Field label="Saldo de hoje" hint="Só o dinheiro livre: o que está guardado em caixinhas fica de fora.">
          <MoneyInput cents={cents} onChange={setCents} label="Saldo de hoje" large />
        </Field>
      )}
      <div className="field">
        <span className="field-label">Cor</span>
        <div className="swatches" role="radiogroup" aria-label="Cor">
          {ACCOUNT_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Cor ${c}`} className={`swatch${color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setColor(c)}>
              {color === c && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>
      {account && (
        <button type="button" className="link red" onClick={del}>
          Excluir conta
        </button>
      )}
    </Sheet>
  );
}

function AdjustSheet({ account, onClose }: { account: BankAccount; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const bal = accountBalance(data, account);
  const [cents, setCents] = useState(Math.round(Math.max(0, bal) * 100));
  const diff = Math.round(cents - bal * 100) / 100;
  const out = diff < 0;
  // M68: a diferença pode virar gasto (saldo menor) ou entrada (saldo maior), já paga, nessa conta.
  const [asEntry, setAsEntry] = useState(true);
  const q = useMemo(() => quickCategories(data, today, 99), [data, today]);
  const [cat, setCat] = useState(q.last ?? '');
  const [src, setSrc] = useState(data.incomeSources[0]?.id ?? '');
  const [desc, setDesc] = useState('');
  const options = out ? q.ids.map((id) => ({ id, name: data.categories.find((c) => c.id === id)?.name ?? '' })) : data.incomeSources.map((x) => ({ id: x.id, name: x.name }));
  const pick = out ? cat : src;
  const entry = asEntry && diff !== 0 && !!pick;
  const save = () => {
    const value = cents / 100;
    if (entry) {
      update((d) => adjustWithEntry(d, account.id, value, { categoryId: cat, sourceId: src, description: desc, date: today }));
      notify(out ? 'Gasto lançado' : 'Entrada lançada', `${account.name}: ${formatMoney(Math.abs(diff))}`);
    } else {
      update((d) => adjustBalance(d, account.id, value));
      notify('Saldo ajustado', `${account.name}: ${formatMoney(value)}`);
    }
    onClose();
  };
  return (
    <Sheet
      title={`Ajustar saldo · ${account.name}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={save}>
          <Icon name="check" /> {entry ? (out ? 'Ajustar e lançar gasto' : 'Ajustar e lançar entrada') : 'Ajustar'}
        </button>
      }
    >
      <Field label="Saldo de verdade agora" hint={`No app: ${formatMoney(bal)}.`}>
        <MoneyInput cents={cents} onChange={setCents} label="Saldo de verdade agora" large autoFocus />
      </Field>
      {diff !== 0 && (
        <>
          <p className={out ? 'red' : 'green'}>
            Diferença: {out ? '−' : '+'}
            {formatMoney(Math.abs(diff))}
          </p>
          <div className="toggle-row">
            <div>
              <strong>{out ? 'Lançar como gasto' : 'Lançar como entrada'}</strong>
              <span className="muted small">{out ? 'Para o gasto que ficou sem anotar.' : 'Para a entrada que ficou sem anotar.'}</span>
            </div>
            <Toggle label={out ? 'Lançar como gasto' : 'Lançar como entrada'} checked={asEntry} onChange={setAsEntry} />
          </div>
          {asEntry &&
            (options.length > 0 ? (
              <>
                <Field label={out ? 'Categoria' : 'Fonte'}>
                  <div className="chips wrap" role="radiogroup" aria-label={out ? 'Categoria' : 'Fonte'}>
                    {options.map((o) => (
                      <button key={o.id} type="button" role="radio" aria-checked={pick === o.id} className={`chip-btn${pick === o.id ? ' on' : ''}`} onClick={() => (out ? setCat(o.id) : setSrc(o.id))}>
                        {o.name}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Descrição (opcional)">
                  <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Ajuste de saldo" />
                </Field>
                <p className="muted small">{out ? 'Entra hoje, já pago por esta conta, e conta no Orçamento e nos Relatórios.' : 'Entra hoje, já recebida nesta conta, e conta nos Relatórios.'}</p>
              </>
            ) : (
              <p className="muted small">{out ? 'Crie uma categoria em Finanças para lançar o gasto.' : 'Crie uma fonte em Entradas para lançar a entrada.'}</p>
            ))}
          {!asEntry && <p className="muted small">Só troca o saldo; nada entra no histórico.</p>}
        </>
      )}
    </Sheet>
  );
}

function TransferSheet({ fromId: initialFrom, onClose }: { fromId?: string; onClose: () => void }) {
  const { data, update } = useStore();
  const accs = data.accounts;
  const [fromId, setFromId] = useState(initialFrom ?? accs[0]?.id ?? '');
  const [toId, setToId] = useState(accs.find((a) => a.id !== (initialFrom ?? accs[0]?.id))?.id ?? '');
  const [cents, setCents] = useState(0);
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const from = accs.find((a) => a.id === fromId);
  const to = accs.find((a) => a.id === toId);
  const ok = from && to && from.id !== to.id && cents > 0 && date;
  const pick = (label: string, value: string, set: (id: string) => void, skip?: string) => (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="chips wrap" role="radiogroup" aria-label={label}>
        {accs
          .filter((a) => a.id !== skip)
          .map((a) => (
            <button key={a.id} type="button" role="radio" aria-checked={value === a.id} className={`chip-btn${value === a.id ? ' on' : ''}`} onClick={() => set(a.id)}>
              <span className="dot" style={{ background: a.color }} /> {a.name}
              <span className="chip-count">{formatMoney(accountBalance(data, a))}</span>
            </button>
          ))}
      </div>
    </div>
  );
  return (
    <Sheet
      title="Transferir entre contas"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          disabled={!ok}
          onClick={() => {
            update((d) => addTransfer(d, { fromId, toId, amount: cents / 100, date, note }));
            notify('Transferido', `${formatMoney(cents / 100)} de ${from!.name} para ${to!.name}`);
            onClose();
          }}
        >
          <Icon name="swap" /> Transferir
        </button>
      }
    >
      <Field label="Valor" hint="Não conta como despesa nem como entrada: só muda de conta.">
        <MoneyInput cents={cents} onChange={setCents} label="Valor" large autoFocus />
      </Field>
      {pick('Sai de', fromId, (id) => (setFromId(id), id === toId && setToId(accs.find((a) => a.id !== id)?.id ?? '')))}
      {pick('Vai para', toId, setToId, fromId)}
      <Field label="Data">
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Observação (opcional)">
        <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: para pagar o aluguel" />
      </Field>
    </Sheet>
  );
}

/** Cartões de crédito (fatura) e vales (VR/VA). Veio da aba Cartões da casa de Finanças. */
function CartoesTab({ month }: { month: string }) {
  const { data } = useStore();
  const { grid } = useListView('cartoes');
  const today = todayISO();
  const [invoice, setInvoice] = useState<{ cardId: string; month: string } | null>(null);
  const [voucher, setVoucher] = useState<string | null>(null);
  const [voucherEdit, setVoucherEdit] = useState<VoucherCard | null>(null);
  return (
    <>
      {data.cards.length === 0 && data.vouchers.length === 0 ? (
        <section className="card">
          <Empty>Nenhum cartão cadastrado. Toque em + para cadastrar um cartão de crédito (as compras caem sozinhas na fatura certa) ou um vale, como VR e VA (com saldo e recarga).</Empty>
        </section>
      ) : (
        <div className={`cards-list${grid ? ' as-grid' : ''}`}>
          {data.cards.map((card) => {
            // M8: olhando o mês de hoje, o cartão mostra a fatura ABERTA (a que recebe as compras agora).
            // Se a fatura que vence neste mês tiver valor e for outra, aparece também.
            const viewingNow = month === monthKey(today);
            const open = openInvoiceMonth(card, today);
            const main = viewingNow ? open : month;
            const inv = getInvoice(data, card, main, today);
            const due = getInvoice(data, card, month, today);
            const showDue = viewingNow && main !== month && due.total > 0;
            const used = cardUsed(data, card);
            const mName = (m: string) => formatMonth(m).split(' ')[0].toLowerCase();
            const openInvoice = () => setInvoice({ cardId: card.id, month: main });
            const limitBar = card.limit ? <Progress pct={(used / card.limit) * 100} tone={used > card.limit * 0.8 ? 'orange' : 'green'} /> : null;
            // Em grade, só o principal; a fatura do mês que ainda falta pagar continua aparecendo.
            if (grid) {
              return (
                <button key={card.id} type="button" className="card-tile" onClick={openInvoice}>
                  <CreditCardVisual name={card.name} color={card.color} />
                  <span className="tile-main">
                    <span className="muted small">{viewingNow ? 'Fatura aberta' : `Fatura de ${mName(main)}`}</span>
                    <strong>{formatMoney(inv.total)}</strong>
                    <span className="muted small">Vence {formatDMY(inv.dueDate).slice(0, 5)}</span>
                  </span>
                  {showDue && due.status !== 'paga' && (
                    <span className="tile-main">
                      <span className="muted small">Vence {formatDMY(due.dueDate).slice(0, 5)}</span>
                      <strong>{formatMoney(due.total)}</strong>
                      <InvoiceStatusPill invoice={due} />
                    </span>
                  )}
                  {inv.status !== 'aberta' && inv.total > 0 && <InvoiceStatusPill invoice={inv} />}
                  {limitBar}
                </button>
              );
            }
            return (
              <button key={card.id} type="button" className="card-tile" onClick={openInvoice}>
                <CreditCardVisual name={card.name} color={card.color}>
                  Fecha dia {card.closingDay} · Vence dia {card.dueDay}
                </CreditCardVisual>
                <div className="card-stats">
                  <div>
                    <span className="muted">{viewingNow ? `Fatura aberta (${mName(main)})` : `Fatura de ${mName(main)}`}</span>
                    <strong>{formatMoney(inv.total)}</strong>
                  </div>
                  <div>
                    <span className="muted">{inv.status === 'aberta' ? `Fecha ${formatDMY(inv.closingDate).slice(0, 5)}` : 'Vencimento'}</span>
                    <strong>{inv.status === 'aberta' ? `Vence ${formatDMY(inv.dueDate).slice(0, 5)}` : formatDMY(inv.dueDate)}</strong>
                  </div>
                </div>
                {showDue && (
                  <div className="toggle-row card-due-row">
                    <span className="small">
                      Vence em {mName(month)} ({formatDMY(due.dueDate).slice(0, 5)}): <b>{formatMoney(due.total)}</b>
                    </span>
                    <InvoiceStatusPill invoice={due} />
                  </div>
                )}
                <div className="toggle-row">
                  <InvoiceStatusPill invoice={inv} />
                  {card.limit ? <span className="muted small">Disponível {formatMoney(card.limit - used)}</span> : null}
                </div>
                {limitBar}
              </button>
            );
          })}
          {data.vouchers.map((v) => (
            <VoucherTile key={v.id} v={v} grid={grid} onOpen={() => setVoucher(v.id)} />
          ))}
        </div>
      )}
      {invoice && <InvoiceSheet cardId={invoice.cardId} month={invoice.month} onClose={() => setInvoice(null)} />}
      {voucher && <VoucherDetail id={voucher} onClose={() => setVoucher(null)} onEdit={(v) => (setVoucher(null), setVoucherEdit(v))} />}
      {voucherEdit && <VoucherForm initial={voucherEdit} onClose={() => setVoucherEdit(null)} />}
    </>
  );
}
