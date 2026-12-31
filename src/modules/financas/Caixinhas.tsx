import { useState } from 'react';
import { useStore } from '../../store';
import { remove, upsert } from '../../actions';
import { balance, BOX_COLORS, deposit, moveLabel, newBox, signedMove, newMarks, pendingBoxes, planStatus, progress, savedInMonth, timeToGoal, withdraw } from '../../boxes';
import { apagarMovimento, desafioDaCaixinha, guardado, guardarNoDesafio, progresso, retirarDoDesafio } from '../../desafios';
import { useListView } from '../../listView';
import { navigate } from '../../router';
import { DesafioForm, desafioRoute } from './Desafio';
import type { SavingsBox } from '../../types';
import { formatDMY, formatMoney, formatMonth, relativeDay, todayISO } from '../../utils';
import { Cabe } from '../../Cabe';
import { ask, Chips, Empty, Field, Icon, MoneyInput, notify, Pill, Progress, Sheet, Toggle } from '../../ui';
import { Cols } from '../../Cols';
import { AccountPicker, useBalanceHint } from './shared';

const everyLabel = (b: SavingsBox) => (b.plan ? `${formatMoney(b.plan.amount)} ${b.plan.every === 'semana' ? 'toda semana' : 'todo mês'}` : 'Sem plano');
const REASONS = [
  { value: 'realizei' as const, label: 'Realizei o objetivo' },
  { value: 'emergencia' as const, label: 'Emergência' },
  { value: 'outro' as const, label: 'Outro motivo' },
];

