import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData, BigGoal, Habit, JournalEntry, Metamorfose, Task } from './types.ts';
import { metaMissions, metaMissionsXp, metaMonths } from './metaMissoes.ts';
import { baseStats } from './journey.ts';

function ativa(d: AppData, status: Metamorfose['status'] = 'ativa'): AppData {
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status, createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: { created: ['h1'], choices: { h2: 'integrar', h3: 'pausar' } },
    commitment: status === 'ativa' ? { text: 'x', name: 'Leo', signedAt: '2026-12-15', past: [] } : null, updatedAt: '',
  } as unknown as Metamorfose;
  return { ...d, metamorfoses: [ed], settings: { ...d.settings, specialEvents: true } };
}
const habit = (id: string, extra: Partial<Habit> = {}) => ({ id, name: id, kind: 'construir', archivedAt: null, pauses: [], checks: [], slips: [], attrs: [], startDate: '2027-01-01', ...extra }) as unknown as Habit;
const nota = (day: string, tag = ''): JournalEntry => ({ id: day + tag, createdAt: `${day}T10:00:00.000Z`, title: '', summary: '', content: 'x', tag, photos: [], updatedAt: '' }) as JournalEntry;
const task = (extra: Partial<Task>): Task => ({ id: 't', title: 't', notes: '', due: null, priority: 'media', tag: '', done: false, createdAt: '2027-01-01T10:00:00.000Z', doneAt: null, ...extra }) as Task;
const days = (month: string, n: number) => Array.from({ length: n }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
const byId = (d: AppData, today: string) => Object.fromEntries(metaMissions(d, today)!.list.map((m) => [m.id, m]));

test('N13 p5: missões só com edição Ativa, chave ligada e a partir de janeiro', () => {
  assert.equal(metaMissions(emptyData(), '2027-01-10'), null);
  assert.equal(metaMissions(ativa(emptyData(), 'andamento'), '2027-01-10'), null);
  const off = ativa(emptyData());
  assert.equal(metaMissions({ ...off, settings: { ...off.settings, specialEvents: false } }, '2027-01-10'), null);
  assert.equal(metaMissions(ativa(emptyData()), '2026-12-20'), null);
  assert.equal(metaMissions(ativa(emptyData()), '2028-01-02'), null);
  const mm = metaMissions(ativa(emptyData()), '2027-01-10')!;
  assert.deepEqual(mm.list.map((m) => m.id), ['construcao', 'organizacao', 'reflexao', 'evolucao', 'manutencao']);
  assert.ok(mm.list.every((m) => m.done === 0));
  assert.deepEqual(metaMonths(ativa(emptyData()).metamorfoses[0], '2027-03-05'), ['2027-01', '2027-02', '2027-03']);
});

test('N13 p5: construção conta dias com hábito da Metamorfose; reflexão, dias de Diário sem revisão', () => {
  const d = ativa(emptyData());
  d.habits = [habit('h1', { checks: days('2027-01', 7) }), habit('h2', { checks: days('2027-01', 9) }), habit('outro', { checks: days('2027-01', 30) })];
  d.journal = [nota('2027-01-02'), nota('2027-01-02'), nota('2027-01-03'), nota('2027-01-04', 'Revisão'), nota('2027-01-05'), nota('2027-01-06')];
  const m = byId(d, '2027-01-20');
  assert.equal(m.construcao.done, 9);
  assert.equal(m.reflexao.done, 4);
  assert.equal(m.reflexao.done >= m.reflexao.goal, true);
});

test('N13 p5: organização premia fazer menos (arquivar ou pausar) e resolver pendência antiga', () => {
  const base = ativa(emptyData());
  assert.equal(byId(base, '2027-02-10').organizacao.done, 0);
  assert.equal(byId({ ...base, habits: [habit('x', { archivedAt: '2027-02-03' })] }, '2027-02-10').organizacao.done, 1);
  assert.equal(byId({ ...base, habits: [habit('x', { pauses: [{ from: '2027-02-03', to: null }] })] }, '2027-02-10').organizacao.done, 1);
  // Tarefa no prazo não é pendência; atrasada é.
  assert.equal(byId({ ...base, tasks: [task({ done: true, due: '2027-02-05', doneAt: '2027-02-05T10:00:00.000Z' })] }, '2027-02-10').organizacao.done, 0);
  assert.equal(byId({ ...base, tasks: [task({ done: true, due: '2027-01-20', doneAt: '2027-02-05T10:00:00.000Z' })] }, '2027-02-10').organizacao.done, 1);
  assert.equal(byId(base, '2027-02-10').organizacao.less, true);
});

test('N13 p5: evolução com objetivo grande concluído; manutenção com sono ou água', () => {
  const d = ativa(emptyData());
  d.bigGoals = [{ id: 'g', doneAt: '2027-03-02T10:00:00.000Z' } as BigGoal];
  d.health = { ...d.health!, sleep: Object.fromEntries(days('2027-03', 21).map((x) => [x, { bed: '23:00', wake: '07:00' }])) } as AppData['health'];
  const m = byId(d, '2027-03-25');
  assert.equal(m.evolucao.done, 1);
  assert.equal(m.manutencao.done, 20);
});

test('N13 p5: XP igual às missões de hoje (20 XP · 10 ouro), somando os meses, e entra no total da Jornada', () => {
  const d = ativa(emptyData());
  d.habits = [habit('x', { archivedAt: '2027-01-03' }), habit('y', { pauses: [{ from: '2027-02-03', to: null }] })];
  d.journal = [...days('2027-01', 4), ...days('2027-02', 2)].map((x) => nota(x));
  assert.deepEqual(metaMissionsXp(d, '2027-02-20'), { count: 3, xp: 60, gold: 30 });
  assert.deepEqual(metaMissionsXp(ativa(emptyData(), 'andamento'), '2027-02-20'), { count: 0, xp: 0, gold: 0 });
  const src = baseStats(d, '2027-02-20').sources.find((s) => s.id === 'metamorfose');
  assert.equal(src?.xp, 60);
});
