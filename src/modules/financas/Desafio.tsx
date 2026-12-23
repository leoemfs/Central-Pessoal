import { useMemo, useState, type CSSProperties } from 'react';
import { useStore } from '../../store';
import { upsert } from '../../actions';
import { navigate } from '../../router';
import { usePageTitle } from '../../pageTitle';
import { usePageMenu } from '../../PageMenu';
import { balance, BOX_COLORS, moveLabel, newBox, signedMove } from '../../boxes';
import {
  abertos, apagarMovimento, atualizarSaldo, credito, diferencaSaldo, rendido, tiposDiferenca, type TipoDiferenca, desafioDaCaixinha, guardado, guardarNoDesafio, MAX_QUADRADOS, movimentos, mudarSituacao,
  novoDesafio, periodos, progresso, proporMarcacao, renomear, sortear, viavel,
  adiar, guardouNoPeriodo, lembrete, periodoDe, periodosRestantes, pular, trocarValor, valorSugerido,
  definirRendimento, pagaIR, previsao, temTaxa,
} from '../../desafios';
import { diffDays } from '../../habits';
import type { Desafio, SavingsBox } from '../../types';
import { addDays, formatDMY, formatMoney, todayISO } from '../../utils';
import { ask, Chips, Empty, Field, Icon, MoneyInput, notify, Pill, Progress, Sheet, Toggle } from '../../ui';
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
        const label = `${formatMoney(q.valor)}${q.por === 'rendimento' ? ', coberto pelo rendimento' : q.por ? ', guardado' : sel?.has(q.id) ? ', escolhido' : ''}`;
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
  const [sheet, setSheet] = useState<'guardar' | 'tirar' | 'editar' | 'historico' | 'saldo' | null>(null);
  const [valorGuardar, setValorGuardar] = useState<number | null>(null);
  const ativo = d && (d.situacao === 'ativo' || d.situacao === 'pausado');
  const livre = d && box && !desafioDaCaixinha(data, box.id);
  usePageMenu(
    d
      ? [
          ativo && { id: 'editar', label: 'Editar', icon: 'edit', run: () => setSheet('editar') },
          ativo && box && { id: 'saldo', label: 'Atualizar saldo', icon: 'wallet', run: () => setSheet('saldo') },
          ativo && abertos(d).length > 1 && { id: 'sortear', label: 'Sortear de novo', icon: 'repeat', run: async () => (await ask('Sortear de novo?', { text: 'Os valores dos quadradinhos abertos mudam. Os já guardados ficam.', yes: 'Sortear', safe: true })) && update(sortear(d.id)) },
          ativo && box && guardado(d, box) > 0 && { id: 'retirar', label: 'Retirar', icon: 'wallet', run: () => setSheet('tirar') },
          d.situacao === 'ativo' && { id: 'pausar', label: 'Pausar', icon: 'pause', run: () => update(mudarSituacao(d.id, 'pausado')) },
          d.situacao === 'pausado' && { id: 'retomar', label: 'Retomar', icon: 'play', run: () => update(mudarSituacao(d.id, 'ativo')) },
          ativo && { id: 'concluir', label: 'Concluir', icon: 'checkCircle', run: async () => (await ask('Concluir o desafio?', { text: 'A caixinha continua com o dinheiro.', yes: 'Concluir', safe: true })) && update(mudarSituacao(d.id, 'concluido')) },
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
  const rend = rendido(d, box);
  const cobertos = d.quadrados.filter((q) => q.por === 'rendimento').length;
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
          {rend > 0 ? ` · ${formatMoney(rend)} de rendimento` : ''}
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

      {box && <ProximoCard d={d} box={box} onGuardar={(v) => { setValorGuardar(v); setSheet('guardar'); }} />}

      <section className="card" aria-label="Grade do desafio">
        <div className="card-head">
          <h2>Quadradinhos</h2>
          <Pill tone="green">
            {feitos}/{d.quadrados.length}
          </Pill>
        </div>
        <Grade d={d} cred={cred} />
        {cobertos > 0 && (
          <p className="muted small" style={{ marginTop: 10 }}>
            <span className="dz-legend rend" aria-hidden="true" /> {cobertos === 1 ? '1 quadradinho coberto' : `${cobertos} quadradinhos cobertos`} pelo rendimento.
          </p>
        )}
        {cred > 0 && abertos(d).length > 0 && <p className="muted small" style={{ marginTop: 10 }}>Crédito de {formatMoney(cred)}: entra no próximo quadradinho que você guardar.</p>}
        {ativo && box && (
          <button type="button" className="btn primary block" style={{ marginTop: 14 }} onClick={() => { setValorGuardar(null); setSheet('guardar'); }}>
            <Icon name="plus" size={18} /> Guardar
          </button>
        )}
      </section>

      {ativo && g < d.meta && <SimulacaoCard d={d} box={box} onTaxa={() => setSheet('editar')} />}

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

      {sheet === 'guardar' && box && <GuardarSheet d={d} box={box} valor={valorGuardar} onClose={() => setSheet(null)} />}
      {sheet === 'tirar' && box && <MoveSheet id={box.id} kind="tirar" onClose={() => setSheet(null)} />}
      {sheet === 'editar' && <EditarSheet d={d} onClose={() => setSheet(null)} />}
      {sheet === 'historico' && box && <HistoricoSheet d={d} box={box} onClose={() => setSheet(null)} />}
      {sheet === 'saldo' && box && <SaldoSheet d={d} box={box} onClose={() => setSheet(null)} />}
    </>
  );
}

