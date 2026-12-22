import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize, normalizeHabit } from './data.ts';
import { atRiskToday, autoOn, consistency, graduate, habitsOfDay, habitStreak, isDone, progressToRitual, setAmount, setAuto } from './habits.ts';
import { answerCheck, answerOf, lateChecks, weekChecks } from './rituais.ts';
import { allNotices } from './notices.ts';
import { baseStats } from './journey.ts';
import { missionsToday } from './jornada/missions.ts';
import { markLinked } from './practices.ts';
import { weekReview } from './review.ts';
import { addDays, todayISO } from './utils.ts';
import type { AppData, Habit } from './types.ts';

// Semana de seg 07/12 a dom 13/12/2026.
const WEEK = '2026-12-07';
const SUN = '2026-12-13';
const TUE = '2026-12-15';
const ritual = (p: Partial<Habit> = {}): Habit =>
  normalizeHabit({ id: 'ler', name: 'Ler', kind: 'ritual', attrs: ['INT'], createdAt: '2026-12-01T12:00:00', checks: ['2026-12-05', '2026-12-06'], auto: [{ from: WEEK, to: null }], ...p });
const withHabit = (h: Habit): AppData => ({ ...emptyData(), habits: [h] });
const only = (d: AppData) => d.habits[0];

test('rituais antigos entram no automático hoje; hábito, escolha manual e ligados à Saúde não', () => {
  const raw = { id: 'a', name: 'A', createdAt: '2026-10-01T12:00:00' };
  assert.deepEqual(normalizeHabit({ ...raw, kind: 'ritual' }).auto, [{ from: todayISO(), to: null }]);
  assert.deepEqual(normalizeHabit({ ...raw, kind: 'construir' }).auto, []);
  assert.equal(autoOn(normalizeHabit({ ...raw, kind: 'ritual', auto: [] })), false);
  const d = normalize({ version: 2, habits: [{ ...raw, kind: 'ritual' }], health: { medsHabitId: 'a' } });
  assert.equal(autoOn(d.habits[0]), false);
  const again = normalize(JSON.parse(JSON.stringify(withHabit(ritual()))));
  assert.deepEqual(only(again).auto, [{ from: WEEK, to: null }]);
});

test('no automático: sai do dia, dos avisos e das missões, e conta como feito', () => {
  const h = ritual();
  const d = withHabit(h);
  assert.equal(habitsOfDay(d.habits, TUE).rituals.length, 0);
  assert.equal(missionsToday(d, TUE).filter((m) => m.kind === 'ritual').length, 0);
  assert.ok(!allNotices(d, TUE, new Date(2026, 11, 15, 11)).some((n) => n.kind === 'habito'));
  assert.equal(habitStreak(h, TUE), 11); // 05 e 06 marcados + 07 a 15
  assert.equal(consistency(h, SUN, 7), 1);
  assert.equal(atRiskToday(h, TUE), false);
  const r = weekReview(d, WEEK, TUE).routine[0];
  assert.deepEqual([r.done, r.scheduled], [7, 7]);
  // Dias fora da programação continuam de fora.
  assert.equal(isDone(ritual({ days: [1] }), '2026-12-08'), false);
});

test('prática ligada e quantidade não marcam o dia no automático (sem XP diário)', () => {
  const d = withHabit(ritual({ link: 'leitura' }));
  assert.equal(only(markLinked('leitura', '', TUE)(d)).checks.length, 2);
  const q = withHabit(ritual({ goal: 10, unit: 'páginas' }));
  const after = only(setAmount('ler', TUE, 10)(q));
  assert.deepEqual([after.checks.length, after.amounts[TUE]], [2, 10]);
});

test('Marcar todo dia: volta para a lista sem perder o que contou', () => {
  const d = setAuto('ler', false, TUE)(withHabit(ritual()));
  assert.deepEqual(only(d).auto, [{ from: WEEK, to: '2026-12-14' }]);
  assert.equal(habitsOfDay(d.habits, TUE).rituals.length, 1);
  assert.equal(habitStreak(only(d), TUE), 10);
  assert.equal(autoOn(only(setAuto('ler', true, TUE)(d))), true);
});

test('virar ritual já entra no automático', () => {
  const d = graduate('ler', TUE)(withHabit(ritual({ kind: 'construir', auto: [] })));
  assert.deepEqual([only(d).kind, only(d).auto], ['ritual', [{ from: TUE, to: null }]]);
});

test('conferência: abre no domingo; firme e falhei seguem no automático; XP uma vez por semana', () => {
  const d = withHabit(ritual());
  assert.equal(answerCheck('ler', WEEK, 'firme', '2026-12-12')(d).habits[0].autoChecks.length, 0);
  const a = answerCheck('ler', WEEK, 'firme', SUN)(d);
  const b = answerCheck('ler', WEEK, 'falhei', TUE)(a);
  assert.equal(answerOf(only(b), WEEK), 'falhei');
  assert.equal(only(b).autoChecks.length, 1);
  assert.equal(autoOn(only(b)), true);
  assert.equal(habitStreak(only(b), TUE), 11, 'só anota');
  assert.equal(baseStats(b, TUE).xp - baseStats(d, TUE).xp, 30);
  assert.equal(baseStats(d, addDays(TUE, 30)).xp, baseStats(d, TUE).xp, 'sem XP por dia');
});

test('perdi o ritmo: volta a ser hábito, com histórico, contagem nova e sem inflar o XP', () => {
  const d = withHabit(ritual());
  const p = answerCheck('ler', WEEK, 'perdi', TUE)(d);
  const h = only(p);
  assert.deepEqual([h.kind, autoOn(h), h.checks.length], ['construir', false, 2]);
  assert.equal(habitsOfDay(p.habits, TUE).building.length, 1);
  assert.equal(progressToRitual(h).done, 0);
  assert.equal(progressToRitual({ ...h, checks: [...h.checks, TUE] }).done, 1);
  assert.equal(baseStats(p, TUE).xp - baseStats(d, TUE).xp, 30);
  assert.equal(weekChecks(p, WEEK, TUE)[0].answer, 'perdi');
});

test('aviso Confira seus rituais: de terça a sábado, até responder', () => {
  const d = withHabit(ritual());
  assert.equal(lateChecks(d, SUN), null);
  assert.equal(lateChecks(d, '2026-12-14'), null);
  assert.deepEqual(lateChecks(d, TUE), { week: WEEK, names: ['Ler'] });
  const has = (x: AppData) => allNotices(x, TUE, new Date(2026, 11, 15, 11)).some((n) => n.kind === 'rituais');
  assert.ok(has(d));
  assert.ok(!has(answerCheck('ler', WEEK, 'firme', TUE)(d)));
  assert.equal(lateChecks(withHabit(ritual({ archivedAt: SUN })), TUE), null);
});
