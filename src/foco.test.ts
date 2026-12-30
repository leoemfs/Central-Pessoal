import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addSession, clock, defaultFocusPrefs, elapsed, finishRun, focusByTopic, focusDays, focusMinutes, focusPrefsLabel, normalizeFocus, normalizeFocusPrefs, parseRun, pauseRun, pomoAt, resumeRun, startRun, syncPhases } from './foco.ts';
import { emptyStudy, library, newCycle, normalizeStudy } from './estudos.ts';
import { attributes } from './jornada/rules.ts';
import { emptyData } from './data.ts';
import type { FocusSession } from './types.ts';

const MIN = 60_000;
const T0 = new Date('2026-12-06T10:00:00').getTime();
const P = defaultFocusPrefs();

test('Pomodoro: foco, pausa, e a pausa longa depois de 4 focos', () => {
  assert.deepEqual(P, { focus: 25, short: 5, long: 15, rounds: 4 });
  let s = pomoAt(0, P);
  assert.equal(s.phase, 'foco');
  assert.equal(s.round, 1);
  assert.equal(s.remaining, 25 * MIN);
  s = pomoAt(26 * MIN, P);
  assert.equal(s.phase, 'pausa');
  assert.equal(s.remaining, 4 * MIN);
  assert.equal(s.focusMs, 25 * MIN);
  s = pomoAt(30 * MIN, P);
  assert.equal(s.phase, 'foco');
  assert.equal(s.round, 2);
  // 4 focos + 3 pausas = 115 min: começa a pausa longa
  s = pomoAt(115 * MIN, P);
  assert.equal(s.phase, 'longa');
  assert.equal(s.round, 4);
  assert.equal(s.focusMs, 100 * MIN);
  // depois da pausa longa (130 min), recomeça na rodada 1
  s = pomoAt(131 * MIN, P);
  assert.equal(s.phase, 'foco');
  assert.equal(s.round, 1);
  assert.equal(s.focusMs, 101 * MIN);
});

test('Pausa e retomada: o tempo parado não conta', () => {
  let r = startRun({ mode: 'crono', topicId: null, label: 'Estudo livre', prefs: P, now: T0 });
  r = pauseRun(r, T0 + 10 * MIN);
  assert.equal(elapsed(r, T0 + 50 * MIN), 10 * MIN);
  r = resumeRun(r, T0 + 50 * MIN);
  assert.equal(elapsed(r, T0 + 55 * MIN), 15 * MIN);
  assert.deepEqual(r.log.map((l) => l.kind), ['inicio', 'pausa', 'retomada']);
  // pausar duas vezes não duplica
  assert.equal(pauseRun(pauseRun(r, T0 + 56 * MIN), T0 + 57 * MIN).log.length, 4);
});

test('Trocas de fase vão para o registro com o horário certo, uma vez só', () => {
  const r = startRun({ mode: 'pomo', topicId: 't1', label: 'Hooks', prefs: P, now: T0 });
  const a = syncPhases(r, T0 + 31 * MIN);
  assert.equal(a.changed, 'foco');
  assert.deepEqual(a.run.log.map((l) => l.kind), ['inicio', 'intervalo', 'foco']);
  assert.equal(new Date(a.run.log[1].at).getTime(), T0 + 25 * MIN);
  assert.equal(new Date(a.run.log[2].at).getTime(), T0 + 30 * MIN);
  const b = syncPhases(a.run, T0 + 32 * MIN);
  assert.equal(b.run, a.run);
  assert.equal(b.changed, null);
});

test('Parar: guarda só o tempo de foco; menos de 1 minuto é descartado', () => {
  const r = startRun({ mode: 'pomo', topicId: 't1', label: 'Hooks', prefs: P, now: T0 });
  assert.equal(finishRun(r, T0 + 20_000, 'x'), null);
  const s = finishRun(r, T0 + 40 * MIN, 'x')!;
  assert.equal(s.minutes, 35); // 25 + 10 do segundo foco (a pausa de 5 fica fora)
  assert.equal(s.log.at(-1)!.kind, 'fim');
  assert.ok(s.log.some((l) => l.kind === 'intervalo'));
  const c = finishRun(startRun({ mode: 'crono', topicId: null, label: 'Livre', prefs: P, now: T0 }), T0 + 40 * MIN, 'y')!;
  assert.equal(c.minutes, 40);
});

