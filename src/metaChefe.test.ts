import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData, BigGoal, Metamorfose } from './types.ts';
import { fightBoss, fightWindows, metaBoss, metaBossXp, metaWings } from './metaChefe.ts';
import { normalizeMetamorfoses } from './metamorfose.ts';
import { baseStats } from './journey.ts';

function ativa(signedAt = '2026-12-15', status: Metamorfose['status'] = 'ativa'): AppData {
  const d = emptyData();
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status, createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: null, commitment: status === 'ativa' ? { text: 'x', name: 'Leo', signedAt, past: [] } : null, bossFights: [], updatedAt: '',
  } as unknown as Metamorfose;
  return { ...d, metamorfoses: [ed], settings: { ...d.settings, specialEvents: true } };
}
const goal = (id: string, done: boolean, source = 'metamorfose:m1'): BigGoal => ({
  id, title: id, deadline: '2027-12-31', priority: 'media', criterion: '', note: '', links: [], doneAt: done ? '2027-02-01T10:00:00.000Z' : null, createdAt: '', source,
});

test('N13 p6: chefe só com edição Ativa e Eventos especiais ligados', () => {
  assert.equal(metaBoss(emptyData(), '2027-02-01'), null);
  assert.equal(metaBoss(ativa('2026-12-15', 'andamento'), '2027-02-01'), null);
  const d = ativa();
  assert.equal(metaBoss({ ...d, settings: { ...d.settings, specialEvents: false } }, '2027-02-01'), null);
  const v = metaBoss(d, '2027-02-01')!;
  assert.equal(v.hp, 100);
  assert.equal(v.open, null);
  assert.equal(v.next, '2027-04-01');
  assert.deepEqual(v.fights.map((f) => f.status), ['breve', 'breve', 'breve']);
});

test('N13 p6: janelas 3 meses → 6 meses → dezembro; assinada tarde, só o final', () => {
  const ed = ativa().metamorfoses[0];
  assert.deepEqual(fightWindows(ed), [
    { n: 1, from: '2027-04-01', to: '2027-07-01' },
    { n: 2, from: '2027-07-01', to: '2027-12-01' },
    { n: 3, from: '2027-12-01', to: '2028-01-01' },
  ]);
  const tarde = ativa('2027-07-10').metamorfoses[0];
  assert.deepEqual(fightWindows(tarde).map((w) => [w.n, w.from, w.to]), [[1, '2027-10-10', '2027-12-01'], [3, '2027-12-01', '2028-01-01']]);
});

test('N13 p6: o avanço médio dos objetivos da edição vence o confronto (25/50/75%)', () => {
  // Um objetivo concluído e um parado: 50%. Objetivo de fora da Metamorfose não conta.
  const d = { ...ativa(), bigGoals: [goal('a', true), goal('b', false), goal('fora', false, '')] };
  const v = metaBoss(d, '2027-04-05')!;
  assert.equal(v.pct, 50);
  assert.equal(v.hp, 50);
  assert.equal(v.goals, 2);
  assert.equal(v.open?.n, 1);
  const d1 = fightBoss(d, '2027-04-05');
  assert.deepEqual(d1.metamorfoses[0].bossFights, [{ n: 1, at: '2027-04-05', pct: 50, won: true }]);
  assert.equal(metaBoss(d1, '2027-04-06')!.open, null);
  // Vencido não muda mais.
  assert.equal(fightBoss(d1, '2027-04-06'), d1);
  // 6 meses: 50% vence; dezembro: 50% perde e dá para tentar de novo.
  const d2 = fightBoss(d1, '2027-07-02');
  assert.equal(d2.metamorfoses[0].bossFights[1].won, true);
  const d3 = fightBoss(d2, '2027-12-02');
  assert.equal(d3.metamorfoses[0].bossFights[2].won, false);
  assert.equal(metaBoss(d3, '2027-12-03')!.open?.n, 3);
  const d4 = fightBoss({ ...d3, bigGoals: [goal('a', true), goal('b', true)] }, '2027-12-20');
  assert.deepEqual(d4.metamorfoses[0].bossFights[2], { n: 3, at: '2027-12-20', pct: 100, won: true });
  assert.equal(metaBoss(d4, '2027-12-21')!.beaten, true);
  assert.deepEqual(metaWings(d4), [{ year: 2027, at: '2027-12-20' }]);
  assert.deepEqual(metaBossXp(d4, '2027-12-21'), { count: 3, xp: 310, gold: 155 });
  const s = baseStats(d4, '2027-12-21').sources.find((x) => x.id === 'chefe-metamorfose');
  assert.equal(s?.xp, 310);
});

test('N13 p6: confronto que passou sem vitória escapa; nada se perde', () => {
  const d = { ...ativa(), bigGoals: [goal('b', false)] };
  const d1 = fightBoss(d, '2027-04-05');
  assert.equal(d1.metamorfoses[0].bossFights[0].won, false);
  const v = metaBoss(d1, '2027-07-02')!;
  assert.equal(v.fights[0].status, 'escapou');
  assert.equal(v.open?.n, 2);
  assert.equal(metaBossXp(d1, '2027-07-02').xp, 0);
});

test('N13 p6: normalize guarda confrontos válidos e dá [] em dados antigos', () => {
  const [a] = normalizeMetamorfoses([{ id: 'x', year: 2027 }]);
  assert.deepEqual(a.bossFights, []);
  const [b] = normalizeMetamorfoses([{ id: 'x', year: 2027, bossFights: [{ n: 1, at: '2027-04-02', pct: 130, won: true }, { n: 1, at: 'y', pct: 1 }, { n: 7, at: 'z' }, null] }]);
  assert.deepEqual(b.bossFights, [{ n: 1, at: '2027-04-02', pct: 100, won: true }]);
});
