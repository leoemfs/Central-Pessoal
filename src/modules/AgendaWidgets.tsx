import { useEffect, useMemo, useState } from 'react';
import { useStore } from '../store';
import { go } from '../router';
import { dayTasks, eventsOn, eventWhen, finishTask, nextEvent, quickEvent, quickTask, removeById, reopenTask, taskWhen, todayAndTomorrow, upcomingTasks } from '../agendaWidgets';
import { agendaMonth, agendaWeek, type AgendaView } from '../widgets';
import { formatMonth, fromISO, monthKey, pad, todayISO, uid, WEEKDAYS } from '../utils';
import { repeatText } from '../repete';
import { nextText } from '../repeteTarefa';
import { EscrevaRapido } from '../EscrevaRapido';
import { Field, notify, RemindToggle, Sheet } from '../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';
import type { AppData, CalendarEvent, RepeatFreq, Task } from '../types';

/**
 * E81, módulo 2: widgets da Agenda no Início, cada um com o seu P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf).
 * - Próximo e hoje (era "Compromissos"): o próximo compromisso com "em 4 h"; G com hoje, tarefas de hoje e amanhã. + Tarefa e + Compromisso.
 * - Tarefas: ✓ em cada uma (a mesma regra do "Feita" do sino: o aviso some), sempre com Desfazer; + Tarefa.
 * - Semana · Mês: tocar num dia escolhe o dia; + Compromisso entra nele.
 */
type Z = 'P' | 'M' | 'G';

