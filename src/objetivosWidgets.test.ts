import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalizeHabit } from './data.ts';
import { newBox, deposit } from './boxes.ts';
import { newCareerGoal } from './objetivos.ts';
import { goalSnap, leftLabel, plusLabel, plusOne, restoreGoal, widgetGoals } from './objetivosWidgets.ts';
import type { AppData, Habit } from './types.ts';

const TODAY = '2026-12-16';
const ALL = [0, 1, 2, 3, 4, 5, 6];
const habit = (p: Partial<Habit>): Habit => normalizeHabit({ name: p.id, days: ALL, createdAt: '2026-12-01T12:00:00', ...p });
const career = (id: string, deadline: string | null, done: boolean[]) => ({
  ...newCareerGoal('2026-12-01T10:00:00'), id, title: id, deadline,
  steps: done.map((x, i) => ({ id: `${id}${i}`, text: `passo ${i}`, done: x })),
});

test('ordem: atrasada, prazo mais perto, maior %; sem orçamento nem concluídas', () => {
  const d: AppData = {
    ...emptyData(),
    career: {
      ...emptyData().career,
      goals: [career('semprazo', null, [true, true, false]), career('longe', '2027-06-01', [false]), career('perto', '2027-01-01', [false]), career('atrasada', '2026-12-01', [false]), { ...career('feita', null, [true]), doneAt: '2026-12-10' }],
    },
    habits: [habit({ id: 'ler', kind: 'construir', target: 10, checks: ['2026-12-15'] })],
  };
  assert.deepEqual(widgetGoals(d, TODAY).map((g) => g.refId), ['atrasada', 'perto', 'longe', 'semprazo', 'ler']);
});

test('"faltam": dinheiro, dias, passos e quantidade de hoje', () => {
  let d: AppData = { ...emptyData(), boxes: [newBox({ name: 'Viagem', target: 1000, color: '#000', plan: null, deadline: null })] };
  d = deposit(d.boxes[0].id, 300, '2026-12-01', false)(d);
  d = {
    ...d,
    habits: [habit({ id: 'ler', kind: 'construir', target: 10, checks: ['2026-12-14'] }), habit({ id: 'flex', kind: 'ritual', goal: 30, unit: 'flexões', step: 5, amounts: { [TODAY]: 10 } })],
    career: { ...d.career, goals: [career('lider', null, [true, false, false])] },
  };
  const left = Object.fromEntries(widgetGoals(d, TODAY).map((g) => [g.refId, leftLabel(d, g, TODAY)]));
  assert.match(left[d.boxes[0].id], /^faltam R\$\s700$/);
  assert.equal(left.ler, 'faltam 9 dias');
  assert.equal(left.flex, 'faltam 20 flexões hoje');
  assert.equal(left.lider, 'faltam 2 passos');
  const um: AppData = { ...d, career: { ...d.career, goals: [career('lider', null, [true, true, false])] } };
  assert.equal(leftLabel(um, widgetGoals(um, TODAY).find((g) => g.refId === 'lider')!, TODAY), 'falta 1 passo');
});

test('+1 conta na meta como no módulo, e o Desfazer devolve', () => {
  let d: AppData = {
    ...emptyData(),
    habits: [habit({ id: 'ler', kind: 'construir', target: 10 }), habit({ id: 'flex', kind: 'ritual', goal: 30, unit: 'flexões', step: 5, amounts: { [TODAY]: 25 } })],
    career: { ...emptyData().career, goals: [career('lider', null, [true, false])] },
  };
  const find = (id: string) => widgetGoals(d, TODAY).find((g) => g.refId === id)!;

  // Quantidade: soma o passo do hábito; chegando na meta, o dia conta como feito.
  assert.equal(plusLabel(d, find('flex'), TODAY), '+5');
  const snap = goalSnap(d, find('flex'));
  const after = plusOne(d, find('flex'), TODAY);
  assert.equal(after.habits.find((h) => h.id === 'flex')!.amounts[TODAY], 30);
  assert.ok(after.habits.find((h) => h.id === 'flex')!.checks.includes(TODAY));
  assert.equal(restoreGoal(after, snap).habits.find((h) => h.id === 'flex')!.amounts[TODAY], 25);

  // Hábito a construir: marca hoje; depois de marcado, não há +1.
  d = plusOne(d, find('ler'), TODAY);
  assert.ok(d.habits.find((h) => h.id === 'ler')!.checks.includes(TODAY));
  assert.equal(plusLabel(d, find('ler'), TODAY), null);

  // Carreira: marca o próximo passo; sem passos por fazer, não há +1.
  d = plusOne(d, find('lider'), TODAY);
  assert.deepEqual(d.career.goals[0].steps.map((s) => s.done), [true, true]);
  assert.equal(plusLabel(d, find('lider'), TODAY), null);
  assert.equal(plusOne(d, find('lider'), TODAY), d);
});

test('caixinha e ciclo não têm +1', () => {
  const d: AppData = { ...emptyData(), boxes: [newBox({ name: 'Viagem', target: 1000, color: '#000', plan: null, deadline: null })] };
  const g = widgetGoals(d, TODAY)[0];
  assert.equal(plusLabel(d, g, TODAY), null);
  assert.equal(goalSnap(d, g), null);
});
