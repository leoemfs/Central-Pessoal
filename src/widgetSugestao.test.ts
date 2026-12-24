import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize, normalizeHabit } from './data.ts';
import { homeCardOn } from './widgets.ts';
import { homeGrid } from './homeCards.ts';
import { slot } from './widgetGrid.ts';
import { acceptHint, skipHints, undoHint, widgetHints } from './widgetSugestao.ts';
import type { AppData, Habit, Medicine } from './types.ts';

const TODAY = '2026-12-24';
const habit = (p: Partial<Habit>): Habit => normalizeHabit({ id: 'ler', name: 'Ler', kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-12-01T12:00:00', auto: [], ...p });
const med = (end: string | null = null) => ({ id: 'm', name: 'Vitamina D', times: ['08:00'], days: [0, 1, 2, 3, 4, 5, 6], start: '2026-12-01', end }) as Medicine;
const make = (habits: Habit[], meds: Medicine[], settings: Partial<AppData['settings']> = {}): AppData => {
  const d = emptyData();
  return { ...d, habits, health: { ...d.health, meds }, settings: { ...d.settings, ...settings } };
};
const ids = (d: AppData) => homeGrid(d.settings.homeGrid, d.settings.cards.inicio).map((s) => s.widgets[0]);

test('sugere só o que a pessoa usa', () => {
  assert.deepEqual(widgetHints(make([], []), TODAY), []);
  assert.deepEqual(widgetHints(make([habit({ checks: ['2026-12-18'] })], []), TODAY), ['nucleo']);
  assert.deepEqual(widgetHints(make([], [med()]), TODAY), ['remedios']);
  assert.deepEqual(widgetHints(make([habit({ checks: [TODAY] })], [med()]), TODAY), ['nucleo', 'remedios']);
  // Ritual no automático não pede toque: não conta.
  assert.deepEqual(widgetHints(make([habit({ checks: [TODAY], auto: [{ from: '2026-12-01', to: null }] })], []), TODAY), []);
  // Parado há mais de 7 dias, só hábito a abandonar, arquivado ou tratamento terminado: não usa.
  assert.deepEqual(widgetHints(make([habit({ checks: ['2026-12-17'] })], [med('2026-12-23')]), TODAY), []);
  assert.deepEqual(widgetHints(make([habit({ kind: 'abandonar', checks: [TODAY] }), habit({ id: 'b', checks: [TODAY], archivedAt: '2026-12-20' })], []), TODAY), []);
});

test('não sugere o que já está à vista nem o que a pessoa desligou', () => {
  const h = [habit({ checks: [TODAY] })];
  const base = emptyData().settings;
  for (const m of ['widget', 'ambos', 'off'] as const) assert.deepEqual(widgetHints(make(h, [], { notices: { ...base.notices, modes: { habitos: m } } }), TODAY), []);
  assert.deepEqual(widgetHints(make([], [med()], { homeGrid: [slot('remedios')] }), TODAY), []);
  assert.deepEqual(widgetHints(make([], [med()], { sideCards: ['remedios'] }), TODAY), []);
});

test('Pôr no Início: entra perto da Água e do Sono, e os hábitos seguem no sino', () => {
  const d = make([habit({ checks: [TODAY] })], [med()], { homeGrid: ['tempo', 'saude', 'sono', 'mes', 'nucleo'].map((x) => slot(x)) });
  const a = acceptHint(d, 'nucleo');
  assert.deepEqual(ids(a), ['tempo', 'saude', 'sono', 'nucleo', 'mes']);
  assert.equal(a.settings.notices.modes.habitos, 'ambos');
  assert.ok(homeCardOn(a.settings.notices.modes, 'nucleo'));
  assert.deepEqual(widgetHints(a, TODAY), ['remedios']);
  const b = acceptHint(a, 'remedios');
  assert.deepEqual(ids(b), ['tempo', 'saude', 'sono', 'remedios', 'nucleo', 'mes']);
  assert.deepEqual(widgetHints(b, TODAY), []);
  // Desfazer volta ao que era antes daquele toque.
  assert.deepEqual(undoHint(b, a.settings).settings, a.settings);
  assert.deepEqual(undoHint(a, d.settings).settings, d.settings);
});

test('grade nunca mexida e widget dentro de uma pilha', () => {
  const a = acceptHint(make([], [med()]), 'remedios');
  assert.equal(ids(a)[ids(a).indexOf('sono') + 1], 'remedios');
  const pile = [{ ...slot('mes'), widgets: ['mes', 'nucleo'] }, slot('sono')];
  assert.deepEqual(acceptHint(make([habit({ checks: [TODAY] })], [], { homeGrid: pile }), 'nucleo').settings.homeGrid, pile);
});

test('Agora não: não volta, nem depois de tirar o widget; o outro ainda pode ser sugerido', () => {
  const d = skipHints(make([habit({ checks: [TODAY] })], []), ['nucleo']);
  assert.deepEqual(widgetHints(d, TODAY), []);
  assert.deepEqual(widgetHints({ ...d, health: { ...d.health, meds: [med()] } }, TODAY), ['remedios']);
  assert.deepEqual(normalize({ version: 2, settings: { widgetHints: ['nucleo', 'x', 1] } }).settings.widgetHints, ['nucleo']);
  assert.deepEqual(normalize({ version: 2, settings: {} }).settings.widgetHints, []);
});
