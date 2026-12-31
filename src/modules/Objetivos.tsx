import { EscreverLinha } from '../EscreverLinha';
import { useMemo, useState, type ReactNode } from 'react';
import type { ViewProps } from '../App';
import { go, useSubAction } from '../router';
import { useStore } from '../store';
import { useListView } from '../listView';
import { usePageMenu } from '../PageMenu';
import type { BigGoal, CareerGoal } from '../types';
import { formatDate, todayISO, uid } from '../utils';
import { ask, Chips, Empty, Field, Icon, MoneyInput, notify, PageHeader, Pill, Progress, Ring, Segmented, Sheet, type IconName } from '../ui';
import { bigGoalView, doneBigGoalViews, newBigGoal, openBigGoals, PRIORITIES, removeBigGoal, saveBigGoal, tasksOfGoal, toggleLink } from '../grandes';
import { TaskItem, useCheckTask } from './Tarefas';
import { useLocked } from '../Cadeado';
import { isHidden } from '../setup';
import { hideLocked } from '../trancados';
import { setBudget } from '../budget';
import { toggleCheck } from '../habits';
import {
  allGoals, AREAS, careerGoalProgress, goalSummary, isOwnGoal, newCareerGoal, removeCareerGoal, saveCareerGoal, setBoxGoal, setHabitGoal,
  type GoalArea, type GoalView,
} from '../objetivos';
import { MoveSheet } from './financas/Caixinhas';
import { Cols } from '../Cols';
import { EvolucaoGuideCard } from './EvolucaoGuia';

/**
 * Objetivos (N10.1): central de todas as metas do app. Endereços:
 * #/objetivos (casa: todas as metas) · #/objetivos/menu (+) · #/objetivos/carreira e /voce (nova meta)
 * #/objetivos/area-carreira e /area-voce (já filtrado na área; E5: a ferramenta Metas da Carreira abre assim)
 * #/grandes (objetivos grandes, N10.2) · #/concluidos (histórico).
 * A meta continua morando no módulo dela: editar aqui muda lá.
 */

const KIND_ICON: Record<GoalView['kind'], IconName> = { caixinha: 'piggy', desafio: 'grid', habito: 'sprout', ciclo: 'cap', orcamento: 'gauge', carreira: 'briefcase', voce: 'user', grande: 'flag' };
type Filter = 'todas' | GoalArea;
type Sit = 'tudo' | 'andando' | 'atrasada';

function useGoals() {
  const { data } = useStore();
  const today = todayISO();
  return useMemo(() => allGoals(data, today), [data, today]);
}

function GoalRow({ g, onOpen }: { g: GoalView; onOpen: (g: GoalView) => void }) {
  return (
    <li>
      <button type="button" className="row goal-row" data-item={g.id} onClick={() => onOpen(g)}>
        <span className="tile-icon small"><Icon name={KIND_ICON[g.kind]} size={18} /></span>
        <span className="row-body">
          <span className="row-title">{g.title}</span>
          <Progress pct={g.pct} tone={g.status === 'atrasada' ? 'red' : 'green'} />
          <span className="row-meta">
            {g.value}
            {g.deadline && g.status !== 'concluida' ? ` · até ${formatDate(g.deadline)}` : ''}
            {g.status === 'concluida' && g.doneAt ? ` · em ${formatDate(g.doneAt)}` : ''}
          </span>
          <span className="muted small">{g.where}</span>
        </span>
        {g.status === 'atrasada' && <Pill tone="red">{g.late}</Pill>}
        {g.status === 'concluida' && <Pill tone="green">alcançada</Pill>}
      </button>
    </li>
  );
}

