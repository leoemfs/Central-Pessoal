/** M6: fichas de treino em Corpo e mente › Treino: a lista (suas e prontas), a ficha nova e a edição. */
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { remove, upsert } from '../actions';
import { clampPlan, cleanPlan, copyName, exercisesFrom, moveExercise, newExercise, planError, PLAN_LIMITS, restFrom, workoutName } from '../fichas';
import { PageMenuButton } from '../PageMenu';
import { linkedToMark, markTrained, trainedOn, undoPractice, WORKOUTS } from '../practices';
import { markOf, practiceBlocks } from '../rotinas';
import type { PlanExercise, WorkoutPlan } from '../types';
import { Field, Fullscreen, Icon, notify, Pill, Sheet } from '../ui';
import { todayISO, uid } from '../utils';
import { useTwoSides } from '../wide';
import { PracticeList, PracticeRow } from './Praticas';

/** Janela aberta: escolher como começar, ou montar/editar a ficha (`open`: exercício aberto). */
export type FichaUi = { step: 'nova' } | { step: 'editar'; draft: WorkoutPlan; open: number | null };

const num = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1, useGrouping: false });
const count = (n: number) => `${n} ${n === 1 ? 'exercício' : 'exercícios'}`;

/** E79: treinou sem abrir a ficha. Um toque conta na semana e marca o hábito e o bloco ligados a Treino. */
function TrainedToday() {
  const { data, update } = useStore();
  const today = todayISO();
  const done = trainedOn(data, today);
  const undo = () => update(undoPractice('treino', '', today));
  function mark() {
    const also = [
      ...linkedToMark(data.habits, 'treino', '', today).map((h) => `hábito ${h.name}`),
      ...practiceBlocks(data.rotinas, 'treino', '', today).filter((b) => !markOf(data.rotinas, today, b.id)).map((b) => `bloco ${b.name}`),
    ];
    update(markTrained(today));
    notify('Treino de hoje marcado', also.length ? `Marcou também: ${also.join(' e ')}.` : 'Já conta na semana.', { action: { label: 'Desfazer', fn: undo } });
  }
  if (!done.length)
    return (
      <button type="button" className="btn block fc-done" onClick={mark}>
        <Icon name="check" size={16} /> Já treinei hoje
      </button>
    );
  // Treino feito pela ficha: já está contado, não há o que marcar.
  if (!done.some((x) => x.quick)) return null;
  return (
    <div className="fc-done on">
      <Pill tone="green">
        <Icon name="check" size={14} /> Treino de hoje marcado
      </Pill>
      <button type="button" className="btn small ghost" onClick={undo}>
        Desfazer
      </button>
    </div>
  );
}

