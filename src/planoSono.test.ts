import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { addNap, cleanPlan, goToBed, normalizeHealth, saveSleep, startNap } from './saude.ts';
import {
  bandDue, bandsClash, bandsOn, bandTitle, currentPlan, endSleepPlan, newSleepPlan, pastPlans, planBed, planDay, planFirst, planLast, planResult, planToSee, planTotal, removeSleepPlan, repeatPlan, saveSleepPlan,
  seeSleepPlan, setSleepGoal, sleepGoalOn, sleptOn,
} from './planoSono.ts';
import { dayToques, draftReminder, reminderEvents, setReminder } from './toques.ts';
import { linkSleepHabit, nightTarget, syncHealthHabits } from './saudeHabitos.ts';
import type { AppData, SleepPlan } from './types.ts';

/** O do print: noite 23:30 às 06:00 e cochilo 18:00 às 18:30 = 7h, a partir da noite de 10/12. */
const plan = (o: Partial<SleepPlan> = {}): SleepPlan => ({
  id: 'p', name: 'Experimento', start: '2026-12-10', days: 10, note: '', ended: false, seen: false, createdAt: '',
  bands: [{ kind: 'noite', start: '23:30', end: '06:00' }, { kind: 'cochilo', start: '18:00', end: '18:30' }], ...o,
});
const withPlan = (o: Partial<SleepPlan> = {}): AppData => saveSleepPlan(plan(o))(emptyData());
const night = (day: string, bed = '23:30', wake = '06:00') => saveSleep(day, { bed, wake, feel: null });

test('dados antigos: meta de 7h e nenhum plano; plano inválido sai, o resto ganha valor padrão', () => {
  const h = normalizeHealth({ sleep: {} });
  assert.equal(h.sleepGoal, 420);
  assert.deepEqual(h.sleepPlans, []);
  assert.equal(normalizeHealth({ sleepGoal: 'x' }).sleepGoal, 420);
  assert.equal(cleanPlan({ id: 'a', start: '2026-12-10', bands: [] }), null);
  assert.equal(cleanPlan({ id: 'a', start: 'hoje', bands: plan().bands }), null);
  const p = cleanPlan({ id: 'a', start: '2026-12-10', days: 900, bands: [{ start: '23:00', end: '07:00', kind: '?' }, { start: '99:00', end: '07:00' }] })!;
  assert.deepEqual([p.name, p.days, p.bands.length, p.bands[0].kind, p.seen], ['Plano de sono', 90, 1, 'noite', false]);
  const d = withPlan();
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).health.sleepPlans, d.health.sleepPlans);
});

test('meta: a noite e os cochilos do dia somam na mesma barra', () => {
  let d = setSleepGoal(450)(emptyData());
  assert.deepEqual(sleptOn(d, '2026-12-11'), { night: 0, naps: 0, total: 0 });
  d = addNap('2026-12-11', { start: '14:00', end: '14:40' })(night('2026-12-11')(d));
  assert.deepEqual(sleptOn(d, '2026-12-11'), { night: 390, naps: 40, total: 430 });
  assert.equal(sleepGoalOn(d, '2026-12-11'), 450);
  assert.equal(setSleepGoal(10)(d).health.sleepGoal, 180);
});

test('período: começa na noite escolhida e conta os dias em que se acorda; nesses dias a meta é a do plano', () => {
  const d = setSleepGoal(480)(withPlan());
  const p = currentPlan(d, '2026-12-10')!;
  assert.deepEqual([planTotal(p), planFirst(p), planLast(p)], [420, '2026-12-11', '2026-12-20']);
  assert.deepEqual(['2026-12-10', '2026-12-11', '2026-12-20', '2026-12-21'].map((x) => sleepGoalOn(d, x)), [480, 420, 420, 480]);
  assert.deepEqual(['2026-12-10', '2026-12-13', '2026-12-20'].map((x) => planDay(p, x)), [0, 3, 10]);
  assert.equal(currentPlan(d, '2026-12-20')?.id, 'p');
  assert.equal(currentPlan(d, '2026-12-21'), null);
  assert.equal(planToSee(d, '2026-12-21')?.id, 'p');
  assert.equal(planToSee(seeSleepPlan('p')(d), '2026-12-21'), null);
  assert.equal(pastPlans(seeSleepPlan('p')(d), '2026-12-21').length, 1);
});

