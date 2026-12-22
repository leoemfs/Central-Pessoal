import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { normalizeMetamorfoses, startEdition } from './metamorfose.ts';
import { setAnswer } from './metaEntrevista.ts';
import { acceptProposal, baseLines, cannotAccept, capacity, currentItems, draftProposal, habitIdeas, load } from './metaProposta.ts';
import type { AppData, Habit, StudyCycle } from './types.ts';

const T = '2026-12-10';
const habit = (id: string, p: Partial<Habit> = {}): Habit => ({
  id, name: id, color: '#22c55e', kind: 'construir', checks: [], days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [],
  startDate: '2026-01-01', goal: null, unit: '', step: 1, amounts: {}, attrs: [], link: '', createdAt: '2026-01-01', pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const cycle = (id: string): StudyCycle => ({ id, name: id, trackId: 't', topics: [{ id: 'x', status: 'afazer', doneAt: null }], notebookId: null, startedAt: '2026-11-01', finishedAt: null, pausedAt: null, createdAt: '2026-11-01' });

const ready = (p: Partial<AppData> = {}) => {
  const d = startEdition({ ...emptyData(), ...p }, 2027, T);
  return { d, ed: d.metamorfoses[0] };
};

test('N13 2a: carga pela intensidade, pelo tempo livre e pelo sono, sempre com o porquê', () => {
  const { d, ed } = ready();
  assert.equal(capacity(d, ed, T).limit, 3, 'Leve sem mais nada = 3');
  assert.equal(capacity(d, { ...ed, intensity: 'intensa' }, T).limit, 7);
  const pouco = setAnswer(setAnswer(d, ed.id, 'tempo', '15 min'), ed.id, 'energia', 'Sono ruim');
  const c = capacity(pouco, pouco.metamorfoses[0], T);
  assert.equal(c.limit, 1, '3 − 2 (15 min) − 1 (sono), mínimo 1');
  assert.ok(c.why.some((w) => w.includes('Sono')) && c.why.some((w) => w.includes('15 min')));
});

test('N13 2a: sono e água são base e não contam; com hábitos demais começa sugerindo pausar', () => {
  const habits = [habit('Beber água'), habit('Dormir às 23h'), ...['a', 'b', 'c', 'd', 'e'].map((x) => habit(x)), habit('Parar de fumar', { kind: 'abandonar' })];
  const { d, ed } = ready({ habits });
  const items = currentItems(d, T);
  assert.equal(items.length, 6, 'sem água e sono');
  const p = draftProposal(d, ed, T);
  assert.equal(Object.values(p.choices).filter((c) => c === 'pausar').length, 3, '6 itens, limite 3: pausa 3');
  assert.notEqual(p.choices[habits.at(-1)!.id], 'pausar', 'hábito de abandonar não pausa');
  assert.equal(p.newHabits.length, 0, 'sem espaço, nada novo');
  assert.equal(load(items, p), 3);
  assert.equal(cannotAccept(d, ed, p, T), null);
  assert.ok(cannotAccept(d, ed, { ...p, choices: {} }, T), 'acima do limite não aceita');
  assert.equal(baseLines(d, ed, T).map((b) => b.area).join(), 'sono,agua,rotina');
});

test('N13 2a: hábitos pequenos vêm das respostas, sem repetir os que existem', () => {
  const { d, ed } = ready({ habits: [habit('Ler 10 páginas')] });
  const d2 = setAnswer(setAnswer(d, ed.id, 'mudar', 'Estudos · Dinheiro'), ed.id, 'tentou', 'Meditar');
  const names = habitIdeas(d2, d2.metamorfoses[0]).map((i) => i.name);
  assert.ok(names.includes('Anotar os gastos do dia') && names.includes('Meditar 2 minutos'));
  assert.ok(!names.includes('Ler 10 páginas'));
  const p = draftProposal(d2, d2.metamorfoses[0], T);
  assert.equal(p.newHabits.length, 1, 'Leve: 1 hábito novo');
  assert.deepEqual(p.goals, ['Estudos']);
});

test('N13 2a: aceitar cria hábitos, pausa hábito e ciclo, monta o Dia da Metamorfose e guarda a proposta', () => {
  const { d, ed } = ready({ habits: [habit('h1'), habit('h2')] });
  const withCycle: AppData = { ...d, study: { ...d.study, cycles: [cycle('c1')] } };
  const p = { newHabits: ['Caminhar 10 minutos'], choices: { h1: 'pausar' as const, h2: 'integrar' as const, c1: 'pausar' as const }, quits: [], once: [], goals: [' Dormir melhor ', ''], created: [], acceptedAt: null };
  const out = acceptProposal(withCycle, ed.id, p, T);
  assert.equal(out.habits.length, 3);
  assert.deepEqual(out.habits.find((h) => h.id === 'h1')!.pauses, [{ from: T, to: null }]);
  assert.equal(out.study.cycles[0].pausedAt, T);
  const model = out.rotinas.models.find((m) => m.id === 'rot-meta-2027')!;
  assert.equal(model.blocks.length, 2, 'hábito novo + integrado');
  assert.ok(model.blocks.every((b) => b.flex === 'quando'));
  assert.ok(out.rotinas.week.every((x) => x), 'dias sem modelo ganham o da Metamorfose');
  const saved = out.metamorfoses[0].proposal!;
  assert.equal(saved.acceptedAt, T);
  assert.deepEqual(saved.goals, ['Dormir melhor']);
  assert.equal(saved.created.length, 3, 'hábito novo + modelo de dia + objetivo grande (N10.2)');
  assert.deepEqual(out.bigGoals.map((b) => b.title), ['Dormir melhor']);
  assert.equal(currentItems(out, T).length, 2, 'pausados saem da carga');
});

test('N13 2a: backup antigo ganha proposta null; proposta estranha é limpa', () => {
  const [a, b] = normalizeMetamorfoses([
    { id: 'a', year: 2027 },
    { id: 'b', year: 2027, proposal: { newHabits: ['x', 1], choices: { h: 'pausar', z: 'nada' }, goals: 'x', acceptedAt: '' } },
  ]);
  assert.equal(a.proposal, null);
  assert.deepEqual(b.proposal, { newHabits: ['x'], choices: { h: 'pausar' }, quits: [], once: [], goals: [], created: [], acceptedAt: null });
});
