import { useMemo, useState } from 'react';
import { useStore } from '../store';
import { EscrevaRapido } from '../EscrevaRapido';
import { remove, upsert } from '../actions';
import type { Priority, Task } from '../types';
import { relativeDay, todayISO, uid } from '../utils';
import { allTodos, filterTodos, SOURCE_LABEL, toggleTodo, type TodoFilter, type TodoItem } from '../afazeres';
import { goalChoices } from '../grandes';
import { isHidden } from '../setup';
import { useLocked } from '../Cadeado';
import { VeioDe } from './VeioDe';
import { keepRoutineLink } from '../rotinaAgenda';
import { go, useEditLink, useSubAction } from '../router';
import type { ViewProps } from '../App';
import { ask, Chips, Empty, Field, Icon, IconButton, notify, PageHeader, Pill, RemindToggle, Sheet } from '../ui';

const PRIORITY_LABEL: Record<Priority, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

export function TaskItem({ task, onToggle, onEdit }: { task: Task; onToggle: () => void; onEdit?: () => void }) {
  const today = todayISO();
  const overdue = !task.done && task.due !== null && task.due < today;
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
          {task.priority === 'alta' && <Pill tone="red">Alta</Pill>}
          {task.tag && <span>#{task.tag}</span>}
        </span>
      </div>
      {onEdit && <IconButton icon="edit" label="Editar" onClick={onEdit} />}
    </li>
  );
}

export function TasksPanel({ filter, onEdit }: { filter: TodoFilter; onEdit: (t: Task) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const all = useMemo(() => allTodos(data), [data]);
  const visible = useMemo(() => filterTodos(all, filter, today), [all, filter, today]);
  const doneCount = data.tasks.filter((t) => t.done).length;

  return (
    <>
      <section className="card">
        {visible.length === 0 ? (
          <Empty>{all.length === 0 ? 'Nenhuma tarefa ainda.' : 'Nada por aqui.'}</Empty>
        ) : (
          <ul className="duas list">
            {visible.map((it) => {
              if (it.source === 'tarefa') {
                const t = data.tasks.find((x) => x.id === it.itemId)!;
                return <TaskItem key={it.key} task={t} onToggle={() => update(toggleTodo(it))} onEdit={() => onEdit(t)} />;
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
            onClick={async () => (await ask(doneCount === 1 ? 'Excluir a tarefa concluída?' : `Excluir as ${doneCount} tarefas concluídas?`, { text: 'Combinados, entregas e passos continuam na origem.' })) && update((d) => ({ ...d, tasks: d.tasks.filter((t) => !t.done) }))}
          >
            Limpar tarefas concluídas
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

export function TaskForm({ task, defaultDue, preset, onClose }: { task?: Task; defaultDue?: string; preset?: { title: string; due: string | null; from?: string }; onClose: () => void }) {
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

  function save() {
    if (!title.trim()) return;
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
      })),
    );
    if (!task && from) notify('Tarefa criada', 'Está em Agenda › Tarefas.');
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
            <button type="button" className="btn danger" onClick={async () => { if (await ask(`Excluir "${task.title}"?`)) { update(remove('tasks', task.id)); onClose(); } }}>
              <Icon name="trash" size={18} /> Excluir
            </button>
          )}
          <button type="button" className="btn primary" disabled={!title.trim()} onClick={save}>
            Salvar tarefa
          </button>
        </div>
      }
    >
      {!task && !preset && (
        <EscrevaRapido
          exemplo="pagar a internet sexta"
          onRead={(r) => {
            setTitle(r.title);
            setDue(r.date ?? defaultDue ?? '');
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
      <RemindToggle checked={remind} onChange={setRemind} google={data.settings.googleCalendar.on} hint="às 9h do prazo" disabled={due ? undefined : '(escolha um prazo para ligar)'} />
      <div className="field">
        <span className="field-label">Prioridade</span>
        <Chips label="Prioridade" value={priority} onChange={setPriority} options={(['alta', 'media', 'baixa'] as Priority[]).map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))} />
      </div>
      </div>
      <div className="sheet-col">
      {goals.length > 0 && (
        <Field label="Faz parte de (opcional)" hint="A tarefa aparece no objetivo grande, sem mudar o progresso dele.">
          <select className="input" value={goals.some((g) => g.id === goalId) ? goalId : ''} onChange={(e) => setGoalId(e.target.value)}>
            <option value="">Nenhum objetivo</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>{g.title}</option>
            ))}
          </select>
        </Field>
      )}
      <Field label="Etiqueta (opcional)">
        <input className="input" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Ex.: casa, trabalho" />
      </Field>
      <Field label="Observações (opcional)">
        <textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      </div>
      </div>
    </Sheet>
  );
}

/** Agenda › Tarefas (barra de baixo, à esquerda da Agenda; N3): a lista do que fazer. */
export function TarefasPage({ route }: ViewProps) {
  const [form, setForm] = useState<Task | 'new' | null>(null);
  const [filter, setFilter] = useState<TodoFilter>('pendentes');
  useSubAction(route, 'tarefas', { nova: () => setForm('new') });
  const { data } = useStore();
  useEditLink(route, 'tarefas', (id) => {
    const t = data.tasks.find((x) => x.id === id);
    if (t) setForm(t);
  });
  const today = todayISO();
  const counts = useMemo(() => {
    const all = allTodos(data);
    return { pendentes: filterTodos(all, 'pendentes', today).length, hoje: filterTodos(all, 'hoje', today).length, concluidas: filterTodos(all, 'concluidas', today).length };
  }, [data, today]);
  return (
    <>
      {/* E47: os três são filtros da mesma lista, então são fichas (com quantas tarefas há em cada). */}
      <PageHeader
        title="Tarefas"
        tabs={
          <Chips<TodoFilter>
            filter
            label="Filtro"
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'pendentes', label: 'Pendentes', count: counts.pendentes },
              { value: 'hoje', label: 'Hoje e atrasadas', count: counts.hoje },
              { value: 'concluidas', label: 'Concluídas', count: counts.concluidas },
            ]}
          />
        }
      />
      <TasksPanel filter={filter} onEdit={(t) => setForm(t)} />
      {form && <TaskForm task={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </>
  );
}