/** Hora de agora ("HH:MM"), que anda sozinha a cada minuto (o "em 4 h" e o que já passou). */
function useNowHM(): string {
  const read = () => {
    const n = new Date();
    return `${pad(n.getHours())}:${pad(n.getMinutes())}`;
  };
  const [hm, setHm] = useState(read);
  useEffect(() => {
    const t = window.setInterval(() => setHm(read()), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return hm;
}

const evLine = (e: CalendarEvent) => (e.time ? `${e.time} ${e.title}` : e.title);
const dayName = (date: string) => `${WEEKDAYS[fromISO(date).getDay()]} ${Number(date.slice(8, 10))}`;

/** ✓ numa tarefa, com Desfazer. */
function useFinish() {
  const { update } = useStore();
  return (t: Task) => {
    const next = nextText(t);
    update((d) => finishTask(d, t.id));
    notify('Tarefa feita', next ? `${t.title} · ${next.charAt(0).toLowerCase()}${next.slice(1)}` : t.title, { action: { label: 'Desfazer', fn: () => update((d) => reopenTask(d, t.id)) } });
  };
}

// ---------- Próximo e hoje ----------

export function NextTodayWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const hm = useNowHM();
  const finish = useFinish();
  const next = useMemo(() => nextEvent(data, today, hm), [data, today, hm]);
  const days = useMemo(() => todayAndTomorrow(data, today, hm), [data, today, hm]);
  const tasks = useMemo(() => dayTasks(data, today), [data, today]);
  const [sheet, setSheet] = useState<'tarefa' | 'compromisso' | null>(null);
  const sheets = (
    <>
      {sheet === 'tarefa' && <QuickTaskSheet onClose={() => setSheet(null)} />}
      {sheet === 'compromisso' && <QuickEventSheet date={today} onClose={() => setSheet(null)} />}
    </>
  );

  if (size !== 'G') {
    const when = next ? eventWhen(next, today, hm) : '';
    return (
      <W to="agenda" label="Próximo e hoje" size={size}>
        <WHead right={size === 'M' && next ? when : undefined}>{size === 'P' ? 'PRÓXIMO' : 'AGENDA · PRÓXIMO'}</WHead>
        {next ? (
          <>
            <div className="wd-title">{evLine(next)}</div>
            <WMeta>
              {size === 'P'
                ? when
                : [next.date !== today ? dayName(next.date) : null, tasks.open.length ? `${tasks.open.length} tarefa${tasks.open.length > 1 ? 's' : ''} para hoje` : null].filter(Boolean).join(' · ') || next.location || 'Nada mais hoje'}
            </WMeta>
          </>
        ) : (
          <>
            <WBig>Livre</WBig>
            <WMeta>Nenhum compromisso marcado</WMeta>
          </>
        )}
        <WBtns
          items={[
            { label: '+ Tarefa', onClick: () => setSheet('tarefa') },
            ...(size === 'M' ? [{ label: 'Ver dia', onClick: () => go('agenda/hoje') }] : []),
          ]}
        />
        {sheets}
      </W>
    );
  }

  // G: hoje (o que não passou), tarefas de hoje com ✓ e amanhã, até 6 linhas.
  const evToday = days.today.slice(0, 3);
  const tk = tasks.open.slice(0, Math.max(1, 5 - evToday.length));
  const room = 6 - evToday.length - tk.length;
  const evTomorrow = days.tomorrow.slice(0, Math.max(0, room));
  return (
    <W to="agenda" label="Próximo e hoje" size="G">
      <WHead right={days.today.length > evToday.length ? `${days.today.length} hoje` : undefined}>AGENDA · HOJE</WHead>
      <div className="wd-list">
        {evToday.length === 0 && <WMeta>Nenhum compromisso pelo resto do dia</WMeta>}
        {evToday.map((e) => (
          <WRow key={e.id} detail={eventWhen(e, today, hm)}>
            {evLine(e)}
          </WRow>
        ))}
        {tk.map((t) => (
          <WRow key={t.id} alert={t.due! < today} detail={taskWhen(t.due!, today)} action={<WSmallBtn label={`Feita: ${t.title}`} onClick={() => finish(t)}>✓</WSmallBtn>}>
            {t.title}
          </WRow>
        ))}
      </div>
      {evTomorrow.length > 0 && (
        <>
          <WHead>AMANHÃ</WHead>
          <div className="wd-list">
            {evTomorrow.map((e) => (
              <WRow key={e.id} detail={e.time || 'dia todo'}>
                {e.title}
              </WRow>
            ))}
          </div>
        </>
      )}
      <WBtns
        items={[
          { label: '+ Tarefa', onClick: () => setSheet('tarefa') },
          { label: '+ Compromisso', onClick: () => setSheet('compromisso') },
        ]}
      />
      {sheets}
    </W>
  );
}

// ---------- Tarefas ----------

export function TasksWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const finish = useFinish();
  const day = useMemo(() => dayTasks(data, today), [data, today]);
  const soon = useMemo(() => (size === 'G' ? upcomingTasks(data, today) : []), [data, today, size]);
  const [sheet, setSheet] = useState(false);
  const add = <WBtns items={[{ label: '+ Tarefa', onClick: () => setSheet(true) }]} />;
  const form = sheet && <QuickTaskSheet onClose={() => setSheet(false)} />;
  const count = day.total ? `${day.done} de ${day.total}` : undefined;

  if (size === 'P') {
    const t = day.open[0];
    return (
      <W to="tarefas" label="Tarefas" size="P">
        <WHead right={count}>TAREFAS</WHead>
        {t ? (
          <>
            <div className="wd-title">{t.title}</div>
            <WMeta>
              <span className={t.due! < today ? 'red' : ''}>{taskWhen(t.due!, today)}</span>
            </WMeta>
            <WBtns items={[{ label: '✓ Feita', onClick: () => finish(t) }]} />
          </>
        ) : (
          <>
            <WBig>Tudo feito</WBig>
            <WMeta>{day.total ? 'As de hoje estão prontas' : 'Nada para hoje'}</WMeta>
            {add}
          </>
        )}
        {form}
      </W>
    );
  }

  if (size === 'M') {
    // Fichas: tocar marca ✓ (com Desfazer); tocar numa feita reabre.
    const chips = [...day.open, ...day.doneToday];
    const shown = chips.slice(0, 4);
    return (
      <W to="tarefas" label="Tarefas" size="M">
        <WHead right={count}>TAREFAS DE HOJE</WHead>
        {chips.length === 0 ? (
          <>
            <WBig>Tudo feito</WBig>
            <WMeta>Nada para hoje</WMeta>
          </>
        ) : (
          <div className="wd-chips">
            {shown.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`${t.done ? 'on' : ''}${!t.done && t.due! < today ? ' late' : ''}`}
                aria-pressed={t.done}
                onClick={() => (t.done ? update((d) => reopenTask(d, t.id)) : finish(t))}
              >
                {t.done ? '✓' : '○'} {t.title}
              </button>
            ))}
            {chips.length > shown.length && <span className="wd-meta">+{chips.length - shown.length}</span>}
          </div>
        )}
        {add}
        {form}
      </W>
    );
  }

  const rows = soon.slice(0, 5);
  return (
    <W to="tarefas" label="Tarefas" size="G">
      <WHead right={soon.length ? `${soon.length} aberta${soon.length > 1 ? 's' : ''}` : undefined}>TAREFAS</WHead>
      {rows.length === 0 ? (
        <>
          <WBig>Tudo feito</WBig>
          <WMeta>Nenhuma tarefa nos próximos 7 dias</WMeta>
        </>
      ) : (
        <div className="wd-list">
          {rows.map((t) => (
            <WRow key={t.id} alert={t.due! < today} detail={taskWhen(t.due!, today)} action={<WSmallBtn label={`Feita: ${t.title}`} onClick={() => finish(t)}>✓</WSmallBtn>}>
              {t.title}
            </WRow>
          ))}
          {soon.length > rows.length && <WMeta>e mais {soon.length - rows.length}</WMeta>}
        </div>
      )}
      {add}
      {form}
    </W>
  );
}