export function ObjetivosPage({ route, tabs }: ViewProps & { tabs?: ReactNode }) {
  const goals = useGoals();
  const [area, setArea] = useState<Filter>('todas');
  const [sit, setSit] = useState<Sit>('tudo');
  const [open, setOpen] = useState<GoalView | null>(null);
  const [menu, setMenu] = useState(false);
  const [career, setCareer] = useState<CareerGoal | null>(null);
  const { data } = useStore();
  const view = useListView('metas');
  usePageMenu([goals.some((g) => g.status !== 'concluida') && view.action]);

  useSubAction(route, 'objetivos', {
    menu: () => setMenu(true),
    carreira: () => setCareer(newCareerGoal()),
    voce: () => setCareer(newCareerGoal(undefined, 'voce')),
    'area-carreira': () => setArea('carreira'),
    'area-voce': () => setArea('voce'),
    'area-todas': () => setArea('todas'),
  });

  const current = goals.filter((g) => g.status !== 'concluida');
  const sum = goalSummary(goals);
  const shown = current.filter((g) => (area === 'todas' || g.area === area) && (sit === 'tudo' || g.status === sit));
  const areas = AREAS.filter((a) => a.id === 'carreira' || a.id === 'voce' || goals.some((g) => g.area === a.id));

  const openGoal = (g: GoalView) => {
    if (isOwnGoal(g)) setCareer(data.career.goals.find((x) => x.id === g.refId) ?? null);
    else setOpen(g);
  };

  return (
    <>
      <PageHeader
        title="Evolução"
        tabs={
          <>
          {tabs}
          <Chips<Filter>
            filter
            label="Área"
            value={area}
            onChange={setArea}
            options={[{ value: 'todas', label: 'Todas', count: current.length }, ...areas.map((a) => ({ value: a.id as Filter, label: a.label, count: current.filter((g) => g.area === a.id).length }))]}
          />
          </>
        }
      />
      <EvolucaoGuideCard />

      <Cols>
      <section className="card" aria-label="Resumo das metas">
        <div className="summary three">
          <button type="button" className={`summary-box${sit === 'andando' ? ' on' : ''}`} onClick={() => setSit(sit === 'andando' ? 'tudo' : 'andando')}>
            <span className="label">Andando</span>
            <span className="value">{sum.andando}</span>
          </button>
          <button type="button" className={`summary-box${sit === 'atrasada' ? ' on' : ''}`} onClick={() => setSit(sit === 'atrasada' ? 'tudo' : 'atrasada')}>
            <span className="label">Atrasadas</span>
            <span className={`value${sum.atrasadas ? ' red' : ''}`}>{sum.atrasadas}</span>
          </button>
          <a className="summary-box" href="#/concluidos">
            <span className="label">Concluídas no ano</span>
            <span className="value green">{sum.concluidasNoAno}</span>
          </a>
        </div>
      </section>

      <section className="card" data-lista>
        {shown.length ? (
          <ul className={`${view.cls} ${view.grid ? 'quatro-pc' : 'duas-pc'}`}>{shown.map((g) => <GoalRow key={g.id} g={g} onOpen={openGoal} />)}</ul>
        ) : (
          <Empty>
            {current.length
              ? 'Nenhuma meta com esse filtro.'
              : 'Aqui aparecem todas as suas metas: caixinhas, desafios de economia, hábitos, ciclos de estudo, limites do orçamento, metas de carreira e as suas metas pessoais (Você). Toque no + para criar a primeira.'}
          </Empty>
        )}
        {(area === 'carreira' || area === 'voce') && (
          <button type="button" className="btn soft block" style={{ marginTop: 12 }} onClick={() => setCareer(newCareerGoal(undefined, area))}>
            <Icon name="plusCircle" size={18} /> {area === 'voce' ? 'Nova meta pessoal' : 'Nova meta de carreira'}
          </button>
        )}
      </section>

      </Cols>

      {menu && <NewMenu onClose={() => setMenu(false)} onOwn={(a) => { setMenu(false); setCareer(newCareerGoal(undefined, a)); }} />}
      {open && <GoalSheet key={open.id} g={open} onClose={() => setOpen(null)} />}
      {career && <CareerGoalSheet key={career.id} goal={career} onClose={() => setCareer(null)} />}
    </>
  );
}

