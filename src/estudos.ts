/**
 * Estudos e Carreira: regras puras.
 * - Biblioteca = catálogo do app (`estudosCatalogo.ts`) + áreas, temas e trilhas criados pela pessoa.
 * - Ciclo = seleção pessoal de tópicos de uma trilha. Criar, mudar ou concluir um ciclo nunca mexe na trilha.
 * - Recomendações ("estude X antes") são só avisos.
 */
import { renameCourses } from './nomeCursos.ts';
import { normalizeFiles } from './attachments.ts';
import { normalizeAudios } from './audio.ts';
import type { MapNode, RichNode, SourceKind, StudyBlock, StudyCycle, StudyData, StudyFix, StudyMap, StudyNotebook, StudyPage, StudyProject, StudyQuestion, StudyQuizItem, StudyStatus } from './types.ts';
import { defaultFocusPrefs, focusMinutes, normalizeFocus, normalizeFocusPrefs } from './foco.ts';
import { CATALOG, slug, type CatMap, type CatSource, type CatTopic } from './estudosCatalogo.ts';
import { fromBranches, normalizeMapRoot } from './mapas.ts';
import { normalizeCollections } from './colecoes.ts';
import { normalizeBooks } from './livros.ts';
import { normalizeWishCats, normalizeWishes, WISH_CATS } from './queroAprender.ts';
import { fixNbColor, fixNbIcon } from './notebooks.ts';
import { emptySchedule, normalizeSchedule } from './cronograma.ts';
import { todayISO, uid } from './utils.ts';

export const SOURCE_KINDS: { value: SourceKind; label: string; icon: string }[] = [
  { value: 'site', label: 'Site', icon: 'globe' },
  { value: 'video', label: 'Vídeo', icon: 'play' },
  { value: 'artigo', label: 'Artigo', icon: 'note' },
  { value: 'livro', label: 'Livro', icon: 'book' },
  { value: 'pdf', label: 'PDF', icon: 'note' },
  { value: 'doc', label: 'Documentação', icon: 'list' },
  { value: 'curso', label: 'Curso', icon: 'cap' },
  { value: 'podcast', label: 'Podcast', icon: 'mic' },
  { value: 'outro', label: 'Outro', icon: 'link' },
];
export const sourceKind = (k: SourceKind) => SOURCE_KINDS.find((x) => x.value === k) ?? SOURCE_KINDS[SOURCE_KINDS.length - 1];

export const STATUS_LABEL: Record<StudyStatus, string> = { afazer: 'A estudar', andando: 'Estudando', feito: 'Concluído' };
export const nextStatus = (s: StudyStatus): StudyStatus => (s === 'afazer' ? 'andando' : s === 'andando' ? 'feito' : 'afazer');

/** M70: categorias iniciais de Músicas de estudo. */
export const MUSIC_CATS = ['Foco', 'Leitura', 'Aulas'];

export function emptyStudy(): StudyData {
  return { archived: [], areas: [], themes: [], tracks: [], cycles: [], notebooks: [], sources: [], music: [], musicCats: [...MUSIC_CATS], wishes: [], wishCats: [...WISH_CATS], maps: [], packs: [], tutorialOff: false, collections: [], libView: 'grade', schedule: emptySchedule(), focus: [], focusPrefs: defaultFocusPrefs(), reviewDays: [], askDays: [], books: [], bookCats: [], bookShut: [], nbCats: [], nbShut: [] };
}

// ---------- Biblioteca (catálogo + pessoal) ----------

