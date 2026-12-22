import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_ORDER, isRead, isSaved, normalizeCrescer, readMinutes, TEMAS, textOfDay, toggleRead, toggleSaved } from './crescer.ts';
import { TEXTOS } from './crescerTextos.ts';
import { GRUPOS, METODOS, metodoById } from './metodos.ts';
import { emptyData, normalize } from './data.ts';
import { mergeData, trackChanges } from './sync.ts';
import { addDays } from './utils.ts';
import { nextStack } from './navStack.ts';
import { barFor } from './moduleBar.ts';

test('N20A: 5 temas com 6 textos cada, ids únicos e leitura de 1 a 2 minutos', () => {
  assert.equal(TEXTOS.length, 30);
  for (const t of TEMAS) assert.equal(TEXTOS.filter((x) => x.tema === t.id).length, 6, t.id);
  assert.equal(new Set(TEXTOS.map((t) => t.id)).size, 30);
  assert.equal(new Set(TEXTOS.map((t) => t.titulo)).size, 30);
  for (const t of TEXTOS) {
    assert.ok(readMinutes(t) <= 2, `${t.id}: ${readMinutes(t)} min`);
    assert.ok(metodoById(t.metodo), t.id);
    for (const p of t.corpo) assert.equal((p.match(/\*\*/g) ?? []).length % 2, 0, `${t.id}: negrito aberto`);
  }
});

test('N20A: 6 métodos, todos com passos e erro comum, e com ao menos um texto que combina', () => {
  assert.equal(METODOS.length, 6);
  assert.deepEqual(GRUPOS.map((g) => METODOS.filter((m) => m.grupo === g.id).length), [3, 2, 1]);
  for (const m of METODOS) {
    assert.ok(m.passos.length >= 4 && m.erro && m.resumo.length, m.id);
    assert.ok(TEXTOS.some((t) => t.metodo === m.id), m.id);
  }
});

test('N20A: cartão do dia passa pelos 30 textos sem repetir, trocando de tema todo dia', () => {
  const days = Array.from({ length: 61 }, (_, i) => textOfDay(addDays('2026-12-22', i)));
  assert.equal(new Set(days.slice(0, 30).map((t) => t.id)).size, 30);
  assert.equal(days[30].id, days[0].id);
  for (let i = 1; i < days.length; i++) assert.notEqual(days[i].tema, days[i - 1].tema);
  assert.equal(DAILY_ORDER.length, TEXTOS.length);
});

test('N20A: salvar e lido marcam com a data e desmarcam', () => {
  const id = TEXTOS[0].id;
  let d = toggleSaved(emptyData(), id, '2026-12-22');
  assert.equal(d.crescer.saved[id], '2026-12-22');
  d = toggleRead(d, id, '2026-12-23');
  assert.ok(isSaved(d.crescer, id) && isRead(d.crescer, id));
  d = toggleSaved(d, id, '2026-12-24');
  assert.equal(isSaved(d.crescer, id), false);
  assert.equal(isRead(d.crescer, id), true);
  assert.equal(toggleSaved(d, 'nao-existe', '2026-12-24'), d);
});

test('N20A: dados antigos ganham o Crescer vazio; id desconhecido e lixo são ignorados', () => {
  assert.deepEqual(normalize({}).crescer, { saved: {}, read: {} });
  assert.deepEqual(normalizeCrescer('lixo'), { saved: {}, read: {} });
  const id = TEXTOS[0].id;
  assert.deepEqual(normalizeCrescer({ saved: { [id]: '2026-12-22', velho: '2026-12-22' }, read: { [id]: 5, [TEXTOS[1].id]: 'ontem' } }), { saved: { [id]: '2026-12-22' }, read: {} });
  const d = toggleSaved(emptyData(), id, '2026-12-22');
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).crescer, d.crescer);
});

test('N20A: entre aparelhos, os salvos se somam e o que foi tirado não volta', () => {
  const [a, b] = [TEXTOS[0].id, TEXTOS[1].id];
  const base = emptyData();
  const one = trackChanges(base, toggleSaved(base, a, '2026-12-20'), '2026-12-20T10:00:00.000Z');
  const two = trackChanges(one, toggleSaved(one, a, '2026-12-21'), '2026-12-21T10:00:00.000Z');
  const other = trackChanges(base, toggleSaved(base, b, '2026-12-20'), '2026-12-20T12:00:00.000Z');
  assert.equal(isSaved(mergeData(one, two).crescer, a), false);
  assert.equal(isSaved(mergeData(two, one).crescer, a), false);
  const both = mergeData(one, other).crescer;
  assert.ok(isSaved(both, a) && isSaved(both, b));
});

test('N20A: voltar de um texto ou método leva para onde a pessoa estava', () => {
  const homeOf = (p: string) => barFor(p)?.items[1].section ?? null;
  assert.deepEqual(nextStack(['inicio', 'crescer'], 'leituras/x', 'open', homeOf), ['inicio', 'crescer', 'leituras/x']);
  assert.deepEqual(nextStack(['inicio', 'crescer', 'leituras'], 'leituras/x', 'open', homeOf), ['inicio', 'crescer', 'leituras', 'leituras/x']);
  assert.deepEqual(nextStack(['inicio', 'crescer', 'leituras', 'leituras/x'], 'metodos', 'switch', homeOf), ['inicio', 'crescer', 'metodos']);
  assert.deepEqual(nextStack(['inicio'], 'metodos/kaizen', 'open', homeOf), ['inicio', 'crescer', 'metodos/kaizen']);
});