export function FichasCard({ rec, workouts, onStart, onFicha }: { rec: string; workouts: number; onStart: (id: string) => void; onFicha: (u: FichaUi) => void }) {
  const { data, update } = useStore();
  const mine = data.workoutPlans;
  const ready = Object.keys(WORKOUTS).sort((a, b) => (a === rec ? -1 : b === rec ? 1 : 0));

  function pick(p: WorkoutPlan, action: string) {
    if (action === 'editar') onFicha({ step: 'editar', draft: p, open: null });
    if (action === 'duplicar') {
      const copy = { ...p, id: uid(), name: copyName(p.name, mine) };
      update(upsert('workoutPlans', copy));
      notify('Ficha duplicada', copy.name);
    }
    if (action === 'excluir') {
      const at = mine.indexOf(p);
      update(remove('workoutPlans', p.id));
      notify('Ficha excluída', `${p.name}. Os treinos já feitos continuam no histórico.`, {
        action: { label: 'Desfazer', fn: () => update((d) => (d.workoutPlans.some((x) => x.id === p.id) ? d : { ...d, workoutPlans: [...d.workoutPlans.slice(0, at), p, ...d.workoutPlans.slice(at)] })) },
      });
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>Fichas de treino</h2>
        <span className="muted small">
          {workouts} {workouts === 1 ? 'treino' : 'treinos'} esta semana
        </span>
      </div>
      <TrainedToday />
      {mine.length > 0 && (
        <>
          <p className="fc-group">Suas fichas</p>
          <PracticeList>
            {mine.map((p) => (
              <div key={p.id} className="fc-mine">
                <PracticeRow icon="dumbbell" tone="var(--accent-text)" title={p.name} meta={`${count(p.ex.length)} · descanso de ${p.rest} s`} onClick={() => onStart(p.id)} />
                <PageMenuButton
                  label={`Opções de ${p.name}`}
                  items={[
                    { id: 'editar', label: 'Editar', icon: 'edit' },
                    { id: 'duplicar', label: 'Duplicar', icon: 'layers' },
                    { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true, ask: { title: `Excluir "${p.name}"?`, text: 'Os treinos já feitos continuam no histórico.' } },
                  ]}
                  onPick={(a) => pick(p, a)}
                />
              </div>
            ))}
          </PracticeList>
          <p className="fc-group">Prontas</p>
        </>
      )}
      <PracticeList>
        {ready.map((k) => {
          const w = WORKOUTS[k];
          return <PracticeRow key={k} icon="dumbbell" tone="var(--accent-text)" title={workoutName(w)} meta={`${count(w.ex.length)} · descanso de ${w.rest} s`} rec={rec === k} onClick={() => onStart(k)} />;
        })}
      </PracticeList>
    </section>
  );
}

export function FichaFlow({ ui, setUi }: { ui: FichaUi; setUi: (u: FichaUi | null) => void }) {
  return ui.step === 'nova' ? <NewFicha setUi={setUi} /> : <EditFicha key={ui.draft.id} ui={ui} setUi={setUi} />;
}

function NewFicha({ setUi }: { setUi: (u: FichaUi | null) => void }) {
  const [name, setName] = useState('');
  const [from, setFrom] = useState('');
  const [error, setError] = useState('');
  const options = [{ id: '', title: 'Em branco', sub: 'Você adiciona os exercícios' }, ...Object.entries(WORKOUTS).map(([id, w]) => ({ id, title: `Copiar ${w.title}`, sub: w.sub }))];
  function next() {
    if (!name.trim()) return setError('Dê um nome à ficha.');
    setUi({ step: 'editar', draft: { id: uid(), name: name.trim(), rest: restFrom(from), ex: exercisesFrom(from) }, open: from ? null : 0 });
  }
  return (
    <Sheet
      title="Nova ficha de treino"
      onClose={() => setUi(null)}
      footer={
        <>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="button" className="btn primary block" onClick={next}>
            Continuar
          </button>
        </>
      }
    >
      <Field label="Nome">
        <input className="input" value={name} maxLength={60} placeholder="Ex.: Peito e ombros" onChange={(e) => { setName(e.target.value); setError(''); }} />
      </Field>
      <div className="field">
        <span className="field-label">Começar com</span>
        <div className="fc-from" role="radiogroup" aria-label="Começar com">
          {options.map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={from === o.id} className={from === o.id ? 'on' : ''} onClick={() => setFrom(o.id)}>
              <span className="row-body">
                <span className="row-title">{o.title}</span>
                <span className="row-meta">{o.sub}</span>
              </span>
              {from === o.id && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}

function EditFicha({ ui, setUi }: { ui: Extract<FichaUi, { step: 'editar' }>; setUi: (u: FichaUi | null) => void }) {
  const { data, update } = useStore();
  const [draft, setDraft] = useState(ui.draft);
  const [open, setOpen] = useState<number | null>(ui.open);
  const [error, setError] = useState('');
  const two = useTwoSides();
  const list = useRef<HTMLDivElement>(null);
  // Exercício aberto ou novo: a coluna da direita rola até ele.
  useEffect(() => {
    if (two) list.current?.querySelector('.fc-open')?.scrollIntoView({ block: 'nearest' });
  }, [two, open]);
  const saved = data.workoutPlans.find((p) => p.id === draft.id);
  const change = (p: Partial<WorkoutPlan>) => {
    setDraft({ ...draft, ...p });
    setError('');
  };
  const setEx = (i: number, p: Partial<PlanExercise>) => change({ ex: draft.ex.map((e, j) => (j === i ? { ...e, ...p } : e)) });
  // Nomes já usados, para a carga anterior continuar valendo.
  const known = [...new Set([...Object.values(WORKOUTS).flatMap((w) => w.ex.map((e) => e[0])), ...data.workoutPlans.flatMap((p) => p.ex.map((e) => e.name))])].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  function close() {
    setUi(null);
    // Sair sem salvar não perde nada: o aviso traz a edição de volta.
    if (JSON.stringify(draft) !== JSON.stringify(saved)) notify('Ficha não salva', draft.name, { action: { label: 'Voltar a editar', fn: () => setUi({ step: 'editar', draft, open }) } });
  }
  function save() {
    const e = planError(draft);
    if (e) {
      setError(e.text);
      if (e.at !== null) setOpen(e.at);
      return;
    }
    const p = cleanPlan(draft);
    update(upsert('workoutPlans', p));
    notify('Ficha salva', p.name);
    setUi(null);
  }
  function move(i: number, dir: -1 | 1) {
    const ex = moveExercise(draft.ex, i, dir);
    if (ex === draft.ex) return;
    change({ ex });
    setOpen(i + dir);
  }

  // Em dois lados, adicionar fica à esquerda, sempre à vista; no celular, no fim da lista.
  const add = (
    <>
      <button type="button" className="btn soft" onClick={() => { change({ ex: [...draft.ex, newExercise()] }); setOpen(draft.ex.length); }}>
        <Icon name="plus" size={18} /> Adicionar exercício
      </button>
      <p className="muted small">A carga é o ponto de partida. Depois do primeiro treino, o app sugere a última que você usou.</p>
    </>
  );

  return (
    <Fullscreen onClose={close} label={saved ? 'Editar ficha' : 'Montar ficha'} className="tc fc-edit">
      <div className="iv-top tc-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={close}>
          <Icon name="left" />
        </button>
        <strong>{saved ? 'Editar ficha' : 'Montar ficha'}</strong>
      </div>
      <div className="tc-body fs-lados">
        <div className="fs-lado">
          <Field label="Nome">
            <input className="input" value={draft.name} maxLength={60} onChange={(e) => change({ name: e.target.value })} />
          </Field>
          <div className="ex-card">
            <Step label="Descanso (segundos)" kind="rest" by={15} value={draft.rest} onChange={(rest) => change({ rest })} />
          </div>
          {two && add}
        </div>
        <div className="fs-lado" ref={list}>
          <span className="field-label">Exercícios ({draft.ex.length})</span>
          {draft.ex.map((e, i) =>
            open === i ? (
              <div key={i} className="ex-card fc-open">
                <input className="input" list="fc-known" aria-label="Nome do exercício" placeholder="Nome do exercício" value={e.name} maxLength={80} onChange={(ev) => setEx(i, { name: ev.target.value })} />
                <Step label="Séries" kind="sets" by={1} value={e.sets} onChange={(sets) => setEx(i, { sets })} />
                <Step label="Repetições" kind="reps" by={1} value={e.reps} onChange={(reps) => setEx(i, { reps })} />
                <Step label="Carga (kg)" kind="load" by={2.5} value={e.load} onChange={(load) => setEx(i, { load })} />
                <div className="fc-acts">
                  <button type="button" className="btn small" disabled={i === 0} onClick={() => move(i, -1)}>
                    <Icon name="up" size={16} /> Subir
                  </button>
                  <button type="button" className="btn small" disabled={i === draft.ex.length - 1} onClick={() => move(i, 1)}>
                    <Icon name="down" size={16} /> Descer
                  </button>
                  <button type="button" className="btn small danger" onClick={() => { change({ ex: draft.ex.filter((_, j) => j !== i) }); setOpen(null); }}>
                    Tirar
                  </button>
                </div>
              </div>
            ) : (
              <button key={i} type="button" className="practice-row" onClick={() => setOpen(i)}>
                <span className="row-body">
                  <span className="row-title">{e.name || 'Exercício sem nome'}</span>
                  <span className="row-meta">
                    {e.sets} × {e.reps} · {e.load ? `${num(e.load)} kg` : 'sem carga'}
                  </span>
                </span>
                <Icon name="down" size={16} />
              </button>
            ),
          )}
          <datalist id="fc-known">
            {known.map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          {!two && add}
        </div>
      </div>
      <div className="pr-foot fc-foot">
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="button" className="btn primary" data-salvar="" onClick={save}>
          Salvar ficha
        </button>
      </div>
    </Fullscreen>
  );
}

/** Número com − e +, que também se digita. */
function Step({ label, kind, by, value, onChange }: { label: string; kind: keyof typeof PLAN_LIMITS; by: number; value: number; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const set = (n: number) => {
    setText(null);
    onChange(clampPlan(kind, n, value));
  };
  return (
    <div className="fc-step">
      <span>{label}</span>
      <div className="stepper">
        <button type="button" aria-label={`Menos: ${label}`} onClick={() => set(value - by)}>
          −
        </button>
        <input
          className="input tabular"
          inputMode={kind === 'load' ? 'decimal' : 'numeric'}
          aria-label={label}
          value={text ?? num(value)}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const t = e.target.value;
            setText(t);
            const n = Number(t.replace(',', '.'));
            if (t.trim() && Number.isFinite(n)) onChange(clampPlan(kind, n, value));
          }}
          onBlur={() => setText(null)}
        />
        <button type="button" aria-label={`Mais: ${label}`} onClick={() => set(value + by)}>
          +
        </button>
      </div>
    </div>
  );
}