test('Sessão salva em Estudos: tópico "A estudar" passa para "Estudando"', () => {
  const st = emptyStudy();
  const tr = library(st).track('en-a1-contatos')!;
  const ids = tr.topics.slice(0, 2).map((t) => t.id);
  const withCycle = { ...st, cycles: [newCycle({ trackId: tr.id, topicIds: ids, name: 'C', notebookId: null, today: '2026-12-06' })] };
  const s: FocusSession = { id: 'f1', mode: 'pomo', topicId: ids[0], label: 'x', startedAt: new Date(T0).toISOString(), endedAt: new Date(T0 + 25 * MIN).toISOString(), minutes: 25, log: [] };
  const next = addSession(withCycle, s);
  assert.equal(next.focus.length, 1);
  assert.equal(next.cycles[0].topics[0].status, 'andando');
  assert.equal(next.cycles[0].topics[1].status, 'afazer');
});

test('Somas por dia e por tópico; dias com 10 min ou mais', () => {
  const day = '2026-12-06';
  const mk = (id: string, topicId: string | null, label: string, minutes: number, at = T0): FocusSession => ({ id, mode: 'pomo', topicId, label, startedAt: new Date(at).toISOString(), endedAt: new Date(at).toISOString(), minutes, log: [] });
  const list = [mk('a', 't1', 'Hooks', 25), mk('b', 't1', 'Hooks', 25), mk('c', null, 'Livre', 5), mk('d', 't2', 'SQL', 8, T0 - 24 * 60 * MIN)];
  assert.equal(focusMinutes(list, day), 55);
  assert.deepEqual(focusByTopic(list, day).map((x) => [x.label, x.minutes]), [['Hooks', 50], ['Livre', 5]]);
  assert.deepEqual(focusDays(list), [day]);
});

test('Jornada: dia com foco dá +3 de Inteligência', () => {
  const d = emptyData();
  const before = attributes(d, '2026-12-31').INT;
  const s: FocusSession = { id: 'f', mode: 'crono', topicId: null, label: 'Livre', startedAt: new Date(T0).toISOString(), endedAt: new Date(T0).toISOString(), minutes: 30, log: [] };
  const after = attributes({ ...d, study: { ...d.study, focus: [s] } }, '2026-12-31').INT;
  assert.equal(after - before, 3);
});

test('Dados antigos e estragados: padrões do Foco', () => {
  const st = normalizeStudy({});
  assert.deepEqual(st.focus, []);
  assert.deepEqual(st.focusPrefs, P);
  assert.deepEqual(normalizeFocusPrefs({ focus: 0, short: 'x', long: 500, rounds: 2.4 }), { focus: 1, short: 5, long: 90, rounds: 2 });
  const f = normalizeFocus([{ id: 'a', startedAt: '2026-12-06T10:00:00Z', minutes: 12, mode: 'x', log: [{ at: 'z', kind: 'nada' }, { at: 'z', kind: 'pausa' }] }, { nope: 1 }]);
  assert.equal(f.length, 1);
  assert.equal(f[0].mode, 'pomo');
  assert.equal(f[0].label, 'Estudo livre');
  assert.equal(f[0].log.length, 1);
  assert.equal(parseRun('{quebrado'), null);
  assert.equal(parseRun(null), null);
  const r = startRun({ mode: 'pomo', topicId: null, label: 'L', prefs: P, now: T0 });
  assert.deepEqual(parseRun(JSON.stringify(r)), r);
});

test('Relógio: mm:ss e h:mm:ss', () => {
  assert.equal(clock(0), '00:00');
  assert.equal(clock(25 * MIN), '25:00');
  assert.equal(clock(61 * MIN + 5000), '1:01:05');
});

test('E98 parte 4: tempos do Pomodoro em uma linha', () => {
  assert.equal(focusPrefsLabel(P), '25 · 5 · 15, a cada 4');
  assert.equal(focusPrefsLabel({ focus: 50, short: 10, long: 30, rounds: 2 }), '50 · 10 · 30, a cada 2');
});