export interface TrackView {
  id: string;
  name: string;
  desc: string;
  areaId: string;
  themeId: string;
  levelId: string | null;
  topics: CatTopic[];
  sources: CatSource[];
  mine: boolean;
}
export interface LevelView {
  id: string;
  name: string;
  title: string;
  desc: string;
  tracks: TrackView[];
}
export interface ThemeView {
  id: string;
  areaId: string;
  name: string;
  mine: boolean;
  levels: LevelView[] | null;
  tracks: TrackView[];
}
export interface AreaView {
  id: string;
  name: string;
  icon: string;
  desc: string;
  mine: boolean;
  themes: ThemeView[];
}
export interface Library {
  areas: AreaView[];
  area: (id: string) => AreaView | undefined;
  theme: (id: string) => ThemeView | undefined;
  level: (themeId: string, id: string) => LevelView | undefined;
  track: (id: string) => TrackView | undefined;
  topic: (id: string) => (CatTopic & { trackId: string }) | undefined;
  /** Todas as trilhas, na ordem da biblioteca. */
  tracks: TrackView[];
}

let cache: { key: unknown[]; lib: Library } | null = null;

/** Junta o catálogo do app com o que a pessoa criou. Temas e trilhas da pessoa entram no fim de cada área/tema. */
export function library(study: StudyData): Library {
  const key = [study.areas, study.themes, study.tracks];
  if (cache && cache.key.every((k, i) => k === key[i])) return cache.lib;
  const mineTracks = (themeId: string, areaId: string): TrackView[] =>
    study.tracks.filter((t) => t.themeId === themeId).map((t) => ({ id: t.id, name: t.name, desc: t.desc, areaId, themeId, levelId: null, topics: t.topics, sources: [], mine: true }));
  const mineThemes = (areaId: string): ThemeView[] =>
    study.themes.filter((t) => t.areaId === areaId).map((t) => ({ id: t.id, areaId, name: t.name, mine: true, levels: null, tracks: mineTracks(t.id, areaId) }));

  const areas: AreaView[] = [
    ...CATALOG.map((a) => ({
      id: a.id,
      name: a.name,
      icon: a.icon,
      desc: a.desc,
      mine: false,
      themes: [
        ...a.themes.map((t): ThemeView => {
          const levels = t.levels
            ? t.levels.map((l) => ({ id: l.id, name: l.name, title: l.title, desc: l.desc, tracks: l.tracks.map((tr) => ({ ...tr, areaId: a.id, themeId: t.id, levelId: l.id, mine: false })) }))
            : null;
          const direct = (t.tracks ?? []).map((tr) => ({ ...tr, areaId: a.id, themeId: t.id, levelId: null, mine: false }));
          return { id: t.id, areaId: a.id, name: t.name, mine: false, levels, tracks: [...direct, ...mineTracks(t.id, a.id)] };
        }),
        ...mineThemes(a.id),
      ],
    })),
    ...study.areas.map((a) => ({ id: a.id, name: a.name, icon: 'folder', desc: a.desc, mine: true, themes: mineThemes(a.id) })),
  ];

  const themeMap = new Map<string, ThemeView>();
  const trackMap = new Map<string, TrackView>();
  const topicMap = new Map<string, CatTopic & { trackId: string }>();
  const tracks: TrackView[] = [];
  for (const a of areas)
    for (const t of a.themes) {
      themeMap.set(t.id, t);
      for (const tr of [...(t.levels ?? []).flatMap((l) => l.tracks), ...t.tracks]) {
        trackMap.set(tr.id, tr);
        tracks.push(tr);
        for (const tp of tr.topics) topicMap.set(tp.id, { ...tp, trackId: tr.id });
      }
    }
  const lib: Library = {
    areas,
    tracks,
    area: (id) => areas.find((a) => a.id === id),
    theme: (id) => themeMap.get(id),
    level: (themeId, id) => themeMap.get(themeId)?.levels?.find((l) => l.id === id),
    track: (id) => trackMap.get(id),
    topic: (id) => topicMap.get(id),
  };
  cache = { key, lib };
  return lib;
}

/** Nomes do caminho até a trilha: ["Idiomas", "Inglês", "A1"]. */
export function trackPath(lib: Library, tr: TrackView): string[] {
  const out = [lib.area(tr.areaId)?.name ?? '', lib.theme(tr.themeId)?.name ?? ''];
  if (tr.levelId) out.push(lib.level(tr.themeId, tr.levelId)?.name ?? '');
  return out.filter(Boolean);
}

