/** Peças comuns dos mini games da Jornada: o resultado da partida e as imagens dos jogos em canvas. */
import { useRef } from 'react';
import { FICHA_ICON } from '../jornada/imagens';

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

/** Barra de cima do jogo: sair, nome e placar. */
export function Top({ title, info, onClose }: { title: string; info: string; onClose: () => void }) {
  return (
    <div className="jn-game-top">
      <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
        ✕
      </button>
      <strong className="jn-px">{title}</strong>
      <span className="jn-px small">{info}</span>
    </div>
  );
}

/** Painel com as regras, antes de começar. */
export function Intro({ title, text, onStart }: { title: string; text: string; onStart: () => void }) {
  return (
    <div className="jn-game-over">
      <strong className="jn-px">{title}</strong>
      <span>{text}</span>
      <div className="btn-row">
        <button type="button" className="btn primary" onClick={onStart}>
          Começar
        </button>
      </div>
    </div>
  );
}

/** `zero`: a partida acabou sem nenhum ponto (o motivo de não ter fichas é esse, e não os 30 minutos); `why`: outro motivo. */
export function Result({ title, lines, fichas: won, record, zero, why, onAgain, onClose }: { title: string; lines: string; fichas: number; record: boolean; zero?: boolean; why?: string; onAgain: () => void; onClose: () => void }) {
  return (
    <div className="jn-game-over">
      <strong className="jn-px">{title}</strong>
      <span>{lines}</span>
      {record && <span className="jn-px" style={{ color: 'var(--jn-gold)' }}>NOVO RECORDE!</span>}
      <span className="jn-game-prize">
        <img alt="" src={FICHA_ICON} /> {won ? `+${won} ${won === 1 ? 'ficha' : 'fichas'}` : why ? why : zero ? 'Sem pontos, sem fichas desta vez' : 'Sem fichas nesta partida (os 30 min de hoje acabaram)'}
      </span>
      <div className="btn-row">
        <button type="button" className="btn" onClick={onClose}>
          Sair
        </button>
        <button type="button" className="btn primary" onClick={onAgain}>
          Jogar de novo
        </button>
      </div>
    </div>
  );
}
