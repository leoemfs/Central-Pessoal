import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { addMoodTag, clearMood, moodGroups, moodInfo, moodInsights, moodJournal, MOODS, moodText, onlyInJournal, quickMoodTags, removeMoodTag, setMood, setMoodNote, toggleMoodPin, toggleMoodTag, weekMood } from '../mood';
import { putBack, todayISO, WEEKDAYS, fromISO } from '../utils';
import { Icon, notify, PageHeader, Pill, Sheet } from '../ui';
import { weekStart } from '../review';
import { Cols } from '../Cols';
import { autoLine } from '../fecharDia';
import { useVisible } from './FecharDia';
import { go } from '../router';

/** Início: "Como você está hoje?" Um toque; depois, opcionalmente, o que pesou ou ajudou e uma anotação. */
export function MoodCard({ editOnly, onDone }: { editOnly?: boolean; onDone?: () => void } = {}) {
  const { data, update } = useStore();
  const today = todayISO();
  const m = data.moods[today];
  // E81: aberto pelo "Editar" do widget Humor do dia, já começa editando e o "Pronto" fecha a folha.
  const [editing, setEditing] = useState(!!editOnly);
  // O texto como está no Diário (pode ter sido editado lá).
  const saved = moodText(data, today);
  const [note, setNote] = useState(saved);
  useEffect(() => setNote(saved), [saved]);

  if (!m) {
    return (
      <section className="card mood-card">
        <div className="card-head">
          <h2>Como você está hoje?</h2>
          <span className="muted small">1 toque</span>
        </div>
        <div className="moods" role="group" aria-label="Humor de hoje">
          {MOODS.map((x) => (
            <button
              key={x.v}
              type="button"
              onClick={() => {
                update(setMood(x.v, today));
                setEditing(true);
              }}
            >
              <span aria-hidden="true">{x.emoji}</span>
              <small>{x.label}</small>
            </button>
          ))}
        </div>
      </section>
    );
  }

  const info = moodInfo(m.v);
  if (!editing) {
    return (
      <section className="card mood-card">
        <div className="mood-compact">
          <span className="mood-emoji" aria-hidden="true">
            {info.emoji}
          </span>
          <div className="row-body">
            <span className="row-title">Hoje: {info.label}</span>
            <span className="row-meta">
              {m.tags.length ? m.tags.join(' · ') : 'Sem detalhes'}
              {m.note ? ' · anotado no Diário' : ''}
            </span>
          </div>
          <button type="button" className="btn soft small" onClick={() => setEditing(true)}>
            <Icon name="edit" size={16} /> Editar
          </button>
        </div>
      </section>
    );
  }

  const saveNote = () => {
    if (note.trim() !== saved.trim()) {
      update(setMoodNote(note, today));
      if (note.trim()) notify('Salvo no Diário', `${info.emoji} ${info.label}`);
    }
  };
  return (
    <section className="card mood-card">
      <div className="card-head">
        <h2>Hoje você está</h2>
        <button type="button" className="link" onClick={() => update(clearMood(today))}>
          Mudar
        </button>
      </div>
      <MoodFaces day={today} value={m.v} />
      <MoodTagsField day={today} />
      {/* Texto de várias linhas, com formatação ou fotos: este campo de uma linha só estragaria; edita-se no Diário. */}
      {saved.includes('\n') || onlyInJournal(data, today) ? (
        <NotedInJournal day={today} />
      ) : (
        <label className="field">
          <span className="field-label">
            Quer anotar algo? <span className="muted">(vai para o Diário)</span>
          </span>
          <input className="input" value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} placeholder="Ex.: dia corrido, mas fechei o projeto" />
        </label>
      )}
      <button
        type="button"
        className="btn primary block"
        onClick={() => {
          saveNote();
          setEditing(false);
          onDone?.();
        }}
      >
        Pronto
      </button>
    </section>
  );
}

/** Os 5 rostos, para escolher ou trocar. */
export function MoodFaces({ day, value }: { day: string; value: number | null }) {
  const { update } = useStore();
  return (
    <div className="moods small" role="group" aria-label="Humor do dia">
      {MOODS.map((x) => (
        <button key={x.v} type="button" aria-pressed={x.v === value} className={x.v === value ? 'on' : ''} onClick={() => update(setMood(x.v, day))}>
          <span aria-hidden="true">{x.emoji}</span>
          <small>{x.label}</small>
        </button>
      ))}
    </div>
  );
}

