import { EscreverLinha } from '../EscreverLinha';
import { useMemo, useState } from 'react';
import { useStore } from '../store';
import type { JournalEntry, SpecialDate } from '../types';
import { formatDMY, todayISO } from '../utils';
import { ask, Empty, Field, Icon, notify, PageHeader, Sheet, type IconName } from '../ui';
import { CardScreen, type CardDef } from '../Cards';
import { entryDay, memories } from '../journal';
import { achievements, comingDates, DATES_AHEAD, goodEntries, milestone, newSpecialDate, nextSpecial, pickMemory, removeSpecialDate, saveSpecialDate, whenLabel, type Achievement, type ComingDate } from '../memorias';
import { allGoals } from '../objetivos';
import { doneBigGoalViews } from '../grandes';
import { entrySummary, entryTitle } from './Diario';
import { go, useSubAction } from '../router';
import { usePageMenu } from '../PageMenu';
import { DiarioGuideSheet } from './DiarioGuia';
import type { ViewProps } from '../App';
import { Cols } from '../Cols';

/**
 * M69 Memórias (16/12): 3º espaço do Diário.
 * Parte 1: Marco (só quando há), Neste dia (saiu do feed do Diário) e Uma lembrança boa.
 * Parte 2: Aniversários chegando (Pessoas + datas especiais) e Conquistas guardadas.
 * #/memorias/menu (+: escrever ou data especial) · #/memorias/nova-data · #/memorias/abrir-<id> (data especial).
 */
export function MemoriasPage({ route }: ViewProps) {
  const { data } = useStore();
  const [guide, setGuide] = useState(false);
  const [menu, setMenu] = useState(false);
  const [special, setSpecial] = useState<SpecialDate | null>(null);
  const [allDates, setAllDates] = useState(false);
  usePageMenu([
    { id: 'datas', label: 'Datas especiais', icon: 'cake', run: () => setAllDates(true) },
    { id: 'guia', label: 'Como usar Diário', icon: 'info', run: () => setGuide(true) },
  ]);
  // Vindo da Busca: #/memorias/abrir-<id> abre a data especial.
  const openId = route.sub.startsWith('abrir-') ? route.sub.slice(6) : '';
  useSubAction(route, 'memorias', {
    menu: () => setMenu(true),
    'nova-data': () => setSpecial(newSpecialDate()),
    ...(openId ? { [route.sub]: () => setSpecial(data.specialDates.find((x) => x.id === openId) ?? null) } : {}),
  });
  const today = todayISO();
  const mark = useMemo(() => milestone(data.journal, today), [data.journal, today]);
  const thisDay = useMemo(() => memories(data.journal, today), [data.journal, today]);
  const good = useMemo(() => goodEntries(data.journal, data.moods, today), [data.journal, data.moods, today]);
  const coming = useMemo(() => comingDates(data.people, data.specialDates, today), [data.people, data.specialDates, today]);
  const wins = useMemo(() => {
    const doneGoals = [...allGoals(data, today).filter((g) => g.status === 'concluida'), ...doneBigGoalViews(data)];
    return achievements({ doneGoals, journal: data.journal, cycles: data.study.cycles, moods: data.moods }, today);
  }, [data, today]);
  const hasDates = data.specialDates.length > 0 || data.people.some((p) => p.birthday);
  const editSpecial = (id: string) => setSpecial(data.specialDates.find((x) => x.id === id) ?? null);

  const cards: CardDef[] = [
    { id: 'marco', label: 'Marco', node: mark ? <MarkCard mark={mark} entries={data.journal} /> : null },
    { id: 'neste-dia', label: 'Neste dia', node: thisDay.length ? <ThisDayCard list={thisDay} /> : null },
    { id: 'datas', label: 'Aniversários chegando', node: hasDates ? <ComingCard list={coming} onOpen={editSpecial} onNew={() => setSpecial(newSpecialDate())} /> : null },
    { id: 'lembranca', label: 'Uma lembrança boa', node: good.length ? <GoodMemoryCard list={good} /> : null },
    { id: 'conquistas', label: 'Conquistas guardadas', node: wins.length ? <WinsCard list={wins} /> : null },
  ];
  const empty = !mark && !thisDay.length && !good.length && !hasDates && !wins.length;

  return (
    <>
      <PageHeader title="Memórias" />
      <Cols>
      <CardScreen screen="memorias" cards={cards} />
      {empty && (
        <section className="card">
          <Empty>
            <strong>Suas memórias aparecem aqui</strong>
            <br />
            Conforme você escreve no Diário, esta tela traz o que você viveu neste dia em outros meses, os seus marcos, lembranças de dias ótimos, aniversários chegando e as suas conquistas.
          </Empty>
          <button type="button" className="btn primary block" onClick={() => go('diario/nova')}>
            Escrever no Diário
          </button>
          <button type="button" className="btn soft block" style={{ marginTop: 8 }} onClick={() => setSpecial(newSpecialDate())}>
            <Icon name="cake" size={18} /> Guardar uma data especial
          </button>
        </section>
      )}
      </Cols>
      {guide && <DiarioGuideSheet onClose={() => setGuide(false)} />}
      {menu && <NewMenu onClose={() => setMenu(false)} onSpecial={() => setSpecial(newSpecialDate())} />}
      {allDates && <AllDatesSheet list={data.specialDates} onClose={() => setAllDates(false)} onOpen={(s) => setSpecial(s)} onNew={() => setSpecial(newSpecialDate())} />}
      {special && <SpecialDateSheet item={special} onClose={() => setSpecial(null)} />}
    </>
  );
}

