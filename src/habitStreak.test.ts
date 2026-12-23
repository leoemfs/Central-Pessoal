/** C6: a sequência rápida dá o mesmo resultado da conta antiga, dia por dia, em hábitos de todo tipo. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeHabit } from './data.ts';
import { doneDays, habitStreak, isScheduled, startOf } from './habits.ts';
import type { Habit } from './types.ts';
import { addDays } from './utils.ts';

/** A conta de antes do C6, guardada aqui para comparar. */
function oldStreak(h: Habit, today: string): number {
  const done = new Set(doneDays(h, today));
  const start = startOf(h);
  let day = today;
  if (isScheduled(h, day) && !done.has(day)) day = addDays(day, -1);
  let n = 0;
  for (let guard = 0; day >= start && guard < 3700; guard++) {
    if (isScheduled(h, day)) {
      if (!done.has(day)) break;
      n++;
    }
    day = addDays(day, -1);
  }
  return n;
}

/** Sorteio com semente: o teste é sempre igual. */
function dice(seed: number) {
  let x = seed;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}

test('C6: 600 hábitos sorteados, mesma sequência de antes', () => {
  const rnd = dice(2026);
  const today = '2028-03-02'; // passa por 29/02, virada de mês e de ano
  let biggest = 0;
  for (let i = 0; i < 600; i++) {
    const len = 5 + Math.floor(rnd() * 500);
    const from = addDays(today, -len);
    const miss = rnd() < 0.4 ? 0 : rnd() * 0.1;
    const span = () => {
      const a = addDays(from, Math.floor(rnd() * len));
      return { from: a, to: rnd() < 0.3 ? null : addDays(a, Math.floor(rnd() * 60)) };
    };
    const h = normalizeHabit({
      id: `h${i}`,
      name: 'X',
      kind: rnd() < 0.5 ? 'ritual' : rnd() < 0.9 ? 'construir' : 'abandonar',
      createdAt: `${addDays(from, Math.floor(rnd() * 20) - 10)}T12:00:00`,
      days: rnd() < 0.5 ? [0, 1, 2, 3, 4, 5, 6] : [0, 1, 2, 3, 4, 5, 6].filter(() => rnd() < 0.6),
      checks: Array.from({ length: len + 2 }, (_, k) => addDays(from, k)).filter((d) => rnd() >= miss && (d !== today || rnd() < 0.5)),
      pauses: rnd() < 0.3 ? [span()] : [],
      auto: rnd() < 0.3 ? [span()] : [],
      archivedAt: rnd() < 0.1 ? addDays(from, Math.floor(rnd() * len)) : null,
    });
    const want = oldStreak(h, today);
    biggest = Math.max(biggest, want);
    assert.equal(habitStreak(h, today), want, JSON.stringify(h));
    assert.equal(habitStreak(h, today), want, 'a segunda leitura é igual');
    assert.equal(habitStreak(h, addDays(today, -3)), oldStreak(h, addDays(today, -3)), 'outro dia, outra conta');
  }
  assert.ok(biggest > 300, 'o sorteio inclui sequências longas');
});

test('C6: limite de 10 anos e hoje pendente continuam iguais', () => {
  const today = '2026-12-23';
  const all = Array.from({ length: 3800 }, (_, k) => addDays(today, -k));
  for (const checks of [all, all.slice(1)]) {
    const h = normalizeHabit({ id: 'h', name: 'X', kind: 'ritual', createdAt: '2010-01-01T12:00:00', auto: [], checks });
    assert.equal(habitStreak(h, today), oldStreak(h, today));
    assert.equal(habitStreak(h, today), 3700);
  }
});

test('C6: marcar ou desmarcar muda a sequência na hora', async () => {
  const { toggleCheck } = await import('./habits.ts');
  const { emptyData } = await import('./data.ts');
  const h = normalizeHabit({ id: 'h', name: 'X', kind: 'ritual', createdAt: '2026-12-20T12:00:00', auto: [], checks: ['2026-12-20', '2026-12-21', '2026-12-22'] });
  let d = { ...emptyData(), habits: [h] };
  assert.equal(habitStreak(d.habits[0], '2026-12-23'), 3);
  d = toggleCheck('h', '2026-12-23')(d);
  assert.equal(habitStreak(d.habits[0], '2026-12-23'), 4);
  d = toggleCheck('h', '2026-12-22')(d);
  assert.equal(habitStreak(d.habits[0], '2026-12-23'), 1);
});