// ---------- Tópicos e progresso ----------

/** Situação de um tópico na vida da pessoa: concluído em algum ciclo vale mais; senão, o do ciclo ativo. */
export function topicState(cycles: StudyCycle[], topicId: string): { status: StudyStatus; cycle: StudyCycle } | null {
  let found: { status: StudyStatus; cycle: StudyCycle } | null = null;
  for (const c of cycles) {
    const t = c.topics.find((x) => x.id === topicId);
    if (!t) continue;
    if (t.status === 'feito') return { status: 'feito', cycle: c };
    if (!c.finishedAt && (!found || t.status === 'andando')) found = { status: t.status, cycle: c };
  }
  return found;
}

export function trackProgress(cycles: StudyCycle[], tr: { topics: { id: string }[] }) {
  const done = tr.topics.filter((t) => topicState(cycles, t.id)?.status === 'feito').length;
  return { done, total: tr.topics.length };
}

export function cycleCounts(c: StudyCycle) {
  const total = c.topics.length;
  const done = c.topics.filter((t) => t.status === 'feito').length;
  const doing = c.topics.filter((t) => t.status === 'andando').length;
  return { total, done, doing, todo: total - done - doing, pct: total ? Math.round((done / total) * 100) : 0 };
}

/** Tópicos selecionados cujo recomendado-antes não está selecionado nem concluído (só aviso). */
export function missingBefore(tr: TrackView, selected: string[], cycles: StudyCycle[]): { topicId: string; beforeId: string; why: string }[] {
  const sel = new Set(selected);
  return tr.topics
    .filter((t) => sel.has(t.id) && t.before && !sel.has(t.before) && topicState(cycles, t.before)?.status !== 'feito')
    .map((t) => ({ topicId: t.id, beforeId: t.before!, why: t.why ?? '' }));
}

/** Tópicos da trilha ainda livres para um próximo ciclo (nem concluídos, nem num ciclo em andamento). */
export function remainingTopics(tr: TrackView, cycles: StudyCycle[]): CatTopic[] {
  return tr.topics.filter((t) => !topicState(cycles, t.id));
}

// ---------- Ciclos ----------

export function defaultCycleName(cycles: StudyCycle[], tr: TrackView, lib: Library): string {
  const n = cycles.filter((c) => c.trackId === tr.id).length + 1;
  const path = trackPath(lib, tr);
  const base = tr.levelId ? `${path[1]} ${path[2]}` : tr.name;
  return `${base} · Ciclo ${n}`;
}

/** Cria o ciclo na ordem escolhida. A trilha não é tocada. */
export function newCycle(p: { trackId: string; topicIds: string[]; name: string; notebookId: string | null; today: string; now?: string }): StudyCycle {
  const ids = [...new Set(p.topicIds)];
  return {
    id: uid(),
    name: p.name.trim() || 'Novo ciclo',
    trackId: p.trackId,
    topics: ids.map((id) => ({ id, status: 'afazer', doneAt: null })),
    notebookId: p.notebookId,
    startedAt: p.today,
    finishedAt: null,
    pausedAt: null,
    createdAt: p.now ?? new Date().toISOString(),
  };
}

export function setTopicStatus(c: StudyCycle, topicId: string, status: StudyStatus, today: string): StudyCycle {
  return { ...c, topics: c.topics.map((t) => (t.id === topicId ? { ...t, status, doneAt: status === 'feito' ? (t.doneAt ?? today) : null } : t)) };
}

