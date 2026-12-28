/**
 * Jornada (N2.28, 28/12): Piano do pet. As contas ficam em `jornada/piano.ts` e o som em `jornada/som.ts`; aqui é só a tela.
 * O piano desce por fora do React (só o `transform`, a cada quadro); a tela redesenha a cada toque.
 */
import { useEffect, useRef, useState } from 'react';
import { Fullscreen } from '../ui';
import { art, artW } from '../jornada/imagens';
import { KEY_H, KEY_W, keySrc, LANE_W, laneSrc, NOTE_W, noteSrc } from '../jornada/arteJogos';
import { KEYS_PER_FICHA } from '../jornada/games';
import { LANES, newPiano, PIANO_CHANCES, pianoLane, pianoNote, pianoRow, pianoSpeed, pianoStep, pianoTap, SONGS, type PianoTap, type SongId } from '../jornada/piano';
import { playError, playNotes, wakeSound } from '../jornada/som';
import { landscape, Px, u } from './JornadaCena';
import { Watcher } from './JornadaCristais';
import { Intro, Result, Top, usePlayTime } from './JornadaJogoBase';

const MAX_STEP = 0.05;
const ICON: Record<SongId, string> = { brilha: 's:estrela', ode: 'e:sol', elise: 'o:flor' };
const NOTE_TONES: [string, string][] = [['#f0a818', '#ffe680'], ['#e8489a', '#ffb0dc'], ['#3a8ae8', '#a8dcff']];
const down = (pos: number) => `translateY(${u(pos * KEY_H)})`;
const keys = (n: number) => `${n} ${n === 1 ? 'tecla' : 'teclas'}`;

interface Props {
  pet: string;
  width: number;
  record: number;
  onFinish: (score: number, marks: Record<string, number>, seconds: number) => { fichas: number; record: boolean };
  onClose: () => void;
}

