import { useEffect, useState, type ReactNode } from 'react';
import { appName, oembedUrl, titleFromOembed, type VideoLink } from './videoLink';
import { Icon } from './ui';

/**
 * M70: card de vídeo pelo link (YouTube e YT Music). Sem player no app:
 * tocar abre o link (no celular, o app do YouTube/YT Music).
 * - `big`: capa 16:9, selo do app, título, "Assistir no YouTube" e "✓ Vista".
 * - `compact`: capa pequena à esquerda, título e origem (com botão verde de tocar, se `play`).
 */

/** Capa do card: a do vídeo, ou o ícone de música no cartão escuro (playlist ou capa que não carregou). */
export function VideoThumb({ v, className, bare }: { v: VideoLink; className?: string; bare?: boolean }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className={`vc-thumb${className ? ` ${className}` : ''}`} aria-hidden="true">
      {v.thumb && !broken ? <img src={v.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} /> : bare ? null : <Icon name="music" size={24} />}
    </span>
  );
}

export function VideoCard({
  v,
  title,
  sub,
  size = 'compact',
  watchedAt,
  onWatched,
  play,
  extra,
}: {
  v: VideoLink;
  title: string;
  /** Linha cinza; sem ela, mostra a origem ("YouTube · Vídeo"). */
  sub?: ReactNode;
  size?: 'big' | 'compact';
  watchedAt?: string | null;
  onWatched?: () => void;
  /** Compacto: botão verde de tocar à direita (Músicas de estudo). */
  play?: boolean;
  extra?: ReactNode;
}) {
  const app = appName(v);
  const origin = sub ?? `${app} · ${v.kind === 'playlist' ? 'Playlist' : 'Vídeo'}`;
  if (size === 'big')
    return (
      <div className="vc vc-big">
        <a className="vc-cover" href={v.url} target="_blank" rel="noopener noreferrer" aria-label={`${title}: abrir no ${app}`}>
          <VideoThumb v={v} bare />
          <span className="vc-badge">{app}</span>
          <span className="vc-playdot" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5l12 7-12 7z" />
            </svg>
          </span>
        </a>
        <div className="vc-body">
          <div className="vc-text">
            <b>{title}</b>
            <small>{origin}</small>
          </div>
          <div className="vc-actions">
            <a className="btn primary vc-go" href={v.url} target="_blank" rel="noopener noreferrer">
              {v.app === 'ytmusic' ? 'Ouvir no YT Music' : 'Assistir no YouTube'}
            </a>
            {onWatched && (
              <button type="button" className={`btn ${watchedAt ? 'soft' : 'ghost'} vc-seen`} aria-pressed={!!watchedAt} onClick={onWatched}>
                {watchedAt ? '✓ Vista' : 'Marcar vista'}
              </button>
            )}
            {extra}
          </div>
        </div>
      </div>
    );
  return (
    <div className="vc vc-compact">
      <a className="vc-row" href={v.url} target="_blank" rel="noopener noreferrer">
        <VideoThumb v={v} className={v.kind === 'playlist' ? 'square' : undefined} />
        <span className="vc-text">
          <b>{title}</b>
          <small>{origin}</small>
        </span>
        {play && (
          <span className="vc-play" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 4l13 8-13 8z" />
            </svg>
          </span>
        )}
      </a>
      {extra}
    </div>
  );
}

/** Título automático pelo oEmbed do YouTube (se o navegador deixar); vazio quando não dá. */
export async function fetchVideoTitle(v: VideoLink): Promise<string> {
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), 5000);
  try {
    const res = await fetch(oembedUrl(v), { signal: ctrl.signal });
    return res.ok ? titleFromOembed(await res.json()) : '';
  } catch {
    return '';
  } finally {
    window.clearTimeout(t);
  }
}

/** Busca o título quando o link muda (para formulários de colar link). */
export function useVideoTitle(v: VideoLink | null): string {
  const [title, setTitle] = useState('');
  const key = v ? `${v.kind}:${v.id}` : '';
  useEffect(() => {
    setTitle('');
    if (!v) return;
    let alive = true;
    void fetchVideoTitle(v).then((t) => alive && setTitle(t));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return title;
}
