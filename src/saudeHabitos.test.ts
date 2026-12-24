import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { followRest, markMeal, pendingMeals, unfollow } from './dieta.ts';
import { toggleCheck } from './habits.ts';
import { doseGroups, doseNames, dosesOn, takeDoses } from './remedios.ts';
import { blocksFor, markOf, outsideFor } from './rotinas.ts';
import { cancelNight, fillWater, goToBed, removeSleep, saveSleep, setWater, wakeUp } from './saude.ts';
import { bedOnTime, dietCandidate, dietKept, linkDietHabit, linkSleepHabit, sleepCandidate } from './saudeHabitos.ts';
import { settle } from './umaVez.ts';
import type { AppData } from './types.ts';

const D = '2026-12-23';
const T = '2026-12-24';
type Fn = (d: AppData) => AppData;
const up = (d: AppData, fn: Fn, now = '10:00', today = D) => settle(d, fn(d), { today, now });
const habit = (id: string, extra = {}) => ({ id, name: id, kind: 'construir', startDate: '2026-01-01', createdAt: '2026-01-01T10:00:00.000Z', ...extra });
const meal = (id: string, time: string) => ({ id, name: id, time });
const diet = { activeId: 'p', plans: [{ id: 'p', name: 'Dieta', variants: [{ id: 'v', meals: [meal('cafe', '07:30'), meal('almoco', '12:30'), meal('jantar', '19:30')] }], createdAt: '2026-01-01' }] };
const on = (d: AppData, id: string, day = D) => d.habits.find((h) => h.id === id)!.checks.includes(day);
const SLEEP = { bed: '22:40', wake: '06:40', feel: null };

test('Segui tudo hoje: só as refeições sem resposta; Desfazer tira só o que o botão marcou', () => {
  let d = normalize({ health: { diet } });
  d = markMeal(D, 'almoco', 'fugi')(d);
  const ids = pendingMeals(d, D).map((m) => m.id);
  assert.deepEqual(ids, ['cafe', 'jantar']);
  d = followRest(D)(d);
  assert.deepEqual(Object.values(d.health.diet.log[D]).map((x) => x.mark).sort(), ['fugi', 'segui', 'segui']);
  assert.equal(followRest(D)(d), d);
  // Mudou o jantar depois: o Desfazer não apaga a mudança.
  d = markMeal(D, 'jantar', 'parte')(d);
  d = unfollow(D, ids)(d);
  assert.deepEqual(Object.keys(d.health.diet.log[D]).sort(), ['almoco', 'jantar']);
  d = unfollow(D, ['cafe'])(followRest(D)(normalize({ health: { diet } })));
  assert.deepEqual(Object.keys(d.health.diet.log[D]).sort(), ['almoco', 'jantar']);
});

test('hábito da dieta: dia todo respondido, com no máximo 1 exceção; muda junto com as refeições', () => {
  let d = normalize({ habits: [habit('Seguir a dieta')], health: { diet } });
  assert.equal(dietCandidate(d)?.id, 'Seguir a dieta');
  d = up(d, linkDietHabit('Seguir a dieta'));
  assert.equal(dietCandidate(d), null);
  d = up(d, markMeal(D, 'cafe', 'segui'));
  assert.equal(on(d, 'Seguir a dieta'), false);
  d = up(d, followRest(D));
  assert.equal(on(d, 'Seguir a dieta'), true);
  d = up(d, markMeal(D, 'jantar', 'fugi'));
  assert.equal(on(d, 'Seguir a dieta'), true);
  d = up(d, markMeal(D, 'almoco', 'parte'));
  assert.equal(on(d, 'Seguir a dieta'), false);
  // Marcado à mão, continua marcado enquanto o registro não muda de lado.
  d = up(d, toggleCheck('Seguir a dieta', D));
  d = up(d, markMeal(D, 'cafe', 'parte'));
  assert.equal(on(d, 'Seguir a dieta'), true);
  // Uma refeição só, e fugiu: não vale.
  const one = normalize({ health: { diet: { ...diet, plans: [{ ...diet.plans[0], variants: [{ id: 'v', meals: [meal('a', '')] }] }] } } });
  assert.equal(dietKept(markMeal(D, 'a', 'fugi')(one), D), false);
  // Sobrevive ao backup.
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).health.dietHabitId, 'Seguir a dieta');
});

test('ligar conta o que já estava registrado, só desde que o hábito existe', () => {
  let d = normalize({ habits: [habit('Dormir cedo', { time: '23:00', createdAt: '2026-12-20T10:00:00.000Z' })] });
  d = saveSleep('2026-12-19', SLEEP)(saveSleep('2026-12-22', SLEEP)(saveSleep(D, { ...SLEEP, bed: '00:30' })(d)));
  d = up(d, linkSleepHabit('Dormir cedo'));
  assert.deepEqual(d.habits[0].checks, ['2026-12-21']);
});

test('deitar no horário: 15 minutos de tolerância, dando a volta na meia-noite', () => {
  for (const [bed, target, ok] of [['21:00', '23:00', true], ['23:15', '23:00', true], ['23:16', '23:00', false], ['00:30', '23:00', false], ['23:50', '00:00', true], ['00:10', '00:00', true], ['00:10', '23:58', true], ['08:00', '23:00', false]] as const)
    assert.equal(bedOnTime(bed, target), ok, `${bed} para ${target}`);
});

