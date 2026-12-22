import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { carga, overload } from './carga.ts';
import { DEFAULT_CHALLENGES, missingDefaults, saveChallenge } from './metaDesafios.ts';
import { acceptMetodo, eventoDoMetodo, metodoResumo, pecasDoMetodo } from './metodoDesafio.ts';
import { METODOS, metodoById } from './metodos.ts';
import { createEvento, eventoModelId, setEventoPaused } from './eventos.ts';

const T = '2026-12-22';
const kaizen = metodoById('kaizen')!;
const [PASSO, AREA, ANOTE] = kaizen.pecas.map((p) => p.desafio);

test('N20B: toda peça dos métodos existe no banco, e cada método traz ao menos uma marcada', () => {
  assert.equal(new Set(DEFAULT_CHALLENGES.map((c) => c.id)).size, DEFAULT_CHALLENGES.length);
  for (const m of METODOS) {
    assert.equal(pecasDoMetodo(emptyData(), m).length, m.pecas.length, m.id);
    assert.ok(pecasDoMetodo(emptyData(), m).some((p) => p.marcada), m.id);
  }
});

test('N20B: aceitar cria evento, hábito, tarefa e rotina; Kaizen com 2 peças soma 3 na carga', () => {
  const d0 = emptyData();
  const d = acceptMetodo(d0, kaizen, [PASSO, AREA], 21, T, 'e1');
  const ev = d.eventos[0];
  assert.deepEqual([ev.name, ev.days, ev.metodo, ev.pieces.length], ['Kaizen', 21, 'kaizen', 2]);
  assert.equal(d.habits.length, d0.habits.length + 1);
  assert.equal(d.tasks.length, d0.tasks.length + 1);
  assert.ok(d.rotinas.models.some((m) => m.id === eventoModelId('e1')));
  assert.equal(carga(d, T) - carga(d0, T), 3);
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).eventos[0].metodo, 'kaizen');
  assert.equal(acceptMetodo(d0, kaizen, [], 21, T), d0);
});

test('N20B: hábito ou tarefa repetida vem desmarcada; arquivado não conta', () => {
  const d = acceptMetodo(emptyData(), kaizen, [PASSO, AREA], 21, T, 'e1');
  assert.deepEqual(pecasDoMetodo(d, kaizen).map((p) => [p.repetida, p.marcada]), [[true, false], [true, false], [false, false]]);
  const old = { ...d, habits: d.habits.map((h) => ({ ...h, archivedAt: T })), tasks: d.tasks.map((t) => ({ ...t, done: true })) };
  assert.deepEqual(pecasDoMetodo(old, kaizen).map((p) => p.marcada), [true, true, false]);
});

test('N20B: banco de quem já usa o app só ganha as peças aceitas; texto editado no banco vale', () => {
  const d0 = { ...emptyData(), metaChallenges: [] };
  const d = acceptMetodo(d0, kaizen, [ANOTE], null, T, 'e1');
  assert.deepEqual(d.metaChallenges.map((c) => c.id), [ANOTE]);
  assert.ok(missingDefaults(d).some((c) => c.id === PASSO));
  const edited = saveChallenge(emptyData(), { id: PASSO, text: 'Andar 5 minutos', group: 'corpo', kind: 'diario' });
  const e = acceptMetodo(edited, kaizen, [PASSO], 7, T, 'e1');
  assert.equal(e.eventos[0].pieces[0].text, 'Andar 5 minutos');
  assert.equal(e.metaChallenges.length, edited.metaChallenges.length);
});

test('N20B: a trava de carga confere evento e peças juntos', () => {
  let d = emptyData();
  for (let i = 0; i < 7; i++) d = createEvento(d, `E${i}`, null, T);
  assert.equal(overload(d, acceptMetodo(d, kaizen, [PASSO, AREA], 21, T), T), 11);
  assert.equal(overload(d, acceptMetodo(d, kaizen, [PASSO], 21, T), T), null);
});

test('N20B: situação do método: aplicando, pausado, terminou', () => {
  const d = acceptMetodo(emptyData(), kaizen, [PASSO, AREA], 21, T, 'e1');
  assert.equal(eventoDoMetodo(d, 'gtd', T), null);
  const r = eventoDoMetodo(d, 'kaizen', '2026-12-29')!;
  assert.equal(metodoResumo(r, '2026-12-29'), 'Dia 8 de 21 · 2 desafios');
  assert.equal(eventoDoMetodo(setEventoPaused(d, 'e1', true, T), 'kaizen', T)!.situacao, 'pausado');
  assert.equal(eventoDoMetodo(d, 'kaizen', '2027-02-01')!.situacao, 'terminou');
  const again = acceptMetodo(d, kaizen, [ANOTE], 7, '2027-02-01', 'e2');
  assert.equal(eventoDoMetodo(again, 'kaizen', '2027-02-01')!.ev.id, 'e2');
});
