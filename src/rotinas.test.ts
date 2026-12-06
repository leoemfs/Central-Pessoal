import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrange, hideCard, showCard } from './cardLayout.ts';
import { normalize } from './data.ts';
import { BASE_ID, blocksFor, currentBlock, defaultRotinas, FREE_ID, habitsDuringDay, modelFor, normalizeRotinas, setToday, skipDay, STUDY_ID, deleteModel } from './rotinas.ts';

const MON = '2026-12-07';
const TUE = '2026-12-08';

function habit(id: string, extra: Record<string, unknown> = {}) {
  return { id, name: id, kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], period: 'manha', time: '', checks: [], createdAt: '2026-01-01T00:00:00Z', ...extra };
}

test('rituais com horário viram blocos de "Todos os dias" no normalize, sem perder o hábito', () => {
  const d = normalize({ habits: [habit('fio', { time: '22:30' }), habit('agua')] });
  assert.equal(d.habits.length, 2);
  const base = d.rotinas.models.find((m) => m.id === BASE_ID)!;
  assert.deepEqual(base.blocks.map((b) => [b.start, b.end, b.link]), [['22:30', '22:45', 'habito:fio']]);
  // Dia de estudos pronto, nas segundas e quartas.
  assert.equal(modelFor(d.rotinas, MON)?.id, STUDY_ID);
  assert.equal(blocksFor(d.rotinas, MON).length, 8);
  assert.equal(blocksFor(d.rotinas, TUE).length, 1);
  // Uma vez salvo, não recria.
  const again = normalize({ ...d, habits: [...d.habits, habit('novo', { time: '07:00' })] });
  assert.equal(again.rotinas.models.find((m) => m.id === BASE_ID)!.blocks.length, 1);
});

test('sem rituais com horário não cria "Todos os dias"', () => {
  assert.equal(defaultRotinas([]).models.some((m) => m.base), false);
});

test('trocar o de hoje, dia livre e pular hoje (sem adiar)', () => {
  const d = normalize({});
  let r = setToday(MON, FREE_ID)(d).rotinas;
  assert.equal(blocksFor(r, MON).length, 0);
  r = setToday(MON, STUDY_ID)({ ...d, rotinas: r }).rotinas;
  assert.deepEqual(r.overrides, {}); // voltou ao da semana
  r = skipDay(MON, true)({ ...d, rotinas: r }).rotinas;
  assert.equal(blocksFor(r, MON).length, 0);
  assert.equal(blocksFor(r, '2026-12-09').length, 7); // quarta seguinte normal
});

test('bloco de agora, inclusive passando da meia-noite', () => {
  const b = [{ id: 'a', start: '23:00', end: '00:30', name: 'Dormir', link: '', color: '' }];
  assert.equal(currentBlock(b, 23 * 60 + 10)?.id, 'a');
  assert.equal(currentBlock(b, 22 * 60), undefined);
});

test('faixa "Durante o dia": só hábitos sem horário e fora dos blocos', () => {
  const d = normalize({ habits: [habit('fio', { time: '22:30' }), habit('agua', { kind: 'construir' }), habit('refri', { kind: 'abandonar', days: [] })] });
  assert.deepEqual(habitsDuringDay(d.habits, d.rotinas, MON).map((h) => h.id), ['agua', 'refri']);
});

test('apagar modelo limpa a semana; normalize descarta lixo', () => {
  const d = normalize({});
  assert.deepEqual(deleteModel(STUDY_ID)(d).rotinas.week, ['', '', '', '', '', '', '']);
  const r = normalizeRotinas({ models: [{ id: 'x', blocks: [{ id: 'b', start: '99:00' }] }], week: ['x', 'nada'] }, []);
  assert.equal(r.models[0].blocks[0].start, '08:00');
  assert.deepEqual(r.week, ['x', '', '', '', '', '', '']);
});

test('cartão que começa oculto: aparece ao ligar e continua ligado depois de mexer em outro', () => {
  const cards = [{ id: 'rotina', label: 'Rotina', off: true }, { id: 'hoje', label: 'Hoje' }];
  assert.deepEqual(arrange(cards, undefined).shown.map((c) => c.id), ['hoje']);
  const on = showCard(cards, undefined, 'rotina');
  assert.deepEqual(arrange(cards, on).shown.map((c) => c.id), ['rotina', 'hoje']);
  const other = hideCard(cards, undefined, 'hoje');
  assert.deepEqual(arrange(cards, other).shown.map((c) => c.id), []);
});
