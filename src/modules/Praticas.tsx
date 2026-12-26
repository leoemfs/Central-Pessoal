import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { webUrl } from '../links';
import { useStore } from '../store';
import { addGratitude } from '../fecharDia';
import { askLike, markAsked, practiceKey, setLike, setLikeOff } from '../profile';
import {
  BREATH, breathRounds, GUIDED, linkedToMark, MED_DURATIONS, recommended, recordSession, setFeel, STRETCH, WARMUP, weekPractice, WORKOUTS, type NewSession, type Stretch,
} from '../practices';
import { INTERVALS, jogStats, KM_GOALS, pace, parseKm, phaseAt, WALK_GOALS, WALK_MODES, walkTitle } from '../walk';
import { slimRoute, trackKm, type Track } from '../gps';
import { RouteMap, useGps, type Gps, type GpsSignal } from './Caminho';
import type { PracticeSession, WalkPrefs } from '../types';
import { todayISO, uid } from '../utils';
import { ask, Chips, Fullscreen, Icon, keepOpenAfterBack, notify, Pill, Sheet, Toggle, type IconName } from '../ui';
import { stretchFigure } from '../bonecos';
import { amountText, homeWorkout } from '../treinos';
import { Boneco } from './Boneco';
import { setsDone, workoutById, workoutName } from '../fichas';
import { useTwoSides } from '../wide';
import { FichasCard, type FichaUi } from './Fichas';
import { HomeCard, HomeWorkouts } from './TreinoCasa';
import { CardScreen } from '../Cards';
import { FIRST_CLASS, POSES, poseVideoKey, SWITCH_SIDE, switchSide, YOGA, yogaCue } from '../yoga';
import { YogaCard } from './Yoga';
import { exerciseCue, nextSound, restCue, soundLabel, spoken, stretchCue, TEN_LEFT, tenLeft, type PracticeSound } from '../voz';

export type Practice =
  | { kind: 'med'; minutes: number }
  | { kind: 'guided'; id: string }
  | { kind: 'breath'; id: string }
  | { kind: 'stretch'; id: string }
  | { kind: 'workout'; id: string }
  | { kind: 'home'; id: string }
  | { kind: 'yoga'; id: string }
  | { kind: 'walk' };

/** Abre a prática de um hábito ligado ("meditacao", "alongamento:lombar"…). Gratidão não tem tela cheia. */
export function practiceFromLink(link: string, rec: ReturnType<typeof recommended>): Practice | 'gratidao' | null {
  const [t, s = ''] = link.split(':');
  if (t === 'meditacao') return GUIDED[s] ? { kind: 'guided', id: s } : { kind: 'med', minutes: 5 };
  if (t === 'respiracao') return { kind: 'breath', id: BREATH[s] ? s : rec.breath || '478' };
  if (t === 'alongamento') return { kind: 'stretch', id: STRETCH[s] ? s : rec.stretch || 'acordar' };
  if (t === 'treino') return { kind: 'workout', id: WORKOUTS[s] ? s : rec.workout || 'A' };
  if (t === 'caminhada') return { kind: 'walk' };
  if (t === 'yoga') return { kind: 'yoga', id: YOGA[s] ? s : FIRST_CLASS };
  if (t === 'gratidao') return 'gratidao';
  return null;
}

// ---------- Som ----------

/** M58: modo do som da prática aberta (começa no padrão de Configurações; o alto-falante muda só aquela vez). */
let mode: PracticeSound = 'voz';
const bellOn = () => mode !== 'silencio';

/** Fala um texto com a voz do celular, em português (interrompe a fala anterior). */
function say(text: string) {
  if (mode !== 'voz' || !text) return;
  try {
    const sy = window.speechSynthesis;
    if (!sy) return;
    sy.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'pt-BR';
    const v = sy.getVoices().find((x) => x.lang.replace('_', '-').toLowerCase() === 'pt-br') ?? sy.getVoices().find((x) => x.lang.toLowerCase().startsWith('pt'));
    if (v) u.voice = v;
    u.rate = 0.95;
    sy.speak(u);
  } catch {
    /* sem voz */
  }
}
function hush() {
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* ignora */
  }
}
let audio: AudioContext | null = null;
/** Sino suave gerado no aparelho (sem arquivo de som). */
function bell(soft = false) {
  if (!bellOn()) return;
  try {
    audio ??= new AudioContext();
    const t = audio.currentTime;
    for (const [f, v] of [[528, 0.2], [1056, 0.07], [792, 0.05]]) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(v * (soft ? 0.4 : 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + (soft ? 0.8 : 3));
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 3.2);
    }
  } catch {
    /* sem som */
  }
}

const mmss = (s: number) => {
  const x = Math.max(0, Math.ceil(s));
  return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
};
const minText = (m: number) => {
  const n = Math.max(1, Math.round(m));
  return `${n} ${n === 1 ? 'minuto' : 'minutos'}`;
};
const kg = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

/** Relógio que anda de meio em meio segundo, com pausa. Devolve os segundos passados. */
function useStopwatch() {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const [pauseAt, setPauseAt] = useState<number | null>(null);
  const [paused, setPaused] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(t);
  }, []);
  const elapsed = ((pauseAt ?? now) - start - paused) / 1000;
  const toggle = () => {
    if (pauseAt) {
      setPaused((p) => p + Date.now() - pauseAt);
      setPauseAt(null);
    } else setPauseAt(Date.now());
  };
  return { elapsed: Math.max(0, elapsed), isPaused: pauseAt !== null, toggle };
}

interface Done {
  title: string;
  lines: string;
  marked: string;
  sessionId: string;
  /** M53.0: pergunta "Gostou desta prática?" (chave e nome); null = não pergunta. */
  like: { key: string; title: string } | null;
}