/** "O que mais pesou ou ajudou?": as fichas do dia, com as que o app marcou (E79) e o motivo embaixo. */
export function MoodTagsField({ day }: { day: string }) {
  const { data, update } = useStore();
  const [adding, setAdding] = useState(false);
  const [all, setAll] = useState(false);
  const tags = data.moods[day]?.tags ?? [];
  const line = autoLine(useVisible(), day, todayISO());
  return (
    <div className="field">
      <span className="field-label">
        O que mais pesou ou ajudou? <span className="muted">(opcional)</span>
      </span>
      <div className="chips wrap" role="group" aria-label="O que pesou ou ajudou">
        {quickMoodTags(data, day).map((t) => (
          <button key={t} type="button" aria-pressed={tags.includes(t)} className={`chip-btn${tags.includes(t) ? ' on' : ''}`} onClick={() => update(toggleMoodTag(t, day))}>
            {t}
          </button>
        ))}
        <button type="button" className="chip-btn chip-add" onClick={() => setAdding(true)}>
          + Nova
        </button>
        <button type="button" className="chip-btn" onClick={() => setAll(true)}>
          Ver todas ›
        </button>
      </div>
      {line && (
        <p className="fd-auto">
          <Icon name="check" size={15} /> <span>{line}</span>
        </p>
      )}
      {adding && <NewMoodTag day={day} onDone={() => setAdding(false)} />}
      {all && <AllMoodTags day={day} onClose={() => setAll(false)} />}
    </div>
  );
}

/** O que já foi escrito no dia, só para ler, com o caminho para editar. */
export function NotedInJournal({ day }: { day: string }) {
  const { data } = useStore();
  const e = moodJournal(data, day);
  if (!e) return null;
  return (
    <div className="field">
      <span className="field-label">Já está no Diário</span>
      <p className="fd-noted">{e.content}</p>
      <button type="button" className="link" style={{ alignSelf: 'flex-start' }} onClick={() => go(`diario/abrir-${e.id}`)}>
        Editar no Diário
      </button>
    </div>
  );
}

/** M46: "+ Nova" — cria uma opção sua (ou marca a que já existe com esse nome). */
function NewMoodTag({ day, onDone }: { day: string; onDone: () => void }) {
  const { update } = useStore();
  const [name, setName] = useState('');
  const create = () => {
    if (name.trim()) {
      update(addMoodTag(name, day));
      notify('Opção marcada', name.trim());
    }
    onDone();
  };
  return (
    <div className="mood-new">
      <input
        className="input"
        autoFocus
        maxLength={30}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && create()}
        placeholder="Ex.: Pet, Terapia, Igreja"
        aria-label="Nome da nova opção"
      />
      <button type="button" className="btn primary" onClick={create}>
        Criar
      </button>
    </div>
  );
}

/** M46: gaveta com todas as opções por grupo; em Editar, ★ fixa na fileira e ✕ apaga as suas. */
function AllMoodTags({ day, onClose }: { day: string; onClose: () => void }) {
  const { data, update } = useStore();
  const [edit, setEdit] = useState(false);
  const [adding, setAdding] = useState(false);
  const tags = data.moods[day]?.tags ?? [];
  const pinned = data.settings.moodPinned;
  const groups = moodGroups(data);
  function dropTag(t: string) {
    const { moodTags, moodPinned } = data.settings;
    const back = (list: string[], was: string[]) => (was.includes(t) && !list.includes(t) ? putBack(list, was.indexOf(t), t) : list);
    update(removeMoodTag(t));
    notify('Opção apagada', t, {
      action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, settings: { ...d.settings, moodTags: back(d.settings.moodTags, moodTags), moodPinned: back(d.settings.moodPinned, moodPinned) } })) },
    });
  }
  return (
    <Sheet
      title="Todas as opções"
      onClose={onClose}
      badge={
        <button type="button" className={edit ? 'btn small' : 'btn soft small'} onClick={() => setEdit(!edit)}>
          {edit ? 'Pronto' : <><Icon name="edit" size={16} /> Editar</>}
        </button>
      }
    >
      <p className="muted small">{edit ? '★ deixa a opção sempre na fileira do cartão. ✕ apaga uma opção sua (os dias antigos continuam com o nome).' : 'As fixadas (★) e as que você mais usa aparecem no cartão.'}</p>
      {groups.map((g) => (
        <div key={g.title} className="mood-group">
          <h3>{g.title}</h3>
          <div className="mood-all">
            {g.tags.map((t) =>
              edit ? (
                <span key={t} className={`chip-btn${pinned.includes(t) ? ' on' : ''}`}>
                  <button type="button" className="mood-pin" aria-label={pinned.includes(t) ? `Soltar ${t} da fileira` : `Fixar ${t} na fileira`} onClick={() => update(toggleMoodPin(t))}>
                    {pinned.includes(t) ? '★' : '☆'} {t}
                  </button>
                  {g.title === 'Minhas' && (
                    <button type="button" className="mood-x" aria-label={`Apagar ${t}`} onClick={() => dropTag(t)}>
                      ✕
                    </button>
                  )}
                </span>
              ) : (
                <button key={t} type="button" aria-pressed={tags.includes(t)} className={`chip-btn${tags.includes(t) ? ' on' : ''}`} onClick={() => update(toggleMoodTag(t, day))}>
                  {t}
                </button>
              ),
            )}
            {g.title === 'Minhas' && !edit && (
              <button type="button" className="chip-btn chip-add" onClick={() => setAdding(true)}>
                + Nova
              </button>
            )}
          </div>
          {g.title === 'Minhas' && adding && <NewMoodTag day={day} onDone={() => setAdding(false)} />}
        </div>
      ))}
    </Sheet>
  );
}

