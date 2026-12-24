import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lateSlots, newSlot, setSlotDone, studyQueue, weekSummary } from './cronograma.ts';
import { normalize } from './data.ts';
import { finishTopic, restoreCycle } from './estudosWidgets.ts';
import { studiedOn } from './estudosDia.ts';
import { addSession } from './foco.ts';
import { toggleCheck } from './habits.ts';
import { baseStats, REWARDS } from './journey.ts';
import { blocksFor, markBlock, markOf } from './rotinas.ts';
import type { AppData, FocusSession, StudyData } from './types.ts';
import { settle } from './umaVez.ts';

const D = '2026-12-23'; // quarta-feira
const MON = '2026-12-21';
type Fn = (d: AppData) => AppData;
const up = (d: AppData, fn: Fn, now = '20:30', today = D) => settle(d, fn(d), { today, now });
const study = (fn: (s: StudyData) => StudyData): Fn => (d) => ({ ...d, study: fn(d.study) });
let n = 0;
const foco = (topicId: string | null, minutes: number, extra: Partial<FocusSession> = {}): FocusSession => ({ id: `f${n++}`, mode: 'pomo', topicId, label: 'Estudo livre', startedAt: `${D}T15:00:00`, endedAt: `${D}T15:45:00`, minutes, log: [], ...extra });
const drop = (id: string) => study((s) => ({ ...s, focus: s.focus.filter((f) => f.id !== id) }));
const block = (id: string, link: string, start = '19:30', end = '20:15') => ({ id, name: id, link, start, end, color: '#38bdf8' });

function base(slots = [newSlot({ date: D, time: '19:30', minutes: 45, topicId: 't1', cycleId: 'c1' })], blocks = [block('be', 'estudos')]): AppData {
  const d = normalize({
    habits: [{ id: 'estudar', name: 'Estudar', kind: 'construir', startDate: '2026-01-01', link: 'estudos' }],
    rotinas: { models: [{ id: 'm', name: 'Dia', blocks }], week: ['m', 'm', 'm', 'm', 'm', 'm', 'm'] },
    study: { cycles: [{ id: 'c1', name: 'Ciclo', trackId: 'x', startedAt: '2026-12-01', createdAt: '2026-12-01T00:00:00Z', topics: [{ id: 't1', status: 'afazer' }, { id: 't2', status: 'afazer' }] }] },
  });
  return { ...d, study: { ...d.study, schedule: { ...d.study.schedule, slots } } };
}
const slot = (d: AppData, i = 0) => d.study.schedule.slots[i];
const topic = (d: AppData, id = 't1') => d.study.cycles[0].topics.find((t) => t.id === id)!.status;
const mark = (d: AppData, id = 'be', day = D) => markOf(d.rotinas, day, id);
const habit = (d: AppData, day = D) => d.habits[0].checks.includes(day);
const minutes = (d: AppData) => weekSummary(d.study, MON, D).doneMinutes;
const B = (d: AppData, id = 'be') => blocksFor(d.rotinas, D).find((b) => b.id === id)!;

test('Foco de 10 min marca o horário, o bloco e o hábito, sem concluir o tópico; apagar a sessão desfaz', () => {
  let d = base();
  const short = foco('t1', 6);
  d = up(d, study((s) => addSession(s, short)));
  assert.deepEqual([slot(d).done, mark(d), habit(d), minutes(d)], [false, undefined, false, 6]);
  // Duas sessões curtas somam 10.
  const more = foco('t1', 4);
  d = up(d, study((s) => addSession(s, more)));
  assert.deepEqual([slot(d).done, slot(d).byFocus, topic(d), mark(d), habit(d), minutes(d)], [true, D, 'andando', 'feito', true, 10]);
  // O tópico volta para a fila, e o campo novo sobrevive ao backup.
  assert.deepEqual(studyQueue(d.study, D).map((q) => q.topicId), ['t1', 't2']);
  assert.equal(slot(normalize(JSON.parse(JSON.stringify(d)))).byFocus, D);
  d = up(d, drop(more.id));
  assert.deepEqual([slot(d).done, slot(d).byFocus, mark(d), habit(d), minutes(d)], [false, null, undefined, false, 6]);
});

test('o bloco marcado pelo estudo não dá XP de novo: só o hábito', () => {
  const d = base();
  const xp = baseStats(d, D).xp;
  const e = up(d, study((s) => addSession(s, foco('t1', 45))));
  assert.equal(baseStats(e, D).xp - xp, REWARDS.construir.xp);
});

test('Destravar uma tarefa não é estudo', () => {
  const d = up(base(), study((s) => addSession(s, foco(null, 30, { label: 'Destravar: Lavar a louça' }))));
  assert.deepEqual([mark(d), habit(d), minutes(d), studiedOn(d, D)], [undefined, false, 0, false]);
});

