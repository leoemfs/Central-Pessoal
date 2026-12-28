/**
 * Som dos mini games (N2.29, 28/12): notas feitas na hora pelo aparelho, sem arquivo nem internet.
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

export type Voice = 'piano' | 'sino' | 'erro';
/** Cada timbre: ondas somadas (quantas vezes a nota, tipo, volume) e quantos segundos até sumir. */
const VOICES: Record<Voice, { waves: [number, OscillatorType, number][]; fade: number }> = {
  piano: { waves: [[1, 'triangle', 0.5], [2, 'sine', 0.16], [3, 'sine', 0.05]], fade: 1.5 },
  sino: { waves: [[1, 'sine', 0.42], [2, 'sine', 0.12], [5.4, 'sine', 0.03]], fade: 1.1 },
  erro: { waves: [[1, 'square', 0.13], [1.06, 'square', 0.1]], fade: 0.32 },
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

/** Toca as notas juntas, daqui a `delay` segundos. */
export function playNotes(notes: number[], voice: Voice = 'piano', delay = 0) {
  if (muted) return;
  wakeSound();
  if (!ctx || !out) return;
  try {
    const { waves, fade } = VOICES[voice];
    const t = ctx.currentTime + delay;
    for (const n of notes) {
      // Nota grave dura mais; aguda, menos.
      const end = t + fade * Math.max(0.6, Math.min(1.5, 2 ** ((66 - n) / 24)));
      for (const [times, type, vol] of waves) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = type;
        o.frequency.value = noteHz(n) * times;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, end);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(end + 0.02);
      }
    }
  } catch {
    /* sem som, o jogo continua */
  }
}
/** Som de erro, igual em todos os jogos. */
export const playError = () => playNotes([noteNumber('D3')], 'erro');
