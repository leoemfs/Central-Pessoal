import { EscreverLinha } from '../EscreverLinha';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type Ref, type RefObject } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress, go, useSubAction } from '../router';
import { useStore } from '../store';
import { remove, upsert } from '../actions';
import type { AudioRef, BecomeKind, Note, NoteKind } from '../types';
import { todayISO, uid } from '../utils';
import { flushSync } from 'react-dom';
import { afterClose, Empty, Icon, IconButton, notify, PageHeader, Pill, Segmented, Sheet, swapSheet, useBackToClose, type IconName } from '../ui';
import { ColorDots, MenuList, useMenuList, usePageMenu, type MenuRow } from '../PageMenu';
import { abrirDoCartao } from '../abrirDoCartao';
import { useHoldDrag } from '../holdDrag';
import { isEditable } from '../keyboard';
import { useDesktop } from '../wide';
import { fromNote, noteTitle } from '../veioDe';
import { useVirar, VIRAR_ITEMS } from './Virar';
import { NotasGuideCard, NotasGuideSheet } from './NotasGuia';
import { AreaSugs } from './Sugestoes';
import {
  archived as archivedOf, BECOME, becameRoute, transformNote, IDEA_STATUSES, ideaGroups, isBlankNote, newNote, noteSection, reminderEventId, switchKind, undoTransform, visibleNotes,
  addItem, checkItems, editedLabel, formatRemind, fromChecklist, notePreview, remindPresets, orderNotes, removeItem, setItemText, setNoteReminder, syncNoteReminder, toChecklist, toggleItem, topOrder,
} from '../notas';
import { dropTag, putTag, renameTag, sameTag, tagChips, tagCounts } from '../noteTags';
import { docFor, docToPlain } from '../richText';
import { Btn, EditBar } from './estudos/EditBar';
import { AudioLinha, AudioPlayer, NotaEmAudio } from './Audio';
import { TranscreverSheet } from './Transcrever';
import { comTranscricao } from '../transcrever';
import { transcreveAqui } from '../transcreverAudio';
import { clock } from '../audio';

// E82: o editor de texto é o mesmo do Notebook (carrega só quando abre uma nota).
const loadEditor = () => import('./estudos/Editor');
const RichEditor = lazy(loadEditor);

/**
 * Notas e Banco de ideias (M17). Telas: #/arquivo (Notas) · #/ideias (por situação); as duas com fichas de etiqueta (M92).
 * M85: no celular, a nota aberta ocupa a tela toda (`body.note-full`). M84: segurar marca a nota (barra de ações); segurar e arrastar muda o lugar.
 * M91: no celular, a nota cresce do cartão e volta para ele (`abrirDoCartao.ts`). E95: etiqueta, lembrete, cor, Transformar e Excluir abrem no menu pequeno.
 * · #/notasarq (Arquivados, aberto pelo ⋮ desde o E85; o 3º espaço da barra virou Listas). Endereços de ação: <tela>/menu (+), /nova, /ideia, /audio (M56.1), /categorias, /abrir-<id> (busca).
 */

type Mode = 'notas' | 'ideias' | 'arquivados';
const BASE: Record<Mode, string> = { notas: 'arquivo', ideias: 'ideias', arquivados: 'notasarq' };

function formatUpdated(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).replace('.', '');
}

const nowISO = () => new Date().toISOString();
/** C36: aqui a barra de edição só aparece digitando (igual ao CSS); sem digitar, cor, caixinhas e Transformar ficam no ⋮ da nota. */
const barHides = () => window.matchMedia('(max-width: 899px) and (pointer: coarse)').matches;
/** Quem o menu pequeno vai mudar: a nota aberta ou as marcadas. */
type Who = 'nota' | 'marcadas';
/** E95: as listas do menu pequeno. `mais` é o ⋮ da nota; as que vêm dele têm o título que volta. */
type View = 'mais' | 'etiquetas' | 'nova-etiqueta' | 'sino' | 'cor' | 'virar' | 'lista' | 'excluir';

