import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultRoutine, fillWeek, formatMinutes, lateSlots, lateToToday, mondayOf, newSlot, normalizeSchedule, removeSlot, saveRoutine, setSlotDone, slotTitle, studyEvents, studyQueue, studyStreak, syncStudyEvents, updateSlot, weekdayOf, weekLabel, weekSummary } from './cronograma.ts';
import { emptyStudy, library, newCycle, normalizeStudy } from './estudos.ts';
import { emptyData } from './data.ts';
import type { StudyData } from './types.ts';

const TODAY = '2026-12-05'; // sábado
const setup = (): StudyData => {
  const s = emptyStudy();
  const lib = library(s);
  const tr = lib.track('en-a1-contatos')!;
  const ia = lib.track('ia-prompts')!;
  const c1 = { ...newCycle({ trackId: tr.id, topicIds: tr.topics.slice(0, 4).map((t) => t.id), name: 'Inglês', notebookId: null, today: '2026-11-01' }), id: 'c1' };
  c1.topics[0] = { ...c1.topics[0], status: 'feito', doneAt: '2026-11-02' };
  const c2 = { ...newCycle({ trackId: ia.id, topicIds: ia.topics.slice(0, 2).map((t) => t.id), name: 'Prompts', notebookId: null, today: '2026-11-20' }), id: 'c2' };
  return { ...s, cycles: [c2, c1] };
};

test('datas: segunda da semana, dia da semana e nome da semana', () => {
  assert.equal(mondayOf('2026-12-05'), '2026-11-30');
  assert.equal(mondayOf('2026-12-06'), '2026-11-30'); // domingo fica na semana que começou na segunda
  assert.equal(mondayOf('2026-11-30'), '2026-11-30');
  assert.equal(weekdayOf('2026-11-30'), 0);
  assert.equal(weekdayOf('2026-12-06'), 6);
  assert.equal(weekLabel('2026-11-30'), '30 nov – 6 dez');
  assert.deepEqual([formatMinutes(45), formatMinutes(60), formatMinutes(90)], ['45 min', '1h', '1h30']);
});

test('fila: próximos tópicos dos ciclos em andamento, na ordem, sem os concluídos nem os já marcados', () => {
  const s = setup();
  const q = studyQueue(s, TODAY);
  // Ciclo mais antigo primeiro (Inglês), sem o tópico concluído.
  assert.deepEqual(q.map((x) => x.cycleId), ['c1', 'c1', 'c1', 'c2', 'c2']);
  const booked = { ...s, schedule: { ...s.schedule, slots: [newSlot({ date: TODAY, time: '19:30', minutes: 45, topicId: q[0].topicId, cycleId: 'c1' })] } };
  assert.equal(studyQueue(booked, TODAY)[0].topicId, q[1].topicId);
  // Horário antigo não feito não segura o tópico (ele volta para a fila).
  const old = { ...s, schedule: { ...s.schedule, slots: [newSlot({ date: '2026-12-01', time: '19:30', minutes: 45, topicId: q[0].topicId, cycleId: 'c1' })] } };
  assert.equal(studyQueue(old, TODAY)[0].topicId, q[0].topicId);
  const fim = { ...s, cycles: s.cycles.map((c) => ({ ...c, finishedAt: TODAY })) };
  assert.equal(studyQueue(fim, TODAY).length, 0);
});

