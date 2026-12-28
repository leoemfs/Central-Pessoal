/**
 * N11.4: levar e trazer só Estudos num arquivo.
 * Importar **junta** (não substitui): o que só existe no arquivo entra, o que só existe aqui fica, e nada daqui é apagado.
 * No que existe dos dois lados vale a data de alteração (a mesma junção da sincronização, `mergeData`). Texto de página ou
 * mapa diferente nos dois lados vira uma escolha da pessoa: o daqui, o do arquivo ou os dois.
 */
import type { AppData, MapNode, RichNode, StudyData, StudyMap, StudyPage } from './types.ts';
import { docText, library, normalizeStudy } from './estudos.ts';
import { mergeAsks } from './estudarClaude.ts';
import { countNodes } from './mapas.ts';
import { mergeData } from './sync.ts';
import { PACK_FORMAT, STUDY_FILE } from './studyPack.ts';
import { uid } from './utils.ts';

type Rec = Record<string, unknown>;
type Stamps = Record<string, string>;
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** É um arquivo só de Estudos? (a importação do backup inteiro e a de cursos avisam, em vez de ler errado) */
export const isStudyFile = (raw: unknown): boolean => isRec(raw) && raw.formato === STUDY_FILE;

/** Todos os itens com id, em qualquer lista de Estudos. */
function items(node: unknown, out = new Map<string, unknown>()): Map<string, unknown> {
  if (Array.isArray(node)) node.forEach((x) => items(x, out));
  else if (isRec(node)) {
    if (typeof node.id === 'string' && !out.has(node.id)) out.set(node.id, node);
    Object.values(node).forEach((x) => items(x, out));
  }
  return out;
}

/** O arquivo: Estudos inteiro, com a data de alteração de cada item. */
export function studyFile(d: Pick<AppData, 'study' | 'stamps'>, now: string): string {
  const stamps = Object.fromEntries([...items(d.study).keys()].filter((id) => d.stamps[id]).map((id) => [id, d.stamps[id]]));
  return JSON.stringify({ formato: STUDY_FILE, versao: 1, exportadoEm: now, study: d.study, stamps });
}

export interface StudyFileData {
  study: StudyData;
  stamps: Stamps;
  /** Quando foi exportado (null = o arquivo não diz). */
  at: string | null;
  /** Backup do app inteiro: só a parte de Estudos é usada. */
  backup: boolean;
}

/** Lê o arquivo de Estudos ou um backup do app. Texto = o problema, para mostrar à pessoa. */
export function readStudyFile(text: string): StudyFileData | string {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    raw = null;
  }
  if (isRec(raw) && raw.formato === PACK_FORMAT) return 'Este arquivo é um curso. Abra em Biblioteca › ⋮ › Importar curso.';
  const own = isStudyFile(raw);
  if (!isRec(raw) || !isRec(raw.study) || (!own && !isRec(raw.settings))) return 'Este arquivo não é de Estudos nem um backup do MyKhaos.';
  if (own && raw.versao !== 1) return 'Arquivo de uma versão mais nova do app. Atualize o app e tente de novo.';
  const study = normalizeStudy(raw.study);
  const stamps = Object.fromEntries(Object.entries(isRec(raw.stamps) ? raw.stamps : {}).filter((x): x is [string, string] => typeof x[1] === 'string'));
  const settings = isRec(raw.settings) ? raw.settings : {};
  const at = own ? raw.exportadoEm : settings.lastBackupAt;
  return { study, stamps, at: typeof at === 'string' && !Number.isNaN(Date.parse(at)) ? at : null, backup: !own };
}

// ---------- O que é diferente nos dois lados ----------