export function Piano({ pet, width, record, onFinish, onClose }: Props) {
  const [song, setSong] = useState<SongId>('brilha');
  const game = useRef(newPiano(song));
  const [phase, setPhase] = useState<'pronto' | 'jogando' | 'fim'>('pronto');
  const [note, setNote] = useState('');
  const [cheer, setCheer] = useState(0);
  /** Tecla vermelha por um instante, onde foi o erro. */
  const [bad, setBad] = useState<{ lane: number; row: number } | null>(null);
  const [, redraw] = useState(0);
  const [result, setResult] = useState<{ score: number; fichas: number; record: boolean } | null>(null);
  const time = usePlayTime();
  const board = useRef<HTMLDivElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const S = game.current;
  const total = S.song.notes.length;
  useEffect(() => () => window.clearTimeout(timer.current), []);

  /** Quantas linhas cabem na tela. */
  const view = () => {
    const el = board.current;
    return el ? el.clientHeight / ((el.clientWidth / (LANE_W * LANES)) * KEY_H) : Infinity;
  };

  const after = (r: PianoTap, at: { lane: number; row: number }) => {
    if (!r) return;
    const secs = time.tick();
    if (r === 'certo' || r === 'musica') {
      if (r === 'musica') {
        setCheer((n) => n + 1);
        setNote('Bravo! De novo, mais rápido');
      } else if (S.at % total === 5 || note.startsWith('Quase')) setNote('');
      return redraw((n) => n + 1);
    }
    playError();
    navigator.vibrate?.(60);
    setBad(at);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBad(null), 600);
    if (r === 'errou') return setNote('Quase! Siga na amarela');
    setResult({ score: S.at, ...onFinish(S.at, { piano_limpo: S.clean }, secs) });
    setPhase('fim');
  };

  const tap = (lane: number) => {
    if (phase !== 'jogando') return;
    const n = S.at;
    const r = pianoTap(S, lane, view());
    if (r === 'certo' || r === 'musica') {
      const { notes, beats, tail } = pianoNote(S, n);
      playNotes(notes);
      if (tail) playNotes([tail], 'piano', (beats - 0.5) / pianoSpeed(S, n));
    }
    after(r, { lane, row: pianoRow(S, n) });
  };
  const live = useRef({ tap, after });
  live.current = { tap, after };

  useEffect(() => {
    if (phase !== 'jogando') return;
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      const s = game.current;
      const n = s.at;
      const r = pianoStep(s, last ? Math.min(MAX_STEP, (now - last) / 1000) : 0);
      last = now;
      if (roll.current) roll.current.style.transform = down(s.pos);
      if (r) live.current.after(r, { lane: pianoLane(s, n), row: pianoRow(s, n) });
      if (r !== 'fim') raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // No teclado: 1 a 4, na ordem das colunas.
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= LANES && !e.repeat) live.current.tap(n - 1);
    };
    window.addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
    };
  }, [phase]);

  const start = () => {
    wakeSound();
    window.clearTimeout(timer.current);
    game.current = newPiano(song);
    time.start();
    setNote('');
    setBad(null);
    setPhase('jogando');
  };
  const playing = phase === 'jogando';
  const chance = S.misses < PIANO_CHANCES;
  // Só as teclas perto da tela: as 3 últimas tocadas e as próximas.
  const from = Math.max(0, S.at - 3);
  const shown = Array.from({ length: 14 }, (_, i) => from + i);
  const place = (lane: number, row: number) => ({ left: u(lane * LANE_W), bottom: u(row * KEY_H) });
  return (
    <Fullscreen label="Piano do pet" className="jn-game-fs" onClose={onClose}>
      <Top title="PIANO DO PET" info={playing ? keys(S.at) : `Recorde: ${record}`} sound onClose={onClose} />
      <div className="jn-game-stage jn-piano" style={landscape('noite', { ground: 86, sky: 340 })}>
        <div className="jn-piano-hud">
          {playing && (
            <>
              <span className={`jn-brilho-chance${chance ? '' : ' off'}`} role="img" aria-label={chance ? '1 segunda chance' : 'Sem segunda chance'}>
                <Px src={art('s:coracao')} w={artW('s:coracao')} />
              </span>
              <div className="jn-piano-song">
                <b role="status">{note || S.song.name}</b>
                <span className="bar">
                  <i style={{ width: `${((S.at % total) / total) * 100}%` }} />
                </span>
              </div>
            </>
          )}
        </div>
        <div className="jn-piano-board">
          <div ref={board} className="jn-piano-lanes" style={{ backgroundImage: `url(${laneSrc()})`, backgroundSize: `${u(LANE_W)} auto` }}>
            <div ref={roll} className="jn-piano-roll" style={{ transform: down(S.pos) }}>
              {shown.map((n) => (
                <Px key={n} src={keySrc(n < S.at ? 'certa' : n === S.at ? 'vez' : 'normal')} w={KEY_W} style={place(pianoLane(S, n), pianoRow(S, n))} />
              ))}
              {bad && <Px src={keySrc('erro')} w={KEY_W} style={place(bad.lane, bad.row)} />}
            </div>
            {Array.from({ length: LANES }, (_, i) => (
              <button key={i} type="button" className="jn-piano-lane" aria-label={`Coluna ${i + 1}${playing && pianoLane(S, S.at) === i ? ': tecla da vez' : ''}`} onPointerDown={() => tap(i)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && !e.repeat && tap(i)} />
            ))}
          </div>
        </div>
        {playing &&
          // As últimas notas tocadas sobem do pet.
          [2, 1, 0].filter((k) => S.at > k).map((k) => {
            const n = S.at - k;
            const kind = n % 4 ? 0 : 1;
            return <Px key={n} className="jn-piano-note" src={noteSrc(kind, ...NOTE_TONES[n % 3])} w={NOTE_W[kind]} style={{ left: `calc(50% + ${u([-64, 28, -50, 42, -58, 34][n % 6])})` }} />;
          })}
        <Watcher pet={pet} width={width} cheer={cheer} />
        <span className="jn-2048-tip">{playing && !S.at && <span>toque na tecla da patinha amarela</span>}</span>
        {phase === 'pronto' && (
          <Intro title="PIANO DO PET" text="Toque nas teclas escuras, sempre a de baixo primeiro. Cada uma é uma nota da música. O primeiro erro gasta o coração; o segundo acaba." onStart={start}>
            <div className="jn-piano-songs" role="radiogroup" aria-label="Música">
              {SONGS.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={song === s.id} className={song === s.id ? 'on' : ''} onClick={() => setSong(s.id)}>
                  <img alt="" src={art(ICON[s.id])} />
                  <span>
                    <b>{s.name}</b>
                    <small>{s.by}</small>
                  </span>
                  {song === s.id && <i aria-hidden>✓</i>}
                </button>
              ))}
            </div>
          </Intro>
        )}
        {phase === 'fim' && result && (
          <Result
            title="FIM DA MÚSICA"
            lines={`${S.song.name}: ${keys(result.score)}${S.clean ? ` · ${S.clean} ${S.clean === 1 ? 'volta' : 'voltas'} sem errar` : ''}`}
            fichas={result.fichas}
            record={result.record}
            why={result.score > 0 && result.score < KEYS_PER_FICHA ? `Sem fichas: é 1 a cada ${KEYS_PER_FICHA} teclas` : undefined}
            zero={!result.score}
            other={{ label: 'Outra música', go: () => setPhase('pronto') }}
            onAgain={start}
            onClose={onClose}
          />
        )}
      </div>
    </Fullscreen>
  );
}
