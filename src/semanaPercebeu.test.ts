import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { setLearn, setSuggestOn } from './profile.ts';
import { weekFacts } from './semanaPercebeu.ts';
import type { AppData, Expense, PracticeSession } from './types.ts';
import { addDays, fromISO } from './utils.ts';

const START = '2026-12-14'; // segunda; a semana fechou no domingo, 20/12
const TODAY = '2026-12-22';
const iso = (day: string) => { const d = fromISO(day); d.setHours(12); return d.toISOString(); };
/** Semana `w` (0 = a da revisão, 1 = a anterior…), dia `i` (0 = segunda). */
const day = (w: number, i: number) => addDays(START, -7 * w + i);
const weeks = [1, 2, 3, 4, 5, 6, 7, 8];
const base = (extra: Partial<AppData> = {}): AppData => ({ ...normalize({}), ...extra });
const text = (d: AppData, start = START, today = TODAY) => weekFacts(d, start, today).map((f) => `${f.text} | ${f.sub}`.replace(/\u00a0/g, ' '));

const habit = (name: string, checks: string[]) => normalize({ habits: [{ id: name, name, kind: 'construir', createdAt: iso(day(8, 0)), checks }] }).habits[0];
const walk = (date: string): PracticeSession => ({ id: date, date, type: 'caminhada', sub: '', title: '', minutes: 30, km: null, sets: null, volume: null, feel: null, createdAt: iso(date) });
const spend = (date: string, amount: number, extra: Partial<Expense> = {}): Expense => ({
  id: date + amount, kind: 'avulsa', seriesId: null, installment: null, installments: null, description: '', categoryId: 'm', amount, method: 'pix', cardId: null,
  dueDate: date, purchaseDate: null, invoiceMonth: null, paidAt: date, createdAt: iso(date), updatedAt: iso(date), ...extra,
});
const market = [{ id: 'm', name: 'Mercado', icon: 'cart', color: '#f97316' }];

test('sem registros, nada', () => assert.deepEqual(text(base()), []));

test('hábito: a melhor semana, e a que ficou para trás só com a semana fechada', () => {
  const old = weeks.flatMap((w) => [0, 1, 2].map((i) => day(w, i)));
  assert.deepEqual(text(base({ habits: [habit('Ler', [...old, ...[0, 1, 2, 3, 4, 5, 6].map((i) => day(0, i))])] })), ['Ler: 7 de 7 dias | Sua melhor semana em 2 meses']);
  const always = habit('Ler', weeks.flatMap((w) => [0, 1, 2, 3, 4, 5, 6].map((i) => day(w, i))));
  assert.deepEqual(text(base({ habits: [always] })), ['Ler: 0 de 7 dias | O normal é 7 por semana']);
  assert.deepEqual(text(base({ habits: [always] }), START, day(0, 6)), []); // domingo: ainda dá tempo
  assert.deepEqual(text(setLearn('falta', false)(base({ habits: [always] }))), []);
});

test('práticas: mais que o normal, e a semana sem', () => {
  const old = weeks.map((w) => walk(day(w, 2)));
  assert.deepEqual(text(base({ sessions: [...old, walk(day(0, 0)), walk(day(0, 2)), walk(day(0, 4))] })), ['Caminhou 3 vezes | O normal é 1 por semana']);
  const often = weeks.flatMap((w) => [0, 2, 4].map((i) => walk(day(w, i))));
  assert.deepEqual(text(base({ sessions: often })), ['Semana sem caminhada | O normal é 3 por semana']);
  assert.deepEqual(text(base({ sessions: often }), START, day(0, 3)), []);
});

test('gastos: acima do normal; conta fixa não entra, e a chave das finanças cala', () => {
  const old = weeks.map((w) => spend(day(w, 5), 180));
  const d = base({ categories: market, expenses: [...old, spend(day(0, 1), 200), spend(day(0, 5), 112), spend(day(0, 3), 900, { kind: 'fixa' })] });
  assert.deepEqual(text(d), ['Mercado: R$ 312 | O normal é R$ 180 por semana']);
  assert.deepEqual(text(d, START, day(0, 5)), ['Mercado: R$ 312 | O normal é R$ 180 por semana']); // já passou: vale na semana em andamento
  assert.deepEqual(text(setSuggestOn('financas', false)(d)), []);
  assert.deepEqual(text({ ...d, settings: { ...d.settings, hiddenModules: ['financas'] } }), []);
  assert.deepEqual(text(base({ categories: market, expenses: old })), ['Mercado: R$ 0 | O normal é R$ 180 por semana']);
  assert.deepEqual(text(base({ categories: market, expenses: old }), START, day(0, 3)), []);
});

test('sono: a média passa pela meia-noite sem se perder', () => {
  const d = base();
  const night = (bed: string) => ({ bed, wake: '07:00', feel: null });
  const sleep = Object.fromEntries([...weeks.flatMap((w) => [0, 1, 2].map((i) => [day(w, i), night('23:30')])), ...[0, 1, 2].map((i) => [day(0, i), night(['00:00', '00:10', '00:20'][i])])]);
  assert.deepEqual(text({ ...d, health: { ...d.health, sleep } }), ['Dormiu 40 min mais tarde | Média de 00:10; o normal é 23:30']);
});
