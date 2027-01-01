import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { EscrevaRapido } from '../EscrevaRapido';
import { remove, toggleTask, upsert } from '../actions';
import type { Priority, RepeatFreq, Task } from '../types';
import { EscopoMenu } from '../EscopoMenu';
import { taskDeleteScopes, taskDueScopes } from '../escopo';
import { useMenuList } from '../PageMenu';
import { FREQS, repeatText, untilText, type EventScope } from '../repete';
import { canRepeat, nextDay, nextText, repeatFor, repeatOf, skipTask } from '../repeteTarefa';
import { monthKey, relativeDay, todayISO, uid } from '../utils';
import { allTodos, filterTodos, SOURCE_LABEL, todosDoMes, toggleTodo, type TodoFilter, type TodoItem } from '../afazeres';
import { goalChoices } from '../grandes';
import { isHidden } from '../setup';
import { useLocked } from '../Cadeado';
import { VeioDe } from './VeioDe';
import { keepRoutineLink } from '../rotinaAgenda';
import { go, useEditLink, useSubAction } from '../router';
import type { ViewProps } from '../App';
import { ask, Chips, Empty, Field, Icon, IconButton, notify, PageHeader, Pill, RemindToggle, Sheet } from '../ui';
import { SelectField } from '../SelectField';

const PRIORITY_LABEL: Record<Priority, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

/** Marcar ou desmarcar numa lista. M77: a que se repete diz quando é a próxima, com Desfazer. */
export function useCheckTask() {
  const { update } = useStore();
  return (t: Task) => {
    const next = nextText(t);
    const flip = () => update(toggleTask(t.id));
    flip();
    if (next) notify('Tarefa concluída', next, { action: { label: 'Desfazer', fn: flip } });
  };
}