export function moveItem<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (i < 0 || j < 0 || i >= list.length || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

// ---------- Notebooks, fontes e mapas ----------

// ---------- Texto rico (páginas dos notebooks) ----------

export const emptyDoc = (): RichNode => ({ type: 'doc', content: [{ type: 'paragraph' }] });

const para = (text: string): RichNode => (text ? { type: 'paragraph', content: [{ type: 'text', text }] } : { type: 'paragraph' });

/** Todo o texto do documento, em linha (para busca e para saber se a página está vazia). */
export function docText(n: RichNode | undefined): string {
  if (!n) return '';
  if (typeof n.text === 'string') return n.text;
  return (n.content ?? []).map(docText).filter(Boolean).join(' ');
}

/** Vazia = sem texto e sem imagem. */
export function docIsEmpty(n: RichNode | undefined): boolean {
  if (!n) return true;
  if (n.type === 'image' || n.type === 'horizontalRule' || n.type === 'videoCard') return false;
  if (typeof n.text === 'string') return !n.text.trim();
  return (n.content ?? []).every(docIsEmpty);
}

/** Aceita só documentos bem formados; qualquer outra coisa vira documento vazio. */
export function normalizeDoc(raw: unknown): RichNode {
  const ok = (x: unknown): x is RichNode => isRec(x) && typeof x.type === 'string' && (x.content === undefined || (Array.isArray(x.content) && x.content.every(ok)));
  return ok(raw) && raw.type === 'doc' && raw.content?.length ? raw : emptyDoc();
}

/**
 * Converte os blocos antigos (até a v0.26) em texto rico, sem perder nada:
 * anotação → título + parágrafos; termos → título + lista "termo: significado" (termo em negrito).
 * Blocos de fontes viram as fontes ligadas à página (`sourceIds`).
 */
export function blocksToDoc(blocks: StudyBlock[]): { doc: RichNode; sourceIds: string[] } {
  const content: RichNode[] = [];
  const sourceIds: string[] = [];
  const title = (t: string) => content.push({ type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: t }] });
  for (const b of blocks) {
    if (b.kind === 'fontes') {
      for (const id of b.sourceIds) if (!sourceIds.includes(id)) sourceIds.push(id);
    } else if (b.kind === 'pares') {
      if (!b.pairs.length) continue;
      title(b.title || 'Termos');
      content.push({
        type: 'bulletList',
        content: b.pairs.map(([x, y]) => ({
          type: 'listItem',
          content: [{ type: 'paragraph', content: [{ type: 'text', text: x, marks: [{ type: 'bold' }] }, ...(y ? [{ type: 'text', text: `: ${y}` }] : [])] }],
        })),
      });
    } else if (b.text.trim()) {
      if (b.title && b.title !== 'Anotações') title(b.title);
      for (const line of b.text.split('\n')) if (line.trim()) content.push(para(line.trim()));
    }
  }
  return { doc: content.length ? { type: 'doc', content } : emptyDoc(), sourceIds };
}

export function newPage(name: string, topicId: string | null, parentId: string | null, now: string): StudyPage {
  return { id: uid(), parentId, name: name.trim() || 'Página sem título', topicId, doc: emptyDoc(), sourceIds: [], explain: '', questions: [], quiz: [], quizDone: null, updatedAt: now };
}

/** Notebook novo; se vier de uma trilha, ganha uma página por tópico escolhido (ou por todos). */
export function newNotebook(name: string, tr: TrackView | null, topicIds: string[] | null, now: string, desc = ''): StudyNotebook {
  const topics = tr ? tr.topics.filter((t) => !topicIds || topicIds.includes(t.id)) : [];
  return {
    id: uid(),
    name: name.trim() || 'Novo notebook',
    desc: desc.trim(),
    trackId: tr?.id ?? null,
    pages: topics.length ? topics.map((t) => newPage(t.name, t.id, null, now)) : [newPage('Primeira página', null, null, now)],
    log: [{ at: now, text: tr ? `Criado a partir da trilha ${tr.name}` : 'Criado do zero' }],
    createdAt: now,
    updatedAt: now,
  };
}

/** Registra uma mudança no histórico do notebook (o mais novo primeiro, até 50). */
export function touch(nb: StudyNotebook, text: string, now: string): StudyNotebook {
  return { ...nb, updatedAt: now, log: [{ at: now, text }, ...nb.log].slice(0, 50) };
}

