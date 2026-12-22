import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import type { AppData, Habit, Metamorfose } from './types.ts';
import { archiveHabit, pauseHabit } from './habits.ts';
import { closeEdition, retrospective } from './metaEncerramento.ts';
import { comebacks, phraseVotes, restartSmaller, stoppedHabits, toggleVote, undoRestart } from './metaAno.ts';
import { addDays } from './utils.ts';

const T = '2027-03-20';
const run = (from: string, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i));
const habit = (id: string, p: Partial<Habit> = {}): Habit => ({
  id, name: id, color: '#fff', kind: 'construir', checks: [], days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [], startDate: '2027-01-01',
  goal: null, unit: '', step: 1, amounts: {}, attrs: [], link: '', createdAt: '2027-01-01T10:00:00.000Z', pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const base = (habits: Habit[], m: Partial<Metamorfose> = {}): AppData => {
  const d = emptyData();
  const raw = {
    id: 'm', type: 'anual', year: 2027, status: 'ativa', createdAt: '2026-12-20', startedAt: '2026-12-20', answers: {}, proposal: null,
    commitment: { text: 'x', name: 'L', signedAt: '2026-12-22', past: [] },
    self: { phrases: [], letter: '', picks: {}, lost: [], doneAt: '2026-12-22' }, ...m,
  };
  return { ...normalize({ ...d, metamorfoses: [raw] }), habits, tasks: [], journal: [], people: [] };
};
const ed = (d: AppData) => d.metamorfoses[0];

test('N13.2 B: só aparece hábito que parou de verdade', () => {
  const d = base([
    habit('parou', { checks: run('2027-03-01', 11) }), // último dia 11/03: 9 dias
    habit('recente', { checks: run('2027-03-01', 14) }), // 14/03: 6 dias
    habit('semanal', { checks: ['2027-03-08'], days: [1] }), // só um dia da rotina sem marcar
    habit('pouco', { checks: ['2027-03-01'], goal: 10, amounts: { '2027-03-18': 3 } }), // anotou um pouco
    habit('pausado', { pauses: [{ from: '2027-02-01', to: null }] }),
    habit('voltou', { pauses: [{ from: '2027-02-01', to: '2027-03-17' }] }),
    habit('arquivado', { archivedAt: '2027-02-01' }),
    habit('largar', { kind: 'abandonar' }),
    habit('auto', { kind: 'ritual', auto: [{ from: '2027-01-01', to: null }] }),
  ]);
  assert.deepEqual(stoppedHabits(d, ed(d), T).map((s) => [s.id, s.days, s.tried]), [['parou', 9, true]]);
  const off = base(d.habits, { pause: { at: T, habits: [] } });
  assert.deepEqual(stoppedHabits(off, ed(off), T), []);
});

test('N13.2 B: recomeçar menor encolhe, registra, dá novo prazo e desfaz', () => {
  const h = habit('t', { name: 'Treinar 20 min', checks: run('2027-03-01', 11) });
  const d = base([h]);
  const r = restartSmaller(d, 'm', 't', T);
  assert.equal(r.habits[0].name, 'Treinar 10 min');
  assert.deepEqual(r.habits[0].checks, h.checks);
  assert.deepEqual(ed(r).restarts, [{ habitId: 't', name: 'Treinar 20 min', text: 'Treinar 10 min', at: T }]);
  assert.deepEqual(stoppedHabits(r, ed(r), T), []);
  assert.equal(restartSmaller(r, 'm', 't', T), r);
  assert.equal(stoppedHabits(r, ed(r), addDays(T, 8)).length, 1);
  const u = undoRestart(r, 'm', h, T);
  assert.deepEqual([u.habits[0].name, ed(u).restarts], ['Treinar 20 min', []]);
  for (const fn of [pauseHabit('t', T, null), archiveHabit('t', T)]) assert.deepEqual(stoppedHabits(fn(d), ed(d), T), []);
});

test('N13.2 B: retomadas somam escolhas e voltas naturais, uma vez por parada', () => {
  const h = habit('t', { name: 'Treino', checks: [...run('2027-01-01', 5), ...run('2027-01-20', 5), ...run('2027-03-01', 11)] });
  const d = base([h, habit('firme', { checks: run('2027-01-01', 79) })]);
  assert.deepEqual(comebacks(d, ed(d), T), { total: 2, items: [{ name: 'Treino', n: 2 }] });
  // Recomeçou menor: conta já; marcar depois não conta de novo.
  const r = restartSmaller(d, 'm', 't', T);
  assert.equal(comebacks(r, ed(r), T).total, 3);
  const after = { ...r, habits: r.habits.map((x) => (x.id === 't' ? { ...x, checks: [...x.checks, addDays(T, 1)] } : x)) };
  assert.equal(comebacks(after, ed(after), addDays(T, 1)).total, 3);
  // O que voltou no começo do evento conta; o que se deixou ir, não. Parada antes da assinatura também não.
  const lost = [{ key: 'ciclo:c', name: 'Inglês', choice: 'retomar' as const, text: '', at: '2026-12-22' }, { key: 'meta:g', name: 'X', choice: 'ir' as const, text: '', at: '2026-12-22' }];
  const s = base([habit('v', { checks: ['2026-10-01', '2026-11-01'] })], { self: { phrases: [], letter: '', picks: {}, lost, doneAt: null } });
  assert.deepEqual(comebacks(s, ed(s), T), { total: 1, items: [{ name: 'Inglês', n: 1 }] });
});

test('N13.2 B: votos vêm dos módulos e da mão, um por dia, dentro do período', () => {
  const self = { phrases: ['treina, nem que seja 20 min', 'cumpre o que promete'], letter: '', picks: {}, lost: [], doneAt: null };
  let d = base([habit('t', { name: 'Treinar 20 min', checks: ['2026-11-01', '2027-01-02', '2027-01-03'] })], { self });
  d = { ...d, sessions: [{ date: '2027-01-03', type: 'treino' }, { date: T, type: 'caminhada' }] as unknown as AppData['sessions'] };
  assert.deepEqual(phraseVotes(d, ed(d), T).map((v) => [v.days, v.today]), [[3, 'auto'], [0, null]]);
  const v = toggleVote(d, 'm', 'cumpre o que promete', T);
  assert.deepEqual(phraseVotes(v, ed(v), T)[1].days, 1);
  assert.equal(phraseVotes(v, ed(v), T)[1].today, 'mao');
  assert.equal(phraseVotes(toggleVote(v, 'm', 'cumpre o que promete', T), ed(d), T)[1].days, 0);
  assert.equal(toggleVote(d, 'm', 'outra', T), d);
  // Backup volta igual; formato estranho vira padrão.
  assert.deepEqual(ed(normalize(JSON.parse(JSON.stringify(v)))).votes, ed(v).votes);
  const odd = normalize({ ...d, metamorfoses: [{ ...ed(d), restarts: [{ habitId: 1 }], votes: { a: 'x', b: ['ontem', T] } }] });
  assert.deepEqual([ed(odd).restarts, ed(odd).votes], [[], { b: [T] }]);
});

test('N13.2 B: todas as frases prontas leem os módulos sem erro', async () => {
  const { PHRASES } = await import('./metaVersao.ts');
  for (const p of PHRASES) {
    const d = base([], { self: { phrases: [p.text], letter: '', picks: {}, lost: [], doneAt: null } });
    const [v] = phraseVotes(d, ed(d), T);
    assert.notEqual(v.hint, 'os dias que você marcar aqui', p.text);
    assert.equal(v.days, 0);
  }
});

test('N13.2 B: a retrospectiva conta retomadas e votos, e encerrar congela', () => {
  const self = { phrases: ['treina, nem que seja 20 min', 'dorme bem'], letter: 'Oi', picks: {}, lost: [], doneAt: null };
  const d = base([habit('t', { name: 'Treino', checks: [...run('2027-01-01', 5), ...run('2027-01-20', 5)] })], { self });
  const day = '2027-12-05';
  const ev = retrospective(d, ed(d), day).evolution;
  assert.equal(ev.find((l) => l.title === 'Retomadas')?.text, 'você voltou a tentar 1 vez: Treino (1×)');
  assert.equal(ev.find((l) => l.title.includes('treina'))?.text, '10 dias');
  assert.ok(!ev.some((l) => l.title.includes('dorme')));
  const c = closeEdition(d, 'm', '', day);
  assert.ok(ed(c).closing!.evolution.some((l) => l.title === 'Retomadas'));
  assert.equal(ed(c).self?.letter, 'Oi');
});