/** Alternante aberto ou ramo recolhido não conta como mudança. */
const plainDoc = (n: RichNode): unknown => ({ ...n, attrs: n.type === 'details' ? undefined : n.attrs, content: n.content?.map(plainDoc) });
const plainMap = (n: MapNode): unknown => [n.text, n.color, n.children.map(plainMap)];
const pageText = (p: StudyPage) => [p.name, plainDoc(p.doc), p.explain];
const mapText = (m: StudyMap) => [m.name, plainMap(m.root)];

export type Choice = 'aqui' | 'arquivo' | 'dois';
export interface Side {
  /** Última alteração do texto. */
  at: string;
  /** Palavras da página ou ideias do mapa. */
  size: number;
}
export interface Conflict {
  id: string;
  kind: 'pagina' | 'mapa';
  name: string;
  /** Notebook da página (ou do mapa). */
  where: string;
  here: Side;
  file: Side;
  /** O lado alterado por último: é a escolha que já vem marcada. */
  newer: 'aqui' | 'arquivo';
}

const words = (p: StudyPage) => `${docText(p.doc)} ${p.explain}`.split(/\s+/).filter(Boolean).length;
const pagesOf = (s: StudyData) => new Map(s.notebooks.flatMap((n) => n.pages.map((p) => [p.id, { page: p, nb: n }] as const)));

export function findConflicts(d: Pick<AppData, 'study'>, f: StudyFileData): Conflict[] {
  const out: Conflict[] = [];
  const add = (kind: Conflict['kind'], x: { id: string; name: string; updatedAt: string }, y: { updatedAt: string }, where: string, size: [number, number]) => {
    const here = { at: x.updatedAt, size: size[0] };
    const file = { at: y.updatedAt, size: size[1] };
    out.push({ id: x.id, kind, name: x.name, where, here, file, newer: file.at > here.at ? 'arquivo' : 'aqui' });
  };
  const mine = pagesOf(d.study);
  for (const nb of f.study.notebooks)
    for (const y of nb.pages) {
      const x = mine.get(y.id);
      if (x && !same(pageText(x.page), pageText(y))) add('pagina', x.page, y, x.nb.name, [words(x.page), words(y)]);
    }
  for (const y of f.study.maps) {
    const x = d.study.maps.find((m) => m.id === y.id);
    if (x && !same(mapText(x), mapText(y))) add('mapa', x, y, d.study.notebooks.find((n) => n.id === x.notebookId)?.name ?? 'Mapas mentais', [countNodes(x.root) - 1, countNodes(y.root) - 1]);
  }
  return out;
}

/** O que está no arquivo e foi excluído aqui depois: só volta se a pessoa pedir. Nomes de notebooks, páginas, mapas, ciclos… */
export function deletedHere(d: Pick<AppData, 'study' | 'deleted'>, f: StudyFileData): string[] {
  const gone = (id: string) => !!d.deleted[id] && d.deleted[id] >= (f.stamps[id] ?? '');
  const out: string[] = [];
  const mine = pagesOf(d.study);
  const has = new Set(d.study.notebooks.map((n) => n.id));
  for (const nb of f.study.notebooks) {
    if (!has.has(nb.id) && gone(nb.id)) out.push(nb.name);
    else for (const p of nb.pages) if (!mine.has(p.id) && gone(p.id)) out.push(p.name);
  }
  for (const k of ['packs', 'maps', 'cycles', 'tracks', 'collections', 'books', 'wishes'] as const) {
    const here = new Set(d.study[k].map((x) => x.id));
    for (const x of f.study[k]) if (!here.has(x.id) && gone(x.id)) out.push('name' in x ? x.name : x.title);
  }
  for (const x of f.study.sources) if (!d.study.sources.some((y) => y.id === x.id) && gone(x.id)) out.push(x.title);
  return [...new Set(out)];
}

// ---------- Juntar ----------