/** Tópicos da Biblioteca viram páginas do notebook (sem duplicar). Podem vir de qualquer trilha ou área. */
export function addTopicsAsPages(nb: StudyNotebook, topics: { id: string; name: string }[], now = new Date().toISOString()): StudyNotebook {
  const have = new Set(nb.pages.map((s) => s.topicId).filter(Boolean));
  const extra = topics.filter((t) => !have.has(t.id) && have.add(t.id)).map((t) => newPage(t.name, t.id, null, now));
  return extra.length ? { ...nb, pages: [...nb.pages, ...extra] } : nb;
}

/** Páginas na ordem de leitura: cada página principal seguida das suas subpáginas. */
export function pageTree(nb: StudyNotebook): { page: StudyPage; depth: 0 | 1 }[] {
  const out: { page: StudyPage; depth: 0 | 1 }[] = [];
  for (const p of nb.pages.filter((x) => !x.parentId)) {
    out.push({ page: p, depth: 0 });
    for (const c of nb.pages.filter((x) => x.parentId === p.id)) out.push({ page: c, depth: 1 });
  }
  return out;
}

/** Exclui a página e as subpáginas dela. */
export function removePage(nb: StudyNotebook, id: string): StudyNotebook {
  return { ...nb, pages: nb.pages.filter((p) => p.id !== id && p.parentId !== id) };
}

/** Sobe ou desce a página entre as irmãs (mesma página-mãe). */
export function movePage(nb: StudyNotebook, id: string, dir: -1 | 1): StudyNotebook {
  const page = nb.pages.find((p) => p.id === id);
  if (!page) return nb;
  const sibs = nb.pages.filter((p) => p.parentId === page.parentId);
  const other = sibs[sibs.indexOf(page) + dir];
  if (!other) return nb;
  const i = nb.pages.indexOf(page);
  const j = nb.pages.indexOf(other);
  const pages = [...nb.pages];
  [pages[i], pages[j]] = [pages[j], pages[i]];
  return { ...nb, pages };
}

/** Muda a página de lugar: principal (null) ou subpágina de uma página principal. Um nível só. */
export function setPageParent(nb: StudyNotebook, id: string, parentId: string | null): StudyNotebook {
  const page = nb.pages.find((p) => p.id === id);
  const parent = parentId ? nb.pages.find((p) => p.id === parentId) : null;
  if (!page || page.parentId === parentId) return nb;
  if (parentId && (!parent || parent.parentId || parentId === id || nb.pages.some((p) => p.parentId === id))) return nb;
  return { ...nb, pages: nb.pages.map((p) => (p.id === id ? { ...p, parentId } : p)) };
}

export function newMap(name: string, root: MapNode, now: string, notebookId: string | null = null, pageId: string | null = null): StudyMap {
  return { id: uid(), name: name.trim() || 'Novo mapa', root, notebookId, pageId, createdAt: now, updatedAt: now };
}

export function mapFromSuggestion(s: CatMap, now: string): StudyMap {
  return newMap(s.name, fromBranches(s.center, s.branches.map(([label, leaves]) => ({ label, leaves }))), now);
}

/** Uma fonte já guardada com o mesmo endereço (ou mesmo título, se não houver endereço). */
export function findSource(study: StudyData, s: { title: string; url: string }) {
  return study.sources.find((x) => (s.url ? x.url === s.url : slug(x.title) === slug(s.title)));
}

// ---------- Dados antigos e backups ----------

type Rec = Record<string, unknown>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const str = (x: unknown, d = '') => (typeof x === 'string' ? x : d);
const strs = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is string => typeof i === 'string') : []);
const recs = (x: unknown) => (Array.isArray(x) ? x.filter((i): i is Rec => isRec(i) && typeof i.id === 'string') : []);
const STATUSES: StudyStatus[] = ['afazer', 'andando', 'feito'];
const KINDS = SOURCE_KINDS.map((k) => k.value);