/** Tela cheia de uma prática. Ao concluir, mostra o resumo e "Como você está agora?". */
export function PracticeScreen({ p: first, onClose: exit }: { p: Practice; onClose: () => void }) {
  const { data, update } = useStore();
  /** M35.1: o alongamento que vem depois da caminhada, na mesma tela. */
  const [after, setAfter] = useState<Practice | null>(null);
  const p = after ?? first;
  /** Caminhada em andamento ou ainda não salva: sair (X, voltar ou Descartar) pergunta antes. */
  const unsaved = useRef(false);
  async function onClose() {
    if (!unsaved.current) return exit();
    keepOpenAfterBack();
    if (await ask('Sair sem salvar?', { text: 'O tempo desta caminhada não fica guardado.', yes: 'Sair sem salvar', no: 'Voltar' })) exit();
  }
  const [done, setDone] = useState<Done | null>(null);
  const [feel, setFeelState] = useState<PracticeSession['feel']>(null);
  const [liked, setLiked] = useState<'sim' | 'nao' | null>(null);
  const [sound, setSound] = useState<PracticeSound>(() => (mode = data.settings.practiceSound));
  useEffect(() => hush, []);
  const mind = p.kind === 'med' || p.kind === 'guided' || p.kind === 'breath';

  function finish(s: NewSession, title: string, lines: string) {
    const id = uid();
    const marked = linkedToMark(data.habits, s.type, s.sub, todayISO()).map((h) => h.name).join(', ');
    update(recordSession({ ...s, id }));
    // Só práticas do app: a ficha montada pela pessoa não é perguntada.
    const key = practiceKey(s.type, s.sub);
    const own = s.type === 'treino' && !WORKOUTS[s.sub];
    const like = !own && askLike(data.profile, key) ? { key, title: s.type === 'treino' && s.sub === 'casa' ? 'Treino em casa' : s.title } : null;
    if (like) update(markAsked(key));
    setDone({ title, lines, marked, sessionId: id, like });
  }
  function toggleSound() {
    const n = nextSound(sound);
    mode = n;
    if (n !== 'voz') hush();
    setSound(n);
    notify(soundLabel(n), 'Só nesta prática. O padrão fica em Configurações › Ajustes dos módulos.');
  }

  let screen: ReactNode;
  if (done) {
    screen = (
      <>
        <div className="pr-body">
          <span className="pr-label">Sessão concluída</span>
          <h2>{done.title}</h2>
          <p className="muted">{done.lines}</p>
          {done.marked && (
            <Pill tone="green">
              <Icon name="check" size={14} /> Marcado em Corpo e mente: {done.marked}
            </Pill>
          )}
          <div className="field pr-feel">
            <span className="field-label">Como você está agora?</span>
            <Chips
              label="Como você está agora?"
              value={feel}
              onChange={(v) => {
                setFeelState(v);
                update(setFeel(done.sessionId, v));
              }}
              options={[
                { value: 'calmo', label: mind ? 'Mais calmo(a)' : 'Bem' },
                { value: 'igual', label: 'Igual' },
                { value: 'agitado', label: mind ? 'Ainda agitado(a)' : 'Cansado(a)' },
              ]}
            />
          </div>
          {done.like && (
            <>
              <div className="field pr-feel">
                <span className="field-label">Gostou desta prática?</span>
                <Chips
                  label="Gostou desta prática?"
                  value={liked}
                  onChange={(v) => {
                    const next = liked === v ? null : v;
                    setLiked(next);
                    update(setLike(done.like!.key, next && next === 'sim', done.like!.title));
                  }}
                  options={[
                    { value: 'sim', label: '👍 Gostei' },
                    { value: 'nao', label: '👎 Não é para mim' },
                  ]}
                />
              </div>
              {liked === null ? (
                <button
                  type="button"
                  className="link small"
                  onClick={() => {
                    update(setLikeOff(true));
                    setDone({ ...done, like: null });
                    notify('Certo, não pergunto mais', 'Para voltar atrás: Você › O que o app sabe sobre você.');
                  }}
                >
                  Não perguntar mais
                </button>
              ) : (
                <p className="muted small">{liked === 'sim' ? 'O app vai indicar de novo.' : 'O app não vai mais sugerir esta prática.'}</p>
              )}
            </>
          )}
        </div>
        <div className="pr-foot">
          <button type="button" className="btn primary" onClick={onClose}>
            Concluir
          </button>
        </div>
      </>
    );
  } else if (p.kind === 'med' || p.kind === 'guided') screen = <Meditate p={p} finish={finish} onCancel={onClose} />;
  else if (p.kind === 'breath') screen = <Breathe id={p.id} finish={finish} onCancel={onClose} />;
  else if (p.kind === 'stretch') screen = <StretchRun id={p.id} finish={finish} onCancel={onClose} />;
  else if (p.kind === 'workout') screen = <WorkoutRun id={p.id} finish={finish} onCancel={onClose} />;
  else if (p.kind === 'home') screen = <HomeRun id={p.id} finish={finish} onCancel={onClose} />;
  else if (p.kind === 'yoga') screen = <YogaRun id={p.id} finish={finish} onCancel={onClose} />;
  else {
    screen = (
      <Walk
        finish={finish}
        onCancel={onClose}
        unsaved={unsaved}
        onStretch={(s) => {
          update(recordSession(s));
          notify('Caminhada salva', 'Agora, o alongamento.');
          setAfter({ kind: 'stretch', id: 'depois-caminhada' });
        }}
      />
    );
  }

  return (
    <Fullscreen onClose={onClose} label="Prática" className={`practice${mind ? ' mind' : ''}`}>
      {!done && (
        <div className="pr-top">
          <button type="button" className="pr-round" onClick={onClose} aria-label="Sair sem salvar">
            <Icon name="x" />
          </button>
          <button type="button" className="pr-round" onClick={toggleSound} aria-label={`Som: ${soundLabel(sound)}. Tocar para trocar`}>
            <Icon name={sound === 'voz' ? 'volume' : 'bell'} size={18} />
            {sound === 'silencio' && <span className="pr-mute" aria-hidden="true" />}
          </button>
        </div>
      )}
      {screen}
    </Fullscreen>
  );
}

type RunProps = { finish: (s: NewSession, title: string, lines: string) => void; onCancel: () => void };

function Meditate({ p, finish, onCancel }: RunProps & { p: Extract<Practice, { kind: 'med' | 'guided' }> }) {
  const g = p.kind === 'guided' ? GUIDED[p.id] : null;
  const total = (g ? g.minutes : p.kind === 'med' ? p.minutes : 5) * 60;
  const sw = useStopwatch();
  const ended = useRef(false);
  const step = g ? Math.min(g.steps.length - 1, Math.floor(sw.elapsed / (total / g.steps.length))) : 0;
  useEffect(() => bell(), []);
  useEffect(() => {
    say(spoken(g ? g.steps[step] : 'Respire no seu ritmo. Se a mente fugir, volte com gentileza.'));
  }, [step]);
  function end(full: boolean) {
    if (ended.current) return;
    ended.current = true;
    bell();
    say('Fim da meditação.');
    if (!full && sw.elapsed < 30) return onCancel();
    finish({ type: 'meditacao', sub: g ? (p as { id: string }).id : '', title: g ? g.title : 'Meditação', minutes: sw.elapsed / 60 }, g ? g.title : 'Meditação', `${minText(sw.elapsed / 60)}. ${full ? 'Você ficou até o fim.' : 'Cada minuto conta.'}`);
  }
  useEffect(() => {
    if (sw.elapsed >= total) end(true);
  });
  return (
    <>
      <div className="pr-body">
        <span className="pr-label">{g ? 'Meditação guiada' : 'Meditação'}</span>
        <h2>{g ? g.title : `${Math.round(total / 60)} minutos`}</h2>
        <div className={`orb calm pr-fig${sw.isPaused ? ' paused' : ''}`}>
          <i />
          <b className="tabular">{mmss(total - sw.elapsed)}</b>
        </div>
        <p className="pr-guide" key={step}>
          {g ? g.steps[step] : 'Respire no seu ritmo. Se a mente fugir, volte com gentileza.'}
        </p>
      </div>
      <div className="pr-foot">
        <button type="button" className="btn" onClick={sw.toggle}>
          <Icon name={sw.isPaused ? 'right' : 'timer'} size={18} /> {sw.isPaused ? 'Continuar' : 'Pausar'}
        </button>
        <button type="button" className="btn ghost" onClick={() => end(false)}>
          Terminar agora
        </button>
      </div>
    </>
  );
}

