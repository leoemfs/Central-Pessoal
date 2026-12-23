import { test } from 'node:test';
import assert from 'node:assert/strict';
import { syncAgendaCopies } from './agendaCopias.ts';
import { newProject } from './carreira.ts';
import { newAppt } from './consultas.ts';
import { normalize } from './data.ts';
import type { AppData } from './types.ts';

const TODAY = '2026-12-23';

function base(): AppData {
  const d = normalize({});
  const project = { ...newProject('p1', 'x'), name: 'Contratos', deliveries: [{ id: 'e1', text: 'Planilha', date: '2026-12-28', done: false }] };
  const appt = newAppt('c1', 'consulta', 'x', { title: 'Dentista', date: '2026-12-29' });
  return {
    ...d,
    events: [{ id: 'meu', title: 'Almoço', date: TODAY, time: '', location: '', description: '' }],
    career: { ...d.career, projects: [project] },
    health: { ...d.health, appts: [appt] },
  };
}
const ids = (d: AppData) => d.events.map((e) => e.id).sort();

test('entrega feita e consulta feita fora do módulo saem da Agenda na hora; desmarcar traz de volta', () => {
  const d = syncAgendaCopies(base(), TODAY);
  assert.deepEqual(ids(d), ['car-e-e1', 'meu', 'sau-c-c1']);
  const mark = (done: boolean) => (x: AppData): AppData => ({ ...x, career: { ...x.career, projects: x.career.projects.map((p) => ({ ...p, deliveries: p.deliveries.map((e) => ({ ...e, done })) })) } });
  const done = syncAgendaCopies(mark(true)(d), TODAY);
  assert.deepEqual(ids(done), ['meu', 'sau-c-c1']);
  assert.deepEqual(ids(syncAgendaCopies(mark(false)(done), TODAY)), ['car-e-e1', 'meu', 'sau-c-c1']);
  const seen = syncAgendaCopies({ ...done, health: { ...done.health, appts: done.health.appts.map((a) => ({ ...a, done: true })) } }, TODAY);
  assert.deepEqual(ids(seen), ['meu']);
});

test('sem mudança devolve o mesmo objeto', () => {
  const d = syncAgendaCopies(base(), TODAY);
  assert.equal(syncAgendaCopies(d, TODAY), d);
});
