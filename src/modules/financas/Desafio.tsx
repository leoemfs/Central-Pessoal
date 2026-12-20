import { useMemo, useState, type CSSProperties } from 'react';
import { useStore } from '../../store';
import { upsert } from '../../actions';
import { navigate } from '../../router';
import { usePageTitle } from '../../pageTitle';
import { usePageMenu } from '../../PageMenu';
import { balance, BOX_COLORS, newBox } from '../../boxes';
import {
  abertos, apagarMovimento, credito, desafioDaCaixinha, guardado, guardarNoDesafio, MAX_QUADRADOS, movimentos, mudarSituacao,
  novoDesafio, periodos, progresso, proporMarcacao, renomear, sortear, viavel,
} from '../../desafios';
import type { Desafio, SavingsBox } from '../../types';
import { formatDMY, formatMoney, todayISO } from '../../utils';
import { Chips, Empty, Field, Icon, MoneyInput, notify, Pill, Progress, Sheet, Toggle } from '../../ui';
import { AccountPicker, useBalanceHint } from './shared';
import { MoveSheet } from './Caixinhas';

/** N19: rótulos da frequência. */
const FREQ = [
  { value: 'dia' as const, label: 'Todo dia' },
  { value: 'semana' as const, label: 'Toda semana' },
  { value: 'mes' as const, label: 'Todo mês' },
];
const SITUACAO: Record<Desafio['situacao'], string> = { ativo: 'Em andamento', pausado: 'Pausado', concluido: 'Concluído', cancelado: 'Cancelado', arquivado: 'Arquivado' };
const curto = (v: number) => (Number.isInteger(v) ? String(v) : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const soma = (xs: number[]) => Math.round(xs.reduce((a, b) => a + b, 0) * 100) / 100;

/** Endereço da tela de um desafio (Finanças / Nome). */
export const desafioRoute = (id: string) => `financas/desafio/${id}`;

/** Criar um desafio (caixinha nova ou existente) ou transformar uma caixinha em desafio (`boxId`). */
export function DesafioForm({ boxId, onClose }: { boxId?: string; onClose: () => void }) {
  const { data, update } = useStore();
  const livres = data.boxes.filter((b) => !b.realizedAt && !desafioDaCaixinha(data, b.id));
  const fixa = boxId ? data.boxes.find((b) => b.id === boxId) : undefined;
  const [nome, setNome] = useState(fixa?.name ?? '');
  const [meta, setMeta] = useState(Math.round((fixa?.target ?? 0) * 100));
  const [prazo, setPrazo] = useState(fixa?.deadline ?? '');
  const [freq, setFreq] = useState<Desafio['frequencia']>('semana');
  const [min, setMin] = useState(1000);
  const [max, setMax] = useState(10000);
  const [passo, setPasso] = useState<'5' | '10'>('10');
  const [onde, setOnde] = useState<string>(boxId ?? 'nova');
  const [accountId, setAccountId] = useState<string | null>(data.accounts.find((a) => a.kind === 'banco')?.id ?? null);
  const [contar, setContar] = useState(true);
  const [error, setError] = useState('');
  const box = onde === 'nova' ? undefined : data.boxes.find((b) => b.id === onde);
  const saldo = box ? balance(box) : 0;
  const today = todayISO();
  const n = prazo ? periodos(today, prazo, freq) : null;
  const vMeta = meta / 100;
  const vMin = Math.min(min, max) / 100;
  const vMax = Math.max(min, max) / 100;
  const ok = vMeta > 0 && vMin > 0;
  const estimativa = ok ? (n ? Math.min(n, Math.ceil(vMeta / vMin)) : Math.round(vMeta / ((vMin + vMax) / 2))) : 0;
  const inviavel = ok && !viavel(vMeta, vMax, n);

  function save() {
    if (!nome.trim()) return setError('Dê um nome (ex.: Viagem).');
    if (!ok) return setError('Preencha a meta e o valor mínimo.');
    if (prazo && prazo < today) return setError('O prazo já passou.');
    if (inviavel) return setError('Com esse prazo, o máximo por vez não fecha a meta: aumente o máximo ou o prazo.');
    if (vMeta / vMin > MAX_QUADRADOS) return setError('Quadradinhos demais: aumente o valor mínimo.');
    let alvo: SavingsBox;
    if (box) alvo = box.target ? box : { ...box, target: vMeta };
    else alvo = newBox({ name: nome, target: vMeta, color: BOX_COLORS[data.boxes.length % BOX_COLORS.length], plan: null, deadline: prazo || null, accountId });
    const d = novoDesafio({ boxId: alvo.id, nome, meta: vMeta, prazo: prazo || null, frequencia: freq, min: vMin, max: vMax, passo: passo === '5' ? 5 : 10, contarSaldoInicial: saldo > 0 && contar, saldoInicial: saldo, inicio: today });
    update((x) => ({ ...upsert('boxes', alvo)(x), desafios: [...x.desafios, d] }));
    notify('Desafio criado', `${d.quadrados.length} quadradinhos somando ${formatMoney(vMeta)}.`);
    onClose();
    navigate(desafioRoute(d.id));
  }

  return (
    <Sheet
      title={fixa ? 'Transformar em desafio' : 'Desafio de economia'}
      onClose={onClose}
      footer={
        <>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn primary block" onClick={save}>
            Criar desafio
          </button>
        </>
      }
    >
      <Field label="Nome">
        <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Viagem, Celular novo" autoFocus={!fixa} />
      </Field>
      <Field label="Meta" hint="Os quadradinhos somam exatamente esse valor.">
        <MoneyInput cents={meta} onChange={setMeta} label="Meta do desafio" large />
      </Field>
      <div className="form-row">
        <Field label="Mínimo">
          <MoneyInput cents={min} onChange={setMin} label="Menor quadradinho" />
        </Field>
        <Field label="Máximo">
          <MoneyInput cents={max} onChange={setMax} label="Maior quadradinho" />
        </Field>
      </div>
      <div className="field">
        <span className="field-label">Valores redondos de</span>
        <Chips label="Passo" value={passo} onChange={setPasso} options={[{ value: '5', label: 'R$ 5 em R$ 5' }, { value: '10', label: 'R$ 10 em R$ 10' }]} />
      </div>
      <div className="field">
        <span className="field-label">Guardar</span>
        <Chips label="Frequência" value={freq} onChange={setFreq} options={FREQ} />
      </div>
      <Field label="Prazo (opcional)" hint="Dá para pôr ou tirar depois.">
        <input type="date" className="input" value={prazo} min={today} onChange={(e) => setPrazo(e.target.value)} />
      </Field>
      {!fixa && (
        <div className="field">
          <span className="field-label">Caixinha</span>
          <Chips label="Caixinha" value={onde} onChange={setOnde} options={[{ value: 'nova', label: 'Nova caixinha' }, ...livres.map((b) => ({ value: b.id, label: b.name }))]} />
        </div>
      )}
      {onde === 'nova' && (
        <AccountPicker label="Em qual banco ela fica" value={accountId} onChange={setAccountId} none="Nenhum" showBalance={false} hint={accountId ? 'Guardar tira do saldo dessa conta; tirar devolve para ela.' : 'Sem banco: guardar e tirar não mexem em nenhum saldo.'} />
      )}
      {saldo > 0 && (
        <div className="toggle-row">
          <div>
            <strong>Contar o que já está nela</strong>
            <span className="muted small">{formatMoney(saldo)} já guardados entram no desafio e marcam quadradinhos.</span>
          </div>
          <Toggle checked={contar} onChange={setContar} label="Contar o que já está na caixinha" />
        </div>
      )}
      {ok && (
        <p className={`small ${inviavel ? 'red' : 'muted'}`}>
          {inviavel
            ? `Até o prazo são ${n} vezes: nem com ${formatMoney(vMax)} em cada uma dá ${formatMoney(vMeta)}.`
            : `Uns ${estimativa} quadradinhos de ${formatMoney(vMin)} a ${formatMoney(vMax)}${n ? `, ${n} ${freq === 'dia' ? 'dias' : freq === 'semana' ? 'semanas' : 'meses'} até o prazo` : ''}.`}
        </p>
      )}
    </Sheet>
  );
}

/** A grade de quadradinhos. `sel` (no Guardar) destaca os escolhidos; `onTap` deixa trocar. */
function Grade({ d, cred, sel, onTap }: { d: Desafio; cred: number; sel?: Set<string>; onTap?: (id: string) => void }) {
  const qs = onTap ? abertos(d) : d.quadrados;
  // O crédito aparece como o quadradinho aberto "meio cheio" (o menor que ele ainda não fecha).
  const meio = !onTap && cred > 0 ? [...abertos(d)].filter((q) => q.valor > cred).sort((a, b) => a.valor - b.valor)[0] : undefined;
  return (
    <div className="dz-grid" role={onTap ? 'group' : 'list'} aria-label="Quadradinhos">
      {qs.map((q) => {
        const on = q.por === 'deposito' || sel?.has(q.id);
        const cls = `dz-q${on ? ' on' : ''}${q.por === 'rendimento' ? ' rend' : ''}${meio?.id === q.id ? ' meio' : ''}`;
        const label = `${formatMoney(q.valor)}${q.por ? ', guardado' : sel?.has(q.id) ? ', escolhido' : ''}`;
        return onTap ? (
          <button key={q.id} type="button" className={cls} aria-pressed={on} aria-label={label} onClick={() => onTap(q.id)}>
            {curto(q.valor)}
          </button>
        ) : (
          <span key={q.id} role="listitem" className={cls} aria-label={label} style={meio?.id === q.id ? ({ '--fill': `${Math.round((cred / q.valor) * 100)}%` } as CSSProperties) : undefined}>
            {curto(q.valor)}
          </span>
        );
      })}
    </div>
  );
}

/** Tela do desafio: topo com guardado e meta, grade no centro, caixinha e conta embaixo. */
export function DesafioTela({ id }: { id: string }) {
  const { data, update } = useStore();
  const d = data.desafios.find((x) => x.id === id);
  const box = d ? data.boxes.find((b) => b.id === d.boxId) : undefined;
  usePageTitle(d?.nome ?? 'Desafio');
  const [sheet, setSheet] = useState<'guardar' | 'tirar' | 'editar' | 'historico' | null>(null);
  const ativo = d && (d.situacao === 'ativo' || d.situacao === 'pausado');
  const livre = d && box && !desafioDaCaixinha(data, box.id);
  usePageMenu(
    d
      ? [
          ativo && { id: 'editar', label: 'Editar', icon: 'edit', run: () => setSheet('editar') },
          ativo && abertos(d).length > 1 && { id: 'sortear', label: 'Sortear de novo', icon: 'repeat', run: () => confirm('Sortear de novo os valores dos quadradinhos abertos? Os já guardados ficam.') && update(sortear(d.id)) },
          ativo && box && guardado(d, box) > 0 && { id: 'retirar', label: 'Retirar', icon: 'wallet', run: () => setSheet('tirar') },
          d.situacao === 'ativo' && { id: 'pausar', label: 'Pausar', icon: 'pause', run: () => update(mudarSituacao(d.id, 'pausado')) },
          d.situacao === 'pausado' && { id: 'retomar', label: 'Retomar', icon: 'play', run: () => update(mudarSituacao(d.id, 'ativo')) },
          ativo && { id: 'concluir', label: 'Concluir', icon: 'checkCircle', run: () => confirm('Concluir o desafio? A caixinha continua com o dinheiro.') && update(mudarSituacao(d.id, 'concluido')) },
          d.situacao !== 'arquivado' && { id: 'arquivar', label: 'Arquivar', icon: 'archive', run: () => { update(mudarSituacao(d.id, 'arquivado')); notify('Desafio arquivado', 'A caixinha volta a ser uma caixinha comum. O histórico fica.'); } },
          { id: 'historico', label: 'Histórico', icon: 'clock', run: () => setSheet('historico') },
        ]
      : [],
  );
  if (!d) return <section className="card"><Empty>Esse desafio não existe mais.</Empty></section>;
  const g = guardado(d, box);
  const cred = credito(d, box);
  const pct = progresso(d, box);
  const feitos = d.quadrados.filter((q) => q.por).length;
  const bank = box?.accountId ? data.accounts.find((a) => a.id === box.accountId)?.name : undefined;

  return (
    <>
      <section className="card" aria-label="Resumo do desafio">
        <div className="box-head">
          <span className="muted small">Guardado</span>
          <span style={{ flex: 1 }} />
          {d.situacao !== 'ativo' && <Pill tone={d.situacao === 'concluido' ? 'green' : 'gray'}>{SITUACAO[d.situacao]}</Pill>}
          {d.situacao === 'ativo' && g >= d.meta && <Pill tone="green">Meta alcançada</Pill>}
        </div>
        <div className="box-amount">
          <strong className="box-big green">{formatMoney(g)}</strong>
          <span className="muted">de {formatMoney(d.meta)}</span>
        </div>
        <Progress pct={pct * 100} />
        <span className="muted small">
          {Math.round(pct * 100)}%{g < d.meta ? ` · faltam ${formatMoney(d.meta - g)}` : ''}
          {d.prazo ? ` · até ${formatDMY(d.prazo)}` : ''}
        </span>
      </section>

      {d.situacao === 'arquivado' && (
        <section className="card">
          <p className="muted small">Arquivado: a caixinha voltou a ser comum e o desafio fica só para consulta.</p>
          {livre && (
            <button type="button" className="btn soft block" style={{ marginTop: 10 }} onClick={() => update(mudarSituacao(d.id, 'ativo'))}>
              Desarquivar
            </button>
          )}
        </section>
      )}

      <section className="card" aria-label="Grade do desafio">
        <div className="card-head">
          <h2>Quadradinhos</h2>
          <Pill tone="green">
            {feitos}/{d.quadrados.length}
          </Pill>
        </div>
        <Grade d={d} cred={cred} />
        {cred > 0 && <p className="muted small" style={{ marginTop: 10 }}>Crédito de {formatMoney(cred)}: entra no próximo quadradinho que você guardar.</p>}
        {ativo && box && (
          <button type="button" className="btn primary block" style={{ marginTop: 14 }} onClick={() => setSheet('guardar')}>
            <Icon name="plus" size={18} /> Guardar
          </button>
        )}
      </section>

      <section className="card">
        <dl className="detail-rows">
          <div>
            <dt>Caixinha</dt>
            <dd>{box?.name ?? 'Apagada'}</dd>
          </div>
          {bank && (
            <div>
              <dt>Fica em</dt>
              <dd>{bank}</dd>
            </div>
          )}
          <div>
            <dt>Ritmo</dt>
            <dd>{FREQ.find((f) => f.value === d.frequencia)?.label} · {formatMoney(d.min)} a {formatMoney(d.max)}</dd>
          </div>
          <div>
            <dt>Começou</dt>
            <dd>{formatDMY(d.inicio)}</dd>
          </div>
        </dl>
      </section>

      {sheet === 'guardar' && box && <GuardarSheet d={d} box={box} onClose={() => setSheet(null)} />}
      {sheet === 'tirar' && box && <MoveSheet id={box.id} kind="tirar" onClose={() => setSheet(null)} />}
      {sheet === 'editar' && <EditarSheet d={d} onClose={() => setSheet(null)} />}
      {sheet === 'historico' && box && <HistoricoSheet d={d} box={box} onClose={() => setSheet(null)} />}
    </>
  );
}

/** Guardar: o app propõe os quadradinhos que o valor fecha; tocar troca. A sobra vira crédito. */
function GuardarSheet({ d, box, onClose }: { d: Desafio; box: SavingsBox; onClose: () => void }) {
  const { update } = useStore();
  const today = todayISO();
  const cred = credito(d, box);
  const menor = Math.min(...abertos(d).map((q) => q.valor));
  const [cents, setCents] = useState(Math.round(Math.max(0, (Number.isFinite(menor) ? menor : 0) - cred) * 100));
  const [date, setDate] = useState(today);
  const [manual, setManual] = useState<string[] | null>(null);
  const balanceHint = useBalanceHint();
  const v = cents / 100;
  const disponivel = soma([cred, v]);
  const proposta = useMemo(() => proporMarcacao(d, disponivel), [d, disponivel]);
  const ids = manual ?? proposta;
  const sel = new Set(ids);
  const escolhido = soma(d.quadrados.filter((q) => sel.has(q.id)).map((q) => q.valor));
  const passou = escolhido > disponivel + 0.001;
  const sobra = soma([disponivel, -escolhido]);
  const bankHint = box.accountId ? balanceHint(box.accountId, -v) : undefined;
  function toggle(id: string) {
    setManual((cur) => {
      const base = cur ?? proposta;
      return base.includes(id) ? base.filter((x) => x !== id) : [...base, id];
    });
  }
  function confirmar() {
    const antes = guardado(d, box);
    update(guardarNoDesafio(d.id, v, date, ids));
    if (antes < d.meta && antes + v >= d.meta) notify('Meta alcançada! 🎉', `${d.nome}: ${formatMoney(antes + v)} guardados.`);
    else notify('Guardado', ids.length ? `${ids.length === 1 ? '1 quadradinho marcado' : `${ids.length} quadradinhos marcados`} em ${d.nome}.` : `${formatMoney(v)} viraram crédito em ${d.nome}.`);
    onClose();
  }
  return (
    <Sheet
      title={`Guardar em ${d.nome}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={cents <= 0 || !date || passou} onClick={confirmar}>
          <Icon name="check" /> Guardar
        </button>
      }
    >
      <Field label="Valor" hint={`O valor que você guardou de verdade.${cred > 0 ? ` Com o crédito de ${formatMoney(cred)}, dá ${formatMoney(disponivel)}.` : ''}${bankHint ? ` ${bankHint}` : ''}`}>
        <MoneyInput cents={cents} onChange={(c) => { setCents(c); setManual(null); }} label="Valor" large autoFocus />
      </Field>
      <Field label="Data">
        <input type="date" className="input" value={date} max={today} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <div className="field">
        <span className="field-label">Quadradinhos que este valor fecha</span>
        {abertos(d).length === 0 ? <Empty>Todos os quadradinhos já estão marcados.</Empty> : <Grade d={d} cred={0} sel={sel} onTap={toggle} />}
        <span className={`field-hint${passou ? ' red' : ''}`}>
          {passou
            ? `Os escolhidos somam ${formatMoney(escolhido)}: passa do valor.`
            : `${formatMoney(escolhido)} em quadradinhos${sobra > 0 ? ` · ${formatMoney(sobra)} ficam de crédito` : ''}. Toque para trocar.`}
        </span>
      </div>
    </Sheet>
  );
}

function EditarSheet({ d, onClose }: { d: Desafio; onClose: () => void }) {
  const { update } = useStore();
  const [nome, setNome] = useState(d.nome);
  const [prazo, setPrazo] = useState(d.prazo ?? '');
  return (
    <Sheet
      title="Editar desafio"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={() => { update(renomear(d.id, { nome, prazo: prazo || null })); onClose(); }}>
          Salvar
        </button>
      }
    >
      <Field label="Nome">
        <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} />
      </Field>
      <Field label="Prazo (opcional)" hint="Apague a data para ficar sem prazo.">
        <input type="date" className="input" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
      </Field>
    </Sheet>
  );
}

function HistoricoSheet({ d, box, onClose }: { d: Desafio; box: SavingsBox; onClose: () => void }) {
  const { update } = useStore();
  const moves = [...movimentos(d, box)].sort((x, y) => y.date.localeCompare(x.date));
  const n = (moveId: string) => d.quadrados.filter((q) => q.moveId === moveId).length;
  return (
    <Sheet title="Histórico do desafio" onClose={onClose}>
      {d.contarSaldoInicial && d.saldoInicial > 0 && <p className="muted small">Começou com {formatMoney(d.saldoInicial)} que já estavam na caixinha.</p>}
      {moves.length === 0 ? (
        <Empty>Nada guardado ainda.</Empty>
      ) : (
        <ul className="list">
          {moves.map((m) => (
            <li key={m.id} className="row">
              <div className="row-body">
                <span className="row-title">{m.kind === 'retirada' ? 'Tirou' : 'Guardou'}</span>
                <span className="row-meta">
                  {formatDMY(m.date)}
                  {m.kind !== 'retirada' && n(m.id) ? ` · ${n(m.id) === 1 ? '1 quadradinho' : `${n(m.id)} quadradinhos`}` : ''}
                </span>
              </div>
              <strong className={m.kind === 'retirada' ? 'red' : 'green'}>
                {m.kind === 'retirada' ? '−' : '+'}
                {formatMoney(m.amount)}
              </strong>
              <button type="button" className="icon-btn" aria-label="Apagar este registro" onClick={() => confirm('Apagar este registro? Os quadradinhos dele voltam a ficar abertos.') && update(apagarMovimento(box.id, m.id))}>
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}