const POR_VEZ: Record<Desafio['frequencia'], string> = { dia: 'por dia', semana: 'por semana', mes: 'por mês' };
const pctTxt = (n: number) => `${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}%`;

/** Como a taxa foi informada, em uma linha. */
function taxaTxt(r: Desafio['rendimento']): string {
  if (r.tipo === 'poupanca') return `poupança, ${pctTxt(r.taxaMes ?? 0)} ao mês`;
  if (r.tipo === 'cdi') return `${pctTxt(r.pct ?? 100)} do CDI (CDI de ${pctTxt(r.taxaAno ?? 0)} ao ano)`;
  return `${pctTxt(r.taxaAno ?? 0)} ao ano`;
}

/**
 * N19D: previsão de conclusão e simulação do rendimento (bruta e líquida), com a taxa que a pessoa informou.
 * Sempre "estimativa, não garantida", separada do rendimento real (Atualizar saldo).
 */
function SimulacaoCard({ d, box, onTaxa }: { d: Desafio; box: SavingsBox | undefined; onTaxa: () => void }) {
  const today = todayISO();
  const p = useMemo(() => previsao(d, box, today), [d, box, today]);
  const taxa = temTaxa(d);
  const real = rendido(d, box);
  const prazoDif = p.data && d.prazo ? diffDays(p.data, d.prazo) : null;
  return (
    <section className="card" aria-label="Previsão e simulação">
      <div className="card-head">
        <h2>Previsão</h2>
        {prazoDif !== null && <Pill tone={prazoDif >= 0 ? 'green' : 'gray'}>{prazoDif >= 0 ? 'dentro do prazo' : 'depois do prazo'}</Pill>}
      </div>
      {p.data && p.ritmo ? (
        <p>
          Chega à meta em <strong>{formatDMY(p.data)}</strong>
          <span className="muted small">
            {' '}
            · {p.ritmo.real ? 'no seu ritmo de' : 'guardando'} {formatMoney(p.ritmo.valor)} {POR_VEZ[d.frequencia]}
            {taxa ? ', com o rendimento' : ''}
            {prazoDif !== null && prazoDif !== 0 ? ` · ${Math.abs(prazoDif)} ${Math.abs(prazoDif) === 1 ? 'dia' : 'dias'} ${prazoDif > 0 ? 'antes' : 'depois'} do prazo` : ''}
          </span>
        </p>
      ) : p.data ? (
        <p>
          Só com o rendimento, chega à meta em <strong>{formatDMY(p.data)}</strong>
        </p>
      ) : (
        <p className="muted small">Ainda não dá para prever: guarde algumas vezes para o app ver o seu ritmo.</p>
      )}
      {taxa ? (
        <>
          <dl className="detail-rows" style={{ marginTop: 10 }}>
            {p.ateHoje && (
              <div>
                <dt>Até hoje</dt>
                <dd>
                  bruta {formatMoney(p.ateHoje.bruto)} · líquida {formatMoney(p.ateHoje.liquido)}
                </dd>
              </div>
            )}
            {p.naMeta && (
              <div>
                <dt>{p.data ? `Na meta (${formatDMY(p.data).slice(0, 5)})` : `No prazo (${formatDMY(d.prazo!).slice(0, 5)})`}</dt>
                <dd>
                  bruta {formatMoney(p.naMeta.bruto)} · líquida {formatMoney(p.naMeta.liquido)}
                </dd>
              </div>
            )}
            {real > 0 && (
              <div>
                <dt>Rendimento real</dt>
                <dd>{formatMoney(real)}</dd>
              </div>
            )}
          </dl>
          <p className="muted small" style={{ marginTop: 8 }}>
            <strong>Estimativa, não garantida.</strong> Taxa: {taxaTxt(d.rendimento)}
            {d.rendimento.taxaInformadaEm ? `, informada em ${formatDMY(d.rendimento.taxaInformadaEm)}` : ''}. Cada depósito rende desde a própria data;{' '}
            {pagaIR(d) ? 'líquida = depois do IR (22,5% a 15%, pelo tempo de cada depósito).' : 'sem IR.'} IOF de resgate antes de 30 dias fica fora.
          </p>
        </>
      ) : (
        <button type="button" className="btn soft block" style={{ marginTop: 10 }} onClick={onTaxa}>
          Informar o rendimento
        </button>
      )}
    </section>
  );
}

