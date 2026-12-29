import { EscreverLinha } from '../EscreverLinha';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type Ref, type RefObject } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress, go, useSubAction } from '../router';
import { useStore } from '../store';
import { remove, upsert } from '../actions';
import type { AudioRef, BecomeKind, CalendarEvent, Note, NoteKind } from '../types';
import { putBack, todayISO, uid } from '../utils';
import { afterClose, Empty, Icon, IconButton, notify, PageHeader, Pill, Segmented, Sheet, swapSheet, useBackToClose } from '../ui';
import { usePageMenu } from '../PageMenu';
import { NoteMenu, type NoteMenuState, type NotePage } from './NotasMenu';
import { calm, morph } from '../morph';
import type { MenuEntry } from '../menuItems';
import { useHoldDrag } from '../holdDrag';
import { isEditable } from '../keyboard';
import { useDesktop } from '../wide';
import { fromNote, noteTitle } from '../veioDe';
import { useVirar } from './Virar';
import { NotasGuideCard, NotasGuideSheet } from './NotasGuia';
import { AreaSugs } from './Sugestoes';
import {
  archived as archivedOf, BECOME, becameRoute, dropTag, editedLabel, IDEA_STATUSES, ideaGroups, isBlankNote, newNote, noteSection, renameTag, setTag, switchKind, tagCounts, transformNote, undoBecome, visibleNotes, withTags, type BecomeOptions,
  addItem, checkItems, formatRemind, fromChecklist, notePreview, orderNotes, removeItem, setItemText, setNoteReminder, reminderEventId, syncNoteReminder, toChecklist, toggleItem, topOrder,
} from '../notas';
import { docFor, docToPlain } from '../richText';
import { Btn, EditBar } from './estudos/EditBar';
import { AudioLinha, AudioPlayer, NotaEmAudio } from './Audio';
import { TranscreverSheet } from './Transcrever';
import { comTranscricao } from '../transcrever';
import { transcreveAqui } from '../transcreverAudio';
import { clock } from '../audio';

// E82: o editor de texto é o mesmo do Notebook. Carrega à parte, assim que a lista aparece: a nota já cresce com o texto (M91).
const loadEditor = () => import('./estudos/Editor');
const RichEditor = lazy(loadEditor);

/**
 * Notas e Banco de ideias (M17). Telas: #/arquivo (Notas) · #/ideias (com situação); M92: as mesmas etiquetas nas duas, várias por nota.
 * M91: no celular, a nota cresce do cartão e volta para ele (`src/morph.ts`). E95: menus pequenos em `NotasMenu.tsx`.
 * M85: no celular, a nota aberta ocupa a tela toda (`body.note-full`). M84: segurar marca a nota (barra de ações); segurar e arrastar muda o lugar.
 * · #/notasarq (Arquivados, aberto pelo ⋮ desde o E85; o 3º espaço da barra virou Listas). Endereços de ação: <tela>/menu (+), /nova, /ideia, /audio (M56.1), /etiquetas, /abrir-<id> (busca).
 */

type Mode = 'notas' | 'ideias' | 'arquivados';
const BASE: Record<Mode, string> = { notas: 'arquivo', ideias: 'ideias', arquivados: 'notasarq' };

function formatUpdated(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '');
}

