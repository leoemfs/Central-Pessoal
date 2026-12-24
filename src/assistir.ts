/**
 * M34 (24/12): Filmes e séries, uma categoria de Listas (tipo `assistir`).
 * Cada item guarda se é filme ou série, a situação, onde assistir, onde parou, a nota, quem indicou e o link.
 * `done` do item acompanha a situação (visto = marcado), para os widgets e a Busca seguirem iguais.
 */
import type { AppData, ListItem, UserList, WatchInfo, WatchStatus } from './types.ts';
import { kindOf, newItem, newList } from './lists.ts';
import { todayISO, uid } from './utils.ts';

export const WATCH_CAT = 'lc-assistir';
export const WATCH_LIST = 'l-assistir';
export const WATCH_NAME = 'Filmes e séries';
export const WATCH_STATUS: Record<WatchStatus, string> = { quero: 'Quero ver', vendo: 'Vendo', visto: 'Visto' };
/** Ordem das partes da tela: o que está em andamento primeiro. */
export const WATCH_ORDER: WatchStatus[] = ['vendo', 'quero', 'visto'];
export const WHERE = ['Netflix', 'Prime Video', 'HBO Max', 'Disney+', 'Globoplay', 'Apple TV', 'YouTube', 'Cinema'];

export const newWatch = (p: Partial<WatchInfo> = {}): WatchInfo => ({ type: 'filme', status: 'quero', where: '', season: null, episode: null, rating: null, by: '', link: '', note: '', seenAt: null, ...p });

const str = (x: unknown) => (typeof x === 'string' ? x : '');
const count = (x: unknown) => (typeof x === 'number' && Number.isInteger(x) && x > 0 ? x : null);

/** Dados antigos e backups: item sem isto fica `null`; campo faltando ganha o padrão. */
export function normWatch(x: unknown): WatchInfo | null {
  if (typeof x !== 'object' || x === null || Array.isArray(x)) return null;
  const r = x as Record<string, unknown>;
  const rating = count(r.rating);
  return {
    type: r.type === 'serie' ? 'serie' : 'filme',
    status: r.status === 'vendo' || r.status === 'visto' ? r.status : 'quero',
    where: str(r.where),
    season: count(r.season),
    episode: count(r.episode),
    rating: rating && rating <= 5 ? rating : null,
    by: str(r.by),
    link: findLink(str(r.link)),
    note: str(r.note),
    seenAt: /^\d{4}-\d{2}-\d{2}$/.test(str(r.seenAt)) ? str(r.seenAt) : null,
  };
}

/** Item criado por fora (voz, widget, nota) não tem os detalhes: vale o padrão. */
export const watchOf = (it: Pick<ListItem, 'watch' | 'done'>): WatchInfo => it.watch ?? newWatch({ status: it.done ? 'visto' : 'quero' });

/** Junta a mudança ao item: a data de visto entra e sai com a situação, e `done` acompanha. */
export function applyWatch(it: ListItem, patch: Partial<WatchInfo>, today: string = todayISO()): ListItem {
  const w = { ...watchOf(it), ...patch };
  w.seenAt = w.status === 'visto' ? (w.seenAt ?? today) : null;
  return { ...it, watch: w, done: w.status === 'visto' };
}

const patchItem = (d: AppData, listId: string, itemId: string, fn: (i: ListItem) => ListItem): AppData => ({
  ...d,
  lists: d.lists.map((l) => (l.id === listId ? { ...l, items: l.items.map((i) => (i.id === itemId ? fn(i) : i)) } : l)),
});

export function saveWatch(listId: string, itemId: string, text: string, info: WatchInfo, today?: string) {
  return (d: AppData): AppData => patchItem(d, listId, itemId, (i) => applyWatch({ ...i, text: text.trim() || i.text }, info, today));
}

/** "+1 ep": o próximo episódio da temporada (sem nada anotado, T1 · E1); a série passa para Vendo. */
export function nextEpisode(w: WatchInfo): WatchInfo {
  return { ...w, status: 'vendo', season: w.season ?? 1, episode: (w.episode ?? 0) + 1 };
}
export function addEpisode(listId: string, itemId: string) {
  return (d: AppData): AppData => patchItem(d, listId, itemId, (i) => applyWatch(i, nextEpisode(watchOf(i))));
}

/** Onde parou: "T3 · E4". */
export const stopText = (w: Pick<WatchInfo, 'season' | 'episode'>) => [w.season ? `T${w.season}` : '', w.episode ? `E${w.episode}` : ''].filter(Boolean).join(' · ');

/** A primeira lista de filmes e séries (é nela que o + e o Compartilhar guardam). */
export const watchList = (d: Pick<AppData, 'lists' | 'listCategories'>): UserList | undefined => d.lists.find((l) => kindOf(d, l) === 'assistir');

