import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { toggleCheck } from './habits.ts';
import { baseStats, REWARDS } from './journey.ts';
import { markTrained, recordSession, trainedOn, undoPractice, weekPractice } from './practices.ts';
import { blocksFor, dayCount, markBlock, markOf } from './rotinas.ts';
import { syncRoutineAgenda } from './rotinaAgenda.ts';
import { addWater, cancelNight, goToBed, linkWaterHabit, removeSleep, saveSleep, setWater, wakeUp, waterOn } from './saude.ts';
import { routineView } from './rotinaWidgets.ts';
import { settle } from './umaVez.ts';
import type { AppData } from './types.ts';

const D = '2026-12-23'; // quarta-feira
const T = '2026-12-24';
type Fn = (d: AppData) => AppData;
const toggleTask = (id: string): Fn => (d) => ({ ...d, tasks: d.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, doneAt: t.done ? null : `${D}T10:00:00.000Z` } : t)) });
/** Como a gravação do app: aplica e leva para os outros lugares. */
const up = (d: AppData, fn: Fn, now = '10:00', today = D) => settle(d, fn(d), { today, now });
const habit = (id: string, extra = {}) => ({ id, name: id, kind: 'construir', startDate: '2026-01-01', ...extra });
const block = (id: string, link: string, start = '08:00', end = '08:30', extra = {}) => ({ id, name: id, link, start, end, color: '#22c55e', ...extra });
function base(habits: object[], blocks: object[]): AppData {
  return normalize({ habits, rotinas: { models: [{ id: 'm', name: 'Dia', blocks }], week: ['m', 'm', 'm', 'm', 'm', 'm', 'm'] } });
}
const mark = (d: AppData, id: string, day = D) => markOf(d.rotinas, day, id);
const B = (d: AppData, id: string, day = D) => blocksFor(d.rotinas, day).find((b) => b.id === id)!;
const on = (d: AppData, id: string, day = D) => d.habits.find((h) => h.id === id)!.checks.includes(day);

test('hábito marcado conclui o bloco e desmarcar reabre, sem XP a mais', () => {
  let d = base([habit('ler')], [block('b', 'habito:ler')]);
  const xp = baseStats(d, D).xp;
  d = up(d, toggleCheck('ler', D));
  assert.equal(mark(d, 'b'), 'feito');
  assert.equal(dayCount(d.rotinas, D).done, 1);
  assert.equal(baseStats(d, D).xp - xp, REWARDS.construir.xp);
  // Sobrevive ao backup.
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).rotinas.auto, { [D]: ['b'] });
  d = up(d, toggleCheck('ler', D));
  assert.equal(mark(d, 'b'), undefined);
  assert.deepEqual(d.rotinas.auto, {});
  // Pulei e depois fez: fica feito.
  d = up(d, markBlock(D, B(d, 'b'), 'pulei'));
  d = up(d, toggleCheck('ler', D));
  assert.equal(mark(d, 'b'), 'feito');
});

test('dois blocos do mesmo hábito: cada um no seu horário; pelo hábito, os dois', () => {
  let d = base([habit('ler')], [block('m1', 'habito:ler'), block('m2', 'habito:ler', '20:00', '20:30')]);
  d = up(d, markBlock(D, B(d, 'm1'), 'feito'));
  assert.equal(on(d, 'ler'), true);
  assert.equal(mark(d, 'm2'), undefined);
  d = up(d, markBlock(D, B(d, 'm2'), 'feito'));
  d = up(d, markBlock(D, B(d, 'm2'), undefined));
  assert.equal(on(d, 'ler'), true);
  assert.equal(mark(d, 'm1'), 'feito');
  d = up(d, toggleCheck('ler', D));
  assert.equal(mark(d, 'm1'), undefined);
  d = up(d, toggleCheck('ler', D));
  assert.deepEqual([mark(d, 'm1'), mark(d, 'm2')], ['feito', 'feito']);
});

