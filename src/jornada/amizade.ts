/**
 * Amizade e vontade própria do bichinho (N2.24 parte 2): os truques que cada pet aprende e o que ele pede no balão.
 * Cada pet tem a sua amizade, que só sobe. Não atender um pedido não custa nada, e sem fichas ele não pede petisco.
 * Só contas aqui; o movimento fica em `modules/bichinhoPalco.ts` e as poses, em `poses.ts`.
 */
import type { PetAction, VPet } from './bichinho.ts';
import type { JourneyState } from './rules.ts';
import { toISO } from '../utils.ts';

export type TrickId = 'sentar' | 'girar' | 'patinha' | 'morto';
export interface Trick {
  id: TrickId;
  /** Nome curto (botão) e por inteiro (aviso). */
  label: string;
  full: string;
  /** Amizade que precisa. */
  need: number;
}
export const TRICKS: Trick[] = [
  { id: 'sentar', label: 'Sentar', full: 'Sentar', need: 10 },
  { id: 'girar', label: 'Girar', full: 'Girar', need: 40 },
  { id: 'patinha', label: 'Patinha', full: 'Dar a patinha', need: 90 },
  { id: 'morto', label: 'Morto', full: 'Fingir de morto', need: 160 },
];

/** Cada cuidado vale 1; atender o que ele pediu vale 5. No máximo 20 por dia para cada pet. */
export const CARE_PTS = 1;
export const WISH_PTS = 5;
export const DAY_PTS = 20;

export interface Bond {
  /** Amizade de cada pet (id → pontos). */
  pts: Record<string, number>;
  /** Dia (AAAA-MM-DD) e quanto cada pet já ganhou nele. */
  day: string;
  today: Record<string, number>;
  /** Pedidos atendidos, somando todos os pets. */
  wishes: number;
}
export const defaultBond = (): Bond => ({ pts: {}, day: '', today: {}, wishes: 0 });

const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
const counts = (x: unknown): Record<string, number> => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, count(v)] as const).filter(([, v]) => v > 0)) : {});
export function normalizeBond(x: unknown): Bond {
  const r = (x && typeof x === 'object' ? x : {}) as Partial<Bond>;
  return { pts: counts(r.pts), day: typeof r.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.day) ? r.day : '', today: counts(r.today), wishes: count(r.wishes) };
}

export const friendship = (b: Bond, id: string): number => (Object.hasOwn(b.pts, id) ? b.pts[id] : 0);
export const knownTricks = (b: Bond, id: string): Trick[] => TRICKS.filter((t) => friendship(b, id) >= t.need);
export const nextTrick = (b: Bond, id: string): Trick | undefined => TRICKS.find((t) => friendship(b, id) < t.need);
/** Quanto já andou até o próximo truque (0 a 100). */
export function trickPct(b: Bond, id: string): number {
  const next = nextTrick(b, id);
  if (!next) return 100;
  const from = knownTricks(b, id).at(-1)?.need ?? 0;
  return ((friendship(b, id) - from) / (next.need - from)) * 100;
}

export interface Befriended {
  bond: Bond;
  /** Quanto a amizade subiu (0 se já chegou no máximo do dia). */
  gain: number;
  /** Truque que ele acabou de aprender. */
  learned: Trick | null;
}
/** Um cuidado com o pet `id`; `wish` = era o que ele estava pedindo. */
export function befriend(b: Bond, id: string, wish: boolean, now: Date): Befriended {
  const day = toISO(now);
  const today = b.day === day ? b.today : {};
  const done = Object.hasOwn(today, id) ? today[id] : 0;
  const gain = Math.max(0, Math.min(wish ? WISH_PTS : CARE_PTS, DAY_PTS - done));
  const before = friendship(b, id);
  const bond: Bond = { pts: { ...b.pts, [id]: before + gain }, day, today: { ...today, [id]: done + gain }, wishes: b.wishes + (wish ? 1 : 0) };
  return { bond, gain, learned: TRICKS.find((t) => before < t.need && before + gain >= t.need) ?? null };
}

/** Quantos truques sabe o pet que sabe mais, e quantos pets sabem algum (conquistas do Codex). */
export const bestTricks = (s: JourneyState): number => Math.max(0, ...Object.keys(s.petBond.pts).map((id) => knownTricks(s.petBond, id).length));
export const petsWithTrick = (s: JourneyState): number => Object.keys(s.petBond.pts).filter((id) => knownTricks(s.petBond, id).length > 0).length;

// ---------- O que ele pede ----------

export type Wish = 'petisco' | 'brincar' | 'dormir' | 'banho' | 'carinho' | 'passear';
type Place = 'quarto' | 'banheiro' | 'fora';
/** Onde dá para atender cada pedido. */
const WHERE: Record<Wish, Place[]> = { petisco: ['quarto'], brincar: ['quarto', 'fora'], dormir: ['quarto'], banho: ['banheiro'], carinho: ['quarto', 'banheiro', 'fora'], passear: ['fora'] };
/** O pedido continua valendo depois de trocar de lugar? (O banho, pedido no quarto, se dá no banheiro.) */
export const wishFits = (w: Wish, place: Place) => WHERE[w].includes(place);
/** A ação atende o pedido? A bolinha lá fora também é brincar. */
export const answers = (a: PetAction, w: Wish | '') => (a === 'bolinha' ? 'brincar' : a) === w;

/** Pede o que está mais baixo; não repete o pedido anterior e nunca pede o que você não pode dar. */
export function pickWish(place: Place, v: VPet, canSnack: boolean, last: Wish | ''): Wish {
  const low = (w: Wish, val: number, ok: boolean): [Wish, number][] => (ok ? [[w, val]] : []);
  const list: [Wish, number][] =
    place === 'quarto'
      ? [...low('petisco', v.full, v.full < 70 && canSnack), ...low('dormir', v.rest, v.rest < 55), ...low('banho', v.clean, v.clean < 50), ['brincar', v.joy], ['carinho', 80]]
      : place === 'fora'
        ? [['brincar', v.joy], ['passear', 70], ['carinho', 80]]
        : [...low('banho', v.clean, v.clean < 90), ['carinho', 80]];
  list.sort((a, b) => a[1] - b[1]);
  return (list.find(([w]) => w !== last) ?? list[0])[0];
}

const WISH_TEXT: Record<Wish, [string, string]> = {
  petisco: ['um petisco', 'Toque no balão ou arraste até a boca.'],
  brincar: ['brincar', 'Toque no balão ou jogue o brinquedo.'],
  dormir: ['dormir', 'Toque no balão para pôr na caminha.'],
  banho: ['um banho', 'Toque no balão para começar.'],
  carinho: ['carinho', 'Passe o dedo nele ou toque no balão.'],
  passear: ['passear', 'Toque no balão para dar uma volta.'],
};
export const wishText = (w: Wish, name: string) => `${name} quer ${WISH_TEXT[w][0]}`;
export const wishHint = (w: Wish, name: string) => `${wishText(w, name)}. ${WISH_TEXT[w][1]}`;