export const KINDS = {
  packs: ['curso', 'cursos'],
  notebooks: ['notebook', 'notebooks'],
  pages: ['página', 'páginas'],
  maps: ['mapa mental', 'mapas mentais'],
  cycles: ['ciclo', 'ciclos'],
  sources: ['material', 'materiais'],
  books: ['livro', 'livros'],
  music: ['música', 'músicas'],
  wishes: ['tema para aprender', 'temas para aprender'],
  tracks: ['trilha', 'trilhas'],
  focus: ['sessão de foco', 'sessões de foco'],
  slots: ['horário', 'horários'],
} as const;
export type Kind = keyof typeof KINDS;
export type Counts = Partial<Record<Kind, number>>;

const listOf = (s: StudyData, k: Kind): { id: string }[] => {
  if (k === 'pages') return s.notebooks.flatMap((n) => n.pages);
  if (k === 'slots') return s.schedule.slots;
  // As trilhas de um curso já contam no curso.
  if (k === 'tracks') return s.tracks.filter((t) => !t.id.startsWith('pk-'));
  return s[k];
};

/** Quantos itens há de cada tipo (para o resumo do que vai no arquivo). */
export function studyCounts(s: StudyData): Counts {
  return Object.fromEntries((Object.keys(KINDS) as Kind[]).map((k) => [k, listOf(s, k).length] as const).filter(([, n]) => n > 0));
}

/** Traz de volta o que foi excluído aqui: tudo, nada ou só estes itens (os de uma importação desfeita). */
export type Restore = boolean | string[];
export const withoutIds = (deleted: Stamps, ids: string[]): Stamps => (ids.length ? Object.fromEntries(Object.entries(deleted).filter(([id]) => !ids.includes(id))) : deleted);

export interface MergeResult {
  study: StudyData;
  /** O que entrou, por tipo. */
  added: Counts;
  /** O que já existia aqui e mudou, por tipo. */
  updated: Counts;
}

const union = (a: string[], b: string[]) => [...new Set([...a, ...b])];

/** Aplica as escolhas: deixa os dois lados iguais no que a pessoa decidiu, e a junção faz o resto. */
function settle(d: Pick<AppData, 'study'>, f: StudyFileData, choices: Record<string, Choice>): { here: StudyData; file: StudyData; copies: Map<string, StudyPage> } {
  const pick = new Map(findConflicts(d, f).map((c) => [c.id, choices[c.id] ?? c.newer]));
  const theirs = pagesOf(f.study);
  const text = (p: StudyPage) => ({ name: p.name, doc: p.doc, explain: p.explain, fix: p.fix });
  const copies = new Map<string, StudyPage>();
  const here: StudyData = {
    ...d.study,
    notebooks: d.study.notebooks.map((nb) => ({
      ...nb,
      pages: nb.pages.map((p) => {
        const y = theirs.get(p.id)?.page;
        const c = pick.get(p.id);
        if (!y || !c || c === 'aqui') return p;
        if (c === 'arquivo') return { ...p, ...text(y), updatedAt: y.updatedAt };
        // "As duas": a do arquivo entra logo depois, como página comum (sem repetir tópico, perguntas nem anexos).
        copies.set(p.id, { ...p, ...text(y), id: uid(), name: `${y.name} (do arquivo)`, topicId: null, questions: [], quiz: [], quizDone: null, files: [], audios: [], updatedAt: y.updatedAt });
        return p;
      }),
    })),
    maps: d.study.maps.flatMap((m) => {
      const y = f.study.maps.find((x) => x.id === m.id);
      const c = pick.get(m.id);
      if (!y || !c || c === 'aqui') return [m];
      if (c === 'arquivo') return [{ ...m, name: y.name, root: y.root, updatedAt: y.updatedAt }];
      return [m, { ...m, id: uid(), name: `${y.name} (do arquivo)`, root: y.root, updatedAt: y.updatedAt }];
    }),
  };
  const decided = pagesOf(here);
  // O texto já foi decidido; a data só muda onde houve escolha (o resto da página segue pela alteração mais nova).
  const file: StudyData = {
    ...f.study,
    notebooks: f.study.notebooks.map((nb) => ({
      ...nb,
      pages: nb.pages.map((p) => {
        const x = decided.get(p.id)?.page;
        return x ? { ...p, ...text(x), updatedAt: pick.has(p.id) ? x.updatedAt : p.updatedAt } : p;
      }),
    })),
    maps: f.study.maps.map((m) => {
      const x = here.maps.find((y) => y.id === m.id);
      return x ? { ...m, name: x.name, root: x.root, updatedAt: pick.has(m.id) ? x.updatedAt : m.updatedAt } : m;
    }),
  };
  return { here, file, copies };
}