/** Texto de um registro: o escrito ou o resumo. */
const entryText = (e: JournalEntry) => e.content.trim() || entrySummary(e);

/** Marco: 1 mês, 1 ano de Diário, 100 registros… Mostra o primeiro registro ao tocar. */
function MarkCard({ mark, entries }: { mark: NonNullable<ReturnType<typeof milestone>>; entries: JournalEntry[] }) {
  const [open, setOpen] = useState(false);
  const first = entries.find((e) => e.id === mark.first.id);
  return (
    <section className="card memo-mark">
      <div className="memo-mark-head">
        <span className="memo-mark-icon" aria-hidden="true">
          <Icon name="star" size={22} />
        </span>
        <div>
          <span className="memo-kicker">Marco · {formatDMY(mark.day)}</span>
          <h2>{mark.title}</h2>
        </div>
      </div>
      <p className="memo-mark-sub">
        {mark.written === 1 ? '1 dia escrito' : `${mark.written} dias escritos`} desde {formatDMY(entryDay(mark.first))}
      </p>
      {first && (
        <>
          <button type="button" className="link link-like" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'Fechar o primeiro registro' : 'Ler o primeiro registro'}
          </button>
          {open && (
            <div className="memory open memo-first">
              <strong>{entryTitle(first)}</strong>
              {entryText(first) && <span className="memory-text">{entryText(first)}</span>}
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** M44 → M69: "Neste dia" (1 mês, 6 meses e 1 ano atrás), agora em Memórias. */
function ThisDayCard({ list }: { list: ReturnType<typeof memories<JournalEntry>> }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="card raised">
      <div className="card-head">
        <h2>Neste dia</h2>
      </div>
      <div className="memories">
        {list.map(({ label, day, entry }) => (
          <button key={entry.id} type="button" className={`memory${open === entry.id ? ' open' : ''}`} onClick={() => setOpen(open === entry.id ? null : entry.id)}>
            <span className="memory-when">
              {label} · {formatDMY(day)}
            </span>
            <strong>{entryTitle(entry)}</strong>
            {entryText(entry) && <span className="memory-text">{entryText(entry)}</span>}
          </button>
        ))}
      </div>
    </section>
  );
}

/** Uma lembrança boa: registro de um dia marcado como Ótimo no Humor; "Outra" sorteia de novo. */
function GoodMemoryCard({ list }: { list: JournalEntry[] }) {
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1000));
  const [shown, setShown] = useState<string | undefined>();
  const entry = pickMemory(list, seed, shown) ?? list[0];
  const [open, setOpen] = useState(false);
  function other() {
    setShown(entry.id);
    setSeed(seed + 1 + Math.floor(Math.random() * 7));
    setOpen(false);
  }
  return (
    <section className="card raised">
      <div className="card-head">
        <h2>Uma lembrança boa</h2>
        {list.length > 1 && (
          <button type="button" className="link link-like" onClick={other}>
            Outra
          </button>
        )}
      </div>
      <button type="button" className={`memory${open ? ' open' : ''}`} onClick={() => setOpen(!open)}>
        <span className="memory-when memo-good">😄 Dia ótimo · {formatDMY(entryDay(entry))}</span>
        <strong>{entryTitle(entry)}</strong>
        {entryText(entry) && <span className="memory-text">{entryText(entry)}</span>}
      </button>
    </section>
  );
}

/** + de Memórias: menu compacto (escrever no Diário ou guardar uma data especial). */
function NewMenu({ onClose, onSpecial }: { onClose: () => void; onSpecial: () => void }) {
  const items: { icon: IconName; title: string; hint: string; run: () => void }[] = [
    { icon: 'journal', title: 'Escrever no Diário', hint: 'Um registro novo de hoje', run: () => go('diario/nova') },
    { icon: 'cake', title: 'Data especial', hint: 'Ex.: começo do namoro, mudança de casa; lembrada todo ano', run: onSpecial },
  ];
  return (
    <Sheet title="Criar" onClose={onClose}>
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
    </Sheet>
  );
}

/** Aniversários de Pessoas e datas especiais nos próximos 30 dias. */
function ComingCard({ list, onOpen, onNew }: { list: ComingDate[]; onOpen: (id: string) => void; onNew: () => void }) {
  return (
    <section className="card raised">
      <div className="card-head">
        <h2>Aniversários chegando</h2>
        <button type="button" className="link link-like" onClick={() => go('aniversarios')}>
          Ver Pessoas
        </button>
      </div>
      {list.length ? (
        <ul className="list memo-dates">
          {list.map((c) => (
            <li key={`${c.kind}:${c.id}`}>
              <button type="button" className="row" onClick={() => (c.kind === 'aniversario' ? go(`aniversarios/abrir-${c.id}`) : onOpen(c.id))}>
                <span className={`tile-icon small${c.days === 0 ? ' memo-today' : ''}`} aria-hidden="true">
                  {c.kind === 'aniversario' ? c.emoji || <Icon name="cake" size={18} /> : <Icon name="heart" size={18} />}
                </span>
                <span className="row-body">
                  <span className="row-title">{c.title}</span>
                  <span className="muted small">
                    {[c.kind === 'aniversario' ? 'Aniversário' : 'Data especial', c.years, `${c.date.slice(8)}/${c.date.slice(5, 7)}`].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className={`memo-when${c.days <= 1 ? ' soon' : ''}`}>{whenLabel(c.days)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">Nada nos próximos {DATES_AHEAD} dias.</p>
      )}
      <button type="button" className="btn soft block" style={{ marginTop: 10 }} onClick={onNew}>
        <Icon name="plus" size={18} /> Data especial
      </button>
    </section>
  );
}

/** Conquistas guardadas: metas, recorde do Diário, ciclos de estudo e dias ótimos do mês. */
function WinsCard({ list }: { list: Achievement[] }) {
  return (
    <section className="card raised">
      <div className="card-head">
        <h2>Conquistas guardadas</h2>
        <button type="button" className="link link-like" onClick={() => go('concluidos')}>
          Ver todas
        </button>
      </div>
      <ul className="list">
        {list.map((a) => (
          <li key={a.id}>
            <button type="button" className="row" onClick={() => go(a.to)}>
              <span className="tile-icon small memo-win" aria-hidden="true">
                <Icon name={a.icon} size={18} />
              </span>
              <span className="row-body">
                <span className="row-title">
                  <strong>{a.value}</strong> {a.label}
                </span>
                <span className="muted small">{a.sub}</span>
              </span>
              <Icon name="right" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Todas as datas especiais (⋮ › Datas especiais), para editar as que não estão chegando. */
function AllDatesSheet({ list, onClose, onOpen, onNew }: { list: SpecialDate[]; onClose: () => void; onOpen: (s: SpecialDate) => void; onNew: () => void }) {
  const today = todayISO();
  const sorted = [...list].sort((a, b) => nextSpecial(a, today).date.localeCompare(nextSpecial(b, today).date));
  return (
    <Sheet
      title="Datas especiais"
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={() => { onClose(); onNew(); }}><Icon name="plus" size={18} /> Nova data especial</button>}
    >
      {sorted.length ? (
        <ul className="list">
          {sorted.map((s) => (
            <li key={s.id}>
              <button type="button" className="row" onClick={() => { onClose(); onOpen(s); }}>
                <span className="tile-icon small" aria-hidden="true"><Icon name="heart" size={18} /></span>
                <span className="row-body">
                  <span className="row-title">{s.title || 'Data especial'}</span>
                  <span className="muted small">{formatDMY(s.date)}</span>
                </span>
                <Icon name="right" size={18} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Guarde datas que importam (começo do namoro, mudança de casa…). Elas aparecem em Aniversários chegando, todo ano.</Empty>
      )}
    </Sheet>
  );
}

/** Criar ou editar uma data especial. */
function SpecialDateSheet({ item, onClose }: { item: SpecialDate; onClose: () => void }) {
  const { data, update } = useStore();
  const isNew = !data.specialDates.some((x) => x.id === item.id);
  const [s, setS] = useState<SpecialDate>(item);
  const people = [...data.people].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));

  function save() {
    if (!s.title.trim()) return notify('Dê um nome à data', 'Ex.: "Namoro com Ana".');
    if (!s.date) return notify('Escolha o dia', 'O dia em que aconteceu.');
    update(saveSpecialDate({ ...s, title: s.title.trim() }));
    notify(isNew ? 'Data guardada' : 'Data salva', 'Ela aparece em Aniversários chegando quando estiver perto.');
    onClose();
  }

  return (
    <Sheet
      title={isNew ? 'Nova data especial' : 'Data especial'}
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={save}>Salvar</button>}
    >
      <Field label="Nome">
        <input className="input" value={s.title} maxLength={60} placeholder="Ex.: Namoro com Ana" onChange={(e) => setS({ ...s, title: e.target.value })} autoFocus={isNew} />
      </Field>
      <Field label="Quando aconteceu">
        <input className="input" type="date" value={s.date} onChange={(e) => setS({ ...s, date: e.target.value })} />
      </Field>
      {people.length > 0 && (
        <Field label="Pessoa ligada (opcional)">
          <select className="input" value={s.personId ?? ''} onChange={(e) => setS({ ...s, personId: e.target.value || null })}>
            <option value="">Ninguém</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>{p.name || 'Sem nome'}</option>
            ))}
          </select>
        </Field>
      )}
      <p className="muted small">Todo ano, nos {DATES_AHEAD} dias antes, ela aparece em Memórias, com quantos anos faz.</p>
      {!isNew && (
        <button
          type="button"
          className="btn danger"
          style={{ marginTop: 16 }}
          onClick={async () => {
            if (await ask(`Excluir a data "${item.title}"?`)) {
              update(removeSpecialDate(item.id));
              onClose();
            }
          }}
        >
          <Icon name="trash" size={16} /> Excluir
        </button>
      )}
    </Sheet>
  );
}