/** Revisão semanal: as 7 carinhas da semana e o que o app percebe. */
export function MoodWeek({ start }: { start: string }) {
  const { data } = useStore();
  const w = weekMood(data, start);
  const today = todayISO();
  const ins = moodInsights(data, today < start ? today : w.days[6].day < today ? w.days[6].day : today);
  if (!w.days.some((x) => x.mood) && !ins.days) return null;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Humor da semana</h2>
        {w.avg !== null && <Pill tone="green">média {w.avg.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</Pill>}
      </div>
      <div className="week-mood">
        {w.days.map((x) => (
          <div key={x.day} className={x.day === today ? 'today' : ''} title={x.mood ? moodInfo(x.mood.v).label : 'Sem registro'}>
            <span className="mood-emoji" aria-hidden="true">
              {x.mood ? moodInfo(x.mood.v).emoji : '·'}
            </span>
            <small>{WEEKDAYS[fromISO(x.day).getDay()]}</small>
          </div>
        ))}
      </div>
      {(ins.withTraining || ins.goodTag || ins.hardTag) && (
        <ul className="list" style={{ marginTop: 8 }}>
          {ins.withTraining && (
            <li className="row">
              <Icon name="dumbbell" size={18} />
              <div className="row-body">
                <span className="row-title">
                  Dias com treino ou caminhada: humor {fmt(ins.withTraining.yes)}. Nos outros: {fmt(ins.withTraining.no)}.
                </span>
                <span className="row-meta">Nas últimas 2 semanas.</span>
              </div>
            </li>
          )}
          {ins.goodTag && (
            <li className="row">
              <Icon name="smile" size={18} />
              <div className="row-body">
                <span className="row-title">Nos dias bons, apareceu mais: {ins.goodTag}</span>
              </div>
            </li>
          )}
          {ins.hardTag && (
            <li className="row">
              <Icon name="heart" size={18} />
              <div className="row-body">
                <span className="row-title">Nos dias difíceis, pesou mais: {ins.hardTag}</span>
                <span className="row-meta">Sem julgamento: é só para você enxergar.</span>
              </div>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}

const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Tela do Humor (barra do Diário): o dia de hoje, a semana e os últimos registros. */
export function HumorPage() {
  const { data } = useStore();
  const today = todayISO();
  const recent = Object.entries(data.moods)
    .filter(([day]) => day <= today)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 30);
  return (
    <>
      <PageHeader title="Humor" />
      <Cols>
      <MoodCard />
      <MoodWeek start={weekStart(today)} />
      <section className="card">
        <div className="card-head">
          <h2>Últimos registros</h2>
          <span className="muted small">{recent.length}</span>
        </div>
        {recent.length === 0 ? (
          <p className="muted">Ainda não há registros. Marque como você está hoje, logo acima.</p>
        ) : (
          <ul className="list">
            {recent.map(([day, m]) => (
              <li key={day} className="row">
                <span className="mood-emoji" aria-hidden="true">
                  {moodInfo(m.v).emoji}
                </span>
                <div className="row-body">
                  <span className="row-title">{moodInfo(m.v).label}</span>
                  <span className="row-meta">
                    {day === today ? 'Hoje' : `${WEEKDAYS[fromISO(day).getDay()]} ${day.slice(8, 10)}/${day.slice(5, 7)}`}
                    {m.tags.length ? ` · ${m.tags.join(', ')}` : ''}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      </Cols>
    </>
  );
}
