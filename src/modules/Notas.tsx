import { EscreverLinha } from '../EscreverLinha';
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress, go, useSubAction } from '../router';
import { useStore } from '../store';
import { remove, upsert } from '../actions';
import type { AudioRef, BecomeKind, Note, NoteKind } from '../types';
import { todayISO, uid } from '../utils';
import { ask, Empty, Icon, IconButton, notify, PageHeader, Pill, Segmented, Sheet, swapSheet, type IconName } from '../ui';
import { usePageMenu } from '../PageMenu';
import { fromNote, noteTitle } from '../veioDe';
import { useVirar, VIRAR_ITEMS } from './Virar';
import { NotasGuideCard, NotasGuideSheet } from './NotasGuia';
import { AreaSugs } from './Sugestoes';
import {
  archived as archivedOf, BECOME, becameRoute, categoryCounts, transformNote, dropCategory, IDEA_STATUSES, ideaGroups, isBlankNote, newNote, noteSection, renameCategory, switchKind, visibleNotes,
  addItem, checkItems, formatRemind, fromChecklist, notePreview, remindPresets, removeItem, setItemText, setNoteReminder, syncNoteReminder, toChecklist, toggleItem,
} from '../notas';
import { docFor, docToPlain } from '../richText';
import { Btn, EditBar } from './estudos/EditBar';
import { AudioLinha, AudioPlayer, NotaEmAudio } from './Audio';
import { TranscreverSheet } from './Transcrever';
import { comTranscricao } from '../transcrever';
import { transcreveAqui } from '../transcreverAudio';
import { clock } from '../audio';

// E82: o editor de texto é o mesmo do Notebook (carrega só quando abre uma nota).
const RichEditor = lazy(() => import('./estudos/Editor'));

/**
 * Notas e Banco de ideias (M17). Telas: #/arquivo (Notas, fichas de categoria) · #/ideias (situação e etiqueta)
 * · #/notasarq (Arquivados, aberto pelo ⋮ desde o E85; o 3º espaço da barra virou Listas). Endereços de ação: <tela>/menu (+), /nova, /ideia, /audio (M56.1), /categorias, /abrir-<id> (busca).
 */

type Mode = 'notas' | 'ideias' | 'arquivados';
const BASE: Record<Mode, string> = { notas: 'arquivo', ideias: 'ideias', arquivados: 'notasarq' };

function formatUpdated(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '');
}

const nowISO = () => new Date().toISOString();

export const NotasPage = ({ route }: ViewProps) => <NotesScreen route={route} mode="notas" />;
export const IdeiasPage = ({ route }: ViewProps) => <NotesScreen route={route} mode="ideias" />;
export const ArquivadosPage = ({ route }: ViewProps) => <NotesScreen route={route} mode="arquivados" />;