function NewMenu({ onClose, onOwn }: { onClose: () => void; onOwn: (a: CareerGoal['area']) => void }) {
  const items: { icon: IconName; title: string; hint: string; run: () => void }[] = [
    { icon: 'user', title: 'Meta pessoal', hint: 'Algo que você quer para você (ex.: correr 5 km), com prazo e passos', run: () => onOwn('voce') },
    { icon: 'briefcase', title: 'Meta de carreira', hint: 'Cargo, área ou salário, com prazo e passos', run: () => onOwn('carreira') },
    { icon: 'piggy', title: 'Caixinha', hint: 'Juntar dinheiro para algo (mora em Finanças)', run: () => go('financas/nova-caixinha') },
    { icon: 'grid', title: 'Desafio de economia', hint: 'Quadradinhos até a meta (mora em Finanças)', run: () => go('financas/novo-desafio') },
    { icon: 'sprout', title: 'Hábito', hint: 'Criar um hábito novo (mora em Corpo e mente)', run: () => go('nucleo/novo') },
    { icon: 'cap', title: 'Ciclo de estudo', hint: 'Escolher tópicos para estudar (mora em Estudos)', run: () => go('ciclos') },
    { icon: 'gauge', title: 'Limite de gasto', hint: 'Quanto gastar por mês numa categoria (mora em Finanças)', run: () => go('controle') },
  ];
  return (
    <Sheet title="Nova meta" onClose={onClose}>
      <p className="muted small" style={{ marginBottom: 10 }}>A meta mora no módulo dela e aparece aqui também.</p>
      <div className="quick-list">
        <EscreverLinha onOpen={onClose} />
        {items.map((it) => (
          <button key={it.title} type="button" className="tile" onClick={() => { onClose(); it.run(); }}>
            <span className="tile-icon"><Icon name={it.icon} /></span>
            <span className="tile-text"><strong>{it.title}</strong><span className="muted">{it.hint}</span></span>
            <Icon name="right" size={18} />
          </button>
        ))}
      </div>
      <div className="quick-list" style={{ marginTop: 10 }}>
        <button type="button" className="tile" onClick={() => { onClose(); go('objetivos/revisoes'); }}>
          <span className="tile-icon"><Icon name="calendarCheck" /></span>
          <span className="tile-text"><strong>Fazer a revisão da semana</strong><span className="muted">Olhar a semana que passou e anotar o que ajustar</span></span>
          <Icon name="right" size={18} />
        </button>
        <button type="button" className="tile" onClick={() => { onClose(); go('grandes/novo'); }}>
          <span className="tile-icon"><Icon name="flag" /></span>
          <span className="tile-text"><strong>Objetivo grande</strong><span className="muted">Juntar várias metas de qualquer módulo (ex.: viajar em julho)</span></span>
          <Icon name="right" size={18} />
        </button>
      </div>
    </Sheet>
  );
}

