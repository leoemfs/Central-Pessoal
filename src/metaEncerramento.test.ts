import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData, BigGoal, Habit, Metamorfose } from './types.ts';
import { closeEdition, closingEdition, closingNotice, finalFightOpen, retrospective } from './metaEncerramento.ts';
import { normalizeMetamorfoses } from './metamorfose.ts';
import { allNotices } from './notices.ts';

const habit = (id: string, extra: Partial<Habit> = {}) => ({ id, name: id, kind: 'construir', archivedAt: null, pauses: [], checks: [], slips: [], attrs: [], days: [0, 1, 2, 3, 4, 5, 6], startDate: '2027-01-01', ...extra }) as unknown as Habit;
const goal = (id: string, done: boolean): BigGoal => ({
  id, title: id, deadline: '2027-12-31', priority: 'media', criterion: '', note: '', links: [], doneAt: done ? '2027-05-01T10:00:00.000Z' : null, createdAt: '', source: 'metamorfose:m1',
});

function ativa(): AppData {
  const d = emptyData();
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status: 'ativa', createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: { newHabits: ['ler'], choices: { velho: 'pausar' }, goals: [], created: ['ler', 'correr'], acceptedAt: '2026-12-10' },
    commitment: { text: 'x', name: 'Leo', signedAt: '2026-12-15', past: [] }, bossFights: [{ n: 3, at: '2027-12-02', pct: 80, won: true }], closing: null, updatedAt: '',
  } as unknown as Metamorfose;
  return {
    ...d,
    metamorfoses: [ed],
    settings: { ...d.settings, specialEvents: true },
    habits: [habit('ler', { checks: ['2027-01-02', '2027-01-03', '2026-12-20'] }), habit('correr', { archivedAt: '2027-03-01', checks: ['2027-02-01'] })],
    bigGoals: [goal('Mudar de casa', true), goal('Aprender inglês', false)],
  };
}

test('N13 p7: encerramento abre em 1º/12 do ano da edição; aviso no sino até 31/01', () => {
  const d = ativa();
  assert.equal(closingEdition(d, '2027-11-30'), undefined);
  assert.equal(closingEdition(d, '2027-12-01')?.id, 'm1');
  assert.deepEqual(closingNotice(d, '2027-12-01'), { year: 2027 });
  assert.equal(closingNotice(d, '2028-02-01'), null);
  assert.equal(closingEdition(d, '2028-02-01')?.id, 'm1');
  assert.equal(closingNotice({ ...d, settings: { ...d.settings, specialEvents: false } }, '2027-12-01'), null);
  const n = allNotices(d, '2027-12-01', new Date('2027-12-01T12:00:00')).find((x) => x.key === 'metamorfose:2027:encerramento');
  assert.ok(n);
});

test('N13 p7: retrospectiva com intenção × realidade e evolução', () => {
  const r = retrospective(ativa(), ativa().metamorfoses[0], '2027-12-05');
  assert.equal(r.from, '2027-01-01');
  assert.equal(r.to, '2027-12-05');
  const ler = r.intent.find((l) => l.title === 'ler')!;
  assert.match(ler.text, /2 dias marcados/);
  const correr = r.intent.find((l) => l.title === 'correr')!;
  assert.equal(correr.ok, false);
  assert.match(correr.text, /deixou ir em 01\/03\/2027/);
  assert.ok(r.intent.some((l) => l.title === 'Pausas'));
  assert.equal(r.intent.find((l) => l.title === 'Mudar de casa')?.ok, true);
  assert.equal(r.evolution.find((l) => l.title === 'Borboleta')?.text, 'chegou à fase Borboleta');
  assert.equal(r.evolution.find((l) => l.title === 'Item raro')?.text, 'Asa de 2027');
  assert.equal(r.evolution.find((l) => l.title === 'O Excesso')?.text, '1 de 3 confrontos vencidos');
});

test('N13 p7: encerrar congela a retrospectiva e nunca sobrescreve', () => {
  const d = ativa();
  assert.equal(closeEdition(d, 'm1', 'nota', '2027-11-30'), d);
  const c = closeEdition(d, 'm1', '  Aprendi a fazer menos  ', '2027-12-10');
  const ed = c.metamorfoses[0];
  assert.equal(ed.status, 'encerrada');
  assert.equal(ed.closing?.closedAt, '2027-12-10');
  assert.equal(ed.closing?.note, 'Aprendi a fazer menos');
  assert.ok(ed.closing!.intent.length > 0);
  assert.equal(closingEdition(c, '2027-12-10'), undefined);
  assert.equal(closeEdition(c, 'm1', 'outra', '2027-12-20'), c);
  // backup: volta igual
  assert.deepEqual(normalizeMetamorfoses(JSON.parse(JSON.stringify(c.metamorfoses)))[0].closing, ed.closing);
  assert.equal(normalizeMetamorfoses([{ id: 'x', year: 2027 }])[0].closing, null);
});

test('N13 p7: aviso do confronto final ainda aberto', () => {
  const ed = ativa().metamorfoses[0];
  assert.equal(finalFightOpen(ed, '2027-12-05'), false);
  assert.equal(finalFightOpen({ ...ed, bossFights: [] }, '2027-12-05'), true);
  assert.equal(finalFightOpen({ ...ed, bossFights: [] }, '2028-01-05'), false);
});
