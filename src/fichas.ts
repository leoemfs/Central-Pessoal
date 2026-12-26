/**
 * M6: fichas de treino próprias (Corpo e mente › Treino). As prontas (A, B, C e Circuito em casa) ficam em
 * `practices.ts` e nunca mudam; copiar uma delas cria uma ficha nova.
 */
import type { AppData, PlanExercise, WorkoutPlan } from './types.ts';
import { WORKOUTS, type Workout } from './practices.ts';

export const REST_DEFAULT = 60;
export const PLAN_LIMITS = { rest: [15, 300], sets: [1, 10], reps: [1, 300], load: [0, 500] } as const;
type Limit = keyof typeof PLAN_LIMITS;

/** Mantém o número dentro do limite (carga com uma casa decimal; o resto, inteiro). */
export function clampPlan(kind: Limit, n: unknown, fallback: number): number {
  if (typeof n !== 'number' || !Number.isFinite(n)) return fallback;
  const [min, max] = PLAN_LIMITS[kind];
  const v = kind === 'load' ? Math.round(n * 10) / 10 : Math.round(n);
  return Math.min(max, Math.max(min, v));
}

export const newExercise = (): PlanExercise => ({ name: '', sets: 3, reps: 10, load: 0 });

/** Exercícios de uma ficha pronta, para copiar. Sem ficha (em branco), um exercício vazio. */
export function exercisesFrom(id: string): PlanExercise[] {
  if (!Object.hasOwn(WORKOUTS, id)) return [newExercise()];
  return WORKOUTS[id].ex.map(([name, sets, reps, load]) => ({ name, sets, reps, load }));
}
export const restFrom = (id: string) => (Object.hasOwn(WORKOUTS, id) ? WORKOUTS[id].rest : REST_DEFAULT);

/** Nome livre para a cópia: "Pernas (cópia)", "Pernas (cópia 2)"… */
export function copyName(name: string, plans: WorkoutPlan[]): string {
  const used = new Set(plans.map((p) => p.name));
  const base = name.replace(/ \(cópia(?: \d+)?\)$/, '');
  for (let i = 1; ; i++) {
    const n = `${base} (cópia${i > 1 ? ` ${i}` : ''})`;
    if (!used.has(n)) return n;
  }
}

/** Muda um exercício de lugar (-1 sobe, 1 desce). Fora da lista, devolve igual. */
export function moveExercise(ex: PlanExercise[], i: number, dir: -1 | 1): PlanExercise[] {
  const j = i + dir;
  if (i < 0 || i >= ex.length || j < 0 || j >= ex.length) return ex;
  const next = [...ex];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Durante o treino: séries feitas (marcadas como "exercício:série"), o total e o primeiro exercício com série por fazer (null = tudo feito). */
export function setsDone(ex: Workout['ex'], marked: ReadonlySet<string>): { done: number; total: number; next: string | null } {
  let done = 0;
  let total = 0;
  let next: string | null = null;
  ex.forEach(([name, sets], i) => {
    const n = Array.from({ length: sets }, (_, s) => marked.has(`${i}:${s}`)).filter(Boolean).length;
    done += n;
    total += sets;
    if (next === null && n < sets) next = name;
  });
  return { done, total, next };
}

/** O que falta para salvar (e em qual exercício). A carga anterior é guardada pelo nome, por isso ele não se repete. */
export function planError(p: Pick<WorkoutPlan, 'name' | 'ex'>): { text: string; at: number | null } | null {
  if (!p.name.trim()) return { text: 'Dê um nome à ficha.', at: null };
  if (!p.ex.length) return { text: 'Adicione pelo menos um exercício.', at: null };
  const seen = new Set<string>();
  for (const [at, e] of p.ex.entries()) {
    const n = e.name.trim();
    if (!n) return { text: 'Dê um nome ao exercício.', at };
    const key = n.toLocaleLowerCase('pt-BR');
    if (seen.has(key)) return { text: `"${n}" já está nesta ficha.`, at };
    seen.add(key);
  }
  return null;
}

export const cleanPlan = (p: WorkoutPlan): WorkoutPlan => ({ ...p, name: p.name.trim(), ex: p.ex.map((e) => ({ ...e, name: e.name.trim() })) });

/** A ficha, sua ou pronta, no formato que o treino usa. */
export function workoutById(d: Pick<AppData, 'workoutPlans'>, id: string): Workout | null {
  const p = d.workoutPlans.find((x) => x.id === id);
  if (p) return { title: p.name, sub: '', rest: p.rest, ex: p.ex.map((e) => [e.name, e.sets, e.reps, e.load]) };
  return Object.hasOwn(WORKOUTS, id) ? WORKOUTS[id] : null;
}
export const workoutName = (w: Workout) => (w.sub ? `${w.title} · ${w.sub}` : w.title);

/** Dados antigos não têm fichas; as estragadas são consertadas ou saem. */
export function normalizePlans(raw: unknown): WorkoutPlan[] {
  if (!Array.isArray(raw)) return [];
  const out: WorkoutPlan[] = [];
  for (const p of raw as Partial<WorkoutPlan>[]) {
    if (!p || typeof p !== 'object' || typeof p.id !== 'string' || !p.id || out.some((x) => x.id === p.id)) continue;
    const ex = (Array.isArray(p.ex) ? p.ex : [])
      .filter((e) => e && typeof e === 'object' && typeof e.name === 'string' && e.name.trim() !== '')
      .map((e) => ({ name: e.name, sets: clampPlan('sets', e.sets, 3), reps: clampPlan('reps', e.reps, 10), load: clampPlan('load', e.load, 0) }));
    if (!ex.length) continue;
    out.push({ id: p.id, name: typeof p.name === 'string' && p.name.trim() ? p.name : 'Minha ficha', rest: clampPlan('rest', p.rest, REST_DEFAULT), ex });
  }
  return out;
}