test('hábito, bloco e Já treinei são o mesmo treino: 1 na semana, e desfazer tira dos três', () => {
  const start = base([habit('treinar', { link: 'treino' }), habit('forte', { link: 'treino' })], [block('t', 'pratica:treino'), block('h', 'habito:treinar', '19:00', '19:30')]);
  const all = (d: AppData) => [on(d, 'treinar'), on(d, 'forte'), mark(d, 't'), mark(d, 'h'), weekPractice(d.sessions, D).workouts];
  const yes = [true, true, 'feito', 'feito', 1];
  const no = [false, false, undefined, undefined, 0];

  const button = up(start, markTrained(D));
  assert.deepEqual(all(button), yes);
  assert.deepEqual(all(up(button, undoPractice('treino', '', D))), no);
  // Pelo bloco.
  const byBlock = up(start, markBlock(D, B(start, 't'), 'feito'));
  assert.deepEqual(all(byBlock), yes);
  assert.deepEqual(all(up(byBlock, markBlock(D, B(byBlock, 't'), undefined))), no);
  // Pelo hábito: com dois ligados, o treino só sai quando nenhum dos dois está marcado.
  let d = up(start, toggleCheck('treinar', D));
  assert.deepEqual(all(d), yes);
  d = up(d, toggleCheck('treinar', D));
  assert.equal(trainedOn(d, D).length, 1);
  assert.deepEqual(all(up(d, toggleCheck('forte', D))), no);
  // Um toque só não paga o hábito e o bloco.
  const one = base([habit('treinar', { link: 'treino' })], [block('t', 'pratica:treino')]);
  for (const x of [up(one, markTrained(D)), up(one, toggleCheck('treinar', D))]) assert.equal(baseStats(x, D).xp - baseStats(one, D).xp, REWARDS.construir.xp);
});

test('treino pela ficha substitui o Já treinei e nunca é apagado por um Desfazer', () => {
  let d = base([habit('treinar', { link: 'treino' })], [block('t', 'pratica:treino')]);
  d = up(d, markTrained(D));
  assert.deepEqual(trainedOn(d, D).map((s) => [s.quick, s.minutes]), [[true, 0]]);
  d = up(d, recordSession({ type: 'treino', sub: 'A', title: 'Treino A', minutes: 40, sets: 15 }, D));
  assert.deepEqual(trainedOn(d, D).map((s) => s.title), ['Treino A']);
  d = up(d, markTrained(D));
  assert.equal(trainedOn(d, D).length, 1);
  d = up(d, toggleCheck('treinar', D));
  assert.equal(on(d, 'treinar'), false);
  assert.equal(trainedOn(d, D).length, 1);
  assert.equal(mark(d, 't'), 'feito');
  assert.equal(trainedOn(up(d, undoPractice('treino', '', D)), D).length, 1);
});

test('outra prática: o hábito conclui o bloco, sem inventar sessão', () => {
  let d = base([habit('meditar', { link: 'meditacao' })], [block('m', 'pratica:meditacao')]);
  d = up(d, toggleCheck('meditar', D));
  assert.equal(mark(d, 'm'), 'feito');
  assert.equal(d.sessions.length, 0);
  d = up(d, markBlock(D, B(d, 'm'), undefined));
  assert.equal(on(d, 'meditar'), false);
});

test('água: a meta conclui o bloco; Feito completa e Desfazer tira só o que ele somou', () => {
  const water = habit('agua', { goal: 2000, unit: 'ml', step: 250 });
  let d = linkWaterHabit('agua')(base([water], [block('a', 'habito:agua')]));
  d = up(d, addWater(D, 750));
  assert.equal(mark(d, 'a'), undefined);
  d = up(d, markBlock(D, B(d, 'a'), 'feito'));
  assert.equal(waterOn(d, D), 2000);
  assert.equal(on(d, 'agua'), true);
  d = up(d, markBlock(D, B(d, 'a'), undefined));
  assert.equal(waterOn(d, D), 750);
  assert.equal(on(d, 'agua'), false);
  d = up(d, setWater(D, 2000));
  assert.equal(mark(d, 'a'), 'feito');
  // Bebeu de verdade: desfazer o bloco não apaga a água.
  assert.equal(waterOn(up(d, markBlock(D, B(d, 'a'), undefined)), D), 2000);
  d = up(d, setWater(D, 1500));
  assert.equal(mark(d, 'a'), undefined);
});