/** Conteúdo da página: o documento novo, ou os blocos antigos convertidos. */
function pageContent(s: Rec): { doc: RichNode; sourceIds: string[] } {
  if (isRec(s.doc)) return { doc: normalizeDoc(s.doc), sourceIds: strs(s.sourceIds) };
  return blocksToDoc(
    recs(s.blocks).map((b) => ({
      id: b.id as string,
      kind: b.kind === 'pares' || b.kind === 'fontes' ? b.kind : ('nota' as const),
      title: str(b.title),
      text: str(b.text),
      pairs: Array.isArray(b.pairs) ? b.pairs.filter((p): p is [string, string] => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'string').map((p) => [p[0], p[1]] as [string, string]) : [],
      sourceIds: strs(b.sourceIds),
    })),
  );
}

/** M72b: perguntas do Revisar (passo entre 0 e 4; sem data, volta hoje). */
/** M82: correção da explicação; sem nada escrito, não há correção. */
function normalizeFix(raw: unknown): StudyFix | null {
  if (!isRec(raw)) return null;
  const fix = { of: str(raw.of), ok: str(raw.ok), miss: str(raw.miss), tip: str(raw.tip) };
  return fix.ok || fix.miss ? fix : null;
}

function normalizeQuestions(raw: unknown): StudyQuestion[] {
  const today = todayISO();
  return (Array.isArray(raw) ? raw.filter(isRec) : [])
    .filter((x) => typeof x.q === 'string' && x.q.trim())
    .map((x) => ({
      id: typeof x.id === 'string' ? x.id : uid(),
      q: str(x.q),
      a: str(x.a),
      step: typeof x.step === 'number' && x.step >= 0 ? Math.min(4, Math.floor(x.step)) : 0,
      // M72c: vazio = pergunta do curso esperando o tópico ser concluído.
      due: typeof x.due === 'string' && (x.due === '' || /^\d{4}-\d{2}-\d{2}$/.test(x.due)) ? x.due : today,
      seen: typeof x.seen === 'string' ? x.seen : null,
    }));
}

/** M72c: questionário do curso. */
export function normalizeQuiz(raw: unknown): StudyQuizItem[] {
  return (Array.isArray(raw) ? raw.filter(isRec) : [])
    .filter((x) => typeof x.q === 'string' && x.q.trim())
    .map((x) => {
      const options = Array.isArray(x.options) ? x.options.filter((o): o is string => typeof o === 'string') : [];
      const right = typeof x.right === 'number' && x.right >= 0 && x.right < options.length ? Math.floor(x.right) : 0;
      return { id: typeof x.id === 'string' ? x.id : uid(), q: str(x.q), options, right, answer: str(x.answer), why: str(x.why) };
    });
}

/** M72c: projeto do curso. */
function normalizeProject(raw: unknown): StudyProject | null {
  if (!isRec(raw)) return null;
  const items = (Array.isArray(raw.items) ? raw.items.filter(isRec) : []).map((i) => ({ id: typeof i.id === 'string' ? i.id : uid(), text: str(i.text), done: i.done === true }));
  return { name: str(raw.name, 'Projeto'), text: str(raw.text), items, doneAt: typeof raw.doneAt === 'string' ? raw.doneAt : null };
}

