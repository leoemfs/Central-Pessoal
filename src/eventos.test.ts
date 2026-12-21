import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import type { AppData, Metamorfose } from './types.ts';
import { addPiece, createEvento, eventCounts, eventoDay, eventoModelId, normalizeEventos, removeEvento, removePiece, renameEvento, setEventoPaused, setMetaPaused, swapPiece } from './eventos.ts';
import { acceptMonthly, metaModelId } from './metaDesafios.ts';
import { blocksFor, dayModels } from './rotinas.ts';
import { syncRoutineAgenda } from './rotinaAgenda.ts';
import { currentPause, isScheduled } from './habits.ts';

const T = '2026-12-21';
const comEvento = (): AppData => createEvento(emptyData(), 'Modo Caverna', 30, T, 'e1');
const ev = (d: AppData) => d.eventos.find((e) => e.id === 'e1')!;

test('N21A: dados antigos ganham a lista vazia; itens estranhos saem', () => {
  assert.deepEqual(normalize({}).eventos, []);
  assert.deepEqual(emptyData().eventos, []);
  const [e] = normalizeEventos([{ id: 'a', name: ' X ', days: 0, pieces: [{ id: 'p', text: 'Ler', kind: 'zzz', createdId: 'h' }] }, { name: 'sem id' }]);
  assert.equal(e.name, 'X');
  assert.equal(e.days, null);
  assert.equal(e.pause, null);
  assert.deepEqual(e.pieces, []);
  assert.equal(normalize({ metamorfoses: [{ id: 'm', year: 2027 }] }).metamorfoses[0].pause, null);
});

test('N21A: criar evento e contar os dias', () => {
  const d = comEvento();
  assert.equal(ev(d).name, 'Modo Caverna');
  assert.equal(createEvento(d, '  ', null, T), d);
  assert.deepEqual(eventoDay(ev(d), '2026-12-28'), { day: 8, of: 30, over: false });
  assert.deepEqual(eventoDay(ev(d), '2027-02-01'), { day: 30, of: 30, over: true });
  assert.deepEqual(eventoDay({ startedAt: T, days: null }, T), { day: 1, of: null, over: false });
});

test('N21A: pôr peças vira hábito ou tarefa; repetida não entra', () => {
  let d = comEvento();
  d = addPiece(d, 'e1', { text: 'Acordar às 6h', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'Ligar para um amigo', kind: 'unico' }, T);
  d = addPiece(d, 'e1', { text: 'acordar às 6h', kind: 'diario' }, T);
  assert.equal(ev(d).pieces.length, 2);
  assert.equal(d.habits.length, 1);
  assert.equal(d.tasks.length, 1);
  assert.equal(d.tasks[0].tag, 'Modo Caverna');
});

test('N21A: pausar pausa os hábitos junto; religar volta só os que o evento pausou; nada se perde', () => {
  let d = comEvento();
  d = addPiece(d, 'e1', { text: 'Ler 10 páginas', kind: 'diario' }, '2026-12-01');
  d = addPiece(d, 'e1', { text: 'Treino 20 min', kind: 'diario' }, '2026-12-01');
  const [h1, h2] = d.habits.map((h) => h.id);
  d = { ...d, habits: d.habits.map((h) => (h.id === h2 ? { ...h, pauses: [{ from: '2026-12-10', to: null }] } : h)) }; // já estava pausado pela pessoa
  d = setEventoPaused(d, 'e1', true, T);
  assert.deepEqual(ev(d).pause, { at: T, habits: [h1] });
  assert.ok(!isScheduled(d.habits[0], T));
  assert.equal(ev(d).pieces.length, 2);
  // peça nova num evento pausado já nasce pausada
  d = addPiece(d, 'e1', { text: 'Sem celular 1h', kind: 'diario' }, T);
  assert.ok(currentPause(d.habits[2], T));
  d = setEventoPaused(d, 'e1', false, '2026-12-25');
  assert.equal(ev(d).pause, null);
  assert.ok(isScheduled(d.habits[0], '2026-12-25'));
  assert.ok(currentPause(d.habits[1], '2026-12-25'), 'a pausa da própria pessoa continua');
  assert.ok(isScheduled(d.habits[2], '2026-12-25'));
  assert.deepEqual(eventCounts(d.eventos), { ativos: 1, pausados: 0 });
});

