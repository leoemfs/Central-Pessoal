/** Peças comuns dos mini games da Jornada: barra de cima, som, regras, resultado da partida e as imagens dos jogos em canvas. */
import { useEffect, useRef, type ReactNode } from 'react';
import { SOUND_W, soundSrc } from '../jornada/arteJogos';
import { FICHA_ICON } from '../jornada/imagens';
import { TUNES, type TuneId } from '../jornada/trilhas';
import { restSound, setMusicRate, setMuted, startMusic, stopMusic, wakeSound } from '../jornada/som';
import { useStore } from '../store';
import { Px } from './JornadaCena';

export const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Imagem para os jogos em canvas (o desenho só entra depois de carregada). */
export const load = (src: string) => Object.assign(new Image(), { src });
export const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;

/** Parado pensando conta no máximo isto por jogada (segundos), para não gastar os 30 minutos do dia. */
const THINK = 15;
/** Tempo jogado nos jogos sem relógio: soma entre um toque e outro. */
export function usePlayTime() {
  const t = useRef({ last: 0, secs: 0 });
  return {
    start: () => {
      t.current = { last: Date.now(), secs: 0 };
    },
    tick: () => {
      const now = Date.now();
      t.current.secs += Math.min(THINK, Math.max(0, now - t.current.last) / 1000);
      t.current.last = now;
      return t.current.secs;
    },
  };
}

/** Botão de silenciar (N2.29): um só para todos os jogos, lembrado. */
function SoundButton() {
  const { data, update } = useStore();
  const { mute } = data.journey.games;
  useEffect(() => setMuted(mute), [mute]);
  useEffect(() => {
    // Com o app fora da tela, o som descansa e volta no ponto em que estava.
    const away = () => (document.hidden ? restSound() : wakeSound());
    document.addEventListener('visibilitychange', away);
    return () => {
      document.removeEventListener('visibilitychange', away);
      restSound();
    };
  }, []);
  const toggle = () => {
    setMuted(!mute);
    if (mute) wakeSound();
    update((d) => ({ ...d, journey: { ...d.journey, games: { ...d.journey.games, mute: !mute } } }));
  };
  return (
    <button type="button" className="jn-fs-close jn-som" aria-label="Som dos jogos" aria-pressed={!mute} title={mute ? 'Ligar o som' : 'Silenciar'} onClick={toggle}>
      <Px src={soundSrc(!mute)} w={SOUND_W} />
    </button>
  );
}

/** Barra de cima do jogo: sair, nome, placar e silenciar. `music` toca enquanto `playing`; `rate` é a velocidade dela. */
export function Top({ title, info, music, playing = false, rate = 1, onClose }: { title: string; info: string; music?: TuneId; playing?: boolean; rate?: number; onClose: () => void }) {
  useEffect(() => {
    if (!music || !playing) return;
    startMusic(TUNES[music]);
    return stopMusic;
  }, [music, playing]);
  useEffect(() => setMusicRate(rate), [rate]);
  return (
    <div className="jn-game-top">
      <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
        ✕
      </button>
      <strong className="jn-px">{title}</strong>
      <span className="jn-px small">{info}</span>
      <SoundButton />
    </div>
  );
}

/** Painel com as regras (e as escolhas do jogo, em `children`), antes de começar. */
export function Intro({ title, text, children, onStart }: { title: string; text: string; children?: ReactNode; onStart: () => void }) {
  return (
    <div className="jn-game-over">
      <strong className="jn-px">{title}</strong>
      <span>{text}</span>
      {children}
      <div className="btn-row">
        <button type="button" className="btn primary" onClick={onStart}>
          Começar
        </button>
      </div>
    </div>
  );
}

/** `zero`: a partida acabou sem nenhum ponto (o motivo de não ter fichas é esse, e não os 30 minutos); `why`: outro motivo; `other`: troca o Sair (que já está no ✕) por outra ação. */
export function Result({ title, lines, fichas: won, record, zero, why, other, onAgain, onClose }: { title: string; lines: string; fichas: number; record: boolean; zero?: boolean; why?: string; other?: { label: string; go: () => void }; onAgain: () => void; onClose: () => void }) {
  return (
    <div className="jn-game-over">
      <strong className="jn-px">{title}</strong>
      <span>{lines}</span>
      {record && <span className="jn-px" style={{ color: 'var(--jn-gold)' }}>NOVO RECORDE!</span>}
      <span className="jn-game-prize">
        <img alt="" src={FICHA_ICON} /> {won ? `+${won} ${won === 1 ? 'ficha' : 'fichas'}` : why ? why : zero ? 'Sem pontos, sem fichas desta vez' : 'Sem fichas nesta partida (os 30 min de hoje acabaram)'}
      </span>
      <div className="btn-row">
        <button type="button" className="btn" onClick={other?.go ?? onClose}>
          {other?.label ?? 'Sair'}
        </button>
        <button type="button" className="btn primary" onClick={onAgain}>
          Jogar de novo
        </button>
      </div>
    </div>
  );
}
