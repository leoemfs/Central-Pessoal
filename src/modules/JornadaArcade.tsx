/**
 * Jornada (N2.25 parte 1, 27/12): Chuva de petiscos e Pega o ratinho. As contas ficam em `jornada/arcade.ts`;
 * aqui é só a tela. O relógio é o da animação: com o app fora da tela, a partida espera.
 */
import { useEffect, useRef, useState } from 'react';
import { Fullscreen } from '../ui';
import { art, artW } from '../jornada/imagens';
import { BODY, HOLES, miceStep, miceTap, MOUSE_SECONDS, newMice, newRain, RAIN_POINTS, RAIN_SECONDS, rainStep, type Critter, type DropKind, type Hole } from '../jornada/arcade';
import { landscape, Px, Shadow } from './JornadaCena';
import { load, ready, reduced, Result } from './JornadaJogoBase';

type Finish = (score: number, marks: Record<string, number>) => { fichas: number; record: boolean };
type Phase = 'pronto' | 'jogando' | 'fim';
const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);
/** Segundos seguidos no máximo por quadro: voltar ao app não faz o jogo pular. */
const MAX_STEP = 0.05;

function Top({ title, info, onClose }: { title: string; info: string; onClose: () => void }) {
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

function Intro({ title, text, onStart }: { title: string; text: string; onStart: () => void }) {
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

// ---------- Chuva de petiscos ----------

/** Pixels da tela para cada pixel do desenho (o mesmo `--u` do fundo, no CSS). */
const U = 2;
/** Linhas de campo abaixo dos pés do pet. */
const FEET = 26;
const DROP_ART: Record<DropKind, string> = { biscoito: 'o:petisco', osso: 'j:osso', coxinha: 'j:coxinha', estrela: 's:estrela', pedra: 'j:pedrinha' };

export function Chuva({ pet, flip, record, onFinish, onClose }: { pet: string; flip: boolean; record: number; onFinish: Finish; onClose: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const goal = useRef<number | null>(null);
  const keys = useRef(0);
  const [phase, setPhase] = useState<Phase>('pronto');
  const [hud, setHud] = useState({ left: RAIN_SECONDS, score: 0 });
  const [result, setResult] = useState<{ score: number; hits: number; fichas: number; record: boolean } | null>(null);
  useEffect(() => {
    const canvas = cv.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    let W = 0;
    let H = 0;
    const measure = () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      W = canvas.clientWidth / U;
      H = canvas.clientHeight / U;
      canvas.width = Math.round(W * U * dpr);
      canvas.height = Math.round(H * U * dpr);
      ctx.setTransform(U * dpr, 0, 0, U * dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
    };
    measure();
    const petImg = load(pet);
    const imgs = Object.fromEntries(Object.entries(DROP_ART).map(([k, id]) => [k, load(art(id))])) as Record<DropKind, HTMLImageElement>;
    const S = newRain(W);
    goal.current = null;
    let pops: { text: string; x: number; y: number; life: number; bad: boolean }[] = [];
    let face = 1;
    let walk = 0;
    const calm = reduced();
    // Meio pixel do desenho = 1 pixel da tela: anda liso sem borrar.
    const at = (n: number) => Math.round(n * U) / U;
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const ground = H - FEET;
      ctx.fillStyle = 'rgb(20 16 32 / 0.28)';
      ctx.fillRect(at(S.x - 15), ground - 2, 30, 3);
      ctx.fillRect(at(S.x - 17), ground - 1, 34, 1);
      if (ready(petImg)) {
        const w = petImg.naturalWidth;
        const hop = !calm && walk > 0 && Math.floor(walk / 12) % 2 ? 1 : 0;
        ctx.save();
        ctx.translate(at(S.x), ground - petImg.naturalHeight + 1 - hop);
        if (face < 0 !== flip) ctx.scale(-1, 1);
        ctx.drawImage(petImg, -Math.round(w / 2), 0);
        ctx.restore();
        // Tonto: estrelinhas rodando em cima da cabeça.
        if (S.dizzy) {
          ctx.fillStyle = '#ffd84a';
          for (let i = 0; i < 3; i++) {
            const a = (calm ? 0 : S.t * 7) + (i * Math.PI * 2) / 3;
            const x = Math.round(S.x + Math.cos(a) * 14);
            const y = Math.round(ground - petImg.naturalHeight - 4 + Math.sin(a) * 3);
            ctx.fillRect(x - 1, y, 3, 1);
            ctx.fillRect(x, y - 1, 1, 3);
          }
        }
      }
      for (const d of S.drops) {
        const i = imgs[d.kind];
        if (!ready(i)) continue;
        const x = at(d.x - i.naturalWidth / 2);
        const y = at(d.y - i.naturalHeight / 2);
        ctx.fillStyle = d.kind === 'estrela' ? 'rgb(255 234 121 / 0.5)' : 'rgb(255 255 255 / 0.4)';
        for (const [dx, h] of [[-5, 7], [0, 11], [5, 7]]) ctx.fillRect(at(d.x + dx), y - h - 3, 1, h);
        ctx.drawImage(i, x, y);
      }
      ctx.font = '600 11px "Pixelify Sans", monospace';
      ctx.textAlign = 'center';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.5;
      for (const p of pops) {
        ctx.strokeStyle = '#141020';
        ctx.fillStyle = p.bad ? '#ff8a8a' : '#fde047';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
      }
    };
    let raf = 0;
    let last = 0;
    let shown = '';
    const loop = (now: number) => {
      const dt = last ? Math.min(MAX_STEP, (now - last) / 1000) : 0;
      last = now;
      if (phase === 'jogando') {
        if (keys.current) goal.current = S.x + keys.current * 60;
        if (goal.current !== null) S.goal = goal.current;
        const x0 = S.x;
        const got = rainStep(S, dt, W, H - FEET);
        const dx = S.x - x0;
        if (Math.abs(dx) > 0.2) {
          face = Math.sign(dx);
          walk += Math.abs(dx);
        } else walk = 0;
        for (const k of got) {
          pops.push({ text: k === 'pedra' ? `AI! ${signed(RAIN_POINTS[k])}` : signed(RAIN_POINTS[k]), x: S.x, y: H - FEET - BODY.top - 12, life: 0.7, bad: k === 'pedra' });
          if (k === 'pedra') navigator.vibrate?.(40);
        }
        pops = pops.filter((p) => ((p.life -= dt), (p.y -= calm ? 0 : dt * 26), p.life > 0));
        const left = Math.max(0, Math.ceil(RAIN_SECONDS - S.t));
        if (`${left}:${S.score}` !== shown) {
          shown = `${left}:${S.score}`;
          setHud({ left, score: S.score });
        }
        if (S.t >= RAIN_SECONDS) {
          const r = onFinish(S.score, { chuva_limpa: S.hits ? 0 : S.score });
          setResult({ score: S.score, hits: S.hits, ...r });
          setPhase('fim');
          return;
        }
      }
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const resize = () => {
      measure();
      S.x = Math.min(S.x, W - BODY.half);
      draw();
    };
    const key = (e: KeyboardEvent) => {
      const dir = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0;
      if (!dir || phase !== 'jogando') return;
      e.preventDefault();
      if (e.type === 'keydown') keys.current = dir;
      else if (keys.current === dir) {
        keys.current = 0;
        goal.current = S.x;
      }
    };
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', key);
    return () => {
      keys.current = 0;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', key);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const drag = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && !e.buttons) return;
    goal.current = (e.clientX - e.currentTarget.getBoundingClientRect().left) / U;
  };
  return (
    <Fullscreen label="Chuva de petiscos" className="jn-game-fs" onClose={onClose}>
      <Top title="CHUVA DE PETISCOS" info={phase === 'jogando' ? `${hud.left} s · ${hud.score} pts` : `Recorde: ${record}`} onClose={onClose} />
      <div className="jn-game-stage jn-chuva" style={landscape('manha', { ground: 64, sky: 300 })} onPointerDown={drag} onPointerMove={drag}>
        <Px className="jn-cloud c1" src={art('e:nuvem1')} w={artW('e:nuvem1')} />
        <Px className="jn-cloud c3" src={art('e:nuvem3')} w={artW('e:nuvem3')} />
        <canvas ref={cv} className="jn-game-canvas" aria-label="Chuva de petiscos: arraste para os lados" />
        {phase === 'pronto' && (
          <Intro
            title="CHUVA DE PETISCOS"
            text={`${RAIN_SECONDS} segundos. Arraste o dedo para os lados e o pet acompanha. Biscoito e osso valem 1, coxinha 2 e estrela 5. A pedra tira 2 e deixa o pet tonto por um instante.`}
            onStart={() => {
              setHud({ left: RAIN_SECONDS, score: 0 });
              setPhase('jogando');
            }}
          />
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DA CHUVA"
            lines={`${result.score} ${result.score === 1 ? 'ponto' : 'pontos'} · ${result.hits ? `${result.hits} ${result.hits === 1 ? 'pedrada' : 'pedradas'}` : 'nenhuma pedrada'}`}
            fichas={result.fichas}
            record={result.record}
            zero={!result.score}
            onAgain={() => setPhase('pronto')}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}

// ---------- Pega o ratinho ----------

const CRITTER_ART: Record<Critter, [string, string]> = { rato: ['j:rato', 'j:ratoP'], queijo: ['j:ratoQ', 'j:ratoP'], ourico: ['j:ourico', 'j:ouricoB'] };
const critterArt = (h: Hole) => CRITTER_ART[h.kind][h.phase === 'fora' || (h.phase === 'desce' && h.kind !== 'ourico') ? 0 : 1];

/** A toca: o buraco, o bicho (que sai de dentro dele) e a borda da frente por cima. */
export function Toca({ hole }: { hole: Hole | null }) {
  const id = hole && critterArt(hole);
  return (
    <>
      <Px className="jn-toca-back" src={art('j:toca')} w={artW('j:toca')} />
      {hole && id && (
        <span className="jn-toca-win">
          <Px className={hole.phase === 'desce' ? 'down' : ''} src={art(id)} w={artW(id)} />
        </span>
      )}
      <Px className="jn-toca-front" src={art('j:tocaF')} w={artW('j:tocaF')} />
    </>
  );
}

export function Ratinho({ pet, width, record, onFinish, onClose }: { pet: string; width: number; record: number; onFinish: Finish; onClose: () => void }) {
  const game = useRef(newMice());
  const pops = useRef<{ id: number; hole: number; points: number; until: number }[]>([]);
  const seq = useRef(0);
  const [phase, setPhase] = useState<Phase>('pronto');
  const [, redraw] = useState(0);
  const [cheer, setCheer] = useState(0);
  const [result, setResult] = useState<{ score: number; caught: number; spikes: number; fichas: number; record: boolean } | null>(null);
  const S = game.current;
  const left = Math.max(0, Math.ceil(MOUSE_SECONDS - S.t));
  const tap = (i: number) => {
    if (phase !== 'jogando') return;
    const points = miceTap(S, i);
    if (points === null) return;
    pops.current = [...pops.current.filter((p) => p.hole !== i), { id: ++seq.current, hole: i, points, until: S.t + 0.7 }];
    if (points < 0) navigator.vibrate?.(40);
    else setCheer((n) => n + 1);
    redraw((n) => n + 1);
  };
  const tapRef = useRef(tap);
  tapRef.current = tap;
  useEffect(() => {
    if (phase !== 'jogando') return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      const s = game.current;
      const dt = last ? Math.min(MAX_STEP, (now - last) / 1000) : 0;
      last = now;
      const before = Math.ceil(MOUSE_SECONDS - s.t);
      let changed = miceStep(s, dt);
      if (pops.current.some((p) => p.until <= s.t)) {
        pops.current = pops.current.filter((p) => p.until > s.t);
        changed = true;
      }
      if (s.t >= MOUSE_SECONDS) {
        const r = onFinish(s.score, { ratinho_pegos: s.caught, ratinho_limpo: s.spikes ? 0 : s.caught });
        setResult({ score: s.score, caught: s.caught, spikes: s.spikes, ...r });
        setPhase('fim');
        return;
      }
      if (changed || Math.ceil(MOUSE_SECONDS - s.t) !== before) redraw((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // No teclado: 1 a 9, na ordem das tocas.
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= HOLES && !e.repeat) tapRef.current(n - 1);
    };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
    };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => {
    game.current = newMice();
    pops.current = [];
    setPhase('jogando');
  };
  return (
    <Fullscreen label="Pega o ratinho" className="jn-game-fs" onClose={onClose}>
      <Top title="PEGA O RATINHO" info={phase === 'jogando' ? `${left} s · ${S.score} pts` : `Recorde: ${record}`} onClose={onClose} />
      <div className="jn-game-stage jn-rato" style={landscape('manha', { ground: 190, sky: 260, x: '12%' })}>
        <Px className="jn-cloud c1" src={art('e:nuvem1')} w={artW('e:nuvem1')} />
        <Px className="jn-cloud c3" src={art('e:nuvem2')} w={artW('e:nuvem2')} />
        <span className="jn-rato-pet">
          <Shadow w={34} />
          <Px key={cheer} className={cheer ? 'hop' : ''} src={pet} w={width} />
        </span>
        <div className="jn-rato-field">
          {S.holes.map((h, i) => {
            const pop = pops.current.find((p) => p.hole === i);
            return (
              <button
                key={i}
                type="button"
                className="jn-toca"
                aria-label={`Toca ${i + 1}: ${h?.phase === 'fora' ? (h.kind === 'ourico' ? 'ouriço' : 'ratinho') : 'vazia'}`}
                onPointerDown={() => tap(i)}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && tap(i)}
              >
                <Toca hole={h} />
                {pop && (
                  <span key={pop.id} className={`jn-toca-pop jn-px${pop.points < 0 ? ' bad' : ''}`}>
                    {pop.points < 0 ? `AI! ${signed(pop.points)}` : signed(pop.points)}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {phase === 'pronto' && <Intro title="PEGA O RATINHO" text={`${MOUSE_SECONDS} segundos. Toque nos ratinhos que saem das tocas: cada um vale 1, e o que leva queijo vale 3. Não toque no ouriço: ele tira 2.`} onStart={start} />}
        {phase === 'fim' && result && (
          <Result
            title="FIM DE JOGO"
            lines={`${result.score} ${result.score === 1 ? 'ponto' : 'pontos'} · ${result.caught} ${result.caught === 1 ? 'ratinho' : 'ratinhos'}${result.spikes ? ` · ${result.spikes} ${result.spikes === 1 ? 'espetada' : 'espetadas'}` : ''}`}
            fichas={result.fichas}
            record={result.record}
            zero={!result.score}
            onAgain={() => setPhase('pronto')}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}