test('planejado × registrado: média só dos dias anotados; hoje entra quando bate a meta', () => {
  let d = withPlan();
  d = addNap('2026-12-11', { start: '18:00', end: '18:30' })(night('2026-12-11')(d)); // 7h
  d = night('2026-12-12', '00:30', '06:00')(d); // 5h30
  d = night('2026-12-14')(d); // hoje, ainda sem o cochilo
  const r = planResult(d, plan(), '2026-12-14');
  assert.deepEqual([r.planned, r.logged, r.average, r.met, r.rows.length], [420, 2, 375, 1, 4]);
  const later = addNap('2026-12-14', { start: '18:00', end: '18:30' })(d);
  assert.deepEqual([planResult(later, plan(), '2026-12-14').logged, planResult(later, plan(), '2026-12-14').met], [3, 2]);
  assert.equal(planResult(d, plan(), '2027-01-10').logged, 3);
  assert.equal(planResult(emptyData(), plan(), '2027-01-10').average, null);
});

test('encerrar hoje guarda os dias que contaram; antes de contar, o plano sai; repetir começa hoje', () => {
  const d = withPlan();
  const e = endSleepPlan('p', '2026-12-13')(d).health.sleepPlans[0];
  assert.deepEqual([e.ended, e.days, planLast(e)], [true, 3, '2026-12-13']);
  assert.equal(currentPlan(endSleepPlan('p', '2026-12-13')(d), '2026-12-13'), null);
  assert.deepEqual(endSleepPlan('p', '2026-12-10')(d).health.sleepPlans, []);
  const again = repeatPlan({ ...e, seen: true }, 'q', '2026-12-13', 'agora');
  assert.deepEqual([again.id, again.start, again.ended, again.seen], ['q', '2026-12-13', false, false]);
  const both = saveSleepPlan(again)(endSleepPlan('p', '2026-12-13')(d));
  assert.equal(currentPlan(both, '2026-12-13')?.id, 'q');
  assert.equal(removeSleepPlan('q')(both).health.sleepPlans.length, 1);
});

test('plano novo usa os horários de Você; faixas no mesmo horário são avisadas, também depois da meia-noite', () => {
  assert.deepEqual(newSleepPlan('n', '2026-12-10', '', { sleep: '22:15', wake: '' }).bands, [{ kind: 'noite', start: '22:15', end: '07:00' }]);
  assert.equal(bandsClash(plan().bands), false);
  assert.equal(bandsClash([{ kind: 'noite', start: '23:30', end: '06:00' }, { kind: 'outro', start: '05:00', end: '07:00' }]), true);
  assert.equal(bandsClash([{ kind: 'noite', start: '23:30', end: '06:00' }, { kind: 'outro', start: '06:00', end: '07:00' }]), false);
});

test('faixas do dia: a noite cai na véspera; de madrugada, no próprio dia', () => {
  const on = (p: SleepPlan, day: string) => bandsOn(p, day).map((b) => b.start);
  assert.deepEqual(on(plan(), '2026-12-10'), ['23:30']);
  assert.deepEqual(on(plan(), '2026-12-15'), ['18:00', '23:30']);
  assert.deepEqual(on(plan(), '2026-12-20'), ['18:00']);
  const late = plan({ bands: [{ kind: 'noite', start: '00:30', end: '07:00' }] });
  assert.deepEqual([on(late, '2026-12-10'), on(late, '2026-12-11'), on(late, '2026-12-20')], [[], ['00:30'], ['00:30']]);
});

