/**
 * M70 (Cards de vídeo pelo link): reconhece links do YouTube e do YT Music.
 * - Vídeo: capa pública em i.ytimg.com (sem chave, sem login).
 * - Playlist sem vídeo no link: sem capa (o cartão mostra o ícone de música).
 * - Qualquer outro link: null (fica como link comum).
 * Sem player no app: tocar no card abre o próprio link (no celular, o app do YouTube/YT Music).
 */

export interface VideoLink {
  kind: 'video' | 'playlist';
  /** Id do vídeo (kind 'video') ou da playlist (kind 'playlist'). */
  id: string;
  app: 'youtube' | 'ytmusic';
  /** Capa do vídeo; null em playlist sem vídeo. */
  thumb: string | null;
  /** Endereço limpo para abrir. */
  url: string;
}

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const LIST_ID = /^[A-Za-z0-9_-]{10,64}$/;

export const thumbOf = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/** Lê um link (com ou sem https://) e diz se é vídeo ou playlist do YouTube / YT Music. */
export function parseVideoLink(raw: string | null | undefined): VideoLink | null {
  const text = (raw ?? '').trim();
  if (!text || /\s/.test(text)) return null;
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  const host = u.hostname.toLowerCase().replace(/^www\./, '');
  const music = host === 'music.youtube.com';
  const yt = music || host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com';
  const short = host === 'youtu.be';
  if (!yt && !short) return null;
  const app = music ? 'ytmusic' : 'youtube';
  const base = music ? 'https://music.youtube.com' : 'https://www.youtube.com';
  const list = u.searchParams.get('list');
  const okList = list && LIST_ID.test(list) ? list : null;
  let vid: string | null = null;
  if (short) vid = u.pathname.split('/')[1] ?? null;
  else if (u.pathname === '/watch') vid = u.searchParams.get('v');
  else {
    const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
    if (m) vid = m[2];
  }
  if (vid && VIDEO_ID.test(vid)) {
    return { kind: 'video', id: vid, app, thumb: thumbOf(vid), url: `${base}/watch?v=${vid}${okList ? `&list=${okList}` : ''}` };
  }
  if (okList && (u.pathname === '/playlist' || u.pathname === '/watch' || short)) {
    return { kind: 'playlist', id: okList, app, thumb: null, url: `${base}/playlist?list=${okList}` };
  }
  return null;
}

/** Nome do app, para o selo e o botão ("Assistir no YouTube", "Abrir no YT Music"). */
export const appName = (v: Pick<VideoLink, 'app'>) => (v.app === 'ytmusic' ? 'YT Music' : 'YouTube');

/** Endereço do oEmbed do YouTube (título automático, se o navegador deixar). */
export const oembedUrl = (v: VideoLink) => `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(v.kind === 'video' ? `https://www.youtube.com/watch?v=${v.id}` : `https://www.youtube.com/playlist?list=${v.id}`)}`;

/** Título de um oEmbed (resposta JSON); vazio se não veio. */
export function titleFromOembed(json: unknown): string {
  return typeof json === 'object' && json !== null && typeof (json as { title?: unknown }).title === 'string' ? (json as { title: string }).title.trim() : '';
}