/** Uma meta que mora em outro módulo: ação rápida e "Editar meta". */
function GoalSheet({ g, onClose }: { g: GoalView; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const box = g.kind === 'caixinha' ? data.boxes.find((b) => b.id === g.refId) : undefined;
  const habit = g.kind === 'habito' ? data.habits.find((h) => h.id === g.refId) : undefined;
  const [money, setMoney] = useState(Math.round((box?.target ?? (g.kind === 'orcamento' ? data.budgets[g.refId] ?? 0 : 0)) * 100));
  const [deadline, setDeadline] = useState(box?.deadline ?? '');
  const [days, setDays] = useState(String(habit?.target ?? 66));
  const [qty, setQty] = useState(String(habit?.goal ?? ''));
  const [move, setMove] = useState(false);
  const [editing, setEditing] = useState(false);
  const [start] = useState(() => JSON.stringify([money, deadline, days, qty]));

  function save() {
    if (box) update(setBoxGoal(box.id, money / 100, deadline || null));
    else if (g.kind === 'orcamento') update(setBudget(g.refId, money / 100 || null));
    else if (habit) update(setHabitGoal(habit.id, habit.kind === 'construir' ? { target: Number(days) || habit.target } : { goal: Number(qty) || null }));
    notify('Meta salva', `Mudou também em ${g.where.split(' › ')[0]}.`);
    onClose();
  }

  const doneToday = habit ? habit.checks.includes(today) : false;
  const editable = !!box || !!habit || g.kind === 'orcamento';

  return (
    <Sheet size="side" item={g.id} dirty={editing && JSON.stringify([money, deadline, days, qty]) !== start} title={g.title} onClose={onClose}>
      <p className="muted small">Mora em {g.where}</p>
      <Progress pct={g.pct} tone={g.status === 'atrasada' ? 'red' : 'green'} />
      <p className="row-meta" style={{ marginBottom: 12 }}>
        {g.value}
        {g.deadline ? ` · prazo ${formatDate(g.deadline)}` : ''}
        {g.status === 'atrasada' ? ` · ${g.late}` : ''}
      </p>

      <div className="btn-row">
        {box && !box.realizedAt && <button type="button" className="btn primary" onClick={() => setMove(true)}>Guardar</button>}
        {habit && (
          <button type="button" className={`btn ${doneToday ? 'soft' : 'primary'}`} onClick={() => update(toggleCheck(habit.id, today))}>
            {doneToday ? 'Feito hoje ✓' : 'Marcar hoje'}
          </button>
        )}
        <button type="button" className="btn soft" onClick={() => { onClose(); go(g.to); }}>
          {g.kind === 'ciclo' ? 'Abrir ciclo' : `Abrir em ${g.where.split(' › ')[0]}`}
        </button>
      </div>

      {editable && !editing && (
        <button type="button" className="btn soft block" style={{ marginTop: 8 }} onClick={() => setEditing(true)}>
          <Icon name="edit" size={16} /> Editar meta
        </button>
      )}
      {editable && editing && (
        <div style={{ marginTop: 12 }}>
          {(box || g.kind === 'orcamento') && <MoneyInput cents={money} onChange={setMoney} label={box ? 'Meta da caixinha' : 'Limite por mês'} />}
          {box && (
            <Field label="Prazo (opcional)">
              <input className="input" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </Field>
          )}
          {habit?.kind === 'construir' && (
            <Field label="Dias para virar ritual">
              <input className="input" type="number" inputMode="numeric" min={1} value={days} onChange={(e) => setDays(e.target.value)} />
            </Field>
          )}
          {habit && habit.kind !== 'construir' && (
            <Field label={`Meta por dia${habit.unit ? ` (${habit.unit})` : ''}`}>
              <input className="input" type="number" inputMode="numeric" min={1} value={qty} onChange={(e) => setQty(e.target.value)} />
            </Field>
          )}
          <button type="button" className="btn primary block" data-salvar="" onClick={save}>Salvar meta</button>
        </div>
      )}
      {move && box && <MoveSheet id={box.id} kind="guardar" onClose={() => setMove(false)} />}
    </Sheet>
  );
}

/** Meta própria: mora aqui em Objetivos (área Carreira ou Você). */
function CareerGoalSheet({ goal, onClose }: { goal: CareerGoal; onClose: () => void }) {
  const { data, update } = useStore();
  const isNew = !data.career.goals.some((g) => g.id === goal.id);
  const [g, setG] = useState<CareerGoal>(goal);
  const [step, setStep] = useState('');
  const p = careerGoalProgress(g);

  const addStep = () => {
    const t = step.trim();
    if (!t) return;
    setG({ ...g, steps: [...g.steps, { id: uid(), text: t, done: false }] });
    setStep('');
  };
  function save(next: CareerGoal = g) {
    if (!next.title.trim()) return notify('Dê um nome à meta', next.area === 'voce' ? 'Ex.: "Correr 5 km".' : 'Ex.: "Ser coordenador até 2027".');
    update(saveCareerGoal({ ...next, title: next.title.trim() }));
    onClose();
  }

  return (
    <Sheet
      size="side"
      item={`${goal.area}:${goal.id}`}
      dirty={!!step.trim() || JSON.stringify(g) !== JSON.stringify(goal)}
      title={isNew ? 'Nova meta' : g.area === 'voce' ? 'Meta pessoal' : 'Meta de carreira'}
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={() => save()}>Salvar</button>}
    >
      <Field label="Área">
        <Segmented<CareerGoal['area']>
          label="Área"
          value={g.area}
          onChange={(area) => setG({ ...g, area })}
          options={[{ value: 'voce', label: 'Você' }, { value: 'carreira', label: 'Carreira' }]}
        />
      </Field>
      <Field label="Onde quer chegar">
        <input className="input" value={g.title} placeholder={g.area === 'voce' ? 'Ex.: Correr 5 km, juntar R$ 10 mil' : 'Ex.: Ser coordenador'} onChange={(e) => setG({ ...g, title: e.target.value })} autoFocus={isNew} />
      </Field>
      <Field label="Prazo (opcional)">
        <input className="input" type="date" value={g.deadline ?? ''} onChange={(e) => setG({ ...g, deadline: e.target.value || null })} />
      </Field>
      <Field label="Anotação (opcional)">
        <textarea className="input" rows={2} value={g.note} onChange={(e) => setG({ ...g, note: e.target.value })} />
      </Field>

      <h3 className="section-title">Passos {p.total ? `(${p.done} de ${p.total})` : ''}</h3>
      {p.total > 0 && <Progress pct={p.pct} />}
      <ul className="list">
        {g.steps.map((s) => (
          <li key={s.id} className="row">
            <button type="button" className={`career-check${s.done ? ' on' : ''}`} aria-label={s.done ? 'Desmarcar' : 'Marcar como feito'} onClick={() => setG({ ...g, steps: g.steps.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })}>
              {s.done && <Icon name="check" size={13} />}
            </button>
            <span className={`row-body${s.done ? ' career-done' : ''}`}>{s.text}</span>
            <button type="button" className="icon-btn" aria-label="Tirar passo" onClick={() => setG({ ...g, steps: g.steps.filter((x) => x.id !== s.id) })}>
              <Icon name="x" size={16} />
            </button>
          </li>
        ))}
      </ul>
      <div className="career-add">
        <input className="input" aria-label="Novo passo" value={step} placeholder="Ex.: fazer um curso" onChange={(e) => setStep(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addStep()} />
        <button type="button" className="btn soft" onClick={addStep} disabled={!step.trim()}>Adicionar</button>
      </div>

      {!isNew && (
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button type="button" className="btn soft" onClick={() => save({ ...g, doneAt: g.doneAt ? null : todayISO() })}>
            {g.doneAt ? 'Reabrir meta' : 'Concluir meta'}
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={async () => {
              if (await ask(`Excluir a meta "${goal.title}"?`)) {
                update(removeCareerGoal(goal.id));
                onClose();
              }
            }}
          >
            <Icon name="trash" size={16} /> Excluir
          </button>
        </div>
      )}
    </Sheet>
  );
}

export function ConcluidosPage() {
  const { data } = useStore();
  const all = useGoals();
  const goals = [...all.filter((g) => g.status === 'concluida'), ...doneBigGoalViews(data)].sort((a, b) => (b.doneAt ?? '').localeCompare(a.doneAt ?? ''));
  const [open, setOpen] = useState<GoalView | null>(null);
  const [career, setCareer] = useState<CareerGoal | null>(null);
  const [big, setBig] = useState<BigGoal | null>(null);
  const openDone = (x: GoalView) => {
    if (x.kind === 'grande') setBig(data.bigGoals.find((b) => b.id === x.refId) ?? null);
    else if (isOwnGoal(x)) setCareer(data.career.goals.find((c) => c.id === x.refId) ?? null);
    else setOpen(x);
  };
  const byYear = new Map<string, GoalView[]>();
  for (const g of goals) {
    const y = (g.doneAt ?? '').slice(0, 4) || 'Sem data';
    byYear.set(y, [...(byYear.get(y) ?? []), g]);
  }
  return (
    <>
      <PageHeader title="Concluídas" />
      <Cols>
      {goals.length === 0 && (
        <section className="card">
          <Empty>Quando você alcançar uma meta (caixinha cheia, hábito que virou ritual, ciclo terminado…), ela fica guardada aqui.</Empty>
        </section>
      )}
      {[...byYear].map(([year, list]) => (
        <section key={year} className="card">
          <div className="card-head"><h2>{year}</h2><span className="muted small">{list.length}</span></div>
          <ul className="duas list">
            {list.map((g) => (
              <GoalRow key={g.id} g={g} onOpen={openDone} />
            ))}
          </ul>
        </section>
      ))}
      </Cols>
      {open && <GoalSheet key={open.id} g={open} onClose={() => setOpen(null)} />}
      {career && <CareerGoalSheet key={career.id} goal={career} onClose={() => setCareer(null)} />}
      {big && <BigGoalSheet key={big.id} goal={big} onClose={() => setBig(null)} />}
    </>
  );
}

const PRIO_LABEL: Record<BigGoal['priority'], string> = { alta: 'prioridade alta', media: 'prioridade média', baixa: 'prioridade baixa' };

/** 4C: tarefas à vista fora da Agenda: nenhuma com a Agenda guardada ou trancada com o PIN. */
function useAgendaTasks() {
  const { data } = useStore();
  const locked = useLocked();
  return useMemo(() => (isHidden(data, 'agenda') ? [] : hideLocked(data, locked).tasks), [data, locked]);
}

/** 4C: " · 2 tarefas" (só as abertas; sem nenhuma, nada). */
const taskCount = (n: number) => (n ? ` · ${n} ${n === 1 ? 'tarefa' : 'tarefas'}` : '');

/** Objetivos grandes (N10.2): juntam metas de qualquer módulo; o anel mostra a média das metas ligadas. */
export function GrandesPage({ route }: ViewProps) {
  const { data } = useStore();
  const goals = useGoals();
  const list = openBigGoals(data, goals);
  const tasks = useAgendaTasks();
  const [big, setBig] = useState<BigGoal | null>(null);
  useSubAction(route, 'grandes', { novo: () => setBig(newBigGoal()) });
  const done = data.bigGoals.filter((b) => b.doneAt).length;
  const view = useListView('grandes');
  usePageMenu([list.length > 0 && view.action]);

  return (
    <>
      <PageHeader title="Grandes" />
      <section className="card">
        {list.length ? (
          <ul className={view.grid ? view.cls : 'duas list'}>
            {list.map((v) => (
              <li key={v.goal.id}>
                <button type="button" className="row big-goal" data-item={`grande:${v.goal.id}`} onClick={() => setBig(v.goal)}>
                  <Ring pct={v.pct} size={54} />
                  <span className="row-body">
                    <span className="row-title">{v.goal.title}</span>
                    {view.grid && v.goal.deadline ? (
                      <span className="row-meta">até {formatDate(v.goal.deadline)}</span>
                    ) : (
                      <span className="row-meta">
                        {v.linked.length ? `${v.linked.length} ${v.linked.length === 1 ? 'meta ligada' : 'metas ligadas'}` : 'Nenhuma meta ligada'}
                        {!view.grid && taskCount(tasksOfGoal(tasks, v.goal.id).filter((t) => !t.done).length)}
                        {v.goal.deadline ? ` · até ${formatDate(v.goal.deadline)}` : ''}
                      </span>
                    )}
                    <span className="muted small">{PRIO_LABEL[v.goal.priority]}{!view.grid && v.goal.source.startsWith('metamorfose:') ? ' · Metamorfose' : ''}</span>
                  </span>
                  {v.status === 'atrasada' && <Pill tone="red">passou do prazo</Pill>}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>Um objetivo grande junta várias metas de qualquer módulo (ex.: "Viajar em julho" = caixinha da viagem + hábito de inglês + ciclo de estudo). O anel mostra o progresso somado.</Empty>
        )}
        <button type="button" className="btn soft block" style={{ marginTop: 12 }} onClick={() => setBig(newBigGoal())}>
          <Icon name="plusCircle" size={18} /> Novo objetivo grande
        </button>
        {done > 0 && <a className="link small" href="#/concluidos" style={{ display: 'block', marginTop: 10, textAlign: 'center' }}>{done} {done === 1 ? 'concluído' : 'concluídos'} (ver em Concluídas)</a>}
      </section>
      {big && <BigGoalSheet key={big.id} goal={big} onClose={() => setBig(null)} />}
    </>
  );
}

/** Criar ou editar um objetivo grande, ligar metas, concluir e excluir. */
function BigGoalSheet({ goal, onClose }: { goal: BigGoal; onClose: () => void }) {
  const { data, update } = useStore();
  const check = useCheckTask();
  const goals = useGoals();
  const isNew = !data.bigGoals.some((b) => b.id === goal.id);
  const [g, setG] = useState<BigGoal>(goal);
  const [linking, setLinking] = useState(false);
  const v = bigGoalView(g, goals);
  // 4C: tarefas ligadas pelo "Faz parte de" (só mostra e marca; não entram no progresso).
  const tasks = tasksOfGoal(useAgendaTasks(), goal.id);

  function save(next: BigGoal = g) {
    if (!next.title.trim()) return notify('Dê um nome ao objetivo', 'Ex.: "Viajar em julho".');
    update(saveBigGoal({ ...next, title: next.title.trim() }));
    onClose();
  }

  return (
    <Sheet
      size="side"
      item={`grande:${goal.id}`}
      dirty={JSON.stringify(g) !== JSON.stringify(goal)}
      title={isNew ? 'Novo objetivo grande' : 'Objetivo grande'}
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={() => save()}>Salvar</button>}
    >
      {!isNew && (
        <div className="big-goal-head">
          <Ring pct={v.pct} size={64} />
          <span className="muted small">{v.linked.length ? 'Média das metas ligadas' : 'Ligue metas para ver o progresso'}{g.doneAt ? ` · concluído em ${formatDate(g.doneAt)}` : ''}</span>
        </div>
      )}
      <Field label="Nome">
        <input className="input" value={g.title} maxLength={80} placeholder="Ex.: Viajar em julho" onChange={(e) => setG({ ...g, title: e.target.value })} autoFocus={isNew} />
      </Field>
      <Field label="Prazo (opcional)">
        <input className="input" type="date" value={g.deadline ?? ''} onChange={(e) => setG({ ...g, deadline: e.target.value || null })} />
      </Field>
      <Field label="Prioridade">
        <Segmented<BigGoal['priority']> label="Prioridade" value={g.priority} onChange={(priority) => setG({ ...g, priority })} options={PRIORITIES} />
      </Field>
      <Field label="Como sei que concluí (opcional)">
        <input className="input" value={g.criterion} maxLength={120} placeholder="Ex.: passagens compradas" onChange={(e) => setG({ ...g, criterion: e.target.value })} />
      </Field>
      <Field label="Observações (opcional)">
        <textarea className="input" rows={2} value={g.note} onChange={(e) => setG({ ...g, note: e.target.value })} />
      </Field>

      <h3 className="section-title">Metas ligadas {v.linked.length ? `(${v.linked.length})` : ''}</h3>
      {v.linked.length > 0 && (
        <ul className="list">
          {v.linked.map((m) => (
            <li key={m.id} className="row">
              <span className="tile-icon small"><Icon name={KIND_ICON[m.kind]} size={18} /></span>
              <span className="row-body">
                <span className="row-title">{m.title}</span>
                <Progress pct={m.status === 'concluida' ? 100 : m.pct} tone={m.status === 'atrasada' ? 'red' : 'green'} />
                <span className="muted small">{m.where}</span>
              </span>
              <button type="button" className="icon-btn" aria-label={`Desligar ${m.title}`} onClick={() => setG(toggleLink(g, m.id))}><Icon name="x" size={16} /></button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" className="btn soft block" onClick={() => setLinking(true)}>
        <Icon name="link" size={18} /> Ligar uma meta
      </button>

      {tasks.length > 0 && (
        <>
          <h3 className="section-title">Tarefas ({tasks.filter((t) => t.done).length} de {tasks.length})</h3>
          <ul className="list">
            {tasks.map((t) => (
              <TaskItem key={t.id} task={t} onToggle={() => check(t)} />
            ))}
          </ul>
          <p className="muted small">Não contam no progresso. Para ligar outra, use <b>Faz parte de</b> na tarefa.</p>
        </>
      )}

      {!isNew && (
        <div className="btn-row" style={{ marginTop: 16 }}>
          <button type="button" className="btn soft" onClick={() => save({ ...g, doneAt: g.doneAt ? null : todayISO() })}>
            {g.doneAt ? 'Reabrir objetivo' : 'Concluir objetivo'}
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={async () => {
              if (await ask(`Excluir o objetivo "${goal.title}"?`, { text: 'As metas ligadas e as tarefas continuam nos módulos delas.' })) {
                update(removeBigGoal(goal.id));
                onClose();
              }
            }}
          >
            <Icon name="trash" size={16} /> Excluir
          </button>
        </div>
      )}
      {linking && <LinkSheet goals={goals} linked={g.links} onPick={(id) => setG(toggleLink(g, id))} onClose={() => setLinking(false)} />}
    </Sheet>
  );
}

/** Escolher metas de qualquer módulo para ligar ao objetivo grande. */
function LinkSheet({ goals, linked, onPick, onClose }: { goals: GoalView[]; linked: string[]; onPick: (id: string) => void; onClose: () => void }) {
  const [area, setArea] = useState<Filter>('todas');
  const open = goals.filter((x) => x.status !== 'concluida');
  const areas = AREAS.filter((a) => open.some((x) => x.area === a.id));
  const shown = open.filter((x) => area === 'todas' || x.area === area);
  return (
    <Sheet title="Ligar uma meta" onClose={onClose} footer={<button type="button" className="btn primary block" onClick={onClose}>Pronto</button>}>
      {open.length > 0 && (
        <Chips<Filter>
          filter
          label="Área"
          value={area}
          onChange={setArea}
          options={[{ value: 'todas', label: 'Todas', count: open.length }, ...areas.map((a) => ({ value: a.id as Filter, label: a.label, count: open.filter((x) => x.area === a.id).length }))]}
        />
      )}
      {shown.length ? (
        <ul className="list">
          {shown.map((m) => {
            const on = linked.includes(m.id);
            return (
              <li key={m.id}>
                <button type="button" className="row" aria-pressed={on} onClick={() => onPick(m.id)}>
                  <span className={`career-check${on ? ' on' : ''}`} aria-hidden="true">{on && <Icon name="check" size={13} />}</span>
                  <span className="row-body">
                    <span className="row-title">{m.title}</span>
                    <span className="muted small">{m.where} · {m.value}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>Ainda não há metas para ligar. Crie uma caixinha, um hábito, um ciclo de estudo ou uma meta pessoal no + de Evolução.</Empty>
      )}
    </Sheet>
  );
}