/** Guarda um filme ou série; sem lista dada, usa a primeira (e cria a categoria e a lista se ainda não existem). */
export function addWatch(listId: string | null, text: string, info: WatchInfo, itemId: string = uid(), today?: string) {
  return (d: AppData): AppData => {
    let next = d;
    let target = d.lists.find((l) => l.id === listId && kindOf(d, l) === 'assistir') ?? watchList(d);
    if (!target) {
      let cat = d.listCategories.find((c) => c.kind === 'assistir');
      if (!cat) {
        const taken = d.listCategories.some((c) => c.id === WATCH_CAT);
        cat = { id: taken ? uid() : WATCH_CAT, name: WATCH_NAME, icon: 'play', color: '#ef4444', kind: 'assistir' };
        next = { ...next, listCategories: [...next.listCategories, cat] };
      }
      target = { ...newList(WATCH_NAME, cat.id), id: d.lists.some((l) => l.id === WATCH_LIST) ? uid() : WATCH_LIST };
      next = { ...next, lists: [...next.lists, target] };
    }
    const id = target.id;
    const item = applyWatch(newItem({ id: itemId, text: text.trim() }), info, today);
    return { ...next, lists: next.lists.map((l) => (l.id === id ? { ...l, items: [...l.items, item] } : l)) };
  };
}

export interface WatchFilter {
  status: WatchStatus | 'todas';
  /** '' = qualquer lugar. */
  where: string;
}

/** Itens do filtro, por parte: os mais novos primeiro; os vistos, pela data em que foram vistos. */
export function watchSections(l: UserList, f: WatchFilter): { status: WatchStatus; items: ListItem[] }[] {
  const items = [...l.items].reverse().filter((i) => !f.where || watchOf(i).where === f.where);
  return WATCH_ORDER.filter((s) => f.status === 'todas' || f.status === s)
    .map((status) => {
      const xs = items.filter((i) => watchOf(i).status === status);
      if (status === 'visto') xs.sort((a, b) => (watchOf(b).seenAt ?? '').localeCompare(watchOf(a).seenAt ?? ''));
      return { status, items: xs };
    })
    .filter((s) => s.items.length > 0);
}

/** Contagem das fichas (respeita o filtro de onde assistir). */
export function watchCounts(l: UserList, where = ''): Record<WatchStatus | 'todas', number> {
  const n = { todas: 0, quero: 0, vendo: 0, visto: 0 };
  for (const i of l.items) {
    const w = watchOf(i);
    if (where && w.where !== where) continue;
    n.todas++;
    n[w.status]++;
  }
  return n;
}

/** Lugares usados na lista, com quantos há em cada um (os mais usados primeiro). */
export function wheresOf(l: UserList): { where: string; count: number }[] {
  const m = new Map<string, number>();
  for (const i of l.items) {
    const w = watchOf(i).where;
    if (w) m.set(w, (m.get(w) ?? 0) + 1);
  }
  return [...m].map(([where, n]) => ({ where, count: n })).sort((a, b) => b.count - a.count || a.where.localeCompare(b.where, 'pt-BR'));
}

/** Iniciais da capa colorida: "The Bear" → TB; "Duna" → DU. */
export function initials(name: string): string {
  const words = name.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  if (words.length < 2) return (words[0] ?? '?').slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}
/** Matiz da capa: sempre a mesma para o mesmo nome. */
export const hueOf = (name: string) => [...name.trim().toLowerCase()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);

/** Primeiro link http(s) de um texto ("Olha isso https://…"), ou um endereço sem https:// (instagram.com/reel/…). Sem link: ''. */
export function findLink(text: string): string {
  const t = text.trim();
  const raw = /https?:\/\/[^\s<>"]+/i.exec(t)?.[0].replace(/[).,;!?]+$/, '') ?? (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(t) ? `https://${t}` : '');
  if (!raw) return '';
  try {
    return new URL(raw).href;
  } catch {
    return '';
  }
}

/** De onde é o link, para mostrar ("Instagram", "YouTube" ou o endereço do site). */
export function linkName(link: string): string {
  let host = '';
  try {
    host = new URL(link).hostname.toLowerCase().replace(/^(www|m|vm|vt)\./, '');
  } catch {
    return 'Link';
  }
  if (host === 'instagram.com') return 'Instagram';
  if (host === 'tiktok.com') return 'TikTok';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  return host;
}

/** Nome do filme tirado do título do vídeo: "Duna: Parte Dois | Trailer Oficial" → "Duna: Parte Dois". */
export function nameFromTitle(title: string): string {
  const t = title.trim().replace(/\s+/g, ' ');
  const cut = t
    .split(/\s*[|•]\s*/)[0]
    .replace(/\s*[([][^)\]]*(trailer|teaser|legendado|dublado|oficial|official)[^)\]]*[)\]].*$/i, '')
    .replace(/\s*[-–—:]?\s*\b((official|final|novo|new)\s+)*(trailer|teaser)\b.*$/i, '')
    .trim();
  return cut || t;
}

export interface Shared {
  name: string;
  link: string;
}
/** O que o Compartilhar do celular manda (título, texto e link; cada app põe o link num lugar). `null`: nada útil. */
export function readShared(search: string): Shared | null {
  const q = new URLSearchParams(search);
  const [title, text, url] = ['titulo', 'texto', 'link'].map((k) => (q.get(k) ?? '').trim());
  if (!title && !text && !url) return null;
  const hasUrl = (s: string) => /https?:\/\//i.test(s);
  const link = findLink(url) || (hasUrl(text) && findLink(text)) || (hasUrl(title) && findLink(title)) || '';
  // Título do Instagram e do TikTok é a legenda ou o nome de quem postou: não serve de nome do filme.
  const social = ['Instagram', 'TikTok'].includes(linkName(link));
  const raw = link ? (social || hasUrl(title) ? '' : title) : title || text;
  return { name: raw ? nameFromTitle(raw).slice(0, 120) : '', link };
}