test('estudo livre: só o horário com o mesmo nome; sem horário no dia, vale o último atrasado', () => {
  const livre = newSlot({ date: D, time: '08:00', minutes: 30, title: 'Estudo livre' });
  const late1 = newSlot({ date: '2026-12-21', time: '19:30', minutes: 45, topicId: 't1', cycleId: 'c1' });
  const late2 = newSlot({ date: '2026-12-22', time: '19:30', minutes: 45, topicId: 't1', cycleId: 'c1' });
  let d = base([livre, late1, late2]);
  d = up(d, study((s) => addSession(s, foco(null, 25))));
  assert.deepEqual(d.study.schedule.slots.map((x) => x.done), [true, false, false]);
  d = up(d, study((s) => addSession(s, foco('t1', 25))));
  assert.deepEqual(d.study.schedule.slots.map((x) => x.done), [true, false, true]);
  // O tempo conta uma vez, no dia do Foco.
  assert.equal(minutes(d), 50);
});

test('concluir o tópico em qualquer lugar fecha os horários dele; desfazer reabre', () => {
  const amanha = newSlot({ date: '2026-12-25', time: '19:30', minutes: 45, topicId: 't1', cycleId: 'c1' });
  let d = base([...base().study.schedule.slots, amanha]);
  const snap = d.study.cycles[0];
  d = up(d, study((s) => finishTopic(s, 'c1', 't1', D)));
  assert.deepEqual([slot(d).done, slot(d, 1).done, mark(d), habit(d)], [true, true, 'feito', true]);
  assert.equal(lateSlots(d.study, '2026-12-24').length, 0);
  d = up(d, study((s) => restoreCycle(s, snap)));
  assert.deepEqual([slot(d).done, slot(d, 1).done, topic(d), mark(d), habit(d)], [false, false, 'afazer', undefined, false]);
});

test('marcar e desmarcar na Semana segue como antes e leva o resto junto', () => {
  let d = base();
  const id = slot(d).id;
  d = up(d, study((s) => setSlotDone(s, id, true, D)));
  assert.deepEqual([topic(d), mark(d), habit(d), minutes(d)], ['feito', 'feito', true, 45]);
  // Marcado à mão e com Foco no mesmo tópico: vale o maior, não a soma.
  d = up(d, study((s) => addSession(s, foco('t1', 20))));
  assert.equal(minutes(d), 45);
  d = up(d, study((s) => setSlotDone(s, id, false, D)));
  assert.deepEqual([slot(d).done, topic(d), mark(d), habit(d), minutes(d)], [false, 'afazer', 'feito', true, 20]);
});

test('sessão apagada depois de concluir o tópico: o horário continua feito', () => {
  let d = base();
  const f = foco('t1', 30);
  d = up(d, study((s) => addSession(s, f)));
  d = up(d, study((s) => finishTopic(s, 'c1', 't1', D)));
  d = up(d, drop(f.id));
  assert.deepEqual([slot(d).done, slot(d).byFocus, mark(d), habit(d)], [true, null, 'feito', true]);
});

test('dois blocos de Estudos: cada estudo fecha só o que já começou; pulei e depois estudou fica feito', () => {
  let d = base([], [block('manha', 'estudos', '08:00', '09:00'), block('noite', 'estudos', '20:00', '21:00')]);
  d = up(d, study((s) => addSession(s, foco('t1', 25))), '09:00');
  assert.deepEqual([mark(d, 'manha'), mark(d, 'noite')], ['feito', undefined]);
  d = up(d, study((s) => addSession(s, foco('t1', 25))), '21:00');
  assert.equal(mark(d, 'noite'), 'feito');
  let e = base();
  e = up(e, markBlock(D, B(e), 'pulei'));
  e = up(e, study((s) => addSession(s, foco('t1', 25))));
  assert.deepEqual([mark(e), habit(e)], ['feito', true]);
  // Pulou o da manhã e estudou à noite: o da manhã continua pulado.
  let g = base([], [block('manha', 'estudos', '08:00', '09:00'), block('noite', 'estudos', '20:00', '21:00')]);
  g = up(g, markBlock(D, B(g, 'manha'), 'pulei'));
  g = up(g, study((s) => addSession(s, foco('t1', 25))));
  assert.deepEqual([mark(g, 'manha'), mark(g, 'noite')], ['pulei', 'feito']);
});

test('hábito e bloco entre si: um marca o outro, sem mexer em Estudos', () => {
  let d = base();
  d = up(d, markBlock(D, B(d), 'feito'));
  assert.deepEqual([habit(d), slot(d).done, topic(d)], [true, false, 'afazer']);
  // Estudou e apagou a sessão: o que foi marcado à mão fica.
  const f = foco('t1', 30);
  d = up(d, study((s) => addSession(s, f)));
  d = up(d, drop(f.id));
  assert.deepEqual([habit(d), mark(d)], [true, 'feito']);
  d = up(d, markBlock(D, B(d), undefined));
  assert.equal(habit(d), false);
  d = up(d, toggleCheck('estudar', D));
  assert.equal(mark(d), 'feito');
  d = up(d, toggleCheck('estudar', D));
  assert.equal(mark(d), undefined);
  // Estudou de verdade: desmarcar o hábito não reabre o bloco.
  d = up(d, study((s) => addSession(s, foco('t1', 30))));
  d = up(d, toggleCheck('estudar', D));
  assert.deepEqual([habit(d), mark(d)], [false, 'feito']);
});

test('Foco sem nada para marcar devolve os mesmos horários', () => {
  const d = base([]);
  const e = up(d, study((s) => addSession(s, foco('t2', 25))));
  assert.equal(e.study.schedule.slots, d.study.schedule.slots);
});