/** O cartão (ou a linha) da nota na lista. */
const cardOf = (id: string) => document.querySelector<HTMLElement>(`.notes-list [data-drag-id="${CSS.escape(id)}"]:is(.note-card), .notes-list [data-drag-id="${CSS.escape(id)}"] > .note-item`);
/** O + da barra de baixo (a bola em si): a nota nova cresce dele e, se ficou vazia, volta para ele. */
const plusOf = () => document.querySelector<HTMLElement>('.tb-plus .icon');
/** M91: o texto do cartão e o mesmo texto na nota aberta (título com título; sem título, o começo do texto). */
function pairOf(card: HTMLElement, page: HTMLElement, titled: boolean): [HTMLElement, HTMLElement] | null {
  const a = (titled && card.querySelector<HTMLElement>('.note-card-title, .row-title')) || card.querySelector<HTMLElement>('.note-card-text, .note-card-item, .note-preview') || card;
  const b = page.querySelector<HTMLElement>(titled ? '.note-title' : '.ed-content > *, .ck-text, .note-body') ?? page.querySelector<HTMLElement>('.note-title');
  return b && [a, b];
}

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
  /** Virar tarefa ou compromisso: a janela que pede o dia. */
  const [dated, setDated] = useState<'tarefa' | 'compromisso' | null>(null);
  /** "Escolher data e hora" do lembrete. */
  const [bellDate, setBellDate] = useState<Who | null>(null);
  const { virar, node: virarNode } = useVirar();
  const pop = useMenuList<View>();
  /** O menu foi aberto pelo ⋮ da nota: as listas de dentro voltam para ele. */
  const fromMore = useRef(false);
  const [who, setWho] = useState<Who>('nota');
  /** M84: notas marcadas (segurar uma nota). */
  const [sel, setSel] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const [barPop, setBarPop] = useState(false);
  const editor = useRef<HTMLElement>(null);
  const page = useRef<HTMLDivElement>(null);
  /** M91: de onde a próxima nota cresce (cartão ou +) e como terminar na hora a animação em curso. */
  const growFrom = useRef<HTMLElement | null>(null);
  const endGrow = useRef<() => void>(() => {});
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
  const desk = useDesktop();
  const full = !desk && !!selected;
  // M85: some tudo em volta da nota; ao fechar, a lista volta no ponto em que estava.
  const listY = useRef(0);
  const wasFull = useRef(false);
  useLayoutEffect(() => {
    const body = document.body;
    body.classList.toggle('note-full', full);
    const back = !full && wasFull.current;
    wasFull.current = full;
    const from = growFrom.current;
    growFrom.current = null;
    if (full) {
      // Sem isto, o navegador "restaura" a rolagem por conta própria ao voltar, depois de a lista já estar no lugar.
      history.scrollRestoration = 'manual';
      const box = editor.current;
      if (!from?.isConnected || !box || !page.current) {
        window.scrollTo(0, 0);
        return;
      }
      // M91: enquanto cresce, a lista continua embaixo, no ponto em que estava.
      body.classList.add('note-grow');
      endGrow.current = abrirDoCartao({
        janela: box,
        pagina: page.current,
        de: from,
        par: from.matches('.note-card, .note-item') ? pairOf(from, page.current, !!selected?.title.trim()) : null,
        barra: page.current.querySelector<HTMLElement>('.editor-bar'),
        abre: true,
        pronto: () => {
          body.classList.remove('note-grow');
          window.scrollTo(0, 0);
          const title = box.querySelector<HTMLInputElement>('.note-title');
          // Nota nova: o teclado só abre depois que a tela parou.
          if (box.dataset.blank !== undefined) title?.focus({ preventScroll: true });
        },
      });
    } else if (back) {
      body.dataset.jump = '1';
      window.scrollTo(0, listY.current);
      const t = window.setTimeout(() => (history.scrollRestoration = 'auto'), 400);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [full]);
  useEffect(() => () => {
    endGrow.current();
    document.body.classList.remove('note-full', 'note-grow');
    history.scrollRestoration = 'auto';
  }, []);
  // O editor já vem carregado: na primeira nota, o texto aparece junto com a tela.
  useEffect(() => {
    const t = window.setTimeout(() => void loadEditor().catch(() => undefined), 600);
    return () => window.clearTimeout(t);
  }, []);
  // A faixa do relógio do celular acompanha a cor da nota.
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!full || !meta || !editor.current) return;
    const was = meta.getAttribute('content') ?? '#000000';
    const css = getComputedStyle(editor.current);
    // Direto da cor da nota: enquanto ela cresce, o fundo ainda está mudando.
    meta.setAttribute('content', css.getPropertyValue(selected?.color ? '--nc-bg' : '--bg').trim() || css.backgroundColor);
    return () => meta.setAttribute('content', was);
  }, [full, selected?.color]);
  const names = data.settings.noteTags;
  // A ficha escolhida pode ter sido apagada em Etiquetas.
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
    listY.current = 0;
    setSelectedId(m[1]);
    cleanAddress(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.n, route.sub]);

  /** Troca a nota aberta, descartando a anterior se ela ficou vazia. `from`: o cartão tocado, de onde ela cresce (celular). */
  function select(id: string | null, from?: HTMLElement) {
    if (id === null) return closeNote();
    endGrow.current();
    if (selected && selected.id !== id && isBlankNote(selected)) update(remove('notes', selected.id));
    if (!selected) listY.current = window.scrollY;
    growFrom.current = desk ? null : from ?? null;
    setSelectedId(id);
  }

  /**
   * M91: sai da nota. No celular, uma cópia dela encolhe até o cartão (ou até o +, se era uma nota nova que ficou vazia);
   * se o cartão não está mais à vista, some suave. A tela de verdade já é a lista: dá para tocar em outra nota na hora.
   */
  function closeNote() {
    if (!selected) return setSelectedId(null);
    const { id, title } = selected;
    const blank = isBlankNote(selected);
    const box = editor.current;
    endGrow.current();
    pop.close();
    // Campo que some com o cursor dentro não avisa: sem isto, a próxima nota abriria com a barra de edição à mostra.
    setTyping(false);
    const y = window.scrollY;
    const fly = full && box ? document.createElement('div') : null;
    if (fly && box) {
      fly.className = 'note-fly';
      fly.inert = true;
      fly.appendChild(box.cloneNode(true));
      fly.querySelectorAll('.typing, .editing').forEach((el) => el.classList.remove('typing', 'editing'));
      document.body.appendChild(fly);
    }
    flushSync(() => {
      if (blank) update(remove('notes', id));
      setSelectedId(null);
    });
    if (!fly) return;
    const win = fly.firstElementChild as HTMLElement;
    const pg = win.firstElementChild as HTMLElement;
    document.querySelectorAll<HTMLElement>('.note-grid.drag-box').forEach(fitCards);
    const card = blank ? plusOf() : cardOf(id);
    const r = card?.getBoundingClientRect();
    const seen = !!card && !!r && r.width > 0 && r.bottom > 70 && r.top < window.innerHeight - 20;
    // A cópia começa no mesmo ponto do texto em que a nota estava.
    win.dataset.cresce = '';
    pg.style.height = `${window.innerHeight}px`;
    pg.scrollTop = y;
    endGrow.current = abrirDoCartao({
      janela: win,
      pagina: pg,
      de: seen ? card : null,
      par: seen && !blank ? pairOf(card, pg, !!title.trim()) : null,
      barra: pg.querySelector<HTMLElement>('.editor-bar'),
      abre: false,
      pronto: () => fly.remove(),
    });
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
    if (selected && sel.includes(selected.id)) closeNote();
    setSel([]);
    notify(back ? many('Trazida de volta', 'trazidas de volta') : many('Foi para Arquivados', 'foram para Arquivados'), undefined, {
      action: { label: 'Desfazer', fn: () => patch(before.map((n) => n.id), (n) => ({ archived: back, order: before.find((x) => x.id === n.id)!.order })) },
    });
  }

  /** Exclui e deixa desfazer. Com áudio, não: o arquivo sai do aparelho e do Drive. */
  function removeNotes(gone: Note[]) {
    const ids = gone.map((n) => n.id);
    const events = data.events.filter((e) => ids.some((id) => e.id === reminderEventId(id)));
    update((d) => ids.reduce((x, id) => syncNoteReminder(remove('notes', id)(x), id), d));
    if (selected && ids.includes(selected.id)) closeNote();
    setSel([]);
    const one = gone[0].kind === 'ideia' ? 'Ideia excluída' : 'Nota excluída';
    notify(gone.length === 1 ? one : `${gone.length} excluídas`, undefined, gone.some((n) => n.audios?.length) ? {} : {
      action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, notes: [...gone, ...d.notes.filter((n) => !ids.includes(n.id))], events: [...d.events.filter((e) => !events.some((x) => x.id === e.id)), ...events] })) },
    });
  }

  function create(kind: NoteKind) {
    const note = newNote(uid(), kind, nowISO(), { tags: active ? [active] : [] });
    setSel([]);
    update(upsert('notes', note));
    const target = noteSection(note);
    if (target === base) select(note.id, plusOf() ?? undefined);
    // Depois do useSubAction limpar o endereço desta tela.
    else afterClose(() => go(`${target}/abrir-${note.id}`));
  }

  function change(patch: Partial<Note>, typing = false) {
    if (!selected) return;
    const h = hist.current;
    if (h.id !== selected.id) Object.assign(h, { id: selected.id, at: 0, stack: [] });
    const now = Date.now();
    if (!typing || now - h.at > 1200) {
      h.stack.push({ title: selected.title, content: selected.content, doc: selected.doc, checklist: selected.checklist, color: selected.color, tags: selected.tags, category: selected.category });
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

  /** As notas que o menu pequeno muda. */
  const targets = who === 'nota' ? (selected ? [selected] : []) : marked;

  function openPop(at: HTMLElement, view: View, w: Who) {
    fromMore.current = false;
    setWho(w);
    pop.open(at, view);
  }
  /** Fecha o menu e só depois faz a ação (fechar a nota, abrir uma janela): o voltar do menu termina antes. */
  function act(fn: () => void) {
    pop.close();
    afterClose(fn);
  }

  function remind(at: string | null, w: Who = who) {
    const ids = w === 'marcadas' ? sel : selected ? [selected.id] : [];
    update((d) => ids.reduce((x, id) => setNoteReminder(x, id, at), d));
    if (w === 'marcadas') afterClose(() => setSel([]));
    notify(at ? `Lembrete: ${formatRemind(at, todayISO())}` : 'Lembrete tirado', at ? 'Está na Agenda e vai para o Google Agenda.' : undefined);
  }

  /** M92: tocar marca ou desmarca, e o menu fica aberto para pôr mais de uma. */
  function setTag(tag: string, on: boolean) {
    if (who === 'nota') selected && change(putTag(selected, tag, on));
    else patch(sel, (n) => putTag(n, tag, on));
  }

  function newTag(name: string) {
    const known = names.find((x) => sameTag(x, name));
    if (!known) update((d) => ({ ...d, settings: { ...d.settings, noteTags: [...d.settings.noteTags, name] } }));
    setTag(known ?? name, true);
    pop.swap('etiquetas');
  }

  function setColor(color: string) {
    pop.close();
    if (who === 'nota') return change({ color });
    patch(sel, () => ({ color }));
    afterClose(() => setSel([]));
  }

  /** Transformar que não pede data: cria na hora, com Desfazer. */
  function become(kind: BecomeKind, o: { categoryId?: string; date?: string | null; time?: string } = {}) {
    const before = selected;
    if (!before) return;
    update((d) => transformNote(d, before.id, { kind, ...o }, uid(), nowISO()));
    closeNote();
    notify(`${BECOME[kind].done} ✓`, before.kind === 'ideia' ? 'A ideia foi para Arquivados.' : 'A nota foi para Arquivados.', { action: { label: 'Desfazer', fn: () => update((d) => undoTransform(d, before)) } });
  }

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
    const { id, kind, archived: was, order } = selected;
    change({ archived: !was, order: topOrder(nowISO()) });
    closeNote();
    notify(was ? `Voltou para ${kind === 'ideia' ? 'Ideias' : 'Notas'}` : 'Foi para Arquivados', undefined, { action: { label: 'Desfazer', fn: () => patch([id], () => ({ archived: was, order })) } });
  }

  function toggleKind() {
    if (!selected) return;
    const next = switchKind(selected, nowISO());
    update((d) => syncNoteReminder(upsert('notes', next)(d), next.id));
    closeNote();
    notify(next.kind === 'ideia' ? 'Agora é uma ideia' : 'Agora é uma nota', next.archived ? undefined : next.kind === 'ideia' ? 'Está em Ideias.' : 'Está em Notas.');
  }

  /** E95: as linhas de cada lista do menu pequeno. */
  function popRows(view: View): MenuRow[] {
    const top = (title: string): MenuRow => (fromMore.current ? { back: title, run: () => pop.swap('mais') } : { title });
    /** Lista aberta de dentro do ⋮. */
    const inner = (v: View) => {
      fromMore.current = true;
      pop.swap(v);
    };
    const n = who === 'nota' ? selected : null;
    if (view === 'mais') {
      if (!n) return [];
      return [
        { icon: 'bell', label: 'Lembrar mais tarde', run: () => inner('sino') },
        // O que está na barra de edição só entra aqui quando ela some (celular).
        ...(barHides() ? [
          { icon: 'palette' as const, label: 'Cor', run: () => inner('cor') },
          { icon: 'checkCircle' as const, label: n.checklist ? 'Tirar as caixinhas' : 'Caixinhas', run: () => { pop.close(); toggleChecklist(); } },
        ] : []),
        // Quem já virou algo não tem Transformar na barra: "Virar tarefa" e "Pôr na Agenda" ficam por aqui.
        ...(barHides() || n.became ? [{ icon: 'send' as const, label: 'Transformar em…', run: () => inner('virar') }] : []),
        { icon: n.kind === 'ideia' ? 'note' : 'bulb', label: n.kind === 'ideia' ? 'Virar nota comum' : 'Virar ideia', run: () => act(toggleKind) },
        { icon: 'list', label: 'Copiar texto', run: () => act(() => void copyText()) },
        { icon: 'trash', label: 'Excluir', danger: true, run: () => (isBlankNote(n) ? act(closeNote) : inner('excluir')) },
      ];
    }
    if (view === 'etiquetas' || view === 'nova-etiqueta') {
      return [
        { title: 'Etiquetas' },
        ...names.map((t): MenuRow => {
          const on = targets.every((x) => x.tags.includes(t));
          return { icon: 'tag', label: t, on, run: () => setTag(t, !on) };
        }),
        view === 'nova-etiqueta' ? { key: 'nova', node: <TagForm onSave={newTag} /> } : { icon: 'plus', label: 'Nova etiqueta', run: () => pop.swap('nova-etiqueta') },
        { icon: 'list', label: 'Editar etiquetas', run: () => act(() => setCats(true)) },
      ];
    }
    if (view === 'sino') {
      return [
        top('Lembrar mais tarde'),
        ...remindPresets(new Date()).map((p): MenuRow => ({ icon: 'clock', label: p.label, end: p.at.slice(11), run: () => { pop.close(); remind(p.at); } })),
        { icon: 'calendar', label: 'Escolher data e hora', run: () => act(() => setBellDate(who)) },
        ...(targets.some((x) => x.remindAt) ? [{ icon: 'x' as const, label: 'Tirar o lembrete', run: () => { pop.close(); remind(null); } }] : []),
      ];
    }
    if (view === 'cor') {
      const color = targets.every((x) => x.color === targets[0]?.color) ? targets[0]?.color ?? '' : null;
      return [...(fromMore.current ? [top('Cor')] : []), { key: 'cores', node: <ColorDots value={color} onPick={setColor} /> }];
    }
    if (view === 'virar') {
      if (!n) return [];
      return [
        top('Transformar em'),
        ...(n.became ? [] : TRANSFORM_OPTIONS.map((o): MenuRow => ({
          icon: o.icon,
          label: BECOME[o.kind].label,
          end: BECOME[o.kind].where,
          run: () => {
            if (o.kind === 'tarefa' || o.kind === 'compromisso') act(() => setDated(o.kind as 'tarefa' | 'compromisso'));
            else if (o.kind === 'lista' && data.listCategories.length > 1) pop.swap('lista');
            else act(() => become(o.kind));
          },
        }))),
        // Estes abrem a ficha completa e não arquivam nada.
        { title: n.kind === 'ideia' ? 'A ideia continua aqui' : 'A nota continua aqui' },
        ...VIRAR_ITEMS.map((it): MenuRow => ({ icon: it.icon as IconName, label: it.label, run: () => act(() => virar(it.id, noteTitle(n), fromNote(n))) })),
      ];
    }
    if (view === 'lista') {
      return [
        { back: 'Lista de que tipo?', run: () => pop.swap('virar') },
        ...data.listCategories.map((c): MenuRow => ({ icon: 'cart', label: c.name, run: () => act(() => become('lista', { categoryId: c.id })) })),
      ];
    }
    const k = targets.length;
    return [
      { title: k > 1 ? `Excluir ${k} ${mode === 'ideias' ? 'ideias' : mode === 'notas' ? 'notas' : 'arquivadas'}?` : targets[0]?.kind === 'ideia' ? 'Excluir esta ideia?' : 'Excluir esta nota?' },
      ...(targets.some((x) => x.audios?.length) ? [{ text: 'O áudio também é apagado deste aparelho e do seu Google Drive.' }] : []),
      { icon: 'trash', label: 'Excluir', danger: true, run: () => act(() => removeNotes(targets)) },
      { icon: 'x', label: 'Cancelar', run: () => (fromMore.current ? pop.swap('mais') : pop.close()) },
    ];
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
    // Tela cheia: a nota nova, ainda vazia, não entra na lista que fica embaixo.
    const list = full ? data.notes.filter((n) => n.id !== selectedId || !isBlankNote(n)) : data.notes;
    if (mode === 'notas') return [{ id: 'notas', label: null, items: visibleNotes(list, active) }];
    if (mode === 'ideias') return ideaGroups(list, active).map((g) => ({ id: g.status, label: `${g.label} · ${g.items.length}`, items: g.items }));
    const a = archivedOf(data.notes);
    return [
      { id: 'ideias', label: a.ideas.length ? `Ideias · ${a.ideas.length}` : null, items: a.ideas },
      { id: 'notas', label: a.notes.length ? `Notas · ${a.notes.length}` : null, items: a.notes },
    ].filter((s) => s.items.length);
  }, [data.notes, mode, active, full, selectedId]);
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
          onMenu={(at, view) => openPop(at, view, 'marcadas')}
          onArchive={archiveMarked}
        />
      )}
      <PageHeader
        title={mode === 'notas' ? 'Notas' : mode === 'ideias' ? 'Ideias' : 'Arquivados'}
        tabs={
          mode === 'arquivados' ? undefined : (
            <div className="chips" role="radiogroup" aria-label="Etiqueta">
              {['', ...tagChips(names, counts)].map((c) => (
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

      {/* No celular, eles ficam no lugar com a nota aberta (o CSS esconde): a lista não pula enquanto ela cresce ou encolhe. */}
      {mode === 'notas' && (!selected || full) && (
        <div className="notes-pre">
          <NotasGuideCard />
          {/* M53.3: nota com dia marcado ou com lista de compras. */}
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
                  onTap={(id, el) => (sel.length ? toggleMark(id) : select(id, el))}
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
          data-blank={selected && isBlankNote(selected) ? '' : undefined}
          onFocus={(e) => setTyping(isEditable(e.target))}
          onBlur={() => setTyping(false)}
        >
          {selected ? (
            <div className="note-page" ref={page} onClick={writeAtEnd}>
              <div className="editor-bar">
                <button type="button" className="btn ghost small back" onClick={() => select(null)} aria-label="Voltar">
                  <Icon name="left" size={full ? 22 : 16} /> {!full && 'Voltar'}
                </button>
                <span className="muted small note-saved" aria-label={`Editada em ${formatUpdated(selected.updatedAt)}`}>{full ? editedLabel(selected.updatedAt, new Date()) : formatUpdated(selected.updatedAt)}</span>
                <div className="row-actions">
                  <IconButton icon="pin" label={selected.pinned ? 'Desafixar' : 'Fixar no início'} active={selected.pinned} onClick={() => change({ pinned: !selected.pinned })} />
                  <IconButton icon="tag" menu label={selected.tags.length ? `Etiquetas: ${selected.tags.join(', ')}` : 'Etiquetas'} active={selected.tags.length > 0} onClick={(e) => openPop(e.currentTarget, 'etiquetas', 'nota')} />
                  <IconButton icon="archive" label={selected.archived ? 'Desarquivar' : 'Arquivar'} active={selected.archived} onClick={toggleArchive} />
                  <IconButton icon="moreV" menu label="Mais ações" onClick={(e) => openPop(e.currentTarget, 'mais', 'nota')} />
                </div>
              </div>
              <input className="note-title" placeholder={selected.kind === 'ideia' ? 'Qual é a ideia?' : 'Título'} value={selected.title} onChange={(e) => change({ title: e.target.value }, true)} aria-label="Título" autoFocus={isBlankNote(selected) && !growFrom.current} />
              {selected.remindAt && (
                <button type="button" className="note-bell" aria-haspopup="menu" onClick={(e) => openPop(e.currentTarget, 'sino', 'nota')}>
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
                const action = selected.became ? undefined : { label: 'Transformar', icon: 'send' as const, always: true, run: (at: HTMLElement) => openPop(at, 'virar', 'nota') };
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
                  <Suspense fallback={<div className="note-body">{selected.content}</div>}>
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
      {pop.menu && targets.length > 0 && <MenuList anchor={pop.menu.at} view={pop.menu.view} rows={popRows(pop.menu.view)} label={POP_LABEL[pop.menu.view]} onClose={pop.dismiss} />}
      {bellDate && (
        <BellSheet
          current={targets.length === 1 ? targets[0].remindAt : ''}
          onClose={() => setBellDate(null)}
          onPick={(at) => {
            setBellDate(null);
            remind(at, bellDate);
          }}
        />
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
            <span className="tile-text"><strong>Etiquetas</strong><span className="muted">De notas e ideias</span></span>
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
      {dated && selected && (
        <DatedSheet
          note={selected}
          kind={dated}
          onClose={() => setDated(null)}
          onDone={(o) => {
            setDated(null);
            afterClose(() => become(dated, o));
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

const TRANSFORM_OPTIONS: { kind: BecomeKind; icon: IconName }[] = [
  { kind: 'tarefa', icon: 'tasks' },
  { kind: 'compromisso', icon: 'calendar' },
  { kind: 'notebook', icon: 'cap' },
  { kind: 'lista', icon: 'cart' },
  { kind: 'meta', icon: 'target' },
];

const POP_LABEL: Record<View, string> = {
  mais: 'Mais ações', etiquetas: 'Etiquetas', 'nova-etiqueta': 'Etiquetas', sino: 'Lembrar mais tarde', cor: 'Cor', virar: 'Transformar em', lista: 'Tipo da lista', excluir: 'Excluir',
};

/** M17 parte 2: tarefa e compromisso pedem o dia antes de criar (os outros tipos criam direto do menu, E95). */
function DatedSheet({ note, kind, onClose, onDone }: { note: Note; kind: 'tarefa' | 'compromisso'; onClose: () => void; onDone: (o: { date: string | null; time: string }) => void }) {
  const [date, setDate] = useState(kind === 'compromisso' ? todayISO() : '');
  const [time, setTime] = useState('');
  const name = BECOME[kind].label.toLowerCase();
  return (
    <Sheet
      title={`Virar ${name}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" data-salvar="" disabled={kind === 'compromisso' && !date} onClick={() => onDone({ date: date || null, time })}>
          Criar {name}
        </button>
      }
    >
      <p className="muted small" style={{ marginBottom: 12 }}>“{note.title.trim() || 'Sem título'}”. O texto vai junto.</p>
      {kind === 'tarefa' ? (
        <label className="field">
          <span className="field-label">Prazo (opcional)</span>
          <input className="input" type="date" id="tr-date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      ) : (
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
    </Sheet>
  );
}

/** M92: nome da etiqueta nova, dentro do próprio menu. */
function TagForm({ onSave }: { onSave: (name: string) => void }) {
  const [name, setName] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  const save = (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (v) onSave(v);
  };
  return (
    <form className="menu-form" onSubmit={save}>
      <input ref={input} value={name} maxLength={30} onChange={(e) => setName(e.target.value)} placeholder="Nome" aria-label="Nome da etiqueta" autoComplete="off" enterKeyHint="done" />
      <button type="submit" aria-label="Criar etiqueta"><Icon name="check" size={20} /></button>
    </form>
  );
}

/** M92: as etiquetas de Notas e Ideias, uma lista só: criar, renomear e apagar. */
function TagsSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const names = data.settings.noteTags;
  const [value, setValue] = useState('');
  const setNames = (next: string[], notes?: (n: Note[]) => Note[]) => update((d) => ({ ...d, notes: notes ? notes(d.notes) : d.notes, settings: { ...d.settings, noteTags: next } }));
  const taken = (name: string, but = '') => names.some((n) => n !== but && sameTag(n, name));

  function add(e: FormEvent) {
    e.preventDefault();
    const name = value.trim();
    if (!name) return;
    if (taken(name)) return notify('Essa já existe');
    setNames([...names, name]);
    setValue('');
  }
  function drop(name: string) {
    const had = data.notes.filter((n) => n.tags.includes(name)).map((n) => n.id);
    setNames(names.filter((n) => n !== name), (ns) => dropTag(ns, name));
    notify('Etiqueta apagada', had.length ? `Saiu de ${had.length} ${had.length > 1 ? 'notas, que continuam guardadas' : 'nota, que continua guardada'}.` : undefined, {
      action: {
        label: 'Desfazer',
        fn: () => update((d) => ({ ...d, notes: d.notes.map((n) => (had.includes(n.id) ? { ...n, ...putTag(n, name, true) } : n)), settings: { ...d.settings, noteTags: d.settings.noteTags.includes(name) ? d.settings.noteTags : [...d.settings.noteTags, name] } })),
      },
    });
  }

  return (
    <Sheet title="Etiquetas" onClose={onClose}>
      <p className="muted small" style={{ margin: '0 0 10px' }}>Valem para notas e ideias. Uma nota pode ter mais de uma.</p>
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
                if (taken(to, name)) { e.target.value = name; notify('Essa já existe'); return; }
                setNames(names.map((n) => (n === name ? to : n)), (ns) => renameTag(ns, name, to));
              }}
            />
            <IconButton icon="trash" label={`Apagar ${name}`} tone="danger" onClick={() => drop(name)} />
          </li>
        ))}
      </ul>
      <form className="cat-add" onSubmit={add}>
        <input className="input" id="tag-add" placeholder="Ex.: Receitas, Viagem" value={value} maxLength={30} onChange={(e) => setValue(e.target.value)} aria-label="Nova etiqueta" />
        <button type="submit" className="btn soft small" disabled={!value.trim()}><Icon name="plus" size={16} /> Criar</button>
      </form>
    </Sheet>
  );
}

/** O voltar do celular fecha a camada de cima (a nota em tela cheia ou as marcadas), sem sair da tela. */
function BackClose({ onBack }: { onBack: () => void }) {
  useBackToClose(onBack);
  return null;
}

/** M84: a barra de cima vira a das notas marcadas (modelo do Google Keep). E95: lembrete, cor, etiquetas e Excluir abrem o menu pequeno. */
function SelBar({ notes, mode, onClose, onPin, onMenu, onArchive }: { notes: Note[]; mode: Mode; onClose: () => void; onPin: () => void; onMenu: (at: HTMLElement, view: View) => void; onArchive: () => void }) {
  const pinned = notes.every((n) => n.pinned);
  useBackToClose(onClose);
  return (
    <div className="sel-bar" role="toolbar" aria-label="Notas marcadas">
      <IconButton icon="x" label="Desmarcar" onClick={onClose} />
      <strong aria-live="polite" aria-label={`${notes.length} ${notes.length > 1 ? 'marcadas' : 'marcada'}`}>{notes.length}</strong>
      <span className="sel-acts">
        <IconButton icon="pin" label={pinned ? 'Desafixar' : 'Fixar no início'} active={pinned} onClick={onPin} />
        <IconButton icon="bell" menu label="Lembrar mais tarde" onClick={(e) => onMenu(e.currentTarget, 'sino')} />
        <IconButton icon="palette" menu label="Cor" onClick={(e) => onMenu(e.currentTarget, 'cor')} />
        <IconButton icon="tag" menu label="Etiquetas" onClick={(e) => onMenu(e.currentTarget, 'etiquetas')} />
        <IconButton icon="archive" label={mode === 'arquivados' ? 'Trazer de volta' : 'Arquivar'} active={mode === 'arquivados'} onClick={onArchive} />
        <IconButton icon="trash" menu label="Excluir" onClick={(e) => onMenu(e.currentTarget, 'excluir')} />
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
function fitCards(box: HTMLElement) {
  const cards = [...box.querySelectorAll<HTMLElement>(':scope > [data-drag-id]')];
  const heights = cards.map((c) => c.offsetHeight);
  // Lista escondida (nota aberta no celular): guarda as medidas que já tinha.
  cards.forEach((c, i) => heights[i] && (c.style.gridRowEnd = `span ${Math.ceil((heights[i] + GAP) / ROW)}`));
}
function useMasonry(box: RefObject<HTMLElement | null>, on: boolean, ids: string) {
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || !on) return;
    fitCards(el);
    const watch = new ResizeObserver(() => fitCards(el));
    el.querySelectorAll(':scope > [data-drag-id]').forEach((c) => watch.observe(c));
    return () => watch.disconnect();
  }, [on, ids]); // eslint-disable-line react-hooks/exhaustive-deps
}

/** Um grupo da lista (Notas; em Ideias, cada situação): segurar marca, segurar e arrastar muda o lugar dentro do grupo. */
function NoteGroup({ items, grid, mode, openId, sel, onTap, onHold, onLift, onOrder }: { items: Note[]; grid: boolean; mode: Mode; openId: string | null; sel: string[]; onTap: (id: string, el: HTMLElement) => void; onHold: (id: string) => void; onLift: () => void; onOrder: (ids: string[]) => void }) {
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
        {list.map((n) => <NoteCard key={n.id} note={n} className={`hold-drag${state(n)}${hole(n)}`} pressed={pressed(n)} onOpen={(el) => onTap(n.id, el)} />)}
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
function NoteCard({ note: n, className, pressed, onOpen }: { note: Note; className: string; pressed?: boolean; onOpen: (el: HTMLElement) => void }) {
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

/** "Escolher data e hora" do lembrete (os atalhos ficam no menu pequeno). */
function BellSheet({ current, onPick, onClose }: { current: string; onPick: (at: string) => void; onClose: () => void }) {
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
