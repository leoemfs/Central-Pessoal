/**
 * Som dos mini games (N2.29, 28/12): notas e músicas feitas na hora pelo aparelho, sem arquivo nem internet.
 * As músicas estão em `trilhas.ts` e `piano.ts`; aqui ficam os timbres e quem toca.
 * Um botão de silenciar só, para todos os jogos (`journey.games.mute`); a tela avisa aqui com `setMuted`.
 */

const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Número da nota (dó central, C4 = 60). Ex.: "A4", "D#5". */
export function noteNumber(name: string): number {
  const m = /^([A-G])(#?)(\d)$/.exec(name);
  if (!m) throw new Error(`Nota que não existe: ${name}`);
  return (Number(m[3]) + 1) * 12 + STEP[m[1]] + (m[2] ? 1 : 0);
}
/** Frequência em Hz (lá central, A4 = 440). */
export const noteHz = (n: number) => 440 * 2 ** ((n - 69) / 12);

/** Uma nota por cristal do Siga o brilho: combinam em qualquer ordem. */
export const CRYSTAL_NOTES = ['C5', 'E5', 'G5', 'A5'].map(noteNumber);

export type Voice = 'piano' | 'sino' | 'erro' | 'leve' | 'baixo' | 'ping';
/** Cada timbre: ondas somadas (quantas vezes a nota, tipo, volume) e quantos segundos até sumir. */
const VOICES: Record<Voice, { waves: [number, OscillatorType, number][]; fade: number }> = {
  piano: { waves: [[1, 'triangle', 0.5], [2, 'sine', 0.16], [3, 'sine', 0.05]], fade: 1.5 },
  sino: { waves: [[1, 'sine', 0.42], [2, 'sine', 0.12], [5.4, 'sine', 0.03]], fade: 1.1 },
  erro: { waves: [[1, 'square', 0.13], [1.06, 'square', 0.1]], fade: 0.32 },
  // Das músicas de fundo: melodia, grave e a notinha curta.
  leve: { waves: [[1, 'triangle', 0.4], [2, 'sine', 0.1]], fade: 0.9 },
  baixo: { waves: [[1, 'triangle', 0.4], [2, 'sine', 0.14]], fade: 0.7 },
  ping: { waves: [[1, 'triangle', 0.42], [3, 'sine', 0.06]], fade: 0.3 },
};
const VOLUME = 0.6;

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let muted = false;

/** Liga o som: chamar num toque (o navegador só deixa tocar depois de um). */
export function wakeSound() {
  if (muted) return;
  try {
    if (!ctx) {
      ctx = new AudioContext();
      out = ctx.createGain();
      out.gain.value = VOLUME;
      // Notas juntas não estouram o alto-falante.
      out.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  } catch {
    /* aparelho sem som */
  }
}
/** Saiu do jogo: descansa. */
export function restSound() {
  if (ctx?.state === 'running') void ctx.suspend().catch(() => {});
}
export function setMuted(on: boolean) {
  muted = on;
  if (out) out.gain.value = on ? 0 : VOLUME;
}

/** Põe as notas na fila do aparelho para a hora `t`, com volume `level`. */
function emit(ac: AudioContext, to: AudioNode, notes: number[], voice: Voice, t: number, level = 1) {
  const { waves, fade } = VOICES[voice];
  for (const n of notes) {
    // Nota grave dura mais; aguda, menos.
    const end = t + fade * Math.max(0.6, Math.min(1.5, 2 ** ((66 - n) / 24)));
    for (const [times, type, vol] of waves) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type;
      o.frequency.value = noteHz(n) * times;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * level, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      o.connect(g).connect(to);
      o.start(t);
      o.stop(end + 0.02);
    }
  }
}

/** Toca as notas juntas, daqui a `delay` segundos. */
export function playNotes(notes: number[], voice: Voice = 'piano', delay = 0) {
  if (muted) return;
  wakeSound();
  if (!ctx || !out) return;
  try {
    emit(ctx, out, notes, voice, ctx.currentTime + delay);
  } catch {
    /* sem som, o jogo continua */
  }
}
/** Som de erro, igual em todos os jogos. */
export const playError = () => playNotes([noteNumber('D3')], 'erro');

// ---------- Música de fundo ----------

export interface Step {
  /** Quando toca, em colcheias desde o começo. */
  at: number;
  notes: number[];
  voice: Voice;
  level: number;
}
export interface Tune {
  /** Segundos de uma colcheia. */
  beat: number;
  /** Tamanho em colcheias; no fim, recomeça. */
  length: number;
  steps: Step[];
}
/** De quanto em quanto tempo (ms) a fila é completada, e quantos segundos à frente. */
const REFILL_MS = 80;
const AHEAD = 0.3;
let music: { tune: Tune; i: number; next: number; rate: number; gain: GainNode | null; timer: number } | null = null;

function refill() {
  const m = music;
  // Silenciado ou com o app fora da tela, a música espera no ponto em que está.
  if (!m || muted || !ctx || !out || ctx.state !== 'running') return;
  if (!m.gain) {
    m.gain = ctx.createGain();
    m.gain.connect(out);
  }
  if (m.next < ctx.currentTime) m.next = ctx.currentTime + 0.06;
  while (m.next < ctx.currentTime + AHEAD) {
    const { steps, length, beat } = m.tune;
    const s = steps[m.i];
    emit(ctx, m.gain, s.notes, s.voice, m.next, s.level);
    m.i = (m.i + 1) % steps.length;
    m.next += (((m.i ? steps[m.i].at : length + steps[0].at) - s.at) * beat) / m.rate;
  }
}
/** Começa a música, do início. `rate`: 1 = velocidade normal. */
export function startMusic(tune: Tune, rate = 1) {
  stopMusic();
  wakeSound();
  music = { tune, i: 0, next: 0, rate, gain: null, timer: window.setInterval(refill, REFILL_MS) };
  refill();
}
export function setMusicRate(rate: number) {
  if (music) music.rate = rate;
}
export function stopMusic() {
  if (!music) return;
  window.clearInterval(music.timer);
  hush(music.gain);
  music = null;
}
/** Some aos poucos, e o que ainda estava na fila não toca. */
function hush(g: GainNode | null) {
  if (!ctx || !g) return;
  g.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
  window.setTimeout(() => g.disconnect(), 500);
}

// ---------- Respira com o pet: um som contínuo que abre e fecha com o ar ----------

const BREATH_NOTES = ['C3', 'G3', 'C4', 'E4', 'G4'].map(noteNumber);
let pad: { gain: GainNode; filter: BiquadFilterNode; waves: OscillatorNode[] } | null = null;
/** Leva o som até `full` (0 = quase nada, 1 = cheio) em `seconds`. */
export function breathe(full: number, seconds: number) {
  wakeSound();
  if (!ctx || !out) return;
  if (!pad) {
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    gain.gain.value = 0.0001;
    filter.type = 'lowpass';
    filter.frequency.value = 250;
    filter.connect(gain).connect(out);
    const waves = BREATH_NOTES.flatMap((n) =>
      [-4, 4].map((detune) => {
        const o = ctx!.createOscillator();
        o.type = 'triangle';
        o.frequency.value = noteHz(n);
        o.detune.value = detune;
        o.connect(filter);
        o.start();
        return o;
      }),
    );
    pad = { gain, filter, waves };
  }
  const t = ctx.currentTime;
  for (const [p, to] of [[pad.gain.gain, 0.012 + 0.075 * full], [pad.filter.frequency, 260 + 1100 * full]] as const) {
    const now = p.value;
    p.cancelScheduledValues(t);
    p.setValueAtTime(now, t);
    p.linearRampToValueAtTime(to, t + seconds);
  }
}
export function stopBreath() {
  if (!pad || !ctx) return;
  const { gain, waves } = pad;
  pad = null;
  gain.gain.cancelScheduledValues(ctx.currentTime);
  hush(gain);
  window.setTimeout(() => waves.forEach((o) => o.stop()), 500);
}