function NotesScreen({ route, mode }: ViewProps & { mode: Mode }) {
  const base = BASE[mode];
  const { data, update } = useStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [menu, setMenu] = useState(false);
  const [cats, setCats] = useState(false);
  const [quick, setQuick] = useState('');
  const [transform, setTransform] = useState(false);
  const [noteMenu, setNoteMenu] = useState(false);
  const [bellPick, setBellPick] = useState(false);
  const { virar, node: virarNode } = useVirar();
  const [catPick, setCatPick] = useState(false);
  const [guide, setGuide] = useState(false);
  const [gravar, setGravar] = useState(false);
  // M56.3: Transcrever, só no computador. `textoNovo` refaz o editor, que só lê o texto ao abrir.
  const [podeTexto] = useState(transcreveAqui);
  const [transcrever, setTranscrever] = useState<AudioRef | null>(null);
  const [textoNovo, setTextoNovo] = useState(0);
  // M51: desfazer (fotos da nota antes de cada mudança; uma por segundo ao digitar).
  const hist = useRef<{ id: string; at: number; stack: Partial<Note>[] }>({ id: '', at: 0, stack: [] });
  const [, setHistN] = useState(0);
  const grid = mode !== 'ideias' && data.settings.notesView !== 'lista';
  usePageMenu([
    mode !== 'ideias' && {
      id: 'notes-view',
      label: grid ? 'Ver em lista' : 'Ver em grade',
      icon: grid ? 'list' : 'grid',
      run: () => update((d) => ({ ...d, settings: { ...d.settings, notesView: grid ? 'lista' : 'grade' } })),
    },
    // E85: Arquivados saiu da barra (o espaço virou Listas) e mora aqui no ⋮.
    mode !== 'arquivados' && { id: 'arquivados', label: 'Arquivados', icon: 'archive', run: () => go('notasarq') },
    { id: 'guia', label: 'Como usar Notas', icon: 'info', run: () => setGuide(true) },
    mode === 'notas' && data.settings.guidesOff.includes('arquivo') && { id: 'guia-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'arquivo'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'arquivo') } })) },
  ]);

  const selected = data.notes.find((n) => n.id === selectedId) ?? null;
  const names = mode === 'ideias' ? data.settings.ideaTags : data.settings.noteCategories;
  // A ficha escolhida pode ter sido apagada em Categorias.
  const active = filter && names.includes(filter) ? filter : '';

  useSubAction(route, base, {
    menu: () => setMenu(true),
    nova: () => create('nota'),
    ideia: () => create('ideia'),
    audio: () => setGravar(true),
    categorias: () => setCats(true),
  });
  // Vindo da busca ou de outra tela: #/<tela>/abrir-<id>.
  useEffect(() => {
    const m = /^abrir-(.+)$/.exec(route.sub);
    if (!m) return;
    setSelectedId(m[1]);
    cleanAddress(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);

  /** Troca a nota aberta, descartando a anterior se ela ficou vazia. */
  function select(id: string | null) {
    if (selected && selected.id !== id && isBlankNote(selected)) update(remove('notes', selected.id));
    setSelectedId(id);
  }

  function create(kind: NoteKind) {
    const category = (kind === 'ideia') === (mode === 'ideias') ? active : '';
    const note = newNote(uid(), kind, nowISO(), { category });
    if (selected && isBlankNote(selected)) update(remove('notes', selected.id));
    update(upsert('notes', note));
    const target = noteSection(note);
    if (target === base) setSelectedId(note.id);
    // Depois do useSubAction limpar o endereço desta tela.
    else setTimeout(() => go(`${target}/abrir-${note.id}`), 0);
  }

  function change(patch: Partial<Note>, typing = false) {
    if (!selected) return;
    const h = hist.current;
    if (h.id !== selected.id) Object.assign(h, { id: selected.id, at: 0, stack: [] });
    const now = Date.now();
    if (!typing || now - h.at > 1200) {
      h.stack.push({ title: selected.title, content: selected.content, doc: selected.doc, checklist: selected.checklist, color: selected.color, category: selected.category });
      if (h.stack.length > 50) h.stack.shift();
      setHistN((x) => x + 1);
    }
    h.at = typing ? now : 0;
    const next = { ...selected, ...patch, updatedAt: nowISO() };
    update((d) => syncNoteReminder(upsert('notes', next)(d), next.id));
  }

  function undo() {
    const h = hist.current;
    const prev = selected && h.id === selected.id ? h.stack.pop() : undefined;
    if (!selected || !prev) return notify('Nada para desfazer');
    h.at = 0;
    setHistN((x) => x + 1);
    update((d) => syncNoteReminder(upsert('notes', { ...selected, ...prev, updatedAt: nowISO() })(d), selected.id));
  }

  function toggleChecklist() {
    if (!selected) return;
    const on = !selected.checklist;
    change({ checklist: on, content: on ? toChecklist(selected.content) : fromChecklist(selected.content) });
    notify(on ? 'Cada linha virou uma caixinha' : 'Voltou a ser texto');
  }

  function remind(at: string | null) {
    if (!selected) return;
    const id = selected.id;
    update((d) => setNoteReminder(d, id, at));
    setBellPick(false);
    notify(at ? `Lembrete: ${formatRemind(at, todayISO())}` : 'Lembrete tirado', at ? 'Está na Agenda e vai para o Google Agenda.' : undefined);
  }

  async function copyText() {
    if (!selected) return;
    setNoteMenu(false);
    const text = [selected.title.trim(), selected.checklist ? checkItems(selected.content).map((x) => `${x.done ? '☑' : '☐'} ${x.text}`).join('\n') : selected.content.trim()].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      notify('Texto copiado');
    } catch {
      notify('Não deu para copiar');
    }
  }

  function toggleArchive() {
    if (!selected) return;
    const was = selected.archived;
    change({ archived: !was });
    setSelectedId(null);
    notify(was ? `Voltou para ${selected.kind === 'ideia' ? 'Ideias' : 'Notas'}` : 'Foi para Arquivados');
  }

  function toggleKind() {
    if (!selected) return;
    const next = switchKind(selected, nowISO());
    update((d) => syncNoteReminder(upsert('notes', next)(d), next.id));
    setSelectedId(null);
    notify(next.kind === 'ideia' ? 'Agora é uma ideia' : 'Agora é uma nota', next.archived ? undefined : next.kind === 'ideia' ? 'Está em Ideias.' : 'Está em Notas.');
  }

  async function del() {
    if (!selected) return;
    if (isBlankNote(selected) || await ask(`Excluir "${selected.title || 'Sem título'}"?`, selected.audios?.length ? { text: 'O áudio também é apagado deste aparelho e do seu Google Drive.' } : {})) {
      const id = selected.id;
      update((d) => syncNoteReminder(remove('notes', id)(d), id));
      setSelectedId(null);
    }
  }

  function addQuick(e: FormEvent) {
    e.preventDefault();
    const title = quick.trim();
    if (!title) return;
    update(upsert('notes', newNote(uid(), 'ideia', nowISO(), { title, category: active })));
    setQuick('');
    notify('Ideia anotada');
  }

  const counts = useMemo(() => {
    if (mode === 'notas') return categoryCounts(data.notes);
    const out: Record<string, number> = {};
    for (const n of data.notes) if (n.kind === 'ideia' && !n.archived && n.category) out[n.category] = (out[n.category] ?? 0) + 1;
    return out;
  }, [data.notes, mode]);

  const sections = useMemo((): { label: string | null; items: Note[] }[] => {
    if (mode === 'notas') return [{ label: null, items: visibleNotes(data.notes, active) }];
    if (mode === 'ideias') return ideaGroups(data.notes, active).map((g) => ({ label: `${g.label} · ${g.items.length}`, items: g.items }));
    const a = archivedOf(data.notes);
    return [
      { label: a.ideas.length ? `Ideias · ${a.ideas.length}` : null, items: a.ideas },
      { label: a.notes.length ? `Notas · ${a.notes.length}` : null, items: a.notes },
    ].filter((s) => s.items.length);
  }, [data.notes, mode, active]);
  const total = sections.reduce((s, x) => s + x.items.length, 0);
  const kindTotal = mode === 'arquivados' ? 0 : data.notes.filter((n) => !n.archived && n.kind === (mode === 'ideias' ? 'ideia' : 'nota')).length;

  const emptyText =
    mode === 'notas'
      ? active ? 'Nenhuma nota nessa categoria.' : 'Nenhuma nota ainda. Toque no + para criar.'
      : mode === 'ideias'
        ? active ? 'Nenhuma ideia com essa etiqueta.' : 'Seu banco de ideias está vazio. Anote a primeira aqui em cima.'
        : 'Nada arquivado. Pelo botão de arquivar, dentro de uma nota ou ideia, ela vem para cá.';

  return (
    <>
      <PageHeader
        title={mode === 'notas' ? 'Notas' : mode === 'ideias' ? 'Ideias' : 'Arquivados'}
        tabs={
          mode === 'arquivados' ? undefined : (
            <div className="chips" role="radiogroup" aria-label={mode === 'ideias' ? 'Etiqueta' : 'Categoria'}>
              {['', ...names].map((c) => (
                <button key={c || '_todas'} type="button" role="radio" aria-checked={active === c} className={`chip-btn${active === c ? ' on' : ''}`} onClick={() => setFilter(c)}>
                  {c || 'Todas'} <span className="chip-count">{c ? counts[c] ?? 0 : kindTotal}</span>
                </button>
              ))}
              <button type="button" className="chip-btn chip-add" onClick={() => setCats(true)}>
                <Icon name="plus" size={14} /> Nova
              </button>
            </div>
          )
        }
      />

      {mode === 'notas' && !selected && <NotasGuideCard />}
      {/* M53.3: nota com dia marcado ou com lista de compras. */}
      {mode === 'notas' && !selected && !active && <AreaSugs area="notas" />}
      {guide && <NotasGuideSheet onClose={() => setGuide(false)} />}

      <div className="notes-wrap">
      <div className={`notes${selected ? ' has-selection' : ''}`}>
        <aside className={`card notes-list${grid ? ' as-grid' : ''}`}>
          {mode === 'ideias' && (
            <form className="idea-quick" onSubmit={addQuick}>
              <input id="idea-quick" placeholder="Anotar uma ideia…" value={quick} onChange={(e) => setQuick(e.target.value)} aria-label="Anotar uma ideia" autoComplete="off" />
              <button type="submit" className="btn primary small" disabled={!quick.trim()}>Anotar</button>
            </form>
          )}
          {mode === 'arquivados' && total > 0 && <p className="muted small notes-hint">Aqui ficam as notas e ideias arquivadas. Abra uma para trazer de volta.</p>}
          {total === 0 ? (
            <Empty>{emptyText}</Empty>
          ) : (
            sections.map((s, i) => (
              <div key={s.label ?? i}>
                {s.label && <h3 className="notes-group">{s.label}</h3>}
                {grid ? (
                  <div className="note-grid">
                    {s.items.map((n) => <NoteCard key={n.id} note={n} onOpen={() => select(n.id)} />)}
                  </div>
                ) : (
                <ul className="list">
                  {s.items.map((n) => (
                    <li key={n.id}>
                      <button type="button" className={`note-item${n.id === selectedId ? ' on' : ''}${n.color ? ` nc-${n.color}` : ''}`} onClick={() => select(n.id)}>
                        <span className="row-title">
                          {n.kind === 'ideia' && <Icon name="bulb" size={14} />}
                          {n.pinned && <Icon name="pin" size={13} />} {n.title.trim() || 'Sem título'}
                        </span>
                        {n.content.trim() && <span className="note-preview">{(n.checklist ? fromChecklist(n.content) : n.content).trim().slice(0, 90)}</span>}
                        <span className="note-meta">
                          {n.category && <Pill tone={n.kind === 'ideia' ? 'green' : 'gray'}>{n.category}</Pill>}
                          {n.kind === 'ideia' && mode === 'arquivados' && <Pill>{IDEA_STATUSES.find((x) => x.value === n.status)?.label}</Pill>}
                          {n.remindAt && <Pill tone="blue">🔔 {formatRemind(n.remindAt, todayISO())}</Pill>}
                          {n.audios?.map((a) => <Pill key={a.id}><Icon name="mic" size={12} /> {clock(a.secs)}</Pill>)}
                          <span className="muted small">{formatUpdated(n.updatedAt)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                )}
              </div>
            ))
          )}
        </aside>

        <section className={`card notes-editor${selected?.color ? ` nc-${selected.color}` : ''}`}>
          {selected ? (
            <>
              <div className="editor-bar">
                <button type="button" className="btn ghost small back" onClick={() => select(null)}>
                  <Icon name="left" size={16} /> Voltar
                </button>
                <span className="muted small note-saved">{formatUpdated(selected.updatedAt)}</span>
                <div className="row-actions">
                  <IconButton icon="pin" label={selected.pinned ? 'Desafixar' : 'Fixar no início'} active={selected.pinned} onClick={() => change({ pinned: !selected.pinned })} />
                  <IconButton icon="archive" label={selected.archived ? 'Desarquivar' : 'Arquivar'} active={selected.archived} onClick={toggleArchive} />
                  <IconButton icon="moreV" label="Mais ações" onClick={() => setNoteMenu(true)} />
                </div>
              </div>
              <input className="note-title" placeholder={selected.kind === 'ideia' ? 'Qual é a ideia?' : 'Título'} value={selected.title} onChange={(e) => change({ title: e.target.value }, true)} aria-label="Título" autoFocus={isBlankNote(selected)} />
              <div className="note-tags">
                <button type="button" className="note-cat" onClick={() => setCatPick(true)}>
                  <Icon name="tag" size={14} /> {selected.category || (selected.kind === 'ideia' ? 'Etiqueta' : 'Categoria')} <Icon name="down" size={14} />
                </button>
                {selected.remindAt && (
                  <button type="button" className="note-bell" onClick={() => setBellPick(true)}>
                    <Icon name="bell" size={13} /> {formatRemind(selected.remindAt, todayISO())}
                  </button>
                )}
              </div>
              {selected.kind === 'ideia' && (
                <div className="note-status">
                  <Segmented label="Situação da ideia" options={IDEA_STATUSES.map((s) => ({ value: s.value, label: s.label }))} value={selected.status} onChange={(status) => change({ status })} />
                </div>
              )}
              {selected.became && <BecameBanner note={selected} />}
              {selected.audios?.map((a) => (
                <div key={a.id}>
                  <AudioPlayer audio={a} label="Áudio da nota" />
                  {podeTexto && (
                    <button type="button" className="btn small au-to-text" onClick={() => setTranscrever(a)}>
                      <Icon name="note" size={14} /> Transcrever
                    </button>
                  )}
                </div>
              ))}
              {(() => {
                // E82: a barra única (cor · N · I · realce · lista · caixinhas | desfazer | Transformar).
                const card = { value: selected.color, onPick: (color: string) => change({ color }) };
                const boxes = <Btn icon="checkCircle" label={selected.checklist ? 'Tirar as caixinhas' : 'Caixinhas'} on={selected.checklist} onClick={toggleChecklist} />;
                const action = selected.became ? undefined : { label: 'Transformar', icon: 'send' as const, always: true, run: () => setTransform(true) };
                return selected.checklist ? (
                  <>
                    <ChecklistEditor content={selected.content} onChange={(content, typing) => change({ content }, typing)} />
                    <div className="ed v-notas">
                      <div className="ed-bar">
                        <EditBar editor={null} variant="notas" card={card} after={boxes} onUndo={undo} action={action} />
                      </div>
                    </div>
                  </>
                ) : (
                  <Suspense fallback={<div className="note-body" />}>
                    <RichEditor
                      key={`${selected.id}-${textoNovo}`}
                      variant="notas"
                      label="Texto"
                      doc={docFor(selected.content, selected.doc)}
                      onChange={(doc) => change({ doc, content: docToPlain(doc) }, true)}
                      placeholder={selected.kind === 'ideia' ? 'Detalhes, por que vale a pena, primeiros passos…' : 'Escreva aqui…'}
                      card={card}
                      after={boxes}
                      action={action}
                    />
                  </Suspense>
                );
              })()}
            </>
          ) : (
            <Empty>{mode === 'ideias' ? 'Toque numa ideia para abrir.' : 'Selecione uma nota ou crie uma nova.'}</Empty>
          )}
        </section>
      </div>
      </div>

      {noteMenu && selected && (
        <Sheet title={selected.title.trim() || 'Sem título'} onClose={() => setNoteMenu(false)}>
          <div className="quick-list">
            <button type="button" className="tile" onClick={() => { setNoteMenu(false); setBellPick(true); }}>
              <span className="tile-icon"><Icon name="bell" /></span>
              <span className="tile-text"><strong>Lembrar mais tarde</strong><span className="muted">{selected.remindAt ? formatRemind(selected.remindAt, todayISO()) : 'Aviso pela Agenda e pelo Google Agenda'}</span></span>
            </button>
            {VIRAR_ITEMS.map((it) => (
              <button key={it.id} type="button" className="tile" onClick={() => { setNoteMenu(false); virar(it.id, noteTitle(selected), fromNote(selected)); }}>
                <span className="tile-icon"><Icon name={it.icon as IconName} /></span>
                <span className="tile-text"><strong>{it.label}</strong><span className="muted">{selected.kind === 'ideia' ? 'A ideia continua aqui' : 'A nota continua aqui'}</span></span>
              </button>
            ))}
            <button type="button" className="tile" onClick={() => { setNoteMenu(false); toggleKind(); }}>
              <span className="tile-icon"><Icon name={selected.kind === 'ideia' ? 'note' : 'bulb'} /></span>
              <span className="tile-text"><strong>{selected.kind === 'ideia' ? 'Virar nota comum' : 'Virar ideia'}</strong><span className="muted">{selected.kind === 'ideia' ? 'Vai para Notas' : 'Vai para o Banco de ideias'}</span></span>
            </button>
            <button type="button" className="tile" onClick={() => void copyText()}>
              <span className="tile-icon"><Icon name="list" /></span>
              <span className="tile-text"><strong>Copiar texto</strong></span>
            </button>
            <button type="button" className="tile" onClick={() => { setNoteMenu(false); del(); }}>
              <span className="tile-icon"><Icon name="trash" /></span>
              <span className="tile-text"><strong>Excluir</strong></span>
            </button>
          </div>
        </Sheet>
      )}
      {virarNode}
      {transcrever && selected && (
        <TranscreverSheet
          audio={transcrever}
          onClose={() => setTranscrever(null)}
          onSave={(texto) => {
            change(comTranscricao(selected, texto));
            setTextoNovo((n) => n + 1);
            notify('Texto colocado na nota');
          }}
        />
      )}
      {bellPick && selected && <BellSheet current={selected.remindAt} onPick={remind} onClose={() => setBellPick(false)} />}
      {catPick && selected && (
        <Sheet title={selected.kind === 'ideia' ? 'Etiqueta da ideia' : 'Categoria da nota'} onClose={() => setCatPick(false)}>
          <div className="quick-list">
            {(selected.kind === 'ideia' ? data.settings.ideaTags : data.settings.noteCategories).map((c) => (
              <button key={c} type="button" className="tile" onClick={() => { change({ category: selected.category === c ? '' : c }); setCatPick(false); }}>
                <span className="tile-icon"><Icon name={selected.category === c ? 'check' : 'tag'} /></span>
                <span className="tile-text"><strong>{c}</strong></span>
              </button>
            ))}
            {selected.category && (
              <button type="button" className="tile" onClick={() => { change({ category: '' }); setCatPick(false); }}>
                <span className="tile-icon"><Icon name="x" /></span>
                <span className="tile-text"><strong>Sem {selected.kind === 'ideia' ? 'etiqueta' : 'categoria'}</strong></span>
              </button>
            )}
            <button type="button" className="tile" onClick={() => { setCatPick(false); setCats(true); }}>
              <span className="tile-icon"><Icon name="plus" /></span>
              <span className="tile-text"><strong>Nova ou editar</strong><span className="muted">Abre Categorias</span></span>
            </button>
          </div>
        </Sheet>
      )}

      {menu && (
        <Sheet title="Criar" onClose={() => setMenu(false)}>
          <div className="quick-list">
            <EscreverLinha onOpen={() => setMenu(false)} />
            {([
              { kind: 'nota', icon: 'note', title: 'Nova nota', hint: 'Texto livre, com categoria' },
              { kind: 'ideia', icon: 'bulb', title: 'Nova ideia', hint: 'Vai para o Banco de ideias' },
            ] as const).map((it) => (
              <button key={it.kind} type="button" className="tile" onClick={() => { setMenu(false); create(it.kind); }}>
                <span className="tile-icon"><Icon name={it.icon} /></span>
                <span className="tile-text"><strong>{it.title}</strong><span className="muted">{it.hint}</span></span>
                <Icon name="right" size={18} />
              </button>
            ))}
            <button type="button" className="tile" onClick={() => swapSheet(() => { setMenu(false); setGravar(true); })}>
              <span className="tile-icon"><Icon name="mic" /></span>
              <span className="tile-text"><strong>Nota em áudio</strong><span className="muted">Gravar até 10 minutos</span></span>
              <Icon name="right" size={18} />
            </button>
          </div>
          <div className="add-menu-sep" />
          <button type="button" className="tile" onClick={() => { setMenu(false); setCats(true); }}>
            <span className="tile-icon"><Icon name="tag" /></span>
            <span className="tile-text"><strong>Categorias</strong><span className="muted">Das notas e etiquetas das ideias</span></span>
            <Icon name="right" size={18} />
          </button>
        </Sheet>
      )}
      {cats && <CategoriesSheet onClose={() => setCats(false)} />}
      {gravar && (
        <NotaEmAudio
          category={mode === 'notas' ? active : ''}
          onClose={() => setGravar(false)}
          onSaved={(n) => {
            notify('Nota em áudio guardada', n.title || undefined);
            if (mode === 'notas') select(n.id);
            // Espera a janela sair do histórico antes de trocar de tela.
            else setTimeout(() => go(`arquivo/abrir-${n.id}`), 150);
          }}
        />
      )}
      {transform && selected && (
        <TransformSheet
          note={selected}
          onClose={() => setTransform(false)}
          onDone={(kind) => {
            setTransform(false);
            setSelectedId(null);
            notify(`${BECOME[kind].done} ✓`, 'A nota foi para Arquivados, com o atalho.');
          }}
        />
      )}
    </>
  );
}

/** "✓ Virou tarefa" com o atalho para abrir (ou o aviso, se lá foi apagado). */
function BecameBanner({ note }: { note: Note }) {
  const { data } = useStore();
  const b = note.became!;
  const to = becameRoute(data, b);
  return (
    <div className="note-became">
      <span>
        <Icon name="check" size={16} /> <strong>{BECOME[b.kind].done}</strong>
        <span className="muted small"> · {to ? BECOME[b.kind].where : `foi apagada em ${BECOME[b.kind].where}`}</span>
      </span>
      {to && (
        <button type="button" className="btn primary small" onClick={() => go(to)}>
          Abrir
        </button>
      )}
    </div>
  );
}

const TRANSFORM_OPTIONS: { kind: BecomeKind; icon: 'tasks' | 'calendar' | 'cap' | 'cart' | 'target'; hint: string }[] = [
  { kind: 'tarefa', icon: 'tasks', hint: 'Agenda · prazo opcional, vai para o Google Tarefas' },
  { kind: 'compromisso', icon: 'calendar', hint: 'Agenda · dia e hora, aviso pelo Google Agenda' },
  { kind: 'notebook', icon: 'cap', hint: 'Estudos · o texto vira a primeira página' },
  { kind: 'lista', icon: 'cart', hint: 'Listas · cada linha vira um item' },
  { kind: 'meta', icon: 'target', hint: 'Meta de carreira · aparece em Evolução' },
];

/** M17 parte 2: escolher no que a nota vira; tarefa, compromisso e lista pedem um detalhe antes. */
function TransformSheet({ note, onClose, onDone }: { note: Note; onClose: () => void; onDone: (k: BecomeKind) => void }) {
  const { data, update } = useStore();
  const [kind, setKind] = useState<BecomeKind | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [categoryId, setCategoryId] = useState(data.listCategories.find((c) => c.kind === 'checklist')?.id ?? data.listCategories[0]?.id ?? '');

  function run(k: BecomeKind) {
    update((d) => transformNote(d, note.id, { kind: k, date: date || null, time, categoryId }, uid(), nowISO()));
    onDone(k);
  }
  function pick(k: BecomeKind) {
    if (k === 'compromisso') setDate((v) => v || todayISO());
    if (k === 'tarefa' || k === 'compromisso' || k === 'lista') setKind(k);
    else run(k);
  }

  if (kind) {
    const ok = kind !== 'compromisso' || !!date;
    return (
      <Sheet
        title={`Virar ${BECOME[kind].label.toLowerCase()}`}
        onClose={onClose}
        footer={
          <button type="button" className="btn primary block" disabled={!ok || (kind === 'lista' && !categoryId)} onClick={() => run(kind)}>
            Criar {BECOME[kind].label.toLowerCase()}
          </button>
        }
      >
        <p className="muted small" style={{ marginBottom: 12 }}>
          “{note.title.trim() || 'Sem título'}”{kind === 'lista' ? ' · cada linha do texto vira um item.' : ''}
        </p>
        {kind === 'tarefa' && (
          <label className="field">
            <span className="field-label">Prazo (opcional)</span>
            <input className="input" type="date" id="tr-date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
        )}
        {kind === 'compromisso' && (
          <div className="tr-row">
            <label className="field">
              <span className="field-label">Dia</span>
              <input className="input" type="date" id="tr-date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label className="field">
              <span className="field-label">Hora (vazio = dia todo)</span>
              <input className="input" type="time" id="tr-time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>
        )}
        {kind === 'lista' && (
          <div className="chips wrap" role="radiogroup" aria-label="Categoria da lista">
            {data.listCategories.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={categoryId === c.id} className={`chip-btn${categoryId === c.id ? ' on' : ''}`} onClick={() => setCategoryId(c.id)}>
                {c.name}
              </button>
            ))}
          </div>
        )}
      </Sheet>
    );
  }

  return (
    <Sheet title="Transformar em" onClose={onClose}>
      <p className="muted small" style={{ marginBottom: 10 }}>O texto vai junto. {note.kind === 'ideia' ? 'A ideia' : 'A nota'} vai para Arquivados, com o atalho para o que virou.</p>
      <div className="quick-list">
        {TRANSFORM_OPTIONS.map((o) => (
          <button key={o.kind} type="button" className="tile" onClick={() => pick(o.kind)}>
            <span className="tile-icon"><Icon name={o.icon} /></span>
            <span className="tile-text"><strong>{BECOME[o.kind].label}</strong><span className="muted">{o.hint}</span></span>
            <Icon name="right" size={18} />
          </button>
        ))}
      </div>
    </Sheet>
  );
}

/** Categorias das notas e etiquetas das ideias: criar, renomear e apagar. */
function CategoriesSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const groups: { key: 'noteCategories' | 'ideaTags'; kind: NoteKind; title: string; hint: string }[] = [
    { key: 'noteCategories', kind: 'nota', title: 'Categorias das notas', hint: 'Ex.: Inspiração, Ideia solta, Lembrete' },
    { key: 'ideaTags', kind: 'ideia', title: 'Etiquetas das ideias', hint: 'Ex.: App, Pessoal, Casa' },
  ];
  const [draft, setDraft] = useState<Record<string, string>>({});

  function setNames(key: 'noteCategories' | 'ideaTags', names: string[], notes?: (n: Note[]) => Note[]) {
    update((d) => ({ ...d, notes: notes ? notes(d.notes) : d.notes, settings: { ...d.settings, [key]: names } }));
  }

  return (
    <Sheet title="Categorias" onClose={onClose}>
      {groups.map((g) => {
        const names = data.settings[g.key];
        const value = draft[g.key] ?? '';
        const add = (e: FormEvent) => {
          e.preventDefault();
          const name = value.trim().slice(0, 30);
          if (!name) return;
          if (names.some((n) => n.toLowerCase() === name.toLowerCase())) return notify('Essa já existe');
          setNames(g.key, [...names, name]);
          setDraft({ ...draft, [g.key]: '' });
        };
        return (
          <section key={g.key} className="cat-group">
            <h3>{g.title}</h3>
            <ul className="cat-names">
              {names.map((name) => (
                <li key={name}>
                  <input
                    className="input"
                    defaultValue={name}
                    aria-label={`Renomear ${name}`}
                    maxLength={30}
                    onBlur={(e) => {
                      const to = e.target.value.trim();
                      if (!to || to === name) { e.target.value = name; return; }
                      if (names.some((n) => n !== name && n.toLowerCase() === to.toLowerCase())) { e.target.value = name; notify('Essa já existe'); return; }
                      setNames(g.key, names.map((n) => (n === name ? to : n)), (ns) => renameCategory(ns, g.kind, name, to));
                    }}
                  />
                  <IconButton icon="trash" label={`Apagar ${name}`} tone="danger" onClick={() => setNames(g.key, names.filter((n) => n !== name), (ns) => dropCategory(ns, g.kind, name))} />
                </li>
              ))}
            </ul>
            <form className="cat-add" onSubmit={add}>
              <input className="input" id={`cat-add-${g.key}`} placeholder={g.hint} value={value} maxLength={30} onChange={(e) => setDraft({ ...draft, [g.key]: e.target.value })} aria-label={`Nova em ${g.title}`} />
              <button type="submit" className="btn soft small" disabled={!value.trim()}><Icon name="plus" size={16} /> Criar</button>
            </form>
          </section>
        );
      })}
    </Sheet>
  );
}

/** M51: cartão da grade (cor, começo do texto ou itens que faltam, sino). */
function NoteCard({ note: n, onOpen }: { note: Note; onOpen: () => void }) {
  const p = notePreview(n);
  return (
    <button type="button" className={`note-card${n.color ? ` nc-${n.color}` : ''}`} onClick={onOpen}>
      {(n.title.trim() || n.pinned || n.kind === 'ideia') && (
        <strong className="note-card-title">
          {n.kind === 'ideia' && <Icon name="bulb" size={14} />}
          {n.pinned && <Icon name="pin" size={13} />} {n.title.trim()}
        </strong>
      )}
      {p.text && <span className="note-card-text">{p.text}</span>}
      {p.open.map((t, i) => (
        <span key={i} className="note-card-item"><span className="note-card-box" aria-hidden /> {t}</span>
      ))}
      {p.done > 0 && <span className="note-card-more">+ {p.done} {p.done > 1 ? 'itens marcados' : 'item marcado'}</span>}
      {n.audios?.map((a) => <AudioLinha key={a.id} audio={a} />)}
      {!p.text && !p.open.length && !p.done && !n.title.trim() && !n.audios?.length && <span className="note-card-text muted">Nota vazia</span>}
      {(n.remindAt || n.category) && (
        <span className="note-card-foot">
          {n.remindAt && <span className="note-card-chip"><Icon name="bell" size={11} /> {formatRemind(n.remindAt, todayISO())}</span>}
          {n.category && <span className="note-card-chip">{n.category}</span>}
        </span>
      )}
    </button>
  );
}

/** M51: caixinhas dentro da nota. Enter cria o próximo item; apagar um item vazio tira ele. Marcados descem. */
function ChecklistEditor({ content, onChange }: { content: string; onChange: (content: string, typing: boolean) => void }) {
  const items = checkItems(content);
  const open = items.filter((x) => !x.done);
  const done = items.filter((x) => x.done);
  const [focus, setFocus] = useState<number | null>(null);
  const refs = useRef(new Map<number, HTMLInputElement>());
  useEffect(() => {
    if (focus === null) return;
    refs.current.get(focus)?.focus();
    setFocus(null);
  }, [focus, content]);

  function key(e: KeyboardEvent<HTMLInputElement>, i: number, text: string) {
    if (e.key === 'Enter') {
      e.preventDefault();
      const r = addItem(content, i);
      onChange(r.content, false);
      setFocus(r.line);
    } else if (e.key === 'Backspace' && text === '') {
      e.preventDefault();
      const prev = open.filter((x) => x.i < i).at(-1);
      onChange(removeItem(content, i), false);
      if (prev) setFocus(prev.i);
    }
  }
  const row = (x: (typeof items)[number]) => (
    <li key={x.i} className={`ck-row${x.done ? ' done' : ''}`}>
      <button type="button" className={`ck-box${x.done ? ' on' : ''}`} role="checkbox" aria-checked={x.done} aria-label={x.done ? 'Desmarcar' : 'Marcar'} onClick={() => onChange(toggleItem(content, x.i), false)}>
        {x.done && <Icon name="check" size={14} />}
      </button>
      <input
        ref={(el) => { if (el) refs.current.set(x.i, el); else refs.current.delete(x.i); }}
        className="ck-text"
        value={x.text}
        onChange={(e) => onChange(setItemText(content, x.i, e.target.value), true)}
        onKeyDown={(e) => key(e, x.i, x.text)}
        aria-label="Item"
        enterKeyHint="next"
      />
      <IconButton icon="x" label="Tirar item" onClick={() => onChange(removeItem(content, x.i), false)} />
    </li>
  );
  return (
    <div className="ck">
      <ul className="ck-list">{open.map(row)}</ul>
      <button
        type="button"
        className="ck-add"
        onClick={() => {
          const r = addItem(content, -1);
          onChange(r.content, false);
          setFocus(r.line);
        }}
      >
        <Icon name="plus" size={16} /> Item
      </button>
      {done.length > 0 && (
        <>
          <p className="ck-sep">{done.length} {done.length > 1 ? 'itens marcados' : 'item marcado'}</p>
          <ul className="ck-list">{done.map(row)}</ul>
        </>
      )}
    </div>
  );
}

function BellSheet({ current, onPick, onClose }: { current: string; onPick: (at: string | null) => void; onClose: () => void }) {
  const presets = remindPresets(new Date());
  const [custom, setCustom] = useState(false);
  const [date, setDate] = useState(current.split('T')[0] || todayISO());
  const [time, setTime] = useState(current.split('T')[1] || '09:00');
  return (
    <Sheet title="Lembrar mais tarde" onClose={onClose}>
      <p className="muted small">Vira um aviso na Agenda e no Google Agenda, na hora escolhida.</p>
      <div className="quick-list">
        {presets.map((p) => (
          <button key={p.at} type="button" className="tile" onClick={() => onPick(p.at)}>
            <span className="tile-icon"><Icon name="clock" /></span>
            <span className="tile-text"><strong>{p.label}</strong></span>
            <span className="muted">{p.at.slice(11)}</span>
          </button>
        ))}
        <button type="button" className="tile" onClick={() => setCustom(true)}>
          <span className="tile-icon"><Icon name="calendar" /></span>
          <span className="tile-text"><strong>Escolher data e hora</strong></span>
        </button>
      </div>
      {custom && (
        <div className="form-row" style={{ marginTop: 10 }}>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" />
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Hora" />
          <button type="button" className="btn primary" data-salvar="" disabled={!date || !time} onClick={() => onPick(`${date}T${time}`)}>Salvar</button>
        </div>
      )}
      {current && (
        <button type="button" className="btn ghost block danger-text" style={{ marginTop: 10 }} onClick={() => onPick(null)}>
          Tirar o lembrete
        </button>
      )}
    </Sheet>
  );
}
