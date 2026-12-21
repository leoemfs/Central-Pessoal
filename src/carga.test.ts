import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData } from './types.ts';
import { addPiece, createEvento, setEventoPaused, swapPiece } from './eventos.ts';
import { carga, CARGA_LIMIT, cargaItems, overload, overloadText, pauseCarga } from './carga.ts';
import { currentPause } from './habits.ts';

const T = '2026-12-21';
const DIARIOS = ['Ler 10 páginas', 'Treino 20 min', 'Meditar', 'Sem celular 1h', 'Caminhar', 'Alongar', 'Diário', 'Inglês'];

/** Evento e1 com n peças "todo dia". */
function cheio(n: number): AppData {
  const vazio = emptyData();
  let d = createEvento({ ...vazio, rotinas: { ...vazio.rotinas, week: ['', '', '', '', '', '', ''] } }, 'Modo Caverna', 30, T, 'e1');
  for (const t of DIARIOS.slice(0, n)) d = addPiece(d, 'e1', { text: t, kind: 'diario' }, T);
  return d;
}

test('N21C: a carga soma evento ativo, hábitos e desafios abertos; pausado não conta', () => {
  let d = cheio(2);
  assert.equal(carga(d, T), 3); // evento + 2 hábitos
  d = addPiece(d, 'e1', { text: 'Ligar para um amigo', kind: 'unico' }, T);
  assert.equal(carga(d, T), 4);
  d = { ...d, tasks: d.tasks.map((t) => ({ ...t, done: true })) };
  assert.equal(carga(d, T), 3); // tarefa feita sai
  d = setEventoPaused(d, 'e1', true, T);
  assert.equal(carga(d, T), 0);
});

test('N21C: rotina em uso conta 1; base e a do evento não', () => {
  let d = cheio(1);
  const blk = d.rotinas.models.find((m) => m.evento === 'e1')!.blocks[0];
  d = {
    ...d,
    rotinas: {
      ...d.rotinas,
      models: [...d.rotinas.models, { id: 'm1', name: 'Dia de trabalho', color: '#fff', base: false, blocks: [blk], hideHabits: [], nights: [], nightAt: '21:00' }],
      week: ['', 'm1', 'm1', 'm1', 'm1', 'm1', ''],
    },
  };
  const r = cargaItems(d, T).filter((i) => i.kind === 'rotina');
  assert.equal(r.length, 1);
  assert.equal(r[0].note, 'Rotina · 5 dias na semana');
  assert.equal(carga(d, T), 3);
});

test(`N21C: acima de ${CARGA_LIMIT} trava pôr peça e religar; trocar e pausar não travam`, () => {
  const d = cheio(8); // 9
  const d10 = addPiece(d, 'e1', { text: 'Cozinhar em casa', kind: 'diario' }, T); // 10
  assert.equal(overload(d, d10, T), null);
  const d11 = addPiece(d10, 'e1', { text: 'Arrumar o quarto', kind: 'unico' }, T);
  assert.equal(overload(d10, d11, T), 11);
  assert.equal(overloadText(11), 'A carga ficaria em 11 de 10. Pause algo antes.');
  // trocar não aumenta
  const p = d10.eventos[0].pieces[0];
  assert.equal(overload(d11, swapPiece(d11, 'e1', p.id, { text: 'Correr', kind: 'diario' }, T), T), null);
  // religar acima do limite trava
  const off = setEventoPaused(d11, 'e1', true, T);
  assert.ok(overload(off, setEventoPaused(off, 'e1', false, T), T));
  // novo evento quando já está em 10 trava
  assert.ok(overload(d10, createEvento(d10, 'Outro', 7, T), T));
});

test('N21C: pausar pela lista (evento ou hábito); rotina e tarefa não pausam daqui', () => {
  const d = cheio(2);
  const items = cargaItems(d, T);
  assert.equal(items[0].kind, 'evento');
  const h = items.find((i) => i.kind === 'habito')!;
  const d1 = pauseCarga(d, h, T);
  assert.ok(currentPause(d1.habits.find((x) => x.id === h.id)!, T));
  assert.equal(carga(d1, T), 2);
  assert.equal(carga(pauseCarga(d, items[0], T), T), 0);
  assert.equal(pauseCarga(d, { id: 'x', kind: 'rotina', canPause: false }, T), d);
});
