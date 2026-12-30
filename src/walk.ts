/**
 * Caminhada e corrida (M35.1): modos, metas, intervalos de trote e ritmo. Regras puras, sem tela. O GPS fica em `gps.ts`.
 */
import type { WalkMode, WalkPrefs } from './types.ts';

export const WALK_MODES: { value: WalkMode; label: string; title: string; emoji: string }[] = [
  { value: 'caminhada', label: 'Caminhada', title: 'Caminhada', emoji: '🚶' },
  { value: 'trote', label: 'Com trote', title: 'Caminhada com trote', emoji: '🚶🏃' },
  { value: 'corrida', label: 'Corrida', title: 'Corrida', emoji: '🏃' },
];
export const walkTitle = (m: WalkMode) => WALK_MODES.find((x) => x.value === m)!.title;

/** Intervalos oferecidos: [minutos caminhando, minutos trotando]. */
export const INTERVALS: [number, number][] = [[2, 1], [3, 1], [1, 1], [4, 2]];
/** Metas de tempo, em minutos (0 = sem meta). */
export const WALK_GOALS = [0, 20, 30, 45, 60];
/** Metas de distância, em km (só com GPS). */
export const KM_GOALS = [2, 3, 5, 10];

export const defaultWalkPrefs = (): WalkPrefs => ({ mode: 'caminhada', walk: 2, jog: 1, goal: 0, warmup: true, gps: false, goalKm: 0, saveRoute: false });

export function normalizeWalkPrefs(x: unknown): WalkPrefs {
  const d = defaultWalkPrefs();
  if (typeof x !== 'object' || x === null) return d;
  const r = x as Record<string, unknown>;
  const iv = INTERVALS.find(([w, j]) => w === r.walk && j === r.jog) ?? [d.walk, d.jog];
  const goal = WALK_GOALS.find((g) => g === r.goal) ?? d.goal;
  const gps = r.gps === true;
  return {
    mode: WALK_MODES.find((m) => m.value === r.mode)?.value ?? d.mode,
    walk: iv[0],
    jog: iv[1],
    goal,
    warmup: r.warmup !== false,
    gps,
    goalKm: gps && !goal ? (KM_GOALS.find((g) => g === r.goalKm) ?? 0) : 0,
    saveRoute: r.saveRoute === true,
  };
}

/** Liga ou desliga o GPS. A meta em km só existe com ele, então recomeça sem meta de km. */
export const withGps = (p: WalkPrefs, on: boolean): WalkPrefs => ({ ...p, gps: on, goalKm: 0 });

/** Em que parte do ciclo está, depois de `s` segundos: caminhando ou trotando, e quantos segundos faltam. */
export function phaseAt(s: number, walk: number, jog: number): { jog: boolean; left: number; index: number } {
  const w = walk * 60;
  const cycle = w + jog * 60;
  const n = Math.floor(s / cycle);
  const at = s - n * cycle;
  const jogging = at >= w;
  return { jog: jogging, left: (jogging ? cycle : w) - at, index: n * 2 + (jogging ? 1 : 0) };
}

/** Trechos de trote começados e segundos trotando, até agora. */
export function jogStats(s: number, walk: number, jog: number): { rounds: number; seconds: number } {
  const p = phaseAt(s, walk, jog);
  const full = Math.floor(p.index / 2);
  return { rounds: full + (p.jog ? 1 : 0), seconds: full * jog * 60 + (p.jog ? jog * 60 - p.left : 0) };
}

/** "2,5" ou "2.5" → 2.5; vazio ou inválido → null. */
export function parseKm(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!/^\d+(\.\d*)?$|^\.\d+$/.test(t)) return null;
  const n = Math.round(parseFloat(t) * 100) / 100;
  return n > 0 ? n : null;
}

/** Ritmo médio em "min:seg" por km. */
export function pace(seconds: number, km: number | null): string | null {
  if (!km || seconds <= 0) return null;
  const s = Math.round(seconds / km);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
