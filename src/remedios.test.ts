import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { attributes } from './jornada/rules.ts';
import { wantedEvents } from './calendarSync.ts';
import { healthWeeks } from './saude.ts';
import {
  allTaken, daysText, dosesOn, endFor, intervalTimes, scheduleText, timesOn, totalDoses, endMed, isActiveOn, linkMedsHabit, medCount, medFullDays, medHabitCandidate, newMed, normalizeMeds, removeMed, saveMed,
  timesText, toggleTaken, cyclePhase, lowStock, pausedOn, qtyText, restock, stockLeft, stockOut, stockText, takeDoses, whenText,
} from './remedios.ts';
import type { AppData, Medicine } from './types.ts';

const SUN = '2026-11-15';
const MON = '2026-11-16';

const med = (extra: Partial<Medicine> = {}): Medicine => ({ ...newMed('m1', '2026-11-10', 'x'), name: 'Vitamina D', dose: '1 cápsula', ...extra });
const withMeds = (...ms: Medicine[]): AppData => ms.reduce((d, m) => saveMed(m)(d), normalize({}));

test('dados antigos ganham Remédios vazios; lixo é limpo', () => {
  const h = normalize({}).health;
  assert.deepEqual([h.meds, h.taken, h.medsHabitId], [[], {}, null]);
  const ms = normalizeMeds([{ id: 'a', times: ['20:00', '8h', '08:00', '20:00'], days: [9], start: 'ontem', end: '2026-12-01', remind: 'x', createdAt: '2026-11-01T10:00:00Z' }, { sem: 'id' }]);
  assert.equal(ms.length, 1);
  assert.deepEqual(ms[0].times, ['08:00', '20:00']);
  assert.deepEqual(ms[0].days, [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(ms[0].start, '2026-11-01');
  assert.equal(ms[0].end, '2026-12-01');
  assert.equal(ms[0].remind, true);
  assert.deepEqual(normalize({ health: { taken: { [SUN]: { 'a@08:00': '08:05', ruim: '08:00', 'a@20:00': 'já' }, ontem: {} } } }).health.taken, { [SUN]: { 'a@08:00': '08:05' } });
});

test('doses do dia: horários, dias da semana e período do tratamento', () => {
  const d = withMeds(med({ times: ['08:00', '20:00'] }), med({ id: 'm2', name: 'Antibiótico', times: ['12:00'], days: [1, 3, 5], end: '2026-11-20' }));
  assert.deepEqual(dosesOn(d, SUN).map((x) => `${x.time} ${x.med.name}`), ['08:00 Vitamina D', '20:00 Vitamina D']);
  assert.deepEqual(dosesOn(d, MON).map((x) => x.time), ['08:00', '12:00', '20:00']);
  const antibiotico = d.health.meds.find((m) => m.id === 'm2')!;
  assert.equal(isActiveOn(antibiotico, '2026-11-23'), false); // depois do fim
  assert.equal(isActiveOn(med(), '2026-11-09'), false); // antes do início
  assert.equal(dosesOn(endMed('m1', SUN)(d), MON).length, 1);
  assert.equal(dosesOn(removeMed('m2')(d), MON).length, 2);
});

test('tomei: marca com a hora, desfaz, e todas tomadas fecha o dia', () => {
  let d = withMeds(med({ times: ['08:00', '20:00'] }));
  d = toggleTaken(SUN, 'm1', '08:00', '08:07')(d);
  assert.equal(dosesOn(d, SUN)[0].taken, '08:07');
  assert.equal(allTaken(d, SUN), false);
  d = toggleTaken(SUN, 'm1', '20:00', '21:00')(d);
  assert.equal(allTaken(d, SUN), true);
  d = toggleTaken(SUN, 'm1', '20:00', '21:00')(d);
  assert.equal(dosesOn(d, SUN)[1].taken, null);
  d = toggleTaken(SUN, 'm1', '08:00', '')(d);
  assert.deepEqual(d.health.taken, {});
});

test('hábito ligado é marcado sozinho quando todas as doses do dia foram tomadas', () => {
  const base = withMeds(med({ times: ['08:00', '20:00'] }));
  const habit = normalize({ habits: [{ id: 'h', name: 'Tomar remédio', kind: 'ritual' }] }).habits[0];
  assert.equal(medHabitCandidate([habit])?.id, 'h');
  assert.equal(medHabitCandidate([{ ...habit, name: 'Ler' }]), null);
  let d = linkMedsHabit('h')({ ...base, habits: [habit] });
  d = toggleTaken(SUN, 'm1', '08:00', '08:00')(d);
  assert.deepEqual(d.habits[0].checks, []);
  d = toggleTaken(SUN, 'm1', '20:00', '20:00')(d);
  assert.deepEqual(d.habits[0].checks, [SUN]);
  d = toggleTaken(SUN, 'm1', '20:00', '20:00')(d);
  assert.deepEqual(d.habits[0].checks, []);
  // ligar depois marca os dias que já estavam completos
  let e = toggleTaken(SUN, 'm1', '20:00', '20:00')(toggleTaken(SUN, 'm1', '08:00', '08:00')({ ...base, habits: [habit] }));
  e = linkMedsHabit('h')(e);
  assert.deepEqual(e.habits[0].checks, [SUN]);
});

test('semana e Jornada: doses previstas e tomadas; dia completo vale +3 RES (sem hábito ligado)', () => {
  let d = withMeds(med({ times: ['08:00'] }));
  d = toggleTaken(SUN, 'm1', '08:00', '08:00')(d);
  d = toggleTaken('2026-11-14', 'm1', '08:00', '08:00')(d);
  assert.deepEqual(medCount(d, '2026-11-09', SUN), { planned: 6, taken: 2, fullDays: 2 }); // começou em 10/11
  assert.equal(medFullDays(d, '2026-11-01', SUN), 2);
  assert.equal(attributes(d, SUN).RES, 6);
  assert.equal(medFullDays(linkMedsHabit('h')(d), '2026-11-01', SUN), 0);
  assert.deepEqual(healthWeeks(d, SUN, 1)[0].meds, { planned: 6, taken: 2, fullDays: 2 });
});

test('Google Agenda: um aviso por dose nos próximos 14 dias, só com lembrete ligado e conta ligada', () => {
  const d = withMeds(med({ times: ['08:00', '20:00'] }), med({ id: 'm2', name: 'Sem aviso', remind: false }));
  assert.equal(wantedEvents(d, SUN).filter((e) => e.summary.startsWith('💊')).length, 0); // Google desligado
  const on = { ...d, settings: { ...d.settings, googleCalendar: { ...d.settings.googleCalendar, on: true } } };
  const evs = wantedEvents(on, SUN).filter((e) => e.summary.startsWith('💊'));
  assert.equal(evs.length, 28);
  assert.equal(evs[0].summary, '💊 Vitamina D · 1 cápsula');
  assert.equal(evs[0].start, `${SUN}T08:00:00`);
  assert.equal(new Set(evs.map((e) => e.id)).size, 28);
  assert.ok(evs.every((e) => /^[a-v0-9]+$/.test(e.id)));
});

test('textos de dias e horários', () => {
  assert.equal(daysText([0, 1, 2, 3, 4, 5, 6]), 'todo dia');
  assert.equal(daysText([1, 3, 5]), 'seg, qua e sex');
  assert.equal(timesText(['08:00', '14:00', '20:00']), '08:00, 14:00 e 20:00');
});

test('a cada X horas: horários calculados, todo dia; primeiro e último dia só com as doses do tratamento', () => {
  // antibiótico de 8 em 8 h por 7 dias, começando às 20:00 de domingo
  const m = saveMed(med({ every: 8, first: '20:00', forDays: 7, start: SUN, times: ['09:00'], days: [1] }))(normalize({})).health.meds[0];
  assert.deepEqual(m.times, ['04:00', '12:00', '20:00']);
  assert.deepEqual(m.days, [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(m.end, '2026-11-22'); // o 8º dia completa as doses
  assert.deepEqual(timesOn(m, SUN), ['20:00']);
  assert.deepEqual(timesOn(m, MON), ['04:00', '12:00', '20:00']);
  assert.deepEqual(timesOn(m, '2026-11-22'), ['04:00', '12:00']);
  assert.deepEqual(timesOn(m, '2026-11-23'), []);
  assert.equal(totalDoses(m), 21);
  assert.equal(scheduleText(m), 'de 8 em 8 h a partir das 20:00');
  const d = withMeds(m);
  assert.deepEqual(dosesOn(d, SUN).map((x) => x.time), ['20:00']);
  // primeira dose à meia-noite: 7 dias inteiros
  const zero = saveMed(med({ every: 6, first: '00:00', forDays: 2, start: SUN }))(normalize({})).health.meds[0];
  assert.deepEqual([zero.times, zero.end, totalDoses(zero)], [['00:00', '06:00', '12:00', '18:00'], '2026-11-16', 8]);
  assert.deepEqual(intervalTimes('07:30', 12), ['07:30', '19:30']);
});

test('por quantos dias com horários fixos; intervalo inválido volta a horários fixos', () => {
  const m = saveMed(med({ times: ['08:00', '20:00'], forDays: 5, start: SUN }))(normalize({})).health.meds[0];
  assert.deepEqual([m.end, totalDoses(m), timesOn(m, SUN)], ['2026-11-19', 10, ['08:00', '20:00']]);
  assert.equal(endFor({ start: SUN, every: null, first: '08:00', forDays: null }), null);
  const bad = normalizeMeds([{ id: 'x', every: 5, first: '25:00', forDays: 0, times: ['10:00'] }])[0];
  assert.deepEqual([bad.every, bad.first, bad.forDays, bad.times], [null, '10:00', null, ['10:00']]);
  // remédios antigos (sem os campos novos) continuam iguais
  const old = normalizeMeds([{ id: 'o', times: ['08:00'], start: SUN }])[0];
  assert.deepEqual([old.every, old.forDays, old.end, totalDoses(old)], [null, null, null, null]);
});

test('Google Agenda: com "a cada X horas", os avisos seguem as doses do tratamento', () => {
  const d = withMeds(med({ every: 12, first: '20:00', forDays: 1, start: SUN }));
  const on = { ...d, settings: { ...d.settings, googleCalendar: { ...d.settings.googleCalendar, on: true } } };
  const evs = wantedEvents(on, SUN).filter((e) => e.summary.startsWith('💊')).map((e) => e.start);
  assert.deepEqual(evs, [`${SUN}T20:00:00`, `${MON}T08:00:00`]);
});

// ---------- 4B: ciclo com pausa ----------

test('ciclo com pausa: 21 dias sim, 7 não, contado do começo', () => {
  const pill = med({ start: '2026-11-01', cycle: { on: 21, off: 7 }, days: [1] });
  const d = withMeds(pill);
  const m = d.health.meds[0];
  assert.deepEqual(m.days, [0, 1, 2, 3, 4, 5, 6]); // com pausa, os dias são os do ciclo
  assert.equal(dosesOn(d, '2026-11-21').length, 1); // 21º dia
  assert.equal(dosesOn(d, '2026-11-22').length, 0); // 1º da pausa
  assert.equal(dosesOn(d, '2026-11-28').length, 0); // último da pausa
  assert.equal(dosesOn(d, '2026-11-29').length, 1); // cartela nova
  assert.equal(dosesOn(d, '2026-10-31').length, 0); // antes do começo
  assert.deepEqual(cyclePhase(m, '2026-11-10'), { paused: false, last: '2026-11-21' });
  assert.deepEqual(cyclePhase(m, '2026-11-25'), { paused: true, last: '2026-11-28' });
  assert.equal(whenText(m), '21 dias sim, 7 não');
  // A pausa não conta como falta: 28 dias, 21 doses.
  assert.equal(medCount(d, '2026-11-01', '2026-11-28').planned, 21);
});

test('ciclo com pausa: em pausa, diz quando volta; tratamento que acaba antes não volta', () => {
  const pill = med({ start: '2026-11-01', cycle: { on: 21, off: 7 } });
  assert.deepEqual(pausedOn(withMeds(pill), '2026-11-22').map((x) => [x.med.id, x.back]), [['m1', '2026-11-29']]);
  assert.equal(pausedOn(withMeds(pill), '2026-11-21').length, 0);
  assert.equal(pausedOn(withMeds({ ...pill, end: '2026-11-24' }), '2026-11-22').length, 0);
});

test('ciclo com pausa: dados antigos ficam sem pausa, lixo é limpo e "a cada X horas" não tem ciclo', () => {
  const get = (extra: object) => normalizeMeds([{ id: 'a', ...extra }])[0].cycle;
  assert.equal(get({}), null);
  assert.equal(get({ cycle: { on: 0, off: 7 } }), null);
  assert.equal(get({ cycle: { on: 21 } }), null);
  assert.equal(get({ cycle: { on: 21, off: 7 }, every: 8 }), null);
  assert.deepEqual(get({ cycle: { on: 21, off: 7 } }), { on: 21, off: 7 });
});

test('ciclo com pausa: o Google Agenda não avisa nos dias de pausa', () => {
  const base = withMeds(med({ start: '2026-11-01', cycle: { on: 21, off: 7 } }));
  const d = { ...base, settings: { ...base.settings, googleCalendar: { ...base.settings.googleCalendar, on: true, meds: true } } };
  const days = wantedEvents(d, '2026-11-20').filter((e) => e.kind === 'remedio').map((e) => e.start.slice(0, 10));
  assert.deepEqual(days.slice(0, 3), ['2026-11-20', '2026-11-21', '2026-11-29']);
});

// ---------- 4B: estoque ----------

test('estoque: "Tomei" desconta, desfazer devolve e marcar de novo não desconta duas vezes', () => {
  let d = withMeds(med({ times: ['08:00', '20:00'], stock: { left: 10, per: 2, box: 30 } }), med({ id: 'm2', name: 'Sem estoque' }));
  const left = () => d.health.meds[0].stock!.left;
  d = toggleTaken(SUN, 'm1', '08:00', '08:05')(d);
  assert.equal(left(), 8);
  d = takeDoses(SUN, ['m1@08:00', 'm1@20:00', 'm2@08:00'], '20:01')(d);
  assert.equal(left(), 6);
  d = takeDoses(SUN, ['m1@08:00', 'm1@20:00'], null)(d);
  assert.equal(left(), 10);
  assert.equal(takeDoses(SUN, ['m1@08:00'], null)(d).health.meds[0].stock!.left, 10); // já estava desmarcada
  assert.equal(d.health.meds[1].stock, null);
});

test('estoque: até quando dá, contando só as doses que faltam hoje, a pausa e o fim do tratamento', () => {
  const s = (left: number, per = 1) => ({ left, per, box: 30 });
  const of = (extra: Partial<Medicine>) => { const d = withMeds(med(extra)); return { d, out: stockOut(d, d.health.meds[0], SUN) }; };
  assert.equal(of({ stock: s(3) }).out, '2026-11-18'); // 15, 16 e 17
  assert.equal(of({ stock: s(0) }).out, SUN);
  assert.equal(of({ stock: s(1.5, 0.5) }).out, '2026-11-18'); // meio por vez
  assert.equal(of({ stock: s(5), end: '2026-11-19' }).out, null); // dá até o fim
  assert.equal(of({}).out, null); // sem estoque anotado
  // Cartela de 21 que acaba junto com a pausa: só falta na cartela nova.
  assert.equal(of({ start: '2026-11-01', cycle: { on: 21, off: 7 }, stock: s(7) }).out, '2026-11-29');
  // Tomou a última hoje: falta só amanhã.
  const d = toggleTaken(SUN, 'm1', '08:00', '08:00')(withMeds(med({ stock: s(1) })));
  assert.equal(stockOut(d, d.health.meds[0], SUN), MON);
  assert.equal(stockText(d, d.health.meds[0], SUN), 'acabou · falta a partir de 16/11');
});

test('estoque: avisa 7 dias antes de faltar, do mais urgente para o menos', () => {
  const s = (left: number) => ({ left, per: 1, box: 30 });
  const d = withMeds(med({ id: 'a', name: 'A', stock: s(7) }), med({ id: 'b', name: 'B', stock: s(8) }), med({ id: 'c', name: 'C', stock: s(0) }), med({ id: 'e', name: 'E' }));
  assert.deepEqual(lowStock(d, SUN).map((x) => x.med.id), ['c', 'a']);
});

test('estoque: Comprei soma a última quantidade, sem levar o que ficou negativo', () => {
  const d = withMeds(med({ stock: { left: -2, per: 1, box: 30 } }));
  assert.equal(stockLeft(d.health.meds[0]), 0);
  assert.equal(restock('m1')(d).health.meds[0].stock!.left, 30);
  assert.equal(restock('m1')(withMeds(med())).health.meds[0].stock, null);
});

test('estoque: dados antigos ficam sem estoque e lixo é limpo', () => {
  const get = (stock: unknown) => normalizeMeds([{ id: 'a', stock }])[0].stock;
  assert.equal(get(undefined), null);
  assert.equal(get({ left: 'x' }), null);
  assert.deepEqual(get({ left: 30 }), { left: 30, per: 1, box: 30 });
  assert.deepEqual(get({ left: 12.3, per: 0, box: -1 }), { left: 12.5, per: 1, box: 12.5 });
  assert.deepEqual([0, 0.5, 1, 12.5].map(qtyText), ['0', '½', '1', '12½']);
});