export function normalizeStudy(raw: unknown): StudyData {
  const r = renameCourses(isRec(raw) ? raw : {});
  const now = new Date().toISOString();
  return {
    archived: strs(r.archived),
    areas: recs(r.areas).map((a) => ({ id: a.id as string, name: str(a.name, 'Área'), desc: str(a.desc) })),
    themes: recs(r.themes).map((t) => ({ id: t.id as string, areaId: str(t.areaId), name: str(t.name, 'Tema') })),
    tracks: recs(r.tracks).map((t) => ({ id: t.id as string, themeId: str(t.themeId), name: str(t.name, 'Trilha'), desc: str(t.desc), topics: recs(t.topics).map((x) => ({ id: x.id as string, name: str(x.name, 'Tópico') })) })),
    cycles: recs(r.cycles).map((c) => ({
      id: c.id as string,
      name: str(c.name, 'Ciclo'),
      trackId: str(c.trackId),
      topics: recs(c.topics).map((t) => ({ id: t.id as string, status: STATUSES.includes(t.status as StudyStatus) ? (t.status as StudyStatus) : 'afazer', doneAt: typeof t.doneAt === 'string' ? t.doneAt : null })),
      notebookId: typeof c.notebookId === 'string' ? c.notebookId : null,
      startedAt: str(c.startedAt, now.slice(0, 10)),
      finishedAt: typeof c.finishedAt === 'string' ? c.finishedAt : null,
      pausedAt: typeof c.pausedAt === 'string' ? c.pausedAt : null,
      createdAt: str(c.createdAt, now),
    })),
    notebooks: recs(r.notebooks).map((n) => {
      // Até a v0.25 as páginas se chamavam "assuntos" (subjects): viram páginas principais.
      const raw = recs(Array.isArray(n.pages) ? n.pages : n.subjects);
      const tops = new Set(raw.filter((p) => typeof p.parentId !== 'string').map((p) => p.id as string));
      return {
        id: n.id as string,
        name: str(n.name, 'Notebook'),
        desc: str(n.desc),
        trackId: typeof n.trackId === 'string' ? n.trackId : null,
        cat: str(n.cat).trim(),
        color: fixNbColor(n.color),
        icon: fixNbIcon(n.icon),
        pages: raw.map((s) => ({
          id: s.id as string,
          parentId: typeof s.parentId === 'string' && tops.has(s.parentId) && s.parentId !== s.id ? s.parentId : null,
          name: str(s.name, 'Página'),
          topicId: typeof s.topicId === 'string' ? s.topicId : null,
          ...pageContent(s),
          explain: str(s.explain),
          questions: normalizeQuestions(s.questions),
          quiz: normalizeQuiz(s.quiz),
          quizDone: typeof s.quizDone === 'string' ? s.quizDone : null,
          files: normalizeFiles(s.files),
          audios: normalizeAudios(s.audios),
          fix: normalizeFix(s.fix),
          updatedAt: str(s.updatedAt, str(n.updatedAt, now)),
        })),
        log: Array.isArray(n.log) ? n.log.filter((l): l is { at: string; text: string } => isRec(l) && typeof l.at === 'string' && typeof l.text === 'string') : [],
        createdAt: str(n.createdAt, now),
        updatedAt: str(n.updatedAt, now),
      };
    }),
    sources: recs(r.sources).map((s) => ({
      id: s.id as string,
      title: str(s.title, 'Fonte'),
      url: str(s.url),
      kind: KINDS.includes(s.kind as SourceKind) ? (s.kind as SourceKind) : 'outro',
      note: str(s.note),
      notebookIds: strs(s.notebookIds),
      createdAt: str(s.createdAt, now),
      watchedAt: typeof s.watchedAt === 'string' ? s.watchedAt : null,
    })),
    music: recs(r.music).map((m) => ({ id: m.id as string, title: str(m.title, 'Música'), url: str(m.url), cat: typeof m.cat === 'string' && m.cat.trim() ? m.cat.trim() : null, createdAt: str(m.createdAt, now) })),
    musicCats: Array.isArray(r.musicCats) ? [...new Set(strs(r.musicCats).map((c) => c.trim()).filter(Boolean))] : [...MUSIC_CATS],
    wishes: normalizeWishes(r.wishes, now),
    wishCats: normalizeWishCats(r.wishCats),
    maps: recs(r.maps).map((m) => ({
      id: m.id as string,
      name: str(m.name, 'Mapa'),
      root: normalizeMapRoot(m),
      notebookId: typeof m.notebookId === 'string' ? m.notebookId : null,
      pageId: typeof m.pageId === 'string' ? m.pageId : null,
      createdAt: str(m.createdAt, now),
      updatedAt: str(m.updatedAt, now),
    })),
    packs: recs(r.packs).map((p) => ({ id: p.id as string, name: str(p.name, 'Curso'), importedAt: str(p.importedAt), parts: typeof p.parts === 'number' && p.parts > 0 ? Math.floor(p.parts) : 1, project: normalizeProject(p.project) })),
    tutorialOff: r.tutorialOff === true,
    collections: normalizeCollections(r.collections),
    libView: r.libView === 'lista' ? 'lista' : 'grade',
    schedule: normalizeSchedule(r.schedule),
    focus: normalizeFocus(r.focus),
    focusPrefs: normalizeFocusPrefs(r.focusPrefs),
    reviewDays: [...new Set(strs(r.reviewDays))].sort(),
    askDays: strs(r.askDays).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort(),
    books: normalizeBooks(r.books),
    bookCats: [...new Set(strs(r.bookCats).map((c) => c.trim()).filter(Boolean))],
    bookShut: [...new Set(strs(r.bookShut))],
    nbCats: [...new Set(strs(r.nbCats).map((c) => c.trim()).filter(Boolean))],
    nbShut: [...new Set(strs(r.nbShut))],
  };
}