const nowISO = () => new Date().toISOString();
/** C36: aqui a barra de edição só aparece digitando (igual ao CSS); sem digitar, cor, caixinhas e Transformar ficam no ⋮ da nota. */
const barHides = () => window.matchMedia('(max-width: 899px) and (pointer: coarse)').matches;
/** Quem o menu ou a janela vai mudar: a nota aberta ou as marcadas. */
type Who = NoteMenuState['who'];
/** Foto da nota no instante em que ela fecha: é ela que encolhe, com a lista já de volta por baixo (M91). */
interface Shot {
  host: HTMLElement;
  /** Para onde volta: o cartão dela ou o +. */
  to: () => HTMLElement | null;
}
/** O + que está à vista: o da barra de baixo no celular, o solto no computador. */
const plusButton = () => [...document.querySelectorAll<HTMLElement>('.tb-plus .icon, .fab')].find((b) => b.getBoundingClientRect().width > 0) ?? null;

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
  const [transform, setTransform] = useState<BecomeKind | null>(null);
  const [bellPick, setBellPick] = useState<Who | null>(null);
  const { virar, node: virarNode } = useVirar();
  const [pop, setPop] = useState<NoteMenuState | null>(null);
  /** O toque no ícone que fecha o menu não pode abri-lo de novo (C22). */
  const popShut = useRef<{ at: number; el: HTMLElement | null }>({ at: 0, el: null });
  /** M84: notas marcadas (segurar uma nota). */
  const [sel, setSel] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [barPop, setBarPop] = useState(false);
  const editor = useRef<HTMLElement>(null);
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
  const marked = data.notes.filter((n) => sel.includes(n.id));
  const full = !useDesktop() && !!selected;
  // M85: some tudo em volta da nota; ao fechar, a lista volta no ponto em que estava.
  const listY = useRef(0);
  const wasFull = useRef(false);
  /** M91: de onde a nota nasce (cartão ou +), a foto dela ao fechar e como terminar na hora a animação em curso. */
  const from = useRef<HTMLElement | null>(null);
  const shot = useRef<Shot | null>(null);
  const settle = useRef(() => {});
  useEffect(() => void loadEditor(), []);
  useLayoutEffect(() => {
    const back = !full && wasFull.current;
    wasFull.current = full;
    document.body.classList.toggle('note-full', full);
    if (full) {
      // Sem isto, o navegador "restaura" a rolagem por conta própria ao voltar, depois de a lista já estar no lugar.
      history.scrollRestoration = 'manual';
      const card = from.current;
      const win = editor.current;
      const inner = win?.querySelector<HTMLElement>('.note-in');
      from.current = null;
      if (!card?.isConnected || !win || !inner || calm()) return window.scrollTo(0, 0);
      // Enquanto cresce, a lista e as barras continuam por baixo (`note-morph`); no fim, some tudo em volta.
      document.body.classList.add('note-morph');
      window.scrollTo(0, listY.current);
      settle.current = morph({
        opening: true, win, inner, card, pair: samePlace(card, inner), bar: inner.querySelector<HTMLElement>('.editor-bar'),
        done: () => {
          document.body.classList.remove('note-morph');
          window.scrollTo(0, 0);
        },
      });
    } else if (back) {
      document.body.dataset.jump = '1';
      window.scrollTo(0, listY.current);
      const out = shot.current;
      shot.current = null;
      if (out) {
        document.body.appendChild(out.host);
        const win = out.host.querySelector<HTMLElement>('.notes-editor')!;
        const inner = win.querySelector<HTMLElement>('.note-in')!;
        inner.scrollTop = Number(out.host.dataset.y);
        const card = out.to();
        const r = card?.getBoundingClientRect();
        // Fora de vista (arquivada, excluída, outro filtro): só some suave.
        const seen = !!card && !!r?.width && r.bottom > 70 && r.top < window.innerHeight - 20;
        settle.current = morph({
          opening: false, win, inner, card: seen ? card : null, pair: seen ? samePlace(card, inner) : null, bar: inner.querySelector<HTMLElement>('.editor-bar'),
          done: () => out.host.remove(),
        });
      }
      const t = window.setTimeout(() => (history.scrollRestoration = 'auto'), 400);
      return () => window.clearTimeout(t);
    }
  }, [full]);
  useEffect(() => () => {
    settle.current();
    document.body.classList.remove('note-full', 'note-morph');
    history.scrollRestoration = 'auto';
  }, []);
  // A faixa do relógio do celular acompanha a cor da nota.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!full || !meta || !editor.current) return;
    const was = meta.getAttribute('content') ?? '#000000';
    meta.setAttribute('content', getComputedStyle(editor.current).getPropertyValue(selected?.color ? '--nc-bg' : '--bg').trim());
    return () => meta.setAttribute('content', was);
  }, [full, selected?.color]);
  const names = data.settings.noteCategories;
  // A ficha escolhida pode ter sido apagada em Etiquetas.
  const active = filter && names.includes(filter) ? filter : '';

  useSubAction(route, base, {
    menu: () => setMenu(true),
    nova: () => create('nota'),
    ideia: () => create('ideia'),
    audio: () => setGravar(true),
    etiquetas: () => setCats(true),
  });
  // Vindo da busca ou de outra tela: #/<tela>/abrir-<id>.
  useEffect(() => {
    const m = /^abrir-(.+)$/.exec(route.sub);
    if (!m) return;
    listY.current = 0;
    setSelectedId(m[1]);
    cleanAddress(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);

  /** Troca a nota aberta, descartando a anterior se ela ficou vazia. `card`: o cartão tocado. */
  function select(id: string | null, card: HTMLElement | null = null) {
    const blank = !!selected && selected.id !== id && isBlankNote(selected);
    if (!id) return close(blank);
    settle.current();
    if (blank) update(remove('notes', selected.id));
    if (!selected) listY.current = window.scrollY;
    from.current = card;
    setSelectedId(id);
  }

  /** Fecha a nota. No celular, ela encolhe de volta para o cartão; a nota vazia é descartada e volta para o +. */
  function close(blank = false) {
    settle.current();
    if (full && editor.current && !calm()) {
      const host = document.createElement('div');
      host.className = 'note-full note-out';
      host.inert = true;
      host.dataset.y = String(window.scrollY);
      const copy = editor.current.cloneNode(true) as HTMLElement;
      copy.classList.remove('typing');
      copy.querySelectorAll('.editing').forEach((x) => x.classList.remove('editing'));
      host.appendChild(copy);
      const id = selected!.id;
      shot.current = { host, to: blank ? plusButton : () => document.querySelector<HTMLElement>(`.notes-list [data-drag-id="${id}"]${grid ? '' : ' .note-item'}`) };
    }
    if (blank && selected) update(remove('notes', selected.id));
    setSelectedId(null);
  }

  /** Muda várias notas de uma vez (as marcadas). */
  function patch(ids: string[], fn: (n: Note) => Partial<Note>) {
    update((d) => ids.reduce((x, id) => syncNoteReminder(x, id), { ...d, notes: d.notes.map((n) => (ids.includes(n.id) ? { ...n, ...fn(n), updatedAt: nowISO() } : n)) }));
  }
  const toggleMark = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const many = (one: string, more: string) => (marked.length === 1 ? one : `${marked.length} ${more}`);

  function pinMarked() {
    const on = !marked.every((n) => n.pinned);
    patch(sel, () => ({ pinned: on }));
    setSel([]);
    notify(on ? many('Fixada no início', 'fixadas no início') : many('Desafixada', 'desafixadas'));
  }

  function archiveMarked() {
    const before = marked;
    const back = mode === 'arquivados';
    patch(sel, () => ({ archived: !back, order: topOrder(nowISO()) }));
    if (selected && sel.includes(selected.id)) setSelectedId(null);
    setSel([]);
    notify(back ? many('Trazida de volta', 'trazidas de volta') : many('Foi para Arquivados', 'foram para Arquivados'), undefined, {
      action: { label: 'Desfazer', fn: () => patch(before.map((n) => n.id), (n) => ({ archived: back, order: before.find((x) => x.id === n.id)!.order })) },
    });
  }

  /** Exclui de uma vez, com Desfazer. Com áudio não dá para desfazer: o arquivo também é apagado. */
  function drop(list: Note[], done: string) {
    const ids = list.map((n) => n.id);
    const events: CalendarEvent[] = data.events.filter((e) => ids.some((id) => e.id === reminderEventId(id)));
    update((d) => ids.reduce((x, id) => syncNoteReminder(remove('notes', id)(x), id), d));
    if (list.some((n) => n.audios?.length)) return notify(done);
    notify(done, undefined, {
      action: {
        label: 'Desfazer',
        fn: () => update((d) => ({ ...d, notes: [...list.filter((n) => !d.notes.some((x) => x.id === n.id)), ...d.notes], events: [...d.events, ...events.filter((e) => !d.events.some((x) => x.id === e.id))] })),
      },
    });
  }

  function create(kind: NoteKind) {
    const note = newNote(uid(), kind, nowISO(), { tags: active ? [active] : [] });
    setSel([]);
    settle.current();
    if (!selected) listY.current = window.scrollY;
    if (selected && isBlankNote(selected)) update(remove('notes', selected.id));
    update(upsert('notes', note));
    const target = noteSection(note);
    if (target === base) {
      from.current = plusButton();
      setSelectedId(note.id);
    }
    // Depois do useSubAction limpar o endereço desta tela.
    else afterClose(() => go(`${target}/abrir-${note.id}`));
  }

  function change(patch: Partial<Note>, typing = false) {
    if (!selected) return;
    const h = hist.current;
    if (h.id !== selected.id) Object.assign(h, { id: selected.id, at: 0, stack: [] });
    const now = Date.now();
    if (!typing || now - h.at > 1200) {
      h.stack.push({ title: selected.title, content: selected.content, doc: selected.doc, checklist: selected.checklist, color: selected.color, ...withTags(selected.tags) });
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
    const who = pop?.who ?? bellPick;
    const ids = who === 'marcadas' ? sel : selected ? [selected.id] : [];
    update((d) => ids.reduce((x, id) => setNoteReminder(x, id, at), d));
    setBellPick(null);
    setPop(null);
    if (who === 'marcadas') afterClose(() => setSel([]));
    notify(at ? `Lembrete: ${formatRemind(at, todayISO())}` : 'Lembrete tirado', at ? 'Está na Agenda e vai para o Google Agenda.' : undefined);
  }

  /** Marca ou desmarca; o menu fica aberto para pôr mais de uma. Nas marcadas, a etiqueta vale para todas. */
  function tag(t: string, on: boolean) {
    if (pop?.who === 'nota') selected && change(setTag(selected, t, on));
    else patch(sel, (n) => setTag(n, t, on));
  }

  function setColor(color: string) {
    if (pop?.who === 'nota') change({ color });
    else {
      patch(sel, () => ({ color }));
      afterClose(() => setSel([]));
    }
    setPop(null);
  }

  /** Abre um menu pequeno colado no ícone. */
  function openPop(page: NotePage, at: HTMLElement | null, who: Who) {
    if (popShut.current.el === at && Date.now() - popShut.current.at < 400) return;
    setPop({ page, at, who });
  }
  function shutPop() {
    popShut.current = { at: Date.now(), el: pop?.at ?? null };
    setPop(null);
  }
  /** Fecha o menu e só depois faz a ação que também fecha a nota (uma camada do voltar de cada vez). */
  const afterPop = (run: () => void) => {
    setPop(null);
    afterClose(run);
  };

  async function copyText() {
    if (!selected) return;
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
    const { id, archived: was, order } = selected;
    change({ archived: !was, order: topOrder(nowISO()) });
    close();
    notify(was ? `Voltou para ${selected.kind === 'ideia' ? 'Ideias' : 'Notas'}` : 'Foi para Arquivados', undefined, {
      action: { label: 'Desfazer', fn: () => patch([id], () => ({ archived: was, order })) },
    });
  }

  function toggleKind() {
    if (!selected) return;
    const next = switchKind(selected, nowISO());
    update((d) => syncNoteReminder(upsert('notes', next)(d), next.id));
    close();
    notify(next.kind === 'ideia' ? 'Agora é uma ideia' : 'Agora é uma nota', next.archived ? undefined : next.kind === 'ideia' ? 'Está em Ideias.' : 'Está em Notas.');
  }

  function become(o: BecomeOptions) {
    if (!selected) return;
    const was = selected;
    update((d) => transformNote(d, was.id, o, uid(), nowISO()));
    close();
    notify(`${BECOME[o.kind].done} ✓`, `${was.kind === 'ideia' ? 'A ideia' : 'A nota'} foi para Arquivados, com o atalho.`, { action: { label: 'Desfazer', fn: () => update((d) => undoBecome(d, was)) } });
  }

  /** M85: ⋮ da nota, em menu pequeno. O que está na barra de edição só entra aqui quando ela some (celular). */
  const noteMenu: MenuEntry[] = !selected ? [] : [
    { id: 'lembrar', label: 'Lembrar mais tarde', icon: 'bell' },
    ...(barHides() ? [
      { id: 'cor', label: 'Cor', icon: 'palette' },
      { id: 'caixinhas', label: selected.checklist ? 'Tirar as caixinhas' : 'Caixinhas', icon: 'checkCircle' },
    ] : []),
    // Quem já virou algo não tem Transformar na barra: "Virar tarefa" e "Pôr na Agenda" ficam por aqui.
    ...(barHides() || selected.became ? [{ id: 'transformar', label: 'Transformar em…', icon: 'send' }] : []),
    { id: 'tipo', label: selected.kind === 'ideia' ? 'Virar nota comum' : 'Virar ideia', icon: selected.kind === 'ideia' ? 'note' : 'bulb' },
    { id: 'copiar', label: 'Copiar texto', icon: 'list' },
    { id: 'excluir', label: 'Excluir', icon: 'trash', danger: true },
  ];
  /** Estes trocam o conteúdo do próprio ⋮ (E95); o título volta para ele. */
  const PAGES: Record<string, NotePage> = { lembrar: 'lembrar', cor: 'cor', transformar: 'transformar', excluir: 'excluir' };
  function noteAction(id: string) {
    if (id === 'excluir' && selected && isBlankNote(selected)) afterPop(() => close(true));
    else if (PAGES[id]) setPop((p) => p && { ...p, page: PAGES[id], inMenu: true });
    else if (id === 'tipo') afterPop(toggleKind);
    else {
      setPop(null);
      if (id === 'caixinhas') toggleChecklist();
      else if (id === 'copiar') void copyText();
    }
  }
  function deletePop() {
    const list = pop?.who === 'marcadas' ? marked : selected ? [selected] : [];
    const idea = list.every((n) => n.kind === 'ideia');
    afterPop(() => {
      if (selected && list.includes(selected)) close();
      setSel([]);
      drop(list, list.length > 1 ? `${list.length} ${idea ? 'ideias excluídas' : 'notas excluídas'}` : idea ? 'Ideia excluída' : 'Nota excluída');
    });
  }

  /** Tela cheia: tocar no espaço vazio embaixo do texto continua a escrever no fim dele. */
  function writeAtEnd(e: MouseEvent<HTMLElement>) {
    if (!full || e.target !== e.currentTarget) return;
    const text = e.currentTarget.querySelector<HTMLElement>('.ed-content[contenteditable="true"]');
    const range = window.getSelection();
    if (!text || !range) return;
    text.focus();
    range.selectAllChildren(text);
    range.collapseToEnd();
  }

  function addQuick(e: FormEvent) {
    e.preventDefault();
    const title = quick.trim();
    if (!title) return;
    update(upsert('notes', newNote(uid(), 'ideia', nowISO(), { title, tags: active ? [active] : [] })));
    setQuick('');
    notify('Ideia anotada');
  }

  const counts = useMemo(() => tagCounts(data.notes, mode === 'ideias' ? 'ideia' : 'nota'), [data.notes, mode]);

  const sections = useMemo((): { id: string; label: string | null; items: Note[] }[] => {
    if (mode === 'notas') return [{ id: 'notas', label: null, items: visibleNotes(data.notes, active) }];
    if (mode === 'ideias') return ideaGroups(data.notes, active).map((g) => ({ id: g.status, label: `${g.label} · ${g.items.length}`, items: g.items }));
    const a = archivedOf(data.notes);
    return [
      { id: 'ideias', label: a.ideas.length ? `Ideias · ${a.ideas.length}` : null, items: a.ideas },
      { id: 'notas', label: a.notes.length ? `Notas · ${a.notes.length}` : null, items: a.notes },
    ].filter((s) => s.items.length);
  }, [data.notes, mode, active]);
  const total = sections.reduce((s, x) => s + x.items.length, 0);
  const kindTotal = mode === 'arquivados' ? 0 : data.notes.filter((n) => !n.archived && n.kind === (mode === 'ideias' ? 'ideia' : 'nota')).length;

  const emptyText =
    mode === 'notas'
      ? active ? 'Nenhuma nota com essa etiqueta.' : 'Nenhuma nota ainda. Toque no + para criar.'
      : mode === 'ideias'
        ? active ? 'Nenhuma ideia com essa etiqueta.' : 'Seu banco de ideias está vazio. Anote a primeira aqui em cima.'
        : 'Nada arquivado. Pelo botão de arquivar, dentro de uma nota ou ideia, ela vem para cá.';

  return (
    <>
      {full && <BackClose onBack={() => select(null)} />}
      {marked.length > 0 && !full && (
        <SelBar
          notes={marked}
          mode={mode}
          onClose={() => setSel([])}
          onPin={pinMarked}
          onPage={(page, at) => openPop(page, at, 'marcadas')}
          onArchive={archiveMarked}
        />
      )}
      <PageHeader
        title={mode === 'notas' ? 'Notas' : mode === 'ideias' ? 'Ideias' : 'Arquivados'}
        tabs={
          mode === 'arquivados' ? undefined : (
            <div className="chips" role="radiogroup" aria-label="Etiqueta">
              {['', ...names].map((c) => (
                <button key={c || '_todas'} type="button" role="radio" aria-checked={active === c} className={`chip-btn${active === c ? ' on' : ''}`} onClick={() => { setFilter(c); setSel([]); }}>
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

      {/* M53.3: nota com dia marcado ou com lista de compras. No celular, os cartões ficam por baixo enquanto a nota cresce (M91). */}
      {mode === 'notas' && (!selected || full) && (
        <div className="notes-top">
          <NotasGuideCard />
          {!active && <AreaSugs area="notas" />}
        </div>
      )}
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
            sections.map((s) => (
              <div key={s.id}>
                {s.label && <h3 className="notes-group">{s.label}</h3>}
                <NoteGroup
                  key={grid ? 'grade' : 'lista'}
                  items={s.items}
                  grid={grid}
                  mode={mode}
                  openId={selectedId}
                  sel={sel}
                  onTap={(id, card) => (sel.length ? toggleMark(id) : select(id, card))}
                  onHold={(id) => setSel((x) => (x.includes(id) ? x : [...x, id]))}
                  onLift={() => setSel([])}
                  onOrder={(ids) => update((d) => {
                    const notes = orderNotes(d.notes, ids);
                    return notes === d.notes ? d : { ...d, notes };
                  })}
                />
              </div>
            ))
          )}
        </aside>

        <section
          ref={editor}
          className={`card notes-editor${selected?.color ? ` nc-${selected.color}` : ''}${typing || barPop ? ' typing' : ''}`}
          onFocus={(e) => setTyping(isEditable(e.target))}
          onBlur={() => setTyping(false)}
          onClick={writeAtEnd}
        >
          {selected ? (
            <div className="note-in">
              <div className="editor-bar" data-pop-bar="">
                <button type="button" className="btn ghost small back" onClick={() => select(null)} aria-label="Voltar">
                  <Icon name="left" size={full ? 20 : 16} /> {!full && 'Voltar'}
                </button>
                <span className="muted small note-saved" aria-label={`Editada em ${formatUpdated(selected.updatedAt)}`}>{full ? editedLabel(selected.updatedAt, new Date()) : formatUpdated(selected.updatedAt)}</span>
                <div className="row-actions">
                  <IconButton icon="pin" label={selected.pinned ? 'Desafixar' : 'Fixar no início'} active={selected.pinned} onClick={() => change({ pinned: !selected.pinned })} />
                  <IconButton icon="tag" menu label={selected.tags.length ? `Etiquetas: ${selected.tags.join(', ')}` : 'Etiquetas'} active={selected.tags.length > 0} onClick={(e) => openPop('etiquetas', e.currentTarget, 'nota')} />
                  <IconButton icon="archive" label={selected.archived ? 'Desarquivar' : 'Arquivar'} active={selected.archived} onClick={toggleArchive} />
                  <IconButton icon="moreV" menu label="Mais ações" onClick={(e) => openPop('menu', e.currentTarget, 'nota')} />
                </div>
              </div>
              <input className="note-title" placeholder={selected.kind === 'ideia' ? 'Qual é a ideia?' : 'Título'} value={selected.title} onChange={(e) => change({ title: e.target.value }, true)} aria-label="Título" autoFocus={isBlankNote(selected)} />
              {selected.remindAt && (
                <button type="button" className="note-bell" aria-haspopup="menu" onClick={(e) => openPop('lembrar', e.currentTarget, 'nota')}>
                  <Icon name="bell" size={13} /> {formatRemind(selected.remindAt, todayISO())}
                </button>
              )}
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
                const action = selected.became ? undefined : { label: 'Transformar', icon: 'send' as const, always: true, run: () => openPop('transformar', editor.current?.querySelector<HTMLElement>('.ed-act') ?? null, 'nota') };
                return selected.checklist ? (
                  <>
                    <ChecklistEditor content={selected.content} onChange={(content, typing) => change({ content }, typing)} />
                    <div className="ed v-notas">
                      <div className="ed-bar">
                        <EditBar editor={null} variant="notas" card={card} after={boxes} onUndo={undo} action={action} onPop={setBarPop} />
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
            </div>
          ) : (
            <Empty>{mode === 'ideias' ? 'Toque numa ideia para abrir.' : 'Selecione uma nota ou crie uma nova.'}</Empty>
          )}
        </section>
      </div>
      </div>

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
      {pop && (pop.who === 'nota' ? selected : marked.length > 0) && (
        <NoteMenu
          state={pop}
          notes={pop.who === 'nota' ? [selected!] : marked}
          items={noteMenu}
          onGo={(page) => setPop({ ...pop, page, inMenu: false })}
          onClose={shutPop}
          onItem={noteAction}
          onTag={tag}
          onEditTags={() => swapSheet(() => { setPop(null); setCats(true); })}
          onRemind={remind}
          onPickDate={() => swapSheet(() => { setPop(null); setBellPick(pop.who); })}
          onColor={setColor}
          onBecome={(kind) => (kind === 'notebook' || kind === 'meta' ? afterPop(() => become({ kind })) : swapSheet(() => { setPop(null); setTransform(kind); }))}
          onVirar={(id) => swapSheet(() => { setPop(null); virar(id, noteTitle(selected!), fromNote(selected!)); })}
          onDelete={deletePop}
        />
      )}
      {bellPick && (bellPick === 'nota' ? selected : marked.length > 0) && (
        <BellSheet current={bellPick === 'nota' ? selected!.remindAt : marked.length === 1 ? marked[0].remindAt : ''} onPick={remind} onClose={() => setBellPick(null)} />
      )}

      {menu && (
        <Sheet title="Criar" onClose={() => setMenu(false)}>
          <div className="quick-list">
            <EscreverLinha onOpen={() => setMenu(false)} />
            {([
              { kind: 'nota', icon: 'note', title: 'Nova nota', hint: 'Texto livre, com etiquetas' },
              { kind: 'ideia', icon: 'bulb', title: 'Nova ideia', hint: 'Vai para o Banco de ideias' },
            ] as const).map((it) => (
              <button key={it.kind} type="button" className="tile" onClick={() => swapSheet(() => { setMenu(false); create(it.kind); })}>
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
            <span className="tile-text"><strong>Etiquetas</strong><span className="muted">Das notas e das ideias</span></span>
            <Icon name="right" size={18} />
          </button>
        </Sheet>
      )}
      {cats && <TagsSheet onClose={() => setCats(false)} />}
      {gravar && (
        <NotaEmAudio
          tag={active}
          onClose={() => setGravar(false)}
          onSaved={(n) => {
            notify('Nota em áudio guardada', n.title || undefined);
            if (mode === 'notas') afterClose(() => select(n.id));
            // Espera a janela sair do histórico antes de trocar de tela.
            else setTimeout(() => go(`arquivo/abrir-${n.id}`), 150);
          }}
        />
      )}
      {transform && selected && (
        <TransformSheet
          note={selected}
          kind={transform}
          onClose={() => setTransform(null)}
          onRun={(o) => {
            setTransform(null);
            afterClose(() => become(o));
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

/** Tarefa, compromisso e lista pedem um detalhe antes (M17 parte 2). As outras opções vão direto, pelo menu. */
function TransformSheet({ note, kind, onClose, onRun }: { note: Note; kind: BecomeKind; onClose: () => void; onRun: (o: BecomeOptions) => void }) {
  const { data } = useStore();
  const [date, setDate] = useState(kind === 'compromisso' ? todayISO() : '');
  const [time, setTime] = useState('');
  const [categoryId, setCategoryId] = useState(data.listCategories.find((c) => c.kind === 'checklist')?.id ?? data.listCategories[0]?.id ?? '');
  const ok = kind === 'compromisso' ? !!date : kind === 'lista' ? !!categoryId : true;
  return (
    <Sheet
      title={`Virar ${BECOME[kind].label.toLowerCase()}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={!ok} onClick={() => onRun({ kind, date: date || null, time, categoryId })}>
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

/** M92: etiquetas de notas e ideias, uma lista só: criar, renomear e apagar (com Desfazer). */
function TagsSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const names = data.settings.noteCategories;
  const [draft, setDraft] = useState('');
  const known = (x: string) => names.some((n) => n.toLowerCase() === x.toLowerCase());
  const setNames = (next: string[], notes?: (n: Note[]) => Note[]) => update((d) => ({ ...d, notes: notes ? notes(d.notes) : d.notes, settings: { ...d.settings, noteCategories: next } }));

  function add(e: FormEvent) {
    e.preventDefault();
    const name = draft.trim();
    if (!name) return;
    if (known(name)) return notify('Essa já existe');
    setNames([...names, name]);
    setDraft('');
  }
  function rename(from: string, field: HTMLInputElement) {
    const to = field.value.trim();
    const same = to.toLowerCase() === from.toLowerCase();
    if (!to || to === from || (!same && known(to))) {
      field.value = from;
      if (to && to !== from) notify('Essa já existe');
      return;
    }
    setNames(names.map((n) => (n === from ? to : n)), (ns) => renameTag(ns, from, to));
  }
  function drop(name: string) {
    const at = names.indexOf(name);
    const was = new Map(data.notes.filter((n) => n.tags.includes(name)).map((n) => [n.id, n.tags.indexOf(name)]));
    setNames(names.filter((n) => n !== name), (ns) => dropTag(ns, name));
    notify('Etiqueta apagada', was.size ? `${was.size === 1 ? 'A nota que tinha ela continua' : `As ${was.size} notas que tinham ela continuam`} aqui.` : undefined, {
      action: {
        label: 'Desfazer',
        fn: () => update((d) => ({
          ...d,
          notes: d.notes.map((n) => (was.has(n.id) && !n.tags.includes(name) ? { ...n, ...withTags(putBack(n.tags, was.get(n.id)!, name)) } : n)),
          settings: { ...d.settings, noteCategories: d.settings.noteCategories.includes(name) ? d.settings.noteCategories : putBack(d.settings.noteCategories, at, name) },
        })),
      },
    });
  }

  return (
    <Sheet title="Etiquetas" onClose={onClose}>
      <p className="muted small" style={{ marginBottom: 10 }}>As mesmas em Notas e em Ideias. Toque num nome para mudar.</p>
      <ul className="cat-names">
        {names.map((name) => (
          <li key={name}>
            <input className="input" defaultValue={name} aria-label={`Renomear ${name}`} maxLength={30} onBlur={(e) => rename(name, e.target)} />
            <IconButton icon="trash" label={`Apagar ${name}`} tone="danger" onClick={() => drop(name)} />
          </li>
        ))}
      </ul>
      <form className="cat-add" onSubmit={add}>
        <input className="input" id="tag-add" placeholder="Ex.: Viagem, Casa, Receitas" value={draft} maxLength={30} onChange={(e) => setDraft(e.target.value)} aria-label="Nova etiqueta" />
        <button type="submit" className="btn soft small" disabled={!draft.trim()}><Icon name="plus" size={16} /> Criar</button>
      </form>
    </Sheet>
  );
}

/** M91: o mesmo texto no cartão e na nota aberta: o título ou, sem ele, o começo do texto. */
function samePlace(card: HTMLElement, inner: HTMLElement): [HTMLElement, HTMLElement] | null {
  const title = inner.querySelector<HTMLInputElement>('.note-title');
  const a = title?.value.trim() ? card.querySelector<HTMLElement>('.note-card-title, .row-title') : null;
  if (a && title) return [a, title];
  const text = card.querySelector<HTMLElement>('.note-card-text, .note-card-item, .note-preview, .row-title');
  const body = inner.querySelector<HTMLElement>('.ed-content, .ck, .note-body');
  return text && body ? [text, body] : null;
}

/** O voltar do celular fecha a camada de cima (a nota em tela cheia ou as marcadas), sem sair da tela. */
function BackClose({ onBack }: { onBack: () => void }) {
  useBackToClose(onBack);
  return null;
}

/** M84: a barra de cima vira a das notas marcadas (modelo do Google Keep). */
function SelBar({ notes, mode, onClose, onPin, onPage, onArchive }: { notes: Note[]; mode: Mode; onClose: () => void; onPin: () => void; onPage: (page: NotePage, at: HTMLElement) => void; onArchive: () => void }) {
  const pinned = notes.every((n) => n.pinned);
  useBackToClose(onClose);
  return (
    <div className="sel-bar" role="toolbar" aria-label="Notas marcadas" data-pop-bar="">
      <IconButton icon="x" label="Desmarcar" onClick={onClose} />
      <strong aria-live="polite" aria-label={`${notes.length} ${notes.length > 1 ? 'marcadas' : 'marcada'}`}>{notes.length}</strong>
      <span className="sel-acts">
        <IconButton icon="pin" label={pinned ? 'Desafixar' : 'Fixar no início'} active={pinned} onClick={onPin} />
        <IconButton icon="bell" menu label="Lembrar mais tarde" onClick={(e) => onPage('lembrar', e.currentTarget)} />
        <IconButton icon="palette" menu label="Cor" onClick={(e) => onPage('cor', e.currentTarget)} />
        <IconButton icon="tag" menu label="Etiquetas" onClick={(e) => onPage('etiquetas', e.currentTarget)} />
        <IconButton icon="archive" label={mode === 'arquivados' ? 'Trazer de volta' : 'Arquivar'} active={mode === 'arquivados'} onClick={onArchive} />
        <IconButton icon="trash" menu label="Excluir" onClick={(e) => onPage('excluir', e.currentTarget)} />
      </span>
    </div>
  );
}

/**
 * M84: grade em que cada cartão tem a sua altura, na ordem da lista (esquerda, direita, esquerda…).
 * Cada um ocupa tantas linhas de 2 px quantas a altura dele pede; as colunas do CSS embaralhavam tudo ao arrastar.
 */
const ROW = 2;
const GAP = 8;
function useMasonry(box: RefObject<HTMLElement | null>, on: boolean, ids: string) {
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !on) return;
    const cards = [...el.querySelectorAll<HTMLElement>(':scope > [data-drag-id]')];
    const fit = () => {
      const heights = cards.map((c) => c.offsetHeight);
      // Lista escondida (nota aberta no celular): guarda as medidas que já tinha.
      cards.forEach((c, i) => heights[i] && (c.style.gridRowEnd = `span ${Math.ceil((heights[i] + GAP) / ROW)}`));
    };
    fit();
    const watch = new ResizeObserver(fit);
    cards.forEach((c) => watch.observe(c));
    return () => watch.disconnect();
  }, [on, ids]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Um grupo da lista (Notas; em Ideias, cada situação): segurar marca, segurar e arrastar muda o lugar dentro do grupo. */
function NoteGroup({ items, grid, mode, openId, sel, onTap, onHold, onLift, onOrder }: { items: Note[]; grid: boolean; mode: Mode; openId: string | null; sel: string[]; onTap: (id: string, card: HTMLElement) => void; onHold: (id: string) => void; onLift: () => void; onOrder: (ids: string[]) => void }) {
  const byId = new Map(items.map((n) => [n.id, n]));
  const drag = useHoldDrag(items.map((n) => n.id), onOrder, { onHold, onLift, canSwap: (a, b) => byId.get(a)?.pinned === byId.get(b)?.pinned });
  useMasonry(drag.ref, grid, items.map((n) => n.id).sort().join());
  const list = drag.order.map((id) => byId.get(id)).filter((n): n is Note => !!n);
  const state = (n: Note) => `${n.color ? ` nc-${n.color}` : ''}${sel.includes(n.id) ? ' marked' : ''}`;
  const pressed = (n: Note) => (sel.length ? sel.includes(n.id) : undefined);
  const hole = (n: Note) => (drag.dragId === n.id ? ' drag-hole' : '');
  if (grid)
    return (
      <div className="note-grid drag-box" ref={drag.ref}>
        {list.map((n) => <NoteCard key={n.id} note={n} className={`hold-drag${state(n)}${hole(n)}`} pressed={pressed(n)} onOpen={(card) => onTap(n.id, card)} />)}
      </div>
    );
  return (
    <ul className="list drag-box" ref={drag.ref as unknown as Ref<HTMLUListElement>}>
      {list.map((n) => (
        <li key={n.id} data-drag-id={n.id} className={`hold-drag${hole(n)}`}>
          <button type="button" className={`note-item${n.id === openId ? ' on' : ''}${state(n)}`} aria-pressed={pressed(n)} onClick={(e) => onTap(n.id, e.currentTarget)}>
            <span className="row-title">
              {n.kind === 'ideia' && <Icon name="bulb" size={14} />}
              {n.pinned && <Icon name="pin" size={13} />} {n.title.trim() || 'Sem título'}
            </span>
            {n.content.trim() && <span className="note-preview">{(n.checklist ? fromChecklist(n.content) : n.content).trim().slice(0, 90)}</span>}
            <span className="note-meta">
              {n.tags.map((t) => <Pill key={t} tone={n.kind === 'ideia' ? 'green' : 'gray'}>{t}</Pill>)}
              {n.kind === 'ideia' && mode === 'arquivados' && <Pill>{IDEA_STATUSES.find((x) => x.value === n.status)?.label}</Pill>}
              {n.remindAt && <Pill tone="blue">🔔 {formatRemind(n.remindAt, todayISO())}</Pill>}
              {n.audios?.map((a) => <Pill key={a.id}><Icon name="mic" size={12} /> {clock(a.secs)}</Pill>)}
              <span className="muted small">{formatUpdated(n.updatedAt)}</span>
            </span>
            {sel.includes(n.id) && <span className="note-ok"><Icon name="check" size={14} /></span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** M51: cartão da grade (cor, começo do texto ou itens que faltam, sino). */
function NoteCard({ note: n, className, pressed, onOpen }: { note: Note; className: string; pressed?: boolean; onOpen: (card: HTMLElement) => void }) {
  const p = notePreview(n);
  return (
    <button type="button" data-drag-id={n.id} className={`note-card ${className}`} aria-pressed={pressed} onClick={(e) => onOpen(e.currentTarget)}>
      {pressed && <span className="note-ok"><Icon name="check" size={14} /></span>}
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
      {(n.remindAt || n.tags.length > 0) && (
        <span className="note-card-foot">
          {n.remindAt && <span className="note-card-chip"><Icon name="bell" size={11} /> {formatRemind(n.remindAt, todayISO())}</span>}
          {n.tags.map((t) => <span key={t} className="note-card-chip">{t}</span>)}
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

/** Dia e hora do lembrete. Os atalhos (amanhã, sábado) ficam no menu pequeno (E95). */
function BellSheet({ current, onPick, onClose }: { current: string; onPick: (at: string | null) => void; onClose: () => void }) {
  const [date, setDate] = useState(current.split('T')[0] || todayISO());
  const [time, setTime] = useState(current.split('T')[1] || '09:00');
  return (
    <Sheet
      title="Lembrar em"
      onClose={onClose}
      footer={<button type="button" className="btn primary block" data-salvar="" disabled={!date || !time} onClick={() => onPick(`${date}T${time}`)}>Lembrar</button>}
    >
      <p className="muted small" style={{ marginBottom: 12 }}>Vira um aviso na Agenda e no Google Agenda, na hora escolhida.</p>
      <div className="tr-row">
        <label className="field">
          <span className="field-label">Dia</span>
          <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label className="field">
          <span className="field-label">Hora</span>
          <input type="time" className="input" value={time} onChange={(e) => setTime(e.target.value)} />
        </label>
      </div>
    </Sheet>
  );
}
