/**
 * Jornada (N2.27, 27/12): 2048 com peças da Jornada, do biscoito à coroa. As contas ficam em `jornada/g2048.ts`.
 * Sem tempo: a partida é guardada logo depois de cada jogada e continua outro dia.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ask, Fullscreen } from '../ui';
import { art, artW, FICHA_ICON } from '../jornada/imagens';
import { canUndo, move, newBoard, POINTS_PER_FICHA, SIDE, stuck, topTile, undo, UNDOS, type Board, type Dir } from '../jornada/g2048';
import { landscape, Px, Shadow } from './JornadaCena';
import { Intro, Result, Top } from './JornadaJogoBase';

const fmt = (n: number) => n.toLocaleString('pt-BR');

/** Desenho e cor de cada peça. Depois da coroa ela se repete, com outra cor. */
const PIECES: Record<number, [string, string]> = {
  2: ['o:petisco', '#4a3a2c'],
  4: ['j:osso', '#4c4658'],
  8: ['j:coxinha', '#6a3a1c'],
  16: ['j:peixe:comum', '#1e4470'],
  32: ['s:moeda', '#6a4c12'],
  64: ['s:estrela', '#7a5a10'],
  128: ['s:coracao', '#6e1e34'],
  256: ['s:cristal', '#155a6e'],
  512: ['s:trofeu', '#4a2c86'],
  1024: ['b:dourado', '#7a4a0c'],
  2048: ['i:coroa', '#a3760e'],
  4096: ['i:coroa', '#1d6b3c'],
  8192: ['i:coroa', '#8a2468'],
};
const LAST: [string, string] = ['i:coroa', '#2b2b3a'];

/** A cara da peça: desenho em cima, número embaixo. */
export function Peca({ v, className = '' }: { v: number; className?: string }) {
  const [id, color] = PIECES[v] ?? LAST;
  return (
    <span className={`jn-peca${v >= 1024 ? ' big' : ''}${v > 9999 ? ' long' : ''}${className}`} style={{ '--pc': color } as CSSProperties}>
      <Px src={art(id)} w={artW(id)} />
      <b>{v}</b>
    </span>
  );
}

/** Peça na tela: guarda quem ela é, para deslizar de uma casa à outra. `under` = já virou outra, some na próxima jogada. */
interface Tile {
  key: number;
  v: number;
  at: number;
  kind?: 'nova' | 'junta';
  under?: boolean;
}
let seq = 0;
const tilesOf = (cells: number[], kind?: Tile['kind']): Tile[] => cells.flatMap((v, at) => (v ? [{ key: ++seq, v, at, kind }] : []));

/** Quanto o dedo anda para valer uma jogada. */
const SWIPE = 24;
/** Parado olhando o tabuleiro conta no máximo isto por jogada (segundos), para não gastar os 30 minutos do dia. */
const THINK = 15;
const SAVE_MS = 500;
const ARROWS: Record<string, Dir> = { ArrowUp: 'cima', ArrowDown: 'baixo', ArrowLeft: 'esquerda', ArrowRight: 'direita' };
type Phase = 'pronto' | 'jogando' | 'coroa' | 'travou' | 'fim';

interface Props {
  pet: string;
  width: number;
  saved: Board | null;
  record: number;
  /** Guarda a partida; devolve as fichas que ela acabou de dar. */
  onKeep: (b: Board, seconds: number) => number;
  onEnd: (b: Board, seconds: number) => { fichas: number; record: boolean };
  onClose: () => void;
}

