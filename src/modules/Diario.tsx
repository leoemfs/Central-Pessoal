import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import { cleanAddress, useSubAction } from '../router';
import { remove, upsert } from '../actions';
import type { AudioRef, JournalEntry, Photo } from '../types';
import { saveFile, shrinkImage } from '../files';
import { guardarAudio, Gravador } from '../Gravador';
import { Player } from '../Player';
import { tirarAudio } from './Audios';
import { PhotoThumb, PhotoViewer } from './Fotos';
import { addMonths, formatDate, formatDateTime, formatDMY, formatMonth, monthKey, nowTime, pad, relativeDay, toISO, todayISO, uid } from '../utils';
import { ask, Chips, Empty, Field, Icon, IconButton, MonthNav, notify, PageHeader, Pill, Sheet, type IconName } from '../ui';
import { PageMenuButton, usePageMenu } from '../PageMenu';
import { entryStart, fromEntry } from '../veioDe';
import { useVirar, VIRAR_ITEMS } from './Virar';
import { docFor, docToPlain, hasFormat } from '../richText';
import { RichView } from './RichView';
import type { RichNode } from '../types';

// E82: o editor de texto é o mesmo do Notebook e de Notas (carrega só quando abre o registro).
const RichEditor = lazy(() => import('./estudos/Editor'));
import { DiarioGuideCard, DiarioGuideSheet } from './DiarioGuia';
import { CardScreen, type CardDef } from '../Cards';
import { journalMet, peopleNames, seeOn, unseeOn } from '../pessoas';
import { isHidden } from '../setup';
import { lastOfDay } from '../fecharDia';
import { DayFacts, FecharDia } from './FecharDia';
import { currentStreak, dailyPrompt, mondayOf, weekDays, writtenDays } from '../journal';

/** O + do Diário (E79). */
const PLUS: { id: 'fechar' | 'nova'; label: string; hint: string; icon: IconName }[] = [
  { id: 'fechar', label: 'Fechar o dia', hint: 'Humor, uma linha e o resumo pronto', icon: 'moon' },
  { id: 'nova', label: 'Atualização no diário', hint: 'Acontecimento ou pensamento', icon: 'journal' },
];

/** Fotos por registro (N9.3). */
const MAX_PHOTOS = 6;

export const JOURNAL_TAGS = ['Pessoal', 'Trabalho', 'Família', 'Saúde', 'Estudos', 'Viagem', 'Revisão'];