test('N21A: tirar e trocar peças sem refazer o evento', () => {
  let d = comEvento();
  d = addPiece(d, 'e1', { text: 'A', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'B', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'C', kind: 'unico' }, T);
  const [pa, , pc] = ev(d).pieces;
  d = swapPiece(d, 'e1', pa.id, { text: 'Z', kind: 'diario' }, T);
  assert.deepEqual(ev(d).pieces.map((p) => p.text), ['Z', 'B', 'C']);
  assert.equal(d.habits.find((h) => h.name === 'A')!.archivedAt, T, 'o hábito antigo é arquivado, com o histórico');
  d = removePiece(d, 'e1', pc.id, T);
  assert.equal(d.tasks.length, 0);
  assert.deepEqual(ev(d).pieces.map((p) => p.text), ['Z', 'B']);
});

test('N21A: excluir o evento pausado devolve os hábitos', () => {
  let d = addPiece(comEvento(), 'e1', { text: 'A', kind: 'diario' }, '2026-12-01');
  d = setEventoPaused(d, 'e1', true, T);
  d = removeEvento(d, 'e1', '2026-12-25');
  assert.equal(d.eventos.length, 0);
  assert.ok(isScheduled(d.habits[0], '2026-12-25'));
});

test('N21A: Metamorfose também pausa e religa com os hábitos dela', () => {
  const base = emptyData();
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status: 'ativa', createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: { newHabits: [], choices: {}, quits: [], once: [], goals: [], created: [], acceptedAt: '2026-12-10' },
    commitment: { text: 'x', name: 'Leo', signedAt: '2026-12-15', past: [] }, bossFights: [], closing: null, monthly: [], updatedAt: '',
  } as unknown as Metamorfose;
  let d: AppData = { ...base, metamorfoses: [ed] };
  d = acceptMonthly(d, 'm1', { text: 'Ler 10 páginas', kind: 'diario' }, '2027-01-05');
  d = setMetaPaused(d, 'm1', true, '2027-01-10');
  assert.ok(currentPause(d.habits[0], '2027-01-10'));
  assert.deepEqual(eventCounts([], d.metamorfoses[0]), { ativos: 0, pausados: 1 });
  d = setMetaPaused(d, 'm1', false, '2027-01-12');
  assert.equal(d.metamorfoses[0].pause, null);
  assert.ok(isScheduled(d.habits[0], '2027-01-12'));
});

// ---------- N21B.2: o evento gera a rotina ----------

const modelo = (d: AppData) => d.rotinas.models.find((m) => m.id === eventoModelId('e1'));

test('N21B.2: peça "todo dia" vira bloco no modelo do evento; "uma vez" e "parar de" não', () => {
  let d = comEvento();
  assert.equal(modelo(d), undefined);
  d = addPiece(d, 'e1', { text: 'Acordar às 6h', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'Ligar para um amigo', kind: 'unico' }, T);
  d = addPiece(d, 'e1', { text: 'Parar de fumar', kind: 'parar' }, T);
  const m = modelo(d)!;
  assert.equal(m.name, 'Modo Caverna');
  assert.equal(m.evento, 'e1');
  assert.equal(m.blocks.length, 1);
  assert.equal(m.blocks[0].link, `habito:${d.habits[0].id}`);
  assert.equal(m.blocks[0].flex, 'quando');
  // Entra em todo dia (como o "Todos os dias"), sem ocupar o lugar do modelo do dia.
  assert.ok(blocksFor(d.rotinas, T).some((b) => b.from === m.id));
  assert.equal(dayModels(d.rotinas).some((x) => x.id === m.id), false);
  // Renomear o evento renomeia o modelo.
  d = renameEvento(d, 'e1', 'Caverna', 30);
  assert.equal(modelo(d)!.name, 'Caverna');
});