export function TaskItem({ task, onToggle, onEdit }: { task: Task; onToggle: () => void; onEdit?: () => void }) {
  const today = todayISO();
  const overdue = !task.done && task.due !== null && task.due < today;
  const rep = repeatOf(task);
  return (
    <li className={`row task${task.done ? ' done' : ''}`}>
      <button type="button" className={`check${task.done ? ' on' : ''}`} onClick={onToggle} aria-label={task.done ? `Reabrir "${task.title}"` : `Concluir "${task.title}"`} aria-pressed={task.done}>
        {task.done && <Icon name="check" size={14} />}
      </button>
      <div className="row-body">
        <span className="row-title">{task.title}</span>
        <span className="row-meta">
          {task.due && <Pill tone={overdue ? 'red' : task.due === today ? 'orange' : 'gray'}>{relativeDay(task.due)}</Pill>}
          {task.remind && task.due && !task.done && <span aria-label="Com lembrete">🔔</span>}
          {rep && <span className="task-repeat"><Icon name="repeat" size={13} /> {rep.freq === 'ano' ? 'Todo ano' : repeatText(rep.freq, rep.start)}</span>}
          {task.priority === 'alta' && <Pill tone="red">Alta</Pill>}
          {task.tag && <span>#{task.tag}</span>}
        </span>
      </div>
      {onEdit && <IconButton icon="edit" label="Editar" onClick={onEdit} />}
    </li>
  );
}

export function TasksPanel({ filter, onEdit, mes }: { filter: TodoFilter; onEdit: (t: Task) => void; mes?: string }) {
  const { data, update } = useStore();
  const check = useCheckTask();
  const today = todayISO();
  const all = useMemo(() => (mes ? todosDoMes(allTodos(data), mes, today) : allTodos(data)), [data, mes, today]);
  const visible = useMemo(() => filterTodos(all, filter, today), [all, filter, today]);
  // Com o mês (barra Fixa), excluir vale só para as que estão à vista.
  const concluidas = new Set(all.filter((t) => t.source === 'tarefa' && t.done).map((t) => t.itemId));
  const doneCount = concluidas.size;

  return (
    <>
      <section className="card">
        {visible.length === 0 ? (
          <Empty>{mes ? (filter === 'concluidas' ? 'Nenhuma tarefa concluída neste mês.' : 'Nenhuma tarefa por aqui neste mês.') : all.length === 0 ? 'Nenhuma tarefa ainda.' : 'Nada por aqui.'}</Empty>
        ) : (
          <ul className="duas list">
            {visible.map((it) => {
              if (it.source === 'tarefa') {
                const t = data.tasks.find((x) => x.id === it.itemId)!;
                return <TaskItem key={it.key} task={t} onToggle={() => check(t)} onEdit={() => onEdit(t)} />;
              }
              return <TodoRow key={it.key} item={it} onToggle={() => update(toggleTodo(it))} />;
            })}
          </ul>
        )}
        {filter === 'concluidas' && doneCount > 0 && (
          <button
            type="button"
            className="btn small ghost red"
            style={{ marginTop: 8 }}
            onClick={async () => (await ask(doneCount === 1 ? 'Excluir a tarefa concluída?' : `Excluir as ${doneCount} tarefas concluídas${mes ? ' deste mês' : ''}?`, { text: 'Combinados, entregas e passos continuam na origem.' })) && update((d) => ({ ...d, tasks: d.tasks.filter((t) => !concluidas.has(t.id)) }))}
          >
            Excluir tarefas concluídas
          </button>
        )}
      </section>
    </>
  );
}

/** Combinado, entrega ou passo: marcar marca na origem; tocar no texto abre a origem. */
function TodoRow({ item, onToggle }: { item: TodoItem; onToggle: () => void }) {
  const today = todayISO();
  const overdue = !item.done && item.due !== null && item.due < today;
  return (
    <li className={`row task${item.done ? ' done' : ''}`}>
      <button type="button" className={`check${item.done ? ' on' : ''}`} onClick={onToggle} aria-label={item.done ? `Reabrir "${item.title}"` : `Concluir "${item.title}"`} aria-pressed={item.done}>
        {item.done && <Icon name="check" size={14} />}
      </button>
      <button type="button" className="row-body todo-open" onClick={() => go(item.to)} aria-label={`${item.title}: abrir ${SOURCE_LABEL[item.source].toLowerCase()} ${item.from}`}>
        <span className="row-title">{item.title}</span>
        <span className="row-meta">
          <Pill tone="blue">{SOURCE_LABEL[item.source]}</Pill>
          {item.due && <Pill tone={overdue ? 'red' : item.due === today ? 'orange' : 'gray'}>{relativeDay(item.due)}</Pill>}
          <span>{item.from}</span>
        </span>
      </button>
      <span className="todo-go" aria-hidden><Icon name="right" size={16} /></span>
    </li>
  );
}

export function TaskForm({ task, defaultDue, preset, onClose }: { task?: Task; defaultDue?: string; preset?: { title: string; due: string | null; repeat?: RepeatFreq; from?: string }; onClose: () => void }) {
  const { data, update } = useStore();
  const [title, setTitle] = useState(task?.title ?? preset?.title ?? '');
  const [remind, setRemind] = useState(task?.remind === true);
  const [due, setDue] = useState(task?.due ?? preset?.due ?? defaultDue ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'media');
  const [tag, setTag] = useState(task?.tag ?? '');
  const [notes, setNotes] = useState(task?.notes ?? '');
  // 4C: objetivo grande de que a tarefa faz parte. Se ele não está à vista (excluído ou com PIN), a ligação fica como estava.
  const [goalId, setGoalId] = useState(task?.goalId ?? '');
  const locked = useLocked();
  const goals = isHidden(data, 'objetivos') || locked.includes('objetivos') ? [] : goalChoices(data, goalId);
  const from = task ? task.from : preset?.from;
  // M77: repetir. A concluída e a tarefa da rotina não mostram o campo.
  const rep = repeatOf(task);
  const showRepeat = canRepeat(task) && !task?.done;
  const [freq, setFreq] = useState<RepeatFreq | 'nao'>(rep?.freq ?? preset?.repeat ?? 'nao');
  const [ends, setEnds] = useState(Boolean(rep?.until));
  const [until, setUntil] = useState(rep?.until ?? '');
  // A mudança do prazo (ou a exclusão) vale só desta vez ou para as próximas também?
  const pop = useMenuList<'save' | 'delete'>();
  const rule = showRepeat && due && freq !== 'nao' ? { freq, until: ends && until ? until : null } : null;
  // Mesmo ritmo: a conta segue do dia combinado, mesmo com o prazo desta mudado.
  const same = rep && freq === rep.freq ? rep : null;
  const badUntil = Boolean(rule) && ends && (!until || until < (same && same.day < due ? same.day : due));
  const ready = Boolean(title.trim()) && !badUntil;
  const skipTo = rep ? nextDay(rep, todayISO(), task!.due) : null;
  const backTo = same ? nextDay({ ...same, until: rule?.until ?? null }, todayISO(), due || null) : null;

  function save(at: HTMLElement, scope?: EventScope) {
    if (!ready) return;
    // O prazo mudou (e não foi para voltar ao dia combinado): só desta vez ou para as próximas também?
    if (rule && same && due !== task!.due && due !== same.day && !scope) return pop.open(at, 'save');
    const repeat = showRepeat ? repeatFor(rep, rule, due, scope) : task?.repeat;
    update(
      upsert('tasks', keepRoutineLink({
        // Editar guarda o que a janela não mostra (ex.: `origin`, a ligação com o bloco da rotina).
        ...task,
        id: task?.id ?? uid(),
        title: title.trim(),
        notes: notes.trim(),
        due: due || null,
        priority,
        tag: tag.trim().replace(/^#/, ''),
        done: task?.done ?? false,
        doneAt: task?.doneAt ?? null,
        createdAt: task?.createdAt ?? new Date().toISOString(),
        remind: remind && Boolean(due),
        ...(from ? { from } : {}),
        goalId: goalId || undefined,
        ...(repeat || task?.repeat !== undefined ? { repeat } : {}),
      })),
    );
    if (!task && from) notify('Tarefa criada', 'Está em Agenda › Tarefas.');
    onClose();
  }

  /** Resposta de "Só desta vez" ou "Esta e as próximas". */
  function apply(scope: EventScope) {
    if (!task || !pop.menu) return;
    pop.close();
    if (pop.menu.view === 'save') return save(pop.menu.at, scope);
    update(scope === 'one' ? (d) => skipTask(d, task.id) : remove('tasks', task.id));
    onClose();
  }

  return (
    <Sheet
      size="two"
      title={task ? 'Editar tarefa' : 'Nova tarefa'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {task && (
            <button type="button" className="btn danger" onClick={async (e) => { if (skipTo) pop.open(e.currentTarget, 'delete'); else if (await ask(`Excluir "${task.title}"?`)) { update(remove('tasks', task.id)); onClose(); } }}>
              <Icon name="trash" size={18} /> Excluir
            </button>
          )}
          <button type="button" className="btn primary" disabled={!ready} onClick={(e) => save(e.currentTarget)}>
            Salvar tarefa
          </button>
        </div>
      }
    >
      {!task && !preset && (
        <EscrevaRapido
          repete
          exemplo="pagar a internet todo dia 5"
          onRead={(r) => {
            setTitle(r.title);
            setDue(r.date ?? defaultDue ?? (r.repeat ? todayISO() : ''));
            setFreq(r.repeat ?? 'nao');
          }}
        />
      )}
      {task && <VeioDe from={from} onLeave={onClose} />}
      <div className="sheet-cols">
      <div className="sheet-col">
      <Field label="O que precisa ser feito?">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Renovar documento" />
      </Field>
      <Field label="Prazo" hint="Tarefas com prazo aparecem na agenda e no Início.">
        <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      {showRepeat && (
        <div className="field">
          <span className="field-label">Repetir</span>
          {due ? <Chips label="Repetir" options={[{ value: 'nao' as const, label: 'Não repete' }, ...FREQS]} value={freq} onChange={setFreq} /> : <span className="field-hint">Escolha um prazo para a tarefa se repetir.</span>}
          {rule && <span className="field-hint">{repeatText(rule.freq, same ? same.start : due)}. Ao concluir, a próxima aparece sozinha.</span>}
        </div>
      )}
      {rule && (
        <div className="field">
          <span className="field-label">Termina</span>
          <Chips label="Termina" options={[{ value: 'nunca', label: 'Nunca' }, { value: 'data', label: 'Em uma data' }]} value={ends ? 'data' : 'nunca'} onChange={(v) => setEnds(v === 'data')} />
          {ends && <input type="date" className="input" aria-label="Termina em" min={due} value={until} onChange={(e) => setUntil(e.target.value)} />}
          {ends && <span className="field-hint">{badUntil ? (until ? 'Escolha uma data depois do prazo.' : 'Escolha a data do último dia.') : untilText({ freq: rule.freq, until }, same ? same.day : due)}</span>}
        </div>
      )}
      <RemindToggle checked={remind} onChange={setRemind} google={data.settings.googleCalendar.on} hint="às 9h do prazo" disabled={due ? undefined : '(escolha um prazo para ligar)'} />
      <div className="field">
        <span className="field-label">Prioridade</span>
        <Chips label="Prioridade" value={priority} onChange={setPriority} options={(['alta', 'media', 'baixa'] as Priority[]).map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))} />
      </div>
      </div>
      <div className="sheet-col">
      {goals.length > 0 && (
        <SelectField label="Faz parte de (opcional)" hint="A tarefa aparece no objetivo grande, sem mudar o progresso dele." value={goalId} onChange={setGoalId} options={[{ value: '', label: 'Nenhum objetivo' }, ...goals.map((g) => ({ value: g.id, label: g.title }))]} />
      )}
      <Field label="Etiqueta (opcional)">
        <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Ex.: casa, trabalho" />
      </Field>
      <Field label="Observações (opcional)">
        <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      </div>
      </div>
      {pop.menu && task && rep && (
        <EscopoMenu
          at={pop.menu.at}
          excluir={pop.menu.view === 'delete'}
          mudar="O prazo novo vale para"
          opts={pop.menu.view === 'delete' ? taskDeleteScopes(skipTo!) : taskDueScopes(backTo, rep.freq, due)}
          onPick={apply}
          onClose={pop.dismiss}
        />
      )}
    </Sheet>
  );
}

