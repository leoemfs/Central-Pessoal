import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import type { AppData, Metamorfose } from './types.ts';
import { acceptMonthly, DEFAULT_CHALLENGES, missingDefaults, monthSuggestion, normalizeChallenges, removeChallenge, restoreDefaults, saveChallenge, suggestChallenges } from './metaDesafios.ts';
import { acceptProposal, load } from './metaProposta.ts';
import { metaHabits } from './metaAcompanhamento.ts';

function ativa(): AppData {
  const d = emptyData();
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status: 'ativa', createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: { newHabits: [], choices: {}, quits: [], once: [], goals: [], created: [], acceptedAt: '2026-12-10' },
    commitment: { text: 'x', name: 'Leo', signedAt: '2026-12-15', past: [] }, bossFights: [], closing: null, monthly: [], updatedAt: '',
  } as unknown as Metamorfose;
  return { ...d, metamorfoses: [ed], settings: { ...d.settings, specialEvents: true } };
}

test('N13.1: banco começa com as 25 sugestões; backup antigo também; lista vazia fica vazia', () => {
  assert.equal(DEFAULT_CHALLENGES.length, 25);
  assert.equal(emptyData().metaChallenges.length, 25);
  assert.equal(normalize({}).metaChallenges.length, 25);
  assert.deepEqual(normalizeChallenges([]), []);
  assert.deepEqual(normalizeChallenges([{ id: 'a', text: '  Ler  ', group: 'x', kind: 'y' }, { id: 'b', text: '' }]), [{ id: 'a', text: 'Ler', group: 'mente', kind: 'diario' }]);
});

test('N13.1: editar, tirar e trazer de volta', () => {
  let d = emptyData();
  d = saveChallenge(d, { ...d.metaChallenges[8], text: 'Beba 2 litros de água todo dia' });
  assert.equal(d.metaChallenges[8].text, 'Beba 2 litros de água todo dia');
  d = removeChallenge(d, 'desafio-porno');
  assert.equal(missingDefaults(d).length, 1);
  d = restoreDefaults(d);
  assert.equal(d.metaChallenges.length, 25);
  assert.equal(d.metaChallenges.find((c) => c.id === 'desafio-agua')!.text, 'Beba 2 litros de água todo dia');
  assert.equal(saveChallenge(d, { id: 'n', text: '  ', group: 'corpo', kind: 'diario' }), d);
});

test('N13.1: sugestões da Proposta começam pelo grupo das áreas', () => {
  const s = suggestChallenges(emptyData(), ['Relações'], [], 3);
  assert.ok(s.every((c) => c.group === 'relacoes'));
});

test('N13.1: aceitar a proposta cria hábito a abandonar e tarefa; "parar de" conta na carga', () => {
  const d = ativa();
  const p = { ...d.metamorfoses[0].proposal!, acceptedAt: null, quits: ['Elimine a pornografia'], once: ['Ligue para um amigo que sumiu'] };
  assert.equal(load([], p), 1);
  const r = acceptProposal({ ...d, metamorfoses: [{ ...d.metamorfoses[0], proposal: p }] }, 'm1', p, '2026-12-10');
  const h = r.habits.find((x) => x.name === 'Elimine a pornografia')!;
  assert.equal(h.kind, 'abandonar');
  const t = r.tasks.find((x) => x.title === 'Ligue para um amigo que sumiu')!;
  assert.equal(t.tag, 'Metamorfose');
  assert.ok(r.metamorfoses[0].proposal!.created.includes(h.id) && r.metamorfoses[0].proposal!.created.includes(t.id));
});

test('N13.1: desafio do mês gira, pula o usado e vira hábito da Metamorfose', () => {
  const d = ativa();
  const a = monthSuggestion(d, d.metamorfoses[0], '2027-03')!;
  const b = monthSuggestion(d, d.metamorfoses[0], '2027-03', 1)!;
  assert.notEqual(a.id, b.id);
  const daily = d.metaChallenges.find((c) => c.kind === 'diario')!;
  const r = acceptMonthly(d, 'm1', daily, '2027-03-05');
  assert.equal(r.metamorfoses[0].monthly.length, 1);
  assert.equal(acceptMonthly(r, 'm1', daily, '2027-03-06'), r);
  assert.ok(metaHabits(r, r.metamorfoses[0], '2027-03-05').some((h) => h.name === daily.text));
  assert.notEqual(monthSuggestion(r, r.metamorfoses[0], '2027-03')?.text, daily.text);
  const once = d.metaChallenges.find((c) => c.kind === 'unico')!;
  assert.equal(acceptMonthly(r, 'm1', once, '2027-03-05').tasks.length, 1);
  assert.equal(acceptMonthly({ ...d, metamorfoses: [{ ...d.metamorfoses[0], status: 'encerrada' }] }, 'm1', daily, '2027-03-05').metamorfoses[0].monthly.length, 0);
});