test('rotina: monta a semana de hoje em diante, uma vez só, e a próxima ao salvar', () => {
  let s = setup();
  s = saveRoutine(s, { ...defaultRoutine(), days: [0, 2, 5, 6], time: '20:00', minutes: 30 }, TODAY);
  const esta = s.schedule.slots.filter((x) => mondayOf(x.date) === '2026-11-30');
  // Segunda e quarta já passaram: só sábado (hoje) e domingo.
  assert.deepEqual(esta.map((x) => x.date), ['2026-12-05', '2026-12-06']);
  assert.ok(esta.every((x) => x.time === '20:00' && x.minutes === 30 && x.fromRoutine && x.agenda));
  const prox = s.schedule.slots.filter((x) => mondayOf(x.date) === '2026-12-07');
  assert.deepEqual(prox.map((x) => x.date), ['2026-12-07', '2026-12-09', '2026-12-12', '2026-12-13']);
  // Os tópicos seguem a fila: os 3 de Inglês e depois Prompts, sem repetir.
  const topics = s.schedule.slots.map((x) => x.topicId).filter(Boolean);
  assert.equal(topics.length, 5);
  assert.equal(new Set(topics).size, 5);
  assert.equal(s.schedule.slots[5].topicId, null); // acabou a fila: estudo livre
  assert.equal(s.schedule.slots[5].title, 'Estudo livre');
  // Pular um horário: a semana não é montada de novo.
  const pulado = removeSlot(s, esta[0].id);
  assert.equal(fillWeek(pulado, '2026-11-30', TODAY).schedule.slots.length, pulado.schedule.slots.length);
  // Semana nova (ainda não montada) é montada ao abrir.
  const outra = fillWeek(s, '2026-12-14', TODAY);
  assert.equal(outra.schedule.slots.length - s.schedule.slots.length, 4);
  // Mudar a rotina refaz só os horários da rotina não feitos de hoje em diante; o resto fica.
  const livre = newSlot({ date: '2026-12-08', time: '07:00', minutes: 15, title: 'Revisar' });
  let t = { ...s, schedule: { ...s.schedule, slots: [...s.schedule.slots, livre] } };
  t = setSlotDone(t, esta[0].id, true, TODAY);
  t = saveRoutine(t, { ...defaultRoutine(), days: [1], time: '06:00' }, TODAY);
  assert.ok(t.schedule.slots.some((x) => x.id === livre.id));
  assert.ok(t.schedule.slots.some((x) => x.id === esta[0].id && x.done));
  assert.deepEqual(t.schedule.slots.filter((x) => x.fromRoutine && !x.done).map((x) => [x.date, x.time]), [['2026-12-08', '06:00']]);
  // Sem rotina, nada é montado.
  const semRotina = setup();
  assert.equal(fillWeek(semRotina, '2026-11-30', TODAY), semRotina);
});

test('marcar estudado conclui o tópico no ciclo; desmarcar volta como estava', () => {
  let s = setup();
  const q = studyQueue(s, TODAY)[0];
  const sl = newSlot({ date: TODAY, time: '19:30', minutes: 45, topicId: q.topicId, cycleId: q.cycleId });
  s = { ...s, cycles: s.cycles.map((c) => (c.id === 'c1' ? { ...c, topics: c.topics.map((t) => (t.id === q.topicId ? { ...t, status: 'andando' as const } : t)) } : c)), schedule: { ...s.schedule, slots: [sl] } };
  const feito = setSlotDone(s, sl.id, true, TODAY);
  assert.equal(feito.cycles.find((c) => c.id === 'c1')!.topics.find((t) => t.id === q.topicId)!.status, 'feito');
  assert.equal(feito.schedule.slots[0].prevStatus, 'andando');
  const volta = setSlotDone(feito, sl.id, false, TODAY);
  assert.equal(volta.cycles.find((c) => c.id === 'c1')!.topics.find((t) => t.id === q.topicId)!.status, 'andando');
  assert.equal(setSlotDone(s, sl.id, false, TODAY), s);
  // Estudo livre só marca o horário.
  const livre = newSlot({ date: TODAY, time: '10:00', minutes: 30, title: 'Ler' });
  const l2 = setSlotDone({ ...s, schedule: { ...s.schedule, slots: [livre] } }, livre.id, true, TODAY);
  assert.equal(l2.schedule.slots[0].done, true);
  assert.deepEqual(l2.cycles, s.cycles);
});

