/**
 * Jornada (N2.16a): Fliperama, Corrida do pet e Respira com o pet (decididos em 16/11).
 * Partidas curtas; dão fichas (só do bichinho virtual) nos primeiros 30 min do dia; recorde pessoal.
 * A Respira com o pet, completa, conta como prática de respiração 4-7-8 no Núcleo.
 * Chuva de petiscos e Pega o ratinho (N2.25) ficam em `JornadaArcade.tsx`; Siga o brilho e Trio de cristais, em `JornadaCristais.tsx`; o 2048 (N2.27), em `Jornada2048.tsx`; o Piano do pet (N2.28), em `JornadaPiano.tsx`. Segurar um cartão muda a ordem (N2.26).
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { normalizeLayout } from '../cardLayout';
import { useHoldDrag } from '../holdDrag';
import { useStore } from '../store';
import { todayISO } from '../utils';
import { Fullscreen, notify } from '../ui';
import { recordSession } from '../practices';
import { ITEMS, itemById } from '../jornada/catalog';
import { art, artW, cloudIcon, cloudW, faceOf, FICHA_ICON, itemIcon, petIcon, petSleepIcon, petW } from '../jornada/imagens';
import { GLOW_W, glowSrc, KEY_W, keySrc, LANE_W, laneSrc, PLAT_TOP, floatSrc, PIER_W, pierSrc, platSrc, ROD_W, rodSrc, WATER_W, waterSrc, type PlatKind } from '../jornada/arteJogos';
import { hillsSrc, LAND_TOP, LAND_W, skySrc, trackSrc } from '../jornada/cenario';
import { landscape, Px, u } from './JornadaCena';
import { newRun, RUN_SECONDS, runJump, runMeters, runSpeed, runStep } from '../jornada/corrida';
import { conflicts, isSolved, makeSudoku, SUDOKU_LEVELS, type SudokuLevel } from '../jornada/sudoku';
import { BichinhoCard, BichinhoTelaCheia } from './JornadaBichinho';
import { load, ready, reduced, Result } from './JornadaJogoBase';
import { Chuva, Ratinho, Toca } from './JornadaArcade';
import { Jogo2048, Peca } from './Jornada2048';
import { Brilho, GLOW, Trio } from './JornadaCristais';
import { Piano } from './JornadaPiano';
import { DAILY_MINUTES, end2048, fichas, finishGame, GAMES, keep2048, minutesLeft, type GameId, type QuickGame } from '../jornada/games';
import type { Board } from '../jornada/g2048';

const fmt = (n: number) => n.toLocaleString('pt-BR');

/** Fundo do cartão de cada jogo: um pedaço do cenário dele. */
function cardBg(id: GameId): CSSProperties | undefined {
  if (id === 'corrida' || id === 'chuva') return landscape('manha', { ground: 16, sky: 46, x: id === 'chuva' ? '62%' : '22%' });
  if (id === 'ratinho') return landscape('manha', { ground: 26, sky: 40, x: '40%' });
  if (id === 'g2048') return landscape('manha', { ground: 18, sky: 44, x: '55%' });
  if (id === 'brilho') return landscape('noite', { ground: 30, sky: 70 });
  if (id === 'trio') return landscape('tarde', { ground: 12, sky: 40, x: '55%' });
  // As divisões das colunas ficam a partir do meio do cartão.
  if (id === 'piano') return { backgroundImage: `url(${laneSrc()})`, backgroundPosition: `calc(50% + ${u(LANE_W / 2)}) 0`, backgroundSize: `${u(LANE_W)} auto` };
  if (id === 'pescaria')
    return {
      backgroundImage: `url(${waterSrc()}), url(${hillsSrc('manha')}), url(${skySrc('manha', 46)})`,
      backgroundRepeat: 'repeat-x',
      backgroundPosition: `left top ${u(30)}, 30% bottom ${u(30)}, left top`,
      backgroundSize: `${u(WATER_W)} auto, ${u(LAND_W)} auto, ${u(4)} auto`,
    };
  if (id === 'pulo')
    return {
      backgroundImage: `url(${cloudIcon(1, 'tarde')}), url(${cloudIcon(3, 'tarde')}), url(${skySrc('tarde', 60)})`,
      backgroundRepeat: 'no-repeat, no-repeat, repeat-x',
      backgroundPosition: `${u(-6)} ${u(30)}, right ${u(-8)} top ${u(6)}, left top`,
      backgroundSize: `${u(cloudW(1))} auto, ${u(cloudW(3))} auto, ${u(4)} auto`,
    };
}

/** Peças soltas do cartão: `x` = centro e `y` = altura do pé, em pixels do desenho (o cartão tem uns 118 × 60). */
const Piece = ({ id, x, y }: { id: string; x: number; y: number }) => <Px className="jn-game-piece" src={art(id)} w={artW(id)} style={{ left: `calc(50% + ${u(x - artW(id) / 2)})`, bottom: u(y) }} />;
function CardArt({ id, pet }: { id: GameId; pet: string }) {
  if (id === 'ratinho')
    return (
      <span className="jn-toca">
        <Toca hole={{ kind: 'rato', phase: 'fora', left: 1 }} />
      </span>
    );
  if (id === 'brilho')
    return (
      <>
        <Piece id="j:cristal1" x={-56} y={6} />
        <Piece id="j:cristal4" x={56} y={6} />
        <Px className="jn-game-piece glow" src={glowSrc(GLOW[2])} w={GLOW_W} style={{ left: `calc(50% - ${u(GLOW_W / 2)})`, bottom: u(-12) }} />
        <Piece id="j:cristal3A" x={0} y={6} />
      </>
    );
  if (id === 'trio') return ['j:rubi', 'j:topazio', 'j:safira'].map((g, i) => <Piece key={g} id={g} x={(i - 1) * 27} y={[7, 14, 7][i]} />);
  if (id === 'piano')
    return (['normal', 'vez', 'normal', 'certa'] as const).map((k, i) => (
      <Px key={i} className="jn-game-piece" src={keySrc(k)} w={KEY_W} style={{ left: `calc(50% + ${u((i - 2) * LANE_W)})`, bottom: u([38, 4, 46, -22][i]) }} />
    ));
  if (id === 'g2048') return [4, 4, 8].map((v, i) => <Peca key={i} v={v} />);
  return (
    <>
      {id === 'chuva' && (
        <>
          <Piece id="o:petisco" x={-38} y={34} />
          <Piece id="j:osso" x={24} y={42} />
          <Piece id="j:pedrinha" x={44} y={24} />
        </>
      )}
      <img alt="" draggable={false} src={id === 'memoria' ? itemIcon(itemById('espada')!) : id === 'pescaria' ? art('j:peixe:raro') : id === 'sudoku' ? art('j:sudoku') : id === 'pulo' ? art('j:pulo') : pet} />
    </>
  );
}