test('água em vários blocos: cada Feito soma a parte dele', () => {
  const water = habit('agua', { goal: 1800, unit: 'ml', step: 300 });
  let d = linkWaterHabit('agua')(base([water], [block('a', 'habito:agua'), block('b', 'habito:agua', '14:00', '14:10'), block('c', 'habito:agua', '18:00', '18:10')]));
  d = up(d, markBlock(D, B(d, 'a'), 'feito'));
  assert.equal(waterOn(d, D), 600);
  d = up(d, markBlock(D, B(d, 'b'), 'feito'));
  d = up(d, setWater(D, 1800));
  assert.equal(mark(d, 'c'), 'feito');
  d = up(d, setWater(D, 1500));
  assert.deepEqual([mark(d, 'a'), mark(d, 'b'), mark(d, 'c')], ['feito', 'feito', undefined]);
});

test('sono: Vou dormir conclui o bloco da noite, também depois da meia-noite; o cochilo não', () => {
  const start = base([], [block('noite', 'sono', '23:00', '23:30'), block('soneca', 'sono', '14:00', '14:30')]);
  let d = up(start, goToBed(D, '23:10'), '23:10');
  assert.equal(mark(d, 'noite'), 'feito');
  assert.equal(mark(d, 'soneca'), undefined);
  assert.equal(mark(up(d, cancelNight(), '23:11'), 'noite'), undefined);
  d = up(d, wakeUp(T, '07:00'), '07:00', T);
  assert.equal(mark(d, 'noite'), 'feito');
  assert.equal(mark(d, 'noite', T), undefined);
  // 00:40 do dia 24 ainda é a noite do dia 23.
  d = up(start, goToBed(T, '00:40'), '00:40', T);
  assert.equal(mark(d, 'noite'), 'feito');
  assert.equal(mark(d, 'noite', T), undefined);
  // Registrar a noite de manhã (e apagar o registro).
  d = up(start, saveSleep(T, { bed: '23:30', wake: '07:00', feel: null }), '08:00', T);
  assert.equal(mark(d, 'noite'), 'feito');
  assert.equal(mark(up(d, removeSleep(T), '08:01', T), 'noite'), undefined);
});

test('sono: Feito no bloco, à noite, grava a hora de deitar; de dia só marca', () => {
  const start = base([], [block('noite', 'sono', '23:00', '23:30')]);
  let d = up(start, markBlock(D, B(start, 'noite'), 'feito'), '22:50');
  assert.deepEqual(d.health.sleepOpen, { date: D, bed: '22:50' });
  d = up(d, markBlock(D, B(d, 'noite'), undefined), '22:51');
  assert.equal(d.health.sleepOpen, null);
  d = up(start, markBlock(D, B(start, 'noite'), 'feito'), '15:00');
  assert.equal(d.health.sleepOpen, null);
  assert.equal(mark(d, 'noite'), 'feito');
});

test('bloco que cria tarefas: o hábito marca as tarefas, e as tarefas marcam o hábito', () => {
  const save = (d: AppData, fn: Fn) => {
    const once = up(d, fn);
    return settle(once, syncRoutineAgenda(once, D), { today: D, now: '10:00' });
  };
  let d = base([habit('casa')], [block('b', 'habito:casa', '08:00', '08:30', { gen: 'tarefa', subs: ['Louça', 'Lixo'] })]);
  d = save(d, (x) => ({ ...x }));
  assert.equal(d.tasks.length, 2);
  d = save(d, toggleCheck('casa', D));
  assert.ok(d.tasks.every((t) => t.done));
  assert.equal(mark(d, 'b'), 'feito');
  d = save(d, toggleTask(d.tasks[0].id));
  assert.equal(mark(d, 'b'), undefined);
  assert.equal(on(d, 'casa'), false);
  d = save(d, toggleTask(d.tasks[0].id));
  assert.equal(on(d, 'casa'), true);
});

test('nada a ligar: devolve o mesmo objeto; excluir o modelo não desmarca o hábito', () => {
  let d = base([habit('ler')], [block('b', 'habito:ler')]);
  const same = { ...d, notes: [] };
  assert.equal(settle(d, same), same);
  d = up(d, toggleCheck('ler', D));
  d = up(d, (x) => ({ ...x, rotinas: { ...x.rotinas, models: [], marks: {} } }));
  assert.equal(on(d, 'ler'), true);
});

test('bloco já concluído não aparece como o próximo da rotina', () => {
  let d = base([habit('ler')], [block('b', 'habito:ler', '18:00', '18:30'), block('c', '', '20:00', '20:30')]);
  d = up(d, toggleCheck('ler', D));
  const v = routineView(d, D, 10 * 60);
  assert.deepEqual(v && v.kind !== 'noite' && v.later.map((b) => b.id), ['c']);
});
