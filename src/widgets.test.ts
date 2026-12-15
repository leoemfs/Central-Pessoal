import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { allNotices } from './notices.ts';
import { agendaMonth, agendaWeek, dualList, homeCardOn, modeOf, nextEvents, noticeKindOn, normalizeModes, setMode } from './widgets.ts';
import type { AppData, CalendarEvent } from './types.ts';

const ev = (id: string, date: string, time = ''): CalendarEvent => ({ id, title: id, date, time, location: '', description: '' });

test('tudo começa como aviso: cartões saem do Início e os avisos ficam no sino', () => {
  assert.equal(modeOf({}, 'contas'), 'aviso');
  assert.ok(noticeKindOn({}, 'conta') && noticeKindOn({}, 'vale'));
  assert.ok(!homeCardOn({}, 'contas') && !homeCardOn({}, 'nucleo') && !homeCardOn({}, 'orcamento'));
  // Só aviso: backup e nuvem nunca no Início. Só widget: sempre pode.
  assert.ok(!homeCardOn({ contas: 'widget' }, 'backup') && !homeCardOn({}, 'nuvem'));
  assert.ok(homeCardOn({}, 'mes') && homeCardOn({}, 'agenda'));
  assert.ok(noticeKindOn({}, 'receita') && noticeKindOn({ contas: 'off' }, 'backup'));
});

test('widget: cartão no Início e fora do sino; desligado: nenhum dos dois', () => {
  const w = setMode({}, 'tarefas', 'widget');
  assert.ok(homeCardOn(w, 'tarefas') && !noticeKindOn(w, 'tarefa'));
  const off = setMode(w, 'tarefas', 'off');
  assert.ok(!homeCardOn(off, 'tarefas') && !noticeKindOn(off, 'tarefa'));
  assert.deepEqual(setMode(off, 'tarefas', 'aviso'), {});
});

test('os dois (E80): cartão no Início e aviso no sino, e sobrevive ao backup', () => {
  const b = setMode({}, 'contas', 'ambos');
  assert.ok(homeCardOn(b, 'contas') && noticeKindOn(b, 'conta'));
  assert.ok(!homeCardOn(b, 'tarefas') && noticeKindOn(b, 'tarefa'));
  assert.deepEqual(normalizeModes(b), { contas: 'ambos' });
});

test('a escolha vale para a lista de avisos', () => {
  const d: AppData = { ...emptyData(), tasks: [{ id: 't', title: 'T', notes: '', due: '2026-12-08', priority: 'media', tag: '', done: false, createdAt: '', doneAt: null }] } as AppData;
  const now = new Date('2026-12-08T10:00:00');
  assert.ok(allNotices(d, '2026-12-08', now).some((n) => n.kind === 'tarefa'));
  const w = { ...d, settings: { ...d.settings, notices: { ...d.settings.notices, modes: { tarefas: 'widget' as const } } } };
  assert.ok(!allNotices(w, '2026-12-08', now).some((n) => n.kind === 'tarefa'));
});

test('lista só de módulos à vista; backup antigo ganha o padrão', () => {
  assert.ok(!dualList(['financas']).some((x) => x.id === 'contas' || x.id === 'orcamento'));
  assert.deepEqual(normalizeModes({ contas: 'widget', x: 'off', tarefas: 'nada' }), { contas: 'widget' });
  const old = normalize({ settings: { notices: { dismissed: {}, snoozed: {}, tipSeen: true } } });
  assert.deepEqual(old.settings.notices.modes, {});
  assert.equal(old.settings.notices.agendaView, 'semana');
});

test('widget Agenda: semana de domingo a sábado, mês completo e os próximos 2', () => {
  const evs = [ev('a', '2026-12-08', '09:00'), ev('b', '2026-12-08', '15:00'), ev('c', '2026-12-10'), ev('d', '2026-12-31')];
  const w = agendaWeek(evs, '2026-12-08');
  assert.equal(w[0].date, '2026-12-06');
  assert.equal(w.length, 7);
  assert.equal(w.find((x) => x.date === '2026-12-08')?.count, 2);
  const m = agendaMonth(evs, '2026-12');
  assert.equal(m.length % 7, 0);
  assert.ok(m[0].out && m[0].date === '2026-11-29');
  assert.equal(m.find((x) => x.date === '2026-12-31')?.count, 1);
  assert.deepEqual(nextEvents(evs, '2026-12-08', '10:00').map((e) => e.id), ['b', 'c']);
});