test('faixa da vez: meia hora antes, até ser feita; a noite sai depois de 3 horas', () => {
  const d = withPlan();
  const at = (x: AppData, day: string, now: string) => bandDue(x, day, now)?.band.start ?? null;
  assert.deepEqual([at(d, '2026-12-12', '17:29'), at(d, '2026-12-12', '17:30'), at(d, '2026-12-12', '18:29'), at(d, '2026-12-12', '18:30')], [null, '18:00', '18:00', null]);
  assert.deepEqual([at(d, '2026-12-12', '23:00'), at(d, '2026-12-13', '00:20'), at(d, '2026-12-13', '02:30')], ['23:30', '23:30', null]);
  assert.equal(at(startNap('2026-12-12', '17:50')(d), '2026-12-12', '18:00'), null);
  assert.equal(at(goToBed('2026-12-12', '23:10')(d), '2026-12-12', '23:20'), null);
  assert.equal(at(goToBed('2026-12-13', '00:10')(d), '2026-12-13', '00:20'), null);
  const late = withPlan({ bands: [{ kind: 'noite', start: '00:15', end: '07:00' }] });
  assert.deepEqual([at(late, '2026-12-12', '23:50'), at(late, '2026-12-13', '00:20')], ['00:15', '00:15']);
  assert.equal(bandTitle(plan().bands[0]), 'Deitar às 23:30');
});

test('sino: o aviso do plano aparece mesmo no silêncio, e some ao dispensar ou desligar', () => {
  const d = withPlan();
  const ids = (x: AppData, now: string, off = {}) => dayToques(x, '2026-12-12', now, off).filter((t) => t.id === 'planosono');
  const [t] = ids(d, '23:10');
  assert.deepEqual([t.title, t.meta, t.time, t.to, t.key], ['Deitar às 23:30', 'Experimento · 6h30 no plano', '23:30', 'saudehoje', 'toque:planosono:2026-12-12:23:30']);
  assert.equal(ids(d, '23:10', { [t.key]: '2026-12-12' }).length, 0);
  assert.equal(ids(d, '12:00').length, 0);
  assert.equal(ids(emptyData(), '23:10').length, 0);
  const items = { ...d.settings.notices.toques.items, planosono: { on: false, time: '' } };
  assert.equal(ids({ ...d, settings: { ...d.settings, notices: { ...d.settings.notices, toques: { ...d.settings.notices.toques, items } } } }, '23:10').length, 0);
});

test('Google Agenda: só os dias do plano, cada faixa no dia certo, sem as que já foram feitas', () => {
  const base = withPlan({ days: 2 });
  const d = setReminder(base, 'planosono', { ...draftReminder(base, 'planosono'), times: ['18:00', '23:30'] });
  const list = (x: AppData) => reminderEvents(x, '2026-12-10', 14).filter((e) => e.id === 'planosono').map((e) => `${e.day.slice(8)} ${e.time}`);
  assert.deepEqual(list(d), ['10 23:30', '11 18:00', '11 23:30', '12 18:00']);
  assert.deepEqual(list(goToBed('2026-12-10', '22:50')(d)), ['11 18:00', '11 23:30', '12 18:00']);
});

test('hábito dormir no horário: nos dias do plano vale a hora de deitar do plano', () => {
  const habits = normalize({ habits: [{ id: 'h', name: 'Dormir', time: '22:00', kind: 'construir', startDate: '2026-12-01', createdAt: '2026-12-01T10:00:00.000Z' }] }).habits;
  const [h] = habits;
  const base = linkSleepHabit('h')({ ...withPlan(), habits });
  assert.equal(planBed(base, '2026-12-12'), '23:30');
  assert.deepEqual([nightTarget(base, h, '2026-12-12'), nightTarget(base, h, '2026-12-30')], ['23:30', '22:00']);
  const checks = (wake: string) => syncHealthHabits(base, night(wake)(base)).habits[0].checks;
  assert.deepEqual(checks('2026-12-12'), ['2026-12-11']);
  assert.deepEqual(checks('2026-12-30'), []);
});
