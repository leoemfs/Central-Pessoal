import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { addRepeat, editRepeat, materializeEvents, needsMore, occurrence, occurrences, oncePerSeries, removeRepeat, repeatText, searchEvents, untilText, type EventFields } from './repete.ts';
import { wantedEvents } from './calendarSync.ts';
import { lerTexto } from './textoLivre.ts';
import { salvarVoz } from './falar.ts';
import { mergeData, trackChanges } from './sync.ts';
import type { AppData } from './types.ts';

const HOJE = '2026-12-23'; // quarta
const F: EventFields = { title: 'Academia', date: '2026-12-28', time: '19:00', location: '', description: '', remind: true, people: [] };
const semana = (until: string | null = null) => addRepeat(normalize({}), F, { freq: 'semana', until }, HOJE, 's1');
const dias = (d: AppData) => d.events.map((e) => e.date).sort();
const em = (d: AppData, day: string) => d.events.find((e) => e.date === day)!;

test('dia 31 cai no último dia do mês curto; 29/02 vira 28/02', () => {
  assert.deepEqual([0, 1, 2].map((k) => occurrence('mes', '2027-01-31', k)), ['2027-01-31', '2027-02-28', '2027-03-31']);
  assert.deepEqual([0, 1, 4].map((k) => occurrence('ano', '2028-02-29', k)), ['2028-02-29', '2029-02-28', '2032-02-29']);
  assert.deepEqual(occurrences({ freq: 'semana', start: '2026-12-28', until: '2027-01-11' }, '2026-01-01', '2030-01-01'), ['2026-12-28', '2027-01-04', '2027-01-11']);
});

test('cria os dias até 12 meses à frente, uma vez só; "todo ano" sempre tem o próximo', () => {
  const d = semana();
  assert.equal(dias(d)[0], '2026-12-28');
  assert.equal(dias(d).at(-1), '2027-12-27');
  assert.equal(materializeEvents(d, HOJE), d);
  assert.ok(needsMore(d, '2028-03', HOJE));
  assert.equal(dias(materializeEvents(d, HOJE, '2028-03')).at(-1), '2028-03-27');
  const ano = addRepeat(normalize({}), { ...F, date: '2026-12-22' }, { freq: 'ano', until: null }, HOJE);
  assert.deepEqual(dias(ano), ['2026-12-22', '2027-12-22']);
});

test('excluir só um dia não volta; excluir os próximos guarda os anteriores', () => {
  const d = semana('2027-01-18');
  const um = removeRepeat(d, em(d, '2027-01-04').id, 'one');
  assert.deepEqual(dias(materializeEvents(um, HOJE)), ['2026-12-28', '2027-01-11', '2027-01-18']);
  const prox = removeRepeat(d, em(d, '2027-01-11').id, 'next');
  assert.deepEqual(dias(materializeEvents(prox, HOJE)), ['2026-12-28', '2027-01-04']);
  const tudo = removeRepeat(d, em(d, '2026-12-28').id, 'next');
  assert.equal(tudo.events.length + tudo.eventSeries.length, 0);
});

test('mudar só um dia não mexe nos outros e sobrevive à mudança dos próximos', () => {
  const d = semana('2027-01-25');
  const um = editRepeat(d, em(d, '2027-01-18').id, { ...F, date: '2027-01-19', time: '08:00' }, { freq: 'semana', until: '2027-01-25' }, 'one', HOJE);
  assert.equal(materializeEvents(um, HOJE), um);
  const prox = editRepeat(um, em(um, '2027-01-11').id, { ...F, date: '2027-01-11', time: '20:00' }, { freq: 'semana', until: '2027-01-25' }, 'next', HOJE);
  assert.deepEqual(prox.events.map((e) => `${e.date} ${e.time}`).sort(), ['2026-12-28 19:00', '2027-01-04 19:00', '2027-01-11 20:00', '2027-01-19 08:00', '2027-01-25 20:00']);
});

test('mudar o dia da semana, o fim ou parar de repetir', () => {
  const d = semana('2027-01-18');
  const r = { freq: 'semana' as const, until: '2027-01-18' };
  const terca = editRepeat(d, em(d, '2027-01-11').id, { ...F, date: '2027-01-12' }, r, 'next', HOJE);
  assert.deepEqual(dias(terca), ['2026-12-28', '2027-01-04', '2027-01-12']);
  const fim = editRepeat(d, em(d, '2027-01-04').id, { ...F, date: '2027-01-04' }, { ...r, until: '2027-01-11' }, 'next', HOJE);
  assert.deepEqual(dias(fim), ['2026-12-28', '2027-01-04', '2027-01-11']);
  const para = editRepeat(d, em(d, '2027-01-04').id, { ...F, date: '2027-01-04' }, null, 'next', HOJE);
  assert.deepEqual(dias(materializeEvents(para, HOJE)), ['2026-12-28', '2027-01-04']);
  assert.equal(em(para, '2027-01-04').serie, undefined);
});

