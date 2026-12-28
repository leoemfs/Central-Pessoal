/**
 * Jornada (N2.25 parte 2, 27/12): Siga o brilho e Trio de cristais. As contas ficam em `jornada/brilho.ts` e
 * `jornada/trio.ts`; aqui é só a tela. Os dois são sem relógio: parado pensando conta pouco nos 30 minutos do dia.
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Fullscreen } from '../ui';
import { art, artW, MOON_ICON } from '../jornada/imagens';
import { GLOW_W, glowSrc } from '../jornada/arteJogos';
import { CRYSTALS, GLOW_CHANCES, glowNext, glowShow, glowTap, newGlow } from '../jornada/brilho';
import { TRIO_PER_FICHA } from '../jornada/games';
import { CRYSTAL_NOTES, playError, playNotes, wakeSound } from '../jornada/som';
import { COLS, near, newGems, ROWS, swapped, TRIO_MOVES, trioMoves, trioShuffle, trioSwap, type Gem } from '../jornada/trio';
import { landscape, Px, Shadow } from './JornadaCena';
import { Intro, reduced, Result, Top, usePlayTime } from './JornadaJogoBase';

const fmt = (n: number) => n.toLocaleString('pt-BR');
type Finish = (score: number, marks: Record<string, number>, seconds: number) => { fichas: number; record: boolean };
interface Props {
  pet: string;
  width: number;
  record: number;
  onFinish: Finish;
  onClose: () => void;
}

/** O pet que assiste, com um pulinho a cada acerto. */
export const Watcher = ({ pet, width, cheer }: { pet: string; width: number; cheer: number }) => (
  <span className="jn-2048-pet">
    <Shadow w={34} />
    <Px key={cheer} className={cheer ? 'hop' : ''} src={pet} w={width} />
  </span>
);

// ---------- Siga o brilho ----------

/** Cor da luz de cada cristal, na ordem dos desenhos. */
export const GLOW = ['#3cd86a', '#ffcc3a', '#ff6cb8', '#4cb0ff'];
const COLOR = ['verde', 'amarelo', 'rosa', 'azul'];
const STARS = [[8, 12], [22, 5], [38, 17], [57, 9], [70, 20], [91, 7], [15, 25], [50, 24], [80, 30]];
/** Quanto o cristal fica aceso no toque. */
const TAP_MS = 230;
const MAX_STEP = 0.05;