function Breathe({ id, finish, onCancel }: RunProps & { id: string }) {
  const b = BREATH[id];
  const rounds = breathRounds(b);
  const [pos, setPos] = useState({ round: 0, phase: -1, left: 3 });
  const start = useRef(Date.now());
  const finished = useRef(false);
  function end(complete: number) {
    if (finished.current) return;
    finished.current = true;
    bell();
    if (complete >= 1) say('Muito bem. Respiração concluída.');
    if (complete < 1) return onCancel();
    finish({ type: 'respiracao', sub: id, title: b.title, minutes: (Date.now() - start.current) / 60000 }, b.title, `${complete} ${complete === 1 ? 'ciclo completo' : 'ciclos completos'}.`);
  }
  useEffect(() => {
    const t = window.setInterval(() => {
      setPos((cur) => {
        if (cur.left > 1) return { ...cur, left: cur.left - 1 };
        let { round, phase } = cur;
        phase++;
        if (phase >= b.phases.length) {
          phase = 0;
          round++;
        }
        if (round >= rounds) return { round, phase: -2, left: 0 };
        return { round, phase, left: b.phases[phase][1] };
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [b, rounds]);
  useEffect(() => {
    if (pos.phase === -2) end(rounds);
  });
  const ph = pos.phase >= 0 ? b.phases[pos.phase] : null;
  const phKey = `${pos.round}-${pos.phase}`;
  useEffect(() => {
    if (pos.phase === -1) say('Prepare-se.');
    else if (ph) say(ph[0]);
  }, [phKey]);
  const scale = ph ? (ph[2] ? 1 : 0.62) : 0.62;
  const dur = ph && (ph[0] === 'Inspire' || ph[0] === 'Expire') ? ph[1] : 0.4;
  return (
    <>
      <div className="pr-body">
        <span className="pr-label">Respiração</span>
        <h2>{b.title}</h2>
        <div className="orb pr-fig">
          <i style={{ transform: `scale(${scale})`, transitionDuration: `${dur}s` } as CSSProperties} />
          <b>{ph ? ph[0] : 'Prepare-se'}</b>
        </div>
        <p className="pr-count pr-in-orb tabular">{pos.left > 0 ? pos.left : ''}</p>
        <span className="muted small">{pos.phase >= 0 ? `Ciclo ${Math.min(rounds, pos.round + 1)} de ${rounds}` : 'Começa em instantes'}</span>
      </div>
      <div className="pr-foot">
        <button type="button" className="btn ghost" onClick={() => end(pos.round)}>
          Terminar
        </button>
      </div>
    </>
  );
}

function StretchRun({ id, finish }: RunProps & { id: string }) {
  const x = STRETCH[id];
  return (
    <MovesRun
      x={x}
      label={`Alongamento · ${x.title}`}
      endCue="Alongamento concluído. O corpo agradece."
      onEnd={(minutes) => finish({ type: 'alongamento', sub: id, title: `Alongamento · ${x.title}`, minutes }, x.title, `${x.moves.length} movimentos. O corpo agradece.`)}
    />
  );
}

/** Um movimento por vez, com boneco e tempo: alongamentos e o aquecimento da caminhada. */
function MovesRun({ x, label, endCue, onEnd, onSkipAll }: { x: Stretch; label: string; endCue: string; onEnd: (minutes: number) => void; onSkipAll?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(x.moves[0][1]);
  const [paused, setPaused] = useState(false);
  const start = useRef(Date.now());
  const ended = useRef(false);
  function go(n: number) {
    if (n >= x.moves.length) {
      if (ended.current) return;
      ended.current = true;
      bell();
      say(endCue);
      onEnd((Date.now() - start.current) / 60000);
      return;
    }
    if (n > 0) bell(true);
    setIdx(n);
    setLeft(x.moves[n][1]);
  }
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, idx]);
  useEffect(() => {
    if (left <= 0) go(idx + 1);
  });
  useEffect(() => {
    if (!paused && tenLeft(x.moves[idx][1], left)) say(TEN_LEFT);
  }, [left]);
  useEffect(() => {
    say(stretchCue(x.moves[idx][0], x.moves[idx][2]));
  }, [idx]);
  const m = x.moves[idx];
  const pct = ((m[1] - left) / m[1]) * 100;
  return (
    <>
      <div className="pr-body">
        <span className="pr-label">{label}</span>
        <div className="pr-dots" aria-label={`Movimento ${idx + 1} de ${x.moves.length}`}>
          {x.moves.map((_, i) => (
            <i key={i} className={i <= idx ? 'on' : ''} />
          ))}
        </div>
        <h2>{m[0]}</h2>
        <Boneco fig={stretchFigure(m[0])} label={m[0]} slow play={!paused} className="pr-boneco pr-fig" />
        <div className="ring-timer small" style={{ '--p': pct } as CSSProperties}>
          <div>
            <span className="pr-clock tabular">{Math.max(0, left)}</span>
            <span className="muted small">segundos</span>
          </div>
        </div>
        <p className="pr-guide">{m[2]}</p>
        <span className="muted small">{x.moves[idx + 1] ? `Depois: ${x.moves[idx + 1][0]}` : 'Último movimento'}</span>
        {onSkipAll && (
          <button type="button" className="link" onClick={onSkipAll}>
            Pular aquecimento
          </button>
        )}
      </div>
      <div className="pr-foot">
        <button type="button" className="btn" onClick={() => idx > 0 && go(idx - 1)} disabled={idx === 0}>
          Voltar
        </button>
        <button type="button" className="btn" onClick={() => setPaused(!paused)}>
          {paused ? 'Continuar' : 'Pausar'}
        </button>
        <button type="button" className="btn" onClick={() => go(idx + 1)}>
          Pular
        </button>
      </div>
    </>
  );
}

/** M57: aula de yoga guiada, igual aos alongamentos: uma postura por vez, com respiração, apoio e vídeo. */
function YogaRun({ id, finish }: RunProps & { id: string }) {
  const { data } = useStore();
  const x = YOGA[id];
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(x.moves[0][1]);
  const [paused, setPaused] = useState(false);
  const start = useRef(Date.now());
  const ended = useRef(false);
  function go(n: number) {
    if (n >= x.moves.length) {
      if (ended.current) return;
      ended.current = true;
      bell();
      say('Aula concluída. Namastê.');
      finish({ type: 'yoga', sub: id, title: `Yoga · ${x.title}`, minutes: (Date.now() - start.current) / 60000 }, x.title, `${x.moves.length} posturas. Bom trabalho!`);
      return;
    }
    if (n > 0) bell(true);
    setIdx(n);
    setLeft(x.moves[n][1]);
  }
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, idx]);
  useEffect(() => {
    if (left <= 0) go(idx + 1);
  });
  const [poseId, total] = x.moves[idx];
  const p = POSES[poseId];
  useEffect(() => {
    if (paused) return;
    if (switchSide(p, total, left)) {
      bell(true);
      say(SWITCH_SIDE);
    } else if (tenLeft(total, left)) say(TEN_LEFT);
  }, [left]);
  useEffect(() => {
    say(yogaCue(p));
  }, [idx]);
  const video = webUrl(data.exerciseVideos[poseVideoKey(poseId)]);
  const pct = ((total - left) / total) * 100;
  const next = x.moves[idx + 1];
  return (
    <>
      <div className="pr-body">
        <span className="pr-label">Yoga · {x.title}</span>
        <div className="pr-dots" aria-label={`Postura ${idx + 1} de ${x.moves.length}`}>
          {x.moves.map((_, i) => (
            <i key={i} className={i <= idx ? 'on' : ''} />
          ))}
        </div>
        <h2>{p.name}</h2>
        <Boneco fig={p.fig} label={p.name} slow play={!paused} className="pr-boneco pr-fig" />
        <div className="ring-timer small" style={{ '--p': pct } as CSSProperties}>
          <div>
            <span className="pr-clock tabular">{mmss(Math.max(0, left))}</span>
            <span className="muted small">{p.sides ? (left > total / 2 ? '1º lado' : '2º lado') : 'tempo'}</span>
          </div>
        </div>
        <p className="pr-guide">{p.how}</p>
        <p className="yoga-tip">
          <strong>Respiração:</strong> {p.breath}
        </p>
        <p className="yoga-tip">
          <strong>Apoio:</strong> {p.support}
        </p>
        {video && (
          <a className="link" href={video} target="_blank" rel="noreferrer">
            Ver vídeo
          </a>
        )}
        <span className="muted small">{next ? `Depois: ${POSES[next[0]].name}` : 'Última postura'}</span>
      </div>
      <div className="pr-foot">
        <button type="button" className="btn" onClick={() => idx > 0 && go(idx - 1)} disabled={idx === 0}>
          Voltar
        </button>
        <button type="button" className="btn" onClick={() => setPaused(!paused)}>
          {paused ? 'Continuar' : 'Pausar'}
        </button>
        <button type="button" className="btn" onClick={() => go(idx + 1)}>
          Pular
        </button>
      </div>
    </>
  );
}

function WorkoutRun({ id, finish, onCancel }: RunProps & { id: string }) {
  const { data } = useStore();
  // A ficha fica como estava ao começar, mesmo que mude em outro aparelho durante o treino.
  const [w] = useState(() => workoutById(data, id) ?? WORKOUTS.A);
  const [loads, setLoads] = useState<Record<string, number>>(() => Object.fromEntries(w.ex.map((e) => [e[0], data.lastLoads[e[0]] ?? e[3]])));
  const [sets, setSets] = useState<Set<string>>(new Set());
  const [rest, setRest] = useState<{ left: number; total: number } | null>(null);
  /** E79: as séries de antes do "Fiz tudo", para o Desfazer. */
  const [before, setBefore] = useState<Set<string> | null>(null);
  const start = useRef(Date.now());
  const two = useTwoSides();
  const prog = setsDone(w.ex, sets);
  useEffect(() => {
    if (!rest) return;
    const t = window.setTimeout(() => {
      if (rest.left <= 1) {
        setRest(null);
        bell(true);
        notify('Descanso terminado', 'Próxima série!');
      } else setRest({ ...rest, left: rest.left - 1 });
    }, 1000);
    return () => window.clearTimeout(t);
  }, [rest]);
  function toggleSet(k: string) {
    const next = new Set(sets);
    if (next.has(k)) next.delete(k);
    else {
      next.add(k);
      setRest({ left: w.rest, total: w.rest });
    }
    setSets(next);
  }
  /** Todas as séries de uma vez, sem descanso; quem não fez alguma, desmarca. */
  function all() {
    setRest(null);
    setBefore(before ? null : sets);
    setSets(before ?? new Set(w.ex.flatMap((e, i) => Array.from({ length: e[1] }, (_, s) => `${i}:${s}`))));
  }
  function end() {
    if (!sets.size) return onCancel();
    // "Fiz tudo" logo ao abrir: o treino foi longe do app, então o tempo da tela não vale.
    const minutes = (Date.now() - start.current) / 60000;
    let volume = 0;
    const used: Record<string, number> = {};
    for (const k of sets) {
      const e = w.ex[Number(k.split(':')[0])];
      if (e[3]) {
        volume += loads[e[0]] * e[2];
        used[e[0]] = loads[e[0]];
      }
    }
    const n = sets.size;
    finish(
      { type: 'treino', sub: id, title: workoutName(w), minutes: before && minutes < 5 ? null : minutes, sets: n, volume: volume || null, loads: used },
      workoutName(w),
      `${n} ${n === 1 ? 'série' : 'séries'}${volume ? ` · ${volume.toLocaleString('pt-BR')} kg levantados no total` : ''}. As cargas ficam guardadas para a próxima vez.`,
    );
  }
  return (
    <>
      <div className="pr-scroll fs-lados">
        <div className="fs-lado">
          <span className="pr-label left">{w.sub ? w.title : 'Sua ficha'}</span>
          <h2 className="left">{w.sub || w.title}</h2>
          {w.ex.map((e, i) => {
            const prev = data.lastLoads[e[0]];
            return (
              <div key={e[0]} className="ex-card ex-run">
                <div className="ex-top">
                  <strong>{e[0]}</strong>
                  <span className="muted small tabular">
                    {e[1]} × {e[2]}
                    {two && e[3] > 0 && (prev != null ? ` · última vez: ${kg(prev)} kg` : ' · primeira vez')}
                  </span>
                </div>
                {e[3] > 0 && (
                  <div className="ex-load">
                    <button type="button" aria-label={`Menos carga em ${e[0]}`} onClick={() => setLoads({ ...loads, [e[0]]: Math.max(0, loads[e[0]] - 2.5) })}>
                      −
                    </button>
                    <b className="tabular">{kg(loads[e[0]])} kg</b>
                    <button type="button" aria-label={`Mais carga em ${e[0]}`} onClick={() => setLoads({ ...loads, [e[0]]: loads[e[0]] + 2.5 })}>
                      +
                    </button>
                    {!two && <span className="muted small">{prev != null ? `Última vez: ${kg(prev)} kg` : 'Primeira vez com esta carga'}</span>}
                  </div>
                )}
                <div className="ex-sets">
                  {Array.from({ length: e[1] }, (_, s) => {
                    const k = `${i}:${s}`;
                    const on = sets.has(k);
                    return (
                      <button key={k} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => toggleSet(k)}>
                        {on && <Icon name="check" size={14} />} Série {s + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        {two && (
          <div className="fs-lado ex-side">
            <span className="pr-label">{rest ? 'Descanso' : 'Séries feitas'}</span>
            <div className="ring-timer" role={rest ? 'timer' : undefined} style={{ '--p': rest ? ((rest.total - rest.left) / rest.total) * 100 : (prog.done / prog.total) * 100 } as CSSProperties}>
              <div>
                <span className="pr-clock tabular">{rest ? mmss(rest.left) : `${prog.done}/${prog.total}`}</span>
              </div>
            </div>
            {/* Sem descanso, os botões só guardam o lugar: o círculo não pula. */}
            <div className="ex-side-acts" style={{ visibility: rest ? undefined : 'hidden' }}>
              <button type="button" className="btn" onClick={() => rest && setRest({ left: rest.left + 15, total: rest.total + 15 })}>
                +15 s
              </button>
              <button type="button" className="btn" onClick={() => setRest(null)}>
                Pular
              </button>
            </div>
            <p className="muted">
              {!prog.next
                ? 'Todas as séries feitas.'
                : !prog.done
                  ? `Marque cada série ao terminar. O descanso de ${w.rest} s começa sozinho.`
                  : `${rest ? `${prog.done} de ${prog.total} séries · a` : 'A'} seguir: ${prog.next}`}
            </p>
          </div>
        )}
      </div>
      {rest && !two && (
        <div className="ex-rest" role="timer">
          <div className="grow">
            <span className="muted small">Descanso</span>
            <div className="progress">
              <div className="green" style={{ width: `${(rest.left / rest.total) * 100}%` }} />
            </div>
          </div>
          <strong className="tabular">{mmss(rest.left)}</strong>
          <button type="button" className="btn small" onClick={() => setRest({ left: rest.left + 15, total: rest.total + 15 })}>
            +15 s
          </button>
          <button type="button" className="btn small" onClick={() => setRest(null)}>
            Pular
          </button>
        </div>
      )}
      <div className="pr-foot">
        <button type="button" className="btn" onClick={all} aria-label={before ? 'Desfazer o Fiz tudo' : 'Fiz tudo: marcar todas as séries'}>
          {before ? 'Desfazer' : <><Icon name="check" size={16} /> Fiz tudo</>}
        </button>
        <button type="button" className="btn primary" onClick={end}>
          Terminar treino
        </button>
      </div>
    </>
  );
}

// ---------- Caminhada e corrida (M35.1) ----------

const vibrate = (pattern: number | number[]) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* sem vibração */
  }
};

/** Mantém a tela acesa enquanto `on`. O navegador solta ao trocar de app; ao voltar, pede de novo. Devolve se está acesa. */
function useAwake(on: boolean): boolean {
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (!on || !navigator.wakeLock) return;
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const hold = async () => {
      if (gone || document.visibilityState !== 'visible' || (lock && !lock.released)) return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (gone) return void next.release();
        lock = next;
        setAwake(true);
        next.addEventListener('release', () => !gone && setAwake(false));
      } catch {
        /* bateria fraca ou sem permissão: segue sem */
      }
    };
    void hold();
    document.addEventListener('visibilitychange', hold);
    return () => {
      gone = true;
      document.removeEventListener('visibilitychange', hold);
      void lock?.release();
      setAwake(false);
    };
  }, [on]);
  return awake;
}

type WalkProps = RunProps & { unsaved: RefObject<boolean>; onStretch: (s: NewSession) => void };

/** Preparar → aquecer (opcional) → 3, 2, 1 → caminhar → resumo. Nada conta antes do 3, 2, 1. */
function Walk({ finish, onCancel, unsaved, onStretch }: WalkProps) {
  const { data, update } = useStore();
  const [prefs, setPrefs] = useState<WalkPrefs>(data.settings.walkPrefs);
  const [step, setStep] = useState<'prep' | 'warm' | 'count' | 'run' | 'done'>('prep');
  const [seconds, setSeconds] = useState(0);
  const awake = useAwake(step === 'warm' || step === 'count' || step === 'run');
  /** Liga já na tela Preparar: pede a permissão ali e chega ao Começar com sinal. */
  const gps = useGps(prefs.gps && step !== 'done');
  useEffect(() => {
    unsaved.current = step === 'run' || step === 'done';
    return () => {
      unsaved.current = false;
    };
  }, [step, unsaved]);

  function begin() {
    update((d) => ({ ...d, settings: { ...d.settings, walkPrefs: prefs } }));
    setStep(prefs.warmup ? 'warm' : 'count');
  }
  function stop(s: number) {
    gps.hold();
    if (s < 30) {
      unsaved.current = false;
      notify('Caminhada não salva', 'Durou menos de 30 segundos.');
      return onCancel();
    }
    setSeconds(s);
    setStep('done');
  }

  if (step === 'prep') return <WalkPrep prefs={prefs} signal={gps.signal} onChange={setPrefs} onStart={begin} />;
  if (step === 'warm') return <MovesRun x={WARMUP} label="Aquecimento" endCue="Aquecimento concluído." onEnd={() => setStep('count')} onSkipAll={() => setStep('count')} />;
  if (step === 'count') return <WalkCount onEnd={() => setStep('run')} />;
  if (step === 'run') return <WalkRun prefs={prefs} awake={awake} gps={gps} onStop={stop} />;
  return (
    <WalkDone
      prefs={prefs}
      seconds={seconds}
      track={prefs.gps ? gps.track : null}
      onCancel={onCancel}
      onSave={(s, lines) => {
        unsaved.current = false;
        finish(s, s.title, lines);
      }}
      onStretch={(s) => {
        unsaved.current = false;
        onStretch(s);
      }}
    />
  );
}

const kmLabel = (n: number, digits = 2) => n.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const SIGNAL: Record<GpsSignal, string> = {
  bom: 'GPS com bom sinal',
  fraco: 'Sinal de GPS fraco',
  procurando: 'Procurando o sinal de GPS…',
  negado: 'Sem acesso à localização',
};
function Signal({ signal, extra = '' }: { signal: GpsSignal; extra?: string }) {
  return (
    <p className={`walk-gps ${signal} muted small`} role="status">
      <i aria-hidden="true" />
      <span>
        {SIGNAL[signal]}
        {extra}
      </span>
    </p>
  );
}

function WalkPrep({ prefs, signal, onChange, onStart }: { prefs: WalkPrefs; signal: GpsSignal; onChange: (p: WalkPrefs) => void; onStart: () => void }) {
  const { data } = useStore();
  const care = data.profile.limits.some((l) => l === 'joelho' || l === 'costas');
  const set = (x: Partial<WalkPrefs>) => onChange({ ...prefs, ...x });
  return (
    <>
      <div className="pr-scroll fs-lados">
        <div className="fs-lado">
          <span className="pr-label left">Preparar</span>
          <h2 className="left">Como vai ser hoje?</h2>
          <div className="walk-modes" role="radiogroup" aria-label="Modo">
            {WALK_MODES.map((m) => (
              <button key={m.value} type="button" role="radio" aria-checked={prefs.mode === m.value} className={prefs.mode === m.value ? 'on' : ''} onClick={() => set({ mode: m.value })}>
                <span aria-hidden="true">{m.emoji}</span>
                {m.label}
              </button>
            ))}
          </div>
          {prefs.mode === 'trote' && (
            <div className="ex-card">
              <div>
                <strong>Intervalo</strong>
                <div className="muted small">Minutos caminhando + trotando, repetindo</div>
              </div>
              <Chips
                label="Intervalo"
                value={`${prefs.walk}+${prefs.jog}`}
                onChange={(v) => {
                  const [walk, jog] = v.split('+').map(Number);
                  set({ walk, jog });
                }}
                options={INTERVALS.map(([w, j]) => ({ value: `${w}+${j}`, label: `${w} + ${j} min` }))}
              />
            </div>
          )}
          <div className="field">
            <span className="field-label">Meta (opcional)</span>
            <Chips
              label="Meta"
              value={prefs.goalKm ? `${prefs.goalKm} km` : `${prefs.goal} min`}
              onChange={(v) => {
                const n = parseInt(v, 10);
                set(v.endsWith('km') ? { goal: 0, goalKm: n } : { goal: n, goalKm: 0 });
              }}
              options={[...WALK_GOALS.map((g) => ({ value: `${g} min`, label: g ? `${g} min` : 'Sem meta' })), ...(prefs.gps ? KM_GOALS : []).map((g) => ({ value: `${g} km`, label: `${g} km` }))]}
            />
          </div>
        </div>
        <div className="fs-lado fs-desce">
          <div className="ex-card">
            <div className="toggle-row">
              <span>
                <strong>Medir com GPS</strong>
                <span className="muted small">Km e ritmo, com a tela acesa. Na esteira, deixe desligado.</span>
              </span>
              <Toggle label="Medir com GPS" checked={prefs.gps} onChange={(on) => set({ gps: on, goalKm: 0 })} />
            </div>
            {prefs.gps && (
              <>
                <Signal signal={signal} extra={signal === 'negado' ? '. Permita nas configurações do navegador, ou siga sem GPS.' : ''} />
                <div className="toggle-row">
                  <span>
                    <strong>Guardar o caminho</strong>
                    <span className="muted small">{prefs.saveRoute ? 'O desenho fica salvo com a caminhada e vai no backup.' : 'Você vê o desenho no fim, mas só os km ficam salvos.'}</span>
                  </span>
                  <Toggle label="Guardar o caminho" checked={prefs.saveRoute} onChange={(saveRoute) => set({ saveRoute })} />
                </div>
              </>
            )}
          </div>
          <div className="ex-card">
            <div className="toggle-row">
              <span>
                <strong>Aquecer antes ({WARMUP.minutes} min)</strong>
                <span className="muted small">Movimentos leves, sem ficar parado(a)</span>
              </span>
              <Toggle label="Aquecer antes" checked={prefs.warmup} onChange={(warmup) => set({ warmup })} />
            </div>
          </div>
          {care && <p className="muted small">Respeite seus limites; na dúvida, fale com um profissional.</p>}
        </div>
      </div>
      <div className="pr-foot">
        <button type="button" className="btn primary" onClick={onStart}>
          {prefs.warmup ? 'Aquecer e começar' : 'Começar'}
        </button>
      </div>
    </>
  );
}

function WalkCount({ onEnd }: { onEnd: () => void }) {
  const [n, setN] = useState(3);
  useEffect(() => {
    vibrate(80);
    say(String(n));
    const t = window.setTimeout(() => (n > 1 ? setN(n - 1) : onEnd()), 1000);
    return () => window.clearTimeout(t);
  }, [n]);
  return (
    <div className="pr-body">
      <span className="pr-label">Prepare-se</span>
      <strong key={n} className="walk-count tabular" role="timer" aria-live="assertive">
        {n}
      </strong>
      <p className="muted small">Deixe o app aberto enquanto caminha.</p>
    </div>
  );
}

function WalkRun({ prefs, awake, gps, onStop }: { prefs: WalkPrefs; awake: boolean; gps: Gps; onStop: (seconds: number) => void }) {
  const sw = useStopwatch();
  const trot = prefs.mode === 'trote';
  const ph = trot ? phaseAt(sw.elapsed, prefs.walk, prefs.jog) : null;
  const km = gps.track.meters / 1000;
  const goalText = prefs.goalKm ? `${prefs.goalKm} km` : prefs.goal ? `${prefs.goal} min` : '';
  const part = prefs.goalKm ? km / prefs.goalKm : prefs.goal ? sw.elapsed / (prefs.goal * 60) : 0;
  const reached = part >= 1;
  useEffect(() => gps.start(), []);
  function pause() {
    if (sw.isPaused) gps.start();
    else gps.hold();
    sw.toggle();
  }
  useEffect(() => {
    vibrate(ph?.jog ? [250, 100, 250] : 400);
    bell(true);
    if (ph) say(ph.jog ? `Trote por ${minText(prefs.jog)}.` : `Caminhe por ${minText(prefs.walk)}.`);
    else say('Vamos lá!');
  }, [ph?.index]);
  useEffect(() => {
    if (!reached) return;
    vibrate([200, 100, 200, 100, 200]);
    bell();
    say('Meta alcançada. Muito bem!');
    notify('Meta alcançada', `${goalText}. Pode continuar, se quiser.`);
  }, [reached]);
  return (
    <div className={`walk-run${ph?.jog ? ' jog' : ''}`}>
      <div className="pr-body">
        <span className="pr-label">{walkTitle(prefs.mode)}</span>
        {ph && (
          <div className="walk-phase">
            <span aria-live="polite">{ph.jog ? '🏃 Trote' : '🚶 Caminhe'}</span>
            <b className="tabular">{mmss(ph.left)}</b>
          </div>
        )}
        <span className="pr-clock walk-clock pr-fig tabular" role="timer">
          {mmss(Math.floor(sw.elapsed))}
        </span>
        {prefs.gps && (
          <div className="walk-sum walk-live">
            <div>
              <b className="tabular">{kmLabel(km)}</b>
              <span className="muted small">km</span>
            </div>
            <div>
              <b className="tabular">{(km >= 0.05 && pace(sw.elapsed, km)) || '—'}</b>
              <span className="muted small">min/km</span>
            </div>
          </div>
        )}
        {goalText && (
          <div className="walk-goal">
            <div className="progress">
              <div className="green" style={{ width: `${Math.min(100, part * 100)}%` }} />
            </div>
            <span className="muted small">{reached ? `Meta de ${goalText} alcançada` : `Meta: ${goalText}`}</span>
          </div>
        )}
        {prefs.gps && !sw.isPaused ? (
          <Signal signal={gps.signal} extra={gps.signal === 'negado' ? '. O tempo segue contando.' : awake ? ' · tela acesa' : '. Não deixe a tela apagar.'} />
        ) : (
          <p className="muted small">{sw.isPaused ? 'Em pausa' : `${awake ? 'Tela acesa. ' : ''}No fim, anote a distância se quiser.`}</p>
        )}
      </div>
      <div className="pr-foot">
        <button type="button" className="btn" onClick={pause}>
          {sw.isPaused ? 'Continuar' : 'Pausar'}
        </button>
        <HoldButton onHold={() => onStop(sw.elapsed)}>Segure para parar</HoldButton>
      </div>
    </div>
  );
}

/** Botão que só age depois de segurar 1 segundo (dedo, mouse, Enter ou espaço). */
function HoldButton({ onHold, children }: { onHold: () => void; children: ReactNode }) {
  const [on, setOn] = useState(false);
  const act = useRef(onHold);
  act.current = onHold;
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => {
      vibrate(60);
      act.current();
    }, 1000);
    return () => window.clearTimeout(t);
  }, [on]);
  const up = () => setOn(false);
  return (
    <button
      type="button"
      className={`btn primary hold-btn${on ? ' on' : ''}`}
      onPointerDown={(e) => e.button === 0 && setOn(true)}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onBlur={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setOn(true)}
      onKeyUp={up}
    >
      <i aria-hidden="true" />
      <span>{children}</span>
    </button>
  );
}

function WalkDone({ prefs, seconds, track, onCancel, onSave, onStretch }: { prefs: WalkPrefs; seconds: number; track: Track | null; onCancel: () => void; onSave: (s: NewSession, lines: string) => void; onStretch: (s: NewSession) => void }) {
  const gpsKm = track && trackKm(track);
  const [text, setText] = useState(gpsKm ? kmLabel(gpsKm) : '');
  const km = parseKm(text);
  const lost = track && track.lost >= 30_000 ? minText(Math.max(1, track.lost / 60000)) : '';
  const rhythm = pace(seconds, km);
  const title = walkTitle(prefs.mode);
  const jogs = prefs.mode === 'trote' ? jogStats(seconds, prefs.walk, prefs.jog) : null;
  const kmText = km ? km.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) : '';
  const jogText = jogs ? `${jogs.rounds} ${jogs.rounds === 1 ? 'trecho' : 'trechos'} de trote` : '';
  const session: NewSession = {
    type: 'caminhada',
    sub: prefs.mode === 'caminhada' ? '' : prefs.mode,
    title,
    minutes: seconds / 60,
    km,
    intervals: jogs ? { walk: prefs.walk, jog: prefs.jog, rounds: jogs.rounds } : null,
    route: gpsKm && prefs.saveRoute ? slimRoute(track.pieces) : null,
  };
  const lines = `${[minText(seconds / 60), km && `${kmText} km`, rhythm && `${rhythm} min/km`, jogText].filter(Boolean).join(' · ')}.`;
  return (
    <>
      <div className="pr-scroll fs-lados">
        <div className="fs-lado">
          <span className="pr-label left">{title} concluída</span>
          <h2 className="left">Muito bem!</h2>
          <div className="walk-sum">
            <div>
              <b className="tabular">{mmss(Math.floor(seconds))}</b>
              <span className="muted small">tempo</span>
            </div>
            <div>
              <b className="tabular">{kmText || '—'}</b>
              <span className="muted small">km</span>
            </div>
            <div>
              <b className="tabular">{rhythm ?? '—'}</b>
              <span className="muted small">min/km</span>
            </div>
          </div>
          {jogs && jogs.rounds > 0 && (
            <p className="muted small">
              {jogText} · {mmss(jogs.seconds)} trotando
            </p>
          )}
          {gpsKm && (
            <div>
              <RouteMap route={track.pieces} />
              {!prefs.saveRoute && <p className="muted small">Só os km ficam salvos, sem este desenho.</p>}
            </div>
          )}
        </div>
        <div className="fs-lado fs-desce">
          {track && !gpsKm && <p className="walk-note small">O GPS não conseguiu medir desta vez. Se souber, anote a distância.</p>}
          {gpsKm && lost && (
            <p className="walk-note small">
              {lost} sem sinal de GPS. {track.estimated ? 'A distância desse trecho foi estimada em linha reta' : 'A distância pode estar incompleta'}; corrija abaixo se precisar.
            </p>
          )}
          <label className="field">
            <span className="field-label">{gpsKm ? 'Distância em km (do GPS, dá para corrigir)' : 'Distância em km (opcional)'}</span>
            <input className="input" inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: 2,5" />
          </label>
          <div className="ex-card walk-invite">
            <div>
              <strong>Alongar agora? ({STRETCH['depois-caminhada'].minutes} min)</strong>
              <div className="muted small">Panturrilha, coxa e quadril, com o músculo ainda quente.</div>
            </div>
            <button type="button" className="btn" onClick={() => onStretch(session)}>
              Salvar e alongar
            </button>
          </div>
        </div>
      </div>
      <div className="pr-foot">
        <button type="button" className="btn ghost" onClick={onCancel}>
          Descartar
        </button>
        <button type="button" className="btn primary" data-salvar="" onClick={() => onSave(session, lines)}>
          Salvar
        </button>
      </div>
    </>
  );
}

// ---------- Treino em casa (M21) ----------

function HomeRun({ id, finish, onCancel }: RunProps & { id: string }) {
  const w = homeWorkout(id);
  const steps = w?.steps ?? [];
  const [i, setI] = useState(0);
  const [rest, setRest] = useState(true);
  const [left, setLeft] = useState(5);
  const [paused, setPaused] = useState(false);
  const start = useRef(Date.now());
  const done = useRef(0);
  const ended = useRef(false);
  const st = steps[Math.min(i, steps.length - 1)];
  const timed = rest || st?.ex.kind === 'tempo';

  function end() {
    if (ended.current || !w) return;
    ended.current = true;
    bell();
    if (done.current) say('Treino concluído. Bom trabalho!');
    if (!done.current) return onCancel();
    finish(
      { type: 'treino', sub: 'casa', title: `Treino em casa · ${w.title}`, minutes: (Date.now() - start.current) / 60000, sets: done.current },
      w.title,
      `${done.current} de ${steps.length} séries feitas. Bom trabalho!`,
    );
  }
  function next(counted: boolean) {
    if (counted) done.current += 1;
    if (i + 1 >= steps.length) return end();
    bell(true);
    setI(i + 1);
    setRest(true);
    setLeft(w!.rest);
  }
  function go() {
    setRest(false);
    setLeft(st.amount);
  }
  useEffect(() => {
    if (paused || !timed) return;
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, timed, i, rest]);
  useEffect(() => {
    if (!timed || left > 0) return;
    if (rest) {
      bell(true);
      go();
    } else next(true);
  });
  useEffect(() => {
    if (!w) onCancel();
  });
  useEffect(() => {
    if (!st) return;
    say(rest ? restCue(i === 0, w!.rest, st.ex.name, st.ex.kind, st.amount) : exerciseCue(st.ex.name, st.ex.kind, st.amount));
  }, [i, rest]);
  useEffect(() => {
    if (timed && !paused && st && tenLeft(rest ? (i === 0 ? 5 : w!.rest) : st.amount, left)) say(TEN_LEFT);
  }, [left]);
  if (!w || !st) return null;

  const total = rest ? (i === 0 ? 5 : w.rest) : st.amount;
  const pct = timed ? ((total - left) / total) * 100 : 0;
  return (
    <>
      <div className="pr-body">
        <span className="pr-label">{rest ? (i === 0 ? 'Prepare-se' : 'Descanso') : `Série ${i + 1} de ${steps.length}`}</span>
        {rest ? (
          <>
            <div className="ring-timer small" style={{ '--p': pct } as CSSProperties}>
              <div>
                <span className="pr-clock tabular">{Math.max(0, left)}</span>
                <span className="muted small">segundos</span>
              </div>
            </div>
            <span className="muted small">A seguir</span>
            <Boneco fig={st.ex.fig} label={st.ex.name} className="pr-boneco small pr-fig" />
            <h2>
              {st.ex.name} <span className="muted tabular">{amountText(st)}</span>
            </h2>
          </>
        ) : (
          <>
            <Boneco fig={st.ex.fig} label={st.ex.name} play={!paused} className="pr-boneco pr-fig" />
            <h2>{st.ex.name}</h2>
            {st.ex.kind === 'reps' ? (
              <p className="pr-count tabular">×{st.amount}</p>
            ) : (
              <div className="ring-timer small" style={{ '--p': pct } as CSSProperties}>
                <div>
                  <span className="pr-clock tabular">{Math.max(0, left)}</span>
                  <span className="muted small">segundos</span>
                </div>
              </div>
            )}
            <p className="pr-guide">{st.ex.how.join(' ')}</p>
          </>
        )}
        {done.current > 0 && (
          <button type="button" className="link small" onClick={end}>
            Terminar e salvar
          </button>
        )}
      </div>
      <div className="pr-foot">
        {rest ? (
          <>
            <button type="button" className="btn" onClick={() => setLeft((l) => l + 10)}>
              +10 s
            </button>
            <button type="button" className="btn primary" onClick={go}>
              Pular descanso
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn ghost" onClick={() => next(false)}>
              Pular
            </button>
            {st.ex.kind === 'tempo' ? (
              <button type="button" className="btn" onClick={() => setPaused(!paused)}>
                {paused ? 'Continuar' : 'Pausar'}
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={() => next(true)}>
                <Icon name="check" size={18} /> Feito
              </button>
            )}
          </>
        )}
      </div>
    </>
  );
}

// ---------- Abas Mente e Corpo do Núcleo ----------

/** E71: lista de práticas em grade de 2 por linha ou em lista; a troca fica no ⋮ de Corpo e mente. */
export function PracticeList({ children }: { children: ReactNode }) {
  const { data } = useStore();
  return <div className={`practice-list${data.settings.practiceView === 'lista' ? '' : ' as-grid'}`}>{children}</div>;
}

export function PracticeRow({ icon, tone, title, meta, rec, onClick }: { icon: IconName; tone: string; title: string; meta: string; rec?: boolean; onClick: () => void }) {
  return (
    <button type="button" className={`practice-row${rec ? ' rec' : ''}`} onClick={onClick}>
      <span className="sug-icon" style={{ color: tone, '--tone': tone } as CSSProperties}>
        <Icon name={icon} size={18} />
      </span>
      <span className="row-body">
        <span className="row-title">{title}</span>
        <span className="row-meta">
          {meta}
          {rec ? ' · indicada para você' : ''}
        </span>
      </span>
      <Icon name="right" size={16} />
    </button>
  );
}

export function MindTab({ open, gratRef }: { open: (p: Practice) => void; gratRef: RefObject<HTMLInputElement | null> }) {
  const { data, update } = useStore();
  const rec = recommended(data.profile, data.sessions);
  const [dur, setDur] = useState(5);
  const [grat, setGrat] = useState(['', '', '']);
  const week = weekPractice(data.sessions);
  function saveGratitude() {
    const items = grat.map((g) => g.trim()).filter(Boolean);
    if (!items.length) return gratRef.current?.focus();
    const now = new Date().toISOString();
    const marked = linkedToMark(data.habits, 'gratidao', '', todayISO()).map((h) => h.name).join(', ');
    update(addGratitude(items, todayISO(), now));
    setGrat(['', '', '']);
    notify('Salvo no Diário', `${items.length} ${items.length === 1 ? 'coisa boa' : 'coisas boas'}${marked ? ` · marcado: ${marked}` : ''}`);
  }
  // E55: os cartões da aba Mente se personalizam pelo ⋮ (Personalizar cartões).
  return (
    <CardScreen
      screen="nucleo-mente"
      cards={[
        { id: 'meditar', label: 'Meditar', node: (
      <section className="card">
        <div className="card-head">
          <h2>Meditar</h2>
          <span className="muted small">{week.mindMinutes} min esta semana</span>
        </div>
        <Chips label="Duração" value={String(dur)} onChange={(v) => setDur(Number(v))} options={MED_DURATIONS.map((m) => ({ value: String(m), label: `${m} min` }))} />
        <button type="button" className="btn primary block" style={{ marginTop: 12 }} onClick={() => open({ kind: 'med', minutes: dur })}>
          Começar meditação livre
        </button>
        <p className="muted small" style={{ marginTop: 8 }}>
          Sino suave e, se quiser, a voz do celular guiando os passos. Funciona sem internet.
        </p>
      </section>
        ) },
        { id: 'guiadas', label: 'Meditações guiadas', node: (
      <section className="card">
        <div className="card-head">
          <h2>Meditações guiadas</h2>
        </div>
        <PracticeList>
          {Object.entries(GUIDED).map(([k, g]) => (
            <PracticeRow key={k} icon="heart" tone="var(--blue-text)" title={g.title} meta={`${g.minutes} min · ${g.steps.length} passos`} rec={rec.guided === k} onClick={() => open({ kind: 'guided', id: k })} />
          ))}
        </PracticeList>
      </section>
        ) },
        { id: 'respiracao', label: 'Respiração', node: (
      <section className="card">
        <div className="card-head">
          <h2>Respiração</h2>
          <span className="muted small">uns 2 minutos</span>
        </div>
        <PracticeList>
          {Object.entries(BREATH).map(([k, b]) => (
            <PracticeRow key={k} icon="repeat" tone="var(--blue-text)" title={b.title} meta={b.sub} rec={rec.breath === k} onClick={() => open({ kind: 'breath', id: k })} />
          ))}
        </PracticeList>
      </section>
        ) },
        { id: 'gratidao', label: 'Três coisas boas de hoje', node: (
      <section className="card" id="gratidao">
        <div className="card-head">
          <h2>Três coisas boas de hoje</h2>
          <span className="muted small">vai para o Diário</span>
        </div>
        <div className="stack-sm">
          {['Ex.: o café da manhã com calma', 'Ex.: terminei aquela tarefa', 'Ex.: conversei com alguém querido'].map((ph, i) => (
            <input key={i} ref={i === 0 ? gratRef : undefined} className="input" value={grat[i]} placeholder={ph} aria-label={`Coisa boa ${i + 1}`} onChange={(e) => setGrat(grat.map((g, j) => (j === i ? e.target.value : g)))} />
          ))}
          <button type="button" className="btn soft block" onClick={saveGratitude}>
            <span className="green">Salvar no Diário</span>
          </button>
        </div>
      </section>
        ) },
      ]}
    />
  );
}

export function BodyTab({ open, onFicha }: { open: (p: Practice) => void; onFicha: (u: FichaUi) => void }) {
  const { data, update } = useStore();
  const [home, setHome] = useState(false);
  const [routeOf, setRouteOf] = useState<PracticeSession | null>(null);
  const rec = recommended(data.profile, data.sessions);
  const week = weekPractice(data.sessions);
  const walks = data.sessions.filter((x) => x.type === 'caminhada').slice(-3).reverse();
  return (
    <>
      {home && (
        <HomeWorkouts
          onClose={() => setHome(false)}
          onStart={(id) => {
            setHome(false);
            open({ kind: 'home', id });
          }}
        />
      )}
      {routeOf?.route && (
        <Sheet title="Caminho" onClose={() => setRouteOf(null)}>
          <RouteMap route={routeOf.route} />
          <button
            type="button"
            className="btn danger"
            onClick={async () => {
              if (!(await ask('Apagar o caminho?', { text: 'Só o desenho sai. O tempo e os km continuam salvos.', yes: 'Apagar' }))) return;
              update((d) => ({ ...d, sessions: d.sessions.map((x) => (x.id === routeOf.id ? { ...x, route: null } : x)) }));
              setRouteOf(null);
            }}
          >
            Apagar o caminho
          </button>
        </Sheet>
      )}
      {/* E55: os cartões da aba Corpo se personalizam pelo ⋮ (Personalizar cartões). */}
      <CardScreen
        screen="nucleo-corpo"
        cards={[
        { id: 'casa', label: 'Treino em casa', node: <HomeCard onOpen={() => setHome(true)} /> },
        { id: 'fichas', label: 'Fichas de treino', node: <FichasCard rec={rec.workout} workouts={week.workouts} onStart={(id) => open({ kind: 'workout', id })} onFicha={onFicha} /> },
        { id: 'alongamentos', label: 'Alongamentos guiados', node: (
      <section className="card">
        <div className="card-head">
          <h2>Alongamentos guiados</h2>
        </div>
        <PracticeList>
          {Object.entries(STRETCH).map(([k, x]) => (
            <PracticeRow key={k} icon="smile" tone="var(--accent-text)" title={x.title} meta={`${x.minutes} min · ${x.moves.length} movimentos`} rec={rec.stretch === k} onClick={() => open({ kind: 'stretch', id: k })} />
          ))}
        </PracticeList>
      </section>
        ) },
        { id: 'yoga', label: 'Yoga', node: <YogaCard open={open} /> },
        { id: 'caminhada', label: 'Caminhada e corrida', node: (
      <section className="card">
        <div className="card-head">
          <h2>Caminhada e corrida</h2>
        </div>
        <div className="practice-list">
          <PracticeRow icon="timer" tone="var(--orange-text)" title="Preparar e começar" meta="Caminhada, com trote ou corrida" onClick={() => open({ kind: 'walk' })} />
        </div>
        {walks.length > 0 && (
          <ul className="list" style={{ marginTop: 8 }}>
            {walks.map((x) => (
              <li key={x.id} className="row">
                <div className="row-body">
                  <span className="row-title">{x.title}</span>
                  <span className="row-meta">
                    {x.minutes} min{x.km ? ` · ${String(x.km).replace('.', ',')} km` : ''}{x.intervals?.rounds ? ` · ${x.intervals.rounds} de trote` : ''} · {x.date.split('-').reverse().slice(0, 2).join('/')}
                  </span>
                </div>
                {x.route && (
                  <button type="button" className="btn small" onClick={() => setRouteOf(x)}>
                    Ver caminho
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
        ) },
        ]}
      />
    </>
  );
}
