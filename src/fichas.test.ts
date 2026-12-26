import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { cleanPlan, copyName, exercisesFrom, moveExercise, newExercise, normalizePlans, planError, restFrom, setsDone, workoutById, workoutName } from './fichas.ts';
import { recordSession, WORKOUTS } from './practices.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { WorkoutPlan } from './types.ts';

const plan = (id: string, name = 'Peito'): WorkoutPlan => ({ id, name, rest: 90, ex: [{ name: 'Supino reto', sets: 4, reps: 8, load: 22.5 }] });

test('copiar uma ficha pronta não muda a original', () => {
  const ex = exercisesFrom('A');
  assert.equal(ex.length, WORKOUTS.A.ex.length);
  ex[0].load = 99;
  assert.equal(WORKOUTS.A.ex[0][3], 20);
  assert.equal(restFrom('casa'), 45);
  assert.deepEqual(exercisesFrom(''), [newExercise()]);
  assert.equal(restFrom(''), 60);
});

test('nome da cópia não se repete', () => {
  assert.equal(copyName('Peito', []), 'Peito (cópia)');
  assert.equal(copyName('Peito (cópia)', [plan('1', 'Peito (cópia)')]), 'Peito (cópia 2)');
});

test('séries feitas, total e o próximo exercício', () => {
  const ex = WORKOUTS.A.ex;
  const total = ex.reduce((n, e) => n + e[1], 0);
  assert.deepEqual(setsDone(ex, new Set()), { done: 0, total, next: ex[0][0] });
  const first = Array.from({ length: ex[0][1] }, (_, s) => `0:${s}`);
  assert.deepEqual(setsDone(ex, new Set(first)), { done: ex[0][1], total, next: ex[1][0] });
  // Pulou uma série do primeiro: ele continua sendo o próximo.
  assert.equal(setsDone(ex, new Set([...first.slice(1), '1:0'])).next, ex[0][0]);
  const all = ex.flatMap((e, i) => Array.from({ length: e[1] }, (_, s) => `${i}:${s}`));
  assert.deepEqual(setsDone(ex, new Set(all)), { done: total, total, next: null });
});

test('subir e descer um exercício', () => {
  const ex = exercisesFrom('A');
  assert.equal(moveExercise(ex, 0, 1)[1].name, 'Supino reto');
  assert.equal(moveExercise(ex, 0, -1), ex);
  assert.equal(moveExercise(ex, ex.length - 1, 1), ex);
});

test('o que falta para salvar', () => {
  assert.match(planError({ name: ' ', ex: exercisesFrom('A') })!.text, /nome à ficha/);
  assert.match(planError({ name: 'X', ex: [] })!.text, /pelo menos um/);
  assert.equal(planError({ name: 'X', ex: [...plan('1').ex, newExercise()] })!.at, 1);
  assert.equal(planError({ name: 'X', ex: [...plan('1').ex, { ...newExercise(), name: 'supino RETO ' }] })!.at, 1);
  assert.equal(planError(plan('1')), null);
  assert.equal(cleanPlan({ ...plan('1'), name: ' Peito ' }).name, 'Peito');
});

test('achar a ficha: sua, pronta ou nenhuma', () => {
  const d = { workoutPlans: [plan('p1')] };
  assert.deepEqual(workoutById(d, 'p1')!.ex, [['Supino reto', 4, 8, 22.5]]);
  assert.equal(workoutName(workoutById(d, 'p1')!), 'Peito');
  assert.equal(workoutName(workoutById(d, 'A')!), 'Treino A · Peito e tríceps');
  assert.equal(workoutById(d, 'toString'), null);
});

test('dados antigos e estragados', () => {
  assert.deepEqual(normalize({ ...emptyData(), workoutPlans: undefined } as never).workoutPlans, []);
  const [p, ...rest] = normalizePlans([{ id: 'a', rest: 9999, ex: [{ name: 'Remada', sets: 0, reps: 'x', load: -3 }, { name: '' }] }, { id: 'b', name: 'Vazia', ex: [] }, null]);
  assert.deepEqual(p, { id: 'a', name: 'Minha ficha', rest: 300, ex: [{ name: 'Remada', sets: 1, reps: 10, load: 0 }] });
  assert.equal(rest.length, 0);
});

test('backup guarda a ficha; excluir não apaga o histórico; os aparelhos juntam as fichas', () => {
  let d = { ...emptyData(), workoutPlans: [plan('p1')] };
  d = recordSession({ type: 'treino', sub: 'p1', title: 'Peito', minutes: 30, sets: 4, loads: { 'Supino reto': 25 } }, '2026-12-23')(d);
  const back = normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(back.workoutPlans, d.workoutPlans);
  const gone = normalize({ ...back, workoutPlans: [] });
  assert.equal(gone.sessions[0].title, 'Peito');
  const base = emptyData();
  const a = trackChanges(base, { ...base, workoutPlans: [plan('p1')] }, '2026-12-23T10:00:00.000Z');
  const b = trackChanges(base, { ...base, workoutPlans: [plan('p2')] }, '2026-12-23T11:00:00.000Z');
  assert.deepEqual(mergeData(a, b).workoutPlans.map((x) => x.id).sort(), ['p1', 'p2']);
});