/** Junta o arquivo com o que está aqui. */
export function mergeStudyFile(d: Pick<AppData, 'study' | 'stamps' | 'deleted'>, f: StudyFileData, choices: Record<string, Choice> = {}, restore: Restore = false): MergeResult {
  const { here, file, copies } = settle(d, f, choices);
  // Só as datas dos itens: no que não é item (preferências, ordem), vale o deste aparelho.
  const itemStamps = (s: Stamps) => Object.fromEntries(Object.entries(s).filter(([k]) => !k.startsWith('@')));
  const side = (study: StudyData, stamps: Stamps, deleted: Stamps) => ({ study, stamps: itemStamps(stamps), deleted, settings: { activeDays: [], visitDays: [] } }) as unknown as AppData;
  const merged = mergeData(side(here, d.stamps, Array.isArray(restore) ? withoutIds(d.deleted, restore) : restore ? {} : d.deleted), side(file, f.stamps, {})).study;
  const withCopy = (p: StudyPage) => (copies.has(p.id) ? [p, copies.get(p.id)!] : [p]);
  const m = copies.size ? { ...merged, notebooks: merged.notebooks.map((n) => ({ ...n, pages: n.pages.flatMap(withCopy) })) } : merged;

  const mine = d.study;
  const empty = !mine.schedule.routine && !mine.schedule.slots.length;
  const known = new Set(mine.schedule.slots.map((x) => x.id));
  const out: StudyData = {
    ...m,
    // Preferências de tela ficam como estão aqui; listas de categorias somam.
    libView: mine.libView,
    tutorialOff: mine.tutorialOff,
    focusPrefs: mine.focusPrefs,
    bookShut: mine.bookShut,
    nbShut: mine.nbShut,
    nbCats: union(mine.nbCats, file.nbCats),
    bookCats: union(mine.bookCats, file.bookCats),
    musicCats: union(mine.musicCats, file.musicCats),
    wishCats: union(mine.wishCats, file.wishCats),
    reviewDays: union(mine.reviewDays, file.reviewDays).sort(),
    askDays: mergeAsks(mine.askDays, file.askDays),
    // Arquivado no arquivo só vale para curso ou área que ainda não existia aqui.
    archived: union(mine.archived, file.archived.filter((a) => (a.startsWith('pk-') ? !mine.packs.some((p) => `pk-${p.id}` === a) : file.areas.some((x) => x.id === a) && !mine.areas.some((x) => x.id === a)))),
    focus: [...m.focus].sort((a, b) => b.startedAt.localeCompare(a.startedAt)),
    // Duas rotinas montariam a semana em dobro: com horários aqui, do arquivo só vêm os feitos e os marcados à mão.
    schedule: empty ? file.schedule : { ...mine.schedule, slots: m.schedule.slots.filter((x) => known.has(x.id) || x.done || !x.fromRoutine) },
  };
  const study = fixRefs(out, mine);

  const added: Counts = {};
  const updated: Counts = {};
  for (const k of Object.keys(KINDS) as Kind[]) {
    const old = new Map(listOf(mine, k).map((x) => [x.id, bare(x)]));
    for (const x of listOf(study, k)) {
      if (!old.has(x.id)) added[k] = (added[k] ?? 0) + 1;
      else if (old.get(x.id) !== bare(x)) updated[k] = (updated[k] ?? 0) + 1;
    }
  }
  return { study, added, updated };
}