const localDate = (iso: string) => toISO(new Date(iso));
const localTime = (iso: string) => {
  const d = new Date(iso);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

/** "Ana", "Ana e João", "Ana, João e Vó Maria". */
const joinNames = (n: string[]) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} e ${n[n.length - 1]}`);

/** Resumo exibido: o informado, ou o começo do texto. */
export function entrySummary(e: JournalEntry): string {
  if (e.summary.trim()) return e.summary.trim();
  const t = e.content.trim().replace(/\s+/g, ' ');
  return t.length > 120 ? `${t.slice(0, 117)}…` : t;
}

export function entryTitle(e: JournalEntry): string {
  return e.title.trim() || `Registro das ${localTime(e.createdAt)}`;
}

function dayLabel(iso: string): string {
  const day = localDate(iso);
  const rel = relativeDay(day);
  return rel === 'Hoje' || rel === 'Ontem' ? rel : formatDate(day, { day: '2-digit', month: 'long' });
}

export function Diario({ route }: ViewProps) {
  const [viewing, setViewing] = useState<{ photos: Photo[]; start: number } | null>(null);
  const { data, update } = useStore();
  const today = todayISO();
  const [month, setMonth] = useState(monthKey(today));
  const [editing, setEditing] = useState<JournalEntry | 'new' | null>(null);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string> | null>(null);
  const [tagFilter, setTagFilter] = useState('');
  // M44: a ordem fica no menu ⋮ e é lembrada.
  const order = data.settings.journalOrder;
  const [guide, setGuide] = useState(false);
  // E79: o + oferece Fechar o dia e Atualização; o aviso da noite abre a folha direto (#/diario/fechar).
  const [menu, setMenu] = useState(false);
  const [closing, setClosing] = useState(false);
  const { virar, node: virarNode } = useVirar();
  // I7: de volta da tarefa ou do compromisso: #/diario/abrir-<id> mostra o registro aberto, no mês dele.
  useEffect(() => {
    const id = /^abrir-(.+)$/.exec(route.sub)?.[1];
    if (!id) return;
    const e = data.journal.find((x) => x.id === id);
    if (e) {
      setSearching(false);
      setTagFilter('');
      setMonth(monthKey(localDate(e.createdAt)));
      setOpen(new Set([id]));
      window.setTimeout(() => document.getElementById(`reg-${id}`)?.scrollIntoView({ block: 'center' }), 60);
    }
    cleanAddress('diario');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);
  // E43: o guia fica no ⋮ (antes da busca); com o cartão arquivado, dá para trazê-lo de volta.
  const guideOff = data.settings.guidesOff.includes('diario');

  useSubAction(route, 'diario', {
    menu: () => setMenu(true),
    fechar: () => setClosing(true),
    nova: () => setEditing('new'),
    buscar: () => {
      setSearching(true);
      setQuery('');
      setOpen(null);
      setTagFilter('');
    },
  });

  usePageMenu([
    {
      id: 'ordem',
      label: order === 'antigos' ? 'Mais recentes primeiro' : 'Mais antigos primeiro',
      icon: order === 'antigos' ? 'down' : 'up',
      run: () => {
        update((d) => ({ ...d, settings: { ...d.settings, journalOrder: d.settings.journalOrder === 'antigos' ? 'recentes' : 'antigos' } }));
        setOpen(null);
      },
    },
    { id: 'guia', label: 'Como usar Diário', icon: 'info', run: () => setGuide(true) },
    guideOff && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'diario'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'diario') } })) },
  ]);

  const sorted = useMemo(() => [...data.journal].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [data.journal]);
  const lastIds = useMemo(() => lastOfDay(data.journal), [data.journal]);
  const counts = useMemo(() => monthCounts(data.journal), [data.journal]);
  const q = query.trim().toLowerCase();
  const pool = searching && q
    ? sorted.filter((e) => [e.title, e.summary, e.content, e.tag, e.prompt ?? '', ...peopleNames(data.people, e.people)].some((t) => t.toLowerCase().includes(q)))
    : searching
      ? []
      : sorted.filter((e) => monthKey(localDate(e.createdAt)) === month);
  const visible = tagFilter ? pool.filter((e) => e.tag === tagFilter) : [...pool];
  if (!(searching && q) && order === 'antigos') visible.reverse();
  // M44: fichas das etiquetas que têm registro (a escolhida fica mesmo sem registro).
  const tagOptions = [
    { value: '', label: <>Todas <span className="chip-count">{pool.length}</span></> },
    ...JOURNAL_TAGS.map((t) => ({ t, n: pool.filter((e) => e.tag === t).length }))
      .filter((x) => x.n > 0 || x.t === tagFilter)
      .map((x) => ({ value: x.t, label: <>{x.t} <span className="chip-count">{x.n}</span></> })),
  ];

  // Por padrão, o registro mais recente da lista aparece aberto.
  const openSet = open ?? new Set(visible[0] ? [visible[0].id] : []);
  function toggle(id: string) {
    const next = new Set(openSet);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setOpen(next);
  }
  function changeMonth(m: string) {
    setMonth(m);
    setOpen(null);
    setTagFilter('');
  }

  async function del(e: JournalEntry) {
    if (await ask(`Excluir o registro "${entryTitle(e)}"?`)) update(remove('journal', e.id));
  }

  const cards: CardDef[] = searching
    ? []
    : [
        { id: 'semana', label: 'Esta semana', node: <WeekCard entries={data.journal} today={today} /> },
      ];

  return (
    <>
      <PageHeader
        title="Meu diário"
        actions={!searching && <MonthNav label={formatMonth(month)} onPrev={() => changeMonth(addMonths(month, -1))} onNext={() => changeMonth(addMonths(month, 1))} pick={{ month, onPick: changeMonth, badge: (m) => { const n = counts.get(m) ?? 0; return n ? `${n} ${n === 1 ? 'registro' : 'registros'}` : null; } }} />}
        tabs={(!searching || q) && pool.length > 0 ? <Chips filter label="Etiqueta" value={tagFilter} onChange={(v) => { setTagFilter(v === tagFilter ? '' : v); setOpen(null); }} options={tagOptions} /> : undefined}
      />

      {searching && (
        <label className="search">
          <Icon name="search" size={18} />
          <input autoFocus placeholder="Buscar em todos os registros" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar no diário" />
          <button
            type="button"
            className="icon-btn"
            aria-label="Fechar busca"
            onClick={(e) => {
              e.preventDefault();
              setSearching(false);
              setQuery('');
              setOpen(null);
              setTagFilter('');
            }}
          >
            <Icon name="x" size={18} />
          </button>
        </label>
      )}

      {guide && <DiarioGuideSheet onClose={() => setGuide(false)} />}

      {/* E89: em tela grande, os registros ficam à esquerda e o apoio (guia e Esta semana) à direita. */}
      <div className="lado">
      <div className="lado-in">
      <div className="lado-apoio">
        {!searching && <DiarioGuideCard />}
        {cards.length > 0 && <CardScreen screen="diario" cards={cards} />}
      </div>

      <div className="feed">
        {searching && q && visible.length === 0 && <Empty>Nenhum registro encontrado.</Empty>}
        {visible.map((e) => {
          const isOpen = openSet.has(e.id) || (searching && q !== '');
          return (
            <article key={e.id} id={`reg-${e.id}`} className={`entry${isOpen ? ' open' : ''}${e.color ? ` nc-${e.color}` : ''}`}>
              <div className="entry-top">
                <span className="entry-day">{dayLabel(e.createdAt)}</span>
                <span className="entry-time">{formatDateTime(e.createdAt)}</span>
              </div>
              {e.prompt && (
                <p className="entry-prompt">
                  <Icon name="note" size={14} /> {e.prompt}
                </p>
              )}
              <h3 className="entry-title">{entryTitle(e)}</h3>
              {entrySummary(e) && <p className="entry-summary">{entrySummary(e)}</p>}
              {isOpen && e.content.trim() && (e.doc && hasFormat(e.doc) && docToPlain(e.doc) === e.content.replace(/\s+$/, '') ? <RichView doc={e.doc} className="entry-content" /> : <div className="entry-content">{e.content}</div>)}
              {isOpen && peopleNames(data.people, e.people).length > 0 && (
                <p className="muted small entry-people">
                  <Icon name="people" size={14} /> Com {joinNames(peopleNames(data.people, e.people))}
                </p>
              )}
              {isOpen && !!e.audios?.length && <div className="note-audios">{e.audios.map((a) => <Player key={a.id} audio={a} />)}</div>}
              {isOpen && e.photos.length > 0 && (
                <div className="photo-grid">
                  {e.photos.map((p, i) => (
                    <PhotoThumb key={p.id} photo={p} onClick={() => setViewing({ photos: e.photos, start: i })} />
                  ))}
                </div>
              )}
              {isOpen && lastIds.has(e.id) && <DayFacts day={localDate(e.createdAt)} />}
              <div className="entry-foot">
                {isOpen ? (
                  <>
                    {e.tag ? <span className="tag-pill">Registro {e.tag.toLowerCase()}</span> : <span />}
                    <div className="row-actions">
                      <IconButton icon="edit" label="Editar registro" onClick={() => setEditing(e)} />
                      <IconButton icon="trash" label="Excluir registro" tone="danger" onClick={() => del(e)} />
                      {!searching && <IconButton icon="up" label="Recolher registro" onClick={() => toggle(e.id)} />}
                      <PageMenuButton label="Mais ações do registro" items={VIRAR_ITEMS} onPick={(a) => virar(a, entryStart(e), fromEntry(e))} />
                    </div>
                  </>
                ) : (
                  <button type="button" className="expand-btn" onClick={() => toggle(e.id)}>
                    Expandir registro{e.photos.length > 0 && <span className="muted small"> · {e.photos.length} foto{e.photos.length > 1 ? 's' : ''}</span>}{!!e.audios?.length && <span className="muted small"> · {e.audios.length} áudio{e.audios.length > 1 ? 's' : ''}</span>} <Icon name="down" size={18} />
                  </button>
                )}
              </div>
            </article>
          );
        })}

        {!searching && visible.length === 0 && <Empty>{tagFilter ? `Nenhum registro de ${tagFilter.toLowerCase()} em ${formatMonth(month).toLowerCase()}.` : `Nenhum registro em ${formatMonth(month).toLowerCase()}. Toque em + para escrever.`}</Empty>}
      </div>
      </div>
      </div>

      {menu && (
        <Sheet title="Adicionar no Diário" onClose={() => setMenu(false)}>
          <div className="quick-list">
            {PLUS.map((a) => (
              <button key={a.id} type="button" className="tile" onClick={() => { setMenu(false); if (a.id === 'fechar') setClosing(true); else setEditing('new'); }}>
                <span className="tile-icon"><Icon name={a.icon} /></span>
                <span className="tile-text"><strong>{a.label}</strong><span className="muted">{a.hint}</span></span>
                <Icon name="right" size={18} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
      {closing && <FecharDia onClose={() => setClosing(false)} />}
      {editing && <EntryForm entry={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} onSaved={(e) => { changeMonth(monthKey(localDate(e.createdAt))); setOpen(new Set([e.id])); setSearching(false); }} />}
      {virarNode}
      {viewing && <PhotoViewer photos={viewing.photos} start={viewing.start} onClose={() => setViewing(null)} />}
    </>
  );
}

/** `preset` (M47): texto falado no botão +, para completar antes de publicar. */
export function EntryForm({ entry, preset, onClose, onSaved }: { entry?: JournalEntry; preset?: string; onClose: () => void; onSaved?: (e: JournalEntry) => void }) {
  const { data, update } = useStore();
  // N17.5b: com quem foi o dia (pessoas da lista; some com o módulo Pessoas guardado).
  const [withIds, setWithIds] = useState<string[]>(entry?.people ?? []);
  const folks = isHidden(data, 'pessoas') ? [] : [...data.people].filter((p) => p.name.trim()).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const [now] = useState(() => new Date().toISOString());
  const [date, setDate] = useState(entry ? localDate(entry.createdAt) : todayISO());
  const [time, setTime] = useState(entry ? localTime(entry.createdAt) : nowTime());
  const [title, setTitle] = useState(entry?.title ?? '');
  const [summary, setSummary] = useState(entry?.summary ?? '');
  // E82: o texto vem do editor (documento com formatação); `content` guarda o texto simples.
  const [startDoc] = useState(() => docFor(entry?.content ?? preset ?? '', entry?.doc));
  const docRef = useRef<RichNode>(startDoc);
  const [tag, setTag] = useState(entry?.tag ?? '');
  const [color, setColor] = useState(entry?.color ?? '');
  // M44: pergunta do dia (só em registro novo). `answered` = a pergunta que a pessoa escolheu responder.
  const [skip, setSkip] = useState(0);
  const [answered, setAnswered] = useState(entry?.prompt ?? '');
  const question = dailyPrompt(todayISO(), skip);
  const [error, setError] = useState('');
  // N9.3: fotos. As novas ficam só na tela até salvar (cancelar não guarda nada).
  const [photos, setPhotos] = useState<Photo[]>(entry?.photos ?? []);
  const [fresh, setFresh] = useState<Record<string, { blob: Blob; url: string }>>({});
  const [busy, setBusy] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  // M56.1: áudios. Os novos ficam só na tela até salvar, como as fotos.
  const [audios, setAudios] = useState<AudioRef[]>(entry?.audios ?? []);
  const [freshAudio, setFreshAudio] = useState<Record<string, { blob: Blob; url: string }>>({});
  const [gravar, setGravar] = useState(false);

  async function addPhotos(ev: ChangeEvent<HTMLInputElement>) {
    const files = [...(ev.target.files ?? [])].slice(0, MAX_PHOTOS - photos.length);
    ev.target.value = '';
    if (!files.length) return;
    setBusy(true);
    const added: Photo[] = [];
    const blobs: Record<string, { blob: Blob; url: string }> = {};
    for (const f of files) {
      try {
        const { blob, w, h } = await shrinkImage(f);
        const p: Photo = { id: uid(), type: 'image/jpeg', w, h };
        added.push(p);
        blobs[p.id] = { blob, url: URL.createObjectURL(blob) };
      } catch {
        setError('Uma das fotos não pôde ser aberta.');
      }
    }
    setPhotos((x) => [...x, ...added]);
    setFresh((x) => ({ ...x, ...blobs }));
    setBusy(false);
  }

  async function save() {
    const doc = docRef.current;
    const content = docToPlain(doc);
    if (!title.trim() && !content.trim() && !photos.length && !audios.length) return setError('Escreva um título ou o texto do registro.');
    try {
      for (const p of photos) if (fresh[p.id]) await saveFile(p.id, fresh[p.id].blob);
    } catch {
      return setError('Não deu para guardar as fotos neste aparelho.');
    }
    for (const a of audios) if (freshAudio[a.id] && !(await guardarAudio({ ref: a, blob: freshAudio[a.id].blob }))) return;
    // Novo registro: usa o horário exato da criação. Na edição, o horário pode ser ajustado.
    const createdAt = entry ? new Date(`${date}T${time || '00:00'}:00`).toISOString() : now;
    const e: JournalEntry = {
      id: entry?.id ?? uid(),
      createdAt,
      title: title.trim(),
      summary: summary.trim(),
      content: content.trim(),
      tag,
      photos,
      audios,
      prompt: answered,
      color,
      doc: hasFormat(doc) ? doc : null,
      people: withIds.filter((id) => data.people.some((p) => p.id === id)),
      updatedAt: new Date().toISOString(),
    };
    // E79: quem foi marcado em "Com quem foi o dia" já conta como Vi naquele dia.
    const met = journalMet(data, e, entry);
    const ids = met.people.map((p) => p.id);
    update((d) => seeOn(upsert('journal', e)(d), ids, met.day));
    if (ids.length) {
      const when = met.day === todayISO() ? 'hoje' : `em ${formatDMY(met.day).slice(0, 5)}`;
      notify('Encontro anotado', `Vi ${when}: ${joinNames(met.people.map((p) => p.name.trim()))}`, { action: { label: 'Desfazer', fn: () => update((d) => unseeOn(d, ids, met.day)) } });
    }
    onSaved?.(e);
    onClose();
  }

  return (
    <Sheet
      title={entry ? 'Editar registro' : 'Nova atualização'}
      badge={entry ? undefined : <Pill tone="green">Novo registro</Pill>}
      onClose={onClose}
      footer={
        <>
          {error && <p className="form-error">{error}</p>}
          <button type="button" className="btn block" data-salvar="" onClick={() => void save()} disabled={busy}>
            <Icon name="send" size={18} />
            <span className="green">{entry ? 'Salvar registro' : 'Publicar atualização'}</span>
          </button>
        </>
      }
    >
      {entry ? (
        <div className="form-row">
          <Field label="Data">
            <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Horário">
            <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
          </Field>
        </div>
      ) : (
        <div className="when-box">
          <span className="when">
            <Icon name="calendar" size={18} /> {formatDMY(date)}
          </span>
          <span className="when">
            <Icon name="clock" size={18} /> {time}
          </span>
          <span className="muted small">Data e horário preenchidos automaticamente.</span>
        </div>
      )}
      {!entry && (
        <section className={`prompt-card${answered ? ' used' : ''}`}>
          <span className="prompt-label">Pergunta do dia</span>
          <p className="prompt-q">{question}</p>
          <div className="prompt-actions">
            <button
              type="button"
              className="btn small primary"
              onClick={() => {
                setAnswered(question);
                if (!title.trim() || title === answered) setTitle(question);
              }}
            >
              Responder
            </button>
            <button type="button" className="btn small soft" onClick={() => setSkip((n) => n + 1)}>
              Outra pergunta
            </button>
          </div>
        </section>
      )}
      <Field label="Título">
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Dê um título para sua atualização…" autoFocus={!entry && !preset} />
      </Field>
      <Field label="Resumo" hint="Opcional — se ficar vazio, o começo do texto é usado.">
        <input className="input" value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="Uma pequena descrição do registro…" />
      </Field>
      <div className="field">
        <span className="field-label">Descrição completa</span>
        <Suspense fallback={<div className="input" style={{ minHeight: 160 }} />}>
          <RichEditor
            variant="diario"
            label="Descrição completa"
            doc={startDoc}
            onChange={(d) => (docRef.current = d)}
            placeholder="Escreva livremente sobre seu dia, acontecimentos, pensamentos e experiências…"
            card={{ value: color, onPick: setColor }}
            action={{ label: 'Salvar', icon: 'send', run: () => void save() }}
          />
        </Suspense>
      </div>
      {folks.length > 0 && (
        <div className="field">
          <span className="field-label">Com quem foi o dia (opcional)</span>
          <div className="chips wrap">
            {folks.map((p) => {
              const on = withIds.includes(p.id);
              return (
                <button key={p.id} type="button" aria-pressed={on} className={`chip-btn${on ? ' on' : ''}`} onClick={() => setWithIds((x) => (on ? x.filter((i) => i !== p.id) : [...x, p.id]))}>
                  {p.emoji.trim() ? `${p.emoji.trim()} ` : ''}
                  {p.name.trim()}
                </button>
              );
            })}
          </div>
        </div>
      )}
      <div className="field">
        <span className="field-label">Etiqueta (opcional)</span>
        <Chips label="Etiqueta" value={tag} onChange={(v) => setTag(v === tag ? '' : v)} options={JOURNAL_TAGS.map((t) => ({ value: t, label: t }))} />
      </div>
      <div className="field">
        <span className="field-label">Fotos e áudio {photos.length > 0 && <span className="muted small">({photos.length} de {MAX_PHOTOS} fotos)</span>}</span>
        {photos.length > 0 && (
          <div className="photo-grid">
            {photos.map((p) => (
              <PhotoThumb key={p.id} photo={p} src={fresh[p.id]?.url} onRemove={() => setPhotos((x) => x.filter((y) => y.id !== p.id))} />
            ))}
          </div>
        )}
        {audios.length > 0 && (
          <ul className="audios" style={{ marginTop: photos.length ? 10 : 0 }}>
            {audios.map((a) => (
              <li key={a.id} className="audio-linha">
                <Player audio={a} src={freshAudio[a.id]?.url} />
                <IconButton icon="x" label="Tirar o áudio" onClick={async () => (await tirarAudio(a)) && setAudios((x) => x.filter((y) => y.id !== a.id))} />
              </li>
            ))}
          </ul>
        )}
        <div className="diario-extras" style={{ marginTop: photos.length || audios.length ? 10 : 0 }}>
          {photos.length < MAX_PHOTOS && (
            <button type="button" className="btn" onClick={() => pick.current?.click()} disabled={busy}>
              <Icon name="image" size={18} /> {busy ? 'Preparando…' : 'Adicionar fotos'}
            </button>
          )}
          <button type="button" className="btn" onClick={() => setGravar(true)}>
            <Icon name="mic" size={18} /> Gravar áudio
          </button>
        </div>
        {gravar && (
          <Gravador
            title="Áudio do registro"
            semTitulo
            saveLabel="Pôr no registro"
            onClose={() => setGravar(false)}
            onSave={(g) => {
              setFreshAudio((x) => ({ ...x, [g.ref.id]: { blob: g.blob, url: URL.createObjectURL(g.blob) } }));
              setAudios((x) => [...x, g.ref]);
              setGravar(false);
              return true;
            }}
          />
        )}
        <input ref={pick} type="file" accept="image/*" multiple hidden onChange={addPhotos} />
      </div>
    </Sheet>
  );
}

/** Registros por mês (AAAA-MM), para o histórico por ano e mês. */
function monthCounts(entries: JournalEntry[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const e of entries) {
    const m = monthKey(localDate(e.createdAt));
    counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  return counts;
}

/** M44: cartão "Esta semana": dias com registro, sequência e o ritmo escolhido. */
function WeekCard({ entries, today }: { entries: JournalEntry[]; today: string }) {
  const { data } = useStore();
  const days = writtenDays(entries);
  const week = weekDays(mondayOf(today));
  const streak = currentStreak(days, today);
  const done = week.filter((d) => d <= today && days.has(d)).length;
  const r = data.settings.journalRhythm;
  const rhythm = r.mode === 'semana' ? `${Math.min(done, r.perWeek)} de ${r.perWeek} no seu ritmo` : `${done} ${done === 1 ? 'dia escrito' : 'dias escritos'} nesta semana`;
  return (
    <section className="card raised journal-week">
      <div className="card-head">
        <h2>Esta semana</h2>
        <a className="link" href="#/objetivos/revisoes">
          Ver na Revisão
        </a>
      </div>
      <div className="jw-days">
        {week.map((d, i) => (
          <div key={d} className="jw-day">
            {'STQQSSD'[i]}
            <span className={`jw-dot${days.has(d) ? ' on' : ''}${d === today ? ' today' : ''}${d > today ? ' fut' : ''}`}>{Number(d.slice(8))}</span>
          </div>
        ))}
      </div>
      <div className="jw-foot">
        {streak > 0 && <Pill tone="green">{streak === 1 ? '1 dia seguido' : `${streak} dias seguidos`}</Pill>}
        <span className="muted small">{rhythm}</span>
      </div>
    </section>
  );
}