const QUANDO: Record<Desafio['frequencia'], string> = { dia: 'hoje', semana: 'esta semana', mes: 'este mês' };

/**
 * N19B: o lembrete na tela do desafio. No período sem depósito: "Dia de guardar" com Guardei · Outro valor · Adiar · Pular.
 * Já guardou (ou pulou): a próxima vez e o valor sugerido. Sem dívida: o que não foi guardado não acumula.
 */
function ProximoCard({ d, box, onGuardar }: { d: Desafio; box: SavingsBox; onGuardar: (v: number | null) => void }) {
  const { update } = useStore();
  const today = todayISO();
  const valor = valorSugerido(d, box, today);
  const per = periodoDe(d, today);
  if (valor === null || !per || (d.situacao !== 'ativo' && d.situacao !== 'pausado')) return null;
  const l = lembrete(d, box, today);
  const n = periodosRestantes(d, today);
  const como = d.valorSugerido ? 'valor escolhido por você' : n === null ? 'um quadradinho médio, sem cobrança' : `o que falta ÷ ${n} ${n === 1 ? 'vez' : 'vezes'} até o prazo`;
  function guardei() {
    if (valor === null) return;
    const antes = guardado(d, box);
    update(guardarNoDesafio(d.id, valor, today));
    notify(antes < d.meta && antes + valor >= d.meta ? 'Meta alcançada! 🎉' : 'Guardado', `${formatMoney(valor)} em ${d.nome}.`);
  }
  if (d.situacao === 'pausado') {
    return (
      <section className="card" aria-label="Próximo depósito">
        <p className="muted small">Pausado: sem lembretes até você retomar (no ⋮).</p>
      </section>
    );
  }
  if (!l) {
    const feito = d.pulados.includes(per.key) || guardouNoPeriodo(d, box, per);
    const quando = feito ? addDays(per.end, 1) : (d.adiadoAte ?? today);
    return (
      <section className="card" aria-label="Próximo depósito">
        <div className="box-head">
          <span className="muted small">Próximo depósito</span>
          <span style={{ flex: 1 }} />
          {feito && <Pill tone="green">{d.pulados.includes(per.key) ? 'Pulado' : `Em dia ${QUANDO[d.frequencia]}`}</Pill>}
        </div>
        <strong className="box-big" style={{ display: 'block' }}>{formatMoney(valor)}</strong>
        <span className="muted small">{quando <= today ? 'hoje' : formatDMY(quando).slice(0, 5)} · {como}</span>
      </section>
    );
  }
  return (
    <section className="card" aria-label="Dia de guardar">
      <div className="box-head">
        <span className="muted small">Dia de guardar</span>
        <span style={{ flex: 1 }} />
        <Pill tone="green">{d.frequencia === 'dia' ? 'hoje' : `até ${formatDMY(per.end).slice(0, 5)}`}</Pill>
      </div>
      <strong className="box-big green" style={{ display: 'block' }}>{formatMoney(valor)}</strong>
      <span className="muted small">{como}</span>
      <button type="button" className="btn primary block" style={{ marginTop: 12 }} onClick={guardei}>
        <Icon name="check" size={18} /> Guardei
      </button>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginTop: 8 }}>
        <button type="button" className="btn soft" onClick={() => onGuardar(valor)}>Outro valor</button>
        <button type="button" className="btn soft" onClick={() => { update(adiar(d.id, addDays(today, 1))); notify('Adiado', 'Lembro de novo amanhã.'); }}>Adiar</button>
        <button type="button" className="btn soft" onClick={() => { update(pular(d.id, per.key)); notify('Pulado', 'Sem dívida: não acumula para a próxima.'); }}>Pular</button>
      </div>
    </section>
  );
}

