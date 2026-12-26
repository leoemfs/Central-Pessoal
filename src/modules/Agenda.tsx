import { useEffect, useMemo, useState } from 'react';
import { useSwipeMonth } from '../useSwipeMonth';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import { EscrevaRapido } from '../EscrevaRapido';
import { go, useEditLink, useSubAction } from '../router';
import { remove, upsert } from '../actions';
import { getInvoice, invoiceMonths } from '../finance';
import type { CalendarEvent, Task } from '../types';
import { addDays, addMonths, daysInMonth, formatDMY, formatLongDate, formatMonth, fromISO, monthKey, relativeDay, todayISO, uid, WEEKDAYS } from '../utils';
import { ask, Chips, Empty, Field, Icon, MonthNav, notify, PageHeader, Pill, RemindToggle, Sheet } from '../ui';
import { Cols } from '../Cols';
import { TaskForm } from './Tarefas';
import { VeioDe } from './VeioDe';
import { DaySheet } from './DaySheet';
import { usePageMenu } from '../PageMenu';
import { AgendaGuideCard, AgendaGuideSheet } from './AgendaGuia';
import { Avatar } from './Pessoas';
import { eventPeople, isLink, joinNames, locationLabel, mapUrl, newPerson, savePerson } from '../pessoas';
import { isHidden } from '../setup';
import type { Person, RepeatFreq } from '../types';
import { addRepeat, editRepeat, FREQS, materializeEvents, needsMore, oncePerSeries, removeRepeat, repeatText, ruleChanged, seriesOf, untilText, type EventScope } from '../repete';

export function sortEvents(a: CalendarEvent, b: CalendarEvent): number {
  return a.date.localeCompare(b.date) || (a.time || '00:00').localeCompare(b.time || '00:00');
}

export function EventItem({ ev, showDate, onClick }: { ev: CalendarEvent; showDate?: boolean; onClick?: () => void }) {
  const body = (
    <>
      <span className="event-time">{ev.time || 'Dia todo'}</span>
      <div className="row-body">
        <span className="row-title">{ev.title}</span>
        <span className="row-meta">
          {showDate && <Pill>{relativeDay(ev.date)}</Pill>}
          {ev.serie && <span className="event-repeat" role="img" aria-label="Repete"><Icon name="repeat" size={13} /></span>}
          {ev.origin?.startsWith('carreira/') && <Pill tone="blue">Carreira</Pill>}
          {ev.origin?.startsWith('saude/') && <Pill tone="green">Saúde</Pill>}
          {ev.origin?.startsWith('aniversarios/') && <Pill tone="green">Pessoas</Pill>}
          {ev.id.startsWith('nr-') && <Pill tone="gray">Notas</Pill>}
          {ev.origin?.startsWith('ciclos/semana/') && <Pill tone="blue">Estudos</Pill>}
          {ev.location && (
            <span
              role="link"
              tabIndex={0}
              className="event-map"
              aria-label={`Ver no mapa: ${locationLabel(ev.location)}`}
              onClick={(e) => { e.stopPropagation(); openMap(ev.location); }}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); openMap(ev.location); } }}
            >
              <Icon name="mapPin" size={13} /> {locationLabel(ev.location)}
            </span>
          )}
        </span>
        <EventPeopleLine ids={ev.people} />
      </div>
    </>
  );
  return <li>{onClick ? <button type="button" className="row" onClick={onClick}>{body}</button> : <div className="row">{body}</div>}</li>;
}

/** "Ver no mapa" (N17.7): abre o link colado ou busca o texto no Google Maps. */
export function openMap(location: string) {
  const url = mapUrl(location);
  if (url) window.open(url, '_blank', 'noopener');
}

/** Bolinhas e nomes das pessoas do compromisso (N17.7). */
function EventPeopleLine({ ids }: { ids?: string[] }) {
  const { data } = useStore();
  const folks = eventPeople(data.people, ids);
  if (!folks.length) return null;
  return (
    <span className="event-people">
      <span className="event-avs">{folks.slice(0, 3).map((p) => <Avatar key={p.id} p={p} />)}</span>
      {joinNames(folks.map((p) => p.name.trim()))}
    </span>
  );
}

interface DayBill {
  key: string;
  title: string;
  amount: number;
  paid: boolean;
  date: string;
}