test('resumo da semana, atrasados e sequência', () => {
  let s = setup();
  const a = newSlot({ date: '2026-12-01', time: '19:30', minutes: 45, title: 'A' });
  const b = newSlot({ date: '2026-12-03', time: '19:30', minutes: 60, title: 'B' });
  const c = newSlot({ date: TODAY, time: '08:00', minutes: 30, title: 'C' });
  s = { ...s, schedule: { routine: { ...defaultRoutine(), goalHours: 4 }, slots: [a, b, c], filled: [] } };
  s = setSlotDone(s, a.id, true, TODAY);
  const w = weekSummary(s, '2026-11-30', TODAY);
  assert.deepEqual([w.plannedMinutes, w.doneMinutes, w.goalMinutes, w.count, w.doneCount], [135, 45, 240, 3, 1]);
  assert.deepEqual(w.days.map((d) => d.state), ['vazio', 'feito', 'vazio', 'atrasado', 'vazio', 'planejado', 'vazio']);
  assert.deepEqual(lateSlots(s, TODAY).map((x) => x.title), ['B']);
  const hoje = lateToToday(s, TODAY);
  assert.equal(hoje.schedule.slots.find((x) => x.id === b.id)!.date, TODAY);
  assert.equal(lateSlots(hoje, TODAY).length, 0);
  // Mudar dia, horário e duração.
  const m = updateSlot(s, c.id, { date: '2026-12-06', time: '09:00', minutes: 90 });
  assert.deepEqual(['date', 'time', 'minutes'].map((k) => (m.schedule.slots.find((x) => x.id === c.id) as unknown as Record<string, unknown>)[k]), ['2026-12-06', '09:00', 90]);
  // Sequência: semanas seguidas com algum estudo feito.
  const prev = setSlotDone({ ...s, schedule: { ...s.schedule, slots: [...s.schedule.slots, newSlot({ date: '2026-11-25', time: '19:00', minutes: 30, title: 'P' })] } }, '', true, TODAY);
  const p2 = { ...prev, schedule: { ...prev.schedule, slots: prev.schedule.slots.map((x) => (x.title === 'P' ? { ...x, done: true } : x)) } };
  assert.equal(studyStreak(p2, TODAY), 2);
  assert.equal(studyStreak(setup(), TODAY), 0);
});

test('Agenda: compromissos "de Estudos" criados, atualizados e tirados; o resto da Agenda fica', () => {
  let s = setup();
  const lib = library(s);
  const q = studyQueue(s, TODAY)[0];
  const sl = newSlot({ date: TODAY, time: '19:30', minutes: 45, topicId: q.topicId, cycleId: q.cycleId });
  const fora = newSlot({ date: TODAY, time: '07:00', minutes: 15, title: 'Café com inglês', agenda: false });
  s = { ...s, schedule: { ...s.schedule, slots: [sl, fora] } };
  assert.deepEqual(studyEvents(s, lib).map((e) => [e.title, e.time, e.origin]), [[`Estudar: ${slotTitle(s, lib, sl).title}`, '19:30', 'ciclos/semana/2026-11-30']]);
  const mine = { id: 'meu', title: 'Dentista', date: TODAY, time: '10:00', location: '', description: '' };
  let d = { ...emptyData(), study: s, events: [mine] };
  d = syncStudyEvents(d, lib);
  assert.deepEqual(d.events.map((e) => e.id), ['meu', `st-${sl.id}`]);
  assert.equal(syncStudyEvents(d, lib), d);
  // Local escrito na Agenda fica; mudar o horário atualiza; tirar da Agenda remove.
  d = { ...d, events: d.events.map((e) => (e.id === `st-${sl.id}` ? { ...e, location: 'Biblioteca' } : e)) };
  d = syncStudyEvents({ ...d, study: updateSlot(d.study, sl.id, { time: '21:00' }) }, lib);
  assert.deepEqual([d.events[1].time, d.events[1].location], ['21:00', 'Biblioteca']);
  d = syncStudyEvents({ ...d, study: updateSlot(d.study, sl.id, { agenda: false }) }, lib);
  assert.deepEqual(d.events.map((e) => e.id), ['meu']);
});

test('dados antigos e backups', () => {
  assert.deepEqual(normalizeStudy({}).schedule, { routine: null, slots: [], filled: [] });
  const n = normalizeSchedule({ routine: { days: [5, 0, 0, 9, 'x'], time: 'lixo', minutes: -3, goalHours: 2, agenda: false }, slots: [{ id: 'a', date: '2026-12-05', topicId: 't', done: true, prevStatus: 'xyz' }, { id: 'b', date: 'ontem' }, { date: '2026-12-05' }], filled: ['2026-11-30', 3] });
  assert.deepEqual(n.routine, { days: [0, 5], time: '19:30', minutes: 45, goalHours: 2, agenda: false });
  assert.deepEqual(n.slots.map((x) => [x.id, x.time, x.minutes, x.done, x.prevStatus, x.agenda, x.fromRoutine]), [['a', '19:30', 45, true, null, true, false]]);
  assert.deepEqual(n.filled, ['2026-11-30']);
  const s = saveRoutine(setup(), defaultRoutine(), TODAY);
  assert.deepEqual(normalizeStudy(JSON.parse(JSON.stringify(s))).schedule, s.schedule);
});
