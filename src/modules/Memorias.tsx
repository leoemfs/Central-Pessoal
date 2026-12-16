import { useMemo, useState } from 'react';
import { useStore } from '../store';
import type { JournalEntry } from '../types';
import { formatDMY, todayISO } from '../utils';
import { Empty, Icon, PageHeader } from '../ui';
import { CardScreen, type CardDef } from '../Cards';
import { entryDay, memories } from '../journal';
import { goodEntries, milestone, pickMemory } from '../memorias';
import { entrySummary, entryTitle } from './Diario';
import { go } from '../router';
import { usePageMenu } from '../PageMenu';
import { DiarioGuideSheet } from './DiarioGuia';

/**
 * M69 Memórias, parte 1 (16/12): 3º espaço do Diário.
 * Cartões: Marco (só quando há), Neste dia (saiu do feed do Diário) e Uma lembrança boa.
 * Parte 2 (a fazer): Aniversários chegando + datas especiais e Conquistas guardadas.
 */
export function MemoriasPage() {
  const { data } = useStore();
  const [guide, setGuide] = useState(false);
  usePageMenu([{ id: 'guia', label: 'Como usar Diário', icon: 'info', run: () => setGuide(true) }]);
  const today = todayISO();
  const mark = useMemo(() => milestone(data.journal, today), [data.journal, today]);
  const thisDay = useMemo(() => memories(data.journal, today), [data.journal, today]);
  const good = useMemo(() => goodEntries(data.journal, data.moods, today), [data.journal, data.moods, today]);

  const cards: CardDef[] = [
    { id: 'marco', label: 'Marco', node: mark ? <MarkCard mark={mark} entries={data.journal} /> : null },
    { id: 'neste-dia', label: 'Neste dia', node: thisDay.length ? <ThisDayCard list={thisDay} /> : null },
    { id: 'lembranca', label: 'Uma lembrança boa', node: good.length ? <GoodMemoryCard list={good} /> : null },
  ];
  const empty = !mark && !thisDay.length && !good.length;

  return (
    <>
      <PageHeader title="Memórias" />
      <CardScreen screen="memorias" cards={cards} />
      {empty && (
        <section className="card">
          <Empty>
            <strong>Suas memórias aparecem aqui</strong>
            <br />
            Conforme você escreve no Diário, esta tela traz o que você viveu neste dia em outros meses, os seus marcos e lembranças de dias ótimos.
          </Empty>
          <button type="button" className="btn primary block" onClick={() => go('diario/nova')}>
            Escrever no Diário
          </button>
        </section>
      )}
      {guide && <DiarioGuideSheet onClose={() => setGuide(false)} />}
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
