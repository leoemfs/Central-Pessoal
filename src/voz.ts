// M58: áudio guiado nas práticas. Regras puras do que a voz fala (sem tocar som aqui).

/** Som das práticas: Sino e voz · Só sino · Silêncio. */
export type PracticeSound = 'voz' | 'sino' | 'silencio';

export const SOUND_OPTIONS: { value: PracticeSound; label: string }[] = [
  { value: 'voz', label: 'Sino e voz' },
  { value: 'sino', label: 'Só sino' },
  { value: 'silencio', label: 'Silêncio' },
];

export const asSound = (v: unknown): PracticeSound => (v === 'sino' || v === 'silencio' ? v : 'voz');

/** Próximo modo ao tocar no alto-falante da prática. */
export function nextSound(m: PracticeSound): PracticeSound {
  return m === 'voz' ? 'sino' : m === 'sino' ? 'silencio' : 'voz';
}

export const soundLabel = (m: PracticeSound) => SOUND_OPTIONS.find((o) => o.value === m)!.label;

/** Nome falado: "Inclinação lateral · direita" vira "Inclinação lateral, direita"; "(a)" some. */
export function spoken(text: string): string {
  return text
    .replace(/\s*·\s*/g, ', ')
    .replace(/\(a\)/g, '')
    .replace(/…/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

const secs = (n: number) => `${n} ${n === 1 ? 'segundo' : 'segundos'}`;

/** Quantidade falada de um exercício: "12 vezes" ou "30 segundos". */
export const amountSpoken = (kind: 'reps' | 'tempo', amount: number) => (kind === 'tempo' ? secs(amount) : `${amount} ${amount === 1 ? 'vez' : 'vezes'}`);

/** Postura do alongamento: nome e como fazer. */
export const stretchCue = (name: string, how: string) => spoken(`${name}. ${how}`);

/** Treino em casa: descanso (ou preparo) e o que vem a seguir. */
export function restCue(first: boolean, rest: number, name: string, kind: 'reps' | 'tempo', amount: number): string {
  const next = `${spoken(name)}, ${amountSpoken(kind, amount)}`;
  return first ? `Prepare-se. Primeiro: ${next}.` : `Descanso de ${secs(rest)}. Próximo: ${next}.`;
}

/** Treino em casa: início do exercício. */
export const exerciseCue = (name: string, kind: 'reps' | 'tempo', amount: number) => `${spoken(name)}, ${amountSpoken(kind, amount)}.`;

/** Aviso "faltam 10 segundos": só em etapas com mais de 15 segundos, quando chega a 10. */
export const tenLeft = (total: number, left: number) => total > 15 && left === 10;
export const TEN_LEFT = 'Faltam 10 segundos.';