/** Aba "Caixinhas" de Finanças. */
export function CaixinhasTab({ month, newOpen, onNewClose, desafioOpen, onDesafioClose }: { month: string; newOpen: boolean; onNewClose: () => void; desafioOpen: boolean; onDesafioClose: () => void }) {
  const { data } = useStore();
  const today = todayISO();
  const [form, setForm] = useState<SavingsBox | 'new' | null>(null);
  const [detail, setDetail] = useState<string | null>(null);
  const [move, setMove] = useState<{ id: string; kind: 'guardar' | 'tirar' } | null>(null);
  const [desafio, setDesafio] = useState<string | 'novo' | null>(null);
  const { grid } = useListView('caixinhas');
  const showDesafio = desafio ?? (desafioOpen ? 'novo' : null);
  const arquivados = data.desafios.filter((d) => d.situacao === 'arquivado' || d.situacao === 'concluido' || d.situacao === 'cancelado');
  const active = data.boxes.filter((b) => !b.realizedAt);
  const done = data.boxes.filter((b) => b.realizedAt);
  const total = active.reduce((s, b) => s + balance(b), 0);
  const saved = savedInMonth(data.boxes, month);
  const pending = pendingBoxes(data.boxes, today);
  const showForm = form ?? (newOpen ? 'new' : null);
  const closeForm = () => {
    setForm(null);
    onNewClose();
  };

  return (
    <Cols>
      <section className="card" aria-label="Resumo das caixinhas">
        <div className="summary">
          <div className="summary-box">
            <span className="label">Total guardado</span>
            <Cabe className="value green">{formatMoney(total)}</Cabe>
          </div>
          <div className="summary-box">
            <span className="label">Em {formatMonth(month).split(' ')[0].toLowerCase()}</span>
            <Cabe className={`value ${saved < 0 ? 'red' : ''}`}>{saved > 0 ? '+' : ''}{formatMoney(saved)}</Cabe>
          </div>
        </div>
        <p className="muted small" style={{ marginTop: 10 }}>
          O app não mexe no seu dinheiro: ele só anota o que você guardou no banco ou na poupança. Guardar não é gasto.
        </p>
      </section>

      {pending.length > 0 && (
        <section className="card raised">
          <div className="card-head">
            <h2>Hoje é dia de guardar</h2>
          </div>
          <ul className="list">
            {pending.map((b) => (
              <li key={b.id} className="row">
                <span className="dot" style={{ background: b.color }} />
                <div className="row-body">
                  <span className="row-title">{b.name}</span>
                  <span className="row-meta">Plano: {everyLabel(b)}</span>
                </div>
                <button type="button" className="btn small primary" onClick={() => setMove({ id: b.id, kind: 'guardar' })}>
                  Guardar {formatMoney(b.plan!.amount)}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="section-head">
        <h2 className="section-title">Minhas caixinhas</h2>
        <button type="button" className="link" onClick={() => setForm('new')}>
          + Nova caixinha
        </button>
      </div>
      {active.length === 0 ? (
        <section className="card">
          <Empty>Uma caixinha é uma meta de dinheiro guardado: viagem, reserva de emergência, um presente. Com um plano ("R$ 100 toda semana"), o app lembra o dia de guardar e mostra quanto falta.</Empty>
          <button type="button" className="btn soft block" style={{ marginTop: 12 }} onClick={() => setForm('new')}>
            <Icon name="plusCircle" size={18} /> <span className="accent">Criar a primeira caixinha</span>
          </button>
        </section>
      ) : (
        <div className={grid ? 'cards-grid' : 'stack'}>
          {active.map((b) => {
            const d = desafioDaCaixinha(data, b.id);
            return <BoxCard key={b.id} b={b} grid={grid} today={today} onOpen={() => (d ? navigate(desafioRoute(d.id)) : setDetail(b.id))} />;
          })}
        </div>
      )}

      {done.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Realizadas</h2>
            <Pill tone="green">{done.length}</Pill>
          </div>
          <ul className="list">
            {done.map((b) => (
              <li key={b.id}>
                <button type="button" className="row" onClick={() => setDetail(b.id)}>
                  <span className="medal" aria-hidden="true">
                    <Icon name="checkCircle" size={18} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{b.name}</span>
                    <span className="row-meta">Realizada em {formatDMY(b.realizedAt!)}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {arquivados.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Desafios encerrados</h2>
            <Pill>{arquivados.length}</Pill>
          </div>
          <ul className="list">
            {arquivados.map((d) => (
              <li key={d.id}>
                <button type="button" className="row" onClick={() => navigate(desafioRoute(d.id))}>
                  <Icon name="flag" size={18} />
                  <div className="row-body">
                    <span className="row-title">{d.nome}</span>
                    <span className="row-meta">{d.situacao === 'concluido' ? 'Concluído' : 'Arquivado'} · {formatMoney(guardado(d, data.boxes.find((b) => b.id === d.boxId)))} de {formatMoney(d.meta)}</span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showDesafio && <DesafioForm boxId={showDesafio === 'novo' ? undefined : showDesafio} onClose={() => { setDesafio(null); onDesafioClose(); }} />}
      {showForm && <BoxForm box={showForm === 'new' ? undefined : showForm} onClose={closeForm} />}
      {detail && <BoxDetail id={detail} onClose={() => setDetail(null)} onEdit={(b) => setForm(b)} onMove={(kind) => setMove({ id: detail, kind })} onDesafio={() => { setDesafio(detail); setDetail(null); }} />}
      {move && <MoveSheet id={move.id} kind={move.kind} onClose={() => setMove(null)} />}
    </Cols>
  );
}

/** Cartão da caixinha. Em grade (E103), só o principal: nome, valor, barra, o plano curto e a etiqueta no pé. */
function BoxCard({ b, grid, today, onOpen }: { b: SavingsBox; grid: boolean; today: string; onOpen: () => void }) {
  const bal = balance(b);
  const st = planStatus(b, today);
  const eta = timeToGoal(b, bal);
  const { data } = useStore();
  const bank = b.accountId ? data.accounts.find((a) => a.id === b.accountId)?.name : undefined;
  const d = desafioDaCaixinha(data, b.id);
  if (d) {
    const g = guardado(d, b);
    const feitos = d.quadrados.filter((q) => q.por).length;
    const tag = d.situacao === 'pausado' ? <Pill>Pausado</Pill> : g >= d.meta ? <Pill tone="green">Meta alcançada</Pill> : <Pill tone="blue">Desafio</Pill>;
    return (
      <button type="button" className="card box-card" onClick={onOpen}>
        <div className="box-head">
          <span className="dot" style={{ background: b.color }} />
          <strong>{d.nome}</strong>
          {!grid && tag}
        </div>
        <div className="box-amount">
          <span className="value">{formatMoney(g)}</span>
          <span className="muted">de {formatMoney(d.meta)}</span>
        </div>
        <Progress pct={progresso(d, b) * 100} />
        <span className="muted small">
          {feitos} de {d.quadrados.length} quadradinhos{bank && !grid ? ` · ${bank}` : ''}
        </span>
        {grid && tag}
      </button>
    );
  }
  const tag = st?.pending ? <Pill tone="orange">Guardar hoje</Pill> : b.target && bal >= b.target ? <Pill tone="green">Meta alcançada</Pill> : null;
  return (
    <button type="button" className="card box-card" onClick={onOpen}>
      <div className="box-head">
        <span className="dot" style={{ background: b.color }} />
        <strong>{b.name}</strong>
        {!grid && tag}
      </div>
      <div className="box-amount">
        <span className="value">{formatMoney(bal)}</span>
        {b.target && <span className="muted">de {formatMoney(b.target)}</span>}
      </div>
      {b.target && <Progress pct={progress(b, bal) * 100} />}
      <span className="muted small">
        {everyLabel(b)}
        {!grid && (
          <>
            {st && !st.pending ? ` · próxima: ${relativeDay(st.next).toLowerCase()}` : ''}
            {eta ? ` · no ritmo do plano, ${eta}` : ''}
            {bank ? ` · ${bank}` : ''}
          </>
        )}
      </span>
      {grid && tag}
    </button>
  );
}

function BoxDetail({ id, onClose, onEdit, onMove, onDesafio }: { id: string; onClose: () => void; onEdit: (b: SavingsBox) => void; onMove: (k: 'guardar' | 'tirar') => void; onDesafio: () => void }) {
  const { data, update } = useStore();
  const b = data.boxes.find((x) => x.id === id);
  if (!b) return null;
  const bal = balance(b);
  const eta = timeToGoal(b, bal);
  const moves = [...b.moves].sort((x, y) => y.date.localeCompare(x.date));
  async function del() {
    if (await ask(`Excluir a caixinha "${b!.name}"?`, { text: 'O histórico dela também sai. O dinheiro no banco não é afetado.' })) {
      update(remove('boxes', b!.id));
      onClose();
    }
  }
  return (
    <Sheet title={b.name} badge={b.realizedAt ? <Pill tone="green">Realizada</Pill> : undefined} onClose={onClose}>
      <div className="preview-box">
        <span className="muted small">Guardado</span>
        <strong className="box-big">{formatMoney(bal)}</strong>
        {b.target && (
          <>
            <Progress pct={progress(b, bal) * 100} />
            <span className="muted small">
              {Math.round(progress(b, bal) * 100)}% de {formatMoney(b.target)}
              {bal < b.target ? ` · faltam ${formatMoney(b.target - bal)}` : ''}
              {eta ? ` · ${eta}` : ''}
            </span>
          </>
        )}
      </div>
      <dl className="detail-rows">
        <div>
          <dt>Plano</dt>
          <dd>{everyLabel(b)}</dd>
        </div>
        {b.accountId && data.accounts.some((a) => a.id === b.accountId) && (
          <div>
            <dt>Fica em</dt>
            <dd>{data.accounts.find((a) => a.id === b.accountId)!.name}</dd>
          </div>
        )}
        {b.deadline && (
          <div>
            <dt>Prazo</dt>
            <dd>{formatDMY(b.deadline)}</dd>
          </div>
        )}
      </dl>
      {!b.realizedAt && (
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={() => onMove('guardar')}>
            <Icon name="plus" size={18} /> Guardar
          </button>
          <button type="button" className="btn" onClick={() => onMove('tirar')} disabled={bal <= 0}>
            Tirar
          </button>
        </div>
      )}
      {!b.realizedAt && !desafioDaCaixinha(data, b.id) && (
        <button type="button" className="btn soft block" onClick={onDesafio}>
          <Icon name="grid" size={18} /> <span className="accent">Transformar em desafio</span>
        </button>
      )}
      <div className="field">
        <span className="field-label">Histórico</span>
        {moves.length === 0 ? (
          <Empty>Nada guardado ainda.</Empty>
        ) : (
          <ul className="list">
            {moves.map((m) => (
              <li key={m.id} className="row">
                <div className="row-body">
                  <span className="row-title">{m.kind === 'retirada' && m.reason ? `${moveLabel(m)} · ${REASONS.find((r) => r.value === m.reason)?.label ?? 'Outro motivo'}` : moveLabel(m)}</span>
                  <span className="row-meta">{formatDMY(m.date)}</span>
                </div>
                <strong className={signedMove(m) < 0 ? 'red' : 'green'}>
                  {signedMove(m) < 0 ? '−' : '+'}
                  {formatMoney(Math.abs(m.amount))}
                </strong>
                <button type="button" className="icon-btn" aria-label="Excluir este registro" onClick={async () => (await ask('Excluir este registro?')) && update(apagarMovimento(b.id, m.id))}>
                  <Icon name="trash" size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="btn-row">
        <button type="button" className="btn soft" onClick={() => onEdit(b)}>
          <Icon name="edit" size={18} /> Editar
        </button>
        <button type="button" className="btn danger" onClick={del}>
          <Icon name="trash" size={18} /> Excluir
        </button>
      </div>
    </Sheet>
  );
}

function BoxForm({ box, onClose }: { box?: SavingsBox; onClose: () => void }) {
  const { data, update } = useStore();
  const [name, setName] = useState(box?.name ?? '');
  const [target, setTarget] = useState(Math.round((box?.target ?? 0) * 100));
  const [deadline, setDeadline] = useState(box?.deadline ?? '');
  const [hasPlan, setHasPlan] = useState(box ? box.plan !== null : true);
  const [planCents, setPlanCents] = useState(Math.round((box?.plan?.amount ?? 100) * 100));
  const [every, setEvery] = useState<'semana' | 'mes'>(box?.plan?.every ?? 'semana');
  const [start, setStart] = useState(box?.plan?.startDate ?? todayISO());
  const [color, setColor] = useState(box?.color ?? BOX_COLORS[data.boxes.length % BOX_COLORS.length]);
  const [accountId, setAccountId] = useState<string | null>(box ? box.accountId : (data.accounts.find((a) => a.kind === 'banco')?.id ?? null));
  const [error, setError] = useState('');
  function save() {
    if (!name.trim()) return setError('Dê um nome (ex.: Viagem).');
    if (hasPlan && planCents <= 0) return setError('Quanto guardar em cada vez?');
    const plan = hasPlan ? { amount: planCents / 100, every, startDate: start || todayISO() } : null;
    const t = target > 0 ? target / 100 : null;
    const b: SavingsBox = box ? { ...box, name: name.trim(), target: t, deadline: deadline || null, plan, color, accountId } : newBox({ name, target: t, color, plan, deadline: deadline || null, accountId });
    update(upsert('boxes', b));
    if (!box) notify('Caixinha criada', plan ? `${b.name} · ${everyLabel(b)}` : b.name);
    onClose();
  }
  return (
    <Sheet
      title={box ? 'Editar caixinha' : 'Nova caixinha'}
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
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Viagem, Reserva de emergência" autoFocus={!box} />
      </Field>
      <AccountPicker
        label="Em qual banco ela fica"
        value={accountId}
        onChange={setAccountId}
        none="Nenhum"
        showBalance={false}
        hint={accountId ? 'Guardar tira do saldo dessa conta; tirar devolve para ela.' : 'Sem banco: guardar e tirar não mexem em nenhum saldo.'}
      />
      <Field label="Meta (opcional)" hint="Deixe em R$ 0,00 para guardar sem meta.">
        <MoneyInput cents={target} onChange={setTarget} label="Meta da caixinha" />
      </Field>
      <div className="toggle-row">
        <div>
          <strong>Plano para guardar</strong>
          <span className="muted small">O app lembra no dia e mostra quanto falta.</span>
        </div>
        <Toggle checked={hasPlan} onChange={setHasPlan} label="Plano para guardar" />
      </div>
      {hasPlan && (
        <>
          <div className="form-row">
            <Field label="Quanto">
              <MoneyInput cents={planCents} onChange={setPlanCents} label="Quanto guardar em cada vez" />
            </Field>
            <Field label="A partir de">
              <input type="date" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
          </div>
          <Chips label="Frequência" value={every} onChange={setEvery} options={[{ value: 'semana', label: 'Toda semana' }, { value: 'mes', label: 'Todo mês' }]} />
        </>
      )}
      <Field label="Prazo (opcional)">
        <input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
      </Field>
      <div className="field">
        <span className="field-label">Cor</span>
        <div className="swatches" role="radiogroup" aria-label="Cor">
          {BOX_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={color === c} aria-label={`Cor ${c}`} className={`swatch${color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setColor(c)}>
              {color === c && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}

/** Guardar ou tirar dinheiro de uma caixinha (também usado no Início). */
export function MoveSheet({ id, kind, onClose }: { id: string; kind: 'guardar' | 'tirar'; onClose: () => void }) {
  const { data, update } = useStore();
  const b = data.boxes.find((x) => x.id === id);
  const today = todayISO();
  const st = b ? planStatus(b, today) : null;
  const [cents, setCents] = useState(Math.round((kind === 'guardar' && b?.plan ? b.plan.amount : 0) * 100));
  const [date, setDate] = useState(today);
  const [asPlan, setAsPlan] = useState(Boolean(st?.pending));
  const [reason, setReason] = useState<'realizei' | 'emergencia' | 'outro' | null>(null);
  const balanceHint = useBalanceHint();
  if (!b) return null;
  const bal = balance(b);
  // N19: caixinha com desafio: o movimento entra no desafio (marca ou desmarca quadradinhos).
  const des = desafioDaCaixinha(data, b.id);
  const guardar = kind === 'guardar';
  // M59: o motivo de tirar ficou opcional.
  const ok = cents > 0 && date && (guardar || cents / 100 <= bal + 0.001);
  const bankHint = b.accountId ? balanceHint(b.accountId, guardar ? -cents / 100 : cents / 100) : undefined;
  function confirm() {
    const v = cents / 100;
    if (guardar) {
      const marks = newMarks(b!, bal + v);
      update(des ? guardarNoDesafio(des.id, v, date) : deposit(b!.id, v, date, asPlan));
      const top = marks[marks.length - 1];
      if (top === 100) notify('Meta alcançada! 🎉', `${b!.name}: ${formatMoney(bal + v)} guardados.`);
      else if (top) notify(`${b!.name}: ${top}% da meta!`, `Faltam ${formatMoney(b!.target! - bal - v)}.`);
      else notify('Guardado', `${formatMoney(v)} em ${b!.name}.`);
    } else {
      update(des ? retirarDoDesafio(des.id, v, date, reason) : withdraw(b!.id, v, date, reason));
      notify(reason === 'realizei' ? 'Objetivo realizado! 🎉' : 'Registrado', reason === 'realizei' ? `${b!.name} fica no histórico, com a medalha.` : `Saldo de ${b!.name}: ${formatMoney(bal - v)}.`);
    }
    onClose();
  }
  return (
    <Sheet
      title={guardar ? `Guardar em ${b.name}` : `Tirar de ${b.name}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!ok} onClick={confirm}>
          <Icon name="check" /> {guardar ? 'Guardar' : 'Registrar retirada'}
        </button>
      }
    >
      <Field label="Valor" hint={guardar ? `O valor que você guardou de verdade (pode ser diferente do plano).${bankHint ? ` ${bankHint}` : ''}` : `Saldo da caixinha: ${formatMoney(bal)}.${bankHint ? ` ${bankHint}` : ''}`}>
        <MoneyInput cents={cents} onChange={setCents} label="Valor" large autoFocus />
      </Field>
      {!guardar && (
        <div className="toggle-row">
          {cents / 100 > bal + 0.001 ? <span className="form-error">É mais do que o saldo da caixinha.</span> : <span />}
          <button type="button" className="link" onClick={() => setCents(Math.round(bal * 100))}>
            Tirar tudo ({formatMoney(bal)})
          </button>
        </div>
      )}
      <Field label="Data">
        <input type="date" className="input" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
      </Field>
      {guardar && b.plan && (
        <div className="toggle-row">
          <div>
            <strong>Conta como o plano</strong>
            <span className="muted small">{st?.pending ? `Cumpre o ${b.plan.every === 'semana' ? 'plano desta semana' : 'plano deste mês'}.` : 'O plano deste período já foi cumprido: este valor entra como extra.'}</span>
          </div>
          <Toggle checked={asPlan && Boolean(st?.pending)} onChange={setAsPlan} label="Conta como o plano" />
        </div>
      )}
      {!guardar && (
        <div className="field">
          <span className="field-label">Por que vai tirar? (opcional)</span>
          <Chips label="Motivo" value={reason} onChange={setReason} options={REASONS} />
          {reason === 'realizei' && <span className="field-hint">A caixinha vira "realizada" e fica no histórico. Parabéns!</span>}
          {reason === 'emergencia' && <span className="field-hint">Tudo bem: para isso serve uma reserva. O plano continua.</span>}
        </div>
      )}
    </Sheet>
  );
}