test('backup guarda a série; dados antigos ganham lista vazia', () => {
  assert.deepEqual(normalize({}).eventSeries, []);
  const d = semana();
  const volta = normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(volta.eventSeries, d.eventSeries);
  assert.equal(materializeEvents(volta, HOJE), volta);
});

test('dois aparelhos: o que foi excluído num não volta pelo outro', () => {
  const base = trackChanges(normalize({}), semana(), '2026-12-23T10:00:00.000Z');
  const a = trackChanges(base, removeRepeat(base, em(base, '2027-01-11').id, 'next'), '2026-12-23T11:00:00.000Z');
  const b = trackChanges(base, materializeEvents(base, HOJE, '2028-03'), '2026-12-23T12:00:00.000Z');
  for (const m of [mergeData(a, b), mergeData(b, a)]) assert.deepEqual(dias(materializeEvents(m, HOJE)), ['2026-12-28', '2027-01-04']);
});

test('Google Agenda: um evento por dia, nos próximos 60 dias, com a véspera', () => {
  const d = semana();
  d.settings.googleCalendar.on = true;
  const w = wantedEvents(d, HOJE);
  assert.equal(w.length, 8);
  assert.equal(new Set(w.map((x) => x.id)).size, 8);
  assert.ok(w.every((x) => x.eve && x.reminder === 30 && /^[a-v0-9]+$/.test(x.id)));
});

test('listas curtas e busca mostram cada repetição uma vez', () => {
  const d = semana();
  assert.deepEqual(oncePerSeries(d.events).map((e) => e.date), ['2026-12-28']);
  assert.deepEqual(searchEvents(d.events, '2027-01-05').map((e) => e.date), ['2027-01-11']);
  assert.deepEqual(searchEvents(d.events, '2029-01-05').map((e) => e.date), ['2027-12-27']);
});

test('textos', () => {
  assert.equal(repeatText('semana', '2026-12-28'), 'Toda segunda');
  assert.equal(repeatText('mes', '2027-01-05'), 'Todo dia 5');
  assert.equal(repeatText('ano', '2026-11-20'), 'Todo ano, em 20 de novembro');
  assert.equal(untilText({ freq: 'mes', until: '2027-06-05' }, '2027-01-05'), '6 vezes, até 5 de junho de 2027');
});

test('escreva do seu jeito: repetição', () => {
  const casos: [string, string, string | null, string, string | undefined][] = [
    ['academia toda segunda 19h', 'Academia', '2026-12-28', '19:00', 'semana'],
    ['academia às 7 toda segunda-feira', 'Academia', '2026-12-28', '07:00', 'semana'],
    ['futebol todos os sábados às 10h', 'Futebol', '2026-12-26', '10:00', 'semana'],
    ['terapia toda quarta 15h', 'Terapia', '2026-12-23', '15:00', 'semana'],
    ['reunião todo dia 5 18h30', 'Reunião', '2027-01-05', '18:30', 'mes'],
    ['reunião todo dia 5 do mês', 'Reunião', '2027-01-05', '', 'mes'],
    ['revisão do carro todo ano 20/11', 'Revisão do carro', '2027-11-20', '', 'ano'],
    ['festa todo dia 20 de novembro', 'Festa', '2027-11-20', '', 'ano'],
    ['faxina toda semana', 'Faxina', null, '', 'semana'],
    ['remédio todo dia 10h', 'Remédio todo dia', null, '10:00', undefined],
    ['dentista sexta 15h', 'Dentista', '2026-12-25', '15:00', undefined],
  ];
  for (const [frase, title, date, time, repeat] of casos) {
    const r = lerTexto(frase, HOJE, { local: true, repete: true });
    assert.deepEqual([r.title, r.date, r.time, r.repeat], [title, date, time, repeat], frase);
  }
});

test('voz no +: cria a repetição e desfaz inteira', () => {
  const { data, undo } = salvarVoz(normalize({}), { tipo: 'compromisso', title: 'Academia', date: '2026-12-28', time: '19:00', location: '', repeat: 'semana' }, HOJE, `${HOJE}T10:00:00.000Z`, () => 'v1');
  assert.equal(data.eventSeries.length, 1);
  assert.ok(data.events.length > 50);
  const x = undo(data);
  assert.equal(x.events.length + x.eventSeries.length, 0);
});
