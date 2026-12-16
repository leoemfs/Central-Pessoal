import { test } from 'node:test';
import assert from 'node:assert/strict';
import { achievements, comingDates, goodEntries, milestone, monthsAfter, nextSpecial, normalizeSpecialDates, pickMemory, timeLabel, whenLabel } from './memorias.ts';
import { newPerson } from './pessoas.ts';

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

// ---------- Parte 2 ----------

test('data especial: próxima vez e quantos anos faz', () => {
  assert.deepEqual(nextSpecial({ date: '2024-12-20' }, '2026-12-16'), { date: '2026-12-20', years: 2 });
  assert.deepEqual(nextSpecial({ date: '2025-12-16' }, '2026-12-16'), { date: '2026-12-16', years: 1 });
  assert.deepEqual(nextSpecial({ date: '2025-03-01' }, '2026-12-16'), { date: '2027-03-01', years: 2 });
  // ainda vai acontecer: é o próprio dia
  assert.deepEqual(nextSpecial({ date: '2026-12-25' }, '2026-12-16'), { date: '2026-12-25', years: 0 });
  // 29/02 em ano que não é bissexto
  assert.deepEqual(nextSpecial({ date: '2024-02-29' }, '2027-01-10'), { date: '2027-02-28', years: 3 });
});

test('datas chegando juntam aniversários e datas especiais, o mais perto primeiro', () => {
  const ana = { ...newPerson(), id: 'ana', name: 'Ana', birthday: '12-18', birthYear: 1990 };
  const bia = { ...newPerson(), id: 'bia', name: 'Bia', birthday: '03-01', birthYear: null };
  const specials = [
    { id: 's1', title: 'Namoro', date: '2025-12-16', personId: 'ana', createdAt: '' },
    { id: 's2', title: 'Mudei de casa', date: '2020-06-01', personId: null, createdAt: '' },
  ];
  const list = comingDates([ana, bia], specials, '2026-12-16');
  assert.deepEqual(list.map((c) => [c.kind, c.title, c.days, c.years]), [
    ['especial', 'Namoro', 0, '1 ano'],
    ['aniversario', 'Ana', 2, 'faz 36 anos'],
  ]);
  assert.equal(list[1].emoji, 'A');
  assert.equal(whenLabel(0), 'Hoje');
  assert.equal(whenLabel(1), 'Amanhã');
  assert.equal(whenLabel(3), 'Em 3 dias');
});

test('normalize das datas especiais: padrão vazio e descarta data inválida', () => {
  assert.deepEqual(normalizeSpecialDates(undefined), []);
  const out = normalizeSpecialDates([{ id: 'a', title: 'X', date: '2025-01-02' }, { id: 'b', date: 'ontem' }, { title: 'sem id', date: '2025-01-02' }]);
  assert.deepEqual(out, [{ id: 'a', title: 'X', date: '2025-01-02', personId: null, createdAt: '' }]);
});

test('conquistas: metas, recorde do Diário, ciclos e dias ótimos do mês', () => {
  const journal = [at('2026-11-01'), at('2026-11-02'), at('2026-11-03'), at('2026-11-10')];
  const list = achievements(
    {
      doneGoals: [{ title: 'Correr 5 km', doneAt: '2026-10-01' }, { title: 'Reserva', doneAt: '2026-12-01' }],
      journal,
      cycles: [{ name: 'Inglês', finishedAt: '2026-09-01' }, { name: 'Excel', finishedAt: null }],
      moods: { '2026-12-01': { v: 5 }, '2026-12-05': { v: 5 }, '2026-12-06': { v: 3 }, '2026-11-30': { v: 5 } },
    },
    '2026-12-16',
  );
  assert.deepEqual(list.map((a) => [a.id, a.value]), [['metas', 2], ['recorde', 3], ['estudos', 1], ['otimos', 2]]);
  assert.equal(list[0].sub, 'A mais recente: Reserva');
  assert.equal(list[2].label, 'ciclo de estudo terminado');
  assert.equal(list[3].sub, 'Em dezembro, no Humor');
  assert.deepEqual(achievements({ doneGoals: [], journal: [at('2026-12-01')], cycles: [], moods: {} }, '2026-12-16'), []);
});
