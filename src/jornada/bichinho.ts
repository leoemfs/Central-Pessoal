/**
 * Bichinho virtual (N2.18b), seguindo a prévia 2 (https://claude.ai/artifact/Q2pKUhPZ7jXtJpxxH8UYms).
 * O humor do bichinho desce devagar com o tempo e sobe com cuidado, mas nunca fica abaixo de 20:
 * ele nunca fica doente nem triste. O petisco custa fichas dos mini games.
 * Parede e piso de cada moradia ficam em `cenario.ts`; os desenhos, em `imagens.ts`.
 */
import { fichas } from './games.ts';
import type { JourneyState } from './rules.ts';

export interface VPet {
  joy: number;
  full: number;
  rest: number;
  clean: number;
  /** Quando os valores foram gravados (ISO com hora). Vazio = nunca. */
  at: string;
}

export const defaultVPet = (): VPet => ({ joy: 70, full: 60, rest: 80, clean: 60, at: '' });

export function normalizeVPet(x: unknown): VPet {
  const r = (x && typeof x === 'object' ? x : {}) as Partial<VPet>;
  const n = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.min(100, v)) : d);
  const base = defaultVPet();
  return { joy: n(r.joy, base.joy), full: n(r.full, base.full), rest: n(r.rest, base.rest), clean: n(r.clean, base.clean), at: typeof r.at === 'string' ? r.at : '' };
}

/** Quanto cada barra desce por hora (sem nunca passar de 20 para baixo). */
const DECAY = { joy: 3, full: 4, rest: 2, clean: 2 } as const;
export const FLOOR = 20;
export const SNACK_PRICE = 2;

/** O humor de agora, já com a descida desde a última gravação. */
export function moodNow(v: VPet, now: Date): VPet {
  if (!v.at) return v;
  const hours = Math.max(0, (now.getTime() - new Date(v.at).getTime()) / 3_600_000);
  const down = (k: keyof typeof DECAY) => Math.max(Math.min(v[k], FLOOR), Math.round(v[k] - DECAY[k] * hours));
  return { joy: down('joy'), full: down('full'), rest: down('rest'), clean: down('clean'), at: v.at };
}

export type PetAction = 'carinho' | 'petisco' | 'brincar' | 'dormir' | 'escovar' | 'banho' | 'dentes' | 'secar' | 'passear' | 'bolinha' | 'sol' | 'patinho' | 'flores';

/** Aplica uma ação: devolve o estado novo ou uma mensagem (ex.: faltam fichas). */
export function petAction(state: JourneyState, action: PetAction, now: Date): JourneyState | string {
  const m = moodNow(state.vpet, now);
  const up = (v: number, d: number) => Math.max(0, Math.min(100, v + d));
  let next = { ...m };
  let games = state.games;
  switch (action) {
    case 'carinho':
      next = { ...next, joy: up(m.joy, 6) };
      break;
    case 'petisco':
      if (fichas(state) < SNACK_PRICE) return `Faltam fichas: o petisco custa ${SNACK_PRICE}. Jogue um mini game para ganhar.`;
      games = { ...games, fichasSpent: games.fichasSpent + SNACK_PRICE };
      next = { ...next, full: up(m.full, 30), joy: up(m.joy, 4) };
      break;
    case 'brincar':
      next = { ...next, joy: up(m.joy, 12), rest: up(m.rest, -6) };
      break;
    case 'dormir':
      next = { ...next, rest: 100 };
      break;
    case 'escovar':
      next = { ...next, clean: up(m.clean, 15), joy: up(m.joy, 4) };
      break;
    // N2.18c: banheiro
    case 'banho':
      next = { ...next, clean: 100 };
      break;
    case 'dentes':
      next = { ...next, clean: up(m.clean, 10) };
      break;
    case 'secar':
      next = { ...next, joy: up(m.joy, 4) };
      break;
    // N2.18c: lá fora
    case 'passear':
      next = { ...next, joy: up(m.joy, 10), rest: up(m.rest, -8) };
      break;
    case 'bolinha':
      next = { ...next, joy: up(m.joy, 14), rest: up(m.rest, -8) };
      break;
    case 'sol':
      next = { ...next, rest: up(m.rest, 15) };
      break;
    // N2.18d: itens da Loja
    case 'patinho':
      if (!state.petRoom.owned.includes('duck')) return 'O patinho está na Loja, em Banho.';
      next = { ...next, joy: up(m.joy, 10) };
      break;
    case 'flores':
      if (!state.petRoom.owned.includes('flower')) return 'As flores estão na Loja, em Jardim.';
      next = { ...next, joy: up(m.joy, 6) };
      break;
  }
  return { ...state, games, vpet: { ...next, at: now.toISOString() } };
}

/** Frase do cartão no Fliperama. */
export function petWish(v: VPet, name: string): string {
  if (v.full < 50) return `${name} está com fome`;
  if (v.rest < 40) return `${name} está com sono`;
  if (v.joy < 50) return `${name} quer brincar`;
  if (v.clean < 40) return `${name} quer uma escovada`;
  return `${name} está feliz`;
}