// ---------- Semana · Mês ----------

const setView = (d: AppData, v: AgendaView): AppData => ({ ...d, settings: { ...d.settings, notices: { ...d.settings.notices, agendaView: v } } });

export function CalendarWidget({ size }: { size: Z }) {
  const { data, update } = useStore();
  const today = todayISO();
  const hm = useNowHM();
  const [day, setDay] = useState(today);
  const [sheet, setSheet] = useState(false);
  const view: AgendaView = size === 'G' ? data.settings.notices.agendaView : 'semana';
  const month = monthKey(today);
  const cells = useMemo(() => (view === 'mes' ? agendaMonth(data.events, month) : agendaWeek(data.events, today)), [data.events, view, month, today]);
  const onDay = useMemo(() => eventsOn(data, day), [data, day]);
  const btn = <WBtns items={[{ label: '+ Compromisso', onClick: () => setSheet(true) }]} />;
  const form = sheet && <QuickEventSheet date={day} onClose={() => setSheet(false)} />;
  const dayLine = `${day === today ? 'Hoje' : dayName(day)} · ${onDay.length ? `${evLine(onDay[0])}${onDay.length > 1 ? ` e mais ${onDay.length - 1}` : ''}` : 'nada marcado'}`;

  if (size === 'P') {
    const n = eventsOn(data, today).length;
    const next = nextEvent(data, today, hm);
    return (
      <W to="agenda" label="Semana · Mês" size="P">
        <WHead>{`AGENDA · ${dayName(today).toUpperCase()}`}</WHead>
        <WBig>
          {n}
          <small> hoje</small>
        </WBig>
        <WMeta>{next ? `${next.date === today ? '' : `${dayName(next.date)} · `}${evLine(next)}` : 'Nada marcado'}</WMeta>
        {btn}
        {form}
      </W>
    );
  }

  return (
    <W to="agenda" label="Semana · Mês" size={size}>
      <WHead
        right={
          size === 'G' ? (
            <span className="wd-seg" role="group" aria-label="Semana ou mês">
              {(['semana', 'mes'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} className={view === v ? 'on' : ''} onClick={() => update((d) => setView(d, v))}>
                  {v === 'semana' ? 'Semana' : 'Mês'}
                </button>
              ))}
            </span>
          ) : undefined
        }
      >
        {view === 'mes' ? `AGENDA · ${formatMonth(month).toUpperCase()}` : 'AGENDA · SEMANA'}
      </WHead>
      <div className={`wd-cal ${view}`} role="grid" aria-label={view === 'mes' ? formatMonth(month) : 'Esta semana'}>
        {WEEKDAYS.map((w) => (
          <span key={w} className="wd-wd" role="columnheader">
            {w.slice(0, 1)}
          </span>
        ))}
        {cells.map((c) => (
          <button
            key={c.date}
            type="button"
            role="gridcell"
            aria-pressed={c.date === day}
            aria-label={`Dia ${Number(c.date.slice(8, 10))}: ${c.count} compromisso(s)`}
            className={`${c.date === today ? 'today' : ''}${c.date === day ? ' sel' : ''}${'out' in c && c.out ? ' out' : ''}`}
            onClick={() => setDay(c.date)}
          >
            <span>{Number(c.date.slice(8, 10))}</span>
            <i aria-hidden="true">{c.count > 0 ? '•'.repeat(Math.min(c.count, 3)) : ''}</i>
          </button>
        ))}
      </div>
      {size === 'G' && view === 'semana' ? (
        <div className="wd-list">
          <WHead>{day === today ? 'HOJE' : dayName(day).toUpperCase()}</WHead>
          {onDay.length === 0 && <WMeta>Nada marcado</WMeta>}
          {onDay.slice(0, 4).map((e) => (
            <WRow key={e.id} detail={e.time || 'dia todo'}>
              {e.title}
            </WRow>
          ))}
          {onDay.length > 4 && <WMeta>e mais {onDay.length - 4}</WMeta>}
        </div>
      ) : (
        <WMeta>{dayLine}</WMeta>
      )}
      {btn}
      {form}
    </W>
  );
}