test('hábito do sono: marca ao deitar, vale para o dia em que a noite começou e desfaz junto', () => {
  let d = normalize({
    habits: [habit('Dormir no horário', { time: '23:00' })],
    rotinas: { models: [{ id: 'm', name: 'Dia', blocks: [{ id: 'b', name: 'Dormir', link: 'habito:Dormir no horário', start: '22:30', end: '23:00', color: '#22c55e' }] }], week: ['m', 'm', 'm', 'm', 'm', 'm', 'm'] },
  });
  d = up(d, linkSleepHabit('Dormir no horário'));
  d = up(d, goToBed(D, '22:50'), '22:50');
  assert.equal(on(d, 'Dormir no horário'), true);
  assert.equal(markOf(d.rotinas, D, blocksFor(d.rotinas, D)[0].id), 'feito');
  d = up(d, wakeUp(T, '06:50'), '06:50', T);
  assert.equal(on(d, 'Dormir no horário'), true);
  assert.equal(on(d, 'Dormir no horário', T), false);
  // Corrigiu para mais tarde: sai. Voltou para o horário: entra. Apagou o registro: sai.
  d = up(d, saveSleep(T, { ...SLEEP, bed: '23:40' }), '07:00', T);
  assert.equal(on(d, 'Dormir no horário'), false);
  d = up(d, saveSleep(T, SLEEP), '07:00', T);
  assert.equal(on(d, 'Dormir no horário'), true);
  d = up(d, removeSleep(T), '07:00', T);
  assert.equal(on(d, 'Dormir no horário'), false);
  // Depois da meia-noite, ainda na tolerância: é a noite de ontem. "Não fui dormir" desmarca.
  d = { ...d, habits: d.habits.map((h) => ({ ...h, time: '00:00' })) };
  d = up(d, goToBed(T, '00:10'), '00:10', T);
  assert.equal(on(d, 'Dormir no horário', D), true);
  d = up(d, cancelNight(), '00:20', T);
  assert.equal(on(d, 'Dormir no horário', D), false);
});

test('que hábito parece ser a hora de deitar', () => {
  const pick = (name: string) => sleepCandidate(normalize({ habits: [habit('h', { name })] })) !== null;
  for (const n of ['Dormir no horário', 'Dormir às 23h', 'Deitar cedo', 'Ir dormir às 22:30']) assert.equal(pick(n), true, n);
  for (const n of ['Ler antes de dormir', 'Dormir 8 horas', 'Dormir pelo menos 7h', 'Meditar']) assert.equal(pick(n), false, n);
});

test('Tomei os das 08:00: junta por horário, marca só as que faltam e a rotina mostra numa linha', () => {
  const med = (id: string, times: string[], dose = '') => ({ id, name: id, times, dose, start: '2026-01-01' });
  let d = normalize({ habits: [habit('remedio')], health: { medsHabitId: 'remedio', meds: [med('Losartana', ['08:00', '20:00'], '50 mg'), med('Vitamina D', ['08:00']), med('Zinco', ['08:00'])] } });
  const at8 = () => doseGroups(dosesOn(d, D))[0];
  assert.deepEqual(doseGroups(dosesOn(d, D)).map((g) => [g.time, g.doses.length]), [['08:00', 3], ['20:00', 1]]);
  assert.equal(doseNames(at8().doses), 'Losartana, Vitamina D e Zinco');
  const row = () => outsideFor(d, D).map((o) => [o.id, o.start, o.meta]);
  assert.deepEqual(row(), [['rm-08:00', '08:00', 'Losartana, Vitamina D e Zinco'], ['rm-Losartana@20:00', '20:00', '50 mg']]);
  d = up(d, takeDoses(D, ['Zinco@08:00'], '07:50'));
  assert.equal(row()[0][2], '1 de 3 tomados · falta Losartana e Vitamina D');
  const keys = at8().open.map((x) => x.key);
  assert.deepEqual(keys, ['Losartana@08:00', 'Vitamina D@08:00']);
  d = up(d, takeDoses(D, keys, '08:05'));
  assert.equal(at8().open.length, 0);
  assert.equal(d.health.taken[D]['Zinco@08:00'], '07:50');
  assert.equal(on(d, 'remedio'), false);
  d = up(d, takeDoses(D, ['Losartana@20:00'], '20:00'));
  assert.equal(on(d, 'remedio'), true);
  // Desfazer das 08:00: o Zinco tomado antes continua.
  d = up(d, takeDoses(D, keys, null));
  assert.deepEqual(Object.keys(d.health.taken[D]).sort(), ['Losartana@20:00', 'Zinco@08:00']);
  assert.equal(on(d, 'remedio'), false);
});

test('Bati a meta: enche o dia, e Desfazer volta ao que tinha', () => {
  let d = setWater(D, 750)(normalize({}));
  d = up(d, fillWater(D));
  assert.equal(d.health.water.days[D], 2000);
  d = up(d, setWater(D, 750));
  assert.equal(d.health.water.days[D], 750);
});