// ---------- Estudos no dia a dia (M11): Início e Revisão ----------

/** Ciclos em andamento (com tópico a fazer ou estudando), do mais recente para o mais antigo. */
export function activeCycles(study: StudyData): StudyCycle[] {
  return study.cycles.filter((c) => !c.finishedAt && !c.pausedAt && c.topics.some((t) => t.status !== 'feito')).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

/** "O que estudei nesta semana": tópicos concluídos, ciclos andando e dias com anotação (de `start` a `last`). */
export function studyWeek(study: StudyData, start: string, last: string) {
  const lib = library(study);
  const inWeek = (d: string | null | undefined) => !!d && d.slice(0, 10) >= start && d.slice(0, 10) <= last;
  const topicsDone: { id: string; name: string; cycle: string }[] = [];
  for (const c of study.cycles)
    for (const t of c.topics) if (t.status === 'feito' && inWeek(t.doneAt) && !topicsDone.some((x) => x.id === t.id)) topicsDone.push({ id: t.id, name: lib.topic(t.id)?.name ?? 'Tópico', cycle: c.name });
  const noteDays = new Set<string>();
  for (const nb of study.notebooks) {
    for (const p of nb.pages) if (inWeek(p.updatedAt)) noteDays.add(p.updatedAt.slice(0, 10));
    for (const l of nb.log) if (inWeek(l.at)) noteDays.add(l.at.slice(0, 10));
  }
  const cycles = activeCycles(study).map((c) => ({ id: c.id, name: c.name, ...cycleCounts(c) }));
  return { topicsDone, noteDays: noteDays.size, cycles, focusMinutes: focusMinutes(study.focus, start, last) };
}

/**
 * Arquivado? Vale para áreas (o id está em `archived`) e para cursos importados (M38): arquivar um curso guarda
 * `pk-<curso>` em `archived`, e tudo o que veio dele (temas `pk-<curso>-t-…`, trilhas `pk-<curso>-tr-…`) some das listas.
 */
export const isHidden = (archived: string[], areaId: string, id: string): boolean => archived.includes(areaId) || archived.some((a) => a.startsWith('pk-') && id.startsWith(`${a}-`));

/**
 * Descrição curta de trilha para listas (C17): sem marcas de texto (##, **, >, `) e numa linha só.
 * Corrige também descrições antigas de pacotes, que vinham com o texto de abertura inteiro.
 */
export function shortDesc(desc: string): string {
  const lines = desc.split('\n').filter((l) => l.trim());
  // Várias linhas: os títulos (##) saem. Uma linha só: sai o título do começo ("## Sobre esta trilha O app…").
  const text = lines.length > 1 ? lines.filter((l) => !/^#{1,6}\s/.test(l.trim())).join(' ') : (lines[0] ?? '').replace(/^\s*#{1,6}\s+\S+(?:\s+[a-zà-ú]\S*)*\s+(?=[A-ZÀ-Ú])/, '');
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(^|\s)>\s?/g, '$1')
    .replace(/(^|\s)#{1,6}\s/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
