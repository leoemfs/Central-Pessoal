/** M56.1: o player dos áudios, o mesmo em Notas, no Diário e no notebook. */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { BARS, nextRate, rateLabel, relogio } from './audios';
import { useFileUrl } from './files';
import type { AudioRef } from './types';
import { Icon } from './ui';

/** A onda: `bars` de 0 a 9; `done` (0 a 1) = quanto já tocou. */
export function Onda({ bars, done, className = '' }: { bars: number[]; done: number; className?: string }) {
  return (
    <span className={`onda ${className}`} aria-hidden="true">
      {bars.map((b, i) => (
        <i key={i} className={(i + 0.5) / bars.length <= done ? 'on' : undefined} style={{ height: `${14 + b * 9.5}%` }} />
      ))}
    </span>
  );
}

/** Só um áudio toca por vez. */
let tocando: HTMLAudioElement | null = null;

/** `src`: áudio que ainda não foi guardado (na janela de gravar ou no registro que está sendo escrito). */
export function Player({ audio, src, label = audio.name }: { audio: AudioRef; src?: string; label?: string }) {
  const stored = useFileUrl(audio.id);
  const url = src ?? stored;
  const el = useRef<HTMLAudioElement>(null);
  /** O arquivo gravado não traz a duração: é preciso ir até o fim uma vez para poder avançar e voltar. */
  const pronto = useRef(false);
  const quer = useRef(false);
  const arrasta = useRef(false);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(0);
  const [rate, setRate] = useState(1);
  const [ruim, setRuim] = useState(false);
  const total = audio.secs;
  const bars = audio.peaks ? [...audio.peaks].map(Number) : Array<number>(BARS).fill(2);

  useEffect(() => {
    const a = el.current;
    if (!a || !url) return;
    pronto.current = false;
    const libera = () => {
      if (pronto.current) return;
      pronto.current = true;
      if (quer.current) toca();
    };
    const meta = () => {
      if (Number.isFinite(a.duration)) return libera();
      const volta = () => {
        if (!Number.isFinite(a.duration)) return;
        a.removeEventListener('durationchange', volta);
        a.addEventListener('seeked', libera, { once: true });
        a.currentTime = 0;
      };
      a.addEventListener('durationchange', volta);
      a.currentTime = 1e7;
    };
    const erro = () => setRuim(true);
    a.addEventListener('loadedmetadata', meta, { once: true });
    a.addEventListener('error', erro);
    a.src = url;
    a.load();
    return () => {
      a.removeEventListener('loadedmetadata', meta);
      a.removeEventListener('error', erro);
      a.pause();
      if (tocando === a) tocando = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  // Posição lisa enquanto toca (o aviso do navegador só vem 4 vezes por segundo).
  useEffect(() => {
    if (!on) return;
    let raf = 0;
    const passo = () => {
      if (el.current && !arrasta.current) setAt(el.current.currentTime);
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [on]);

  function toca() {
    const a = el.current;
    if (!a) return;
    if (tocando && tocando !== a) tocando.pause();
    tocando = a;
    a.playbackRate = rate;
    a.play().catch(() => {
      quer.current = false;
      setOn(false);
    });
  }
  function botao() {
    const a = el.current;
    if (!a || !url) return;
    if (on || quer.current) {
      quer.current = false;
      a.pause();
      return setOn(false);
    }
    quer.current = true;
    if (pronto.current) toca();
  }
  function vai(secs: number) {
    const t = Math.min(total, Math.max(0, secs));
    setAt(t);
    if (el.current && pronto.current) el.current.currentTime = t;
  }
  const doDedo = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    vai(((e.clientX - r.left) / r.width) * total);
  };
  const tecla = (e: KeyboardEvent) => {
    const passo = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!passo) return;
    e.preventDefault();
    e.stopPropagation();
    vai(at + passo);
  };

  if (!url || ruim)
    return (
      <div className="player vazio" role="group" aria-label={label}>
        <Icon name="mic" size={18} />
        <span className="muted small">{ruim ? 'Este aparelho não consegue tocar este áudio.' : url === null ? `Áudio de ${relogio(total)}. Chega aqui na próxima sincronização.` : ''}</span>
      </div>
    );
  return (
    <div className="player" role="group" aria-label={label}>
      <audio
        ref={el}
        preload="metadata"
        onPlay={() => setOn(true)}
        onPause={() => (setOn(false), (quer.current = false))}
        onEnded={() => pronto.current && (setOn(false), (quer.current = false), vai(0))}
      />
      <button type="button" className="player-play" onClick={botao} aria-label={on ? 'Pausar' : 'Tocar'}>
        <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          {on ? (
            <>
              <rect x="6" y="5" width="4.4" height="14" rx="1.4" />
              <rect x="13.6" y="5" width="4.4" height="14" rx="1.4" />
            </>
          ) : (
            <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" />
          )}
        </svg>
      </button>
      <div className="player-mid">
        <div
          className="player-barra"
          role="slider"
          tabIndex={0}
          aria-label="Posição no áudio"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={Math.round(at)}
          aria-valuetext={`${relogio(at)} de ${relogio(total)}`}
          data-no-drag=""
          data-noswipe=""
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            arrasta.current = true;
            doDedo(e);
          }}
          onPointerMove={(e) => arrasta.current && doDedo(e)}
          onPointerUp={() => (arrasta.current = false)}
          onPointerCancel={() => (arrasta.current = false)}
          onKeyDown={tecla}
        >
          <Onda bars={bars} done={total ? at / total : 0} />
        </div>
        <span className="player-tempo">
          <span>{relogio(at)}</span>
          <span>{relogio(total)}</span>
        </span>
      </div>
      <button
        type="button"
        className={`player-vel${rate === 1 ? '' : ' on'}`}
        aria-label={`Velocidade ${rateLabel(rate)}`}
        onClick={() => {
          const r = nextRate(rate);
          setRate(r);
          if (el.current) el.current.playbackRate = r;
        }}
      >
        {rateLabel(rate)}
      </button>
    </div>
  );
}