export function Brilho({ pet, width, record, onFinish, onClose }: Props) {
  const game = useRef(newGlow());
  const [phase, setPhase] = useState<'pronto' | 'mostra' | 'vez' | 'fim'>('pronto');
  const [lit, setLit] = useState({ at: -1, n: 0 });
  const [note, setNote] = useState('');
  const [cheer, setCheer] = useState(0);
  const [, redraw] = useState(0);
  const [result, setResult] = useState<{ score: number; fichas: number; record: boolean } | null>(null);
  const time = usePlayTime();
  const timer = useRef<number | undefined>(undefined);
  const S = game.current;
  const light = (at: number) => setLit((l) => ({ at, n: l.n + 1 }));
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // A apresentação: o relógio é o da animação, então com o app fora da tela ela espera.
  useEffect(() => {
    if (phase !== 'mostra') return;
    let raf = 0;
    let last = 0;
    let t = 0;
    let shown = -1;
    const loop = (now: number) => {
      const { seq } = game.current;
      t += last ? Math.min(MAX_STEP, (now - last) / 1000) : 0;
      last = now;
      const i = glowShow(seq.length, t);
      if (i === null) {
        light(-1);
        time.tick();
        setPhase('vez');
        return;
      }
      if (i !== shown) {
        shown = i;
        window.clearTimeout(timer.current);
        light(i < 0 ? -1 : seq[i]);
        if (i >= 0) playNotes([CRYSTAL_NOTES[seq[i]]], 'sino');
        if (i === 0) setNote('');
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const tap = (i: number) => {
    if (phase !== 'vez') return;
    const secs = time.tick();
    const r = glowTap(S, i);
    window.clearTimeout(timer.current);
    light(i);
    if (r === 'errou' || r === 'fim') playError();
    else playNotes([CRYSTAL_NOTES[i]], 'sino');
    timer.current = window.setTimeout(() => light(-1), TAP_MS);
    if (r === 'certo') return redraw((n) => n + 1);
    if (r === 'completou') {
      setCheer((n) => n + 1);
      setNote('Muito bem!');
      glowNext(S);
      return setPhase('mostra');
    }
    navigator.vibrate?.(60);
    if (r === 'errou') {
      setNote('Quase! Olhe de novo');
      return setPhase('mostra');
    }
    setResult({ score: S.score, ...onFinish(S.score, { brilho_limpo: S.clean }, secs) });
    setPhase('fim');
  };
  const tapRef = useRef(tap);
  tapRef.current = tap;
  useEffect(() => {
    // No teclado: 1 a 4, na ordem dos cristais.
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= CRYSTALS && !e.repeat) tapRef.current(n - 1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);
  const start = () => {
    wakeSound();
    game.current = newGlow();
    time.start();
    setNote('');
    setLit({ at: -1, n: 0 });
    setPhase('mostra');
  };
  const n = S.seq.length;
  const playing = phase === 'mostra' || phase === 'vez';
  const chances = GLOW_CHANCES - S.misses;
  return (
    <Fullscreen label="Siga o brilho" className="jn-game-fs" onClose={onClose}>
      <Top title="SIGA O BRILHO" info={playing ? `${n} cristais` : `Recorde: ${record}`} onClose={onClose} />
      <div className="jn-game-stage jn-brilho" style={landscape('noite', { ground: 200, sky: 300 })}>
        {STARS.map(([x, y]) => (
          <i key={x} className={`jn-star${x % 2 ? '' : ' big'}`} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(x % 7) * 0.4}s` }} />
        ))}
        <Px className="jn-brilho-moon" src={MOON_ICON} w={artW('e:lua')} />
        {playing && (
          <>
            <span className={`jn-brilho-chance${chances > 0 ? '' : ' off'}`} role="img" aria-label={chances > 0 ? '1 segunda chance' : 'Sem segunda chance'}>
              <Px src={art('s:coracao')} w={artW('s:coracao')} />
            </span>
            <div className={`jn-brilho-status${phase === 'vez' ? ' on' : ''}`} role="status">
              <b>{note || (phase === 'vez' ? `SUA VEZ · ${S.at} de ${n}` : `OLHE · ${n} cristais`)}</b>
              <span className="dots">
                {S.seq.map((_, i) => (
                  <i key={i} className={phase === 'vez' && i < S.at ? 'on' : ''} />
                ))}
              </span>
            </div>
          </>
        )}
        <div className="jn-brilho-field">
          {COLOR.map((c, i) => {
            const on = lit.at === i;
            const id = `j:cristal${i + 1}${on ? 'A' : ''}`;
            return (
              <button key={c} type="button" className="jn-cristal" aria-label={`Cristal ${c}`} onPointerDown={() => tap(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && tap(i)}>
                {on && <Px key={lit.n} className="glow" src={glowSrc(GLOW[i])} w={GLOW_W} />}
                <Px src={art(id)} w={artW(id)} />
              </button>
            );
          })}
        </div>
        <Watcher pet={pet} width={width} cheer={cheer} />
        <span className="jn-2048-tip">{phase === 'vez' && n <= 3 && <span>repita na mesma ordem</span>}</span>
        {phase === 'pronto' && (
          <Intro
            title="SIGA O BRILHO"
            text="Os cristais acendem em ordem, cada um com a sua nota. Olhe até o fim e depois toque neles na mesma ordem. Cada acerto põe mais um na sequência, e ela passa mais rápido. No primeiro erro, você vê tudo de novo; no segundo, acaba."
            onStart={start}
          />
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DO BRILHO"
            lines={result.score ? `Você repetiu ${result.score} cristais` : 'Nenhuma sequência repetida'}
            fichas={result.fichas}
            record={result.record}
            zero={!result.score}
            onAgain={start}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}

// ---------- Trio de cristais ----------

/** Desenho e nome de cada pedra, na ordem do sorteio. */
const GEM: [string, string][] = [['j:rubi', 'rubi'], ['j:safira', 'safira'], ['j:esmeralda', 'esmeralda'], ['j:topazio', 'topázio'], ['j:ametista', 'ametista']];
/** Tempos da animação (ms): trocar, brilhar antes de sumir e cair. */
const SWAP = 160;
const FLASH = 240;
const FALL = 250;
/** Parado este tempo, duas pedras balançam como dica. */
const HINT_MS = 8000;
/** Quanto o dedo anda para trocar. */
const DRAG = 18;
const ARROWS: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };

/** Casa ao lado, ou `null` se sai do tabuleiro. */
const beside = (at: number, [dx, dy]: [number, number]) => {
  const c = (at % COLS) + dx;
  const r = Math.floor(at / COLS) + dy;
  return c < 0 || c >= COLS || r < 0 || r >= ROWS ? null : r * COLS + c;
};

export function Trio({ pet, width, record, onFinish, onClose }: Props) {
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [cells, setCells] = useState<Gem[]>(newGems);
  /** Casas que estão sumindo, e de quantas casas acima cada pedra nova cai. */
  const [gone, setGone] = useState<number[]>([]);
  const [drops, setDrops] = useState<Map<number, number>>(new Map());
  const [hud, setHud] = useState({ score: 0, left: TRIO_MOVES });
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hint, setHint] = useState<number[]>([]);
  const [cheer, setCheer] = useState(0);
  const [result, setResult] = useState<{ score: number; chain: number; fichas: number; record: boolean } | null>(null);
  const time = usePlayTime();
  const best = useRef(0);
  const busy = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const wait = (ms: number) => new Promise<void>((ok) => window.setTimeout(ok, reduced() ? Math.min(ms, 120) : ms));

  useEffect(() => {
    if (phase !== 'jogando') return;
    const t = window.setTimeout(() => {
      const all = trioMoves(cells);
      if (!busy.current && all.length) setHint(all[Math.floor(Math.random() * all.length)]);
    }, HINT_MS);
    return () => window.clearTimeout(t);
  }, [phase, cells, sel, cursor]);

  const swap = async (a: number, b: number) => {
    if (busy.current || phase !== 'jogando') return;
    busy.current = true;
    setSel(null);
    setHint([]);
    let secs = time.tick();
    const steps = trioSwap(cells, a, b);
    setDrops(new Map());
    setCells(swapped(cells, a, b));
    await wait(SWAP);
    if (!alive.current) return;
    if (!steps) {
      setCells(cells);
      setNote({ text: 'Não junta 3: a jogada não conta', key: Date.now() });
      await wait(SWAP);
      busy.current = false;
      return;
    }
    const left = hud.left - 1;
    let score = hud.score;
    let old = cells;
    setCheer((n) => n + 1);
    for (const s of steps) {
      score += s.points;
      best.current = Math.max(best.current, s.chain);
      setHud({ score, left });
      setNote({ text: `${s.chain > 1 ? `Cadeia ×${s.chain} · ` : ''}+${s.points}`, key: Date.now() });
      setGone(s.gone);
      await wait(FLASH);
      if (!alive.current) return;
      const had = new Set(old.map((g) => g.key));
      const fall = new Map<number, number>();
      for (let c = 0; c < COLS; c++) {
        const born = s.cells.filter((g, i) => i % COLS === c && !had.has(g.key));
        for (const g of born) fall.set(g.key, born.length);
      }
      old = s.cells;
      setGone([]);
      setDrops(fall);
      setCells(s.cells);
      await wait(FALL);
      if (!alive.current) return;
    }
    if (!left) {
      secs = time.tick();
      setResult({ score, chain: best.current, ...onFinish(score, { trio_cadeia: best.current }, secs) });
      setPhase('fim');
    } else if (!trioMoves(old).length) {
      setNote({ text: 'Sem trocas: embaralhei as pedras', key: Date.now() });
      setDrops(new Map());
      setCells(trioShuffle(old));
      await wait(FALL);
    }
    busy.current = false;
  };
  const tap = (at: number) => {
    if (busy.current || phase !== 'jogando') return;
    setHint([]);
    if (sel === null) setSel(at);
    else if (sel === at) setSel(null);
    else if (near(sel, at)) void swap(sel, at);
    else setSel(at);
  };
  const start = () => {
    setCells(newGems());
    setDrops(new Map());
    setHud({ score: 0, left: TRIO_MOVES });
    setNote(null);
    setSel(null);
    setCursor(null);
    setHint([]);
    setResult(null);
    best.current = 0;
    time.start();
    setPhase('jogando');
  };

  // Teclado: as setas andam pelo tabuleiro; Enter ou espaço pega a pedra, e a seta seguinte troca.
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e) => {
    if (phase !== 'jogando') return;
    const dir = ARROWS[e.key];
    const pick = (e.key === 'Enter' || e.key === ' ') && !(e.target instanceof HTMLButtonElement);
    if (!dir && !pick) return;
    e.preventDefault();
    if (busy.current) return;
    if (cursor === null) return setCursor(COLS * 3 + 2);
    if (pick) return tap(cursor);
    const to = beside(cursor, dir);
    if (to === null) return;
    setCursor(to);
    if (sel === cursor) void swap(cursor, to);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, []);

  // Arrastar troca com a vizinha daquele lado; só tocar marca a pedra, e o toque na vizinha troca.
  const grid = useRef<HTMLDivElement>(null);
  const from = useRef<{ id: number; x: number; y: number; at: number } | null>(null);
  const down = (e: React.PointerEvent) => {
    from.current = null;
    const box = grid.current!.getBoundingClientRect();
    const c = Math.floor(((e.clientX - box.left) / box.width) * COLS);
    const r = Math.floor(((e.clientY - box.top) / box.height) * ROWS);
    if (!e.isPrimary || c < 0 || c >= COLS || r < 0 || r >= ROWS) return;
    setCursor(null);
    from.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: r * COLS + c };
  };
  const drag = (e: React.PointerEvent) => {
    const f = from.current;
    if (!f || f.id !== e.pointerId) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < DRAG) return;
    from.current = null;
    const to = beside(f.at, Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    if (to !== null) void swap(f.at, to);
  };
  const up = (e: React.PointerEvent) => {
    const f = from.current;
    from.current = null;
    if (f && f.id === e.pointerId) tap(f.at);
  };

  // Sempre na mesma ordem na página: se a pedra mudar de lugar nela, pula em vez de deslizar.
  const gems = cells.map((g, at) => ({ ...g, at })).sort((a, b) => a.key - b.key);
  const place = (at: number) => ({ '--c': at % COLS, '--r': Math.floor(at / COLS) }) as CSSProperties;
  const where = (at: number) => `${GEM[cells[at].gem][1]}, linha ${Math.floor(at / COLS) + 1}, coluna ${(at % COLS) + 1}`;
  const fresh = hud.left === TRIO_MOVES;
  return (
    <Fullscreen label="Trio de cristais" className="jn-game-fs" onClose={onClose}>
      <Top title="TRIO DE CRISTAIS" info={`Recorde: ${fmt(Math.max(record, hud.score))}`} music="trio" playing={phase === 'jogando'} onClose={onClose} />
      <div className="jn-game-stage jn-2048 jn-trio" style={landscape('tarde', { ground: 130, sky: 340 })} onPointerDown={phase === 'jogando' ? down : undefined} onPointerMove={drag} onPointerUp={up} onPointerCancel={() => (from.current = null)}>
        <div className="jn-2048-hud">
          <span className="jn-2048-pill pts">
            <small>PONTOS</small>
            <b>{fmt(hud.score)}</b>
          </span>
          <span className="jn-2048-pill pts moves">
            <small>JOGADAS</small>
            <b>{hud.left}</b>
          </span>
        </div>
        <div className="jn-2048-board jn-trio-board" role="img" aria-label={`Tabuleiro de ${COLS} colunas e ${ROWS} linhas. Setas andam, Enter pega a pedra e a seta seguinte troca.`}>
          <div className="jn-trio-grid" ref={grid}>
            {cells.map((_, i) => (
              <i key={i} className={`jn-trio-cell${gone.includes(i) ? ' win' : ''}${sel === i ? ' sel' : ''}${cursor === i ? ' cur' : ''}`} style={place(i)} />
            ))}
            {gems.map((g) => (
              <span key={g.key} className={`jn-trio-gem${gone.includes(g.at) ? ' gone' : ''}${hint.includes(g.at) ? ' hint' : ''}`} style={place(g.at)}>
                <span className={drops.has(g.key) ? 'fall' : ''} style={{ '--d': drops.get(g.key) ?? 0 } as CSSProperties}>
                  <Px src={art(GEM[g.gem][0])} w={artW(GEM[g.gem][0])} />
                </span>
              </span>
            ))}
          </div>
        </div>
        <span className="sr-only" role="status">
          {cursor === null ? '' : `${where(cursor)}${sel === cursor ? ', marcada' : ''}`}
        </span>
        <Watcher pet={pet} width={width} cheer={cheer} />
        <span className="jn-2048-tip jn-trio-note" role="status">
          {note && phase === 'jogando' && (
            <span key={note.key} className="jn-2048-won">
              {note.text}
            </span>
          )}
        </span>
        <span className="jn-2048-tip">{phase === 'jogando' && fresh && !note && <span>arraste uma pedra para o lado</span>}</span>
        {phase === 'pronto' && (
          <Intro
            title="TRIO DE CRISTAIS"
            text={`Arraste uma pedra para trocar com a vizinha e junte 3 iguais. Juntar 4 ou 5 vale bem mais, e o que cai e junta sozinho multiplica os pontos. São ${TRIO_MOVES} jogadas, sem tempo. Troca que não junta nada não conta.`}
            onStart={start}
          />
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DE JOGO"
            lines={`${fmt(result.score)} pontos · maior cadeia: ×${result.chain}`}
            fichas={result.fichas}
            record={result.record}
            why={result.score < TRIO_PER_FICHA ? `Sem fichas: é 1 a cada ${TRIO_PER_FICHA} pontos` : undefined}
            onAgain={start}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}
