/** Peças comuns dos mini games da Jornada: o resultado da partida e as imagens dos jogos em canvas. */
import { FICHA_ICON } from '../jornada/imagens';

export const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Imagem para os jogos em canvas (o desenho só entra depois de carregada). */
export const load = (src: string) => Object.assign(new Image(), { src });
export const ready = (i: HTMLImageElement) => i.complete && i.naturalWidth > 0;

/** `zero`: a partida acabou sem nenhum ponto (o motivo de não ter fichas é esse, e não os 30 minutos). */
export function Result({ title, lines, fichas: won, record, zero, onAgain, onClose }: { title: string; lines: string; fichas: number; record: boolean; zero?: boolean; onAgain: () => void; onClose: () => void }) {
  return (
    <div className="jn-game-over">
      <strong className="jn-px">{title}</strong>
      <span>{lines}</span>
      {record && <span className="jn-px" style={{ color: 'var(--jn-gold)' }}>NOVO RECORDE!</span>}
      <span className="jn-game-prize">
        <img alt="" src={FICHA_ICON} /> {won ? `+${won} ${won === 1 ? 'ficha' : 'fichas'}` : zero ? 'Sem pontos, sem fichas desta vez' : 'Sem fichas nesta partida (os 30 min de hoje acabaram)'}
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
