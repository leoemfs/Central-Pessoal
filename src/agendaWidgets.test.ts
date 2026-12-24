import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerTexto } from './textoLivre.ts';
import { emptyData } from './data.ts';
import { allNotices, noticeDone } from './notices.ts';
import { dayTasks, dayWord, eventWhen, finishTask, nextEvent, quickEvent, quickTask, removeById, reopenTask, taskWhen, todayAndTomorrow, upcomingTasks } from './agendaWidgets.ts';
import type { AppData, CalendarEvent, Task } from './types.ts';

const TODAY = '2026-12-15'; // terça
const now = new Date(2026, 11, 15, 11, 0);
const ev = (id: string, date: string, time = '', title = id): CalendarEvent => ({ id, title, date, time, location: '', description: '' });
const task = (id: string, due: string | null, extra: Partial<Task> = {}): Task => ({ id, title: id, notes: '', due, priority: 'media', tag: '', done: false, createdAt: '2026-12-01T10:00:00Z', doneAt: null, ...extra });
const withData = (p: Partial<AppData>): AppData => ({ ...emptyData(), ...p });

test('Quando: minutos e horas hoje, palavra para os outros dias', () => {
  assert.equal(eventWhen(ev('a', TODAY, '15:00'), TODAY, '11:00'), 'em 4 h');
  assert.equal(eventWhen(ev('a', TODAY, '11:40'), TODAY, '11:00'), 'em 40 min');
  assert.equal(eventWhen(ev('a', TODAY, '11:00'), TODAY, '11:00'), 'agora');
  assert.equal(eventWhen(ev('a', TODAY), TODAY, '11:00'), 'hoje');
  assert.equal(eventWhen(ev('a', '2026-12-16', '10:00'), TODAY, '11:00'), 'amanhã');
  assert.equal(dayWord('2026-12-18', TODAY), 'sex');
  assert.equal(dayWord('2026-12-25', TODAY), '25/12');
  assert.equal(dayWord('2026-12-14', TODAY), 'ontem');
  assert.equal(taskWhen('2026-12-10', TODAY), 'atrasada');
});

test('Próximo e hoje: o que já passou fica de fora; amanhã separado', () => {
  const d = withData({ events: [ev('cedo', TODAY, '08:00'), ev('dentista', TODAY, '15:00'), ev('festa', TODAY, '19:00'), ev('diatodo', TODAY), ev('reuniao', '2026-12-16', '10:00'), ev('velho', '2026-12-10')] });
  assert.equal(nextEvent(d, TODAY, '11:00')?.id, 'diatodo');
  const t = todayAndTomorrow(d, TODAY, '11:00');
  assert.deepEqual(t.today.map((e) => e.id), ['diatodo', 'dentista', 'festa']);
  assert.deepEqual(t.tomorrow.map((e) => e.id), ['reuniao']);
  assert.equal(nextEvent(withData({ events: [ev('cedo', TODAY, '08:00')] }), TODAY, '11:00'), null);
});

test('Tarefas do dia: atrasadas primeiro, feitas hoje contam no "1 de 3"', () => {
  const d = withData({
    tasks: [
      task('hoje', TODAY),
      task('atrasada', '2026-12-10'),
      task('feita', TODAY, { done: true, doneAt: now.toISOString() }),
      task('feitaOntem', '2026-12-14', { done: true, doneAt: new Date(2026, 11, 14, 9).toISOString() }),
      task('sexta', '2026-12-18'),
      task('semPrazo', null),
      task('longe', '2026-12-30'),
    ],
  });
  const dt = dayTasks(d, TODAY);
  assert.deepEqual(dt.open.map((t) => t.id), ['atrasada', 'hoje']);
  assert.equal(dt.done, 1);
  assert.equal(dt.total, 3);
  assert.deepEqual(upcomingTasks(d, TODAY).map((t) => t.id), ['atrasada', 'hoje', 'sexta']);
});

test('✓ no widget conclui a tarefa e tira o aviso; Desfazer volta; o "Feita" do sino usa a mesma regra', () => {
  const d = withData({ tasks: [task('t1', TODAY)] });
  assert.ok(allNotices(d, TODAY, now).some((n) => n.kind === 'tarefa'));
  const done = finishTask(d, 't1', now);
  assert.equal(done.tasks[0].done, true);
  assert.ok(!allNotices(done, TODAY, now).some((n) => n.kind === 'tarefa'));
  assert.equal(dayTasks(done, TODAY).done, 1);
  const back = reopenTask(done, 't1');
  assert.equal(back.tasks[0].done, false);
  assert.equal(back.tasks[0].doneAt, null);
  const n = allNotices(d, TODAY, now).find((x) => x.kind === 'tarefa')!;
  assert.equal(noticeDone(d, n, TODAY).tasks[0].done, true);
  // Concluir de novo não muda a hora em que foi feita.
  assert.equal(finishTask(done, 't1', new Date(2026, 11, 16)).tasks[0].doneAt, done.tasks[0].doneAt);
});

test('+ Tarefa entra para hoje e vira aviso; + Compromisso entra no dia tocado com lembrete; Desfazer tira', () => {
  const d = withData({});
  const t = quickTask(d, '  Comprar presente ', TODAY, now);
  assert.equal(t.data.tasks[0].title, 'Comprar presente');
  assert.equal(t.data.tasks[0].due, TODAY);
  assert.ok(allNotices(t.data, TODAY, now).some((n) => n.kind === 'tarefa' && n.ref === t.id));
  assert.equal(removeById(t.data, 'tasks', t.id).tasks.length, 0);
  const e = quickEvent(d, { title: 'Dentista', date: '2026-12-18', time: '15:00' });
  assert.deepEqual({ ...e.data.events[0], id: '' }, { id: '', title: 'Dentista', date: '2026-12-18', time: '15:00', location: '', description: '', remind: true });
  assert.equal(removeById(e.data, 'events', e.id).events.length, 0);
});

test('E79: as folhas curtas usam a frase: prazo da tarefa, local e repetição do compromisso; Desfazer tira a série', () => {
  const d = withData({});
  const t = lerTexto('pagar a internet sexta', TODAY);
  const task = quickTask(d, t.title, t.date, now).data.tasks[0];
  assert.deepEqual([task.title, task.due], ['Pagar a internet', t.date]);
  assert.ok(t.date! > TODAY);
  assert.equal(quickTask(d, 'Sem prazo', null, now).data.tasks[0].due, null);
  const r = lerTexto('dentista sexta 15h na clínica Sorriso', TODAY, { local: true, repete: true });
  const e = quickEvent(d, { title: r.title, date: r.date!, time: r.time, location: r.location, repeat: r.repeat }).data.events;
  assert.deepEqual([e.length, e[0].title, e[0].date, e[0].time, e[0].location], [1, 'Dentista', r.date, '15:00', 'Clínica Sorriso']);
  const w = lerTexto('academia toda segunda 7h', TODAY, { local: true, repete: true });
  const s = quickEvent(d, { title: w.title, date: w.date!, time: w.time, repeat: w.repeat });
  assert.equal(s.data.eventSeries.length, 1);
  assert.ok(s.data.events.length > 40 && s.data.events.every((x) => x.serie === s.id && x.time === '07:00'));
  const undone = removeById(s.data, 'events', s.id);
  assert.deepEqual([undone.events.length, undone.eventSeries.length], [0, 0]);
});