/** Guardar: o app propõe os quadradinhos que o valor fecha; tocar troca. A sobra vira crédito. */
function GuardarSheet({ d, box, valor, onClose }: { d: Desafio; box: SavingsBox; valor?: number | null; onClose: () => void }) {
  const { update } = useStore();
  const today = todayISO();
  const cred = credito(d, box);
  const menor = Math.min(...abertos(d).map((q) => q.valor));
  const [cents, setCents] = useState(Math.round((valor ?? Math.max(0, (Number.isFinite(menor) ? menor : 0) - cred)) * 100));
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

const RENDE: { value: Desafio['rendimento']['tipo']; label: string }[] = [
  { value: 'nenhum', label: 'Não rende' },
  { value: 'cdi', label: 'CDI' },
  { value: 'poupanca', label: 'Poupança' },
  { value: 'fixa', label: 'Taxa fixa' },
];

function EditarSheet({ d, onClose }: { d: Desafio; onClose: () => void }) {
  const { update } = useStore();
  const [nome, setNome] = useState(d.nome);
  const [prazo, setPrazo] = useState(d.prazo ?? '');
  const [sug, setSug] = useState(Math.round((d.valorSugerido ?? 0) * 100));
  const r0 = d.rendimento;
  const [tipo, setTipo] = useState<Desafio['rendimento']['tipo']>(r0.tipo === 'outro' ? 'fixa' : r0.tipo);
  const txt = (n: number | undefined) => (n === undefined ? '' : String(n).replace('.', ','));
  const [taxaAno, setTaxaAno] = useState(txt(r0.taxaAno));
  const [taxaMes, setTaxaMes] = useState(txt(r0.taxaMes));
  const [pct, setPct] = useState(txt(r0.pct ?? 100));
  const [isento, setIsento] = useState(r0.isentoIR);
  const num = (v: string) => {
    const n = Number(v.replace(',', '.'));
    return v.trim() && Number.isFinite(n) && n > 0 ? n : undefined;
  };
  function rendimento(): Desafio['rendimento'] {
    if (tipo === 'nenhum') return { tipo, isentoIR: false };
    if (tipo === 'poupanca') return { tipo, taxaMes: num(taxaMes), isentoIR: true };
    if (tipo === 'cdi') return { tipo, taxaAno: num(taxaAno), pct: num(pct) ?? 100, isentoIR: isento };
    return { tipo, taxaAno: num(taxaAno), isentoIR: isento };
  }
  return (
    <Sheet
      title="Editar desafio"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={() => { update((x) => definirRendimento(d.id, rendimento(), todayISO())(trocarValor(d.id, sug > 0 ? sug / 100 : null)(renomear(d.id, { nome, prazo: prazo || null })(x)))); onClose(); }}>
          Salvar
        </button>
      }
    >
      <Field label="Nome">
        <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} />
      </Field>
      <Field label="Prazo (opcional)" hint={prazo ? 'Com prazo, o valor sugerido é o que falta ÷ as vezes até lá.' : 'Sem prazo, o valor sugerido é um quadradinho médio, sem cobrança.'}>
        <input type="date" className="input" value={prazo} min={todayISO()} onChange={(e) => setPrazo(e.target.value)} />
      </Field>
      {prazo && (
        <button type="button" className="btn soft block" onClick={() => setPrazo('')}>
          Tirar o prazo
        </button>
      )}
      <Field label="Valor sugerido (opcional)" hint="Vazio: o app calcula sozinho.">
        <MoneyInput cents={sug} onChange={setSug} label="Valor sugerido" />
      </Field>
      <div className="field">
        <span className="field-label">Rendimento</span>
        <Chips label="Como a caixinha rende" value={tipo} onChange={setTipo} options={RENDE} />
      </div>
      {tipo === 'cdi' && (
        <div className="form-row">
          <Field label="% do CDI">
            <input className="input" inputMode="decimal" value={pct} onChange={(e) => setPct(e.target.value)} placeholder="100" aria-label="Porcentagem do CDI" />
          </Field>
          <Field label="CDI ao ano (%)">
            <input className="input" inputMode="decimal" value={taxaAno} onChange={(e) => setTaxaAno(e.target.value)} placeholder="Ex.: 14,9" aria-label="CDI ao ano" />
          </Field>
        </div>
      )}
      {tipo === 'fixa' && (
        <Field label="Taxa ao ano (%)">
          <input className="input" inputMode="decimal" value={taxaAno} onChange={(e) => setTaxaAno(e.target.value)} placeholder="Ex.: 12" aria-label="Taxa ao ano" />
        </Field>
      )}
      {tipo === 'poupanca' && (
        <Field label="Taxa ao mês (%)" hint="Poupança não paga IR.">
          <input className="input" inputMode="decimal" value={taxaMes} onChange={(e) => setTaxaMes(e.target.value)} placeholder="Ex.: 0,6" aria-label="Taxa da poupança ao mês" />
        </Field>
      )}
      {(tipo === 'cdi' || tipo === 'fixa') && <Toggle checked={isento} onChange={setIsento} label="Isento de IR (LCI, LCA)" />}
      {tipo !== 'nenhum' && <p className="muted small">Veja a taxa no app do banco. O app não busca na internet: a simulação usa o que você informar, com a data de hoje.</p>}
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
                <span className="row-title">{moveLabel(m)}</span>
                <span className="row-meta">
                  {formatDMY(m.date)}
                  {m.kind !== 'retirada' && n(m.id) ? ` · ${n(m.id) === 1 ? '1 quadradinho' : `${n(m.id)} quadradinhos`}` : ''}
                </span>
              </div>
              <strong className={signedMove(m) < 0 ? 'red' : 'green'}>
                {signedMove(m) < 0 ? '−' : '+'}
                {formatMoney(Math.abs(m.amount))}
              </strong>
              <button type="button" className="icon-btn" aria-label="Apagar este registro" onClick={async () => (await ask('Apagar este registro?', { text: 'Os quadradinhos dele voltam a ficar abertos.', yes: 'Apagar' })) && update(apagarMovimento(box.id, m.id))}>
                <Icon name="trash" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

const TIPOS: Record<TipoDiferenca, { label: string; mais: string; menos: string }> = {
  rendimento: { label: 'Rendimento', mais: 'O banco rendeu. Conta para a meta, sem sair da conta.', menos: '' },
  fora: { label: 'Dinheiro de fora', mais: 'Você guardou com dinheiro que não passou pela conta. Marca quadradinhos.', menos: 'Saiu dinheiro sem passar pela conta. Desmarca quadradinhos se precisar.' },
  ajuste: { label: 'Outro ajuste', mais: 'Só acerta o saldo da caixinha. Não conta para a meta.', menos: 'Só acerta o saldo da caixinha. Não conta para a meta.' },
};

/** N19C: Atualizar saldo. A pessoa digita o saldo do banco; o app mostra a diferença e pergunta o que ela é (nunca escolhe sozinho). */
function SaldoSheet({ d, box, onClose }: { d: Desafio; box: SavingsBox; onClose: () => void }) {
  const { update } = useStore();
  const atual = balance(box);
  const [cents, setCents] = useState(Math.round(atual * 100));
  const [tipo, setTipo] = useState<TipoDiferenca | null>(null);
  const banco = cents / 100;
  const dif = diferencaSaldo(box, banco);
  const tipos = tiposDiferenca(dif);
  const escolhido = tipo && tipos.includes(tipo) ? tipo : null;
  const ultimo = d.saldosInformados.at(-1);
  function salvar() {
    const today = todayISO();
    update(atualizarSaldo(d.id, banco, escolhido, today));
    notify('Saldo atualizado', dif ? `${dif > 0 ? '+' : '−'}${formatMoney(Math.abs(dif))} como ${TIPOS[escolhido!].label.toLowerCase()}.` : 'Tudo certo: o saldo bate com o banco.');
    onClose();
  }
  return (
    <Sheet
      title="Atualizar saldo"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!!dif && !escolhido} onClick={salvar}>
          {dif ? 'Salvar' : 'Está certo'}
        </button>
      }
    >
      <Field label="Saldo no banco hoje" hint={ultimo ? `Último informado: ${formatMoney(ultimo.valor)} em ${formatDMY(ultimo.data)}.` : 'Veja no app do banco quanto tem nessa caixinha.'}>
        <MoneyInput cents={cents} onChange={setCents} label="Saldo no banco" />
      </Field>
      <dl className="detail-rows">
        <div>
          <dt>Na caixinha</dt>
          <dd>{formatMoney(atual)}</dd>
        </div>
        <div>
          <dt>Diferença</dt>
          <dd className={dif > 0 ? 'green' : dif < 0 ? 'red' : undefined}>{dif ? `${dif > 0 ? '+' : '−'}${formatMoney(Math.abs(dif))}` : 'Nenhuma'}</dd>
        </div>
      </dl>
      {dif !== 0 && (
        <Field label="O que é essa diferença?" hint={escolhido ? (dif > 0 ? TIPOS[escolhido].mais : TIPOS[escolhido].menos) : 'Escolha uma opção.'}>
          <Chips label="Tipo da diferença" value={escolhido} onChange={setTipo} options={tipos.map((t) => ({ value: t, label: TIPOS[t].label }))} />
        </Field>
      )}
    </Sheet>
  );
}