/** Onde fica guardada a ordem dos cartões (o mesmo lugar da ordem dos outros cartões do app). */
const KEY_ORDER = 'miniGames';
const CARDS = GAMES.map((g) => ({ id: g.id as string, label: g.name }));

export function Fliperama() {
  const { data, update } = useStore();
  const today = todayISO();
  const state = data.journey;
  const left = minutesLeft(state, today);
  const [playing, setPlaying] = useState<GameId | null>(null);
  const [petOpen, setPetOpen] = useState(false);
  const started = useRef(0);
  const play = (g: GameId) => {
    started.current = Date.now();
    setPlaying(g);
  };
  // 2048: a partida fica guardada; o tempo vem do próprio jogo (só o que foi jogado de verdade).
  const keep = (b: Board, secs: number) => {
    const won = keep2048(state, b, secs, todayISO()).fichas;
    update((d) => ({ ...d, journey: keep2048(d.journey, b, secs, todayISO()).state }));
    return won;
  };
  const end = (b: Board, secs: number) => {
    const { fichas: won, record } = end2048(state, b, secs, todayISO());
    update((d) => ({ ...d, journey: end2048(d.journey, b, secs, todayISO()).state }));
    return { fichas: won, record };
  };
  const done = (game: QuickGame, score: number, marks: Record<string, number> = {}, played?: number) => {
    // Tempo jogado desde o início desta partida (conta para os 30 minutos do dia); nos jogos sem relógio, vem do próprio jogo.
    const secs = played ?? (Date.now() - started.current) / 1000;
    started.current = Date.now();
    // O resultado mostrado vem do estado de agora; a gravação refaz a conta sobre o estado mais novo.
    const now = finishGame(state, game, score, secs, todayISO(), marks);
    const msg = { fichas: now.fichas, record: now.record };
    update((d) => {
      const r = finishGame(d.journey, game, score, secs, todayISO(), marks);
      let next = { ...d, journey: r.state };
      if (game === 'respira' && score > 0) next = recordSession({ type: 'respiracao', sub: '478', title: 'Respira com o pet (4-7-8)', minutes: 1 })(next);
      return next;
    });
    return msg;
  };
  const cards = useHoldDrag(normalizeLayout(CARDS, data.settings.cards[KEY_ORDER]).order, (order) =>
    update((d) => ({ ...d, settings: { ...d.settings, cards: { ...d.settings.cards, [KEY_ORDER]: { order, hidden: [] } } } })),
  );
  const petId = state.equipped.pet ?? 'gato';
  const pet = petIcon(petId, state.petStyle[petId]);
  // O dragão é desenhado olhando para a esquerda: nos jogos em que o pet anda, ele vira.
  const petLeft = !!faceOf(petId).left;
  return (
    <>
      <section className="card jn-arcade-head">
        <span className="jn-px">FLIPERAMA</span>
        <p className="small">Partidas rápidas com o seu pet. Os jogos dão fichas, que servem para o bichinho virtual. Só os primeiros {DAILY_MINUTES} minutos de cada dia dão fichas; depois dá para continuar jogando, por diversão.</p>
        <div className="jn-fichas-row">
          <span className="jn-fichas-pill" aria-label={`${fichas(state)} fichas`}>
            <img alt="" src={FICHA_ICON} />
            <b>{fmt(fichas(state))}</b>
          </span>
          <div className="jn-fichas-time">
            <span className="small">{left > 0 ? `Fichas de hoje: ${DAILY_MINUTES - left} de ${DAILY_MINUTES} min` : `${DAILY_MINUTES} de ${DAILY_MINUTES} min · fichas voltam amanhã`}</span>
            <div className={`jn-fichas-bar${left > 0 ? '' : ' done'}`}>
              <i style={{ width: `${((DAILY_MINUTES - left) / DAILY_MINUTES) * 100}%` }} />
            </div>
          </div>
        </div>
      </section>
      <BichinhoCard onOpen={() => setPetOpen(true)} />
      {petOpen && <BichinhoTelaCheia onClose={() => setPetOpen(false)} />}
      <div className="jn-games drag-box" ref={cards.ref}>
        {cards.order.map((id) => GAMES.find((g) => g.id === id)!).map((g) => (
          <button key={g.id} type="button" data-drag-id={g.id} className={`jn-game hold-drag${g.ready ? '' : ' locked'}${cards.dragId === g.id ? ' drag-hole' : ''}`} onClick={() => (g.ready ? play(g.id) : notify(`${g.name}: em breve`, g.text))}>
            <span className={`jn-game-art ${g.id}`} style={cardBg(g.id)}>
              <CardArt id={g.id} pet={pet} />
            </span>
            <strong>{g.name}</strong>
            <span className="muted small">{g.text}</span>
            <span className="jn-px small" style={{ color: g.ready ? '#f472b6' : 'var(--faint)' }}>
              {g.ready ? (g.id === 'g2048' && state.games.g2048 ? 'Continuar partida' : g.id === 'pulo' && state.games.records.pulo ? `Recorde: ${fmt(state.games.records.pulo)} m` : g.id === 'sudoku' ? ((state.games.sudokuDays ?? []).includes(today) ? 'Resolvido hoje ✓' : 'Desafio de hoje') : state.games.records[g.id] ? `Recorde: ${fmt(state.games.records[g.id])}${g.id === 'corrida' ? ' m' : g.id === 'respira' ? ' sessões' : g.id === 'brilho' ? ' cristais' : ''}` : 'Jogar') : 'EM BREVE'}
            </span>
          </button>
        ))}
      </div>
      <p className="muted small jn-games-tip">Segure um cartão e arraste para mudar a ordem.</p>
      {playing === 'chuva' && <Chuva pet={pet} flip={petLeft} record={state.games.records.chuva ?? 0} onFinish={(sc, marks) => done('chuva', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'ratinho' && <Ratinho pet={pet} width={petW(petId)} record={state.games.records.ratinho ?? 0} onFinish={(sc, marks) => done('ratinho', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'brilho' && <Brilho pet={pet} width={petW(petId)} record={state.games.records.brilho ?? 0} onFinish={(sc, marks, secs) => done('brilho', sc, marks, secs)} onClose={() => setPlaying(null)} />}
      {playing === 'trio' && <Trio pet={pet} width={petW(petId)} record={state.games.records.trio ?? 0} onFinish={(sc, marks, secs) => done('trio', sc, marks, secs)} onClose={() => setPlaying(null)} />}
      {playing === 'piano' && <Piano pet={pet} width={petW(petId)} record={state.games.records.piano ?? 0} onFinish={(sc, marks, secs) => done('piano', sc, marks, secs)} onClose={() => setPlaying(null)} />}
      {playing === 'g2048' && <Jogo2048 pet={pet} width={petW(petId)} saved={state.games.g2048} record={state.games.records.g2048 ?? 0} onKeep={keep} onEnd={end} onClose={() => setPlaying(null)} />}
      {playing === 'corrida' && <Corrida pet={pet} flip={petLeft} record={state.games.records.corrida ?? 0} onFinish={(s) => done('corrida', s)} onClose={() => setPlaying(null)} />}
      {playing === 'memoria' && <Memoria owned={state.owned} record={state.games.records.memoria ?? 0} onFinish={(sc, marks) => done('memoria', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'pescaria' && <Pescaria pet={pet} width={petW(petId)} record={state.games.records.pescaria ?? 0} onFinish={(sc, marks) => done('pescaria', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'pulo' && <Pulo pet={pet} flip={petLeft} record={state.games.records.pulo ?? 0} onFinish={(sc, marks) => done('pulo', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'sudoku' && <Sudoku solvedToday={(state.games.sudokuDays ?? []).includes(today)} onFinish={(sc, marks) => done('sudoku', sc, marks)} onClose={() => setPlaying(null)} />}
      {playing === 'respira' && <Respira pet={petSleepIcon(petId, state.petStyle[petId])} onFinish={(ok) => done('respira', ok ? (state.games.records.respira ?? 0) + 1 : 0)} onClose={() => setPlaying(null)} />}
    </>
  );
}

// ---------- Corrida do pet ----------

interface Obstacle {
  x: number;
  w: number;
  h: number;
  kind: 'tronco' | 'pedra';
}


/** Linhas de campo da pista (o resto da tela, embaixo). */
const TRACK_ROWS = 200;

function Corrida({ pet, flip, record, onFinish, onClose }: { pet: string; flip: boolean; record: number; onFinish: (score: number) => { fichas: number; record: boolean }; onClose: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [result, setResult] = useState<{ score: number; fichas: number; record: boolean } | null>(null);
  const [round, setRound] = useState(0);
  const jumpRef = useRef<() => void>(() => {});
  const startRef = useRef<() => void>(() => {});
  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.clientWidth;
    const H = cv.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Um pixel do desenho = 1,5 pixel da tela, para tudo.
    const U = 1.5;
    const img = load(pet);
    const sky = load(skySrc('manha', 220));
    const hills = load(hillsSrc('manha'));
    const track = load(trackSrc('manha', TRACK_ROWS));
    const clouds = [load(art('e:nuvem1')), load(art('e:nuvem2')), load(art('e:nuvem3'))];
    const OBS = { tronco: load(art('j:tronco')), pedra: load(art('j:pedra')) };
    const ground = Math.round(Math.min(H - 70, H * 0.58));
    // O que conta para bater é um corpo de 30 px, igual para todos os pets; o desenho fica no meio dele.
    const P = { x: 46, size: 54 };
    /** Onde começa o campo (a pista passa embaixo dos pés do pet). */
    const top = ground - 12 * U;
    let obs: Obstacle[] = [];
    const run = newRun();
    let next = 90;
    let last = 0;
    let raf = 0;
    let running = false;
    startRef.current = () => {
      running = true;
    };
    let over = false;
    const jump = () => {
      if (running) runJump(run);
    };
    jumpRef.current = jump;
    const draw = () => {
      const { dist } = run;
      const strip = (i: HTMLImageElement, y: number, w: number, shift: number) => {
        if (!ready(i)) return;
        const h = i.naturalHeight * U;
        for (let x = -(shift % w); x < W; x += w) ctx.drawImage(i, x, y, w, h);
      };
      // Céu, montanhas (devagar) e campo com a pista (na velocidade da corrida).
      ctx.fillStyle = '#3a8fe0';
      ctx.fillRect(0, 0, W, H);
      strip(sky, top - 220 * U, 4 * U, 0);
      clouds.forEach((c, i) => ready(c) && ctx.drawImage(c, ((((i * 170 + 40 - dist * 0.06) % (W + 120)) + W + 120) % (W + 120)) - 100, 60 + ((i * 53) % 110), c.naturalWidth * U, c.naturalHeight * U));
      strip(hills, top - LAND_TOP * U + U, LAND_W * U, dist * 0.18);
      strip(track, top - 2 * U, LAND_W * U, dist);
      if (top + TRACK_ROWS * U < H) {
        ctx.fillStyle = '#22803c';
        ctx.fillRect(0, top + TRACK_ROWS * U - 1, W, H);
      }
      const oval = (x: number, w: number) => {
        ctx.fillStyle = 'rgb(20 16 32 / 0.28)';
        ctx.fillRect(x - w / 2 + U, ground - U, w - U * 2, U * 3);
        ctx.fillRect(x - w / 2, ground, w, U);
      };
      // Obstáculos: o tronco alto aparece inteiro; o baixo fica mais enterrado.
      for (const o of obs) {
        const i = OBS[o.kind];
        if (!ready(i)) continue;
        const rows = Math.min(i.naturalHeight, Math.round((o.h + 8) / U));
        oval(o.x + o.w / 2, i.naturalWidth * U * 0.9);
        ctx.drawImage(i, 0, 0, i.naturalWidth, rows, Math.round(o.x + o.w / 2 - (i.naturalWidth * U) / 2), ground + 2 - rows * U, i.naturalWidth * U, rows * U);
      }
      // Pet, com sombra e um pulinho a cada passo.
      if (ready(img)) {
        const w = img.naturalWidth * U;
        const h = img.naturalHeight * U;
        const step = running && run.y >= -0.5 && Math.floor(dist / 24) % 2 ? U : 0;
        oval(P.x + P.size / 2, w * 0.7);
        ctx.save();
        ctx.translate(P.x + P.size / 2, ground + run.y + 2 - h - step);
        if (flip) ctx.scale(-1, 1);
        ctx.drawImage(img, -w / 2, 0, w, h);
        ctx.restore();
      }
      // Placar.
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(10, 10, 132, 28);
      ctx.fillStyle = '#fde047';
      ctx.font = '600 16px "Pixelify Sans", monospace';
      ctx.fillText(`${runMeters(run)} m`, 20, 30);
    };
    const step = (now: number) => {
      // O relógio é o da animação: mesma velocidade em 60 ou 120 Hz, e com o app fora da tela a partida espera.
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (running && !over) {
        const move = runStep(run, dt);
        next -= move;
        if (next <= 0) {
          const kind = Math.random() < 0.55 ? 'tronco' : 'pedra';
          obs.push({ x: W + 20, w: kind === 'tronco' ? 24 : 38, h: kind === 'tronco' ? 30 + Math.random() * 14 : 26, kind });
          next = 160 + Math.random() * 180 + runSpeed(run.t) * 12;
        }
        obs = obs.map((o) => ({ ...o, x: o.x - move })).filter((o) => o.x + o.w > -30);
        const hit = obs.some((o) => P.x + 12 < o.x + o.w && P.x + P.size - 12 > o.x && run.y - 6 > 2 - o.h);
        if (hit || run.t >= RUN_SECONDS) {
          over = true;
          running = false;
          const score = runMeters(run);
          const r = onFinish(score);
          setResult({ score, fichas: r.fichas, record: r.record });
          setPhase('fim');
        }
      }
      draw();
      if (!over) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const key = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
    };
  }, [round]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Fullscreen label="Corrida do pet" className="jn-game-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair do jogo" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">CORRIDA DO PET</strong>
        <span className="jn-px small">Recorde {fmt(record)} m</span>
      </div>
      <div className="jn-game-stage" onPointerDown={() => jumpRef.current()}>
        <canvas ref={ref} className="jn-game-canvas" aria-label="Corrida: toque para pular" />
        {phase === 'pronto' && (
          <button
            type="button"
            className="jn-game-start"
            onClick={() => {
              setPhase('jogando');
              startRef.current();
            }}
          >
            <strong className="jn-px">TOQUE PARA COMEÇAR</strong>
            <span>Toque na tela para pular troncos e pedras. Até {RUN_SECONDS} segundos.</span>
          </button>
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DA CORRIDA"
            lines={`${fmt(result.score)} metros`}
            fichas={result.fichas}
            record={result.record}
            onClose={onClose}
            onAgain={() => {
              setResult(null);
              setPhase('pronto');
              setRound((r) => r + 1);
            }}
          />
        )}
      </div>
    </Fullscreen>
  );
}

// ---------- Respira com o pet ----------

const BREATH: [string, number][] = [
  ['Inspire', 4],
  ['Segure', 7],
  ['Expire', 8],
];
const CYCLES = 3;

function Respira({ pet, onFinish, onClose }: { pet: string; onFinish: (ok: boolean) => { fichas: number; record: boolean }; onClose: () => void }) {
  const [phase, setPhase] = useState<'pronto' | 'respirando' | 'fim'>('pronto');
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<{ fichas: number } | null>(null);
  const total = BREATH.reduce((a, b) => a + b[1], 0);
  useEffect(() => {
    if (phase !== 'respirando') return;
    const t = window.setInterval(() => setTick((x) => x + 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);
  useEffect(() => {
    if (phase === 'respirando' && tick >= total * CYCLES) {
      const r = onFinish(true);
      setResult({ fichas: r.fichas });
      setPhase('fim');
    }
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const inCycle = tick % total;
  const cycle = Math.min(CYCLES, Math.floor(tick / total) + 1);
  let acc = 0;
  let cur = BREATH[0];
  let into = 0;
  for (const b of BREATH) {
    if (inCycle < acc + b[1]) {
      cur = b;
      into = inCycle - acc;
      break;
    }
    acc += b[1];
  }
  const scale = phase !== 'respirando' ? 1 : cur[0] === 'Inspire' ? 1 + (0.45 * (into + 1)) / cur[1] : cur[0] === 'Segure' ? 1.45 : 1.45 - (0.45 * (into + 1)) / cur[1];
  return (
    <Fullscreen label="Respira com o pet" className="jn-game-fs jn-breath-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">RESPIRA COM O PET</strong>
        <span className="jn-px small">{phase === 'respirando' ? `${cycle} de ${CYCLES}` : '4-7-8'}</span>
      </div>
      <div className="jn-breath">
        <div className="jn-breath-ring" style={{ transform: `scale(${scale})`, transitionDuration: reduced() ? '0s' : '1s' }}>
          <img alt="" src={pet} />
        </div>
        {phase === 'pronto' && (
          <>
            <p>Acompanhe o pet: ele cresce quando você inspira, para quando você segura e murcha quando você solta o ar. São 3 respirações, menos de 1 minuto.</p>
            <button type="button" className="btn primary" onClick={() => setPhase('respirando')}>
              Começar
            </button>
          </>
        )}
        {phase === 'respirando' && (
          <>
            <strong className="jn-px jn-breath-word">{cur[0]}</strong>
            <span className="jn-px jn-breath-count">{cur[1] - into}</span>
          </>
        )}
        {phase === 'fim' && result && (
          <Result
            title="MUITO BEM"
            lines="3 respirações 4-7-8. Ficou registrado como prática de Mente em Corpo e mente."
            fichas={result.fichas}
            record={false}
            onClose={onClose}
            onAgain={() => {
              setResult(null);
              setTick(0);
              setPhase('pronto');
            }}
          />
        )}
      </div>
    </Fullscreen>
  );
}


// ---------- Memória do Arsenal (N2.16b) ----------

const MEM_SECONDS = 60;

/** 8 itens para os pares: primeiro os seus, depois outros do Arsenal, embaralhados a cada partida. */
function memoryDeck(owned: string[]): string[] {
  const mine = ITEMS.filter((i) => owned.includes(i.id)).map((i) => i.id);
  const rest = ITEMS.filter((i) => !owned.includes(i.id) && !i.campaign).map((i) => i.id);
  const shuffle = <T,>(a: T[]) => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const pick = [...shuffle(mine), ...shuffle(rest)].slice(0, 8);
  return shuffle([...pick, ...pick]);
}

function Memoria({ owned, record, onFinish, onClose }: { owned: string[]; record: number; onFinish: (score: number, marks: Record<string, number>) => { fichas: number; record: boolean }; onClose: () => void }) {
  const [deck, setDeck] = useState(() => memoryDeck(owned));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [left, setLeft] = useState(MEM_SECONDS);
  const [result, setResult] = useState<{ score: number; pairs: number; fichas: number; record: boolean } | null>(null);
  const lock = useRef(false);
  useEffect(() => {
    if (phase !== 'jogando') return;
    const t = window.setInterval(() => setLeft((x) => x - 1), 1000);
    return () => window.clearInterval(t);
  }, [phase]);
  const finish = (pairs: number, secs: number) => {
    const all = pairs === 8;
    const score = pairs * 10 + (all ? secs : 0);
    const r = onFinish(score, { memoria_pares: pairs, memoria_sobra: all ? secs : 0 });
    setResult({ score, pairs, fichas: r.fichas, record: r.record });
    setPhase('fim');
  };
  useEffect(() => {
    if (phase === 'jogando' && left <= 0) finish(found.length / 2, 0);
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const flip = (i: number) => {
    if (phase !== 'jogando' || lock.current || open.includes(i) || found.includes(i)) return;
    const now = [...open, i];
    setOpen(now);
    if (now.length < 2) return;
    lock.current = true;
    const [a, b] = now;
    const match = deck[a] === deck[b];
    window.setTimeout(
      () => {
        lock.current = false;
        setOpen([]);
        if (!match) return;
        const f = [...found, a, b];
        setFound(f);
        if (f.length === deck.length) finish(8, left);
      },
      match ? 250 : reduced() ? 400 : 750,
    );
  };
  const again = () => {
    setDeck(memoryDeck(owned));
    setOpen([]);
    setFound([]);
    setLeft(MEM_SECONDS);
    setResult(null);
    setPhase('pronto');
  };
  return (
    <Fullscreen label="Memória do Arsenal" className="jn-game-fs jn-mem-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">MEMÓRIA</strong>
        <span className="jn-px small">{phase === 'jogando' ? `${left} s · ${found.length / 2}/8` : `Recorde: ${record}`}</span>
      </div>
      <div className="jn-mem">
        <div className="jn-mem-grid" role="group" aria-label="Cartas">
          {deck.map((id, i) => {
            const up = open.includes(i) || found.includes(i) || phase === 'fim';
            const it = itemById(id)!;
            return (
              <button key={i} type="button" className={`jn-mem-card${up ? ' up' : ''}${found.includes(i) ? ' found' : ''}`} aria-label={up ? it.name : `Carta ${i + 1}`} onClick={() => flip(i)}>
                <span className="back jn-px">?</span>
                <span className="face">
                  <img alt="" src={itemIcon(it)} />
                </span>
              </button>
            );
          })}
        </div>
        {phase === 'pronto' && (
          <div className="jn-game-over">
            <strong className="jn-px">MEMÓRIA DO ARSENAL</strong>
            <span>Vire duas cartas por vez e ache os 8 pares de itens em {MEM_SECONDS} segundos. Cada par vale 10 pontos; terminar antes soma os segundos que sobraram.</span>
            <div className="btn-row">
              <button type="button" className="btn primary" onClick={() => setPhase('jogando')}>
                Começar
              </button>
            </div>
          </div>
        )}
        {phase === 'fim' && result && (
          <Result
            title={result.pairs === 8 ? 'TODOS OS PARES!' : 'O TEMPO ACABOU'}
            lines={`${result.pairs} de 8 pares · ${result.score} pontos`}
            fichas={result.fichas}
            record={result.record}
            onClose={onClose}
            onAgain={again}
          />
        )}
      </div>
    </Fullscreen>
  );
}

// ---------- Pescaria (N2.16b) ----------

const FISH_POINTS = { comum: 1, raro: 3, dourado: 6 };
type FishKind = keyof typeof FISH_POINTS;
const FISH_SECONDS = 40;

function Pescaria({ pet, width, record, onFinish, onClose }: { pet: string; width: number; record: number; onFinish: (score: number, marks: Record<string, number>) => { fichas: number; record: boolean }; onClose: () => void }) {
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [left, setLeft] = useState(FISH_SECONDS);
  const [points, setPoints] = useState(0);
  const [golds, setGolds] = useState(0);
  const [zone, setZone] = useState({ at: 40, w: 22 });
  const [needle, setNeedle] = useState(0);
  const [catchKind, setCatch] = useState<FishKind | 'escapou' | null>(null);
  const [result, setResult] = useState<{ score: number; fichas: number; record: boolean } | null>(null);
  const t0 = useRef(0);
  const speed = useRef(70);
  const paused = useRef(false);
  useEffect(() => {
    if (phase !== 'jogando') return;
    const timer = window.setInterval(() => setLeft((x) => x - 1), 1000);
    let raf = 0;
    const step = (now: number) => {
      if (!paused.current) {
        if (!t0.current) t0.current = now;
        const p = (((now - t0.current) / 1000) * speed.current) % 200;
        setNeedle(p <= 100 ? p : 200 - p);
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
    };
  }, [phase]);
  useEffect(() => {
    if (phase === 'jogando' && left <= 0) {
      const r = onFinish(points, { pescaria_dourado: golds });
      setResult({ score: points, fichas: r.fichas, record: r.record });
      setPhase('fim');
    }
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps
  const newCast = () => {
    const w = 14 + Math.random() * 14;
    setZone({ at: 10 + Math.random() * (80 - w), w });
    speed.current = 60 + Math.random() * 50;
    t0.current = 0;
    paused.current = false;
    setCatch(null);
  };
  const pull = () => {
    if (phase !== 'jogando' || paused.current) return;
    paused.current = true;
    const inZone = needle >= zone.at && needle <= zone.at + zone.w;
    let k: FishKind | 'escapou' = 'escapou';
    if (inZone) {
      const center = Math.abs(needle - (zone.at + zone.w / 2)) <= zone.w * 0.12;
      k = center ? 'dourado' : Math.random() < 0.3 ? 'raro' : 'comum';
      setPoints((x) => x + FISH_POINTS[k as FishKind]);
      if (k === 'dourado') setGolds((g) => g + 1);
    }
    setCatch(k);
    window.setTimeout(newCast, reduced() ? 300 : 900);
  };
  const again = () => {
    setLeft(FISH_SECONDS);
    setPoints(0);
    setGolds(0);
    setResult(null);
    setCatch(null);
    paused.current = false;
    t0.current = 0;
    setPhase('pronto');
  };
  return (
    <Fullscreen label="Pescaria" className="jn-game-fs jn-fish-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">PESCARIA</strong>
        <span className="jn-px small">{phase === 'jogando' ? `${left} s · ${points} pts` : `Recorde: ${record}`}</span>
      </div>
      <button type="button" className="jn-fish-lake" aria-label="Puxar a linha" onClick={pull}>
        <span className="jn-fish-sky" style={{ backgroundImage: `url(${hillsSrc('manha')}), url(${skySrc('manha', 170)})`, backgroundSize: `${u(LAND_W)} auto, ${u(4)} auto` }}>
          <Px className="jn-cloud c1" src={art('e:nuvem1')} w={artW('e:nuvem1')} />
          <Px className="jn-cloud c3" src={art('e:nuvem3')} w={artW('e:nuvem3')} />
        </span>
        <span className="jn-fish-water" style={{ backgroundImage: `url(${waterSrc()})`, backgroundSize: `${u(WATER_W)} auto` }} />
        <Px className="jn-fish-pier" src={pierSrc()} w={PIER_W} />
        <Px className="jn-fish-pet" src={pet} w={width} />
        <Px className="jn-fish-rod" src={rodSrc()} w={ROD_W} />
        <Px className={`jn-fish-bob${catchKind ? ' pulled' : ''}`} src={floatSrc()} w={9} />
        {catchKind && catchKind !== 'escapou' && <img className="jn-fish-catch" alt="" src={art(`j:peixe:${catchKind}`)} />}
        {catchKind && (
          <span className="jn-fish-msg jn-px">{catchKind === 'escapou' ? 'ESCAPOU!' : `+${FISH_POINTS[catchKind]} ${catchKind === 'dourado' ? 'DOURADO!' : catchKind === 'raro' ? 'RARO!' : ''}`}</span>
        )}
      </button>
      <div className="jn-fish-panel">
        <div className="jn-fish-meter" aria-hidden="true">
          <i className="zone" style={{ left: `${zone.at}%`, width: `${zone.w}%` }} />
          <i className="gold" style={{ left: `${zone.at + zone.w * 0.38}%`, width: `${zone.w * 0.24}%` }} />
          <b style={{ left: `${needle}%` }} />
        </div>
        <button type="button" className="btn primary block" onClick={pull} disabled={phase !== 'jogando'}>
          Puxar!
        </button>
        <span className="jn-fs-hint">Toque quando o ponteiro estiver no verde · no meio dourado, peixe dourado</span>
      </div>
      {phase === 'pronto' && (
        <div className="jn-fish-over">
        <div className="jn-game-over">
          <strong className="jn-px">PESCARIA</strong>
          <span>{FISH_SECONDS} segundos para pescar. Toque em Puxar quando o ponteiro passar pelo verde. Comum vale 1, raro 3 e dourado 6.</span>
          <div className="btn-row">
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                newCast();
                setPhase('jogando');
              }}
            >
              Começar
            </button>
          </div>
        </div>
        </div>
      )}
      {phase === 'fim' && result && (
        <div className="jn-fish-over">
          <Result title="FIM DA PESCARIA" lines={`${result.score} pontos${golds ? ` · ${golds} dourado${golds > 1 ? 's' : ''}` : ''}`} fichas={result.fichas} record={result.record} onClose={onClose} onAgain={again} />
        </div>
      )}
    </Fullscreen>
  );
}

// ---------- Sudoku (18/11): 6×6, um desafio por dia, +2 de Inteligência por dia resolvido ----------

function Sudoku({ solvedToday, onFinish, onClose }: { solvedToday: boolean; onFinish: (score: number, marks: Record<string, number>) => { fichas: number; record: boolean }; onClose: () => void }) {
  const today = todayISO();
  const [level, setLevel] = useState<SudokuLevel>('facil');
  const [game, setGame] = useState(() => makeSudoku(today, 'facil'));
  const [grid, setGrid] = useState<number[]>(game.puzzle);
  const [sel, setSel] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [result, setResult] = useState<{ fichas: number; record: boolean; first: boolean } | null>(null);
  const bad = conflicts(grid);
  const start = (lv: SudokuLevel) => {
    const g = makeSudoku(today, lv);
    setLevel(lv);
    setGame(g);
    setGrid(g.puzzle);
    setSel(null);
    setErrors(0);
    setResult(null);
    setPhase('jogando');
  };
  const put = (v: number) => {
    if (phase !== 'jogando' || sel === null || game.puzzle[sel]) return;
    const next = [...grid];
    next[sel] = v;
    let errs = errors;
    if (v && conflicts(next).has(sel)) errs++;
    setErrors(errs);
    setGrid(next);
    if (isSolved(next)) {
      const lv = SUDOKU_LEVELS.find((l) => l.id === level)!;
      const r = onFinish(lv.points, { sudoku: lv.points, sudoku_limpo: level === 'dificil' && errs === 0 ? 1 : 0 });
      setResult({ ...r, first: !solvedToday });
      setPhase('fim');
    }
  };
  const lvName = SUDOKU_LEVELS.find((l) => l.id === level)!.label;
  return (
    <Fullscreen label="Sudoku" className="jn-game-fs jn-sdk-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">SUDOKU</strong>
        <span className="jn-px small">{phase === 'pronto' ? '6×6' : `${lvName} · ${errors} ${errors === 1 ? 'erro' : 'erros'}`}</span>
      </div>
      <div className="jn-sdk">
        <div className="jn-sdk-grid" role="grid" aria-label="Tabuleiro">
          {grid.map((v, i) => {
            const given = !!game.puzzle[i];
            const r = Math.floor(i / 6);
            const c = i % 6;
            const same = sel !== null && (Math.floor(sel / 6) === r || sel % 6 === c);
            return (
              <button
                key={i}
                type="button"
                role="gridcell"
                aria-label={`Linha ${r + 1}, coluna ${c + 1}${v ? `: ${v}` : ', vazia'}`}
                className={`jn-sdk-cell${given ? ' given' : ''}${sel === i ? ' sel' : same ? ' line' : ''}${bad.has(i) && !given ? ' bad' : ''}${c === 2 ? ' br' : ''}${r === 1 || r === 3 ? ' bb' : ''}`}
                onClick={() => setSel(i)}
              >
                {v || ''}
              </button>
            );
          })}
        </div>
        <div className="jn-sdk-pad" role="group" aria-label="Números">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <button key={n} type="button" onClick={() => put(n)}>
              {n}
            </button>
          ))}
          <button type="button" className="erase" onClick={() => put(0)}>
            Apagar
          </button>
        </div>
        {phase === 'pronto' && (
          <div className="jn-game-over">
            <strong className="jn-px">SUDOKU DO DIA</strong>
            <span>Complete o tabuleiro com os números de 1 a 6, sem repetir na linha, na coluna nem na caixa de 2×3. {solvedToday ? 'Você já resolveu hoje: o +2 de Inteligência do dia já contou; dá para jogar de novo por diversão.' : 'Resolver dá +2 de Inteligência (uma vez por dia) e fichas.'}</span>
            <div className="btn-row">
              {SUDOKU_LEVELS.map((l) => (
                <button key={l.id} type="button" className={`btn${l.id === 'facil' ? ' primary' : ''}`} onClick={() => start(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {phase === 'fim' && result && (
          <Result
            title="RESOLVIDO!"
            lines={`${lvName} · ${errors} ${errors === 1 ? 'erro' : 'erros'}${result.first ? ' · +2 de Inteligência' : ' · a Inteligência de hoje já tinha contado'}`}
            fichas={result.fichas}
            record={false}
            onAgain={() => setPhase('pronto')}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}

// ---------- Pulo nas nuvens (18/11): o pet pula sozinho; setas ← → levam para os lados ----------

function Pulo({ pet, flip, record, onFinish, onClose }: { pet: string; flip: boolean; record: number; onFinish: (score: number, marks: Record<string, number>) => { fichas: number; record: boolean }; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const keys = useRef({ left: false, right: false });
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [hud, setHud] = useState({ m: 0, coins: 0 });
  const [result, setResult] = useState<{ m: number; coins: number; fichas: number; record: boolean } | null>(null);
  const [held, setHeld] = useState<'' | 'l' | 'r'>('');
  useEffect(() => {
    if (phase !== 'jogando') return;
    const W = 180;
    const H = 300;
    const canvas = cv.current!;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingEnabled = false;
    // As contas usam 180 × 300; a tela tem o dobro, e cada pixel do desenho vale um pixel dela.
    const Z = 2;
    const petImg = load(pet);
    const coinImg = load(art('j:moeda'));
    const springImg = load(art('j:mola'));
    const springUp = load(art('j:mola2'));
    const skies = (['manha', 'tarde', 'noite'] as const).map((p) => load(skySrc(p, H * Z)));
    const clouds = [load(art('e:nuvem1')), load(art('e:nuvem3')), load(art('e:nuvem2'))];
    const platImgs = new Map<string, HTMLImageElement>();
    const platImg = (k: PlatKind, w: number) => {
      const key = `${k}:${w}`;
      if (!platImgs.has(key)) platImgs.set(key, load(platSrc(k, w * Z)));
      return platImgs.get(key)!;
    };
    interface P { x: number; y: number; w: number; kind: PlatKind; mv: number; gone?: boolean }
    interface It { kind: 'mola' | 'moeda'; p?: P; dx: number; x: number; y: number; taken?: boolean; used?: number }
    const S = { x: W / 2 - 12, y: H - 60, vx: 0, vy: -5.2, cam: 0, top: 0, coins: 0, face: 1, plats: [] as P[], items: [] as It[] };
    const addPlat = (y: number) => {
      const alt = Math.max(0, (S.cam + H - y) / 10);
      const hard = Math.min(1, alt / 600);
      const kind: PlatKind = Math.random() < 0.12 + hard * 0.15 && alt > 30 ? 'some' : alt < 120 ? 'galho' : alt < 300 ? 'pedra' : 'nuvem';
      const w = Math.max(22, 30 - Math.floor(hard * 6));
      const p: P = { x: Math.random() * (W - w), y, w, kind, mv: alt > 200 && Math.random() < 0.2 ? (Math.random() < 0.5 ? -0.5 : 0.5) : 0 };
      S.plats.push(p);
      if (kind !== 'some' && Math.random() < 0.1) S.items.push({ kind: 'mola', p, dx: Math.floor(Math.random() * (w - 8)), x: 0, y: 0 });
      else if (Math.random() < 0.28) S.items.push({ kind: 'moeda', dx: 0, x: Math.random() * (W - 8), y: y - 16 - Math.random() * 12 });
    };
    let y0 = H - 20;
    S.plats.push({ x: W / 2 - 15, y: y0, w: 30, kind: 'galho', mv: 0 });
    while (y0 > -H) {
      y0 -= 30 + Math.random() * 12;
      addPlat(y0);
    }
    const stars = Array.from({ length: 40 }, () => [Math.random() * W, Math.random() * H, Math.random() < 0.2 ? 2 : 1]);
    let raf = 0;
    let last = performance.now();
    let alive = true;
    const end = () => {
      alive = false;
      const r = onFinish(S.top, { pulo_moedas: S.coins });
      setResult({ m: S.top, coins: S.coins, fichas: r.fichas, record: r.record });
      setPhase('fim');
    };
    const step = (dt: number) => {
      const k = keys.current;
      if (k.left) {
        S.vx = Math.max(-2.6, S.vx - 0.22);
        S.face = -1;
      } else if (k.right) {
        S.vx = Math.min(2.6, S.vx + 0.22);
        S.face = 1;
      } else S.vx *= 0.85;
      S.x += S.vx * dt;
      S.vy += 0.16 * dt;
      S.y += S.vy * dt;
      if (S.x > W) S.x = -24;
      if (S.x < -24) S.x = W;
      for (const p of S.plats)
        if (p.mv) {
          p.x += p.mv * dt;
          if (p.x < 0 || p.x + p.w > W) p.mv *= -1;
        }
      if (S.vy > 0)
        for (const p of S.plats) {
          if (p.gone) continue;
          const feet = S.y + 20;
          if (S.x + 18 > p.x && S.x + 6 < p.x + p.w && feet >= p.y && feet <= p.y + 6 + S.vy * dt) {
            const mola = S.items.find((it) => it.kind === 'mola' && it.p === p && S.x + 14 > p.x + it.dx && S.x + 10 < p.x + it.dx + 8);
            S.vy = mola ? -8.6 : -5.2;
            S.y = p.y - 20;
            if (p.kind === 'some') p.gone = true;
            if (mola) mola.used = 6;
            break;
          }
        }
      for (const it of S.items) {
        if (it.used) it.used--;
        if (it.kind === 'moeda' && !it.taken && Math.abs(S.x + 12 - (it.x + 4)) < 12 && Math.abs(S.y + 10 - (it.y + 4)) < 12) {
          it.taken = true;
          S.coins++;
        }
      }
      const line = H * 0.38;
      if (S.y < line) {
        const d = line - S.y;
        S.y = line;
        S.cam += d;
        for (const p of S.plats) p.y += d;
        for (const it of S.items) if (it.kind === 'moeda') it.y += d;
        for (const st of stars) st[1] = (st[1] + d * 0.3) % H;
      }
      S.top = Math.max(S.top, Math.floor(S.cam / 10));
      S.plats = S.plats.filter((p) => p.y < H + 10);
      S.items = S.items.filter((it) => (it.kind === 'mola' ? S.plats.includes(it.p!) : it.y < H + 10 && !it.taken));
      let minY = Math.min(...S.plats.map((p) => p.y));
      while (minY > -20) {
        minY -= 34 + Math.random() * (14 + Math.min(18, S.top / 25));
        addPlat(minY);
      }
      if (S.y > H + 10) end();
    };
    const draw = () => {
      // Céu: da manhã à tarde e à noite conforme sobe, um por cima do outro aos poucos.
      const p = Math.min(1.999, S.top / 220);
      const paintSky = (i: HTMLImageElement, alpha: number) => {
        if (!ready(i) || alpha <= 0) return;
        ctx.globalAlpha = alpha;
        for (let x = 0; x < W * Z; x += 4) ctx.drawImage(i, x, 0);
        ctx.globalAlpha = 1;
      };
      paintSky(skies[Math.floor(p)], 1);
      paintSky(skies[Math.floor(p) + 1], p % 1);
      ctx.globalAlpha = Math.max(0, 0.55 - S.top / 900);
      clouds.forEach((c, i) => ready(c) && ctx.drawImage(c, [18, 210, 120][i], ((([60, 300, 480][i] + S.cam * Z * 0.35) % (H * Z + 60)) | 0) - 40));
      ctx.globalAlpha = 1;
      if (S.top > 330) {
        ctx.fillStyle = '#fef9c3';
        ctx.globalAlpha = Math.min(1, (S.top - 330) / 120);
        for (const [x, y, z] of stars) ctx.fillRect(Math.round(x * Z), Math.round(y * Z), z + 1, z + 1);
        ctx.globalAlpha = 1;
      }
      const put = (i: HTMLImageElement, x: number, y: number) => ready(i) && ctx.drawImage(i, Math.round(x * Z), Math.round(y * Z));
      for (const p of S.plats) if (!p.gone) put(platImg(p.kind, p.w), p.x, p.y - PLAT_TOP / Z);
      for (const it of S.items) {
        if (it.kind === 'mola' && it.p) put(it.used ? springUp : springImg, it.p.x + it.dx - 1, it.p.y - (it.used ? 12.5 : 8.5));
        else if (!it.taken) put(coinImg, it.x + 0.5, it.y + 0.5);
      }
      // Pet no tamanho do desenho, com os pés na plataforma.
      if (ready(petImg)) {
        const w = petImg.naturalWidth;
        ctx.save();
        ctx.translate(Math.round((S.x + 12) * Z), Math.round((S.y + 20) * Z) - petImg.naturalHeight + 1);
        if (S.face < 0 !== flip) ctx.scale(-1, 1);
        ctx.drawImage(petImg, -Math.round(w / 2), 0);
        ctx.restore();
      }
    };
    let lastHud = 0;
    const loop = (t: number) => {
      if (!alive) return;
      const dt = Math.min(3, (t - last) / 16.67 || 1);
      last = t;
      step(dt);
      if (!alive) return;
      draw();
      if (t - lastHud > 120) {
        lastHud = t;
        setHud({ m: S.top, coins: S.coins });
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const kd = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keys.current.left = true;
      if (e.key === 'ArrowRight') keys.current.right = true;
    };
    const ku = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') keys.current.left = false;
      if (e.key === 'ArrowRight') keys.current.right = false;
    };
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const press = (side: 'l' | 'r', on: boolean) => {
    keys.current = { left: on && side === 'l', right: on && side === 'r' };
    setHeld(on ? side : '');
  };
  const arrow = (side: 'l' | 'r') => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      press(side, true);
    },
    onPointerUp: () => press(side, false),
    onPointerCancel: () => press(side, false),
    onPointerLeave: () => press(side, false),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  return (
    <Fullscreen label="Pulo nas nuvens" className="jn-game-fs jn-pulo-fs" onClose={onClose}>
      <div className="jn-game-top">
        <button type="button" className="jn-fs-close" aria-label="Sair" onClick={onClose}>
          ✕
        </button>
        <strong className="jn-px">PULO NAS NUVENS</strong>
        <span className="jn-px small">{phase === 'jogando' ? `${hud.m} m · ● ${hud.coins}` : `Recorde: ${record} m`}</span>
      </div>
      <div className="jn-pulo">
        <div className="jn-pulo-stage" style={landscape('manha', { ground: 40, sky: 280 })}>
          <canvas ref={cv} width={360} height={600} aria-label="Pulo nas nuvens" />
          {phase === 'pronto' && (
            <div className="jn-game-over">
              <strong className="jn-px">PULO NAS NUVENS</strong>
              <span>O pet pula sozinho. Segure ← ou → para ir para os lados; sair por um lado volta pelo outro. A mola dá pulo alto e a nuvem rosa some depois de um pulo. A altura vira fichas.</span>
              <div className="btn-row">
                <button type="button" className="btn primary" onClick={() => setPhase('jogando')}>
                  Começar
                </button>
              </div>
            </div>
          )}
          {phase === 'fim' && result && (
            <Result title="CAIU!" lines={`${result.m} m · ${result.coins} ${result.coins === 1 ? 'moedinha' : 'moedinhas'}`} fichas={result.fichas} record={result.record} onAgain={() => setPhase('pronto')} onClose={onClose} />
          )}
        </div>
        <div className="jn-pulo-pad">
          <button type="button" aria-label="Esquerda" className={held === 'l' ? 'on' : ''} {...arrow('l')}>
            ←
          </button>
          <button type="button" aria-label="Direita" className={held === 'r' ? 'on' : ''} {...arrow('r')}>
            →
          </button>
        </div>
      </div>
    </Fullscreen>
  );
}
