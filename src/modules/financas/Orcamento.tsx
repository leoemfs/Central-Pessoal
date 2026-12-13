import { useState, type CSSProperties, type ReactNode } from 'react';
import type { ViewProps } from '../../App';
import { useStore } from '../../store';
import { useSubAction } from '../../router';
import { budgetRows, budgetSummary, categoryAverage, lastMonths, monthReport, monthTotal, setBudget, suggestBudgets, type BudgetRow } from '../../budget';
import { addMonths, formatMoney, formatMonth, monthKey, todayISO } from '../../utils';
import { CategoryBadge, Empty, Field, Icon, MonthNav, notify, PageHeader, Pill, Progress, Segmented, Sheet } from '../../ui';
import { useCategoryOf } from './shared';
import { monthBalance } from '../../accounts';
import { yearReport } from '../../yearReport';

const money0 = (v: number) => `R$ ${Math.round(v).toLocaleString('pt-BR')}`;
const pct = (v: number) => `${Math.round(v * 100)}%`;
const shortMonth = (m: string) => formatMonth(m).split(' ')[0].slice(0, 3).toLowerCase();

function rowText(r: BudgetRow): string {
  if (r.pct > 1.001) return `Passou ${formatMoney(-r.left)} do orçamento`;
  if (r.onlyFixed) return r.left > 0.5 ? `Contas fixas · sobram ${formatMoney(r.left)}` : 'Contas fixas · tudo dentro do previsto';
  if (r.perDay !== null) return `Restam ${formatMoney(r.left)} · uns ${money0(r.perDay)} por dia`;
  return `Restam ${formatMoney(r.left)}`;
}

