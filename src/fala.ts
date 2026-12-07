/**
 * M58: áudio guiado nas práticas (Meditação, Respiração, Alongamentos, Treino em casa).
 * A voz é a do próprio celular (fala do navegador), em português: grátis e, na maioria
 * dos aparelhos, sem internet. A escolha fica no aparelho, como o antigo sino.
 */

export type SoundMode = 'voz' | 'sino' | 'silencio';

export const SOUND_MODES: { value: SoundMode; label: string; hint: string }[] = [
  { value: 'voz', label: 'Sino e voz', hint: 'O sino toca na troca e a voz fala o passo, o exercício e o tempo.' },
  { value: 'sino', label: 'Só sino', hint: 'Só o sino na troca de passo, sem voz.' },
  { value: 'silencio', label: 'Silêncio', hint: 'Sem sino e sem voz.' },
];

export const SOUND_KEY = 'central-pessoal:som';
/** Chave antiga (só o sino): "0" era sino desligado. */
export const OLD_BELL_KEY = 'central-pessoal:sino';

/** Modo guardado; sem escolha nova, respeita o sino desligado de antes. Padrão: Sino e voz. */
export function readSoundMode(saved: string | null, oldBell: string | null): SoundMode {
  if (saved === 'voz' || saved === 'sino' || saved === 'silencio') return saved;
  return oldBell === '0' ? 'silencio' : 'voz';
}

/** Botão do topo da prática: Sino e voz → Só sino → Silêncio → Sino e voz. */
export const nextSoundMode = (m: SoundMode): SoundMode => (m === 'voz' ? 'sino' : m === 'sino' ? 'silencio' : 'voz');

export const soundLabel = (m: SoundMode) => SOUND_MODES.find((x) => x.value === m)!.label;

/** "30 segundos", "1 minuto", "1 minuto e 30 segundos". */
export function secondsText(n: number): string {
  const s = Math.max(0, Math.round(n));
  const m = Math.floor(s / 60);
  const r = s % 60;
  const sec = `${r} ${r === 1 ? 'segundo' : 'segundos'}`;
  if (!m) return sec;
  const min = `${m} ${m === 1 ? 'minuto' : 'minutos'}`;
  return r ? `${min} e ${sec}` : min;
}

/** Quantidade de um exercício falada: "12 vezes" ou "30 segundos". */
export const amountSpoken = (kind: 'reps' | 'tempo', amount: number) => (kind === 'tempo' ? secondsText(amount) : `${amount} ${amount === 1 ? 'vez' : 'vezes'}`);

/** Alongamento (e Yoga): nome, tempo e como fazer. */
export function stretchSay(name: string, seconds: number, how: string): string {
  return `${name}. ${secondsText(seconds)}. ${how}`;
}

/** Treino em casa, no descanso (ou antes de começar) e na hora do exercício. */
export function homeSay(phase: 'preparar' | 'descanso' | 'agora', ex: { name: string; kind: 'reps' | 'tempo' }, amount: number, rest = 0): string {
  const what = `${ex.name}, ${amountSpoken(ex.kind, amount)}`;
  if (phase === 'preparar') return `Prepare-se. Primeiro: ${what}.`;
  if (phase === 'descanso') return `Descanso de ${secondsText(rest)}. A seguir: ${what}.`;
  return ex.kind === 'reps' ? `Agora: ${what}. Toque em Feito quando terminar.` : `Agora: ${what}.`;
}

/** Aviso perto do fim: só em trechos de 25 segundos ou mais, quando faltam 10. */
export const warnAt = (left: number, total: number): string | null => (left === 10 && total >= 25 ? 'Faltam 10 segundos.' : null);

/** Ajeita o texto para ser falado: reticências viram pausa, "(a)" e símbolos saem. */
export function cleanSpeech(text: string): string {
  return text
    .replace(/…/g, ', ')
    .replace(/\((a|o|as|os)\)/g, '')
    .replace(/[·×]/g, ', ')
    .replace(/\s+,/g, ',')
    .replace(/,\s*,/g, ',')
    .replace(/^[,\s]+/, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
}

/** Voz em português do Brasil (de preferência a que funciona sem internet); senão, qualquer português. */
export function pickVoice<V extends VoiceLike>(voices: V[]): V | null {
  const norm = (l: string) => l.toLowerCase().replace('_', '-');
  const br = voices.filter((v) => norm(v.lang) === 'pt-br');
  const pt = br.length ? br : voices.filter((v) => norm(v.lang).startsWith('pt'));
  return pt.find((v) => v.localService) ?? pt[0] ?? null;
}

// ---------- No aparelho ----------

export function getSoundMode(): SoundMode {
  try {
    return readSoundMode(localStorage.getItem(SOUND_KEY), localStorage.getItem(OLD_BELL_KEY));
  } catch {
    return 'voz';
  }
}

export function setSoundMode(m: SoundMode) {
  try {
    localStorage.setItem(SOUND_KEY, m);
  } catch {
    /* ignora */
  }
}

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

/** Fala o texto (troca o que estava sendo falado). Só no modo "Sino e voz", ou sempre com force (botão Testar). */
export function speak(text: string, force = false) {
  if (!text || !canSpeak() || (!force && getSoundMode() !== 'voz')) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(cleanSpeech(text));
    u.lang = 'pt-BR';
    const v = pickVoice(synth.getVoices());
    if (v) u.voice = v;
    u.rate = 0.95;
    synth.speak(u);
  } catch {
    /* sem voz */
  }
}

export function stopSpeech() {
  try {
    if (canSpeak()) window.speechSynthesis.cancel();
  } catch {
    /* ignora */
  }
}
