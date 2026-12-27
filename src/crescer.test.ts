import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_ORDER, isRead, isSaved, normalizeCrescer, readDays, readMarked, readMinutes, readToday, TEMAS, textOfDay, toggleRead, toggleSaved } from './crescer.ts';
import { TEXTOS } from './crescerTextos.ts';
import { GRUPOS, METODOS, metodoById } from './metodos.ts';
import { emptyData, normalize } from './data.ts';
import { attributes } from './jornada/rules.ts';
import { mergeData, trackChanges } from './sync.ts';
import { addDays } from './utils.ts';
import { nextStack } from './navStack.ts';
import { barFor } from './moduleBar.ts';

test('N20A: 34 textos em 5 temas, ids únicos e leitura de 1 a 2 minutos', () => {
  assert.equal(TEXTOS.length, 34);
  assert.deepEqual(TEMAS.map((t) => TEXTOS.filter((x) => x.tema === t.id).length), [8, 6, 8, 6, 6]);
  assert.equal(new Set(TEXTOS.map((t) => t.id)).size, 34);
  assert.equal(new Set(TEXTOS.map((t) => t.titulo)).size, 34);
  for (const t of TEXTOS) {
    assert.ok(readMinutes(t) <= 2, `${t.id}: ${readMinutes(t)} min`);
    assert.ok(metodoById(t.metodo), t.id);
    for (const p of t.corpo) assert.equal((p.match(/\*\*/g) ?? []).length % 2, 0, `${t.id}: negrito aberto`);
  }
});

test('N20A: 13 métodos, todos com passos e erro comum, e com ao menos um texto que combina', () => {
  assert.equal(METODOS.length, 13);
  assert.equal(new Set(METODOS.map((m) => m.id)).size, 13);
  assert.deepEqual(GRUPOS.map((g) => METODOS.filter((m) => m.grupo === g.id).length), [7, 2, 2, 2]);
  for (const m of METODOS) {
    assert.ok(m.passos.length >= 4 && m.erro && m.resumo.length, m.id);
    assert.ok(TEXTOS.some((t) => t.metodo === m.id), m.id);
  }
});

test('N20A: cartão do dia passa pelos 34 textos sem repetir, trocando de tema todo dia', () => {
  const days = Array.from({ length: 69 }, (_, i) => textOfDay(addDays('2026-12-22', i)));
  assert.equal(new Set(days.slice(0, 34).map((t) => t.id)).size, 34);
  assert.equal(days[34].id, days[0].id);
  for (let i = 1; i < days.length; i++) assert.notEqual(days[i].tema, days[i - 1].tema);
  assert.equal(DAILY_ORDER.length, TEXTOS.length);
});

test('Segunda leva (27/12): o texto do dia não pula nem repete; os 4 novos vêm depois dos 30 primeiros', () => {
  // Valores de antes da leva: 22/12 e 27/12 continuam com o mesmo texto.
  assert.equal(textOfDay('2026-12-22').id, 'dinheiro-anotar');
  assert.equal(textOfDay('2026-12-27').id, 'dinheiro-divida');
  assert.equal(textOfDay('2027-01-01').id, 'dinheiro-conversa');
  assert.deepEqual(['2027-01-02', '2027-01-03', '2027-01-04', '2027-01-05'].map((d) => textOfDay(d).id), ['foco-flow', 'mente-vieses', 'foco-parkinson', 'mente-anti-visao']);
  assert.equal(textOfDay('2027-01-06').id, TEXTOS[0].id);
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
  assert.deepEqual(normalize({}).crescer, { saved: {}, read: {}, days: {} });
  assert.deepEqual(normalizeCrescer('lixo'), { saved: {}, read: {}, days: {} });
  const id = TEXTOS[0].id;
  assert.deepEqual(normalizeCrescer({ saved: { [id]: '2026-12-22', velho: '2026-12-22' }, read: { [id]: 5, [TEXTOS[1].id]: 'ontem' } }), { saved: { [id]: '2026-12-22' }, read: {}, days: {} });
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

test('N20C: ler o texto do dia vale 1 de SAB, uma vez por dia; outro texto não vale', () => {
  const day = '2026-12-22';
  const id = textOfDay(day).id;
  const other = TEXTOS.find((t) => t.id !== id)!.id;
  const sab = (d: ReturnType<typeof emptyData>, from?: string) => attributes(d, '2027-02-01', from).SAB;
  let d = toggleRead(emptyData(), other, day);
  assert.equal(sab(d), 0);
  d = toggleRead(d, id, day);
  assert.equal(sab(d), 1);
  assert.equal(readDays(d.crescer, '2026-12-23', '2027-02-01'), 0);
  assert.equal(sab(toggleRead(d, id, day)), 0, 'desmarcar no mesmo dia desfaz');
  // Desmarcar em outro dia não tira o ponto já ganho.
  assert.equal(sab(toggleRead(d, id, '2026-12-23')), 1);
});

test('N20C: depois de passar por todos, o texto volta e pode ser lido de novo', () => {
  const day = '2026-12-22';
  const back = addDays(day, TEXTOS.length);
  const id = textOfDay(day).id;
  assert.equal(textOfDay(back).id, id);
  let d = toggleRead(emptyData(), id, day);
  assert.equal(readToday(d.crescer, back), false);
  assert.equal(readMarked(d.crescer, id, back), false);
  assert.equal(isRead(d.crescer, id), true);
  d = toggleRead(d, id, back);
  assert.equal(readMarked(d.crescer, id, back), true);
  assert.equal(readDays(d.crescer, day, back), 2);
});

test('N20C: quem leu no dia antes desta versão ganha o ponto; lixo em days sai; aparelhos se somam', () => {
  const day = '2026-12-22';
  const id = textOfDay(day).id;
  const other = TEXTOS.find((t) => t.id !== id)!.id;
  assert.deepEqual(normalizeCrescer({ saved: {}, read: { [id]: day, [other]: day } }).days, { [day]: id });
  assert.deepEqual(normalizeCrescer({ days: { [day]: id, '2026-12-23': '', ontem: id, '2026-12-24': 'nao-existe' } }).days, { [day]: id, '2026-12-23': '' });
  const base = emptyData();
  const one = trackChanges(base, toggleRead(base, id, day), '2026-12-22T10:00:00.000Z');
  const next = addDays(day, 1);
  const two = trackChanges(base, toggleRead(base, textOfDay(next).id, next), '2026-12-23T10:00:00.000Z');
  assert.equal(readDays(mergeData(one, two).crescer, day, next), 2);
});
