import { useEffect, useState } from 'react';
import { go } from '../../router';
import {
  defaultRoutine,
  DURATIONS,
  fillWeek,
  formatMinutes,
  lateSlots,
  lateToToday,
  newSlot,
  removeSlot,
  saveRoutine,
  setSlotDone,
  slotTitle,
  studyQueue,
  studyStreak,
  updateSlot,
  WEEK_SHORT,
  WEEKDAYS,
  weekSummary,
} from '../../cronograma';
import { setTopicStatus } from '../../estudos';
import type { StudyRoutine, StudySlot } from '../../types';
import { Field, Icon, notify, Sheet, Toggle } from '../../ui';
import { addDays, formatDMY, mondayOf, todayISO } from '../../utils';
import { useStudy } from './shared';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const dm = (d: string) => formatDMY(d).slice(0, 5);

/** Estudos › Ciclos › Semana (M48): o cronograma da semana escolhida. */
export function WeekTab({ monday }: { monday: string }) {
  const { study, lib, set } = useStudy();
  const today = todayISO();
  const [sheet, setSheet] = useState<{ kind: 'slot'; id: string } | { kind: 'move'; id: string } | { kind: 'add'; date: string } | { kind: 'routine' } | null>(null);
  const thisWeek = mondayOf(today);

  // A rotina monta a semana sozinha (esta e as próximas), uma vez por semana.
  useEffect(() => {
    if (study.schedule.routine && monday >= thisWeek && !study.schedule.filled.includes(monday)) set((s) => fillWeek(s, monday, today));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monday, study.schedule.routine]);

  const w = weekSummary(study, monday, today);
  const late = monday === thisWeek ? lateSlots(study, today).filter((x) => mondayOf(x.date) === monday) : [];
  const goal = w.goalMinutes;
  const pctDone = goal ? Math.min(100, (w.doneMinutes / goal) * 100) : 0;
  const pctPlan = goal ? Math.max(0, Math.min(100 - pctDone, (w.openMinutes / goal) * 100)) : 0;
  const streak = studyStreak(study, today);
  const slot = sheet && 'id' in sheet ? study.schedule.slots.find((x) => x.id === sheet.id) : undefined;
  const hasCycles = study.cycles.some((c) => !c.finishedAt);

  function toggleDone(x: StudySlot) {
    set((s) => setSlotDone(s, x.id, !x.done, today));
    if (!x.done) notify('Estudado!', x.topicId ? 'O tópico ficou concluído no ciclo.' : undefined);
  }

  return (
    <>
      <section className="card st-week-sum" data-full>
        <div className="st-week-top">
          <b className="tabular">{formatMinutes(w.doneMinutes)}</b>
          <span className="muted">{goal ? `de ${formatMinutes(goal)} na semana` : 'estudadas na semana'}</span>
          <button type="button" className="st-week-goal" onClick={() => setSheet({ kind: 'routine' })}>
            {goal ? `Meta: ${formatMinutes(goal)}` : 'Definir meta'}
          </button>
        </div>
        {goal > 0 && (
          <div className="st-week-bar" role="img" aria-label={`${formatMinutes(w.doneMinutes)} estudadas de ${formatMinutes(goal)}`}>
            <i className="d" style={{ width: `${pctDone}%` }} />
            <i className="p" style={{ width: `${pctPlan}%` }} />
          </div>
        )}
        <div className="st-week-dots">
          {w.days.map((d, i) => (
            <button
              key={d.date}
              type="button"
              className={`st-week-dot ${d.state}${d.date === today ? ' today' : ''}`}
              aria-label={`${WEEKDAYS[i]} ${dm(d.date)}: ${d.slots.length ? plural(d.slots.length, 'estudo', 'estudos') : 'livre'}`}
              onClick={() => document.getElementById(`st-day-${d.date}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            >
              <i>{d.slots.length || ''}</i>
              {WEEK_SHORT[i]}
            </button>
          ))}
        </div>
        <p className="muted small" style={{ margin: 0 }}>
          {plural(w.count, 'horário', 'horários')} · {plural(w.doneCount, 'feito', 'feitos')}
          {streak > 1 && ` · ${streak} semanas seguidas estudando`}
        </p>
      </section>

      {late.length > 0 && (
        <div className="st-week-late" role="status" data-full>
          <span>
            {late.length === 1 ? '1 estudo ficou para trás' : `${late.length} estudos ficaram para trás`}: {late.map((x) => slotTitle(study, lib, x).title).join(', ')}
          </span>
          <button type="button" onClick={() => (set((s) => lateToToday(s, today)), notify('Passados para hoje'))}>
            Passar para hoje
          </button>
        </div>
      )}

      {!study.schedule.routine && w.count === 0 && (
        <section className="card" data-full>
          <div className="st-empty">
            <p className="muted">
              {hasCycles
                ? 'Monte a sua rotina (dias, horário e duração) e o app distribui os próximos tópicos dos seus ciclos pela semana. Ou marque um estudo num dia, pelo "+ Estudar".'
                : 'Comece um ciclo na Biblioteca; depois, a rotina distribui os tópicos pela semana. Dá para marcar estudo livre também.'}
            </p>
            <button type="button" className="btn primary" onClick={() => setSheet({ kind: 'routine' })}>
              <Icon name="calendar" size={18} /> Montar minha rotina
            </button>
          </div>
        </section>
      )}

      {w.days.map((d, i) => {
        const past = d.date < today;
        return (
          <section key={d.date} id={`st-day-${d.date}`} className={`card st-day${d.date === today ? ' today' : ''}${past ? ' past' : ''}`}>
            <div className="st-day-head">
              <b>
                {WEEKDAYS[i]}
                {d.date === today && <span className="st-today"> · hoje</span>}
              </b>
              <small className="muted tabular">
                {dm(d.date)}
                {d.minutes > 0 && ` · ${formatMinutes(d.minutes)}`}
              </small>
            </div>
            <div className="st-day-body">
              {d.slots.map((x) => {
                const t = slotTitle(study, lib, x);
                return (
                  <div key={x.id} className={`st-slot${x.done ? ' done' : ''}${!x.done && past ? ' late' : ''}`}>
                    <span className="st-slot-time tabular">{x.time}</span>
                    <button type="button" className="st-slot-body" onClick={() => setSheet({ kind: 'slot', id: x.id })}>
                      <b>{t.title}</b>
                      <small>
                        {t.sub} · {formatMinutes(x.minutes)}
                        {x.byFocus && ' · pelo Foco'}
                        {x.agenda && <span className="pill blue st-slot-tag">Agenda</span>}
                      </small>
                    </button>
                    <button type="button" className={`check${x.done ? ' on' : ''}`} aria-pressed={x.done} aria-label={`Marcar como estudado: ${t.title}`} onClick={() => toggleDone(x)}>
                      {x.done && <Icon name="check" size={16} />}
                    </button>
                  </div>
                );
              })}
              {!d.slots.length && <p className="st-day-free muted small">{past ? 'Sem estudo.' : 'Dia livre.'}</p>}
              {!past && (
                <button type="button" className="link st-day-add" onClick={() => setSheet({ kind: 'add', date: d.date })}>
                  + Estudar
                </button>
              )}
            </div>
          </section>
        );
      })}

      <button type="button" className="btn soft block" onClick={() => setSheet({ kind: 'routine' })}>
        <Icon name="calendar" size={18} /> Minha rotina de estudos
      </button>

      <button type="button" className="fab" onClick={() => setSheet({ kind: 'add', date: monday <= today && today <= addDays(monday, 6) ? today : monday < today ? today : monday })} aria-label="Marcar um estudo">
        <Icon name="plus" size={26} />
      </button>

      {sheet?.kind === 'slot' && slot && <SlotSheet slot={slot} onClose={() => setSheet(null)} onMove={() => setSheet({ kind: 'move', id: slot.id })} />}
      {sheet?.kind === 'move' && slot && <MoveSheet slot={slot} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'add' && <AddSheet date={sheet.date} onClose={() => setSheet(null)} />}
      {sheet?.kind === 'routine' && <RoutineSheet onClose={() => setSheet(null)} />}
    </>
  );
}

function SlotSheet({ slot, onClose, onMove }: { slot: StudySlot; onClose: () => void; onMove: () => void }) {
  const { study, lib, set } = useStudy();
  const today = todayISO();
  const t = slotTitle(study, lib, slot);
  const cycle = study.cycles.find((c) => c.id === slot.cycleId);
  const topic = cycle?.topics.find((x) => x.id === slot.topicId);
  const page = slot.topicId ? study.notebooks.flatMap((n) => n.pages.filter((p) => p.topicId === slot.topicId).map((p) => ({ nb: n.id, page: p.id })))[0] : undefined;
  const opt = (icon: Parameters<typeof Icon>[0]['name'], label: string, run: () => void, extra = '') => (
    <button type="button" className={`row st-menu-row ${extra}`} onClick={run}>
      <Icon name={icon} size={20} />
      <span className="row-title">{label}</span>
    </button>
  );
  return (
    <Sheet title={t.title} onClose={onClose}>
      <p className="muted small" style={{ marginTop: 0 }}>
        {WEEKDAYS[(new Date(`${slot.date}T12:00`).getDay() + 6) % 7]}, {dm(slot.date)} · {slot.time} · {formatMinutes(slot.minutes)} · {t.sub}
      </p>
      <div className="list">
        {opt('check', slot.done ? 'Desmarcar' : 'Marcar como estudado', () => {
          set((s) => setSlotDone(s, slot.id, !slot.done, today));
          onClose();
          if (!slot.done) notify('Estudado!', slot.topicId ? 'O tópico ficou concluído no ciclo.' : undefined);
        })}
        {/* E79: o Foco marca o horário, mas não conclui o tópico. */}
        {slot.done && cycle && topic && topic.status !== 'feito' &&
          opt('cap', 'Concluir o tópico', () => {
            set((s) => ({ ...s, cycles: s.cycles.map((c) => (c.id === cycle.id ? setTopicStatus(c, topic.id, 'feito', today) : c)) }));
            onClose();
            notify('Tópico concluído', t.title);
          })}
        {(page || slot.cycleId) &&
          opt('note', page ? 'Abrir as anotações deste tópico' : 'Abrir o ciclo', () => {
            onClose();
            go(page ? `estudos/notebook/${page.nb}/${page.page}` : `ciclos/${slot.cycleId}`);
          })}
        {opt('calendar', 'Mudar dia ou horário', onMove)}
        {opt('calendarCheck', slot.agenda ? 'Tirar da Agenda' : 'Mostrar na Agenda', () => {
          set((s) => updateSlot(s, slot.id, { agenda: !slot.agenda }));
          onClose();
          notify(slot.agenda ? 'Saiu da Agenda' : 'Está na Agenda');
        })}
        {opt('x', slot.topicId ? 'Pular (o tópico volta para a fila)' : 'Tirar do cronograma', () => {
          set((s) => removeSlot(s, slot.id));
          onClose();
          notify(slot.topicId ? 'Pulado' : 'Tirado do cronograma', slot.topicId ? 'O tópico volta para a fila e entra no próximo horário que a rotina montar.' : undefined);
        }, 'st-danger')}
      </div>
      {slot.topicId && <p className="muted small">Marcar como estudado também conclui o tópico no ciclo.</p>}
    </Sheet>
  );
}

function DayPick({ value, onChange, monday }: { value: string; onChange: (d: string) => void; monday: string }) {
  return (
    <div className="st-days-pick" role="radiogroup" aria-label="Dia">
      {WEEK_SHORT.map((s, i) => {
        const d = addDays(monday, i);
        return (
          <button key={d} type="button" role="radio" aria-checked={d === value} className={d === value ? 'on' : ''} onClick={() => onChange(d)} aria-label={`${WEEKDAYS[i]} ${dm(d)}`}>
            <b>{s}</b>
            <small>{d.slice(8, 10)}</small>
          </button>
        );
      })}
    </div>
  );
}

/** Troca a semana dos dias acima (setas). */
function WeekMini({ week, onChange }: { week: string; onChange: (monday: string) => void }) {
  return (
    <div className="st-week-mini">
      <button type="button" className="icon-btn" onClick={() => onChange(addDays(week, -7))} aria-label="Semana anterior">
        <Icon name="left" size={18} />
      </button>
      <span className="muted small">
        {dm(week)} a {dm(addDays(week, 6))}
      </span>
      <button type="button" className="icon-btn" onClick={() => onChange(addDays(week, 7))} aria-label="Próxima semana">
        <Icon name="right" size={18} />
      </button>
    </div>
  );
}

function MoveSheet({ slot, onClose }: { slot: StudySlot; onClose: () => void }) {
  const { set } = useStudy();
  const [date, setDate] = useState(slot.date);
  const [time, setTime] = useState(slot.time);
  const [minutes, setMinutes] = useState(slot.minutes);
  const [week, setWeek] = useState(mondayOf(slot.date));
  return (
    <Sheet
      title="Mudar para quando?"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          onClick={() => {
            set((s) => updateSlot(s, slot.id, { date, time, minutes }));
            onClose();
            notify('Horário mudado', slot.agenda ? 'A Agenda foi atualizada junto.' : undefined);
          }}
        >
          Salvar
        </button>
      }
    >
      <div className="form">
        <WeekMini week={week} onChange={setWeek} />
        <DayPick value={date} onChange={setDate} monday={week} />
        <div className="form-row">
          <Field label="Horário">
            <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value || time)} />
          </Field>
          <Field label="Duração">
            <select className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {DURATIONS.map((m) => (
                <option key={m} value={m}>
                  {formatMinutes(m)}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </div>
    </Sheet>
  );
}

/** Marcar um estudo. `name`: estudo livre já com o nome, em qualquer semana (vem de Quero aprender, M83). */
export function AddSheet({ date: start, name, onClose }: { date: string; name?: string; onClose: () => void }) {
  const { study, lib, set } = useStudy();
  const today = todayISO();
  const r = study.schedule.routine ?? defaultRoutine();
  const queue = studyQueue(study, today);
  const [date, setDate] = useState(start);
  const [what, setWhat] = useState(queue.length && !name ? '0' : 'livre');
  const [title, setTitle] = useState(name ?? '');
  const [week, setWeek] = useState(mondayOf(start));
  const [time, setTime] = useState(r.time);
  const [minutes, setMinutes] = useState(r.minutes);
  const [agenda, setAgenda] = useState(r.agenda);
  return (
    <Sheet
      title="Marcar um estudo"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          onClick={() => {
            const q = what === 'livre' ? null : queue[Number(what)];
            set((s) => ({ ...s, schedule: { ...s.schedule, slots: [...s.schedule.slots, newSlot({ date, time, minutes, topicId: q?.topicId ?? null, cycleId: q?.cycleId ?? null, title: q ? '' : title.trim() || 'Estudo livre', agenda })] } }));
            onClose();
            notify('Estudo marcado', name ? `Em Ciclos › Semana${agenda ? ' e na Agenda' : ''}.` : agenda ? 'Também está na Agenda.' : undefined);
          }}
        >
          Pôr no cronograma
        </button>
      }
    >
      <div className="form">
        {name && <WeekMini week={week} onChange={setWeek} />}
        <DayPick value={date} onChange={setDate} monday={week} />
        <Field label="O quê" hint={queue.length ? 'Os próximos tópicos dos seus ciclos, na ordem.' : 'Sem tópicos na fila: comece um ciclo na Biblioteca ou marque um estudo livre.'}>
          <select className="input" value={what} onChange={(e) => setWhat(e.target.value)}>
            {queue.map((q, i) => (
              <option key={q.topicId} value={String(i)}>
                {lib.topic(q.topicId)?.name ?? 'Tópico'} ({study.cycles.find((c) => c.id === q.cycleId)?.name})
              </option>
            ))}
            <option value="livre">Estudo livre (revisão, leitura…)</option>
          </select>
        </Field>
        {what === 'livre' && (
          <Field label="Nome (opcional)">
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Revisar anotações da semana" />
          </Field>
        )}
        <div className="form-row">
          <Field label="Horário">
            <input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value || time)} />
          </Field>
          <Field label="Duração">
            <select className="input" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>
              {DURATIONS.map((m) => (
                <option key={m} value={m}>
                  {formatMinutes(m)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="toggle-row">
          <span>
            Mostrar na Agenda
            <small className="muted"> Aparece como compromisso "de Estudos".</small>
          </span>
          <Toggle checked={agenda} onChange={setAgenda} label="Mostrar na Agenda" />
        </div>
      </div>
    </Sheet>
  );
}

function RoutineSheet({ onClose }: { onClose: () => void }) {
  const { study, set } = useStudy();
  const today = todayISO();
  const cur = study.schedule.routine ?? defaultRoutine();
  const [r, setR] = useState<StudyRoutine>(cur);
  const patch = (p: Partial<StudyRoutine>) => setR((x) => ({ ...x, ...p }));
  const perWeek = r.days.length * r.minutes;
  return (
    <Sheet
      title="Minha rotina de estudos"
      onClose={onClose}
      footer={
        <div className="btn-row">
          {study.schedule.routine && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => {
                set((s) => ({ ...s, schedule: { ...s.schedule, routine: null, slots: s.schedule.slots.filter((x) => !(x.fromRoutine && !x.done && x.date >= today)) } }));
                onClose();
                notify('Rotina desligada', 'Os horários que ela tinha montado daqui para frente saíram.');
              }}
            >
              Desligar
            </button>
          )}
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (!r.days.length) return notify('Escolha pelo menos um dia');
              set((s) => saveRoutine(s, r, today));
              onClose();
              notify('Rotina salva', 'Esta semana e a próxima foram montadas com os próximos tópicos dos seus ciclos.');
            }}
          >
            Salvar e montar
          </button>
        </div>
      }
    >
      <div className="form">
        <p className="muted small" style={{ margin: 0 }}>
          O app monta cada semana sozinho: nos dias e no horário da rotina, com os próximos tópicos dos seus ciclos, na ordem. Depois você muda o que quiser.
        </p>
        <div className="field">
          <span className="field-label">Dias</span>
          <div className="st-days-pick" role="group" aria-label="Dias da rotina">
            {WEEK_SHORT.map((s, i) => {
              const on = r.days.includes(i);
              return (
                <button key={i} type="button" aria-pressed={on} className={on ? 'on' : ''} aria-label={WEEKDAYS[i]} onClick={() => patch({ days: on ? r.days.filter((d) => d !== i) : [...r.days, i].sort() })}>
                  <b>{s}</b>
                </button>
              );
            })}
          </div>
        </div>
        <div className="form-row">
          <Field label="Horário">
            <input className="input" type="time" value={r.time} onChange={(e) => patch({ time: e.target.value || r.time })} />
          </Field>
          <Field label="Duração">
            <select className="input" value={r.minutes} onChange={(e) => patch({ minutes: Number(e.target.value) })}>
              {DURATIONS.map((m) => (
                <option key={m} value={m}>
                  {formatMinutes(m)}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="field">
          <span className="field-label">Meta por semana</span>
          <div className="chips wrap" role="radiogroup" aria-label="Meta por semana">
            {[1, 2, 3, 4, 5, 7, 10].map((h) => (
              <button key={h} type="button" role="radio" aria-checked={r.goalHours === h} className={`chip-btn${r.goalHours === h ? ' on' : ''}`} onClick={() => patch({ goalHours: h })}>
                {h}h
              </button>
            ))}
          </div>
          <span className="field-hint">A rotina dá {formatMinutes(perWeek)} por semana.</span>
        </div>
        <div className="toggle-row">
          <span>
            Mostrar na Agenda
            <small className="muted"> Os horários de estudo aparecem na Agenda do app.</small>
          </span>
          <Toggle checked={r.agenda} onChange={(v) => patch({ agenda: v })} label="Mostrar na Agenda" />
        </div>
      </div>
    </Sheet>
  );
}