/**
 * Importa: os dados do app com Estudos já juntado. O que veio do arquivo guarda a data de alteração de lá, para a
 * sincronização continuar sabendo o que é mais novo; o que a pessoa decidiu (escolhas e excluídos de volta) vale como de agora.
 */
export function importStudyFile(d: AppData, f: StudyFileData, choices: Record<string, Choice>, restore: Restore, now: string): AppData {
  const { study } = mergeStudyFile(d, f, choices, restore);
  const before = items(d.study);
  const theirs = items(f.study);
  const stamps = { ...d.stamps };
  const deleted = { ...d.deleted };
  for (const [id, x] of items(study)) {
    if (id in choices) stamps[id] = now;
    else if (!same(before.get(id), x)) {
      const at = f.stamps[id];
      stamps[id] = at && at > (stamps[id] ?? '') && at > (deleted[id] ?? '') && same(theirs.get(id), x) ? at : now;
    }
    delete deleted[id];
  }
  for (const k of Object.keys(study) as (keyof StudyData)[]) if (!same(d.study[k], study[k])) stamps['@study'] = stamps[`@study.${k}`] = now;
  return { ...d, study, stamps, deleted };
}

/** Os itens que `after` tem e `before` não tinha (para desfazer uma importação e poder repetir). */
export const newIds = (before: StudyData, after: StudyData): string[] => {
  const old = items(before);
  return [...items(after).keys()].filter((id) => !old.has(id));
};

/** O item sem a data e, no notebook, sem as páginas e o histórico (as páginas contam à parte). */
const bare = (x: object) => JSON.stringify({ ...x, updatedAt: undefined, pages: undefined, log: undefined });

/** Ligações com o que não veio (ou foi excluído aqui): o item fica, solto. O que já estava aqui e não mudou fica como estava. */
function fixRefs(s: StudyData, before: StudyData): StudyData {
  const pages = new Map(s.notebooks.map((n) => [n.id, new Set(n.pages.map((p) => p.id))]));
  const lib = library(s);
  const old = new Map([...before.maps, ...before.sources, ...before.cycles, ...before.wishes].map((x) => [x.id, bare(x)]));
  const nb = (id: string | null) => (id && pages.has(id) ? id : null);
  const fix = <T extends { id: string }>(list: T[], fn: (x: T) => T) => list.map((x) => (old.get(x.id) === bare(x) ? x : fn(x)));
  return {
    ...s,
    notebooks: s.notebooks.map((n) => ({ ...n, pages: n.pages.map((p) => (p.parentId && !pages.get(n.id)!.has(p.parentId) ? { ...p, parentId: null } : p)) })),
    maps: fix(s.maps, (m) => ({ ...m, notebookId: nb(m.notebookId), pageId: m.pageId && m.notebookId && pages.get(m.notebookId)?.has(m.pageId) ? m.pageId : null })),
    sources: fix(s.sources, (x) => ({ ...x, notebookIds: x.notebookIds.filter((id) => pages.has(id)) })),
    wishes: fix(s.wishes, (w) => ({ ...w, notebookId: nb(w.notebookId) })),
    // Ciclo do arquivo cuja trilha não existe aqui não teria o que mostrar.
    cycles: fix(s.cycles.filter((c) => old.has(c.id) || lib.track(c.trackId)), (c) => ({ ...c, notebookId: nb(c.notebookId) })),
  };
}

/** "2 notebooks, 14 páginas e 1 mapa mental". */
export function countText(c: Counts): string {
  const parts = (Object.keys(KINDS) as Kind[]).filter((k) => c[k]).map((k) => `${c[k]!.toLocaleString('pt-BR')} ${KINDS[k][c[k] === 1 ? 0 : 1]}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} e ${parts[parts.length - 1]}` : (parts[0] ?? '');
}