// ---------- Quarto de cada moradia (parede e piso ficam em `cenario.ts`) ----------

/** O que enfeita a parede de cada casa. */
const EXTRAS: Record<string, ('banner' | 'torch')[]> = { torre: ['torch'], castelinho: ['banner'], castelo: ['banner', 'torch'] };
export const roomExtras = (morada: string) => EXTRAS[morada] ?? [];

// ---------- N2.18d: Loja do bichinho (itens que aparecem no cenário) ----------

export type ShopCat = 'brinquedos' | 'caminhas' | 'decoracao' | 'roupinhas' | 'banho' | 'jardim' | 'petiscos';
export const SHOP_CATS: { id: ShopCat; label: string }[] = [
  { id: 'brinquedos', label: 'Brinquedos' },
  { id: 'caminhas', label: 'Caminhas' },
  { id: 'decoracao', label: 'Decoração' },
  { id: 'roupinhas', label: 'Roupinhas' },
  { id: 'banho', label: 'Banho' },
  { id: 'jardim', label: 'Jardim' },
  { id: 'petiscos', label: 'Petiscos' },
];
export interface PetShopItem {
  id: string;
  name: string;
  cat: ShopCat;
  price: number;
  /** Onde aparece: quarto, banheiro ou lá fora. */
  place: 'quarto' | 'banheiro' | 'fora';
}
export const PET_SHOP: PetShopItem[] = [
  { id: 'mouse', name: 'Ratinho', cat: 'brinquedos', price: 12, place: 'quarto' },
  { id: 'yarn', name: 'Novelo', cat: 'brinquedos', price: 8, place: 'quarto' },
  { id: 'bed2', name: 'Caminha real', cat: 'caminhas', price: 30, place: 'quarto' },
  { id: 'rug', name: 'Tapete', cat: 'decoracao', price: 15, place: 'quarto' },
  { id: 'frame', name: 'Quadro', cat: 'decoracao', price: 20, place: 'quarto' },
  { id: 'bow', name: 'Lacinho', cat: 'roupinhas', price: 10, place: 'quarto' },
  { id: 'hat', name: 'Chapéu', cat: 'roupinhas', price: 18, place: 'quarto' },
  { id: 'scarf', name: 'Cachecol', cat: 'roupinhas', price: 14, place: 'quarto' },
  { id: 'duck', name: 'Patinho', cat: 'banho', price: 6, place: 'banheiro' },
  { id: 'flower', name: 'Flores', cat: 'jardim', price: 10, place: 'fora' },
  { id: 'doghouse', name: 'Casinha do pet', cat: 'jardim', price: 40, place: 'fora' },
  { id: 'snack', name: 'Petisco', cat: 'petiscos', price: SNACK_PRICE, place: 'quarto' },
];
const WEARS = ['bow', 'hat', 'scarf'];
const TOYS = ['ball', 'mouse', 'yarn'];

export interface PetRoom {
  owned: string[];
  toy: string;
  bed: string;
  wear: string | null;
}
export const defaultPetRoom = (): PetRoom => ({ owned: [], toy: 'ball', bed: 'bed', wear: null });
export function normalizePetRoom(x: unknown): PetRoom {
  const r = (x && typeof x === 'object' ? x : {}) as Partial<PetRoom>;
  const owned = Array.isArray(r.owned) ? r.owned.filter((i): i is string => typeof i === 'string' && PET_SHOP.some((p) => p.id === i)) : [];
  const has = (i: string) => owned.includes(i);
  return {
    owned,
    toy: typeof r.toy === 'string' && (r.toy === 'ball' || has(r.toy)) && TOYS.includes(r.toy) ? r.toy : 'ball',
    bed: r.bed === 'bed2' && has('bed2') ? 'bed2' : 'bed',
    wear: typeof r.wear === 'string' && WEARS.includes(r.wear) && has(r.wear) ? r.wear : null,
  };
}

/** Comprar (gasta fichas) ou usar um item que já é seu. Brinquedo, caminha e roupinha passam a ser usados. */
export function buyPetItem(state: JourneyState, id: string): JourneyState | string {
  const it = PET_SHOP.find((p) => p.id === id);
  if (!it) return 'Item não encontrado';
  if (it.id === 'snack') return 'O petisco se dá no quarto, em Petisco.';
  const room = state.petRoom;
  let games = state.games;
  let owned = room.owned;
  if (!owned.includes(id)) {
    if (fichas(state) < it.price) return `Faltam ${it.price - fichas(state)} fichas. As fichas vêm dos mini games.`;
    games = { ...games, fichasSpent: games.fichasSpent + it.price };
    owned = [...owned, id];
  }
  const next: PetRoom = { ...room, owned };
  if (TOYS.includes(id)) next.toy = id;
  if (id === 'bed2') next.bed = room.bed === 'bed2' && room.owned.includes(id) ? 'bed' : 'bed2';
  if (WEARS.includes(id)) next.wear = room.wear === id && room.owned.includes(id) ? null : id;
  return { ...state, games, petRoom: next };
}
