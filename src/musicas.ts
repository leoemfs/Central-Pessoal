/**
 * M70: Músicas de estudo (playlists e músicas soltas do YouTube / YT Music).
 * Regras puras: guardar sem repetir, separar playlists de músicas e contar por categoria.
 */
import type { StudyData, StudyMusic } from './types.ts';
import { parseVideoLink } from './videoLink.ts';

/** Guarda um link (no topo). Link que não é do YouTube não entra; o mesmo link não se repete. */
export function addMusic(study: StudyData, item: { id: string; title: string; url: string; cat: string | null; createdAt: string }): StudyData {
  const v = parseVideoLink(item.url);
  if (!v) return study;
  if (study.music.some((m) => parseVideoLink(m.url)?.url === v.url)) return study;
  const cat = item.cat?.trim() || null;
  const m: StudyMusic = { ...item, url: v.url, title: item.title.trim() || (v.kind === 'playlist' ? 'Playlist' : 'Música'), cat };
  const musicCats = cat && !study.musicCats.includes(cat) ? [...study.musicCats, cat] : study.musicCats;
  return { ...study, music: [m, ...study.music], musicCats };
}

type Part = Pick<StudyData, 'music' | 'musicCats'>;

/** Renomeia a categoria; as músicas vão junto. Nome vazio ou de outra categoria: nada muda. */
export function renameMusicCat(s: Part, from: string, to: string): Part {
  const n = to.trim();
  if (!n || n === from || s.musicCats.some((c) => c !== from && c.toLowerCase() === n.toLowerCase())) return { music: s.music, musicCats: s.musicCats };
  return { music: s.music.map((m) => (m.cat === from ? { ...m, cat: n } : m)), musicCats: s.musicCats.map((c) => (c === from ? n : c)) };
}

/** Exclui só a categoria: as músicas dela ficam sem categoria. */
export const removeMusicCat = (s: Part, name: string): Part => ({ music: s.music.map((m) => (m.cat === name ? { ...m, cat: null } : m)), musicCats: s.musicCats.filter((c) => c !== name) });

/** Playlists e músicas soltas de uma categoria ('todas' = tudo). */
export function musicGroups(music: StudyMusic[], cat: string) {
  const list = music.filter((m) => cat === 'todas' || m.cat === cat);
  return {
    playlists: list.filter((m) => parseVideoLink(m.url)?.kind === 'playlist'),
    tracks: list.filter((m) => parseVideoLink(m.url)?.kind !== 'playlist'),
  };
}

/** Fichas de filtro com contagem: Todas + cada categoria. */
export function musicChips(study: Pick<StudyData, 'music' | 'musicCats'>) {
  return [{ value: 'todas', label: 'Todas', count: study.music.length }, ...study.musicCats.map((c) => ({ value: c, label: c, count: study.music.filter((m) => m.cat === c).length }))];
}