// ---------- Folhas curtas ----------

/** + Tarefa: título e prazo (começa em hoje), com "Escreva do seu jeito" (E79). */
function QuickTaskSheet({ onClose }: { onClose: () => void }) {
  const { update } = useStore();
  const today = todayISO();
  const [title, setTitle] = useState('');
  const [due, setDue] = useState(today);
  // Só vem da frase: "pagar a internet todo dia 5".
  const [repeat, setRepeat] = useState<RepeatFreq | undefined>();
  const save = () => {
    if (!title.trim()) return;
    const id = uid();
    update((d) => quickTask(d, title, due || null, new Date(), id, repeat).data);
    notify(due === today ? 'Tarefa para hoje' : 'Tarefa criada', `${due && due !== today ? `${dayName(due)} · ` : ''}${title.trim()}`, { action: { label: 'Desfazer', fn: () => update((d) => removeById(d, 'tasks', id)) } });
    onClose();
  };
  return (
    <Sheet
      title="Nova tarefa"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!title.trim()} onClick={save}>
          Salvar
        </button>
      }
    >
      <EscrevaRapido
        repete
        exemplo="pagar a internet todo dia 5"
        onEnter={save}
        onRead={(r) => {
          setTitle(r.title);
          setDue(r.date ?? today);
          setRepeat(r.repeat);
        }}
      />
      <Field label="Título">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Ex.: Comprar presente" />
      </Field>
      <Field label="Prazo">
        <input type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
      </Field>
      {repeat && due && <p className="muted small">{repeatText(repeat, due)}. Ao concluir, a próxima aparece sozinha.</p>}
      <p className="muted small">Prioridade e detalhes em Tarefas.</p>
    </Sheet>
  );
}

/** + Compromisso: título e horário no dia escolhido (a data pode mudar), com "Escreva do seu jeito" (E79). */
function QuickEventSheet({ date: start, onClose }: { date: string; onClose: () => void }) {
  const { data, update } = useStore();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(start);
  const [time, setTime] = useState('');
  const [remind, setRemind] = useState(true);
  // Só vêm da frase: "academia toda segunda 7h", "dentista sexta 15h na clínica Sorriso".
  const [location, setLocation] = useState('');
  const [repeat, setRepeat] = useState<RepeatFreq | undefined>();
  const extra = [repeat && date ? repeatText(repeat, date) : '', location ? `Local: ${location}` : ''].filter(Boolean).join(' · ');
  const save = () => {
    if (!title.trim() || !date) return;
    const id = uid();
    update((d) => quickEvent(d, { title, date, time, remind, location, repeat }, id).data);
    notify('Compromisso marcado', `${dayName(date)}${time ? ` · ${time}` : ''} · ${title.trim()}`, { action: { label: 'Desfazer', fn: () => update((d) => removeById(d, 'events', id)) } });
    onClose();
  };
  return (
    <Sheet
      title="Novo compromisso"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!title.trim() || !date} onClick={save}>
          Salvar
        </button>
      }
    >
      <EscrevaRapido
        local
        exemplo="dentista sexta 15h"
        onEnter={save}
        onRead={(r) => {
          setTitle(r.title);
          setDate(r.date ?? start);
          setTime(r.time);
          setLocation(r.location);
          setRepeat(r.repeat);
        }}
      />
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
      {extra && <p className="muted small">{extra}</p>}
      <RemindToggle checked={remind} onChange={setRemind} google={data.settings.googleCalendar.on} hint={time ? '30 min antes' : 'às 9h do dia'} />
    </Sheet>
  );
}
