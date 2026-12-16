import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goodEntries, milestone, monthsAfter, pickMemory, timeLabel } from './memorias.ts';

let n = 0;
const at = (day: string, time = '21:00') => ({ id: `e${n++}`, createdAt: new Date(`${day}T${time}:00`).toISOString() });

test('mesmo dia meses depois, no último dia quando o mês é curto', () => {
  assert.equal(monthsAfter('2026-01-15', 1), '2026-02-15');
  assert.equal(monthsAfter('2026-01-31', 1), '2026-02-28');
  assert.equal(monthsAfter('2025-12-16', 12), '2026-12-16');
});

test('nomes dos marcos de tempo', () => {
  assert.equal(timeLabel(1), '1 mês de Diário');
  assert.equal(timeLabel(6), '6 meses de Diário');
  assert.equal(timeLabel(12), '1 ano de Diário');
  assert.equal(timeLabel(24), '2 anos de Diário');
});

test('marco de tempo: 1 ano de Diário, com primeiro registro e dias escritos', () => {
  const first = at('2025-12-16', '08:00');
  const list = [at('2026-12-10'), first, at('2025-12-16', '22:00'), at('2026-03-01')];
  const m = milestone(list, '2026-12-16');
  assert.equal(m?.title, '1 ano de Diário');
  assert.equal(m?.day, '2026-12-16');
  assert.equal(m?.first.id, first.id);
  assert.equal(m?.written, 3);
});

test('marco fica 30 dias e depois some', () => {
  const list = [at('2025-11-20')];
  assert.equal(milestone(list, '2026-12-19')?.title, '1 ano de Diário');
  assert.equal(milestone(list, '2026-12-20'), null);
  assert.equal(milestone([], '2026-12-16'), null);
});

test('marco de quantidade: o dia do décimo registro', () => {
  const list = Array.from({ length: 12 }, (_, i) => at(`2026-12-${String(i + 1).padStart(2, '0')}`));
  const m = milestone(list, '2026-12-12');
  assert.equal(m?.title, '10 registros');
  assert.equal(m?.day, '2026-12-10');
});

test('dois marcos: vale o mais recente; no mesmo dia, o de tempo', () => {
  const list = [at('2026-11-16'), ...Array.from({ length: 9 }, () => at('2026-12-16'))];
  assert.equal(milestone(list, '2026-12-16')?.title, '1 mês de Diário');
  const later = [at('2026-11-10'), ...Array.from({ length: 9 }, () => at('2026-12-14'))];
  assert.equal(milestone(later, '2026-12-16')?.title, '10 registros');
});

test('lembrança boa: só registros de dias Ótimos, sem hoje', () => {
  const a = at('2026-12-01');
  const b = at('2026-12-02');
  const c = at('2026-12-16');
  const moods = { '2026-12-01': { v: 5 as const }, '2026-12-02': { v: 4 as const }, '2026-12-16': { v: 5 as const } };
  assert.deepEqual(goodEntries([c, b, a], moods, '2026-12-16'), [a]);
});

test('"Outra" sorteia sem repetir a anterior', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  for (let s = 0; s < 6; s++) assert.notEqual(pickMemory(list, s, 'b')?.id, 'b');
  assert.equal(pickMemory([{ id: 'a' }], 3, 'a')?.id, 'a');
  assert.equal(pickMemory([], 1), null);
});
