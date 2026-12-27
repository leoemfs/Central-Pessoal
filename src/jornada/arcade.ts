/**
 * Contas da Chuva de petiscos e do Pega o ratinho (N2.25 parte 1, 27/12), sem nada de tela.
 * O tempo anda em segundos (`dt`), então a partida tem a mesma velocidade em qualquer aparelho.
 * Medidas em pixels do desenho. `rand` é o sorteio (0 a 1), trocado nos testes.
 */
export type Rand = () => number;
const between = (a: number, b: number, k: number) => a + (b - a) * Math.max(0, Math.min(1, k));

/** Sorteia pelo peso de cada um. */
function pick<T>(list: readonly (readonly [T, number])[], r: number): T {
  let left = r * list.reduce((a, [, w]) => a + w, 0);
  for (const [id, w] of list) if ((left -= w) < 0) return id;
  return list[list.length - 1][0];
}

// ---------- Chuva de petiscos ----------

export const RAIN_SECONDS = 45;
export const RAIN_POINTS = { biscoito: 1, osso: 1, coxinha: 2, estrela: 5, pedra: -2 };
export type DropKind = keyof typeof RAIN_POINTS;
/** Tempo tonto depois de uma pedrada, e a folga em que outra pedra não conta. */
export const DIZZY = 1;
const SAFE = 0.5;
/** Corpo do pet para pegar e para bater: igual para todos, do gatinho ao dragão. */
export const BODY = { half: 17, top: 32, bottom: 4 };
/** Velocidade do pet, em pixels do desenho por segundo. */
const PET_SPEED = 320;

export interface Drop {
  kind: DropKind;
  x: number;
  y: number;
}
export interface Rain {
  t: number;
  next: number;
  /** Centro do pet e para onde o dedo aponta. */
  x: number;
  goal: number;
  drops: Drop[];
  score: number;
  hits: number;
  dizzy: number;
  safe: number;
}

export const newRain = (width: number): Rain => ({ t: 0, next: 0.4, x: width / 2, goal: width / 2, drops: [], score: 0, hits: 0, dizzy: 0, safe: 0 });

/** Ritmo: começa calmo e acelera até o fim. */
export function rainPace(t: number) {
  const k = t / RAIN_SECONDS;
  return { every: between(0.75, 0.42, k), speed: between(95, 175, k), stones: between(0.16, 0.32, k) };
}

export function rainDrop(t: number, width: number, last: number | undefined, rand: Rand): Drop {
  const kind = rand() < rainPace(t).stones ? 'pedra' : pick([['biscoito', 40], ['osso', 30], ['coxinha', 22], ['estrela', 6]] as const, rand());
  let x = 14 + rand() * (width - 28);
  // Nunca cai duas vezes seguidas no mesmo lugar: sempre dá para sair de baixo da pedra.
  if (last !== undefined && Math.abs(x - last) < 26) x = x < width / 2 ? x + 52 : x - 52;
  return { kind, x, y: -14 };
}

/** Anda `dt` segundos. Devolve o que o pet pegou (ou a pedra que levou). `ground` = linha dos pés do pet. */
export function rainStep(s: Rain, dt: number, width: number, ground: number, rand: Rand = Math.random): DropKind[] {
  s.t += dt;
  s.dizzy = Math.max(0, s.dizzy - dt);
  s.safe = Math.max(0, s.safe - dt);
  const pace = rainPace(s.t);
  if (!s.dizzy) {
    const goal = Math.max(BODY.half, Math.min(width - BODY.half, s.goal));
    const d = goal - s.x;
    s.x += Math.sign(d) * Math.min(Math.abs(d), PET_SPEED * dt);
  }
  s.next -= dt;
  if (s.next <= 0) {
    s.drops.push(rainDrop(s.t, width, s.drops.at(-1)?.x, rand));
    s.next += pace.every;
  }
  const got: DropKind[] = [];
  s.drops = s.drops.filter((d) => {
    d.y += pace.speed * dt;
    const touch = Math.abs(d.x - s.x) < BODY.half + 6 && d.y > ground - BODY.top && d.y < ground - BODY.bottom;
    if (!touch) return d.y < ground + 6;
    if (d.kind === 'pedra') {
      if (s.safe) return true;
      s.hits++;
      s.dizzy = DIZZY;
      s.safe = DIZZY + SAFE;
    }
    s.score = Math.max(0, s.score + RAIN_POINTS[d.kind]);
    got.push(d.kind);
    return false;
  });
  return got;
}

// ---------- Pega o ratinho ----------

export const MOUSE_SECONDS = 40;
export const HOLES = 9;
export const MOUSE_POINTS = { rato: 1, queijo: 3, ourico: -2 };
export type Critter = keyof typeof MOUSE_POINTS;
/** Tempo com a cara de "me pegou" (ou de bravo) e tempo para descer na toca. */
const CAUGHT = 0.4;
export const DOWN = 0.14;

export interface Hole {
  kind: Critter;
  /** fora = dá para tocar; pego = já tocado; desce = voltando para a toca. */
  phase: 'fora' | 'pego' | 'desce';
  left: number;
}
export interface Mice {
  t: number;
  next: number;
  last: number;
  holes: (Hole | null)[];
  score: number;
  caught: number;
  spikes: number;
}

export const newMice = (): Mice => ({ t: 0, next: 0.4, last: -1, holes: Array<Hole | null>(HOLES).fill(null), score: 0, caught: 0, spikes: 0 });

/** Ritmo: de tempos em tempos sai um; com o passar da partida saem mais, ficam menos e até 4 de uma vez. */
export function micePace(t: number) {
  const k = t / MOUSE_SECONDS;
  return { every: between(0.8, 0.45, k), stay: between(1.3, 0.8, k), most: 2 + Math.floor(between(0, 2.99, k)) };
}

/** Anda `dt` segundos. Devolve se algo mudou na tela. */
export function miceStep(s: Mice, dt: number, rand: Rand = Math.random): boolean {
  let changed = false;
  s.t += dt;
  s.holes.forEach((h, i) => {
    if (!h || (h.left -= dt) > 0) return;
    changed = true;
    s.holes[i] = h.phase === 'desce' ? null : { ...h, phase: 'desce', left: DOWN };
  });
  s.next -= dt;
  if (s.next > 0) return changed;
  const pace = micePace(s.t);
  s.next = pace.every;
  // A mesma toca não repete em seguida.
  const free = s.holes.flatMap((h, i) => (h || i === s.last ? [] : [i]));
  if (s.holes.filter(Boolean).length >= pace.most || !free.length) return changed;
  const kind = pick([['rato', 70], ['ourico', 22], ['queijo', 8]] as const, rand());
  const at = free[Math.min(free.length - 1, Math.floor(rand() * free.length))];
  s.holes[at] = { kind, phase: 'fora', left: pace.stay * (kind === 'queijo' ? 0.7 : 1) };
  s.last = at;
  return true;
}

/** Toque numa toca: os pontos, ou `null` se não tinha ninguém para pegar (não perde nada). */
export function miceTap(s: Mice, i: number): number | null {
  const h = s.holes[i];
  if (!h || h.phase !== 'fora') return null;
  s.holes[i] = { ...h, phase: 'pego', left: CAUGHT };
  if (h.kind === 'ourico') s.spikes++;
  else s.caught++;
  s.score = Math.max(0, s.score + MOUSE_POINTS[h.kind]);
  return MOUSE_POINTS[h.kind];
}