/** Agenda › Tarefas: a lista do que fazer. Na barra Fixa é uma aba, com o mês da Agenda (`mes`); na Dinâmica, uma tela da barra. */
export function TarefasPage({ route, mes }: ViewProps & { mes?: string }) {
  const [form, setForm] = useState<Task | 'new' | null>(null);
  const today = todayISO();
  const atual = monthKey(today);
  // Mês que já passou abre nas concluídas; a ficha escolhida vale até trocar de mês.
  const [escolha, setEscolha] = useState<{ mes?: string; filtro: TodoFilter } | null>(null);
  const filter: TodoFilter = escolha && escolha.mes === mes ? escolha.filtro : mes && mes < atual ? 'concluidas' : 'pendentes';
  useSubAction(route, 'tarefas', { nova: () => setForm('new') });
  const { data } = useStore();
  useEditLink(route, 'tarefas', (id) => {
    const t = data.tasks.find((x) => x.id === id);
    if (t) setForm(t);
  });
  const counts = useMemo(() => {
    const all = mes ? todosDoMes(allTodos(data), mes, today) : allTodos(data);
    return { pendentes: filterTodos(all, 'pendentes', today).length, hoje: filterTodos(all, 'hoje', today).length, concluidas: filterTodos(all, 'concluidas', today).length };
  }, [data, mes, today]);
  // E47: os três são filtros da mesma lista, então são fichas (com quantas tarefas há em cada).
  const options: { value: TodoFilter; label: string; count: number }[] = [
    { value: 'pendentes', label: 'Pendentes', count: counts.pendentes },
    { value: 'hoje', label: 'Hoje e atrasadas', count: counts.hoje },
    { value: 'concluidas', label: 'Concluídas', count: counts.concluidas },
  ];
  // Fora do mês atual não há "hoje".
  const fichas = <Chips<TodoFilter> filter label="Filtro" value={filter} onChange={(filtro) => setEscolha({ mes, filtro })} options={mes && mes !== atual ? options.filter((o) => o.value !== 'hoje') : options} />;
  return (
    <>
      {mes ? fichas : <PageHeader title="Tarefas" tabs={fichas} />}
      <TasksPanel filter={filter} onEdit={(t) => setForm(t)} mes={mes} />
      {form && <TaskForm task={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </>
  );
}
