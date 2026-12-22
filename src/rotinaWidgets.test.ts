import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { routineView, type RoutineDayView } from './rotinaWidgets.ts';
import { adjustBlock, chooseNight, FREE_ID, markBlock, setToday, toMin } from './rotinas.ts';
import { homeGrid, rotinaIntoGrid } from './homeCards.ts';
import { slot } from './widgetGrid.ts';

const MON = '2026-12-07';
const base = normalize({}); // segunda = Dia de estudos
const at = (d: typeof base, t: string) => routineView(d, MON, toMin(t));
const blocks = base.rotinas.models.find((m) => m.id === 'rot-estudos')!.blocks;

test('2D rotina: bloco de agora, marcar feito e os próximos', () => {
  const b = blocks[0];
  const v = at(base, b.start) as RoutineDayView;
  assert.equal(v.kind, 'agora');
  assert.equal(v.cur?.id, b.id);
  assert.equal(v.later[0].id, blocks[1].id);
  assert.equal((at(markBlock(MON, b, 'feito')(base), b.start) as RoutineDayView).mark, 'feito');
});

test('2D rotina: dia livre some; antes do primeiro bloco mostra o próximo', () => {
  assert.equal(at(setToday(MON, FREE_ID)(base), '10:00'), null);
  const v = at(base, '00:30') as RoutineDayView;
  assert.equal(v.kind, 'proximo');
  assert.equal(v.wait, toMin(blocks[0].start) - 30);
});

test('2D rotina: à noite pergunta a noite; escolhida, volta aos blocos', () => {
  const v = at(base, '22:10')!;
  assert.equal(v.kind, 'noite');
  assert.equal(at(chooseNight(MON, 'rot-noite-longa')(base), '22:10')!.kind, 'agora');
});

test('2D rotina: compromisso em cima do bloco pede Ajustar; ajustado, não pede mais', () => {
  const b = blocks.find((x) => x.link && toMin(x.end) - toMin(x.start) >= 60)!;
  const d = normalize({ ...base, events: [{ id: 'e1', title: 'Dentista', date: MON, time: b.start, location: '', description: '' }] });
  const v = at(d, b.start) as RoutineDayView;
  assert.equal(v.clash?.outside.name, 'Dentista');
  assert.equal(v.soon?.name, 'Dentista');
  const after = at(adjustBlock(MON, v.clash!.block, v.clash!.outside)(d), b.start) as RoutineDayView;
  assert.equal(after.clash, undefined);
});

test('2D rotina: entra no topo uma vez; tirada, não volta', () => {
  const g = [slot('mes')];
  assert.deepEqual(rotinaIntoGrid(g, false)!.map((s) => s.widgets[0]), ['rotina', 'mes']);
  assert.equal(rotinaIntoGrid(null, false), null);
  const d = normalize({ version: 2, settings: { homeGrid: g, weather: { mode: null, city: null }, sonoWidget: true } });
  assert.equal(d.settings.homeGrid![0].widgets[0], 'rotina');
  assert.deepEqual(normalize({ ...d, settings: { ...d.settings, homeGrid: g } }).settings.homeGrid, g);
  // Sem grade salva: a ordem antiga ganha a Rotina em primeiro; instalação nova também.
  const old = normalize({ version: 2, settings: { cards: { inicio: { order: ['mes', 'humor'], hidden: [] } }, weather: { mode: null, city: null } } });
  assert.equal(homeGrid(old.settings.homeGrid, old.settings.cards.inicio)[0].widgets[0], 'rotina');
  assert.equal(homeGrid(null, undefined)[0].widgets[0], 'rotina');
});