/** Vencimentos (contas fora do cartão e faturas) por dia. */
function useBillsByDay(): Map<string, DayBill[]> {
  const { data } = useStore();
  return useMemo(() => {
    const m = new Map<string, DayBill[]>();
    const add = (b: DayBill) => m.set(b.date, [...(m.get(b.date) ?? []), b]);
    for (const e of data.expenses) if (!e.cardId) add({ key: e.id, title: e.description, amount: e.amount, paid: e.paidAt !== null, date: e.dueDate });
    for (const card of data.cards)
      for (const month of invoiceMonths(data, card.id)) {
        const inv = getInvoice(data, card, month);
        add({ key: `${card.id}:${month}`, title: `Fatura ${card.name}`, amount: inv.total, paid: inv.paidAt !== null, date: inv.dueDate });
      }
    return m;
  }, [data]);
}

export function Agenda({ route }: ViewProps) {
  const { data, update } = useStore();
  const today = todayISO();
  const [guide, setGuide] = useState(false);
  const guideOff = data.settings.guidesOff.includes('agenda');
  const [month, setMonth] = useState(monthKey(today));
  // E45: deslizar o calendário para o lado troca o mês.
  const calRef = useSwipeMonth(() => setMonth((x) => addMonths(x, -1)), () => setMonth((x) => addMonths(x, 1)));
  const [selected, setSelected] = useState(today);
  const [dayOpen, setDayOpen] = useState(false);
  const [eventForm, setEventForm] = useState<CalendarEvent | 'new' | null>(null);
  const [taskForm, setTaskForm] = useState<Task | 'new' | null>(null);
  const billsByDay = useBillsByDay();

  useSubAction(route, 'agenda', {
    // Endereços antigos: as tarefas ganharam tela própria na barra (N3).
    tarefas: () => setTimeout(() => go('tarefas'), 0),
    hoje: () => {
      setSelected(today);
      setMonth(monthKey(today));
      setDayOpen(true);
    },
    novo: () => setEventForm('new'),
    'nova-tarefa': () => go('tarefas/nova'),
    'novo-compromisso': () => setEventForm('new'),
  });
  useEditLink(route, 'agenda', (id) => {
    const ev = data.events.find((x) => x.id === id);
    if (ev) setEventForm(ev);
  });

  usePageMenu([
    { id: 'guia', label: 'Como usar Agenda', icon: 'info', run: () => setGuide(true) },
    guideOff && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'agenda'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'agenda') } })) },
  ]);

  const eventsByDay = useMemo(() => {
    const m = new Map<string, CalendarEvent[]>();
    for (const e of data.events) m.set(e.date, [...(m.get(e.date) ?? []), e]);
    for (const l of m.values()) l.sort(sortEvents);
    return m;
  }, [data.events]);
  const tasksByDay = useMemo(() => {
    const m = new Map<string, Task[]>();
    for (const t of data.tasks) if (t.due) m.set(t.due, [...(m.get(t.due) ?? []), t]);
    return m;
  }, [data.tasks]);

  const cells = useMemo(() => {
    const first = `${month}-01`;
    const offset = fromISO(first).getDay();
    const count = Math.ceil((offset + daysInMonth(month)) / 7) * 7;
    return Array.from({ length: count }, (_, i) => addDays(first, i - offset));
  }, [month]);

  function pick(day: string) {
    setSelected(day);
    if (monthKey(day) !== month) setMonth(monthKey(day));
  }

  const upcoming = oncePerSeries(data.events.filter((e) => e.date >= today).sort(sortEvents)).slice(0, 5);

  // M5: folhear para longe cria os próximos dias das repetições.
  useEffect(() => {
    if (needsMore(data, month, today)) update((d) => materializeEvents(d, today, month));
  }, [data, month, today, update]);

  return (
    <>
      <PageHeader
        title="Agenda"
        actions={<MonthNav label={formatMonth(month)} onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} pick={{ month, onPick: setMonth, onToday: () => pick(today) }} />}
      />

      <AgendaGuideCard />

        <Cols min={560}>
          <section className="card" ref={calRef}>
            <div className="calendar" role="grid" aria-label={formatMonth(month)}>
              {WEEKDAYS.map((w) => (
                <div key={w} className="cal-weekday" role="columnheader">
                  {w}
                </div>
              ))}
              {cells.map((d) => {
                const ev = (eventsByDay.get(d) ?? []).length;
                const tk = (tasksByDay.get(d) ?? []).filter((t) => !t.done).length;
                const bl = (billsByDay.get(d) ?? []).filter((b) => !b.paid).length;
                const cls = ['cal-day', monthKey(d) !== month && 'outside', d === today && 'today', d === selected && 'selected'].filter(Boolean).join(' ');
                return (
                  <button key={d} type="button" role="gridcell" className={cls} aria-selected={d === selected} onClick={() => { pick(d); setDayOpen(true); }} aria-label={`${formatLongDate(d)}: ${ev} compromisso(s), ${tk} tarefa(s), ${bl} conta(s)`}>
                    <span className="cal-num">{fromISO(d).getDate()}</span>
                    <span className="cal-marks">
                      {ev > 0 && <span className="mark-event" />}
                      {tk > 0 && <span className="mark-task" />}
                      {bl > 0 && <span className="mark-bill" />}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="legend">
              <span><i className="mark-event" /> Compromisso</span>
              <span><i className="mark-task" /> Tarefa</span>
              <span><i className="mark-bill" /> Conta a pagar</span>
            </div>
            <p className="muted small" style={{ marginTop: 6 }}>Toque num dia para ver tudo o que acontece nele.</p>
          </section>
          <section className="card">
            <div className="card-head">
              <h2>Próximos compromissos</h2>
            </div>
            {upcoming.length === 0 ? (
              <Empty>Nenhum compromisso marcado.</Empty>
            ) : (
              <ul className="list">
                {upcoming.map((e) => (
                  <EventItem key={e.id} ev={e} showDate onClick={() => (e.origin ? go(e.origin) : (pick(e.date), setEventForm(e)))} />
                ))}
              </ul>
            )}
          </section>
        </Cols>

      {guide && <AgendaGuideSheet onClose={() => setGuide(false)} />}
      {dayOpen && (
        <DaySheet
          day={selected}
          onClose={() => setDayOpen(false)}
          onAddEvent={() => setEventForm('new')}
          onAddTask={() => setTaskForm('new')}
          onEditEvent={(e) => (e.origin ? go(e.origin) : setEventForm(e))}
          onEditTask={(t) => setTaskForm(t)}
        />
      )}
      {eventForm && <EventForm event={eventForm === 'new' ? undefined : eventForm} defaultDate={selected} onClose={() => setEventForm(null)} onSaved={pick} />}
      {taskForm && <TaskForm task={taskForm === 'new' ? undefined : taskForm} defaultDue={selected} onClose={() => setTaskForm(null)} />}
    </>
  );
}

/** M5: a mudança (ou exclusão) num dia que se repete vale só para ele ou para os próximos também? */
function ScopeSheet({ title, text, day, onlyNext, onPick, onClose }: { title: string; text: string; day: string; onlyNext: boolean; onPick: (s: EventScope) => void; onClose: () => void }) {
  return (
    <Sheet title={title} onClose={onClose} footer={<div className="btn-row"><button type="button" className="btn" onClick={onClose}>Cancelar</button></div>}>
      <p className="muted">{text}</p>
      <div className="scope-opts">
        {!onlyNext && (
          <button type="button" className="btn soft" onClick={() => onPick('one')}>
            <span>Só este dia</span>
            <span className="muted small">{formatLongDate(day)}</span>
          </button>
        )}
        <button type="button" className="btn soft" onClick={() => onPick('next')}>
          <span>Este e os próximos</span>
          <span className="muted small">De {formatDMY(day)} em diante. Os dias antes ficam como estão.</span>
        </button>
      </div>
    </Sheet>
  );
}

export function EventForm({ event, defaultDate, preset, onClose, onSaved }: { event?: CalendarEvent; defaultDate: string; preset?: { title: string; date: string; time: string; location: string; repeat?: RepeatFreq; from?: string }; onClose: () => void; onSaved?: (date: string) => void }) {
  const { data, full, update } = useStore();
  const [remind, setRemind] = useState(event?.remind !== false);
  const [title, setTitle] = useState(event?.title ?? preset?.title ?? '');
  const [date, setDate] = useState(event?.date ?? preset?.date ?? defaultDate);
  const [time, setTime] = useState(event?.time ?? preset?.time ?? '');
  const [location, setLocation] = useState(event?.location ?? preset?.location ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [peopleIds, setPeopleIds] = useState<string[]>(event?.people ?? []);
  const [picking, setPicking] = useState(false);
  const from = event ? event.from : preset?.from;
  // M5: repetição. Compromisso criado por outro módulo ou por uma nota não repete por aqui.
  const serie = seriesOf(data, event);
  const canRepeat = !event || (!event.origin && !event.id.startsWith('nr-'));
  const [freq, setFreq] = useState<RepeatFreq | 'nao'>(serie?.freq ?? preset?.repeat ?? 'nao');
  const [ends, setEnds] = useState(Boolean(serie?.until));
  const [until, setUntil] = useState(serie?.until ?? '');
  const [asking, setAsking] = useState<'save' | 'delete' | null>(null);
  const rule = freq === 'nao' ? null : { freq, until: ends && until ? until : null };
  // A regra continua a contar do primeiro dia da série; se o dia ou o tipo mudar, conta do novo.
  const anchor = serie && event && freq === serie.freq && date === event.date ? serie.start : date;
  const badUntil = freq !== 'nao' && ends && (!until || until < date);
  const ready = Boolean(title.trim() && date) && !badUntil;
  const showPeople = !isHidden(data, 'pessoas');
  const chosen = eventPeople(data.people, peopleIds);

  function save() {
    if (!ready) return;
    if (serie) return setAsking('save');
    const people = peopleIds.filter((id) => full.people.some((p) => p.id === id));
    const f = { title: title.trim(), date, time, location: location.trim(), description: description.trim(), remind, people, ...(from ? { from } : {}) };
    // O avulso que passa a repetir dá lugar à série (o primeiro dia é ele mesmo).
    if (rule) update((d) => addRepeat(event ? remove('events', event.id)(d) : d, f, rule));
    else update(upsert('events', { ...(event ?? {}), id: event?.id ?? uid(), ...f }));
    if (!event && from) notify('Compromisso criado', 'Está na Agenda.');
    onSaved?.(date);
    onClose();
  }

  /** Resposta de "Só este dia" ou "Este e os próximos". */
  function apply(scope: EventScope) {
    if (!event) return;
    if (asking === 'delete') update((d) => removeRepeat(d, event.id, scope));
    else {
      const people = peopleIds.filter((id) => full.people.some((p) => p.id === id));
      update((d) => editRepeat(d, event.id, { title: title.trim(), date, time, location: location.trim(), description: description.trim(), remind, people, ...(from ? { from } : {}) }, rule, scope));
      onSaved?.(date);
    }
    onClose();
  }

  return (
    <Sheet
      size="two"
      title={event ? 'Editar compromisso' : 'Novo compromisso'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {event && (
            <button type="button" className="btn danger" onClick={async () => { if (serie) setAsking('delete'); else if (await ask(`Excluir "${event.title}"?`)) { update(remove('events', event.id)); onClose(); } }}>
              <Icon name="trash" size={18} /> Excluir
            </button>
          )}
          <button type="button" className="btn primary" disabled={!ready} onClick={save}>
            Salvar compromisso
          </button>
        </div>
      }
    >
      {!event && !preset && (
        <EscrevaRapido
          local
          exemplo="dentista sexta 15h"
          onRead={(r) => {
            setTitle(r.title);
            setDate(r.date ?? defaultDate);
            setTime(r.time);
            setLocation(r.location);
            setFreq(r.repeat ?? 'nao');
          }}
        />
      )}
      {event && <VeioDe from={from} onLeave={onClose} />}
      <div className="sheet-cols">
      <div className="sheet-col">
      <Field label="Título">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Dentista" />
      </Field>
      <div className="form-row">
        <Field label="Data">
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </Field>
        <Field label="Horário" hint="Vazio = dia todo">
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
        </Field>
      </div>
      {canRepeat && (
        <div className="field">
          <span className="field-label">Repetir</span>
          <Chips label="Repetir" options={[{ value: 'nao' as const, label: 'Não repete' }, ...FREQS]} value={freq} onChange={setFreq} />
          {freq !== 'nao' && date && <span className="field-hint">{repeatText(freq, anchor)}{time ? `, às ${time.replace(':', 'h').replace(/h00$/, 'h')}` : ', o dia todo'}</span>}
        </div>
      )}
      {canRepeat && freq !== 'nao' && (
        <div className="field">
          <span className="field-label">Termina</span>
          <Chips label="Termina" options={[{ value: 'nunca', label: 'Nunca' }, { value: 'data', label: 'Em uma data' }]} value={ends ? 'data' : 'nunca'} onChange={(v) => setEnds(v === 'data')} />
          {ends && <input type="date" className="input" aria-label="Termina em" min={date} value={until} onChange={(e) => setUntil(e.target.value)} />}
          {ends && <span className="field-hint">{badUntil ? (until ? 'Escolha uma data depois do primeiro dia.' : 'Escolha a data do último dia.') : untilText({ freq, until }, anchor)}</span>}
        </div>
      )}
      <RemindToggle checked={remind} onChange={setRemind} google={data.settings.googleCalendar.on} hint={time ? '30 min antes' : 'às 9h do dia'} />
      </div>
      <div className="sheet-col">
      <Field label="Local (opcional)" hint="Endereço, nome do lugar ou link do Google Maps">
        <div className="loc-row">
          {isLink(location) ? (
            <span className="input loc-link">
              <Icon name="mapPin" size={16} /> <span className="loc-link-text">{locationLabel(location)}</span>
              <button type="button" className="icon-btn" aria-label="Tirar o link" onClick={() => setLocation('')}><Icon name="x" size={16} /></button>
            </span>
          ) : (
            <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Ex.: Auditório da faculdade" />
          )}
          {location.trim() && (
            <button type="button" className="btn soft loc-map" onClick={() => openMap(location)}>
              <Icon name="mapPin" size={16} /> Ver no mapa
            </button>
          )}
        </div>
      </Field>
      {showPeople && (
        <button type="button" className="row people-btn" onClick={() => setPicking(true)}>
          <Icon name="people" size={20} />
          <span className="row-body">
            <span className="row-title">Pessoas</span>
            <span className="row-meta">{chosen.length ? joinNames(chosen.map((p) => p.name.trim())) : 'Quem vai estar com você (opcional)'}</span>
          </span>
          {chosen.length > 0 && <span className="event-avs">{chosen.slice(0, 3).map((p) => <Avatar key={p.id} p={p} />)}</span>}
          <Icon name="right" size={18} />
        </button>
      )}
      <Field label="Descrição (opcional)">
        <textarea className="input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      </div>
      </div>
      {picking && <PeoplePicker ids={peopleIds} onClose={() => setPicking(false)} onDone={(ids) => { setPeopleIds(ids); setPicking(false); }} />}
      {asking && event && serie && (
        <ScopeSheet
          title={asking === 'delete' ? `Excluir "${event.title}"?` : `Mudar "${event.title}"`}
          text={`Este compromisso se repete: ${repeatText(serie.freq, serie.start).toLowerCase()}. ${asking === 'delete' ? 'Excluir:' : 'A mudança vale para:'}`}
          day={event.date}
          onlyNext={asking === 'save' && ruleChanged(serie, rule)}
          onPick={apply}
          onClose={() => setAsking(null)}
        />
      )}
    </Sheet>
  );
}

/** Escolher as pessoas do compromisso (N17.7): lista com busca, marcar várias e "Pessoa nova". */
function PeoplePicker({ ids, onClose, onDone }: { ids: string[]; onClose: () => void; onDone: (ids: string[]) => void }) {
  const { data, update } = useStore();
  const [sel, setSel] = useState<string[]>(ids);
  const [q, setQ] = useState('');
  const [newName, setNewName] = useState('');
  const all = [...data.people].filter((p) => p.name.trim()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const term = q.trim().toLowerCase();
  const list = term ? all.filter((p) => [p.name, p.relation].some((t) => t.toLowerCase().includes(term))) : all;
  const toggle = (id: string) => setSel((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

  function addNew() {
    const name = newName.trim();
    if (!name) return;
    const p: Person = { ...newPerson(), name };
    update(savePerson(p));
    setSel((cur) => [...cur, p.id]);
    setNewName('');
    setQ('');
  }

  return (
    <Sheet
      title="Pessoas"
      badge={sel.length > 0 && <span className="muted small">{sel.length === 1 ? '1 marcada' : `${sel.length} marcadas`}</span>}
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={() => onDone(sel)}>Pronto</button>}
    >
      {all.length > 6 && (
        <input className="input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar pessoa" aria-label="Buscar pessoa" style={{ marginBottom: 8 }} />
      )}
      {all.length === 0 && <p className="muted small">Sua lista de Pessoas está vazia. Escreva um nome abaixo para começar.</p>}
      <ul className="list pick-people">
        {list.map((p) => {
          const on = sel.includes(p.id);
          return (
            <li key={p.id}>
              <button type="button" className="row" role="checkbox" aria-checked={on} onClick={() => toggle(p.id)}>
                <Avatar p={p} />
                <span className="row-body">
                  <span className="row-title">{p.name}</span>
                  {p.relation && <span className="row-meta">{p.relation}</span>}
                </span>
                <span className={`check${on ? ' on' : ''}`} aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="loc-row" style={{ marginTop: 10 }}>
        <input className="input" value={newName} maxLength={80} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addNew()} placeholder="Pessoa nova" aria-label="Nome da pessoa nova" />
        <button type="button" className="btn soft" disabled={!newName.trim()} onClick={addNew}><Icon name="plus" size={16} /> Adicionar</button>
      </div>
    </Sheet>
  );
}