export function Jogo2048({ pet, width, saved, record, onKeep, onEnd, onClose }: Props) {
  const [board, setBoard] = useState<Board>(() => saved ?? newBoard());
  const [tiles, setTiles] = useState(() => tilesOf(board.cells));
  const [phase, setPhase] = useState<Phase>(() => (!saved ? 'pronto' : stuck(saved.cells) ? 'travou' : 'jogando'));
  const [moved, setMoved] = useState(false);
  const [cheer, setCheer] = useState(0);
  const [won, setWon] = useState<{ n: number; key: number } | null>(null);
  const [result, setResult] = useState<{ score: number; top: number; fichas: number; record: boolean } | null>(null);

  // O jogo de agora, fora do desenho: duas jogadas rápidas seguidas não podem partir do mesmo tabuleiro.
  const live = useRef(board);
  const time = useRef({ last: Date.now(), secs: 0 });
  const dirty = useRef(false);
  const timer = useRef<number | undefined>(undefined);
  const api = useRef({ onKeep, onEnd });
  api.current = { onKeep, onEnd };

  /** Tempo jogado desde a última gravação. */
  const spent = () => {
    const s = Math.round(time.current.secs);
    time.current.secs -= s;
    return s;
  };
  const save = () => {
    window.clearTimeout(timer.current);
    if (!dirty.current) return;
    dirty.current = false;
    const n = api.current.onKeep(live.current, spent());
    if (n) setWon({ n, key: Date.now() });
  };
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const hide = () => document.visibilityState === 'hidden' && saveRef.current();
    document.addEventListener('visibilitychange', hide);
    return () => {
      document.removeEventListener('visibilitychange', hide);
      saveRef.current();
    };
  }, []);

  const show = (b: Board, next: Tile[]) => {
    const now = Date.now();
    time.current.secs += Math.min(THINK, Math.max(0, now - time.current.last) / 1000);
    time.current.last = now;
    live.current = b;
    setBoard(b);
    setTiles(next);
    dirty.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => saveRef.current(), SAVE_MS);
  };
  const finish = () => {
    window.clearTimeout(timer.current);
    dirty.current = false;
    const b = live.current;
    setResult({ score: b.score, top: topTile(b.cells), ...api.current.onEnd(b, spent()) });
    setPhase('fim');
  };
  const play = (dir: Dir) => {
    if (phase !== 'jogando') return;
    const r = move(live.current, dir);
    if (!r) return;
    setMoved(true);
    setWon(null);
    const at = new Map(tiles.filter((t) => !t.under).map((t) => [t.at, t]));
    const next: Tile[] = r.steps.map(([from, to]) => ({ ...at.get(from)!, at: to, kind: undefined, under: r.joined.includes(to) }));
    for (const to of r.joined) next.push({ key: ++seq, v: r.cells[to], at: to, kind: 'junta' });
    next.push({ key: ++seq, v: r.board.cells[r.born], at: r.born, kind: 'nova' });
    // Sempre na ordem em que nasceram: se a peça trocar de lugar na página, ela pula em vez de deslizar.
    show(r.board, next.sort((a, b) => a.key - b.key));
    if (r.joined.length) setCheer((n) => n + 1);
    if (r.crown) setPhase('coroa');
    else if (stuck(r.board.cells)) {
      if (canUndo(r.board)) setPhase('travou');
      else finish();
    }
  };
  const back = () => {
    if (!canUndo(live.current)) return;
    const b = undo(live.current);
    setWon(null);
    show(b, tilesOf(b.cells));
    setPhase('jogando');
  };
  const restart = () => {
    const b = newBoard();
    live.current = b;
    time.current = { last: Date.now(), secs: 0 };
    setBoard(b);
    setTiles(tilesOf(b.cells, 'nova'));
    setResult(null);
    setWon(null);
    setPhase('jogando');
  };
  const fresh = async () => {
    if (!(await ask('Começar outra partida?', { text: `Esta termina aqui, com ${fmt(live.current.score)} pontos. Se for o seu melhor, vira recorde.`, yes: 'Nova partida', safe: true }))) return;
    window.clearTimeout(timer.current);
    dirty.current = false;
    api.current.onEnd(live.current, spent());
    restart();
  };

  const playRef = useRef(play);
  playRef.current = play;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const dir = ARROWS[e.key];
      if (!dir || document.querySelector('.sheet-backdrop')) return;
      e.preventDefault();
      if (!e.repeat) playRef.current(dir);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  // Um gesto = uma jogada, assim que o dedo anda o bastante (sem esperar soltar).
  const from = useRef<{ id: number; x: number; y: number } | null>(null);
  const drag = (e: React.PointerEvent) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < SWIPE) return;
    from.current = null;
    play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'direita' : 'esquerda') : dy > 0 ? 'baixo' : 'cima');
  };
  const lines = Array.from({ length: SIDE }, (_, r) => `linha ${r + 1}: ${board.cells.slice(r * SIDE, r * SIDE + SIDE).map((v) => v || 'vazia').join(', ')}`);
  return (
    <Fullscreen label="2048" className="jn-game-fs" onClose={onClose}>
      <Top title="2048" info={`Recorde: ${fmt(Math.max(record, board.score))}`} music="g2048" playing={phase === 'jogando'} onClose={onClose} />
      <div
        className="jn-game-stage jn-2048"
        style={landscape('manha', { ground: 150, sky: 300 })}
        onPointerDown={(e) => (from.current = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null)}
        onPointerMove={drag}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      >
        <div className="jn-2048-hud">
          <span className="jn-2048-pill pts">
            <small>PONTOS</small>
            <b>{fmt(board.score)}</b>
          </span>
          {(moved || saved) && phase === 'jogando' && (
            <button type="button" className="jn-2048-pill" onClick={fresh} aria-label="Nova partida">
              Nova
            </button>
          )}
          <button type="button" className="jn-2048-pill" disabled={phase !== 'jogando' || !canUndo(board)} onClick={back} aria-label={`Desfazer: ${board.undos} de ${UNDOS}`}>
            ↶ Desfazer · {board.undos}
          </button>
        </div>
        <div className="jn-2048-board" role="img" aria-label={`Tabuleiro. ${lines.join('; ')}`}>
          <div className="jn-2048-grid">
            {board.cells.map((_, i) => (
              <i key={i} className="jn-2048-cell" style={{ '--c': i % SIDE, '--r': Math.floor(i / SIDE) } as CSSProperties} />
            ))}
            {tiles.map((t) => (
              <span key={t.key} className="jn-2048-cell on" style={{ '--c': t.at % SIDE, '--r': Math.floor(t.at / SIDE) } as CSSProperties}>
                <Peca v={t.v} className={t.kind ? ` ${t.kind}` : ''} />
              </span>
            ))}
          </div>
        </div>
        <span className="jn-2048-pet">
          <Shadow w={34} />
          <Px key={cheer} className={cheer ? 'hop' : ''} src={pet} w={width} />
        </span>
        <span className="jn-2048-tip" role="status">
          {won ? (
            <span key={won.key} className="jn-2048-won">
              <img alt="" src={FICHA_ICON} /> +{won.n} {won.n === 1 ? 'ficha' : 'fichas'}
            </span>
          ) : (
            phase === 'jogando' && !moved && <span>deslize para qualquer lado</span>
          )}
        </span>
        {phase === 'pronto' && (
          <Intro
            title="2048"
            text={`Deslize para mover todas as peças. Duas iguais viram a próxima: dois biscoitos viram um osso, e assim até a coroa. Sem tempo: pode sair no meio e continuar depois. Você tem ${UNDOS} desfazer por partida.`}
            onStart={() => {
              time.current.last = Date.now();
              setPhase('jogando');
            }}
          />
        )}
        {phase === 'coroa' && (
          <div className="jn-game-over">
            <strong className="jn-px">VOCÊ FEZ A COROA!</strong>
            <span>Chegou na peça 2048, com {fmt(board.score)} pontos. Dá para seguir jogando e aumentar o recorde.</span>
            <div className="btn-row">
              <button type="button" className="btn" onClick={finish}>
                Encerrar
              </button>
              <button type="button" className="btn primary" onClick={() => (stuck(live.current.cells) ? (canUndo(live.current) ? setPhase('travou') : finish()) : setPhase('jogando'))}>
                Seguir jogando
              </button>
            </div>
          </div>
        )}
        {phase === 'travou' && (
          <div className="jn-game-over">
            <strong className="jn-px">SEM JOGADAS</strong>
            <span>{canUndo(board) ? `Nenhuma peça se junta mais. Você ainda tem ${board.undos} desfazer.` : 'Nenhuma peça se junta mais.'}</span>
            <div className="btn-row">
              <button type="button" className="btn" onClick={finish}>
                Encerrar
              </button>
              {canUndo(board) && (
                <button type="button" className="btn primary" onClick={back}>
                  Desfazer
                </button>
              )}
            </div>
          </div>
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DE JOGO"
            lines={`${fmt(result.score)} pontos · maior peça: ${result.top}`}
            fichas={result.fichas}
            record={result.record}
            why={result.score < POINTS_PER_FICHA ? `Sem fichas: é 1 a cada ${fmt(POINTS_PER_FICHA)} pontos` : undefined}
            onAgain={restart}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}