test('N21B.2: tirar e trocar peças atualiza o modelo; o que você mudou no bloco fica', () => {
  let d = comEvento();
  d = addPiece(d, 'e1', { text: 'Ler', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'Correr', kind: 'diario' }, T);
  const m = modelo(d)!;
  const ler = m.blocks[0];
  d = { ...d, rotinas: { ...d.rotinas, models: d.rotinas.models.map((x) => (x.id === m.id ? { ...x, blocks: x.blocks.map((b) => (b.id === ler.id ? { ...b, gen: 'tarefa' as const } : b)) } : x)) } };
  const correr = ev(d).pieces[1];
  d = swapPiece(d, 'e1', correr.id, { text: 'Meditar', kind: 'diario' }, T);
  assert.deepEqual(modelo(d)!.blocks.map((b) => b.name), ['Ler', 'Meditar']);
  assert.equal(modelo(d)!.blocks[0].gen, 'tarefa');
  for (const p of ev(d).pieces) d = removePiece(d, 'e1', p.id, T);
  assert.equal(modelo(d), undefined);
});

test('N21B.2: evento pausado tira as tarefas abertas da rotina dele; as feitas ficam; religar devolve', () => {
  let d = comEvento();
  d = addPiece(d, 'e1', { text: 'Ler', kind: 'diario' }, T);
  d = addPiece(d, 'e1', { text: 'Arrumar', kind: 'diario' }, T);
  const mid = eventoModelId('e1');
  d = { ...d, rotinas: { ...d.rotinas, models: d.rotinas.models.map((x) => (x.id === mid ? { ...x, blocks: x.blocks.map((b) => ({ ...b, gen: 'tarefa' as const })) } : x)) } };
  d = syncRoutineAgenda(d, T);
  const mine = () => d.tasks.filter((t) => t.origin?.startsWith(`rotinas/${T}/${mid}-`));
  assert.equal(mine().length, 2);
  d = { ...d, tasks: d.tasks.map((t) => (t.title === 'Ler' ? { ...t, done: true } : t)) };
  d = syncRoutineAgenda(setEventoPaused(d, 'e1', true, T), T);
  assert.equal(modelo(d)!.off, true);
  assert.deepEqual(mine().map((t) => t.title), ['Ler']);
  assert.equal(blocksFor(d.rotinas, T).some((b) => b.from === mid), false);
  d = syncRoutineAgenda(setEventoPaused(d, 'e1', false, T), T);
  assert.equal(modelo(d)!.off, undefined);
  assert.deepEqual(mine().map((t) => t.title).sort(), ['Arrumar', 'Ler']);
  // Peça posta com o evento pausado: o modelo continua desligado.
  d = addPiece(setEventoPaused(d, 'e1', true, T), 'e1', { text: 'Correr', kind: 'diario' }, T);
  assert.equal(modelo(d)!.off, true);
});

test('N21B.2: excluir o evento tira o modelo; dados antigos ganham o modelo', () => {
  let d = addPiece(comEvento(), 'e1', { text: 'Ler', kind: 'diario' }, T);
  const sem = { ...d, rotinas: { ...d.rotinas, models: d.rotinas.models.filter((m) => !m.evento) } };
  assert.ok(normalize(JSON.parse(JSON.stringify(sem))).rotinas.models.some((m) => m.evento === 'e1'));
  d = removeEvento(d, 'e1', T);
  assert.equal(d.rotinas.models.some((m) => m.evento), false);
});

test('N21B.2: Metamorfose: desafio do mês entra no Dia da Metamorfose; pausar desliga o modelo', () => {
  const base = emptyData();
  const ed = { id: 'm1', year: 2027, status: 'ativa', monthly: [], pause: null } as unknown as Metamorfose;
  const mid = metaModelId(2027);
  const model = { id: mid, name: 'Dia da Metamorfose', color: '#a78bfa', base: false, blocks: [], hideHabits: [], nights: [], nightAt: '21:30' };
  let d: AppData = { ...base, metamorfoses: [ed], rotinas: { ...base.rotinas, models: [model], week: Array(7).fill(mid) } };
  d = acceptMonthly(d, 'm1', { text: 'Ler 10 páginas', kind: 'diario' }, '2027-01-05');
  const m = () => d.rotinas.models.find((x) => x.id === mid)!;
  assert.equal(m().blocks.length, 1);
  assert.equal(m().blocks[0].link, `habito:${d.habits[0].id}`);
  d = setMetaPaused(d, 'm1', true, '2027-01-05');
  assert.equal(m().off, true);
  assert.deepEqual(blocksFor(d.rotinas, '2027-01-05'), []);
  d = setMetaPaused(d, 'm1', false, '2027-01-06');
  assert.equal(m().off, undefined);
});