/** Início: só as categorias que passaram de 80% (ou do limite, nas contas fixas). */
export function BudgetAlerts() {
  const { data } = useStore();
  const categoryOf = useCategoryOf();
  const today = todayISO();
  const rows = budgetRows(data, monthKey(today), today).filter((r) => r.alert);
  if (!rows.length) return null;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Orçamento de {formatMonth(monthKey(today)).split(' ')[0].toLowerCase()}</h2>
        <a className="link" href="#/controle">
          Ver
        </a>
      </div>
      <ul className="list">
        {rows.map((r) => {
          const c = categoryOf(r.categoryId);
          return (
            <li key={r.categoryId} className="row">
              <CategoryBadge icon={c.icon} color={c.color} size={36} />
              <div className="row-body">
                <span className="row-title">{c.name}</span>
                <span className={`row-meta ${r.tone}`}>{r.pct > 1.001 ? rowText(r) : `${pct(r.pct)} usado · restam ${formatMoney(r.left)} para ${r.daysLeft} ${r.daysLeft === 1 ? 'dia' : 'dias'}`}</span>
                <Progress pct={r.pct * 100} tone={r.tone} />
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** M59: o Controle junta Orçamento e Relatórios em duas abas, com o mesmo mês. */
type Ctl = { month: string; setMonth: (m: string) => void; tabs: ReactNode; view: View; setView: (v: View) => void };
/** M65: Relatórios do mês ou do ano. */
type View = 'mes' | 'ano';

export function Controle({ route }: ViewProps) {
  const today = todayISO();
  const [month, setMonth] = useState(monthKey(today));
  const [tab, setTab] = useState<'orcamento' | 'relatorios'>(route.path === 'relatorios' || route.sub === 'relatorios' ? 'relatorios' : 'orcamento');
  useSubAction(route, 'controle', { orcamento: () => setTab('orcamento'), relatorios: () => setTab('relatorios') });
  const tabs = <Segmented label="Controle" swipe value={tab} onChange={setTab} options={[{ value: 'orcamento', label: 'Orçamento' }, { value: 'relatorios', label: 'Relatórios' }]} />;
  const [view, setView] = useState<View>('mes');
  const ctl = { month, setMonth, tabs, view, setView };
  if (tab === 'orcamento') return <Orcamento ctl={ctl} />;
  return view === 'ano' ? <RelatorioAno ctl={ctl} /> : <Relatorios ctl={ctl} />;
}

function CtlHeader({ ctl, report }: { ctl: Ctl; report?: boolean }) {
  const today = todayISO();
  const { month, setMonth } = ctl;
  return <PageHeader title="Controle" actions={<MonthNav label={formatMonth(month)} onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} pick={{ month, onPick: setMonth, onToday: () => setMonth(monthKey(today)) }} />} tabs={<>{ctl.tabs}{report && <ViewSwitch ctl={ctl} />}</>} />;
}

/** M65: Mês · Ano, só em Relatórios (o Orçamento é sempre do mês). */
function ViewSwitch({ ctl }: { ctl: Ctl }) {
  return <Segmented label="Período do relatório" value={ctl.view} onChange={ctl.setView} options={[{ value: 'mes', label: 'Mês' }, { value: 'ano', label: 'Ano' }]} />;
}

function Orcamento({ ctl }: { ctl: Ctl }) {
  const { data, update } = useStore();
  const categoryOf = useCategoryOf();
  const today = todayISO();
  const { month } = ctl;
  const [edit, setEdit] = useState<string | null>(null);
  const rows = budgetRows(data, month, today);
  const s = budgetSummary(data, month, today);
  const without = data.categories.filter((c) => !data.budgets[c.id]);
  const isCurrent = month === monthKey(today);
  const isPast = month < monthKey(today);
  const tone = s.spent > s.budget + 0.001 ? 'red' : s.budget && s.spent / s.budget >= 0.8 ? 'orange' : 'green';

  return (
    <>
      <CtlHeader ctl={ctl} />
      {rows.length > 0 ? (
        <section className="card raised">
          <div className="card-head">
            <h2>{formatMonth(month).split(' ')[0]}</h2>
            {isCurrent && <span className="muted small">faltam {rows[0].daysLeft} dias</span>}
          </div>
          <div className="big-line">
            <span className="big-value">{money0(s.spent)}</span>
            <span className="muted">de {money0(s.budget)}</span>
          </div>
          <Progress pct={s.budget ? (s.spent / s.budget) * 100 : 0} tone={tone} />
          {isCurrent && (
            <div className="pace-mark" style={{ '--d': `${(s.monthPct * 100).toFixed(1)}%` } as CSSProperties}>
              <i />
              <span>hoje</span>
            </div>
          )}
          <p className="muted small" style={{ margin: 0 }}>
            {isPast
              ? s.spent > s.budget
                ? `O mês fechou ${money0(s.spent - s.budget)} acima do planejado.`
                : `O mês fechou ${money0(s.budget - s.spent)} abaixo do planejado.`
              : isCurrent && s.early
                ? 'Ainda é cedo para prever o fechamento do mês: a previsão aparece a partir do dia 10.'
                : isCurrent
                ? s.projected > s.budget + 0.5
                  ? <>No ritmo atual, o mês fecha em <b className="orange">{money0(s.projected)}</b>, {money0(s.projected - s.budget)} acima do planejado.</>
                  : <>No ritmo atual, o mês fecha em <b className="green">{money0(s.projected)}</b>, dentro do planejado.</>
                : 'Mês futuro: já conta as contas fixas e as parcelas que vão cair nele.'}
          </p>
        </section>
      ) : (
        <section className="card">
          <Empty>Defina quanto quer gastar por mês em cada categoria. O app mostra quanto já foi, quanto sobra por dia e avisa no Início ao passar de 80%.</Empty>
        </section>
      )}

      {rows.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Por categoria</h2>
            <span className="muted small">toque para ajustar</span>
          </div>
          <ul className="list">
            {rows.map((r) => {
              const c = categoryOf(r.categoryId);
              return (
                <li key={r.categoryId}>
                  <button type="button" className="row budget-row" onClick={() => setEdit(r.categoryId)}>
                    <CategoryBadge icon={c.icon} color={c.color} size={36} />
                    <div className="row-body">
                      <span className="spread">
                        <span className="row-title">{c.name}</span>
                        <span className="small tabular">
                          {money0(r.spent)} <span className="muted">/ {money0(r.budget)}</span>
                        </span>
                      </span>
                      <Progress pct={r.pct * 100} tone={r.tone} />
                      <span className={`row-meta ${r.tone === 'green' ? '' : r.tone}`}>{rowText(r)}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {without.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Sem orçamento</h2>
          </div>
          <ul className="list">
            {without.map((c) => {
              const a = categoryAverage(data, c.id, month, 3, today);
              return (
                <li key={c.id}>
                  <button type="button" className="row budget-row" onClick={() => setEdit(c.id)}>
                    <CategoryBadge icon={c.icon} color={c.color} size={36} />
                    <div className="row-body">
                      <span className="row-title">{c.name}</span>
                      <span className="row-meta">{a > 0 ? `Média dos últimos 3 meses: ${money0(a)}` : 'Sem gastos nos últimos meses'}</span>
                    </div>
                    <span className="btn small">Definir</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="btn soft block"
            style={{ marginTop: 12 }}
            onClick={() => {
              update(suggestBudgets(month, today));
              notify('Orçamentos sugeridos', 'Pela média dos últimos 3 meses. Ajuste quando quiser.');
            }}
          >
            <Icon name="bolt" size={18} /> <span className="accent">Usar a média dos últimos 3 meses</span>
          </button>
        </section>
      )}
      <p className="muted small center">O orçamento vale para todos os meses. Contas fixas e parcelas contam inteiras; gastos avulsos entram no ritmo do mês.</p>
      {edit && <BudgetSheet categoryId={edit} month={month} onClose={() => setEdit(null)} />}
    </>
  );
}

function BudgetSheet({ categoryId, month, onClose }: { categoryId: string; month: string; onClose: () => void }) {
  const { data, update } = useStore();
  const c = useCategoryOf()(categoryId);
  const today = todayISO();
  const cur = data.budgets[categoryId] ?? 0;
  const [text, setText] = useState(cur ? cur.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) : '');
  const a = categoryAverage(data, categoryId, month, 3, today);
  const months = lastMonths(addMonths(month, -1), 4);
  const parse = (t: string) => Number(t.replace(/[^\d,]/g, '').replace(',', '.'));
  const save = (v: number | null) => {
    update(setBudget(categoryId, v));
    if (v) notify('Orçamento salvo', `${c.name}: ${money0(v)} por mês`);
    onClose();
  };
  return (
    <Sheet
      title={`Orçamento · ${c.name}`}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {cur > 0 && (
            <button type="button" className="btn" onClick={() => save(null)}>
              Remover
            </button>
          )}
          <button type="button" className="btn primary" disabled={!(parse(text) > 0)} onClick={() => save(parse(text))}>
            Salvar
          </button>
        </div>
      }
    >
      <Field label="Limite por mês">
        <input className="input" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: 800,00" autoFocus />
      </Field>
      {a > 0 && (
        <div className="chips">
          {[
            ['Média de 3 meses', a],
            ['Média − 10%', a * 0.9],
          ].map(([l, v]) => (
            <button key={l as string} type="button" className="chip-btn" onClick={() => setText(Math.round(v as number).toLocaleString('pt-BR', { minimumFractionDigits: 2 }))}>
              {l}: {money0(v as number)}
            </button>
          ))}
        </div>
      )}
      <p className="muted small">Últimos meses: {months.map((m) => `${shortMonth(m)} ${money0(monthTotalOf(data, categoryId, m))}`).join(' · ')}.</p>
    </Sheet>
  );
}

function monthTotalOf(d: ReturnType<typeof useStore>['data'], categoryId: string, month: string) {
  return d.expenses.filter((e) => e.categoryId === categoryId && (e.cardId ? e.invoiceMonth : e.dueDate.slice(0, 7)) === month).reduce((a, e) => a + e.amount, 0);
}

function Relatorios({ ctl }: { ctl: Ctl }) {
  const { data } = useStore();
  const categoryOf = useCategoryOf();
  const today = todayISO();
  const { month } = ctl;
  const r = monthReport(data, month, today);
  const months = lastMonths(month, 6);
  const totals = months.map((m) => monthTotal(data, m, today));
  const max = Math.max(1, ...totals);
  const prev = addMonths(month, -1);

  return (
    <>
      <CtlHeader ctl={ctl} report />
      {r.total === 0 ? (
        <section className="card">
          <Empty>Nenhum gasto em {formatMonth(month).toLowerCase()}.</Empty>
        </section>
      ) : (
        <>
          <section className="card raised">
            <span className="muted small">
              Gastos de {formatMonth(month).split(' ')[0].toLowerCase()}
              {r.partial ? ' até agora' : ''}
            </span>
            <div className="big-line">
              <span className="big-value">{money0(r.total)}</span>
              {r.delta !== null && (
                <Pill tone={r.delta > 0.03 ? 'orange' : 'green'}>
                  <Icon name={r.delta > 0 ? 'trendUp' : 'trendDown'} size={12} /> {Math.abs(Math.round(r.delta * 100))}% {r.partial ? 'no ritmo, vs. ' : 'vs. '}
                  {shortMonth(prev)}
                </Pill>
              )}
            </div>
            <div className="stack-bar" role="img" aria-label="Divisão dos gastos por categoria">
              {r.rows.filter((x) => x.amount > 0).map((x) => (
                <i key={x.categoryId} style={{ flex: x.amount, background: categoryOf(x.categoryId).color }} title={categoryOf(x.categoryId).name} />
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Para onde foi</h2>
            </div>
            <ul className="list">
              {r.rows.map((x) => {
                const c = categoryOf(x.categoryId);
                const d = x.prev > 0 ? x.amount / x.prev - 1 : null;
                return (
                  <li key={x.categoryId} className="row">
                    <span className="dot" style={{ background: c.color }} />
                    <div className="row-body">
                      <span className="row-title">{c.name}</span>
                      <span className="row-meta">
                        {pct(x.share)} do mês
                        {d !== null && !r.partial ? ` · ${d >= 0 ? '+' : ''}${Math.round(d * 100)}% vs. ${shortMonth(prev)}` : ''}
                      </span>
                    </div>
                    <strong className="tabular">{money0(x.amount)}</strong>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}

      {data.accounts.length > 0 && <BalanceCard month={month} today={today} />}

      <section className="card">
        <div className="card-head">
          <h2>Últimos 6 meses</h2>
        </div>
        <div className="cols" role="img" aria-label="Total gasto por mês">
          {months.map((m, i) => (
            <button key={m} type="button" className={`col${m === month ? ' on' : ''}`} onClick={() => ctl.setMonth(m)} aria-label={`${formatMonth(m)}: ${money0(totals[i])}`}>
              <span>{totals[i] >= 1000 ? `${(totals[i] / 1000).toFixed(1).replace('.', ',')}k` : Math.round(totals[i])}</span>
              <i style={{ height: `${(totals[i] / max) * 100}%` }} />
              <small>{shortMonth(m)}</small>
            </button>
          ))}
        </div>
        {months[5] === monthKey(today) && <span className="muted small">O mês atual ainda está em andamento.</span>}
      </section>

      {(r.above || r.fixedPerYear > 0 || r.top) && r.total > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>O que chama atenção</h2>
          </div>
          <ul className="list">
            {r.above && (
              <li className="row">
                <Icon name="trendUp" size={18} />
                <div className="row-body">
                  <span className="row-title">
                    {categoryOf(r.above.categoryId).name} {Math.round(r.above.delta * 100)}% acima da sua média
                  </span>
                  <span className="row-meta">{r.partial ? 'No ritmo deste mês, contra a média dos 3 meses anteriores.' : 'Contra a média dos 3 meses anteriores.'}</span>
                </div>
              </li>
            )}
            {r.fixedPerYear > 0 && (
              <li className="row">
                <Icon name="repeat" size={18} />
                <div className="row-body">
                  <span className="row-title">Contas fixas: {money0(r.fixedPerYear)} por ano</span>
                  <span className="row-meta">Somando as contas fixas ativas. Vale revisar assinaturas que você não usa.</span>
                </div>
              </li>
            )}
            {r.top && (
              <li className="row">
                <Icon name="pie" size={18} />
                <div className="row-body">
                  <span className="row-title">
                    {categoryOf(r.top.categoryId).name} é {pct(r.top.share)} dos gastos
                  </span>
                  <span className="row-meta">A maior parte do mês.</span>
                </div>
              </li>
            )}
          </ul>
        </section>
      )}
    </>
  );
}

/** M65: Relatórios › Ano: totais, os 12 meses, categorias e comparação com o ano anterior. */
function RelatorioAno({ ctl }: { ctl: Ctl }) {
  const { data } = useStore();
  const categoryOf = useCategoryOf();
  const today = todayISO();
  const thisYear = Number(today.slice(0, 4));
  const [year, setYear] = useState(Number(ctl.month.slice(0, 4)));
  const r = yearReport(data, year, today);
  const max = Math.max(1, ...r.months.flatMap((m) => [m.income, m.expense]));
  const cur = monthKey(today);
  const upTo = r.partial && r.upTo < 12 ? formatMonth(`${year}-${String(r.upTo).padStart(2, '0')}`).split(' ')[0].toLowerCase() : null;
  const empty = r.income === 0 && r.expense === 0;
  const signed = (v: number | null) => (v === null ? '—' : `${v >= 0 ? '+' : '−'} ${Math.abs(Math.round(v * 100))}%`);
  const open = (m: string) => {
    ctl.setMonth(m);
    ctl.setView('mes');
  };

  return (
    <>
      <PageHeader
        title="Controle"
        actions={<MonthNav label={String(year)} onPrev={() => setYear(year - 1)} onNext={() => setYear(year + 1)} onLabel={year !== thisYear ? () => setYear(thisYear) : undefined} />}
        tabs={
          <>
            {ctl.tabs}
            <ViewSwitch ctl={ctl} />
          </>
        }
      />
      {empty ? (
        <section className="card">
          <Empty>Nada registrado em {year}.</Empty>
        </section>
      ) : (
        <>
          <section className="card raised">
            <span className="muted small">Saldo de {year}{r.partial ? ' até agora' : ''}</span>
            <div className="big-line">
              <span className={`big-value ${r.balance >= 0 ? 'green' : 'red'}`}>
                {r.balance >= 0 ? '+' : '−'} {money0(Math.abs(r.balance))}
              </span>
            </div>
            <div className="year-totals">
              <div>
                <span className="muted small">Receitas</span>
                <strong className="tabular green">{money0(r.income)}</strong>
              </div>
              <div>
                <span className="muted small">Despesas</span>
                <strong className="tabular">{money0(r.expense)}</strong>
              </div>
              {r.saved !== 0 && (
                <div>
                  <span className="muted small">Guardado</span>
                  <strong className="tabular">{money0(r.saved)}</strong>
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Mês a mês</h2>
            </div>
            <div className="cols year" role="img" aria-label="Receitas e despesas por mês">
              {r.months.map((m) => (
                <button key={m.month} type="button" className={`col${m.month === cur ? ' on' : ''}`} onClick={() => open(m.month)} aria-label={`${formatMonth(m.month)}: receitas ${money0(m.income)}, despesas ${money0(m.expense)}`}>
                  <span className="pair">
                    <i className="in" style={{ height: `${(m.income / max) * 100}%` }} />
                    <i style={{ height: `${(m.expense / max) * 100}%` }} />
                  </span>
                  <small>{shortMonth(m.month).slice(0, 1).toUpperCase()}</small>
                </button>
              ))}
            </div>
            <div className="year-legend muted small">
              <span>
                <i className="in" /> Receitas
              </span>
              <span>
                <i /> Despesas
              </span>
              <span>Toque num mês para abrir</span>
            </div>
          </section>

          {r.categories.length > 0 && (
            <section className="card">
              <div className="card-head">
                <h2>Para onde foi no ano</h2>
              </div>
              <div className="stack-bar" role="img" aria-label="Divisão dos gastos do ano por categoria">
                {r.categories.map((x) => (
                  <i key={x.categoryId} style={{ flex: x.amount, background: categoryOf(x.categoryId).color }} title={categoryOf(x.categoryId).name} />
                ))}
              </div>
              <ul className="list">
                {r.categories.map((x) => {
                  const c = categoryOf(x.categoryId);
                  return (
                    <li key={x.categoryId} className="row">
                      <span className="dot" style={{ background: c.color }} />
                      <div className="row-body">
                        <span className="row-title">{c.name}</span>
                        <span className="row-meta">{pct(x.share)} do ano</span>
                      </div>
                      <strong className="tabular">{money0(x.amount)}</strong>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {r.compare && (
            <section className="card">
              <div className="card-head">
                <h2>Comparado com {year - 1}</h2>
              </div>
              <ul className="list">
                <li className="row">
                  <div className="row-body">
                    <span className="row-title">Despesas</span>
                  </div>
                  <strong className={`tabular ${(r.compare.expense ?? 0) > 0 ? 'red' : 'green'}`}>{signed(r.compare.expense)}</strong>
                </li>
                <li className="row">
                  <div className="row-body">
                    <span className="row-title">Receitas</span>
                  </div>
                  <strong className={`tabular ${(r.compare.income ?? 0) < 0 ? 'red' : 'green'}`}>{signed(r.compare.income)}</strong>
                </li>
                {r.compare.rise && (
                  <li className="row">
                    <Icon name="trendUp" size={18} />
                    <div className="row-body">
                      <span className="row-title">Maior alta: {categoryOf(r.compare.rise.categoryId).name}</span>
                    </div>
                    <strong className="tabular red">{signed(r.compare.rise.delta)}</strong>
                  </li>
                )}
                {r.compare.fall && (
                  <li className="row">
                    <Icon name="trendDown" size={18} />
                    <div className="row-body">
                      <span className="row-title">Maior queda: {categoryOf(r.compare.fall.categoryId).name}</span>
                    </div>
                    <strong className="tabular green">{signed(r.compare.fall.delta)}</strong>
                  </li>
                )}
              </ul>
              {upTo && <span className="muted small">De janeiro a {upTo} nos dois anos.</span>}
            </section>
          )}
        </>
      )}
    </>
  );
}

/** M59 c: Balanço das contas no mês: saldo no começo e agora (ou no fim do mês), quanto entrou e quanto saiu. */
function BalanceCard({ month, today }: { month: string; today: string }) {
  const { data } = useStore();
  const b = monthBalance(data, month, today);
  if (!b.rows.length) return null;
  const current = month === monthKey(today);
  const diff = b.now - b.start;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Balanço das contas</h2>
        <Pill tone={diff >= 0 ? 'green' : 'orange'}>
          {diff >= 0 ? '+' : '−'}
          {formatMoney(Math.abs(diff))}
        </Pill>
      </div>
      <ul className="list">
        <li className="row">
          <div className="row-body">
            <span className="row-title">Começo do mês</span>
          </div>
          <strong className="tabular">{formatMoney(b.start)}</strong>
        </li>
        <li className="row">
          <div className="row-body">
            <span className="row-title">Entrou</span>
          </div>
          <strong className="tabular green">+{formatMoney(b.inflow)}</strong>
        </li>
        <li className="row">
          <div className="row-body">
            <span className="row-title">Saiu</span>
            <span className="row-meta">Débito, Pix, faturas pagas e o que foi guardado nas caixinhas</span>
          </div>
          <strong className="tabular red">−{formatMoney(b.outflow)}</strong>
        </li>
        <li className="row">
          <div className="row-body">
            <span className="row-title">{current ? 'Agora' : 'Fim do mês'}</span>
          </div>
          <strong className="tabular">{formatMoney(b.now)}</strong>
        </li>
      </ul>
      {b.rows.length > 1 && (
        <ul className="list">
          {b.rows.map((r) => (
            <li key={r.id} className="row">
              <span className="dot" style={{ background: r.color }} />
              <div className="row-body">
                <span className="row-title">{r.name}</span>
                <span className="row-meta">Começo: {formatMoney(r.start)}</span>
              </div>
              <span className="tabular">{formatMoney(r.now)}</span>
            </li>
          ))}
        </ul>
      )}
      <span className="muted small">Transferências entre suas contas não contam como entrada nem saída.</span>
    </section>
  );
}
