import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOME_WIDGETS, homeGrid, homeToggles, setHomeCard } from './homeCards.ts';
import { normalize } from './data.ts';

test('lista só cartões sem trava e de módulos à vista', () => {
  const t = homeToggles(null, undefined, ['jornada']);
  const ids = t.map((c) => c.id);
  assert.ok(ids.includes('rotina') && !ids.includes('backup'));
  assert.ok(!ids.includes('jornada'));
  assert.ok(ids.includes('mes') && ids.includes('humor') && t.every((c) => c.on === !['saldos', 'sequencia', 'confirmar', 'remedios', 'anotar', 'crescer', 'agora', 'vagas'].includes(c.id)));
  // E81: Saldos (novo) começa fora da grade; entra pelo "+ Adicionar widget".
  assert.equal(t.find((c) => c.id === 'saldos')?.on, false);
});

test('E81: o Atalhos dos módulos saiu', () => {
  assert.ok(!HOME_WIDGETS.some((w) => w.id === 'atalhos'));
  assert.ok(!homeGrid(null, { order: ['atalhos', 'mes'], hidden: [] }).some((s) => s.widgets.includes('atalhos')));
});

test('E81: desligar tira o widget da grade; ligar põe de volta no fim', () => {
  const off = setHomeCard(null, undefined, 'objetivos', false);
  assert.equal(homeToggles(off.grid, off.layout, []).find((c) => c.id === 'objetivos')?.on, false);
  const on = setHomeCard(off.grid, off.layout, 'objetivos', true);
  assert.deepEqual(on.grid.at(-1)?.widgets, ['objetivos']);
});

test('E81: convite liga e desliga pelo layout antigo, e a grade já fica gravada', () => {
  const off = setHomeCard(null, { order: ['mes', 'humor'], hidden: [] }, 'perfil', false);
  assert.ok(off.layout.hidden.includes('perfil'));
  assert.deepEqual(off.grid.slice(0, 2).map((s) => s.widgets[0]), ['mes', 'humor']);
  assert.equal(homeToggles(off.grid, off.layout, []).find((c) => c.id === 'perfil')?.on, false);
});

test('E81: dados antigos ficam sem grade salva (sai do layout); backup com grade volta igual', () => {
  assert.equal(normalize({ version: 2, settings: {} }).settings.homeGrid, null);
  const g = [{ tamanho: 'P', semCor: true, widgets: ['mes'], girar: false }];
  // N16: backup de antes do Tempo ganha o widget Tempo no topo; backup com o ajuste do Tempo volta igual.
  assert.deepEqual(normalize({ version: 2, settings: { homeGrid: g, rotinaWidget: true } }).settings.homeGrid, [{ tamanho: 'M', semCor: false, widgets: ['tempo'], girar: false }, ...g]);
  assert.deepEqual(normalize({ version: 2, settings: { homeGrid: g, weather: { mode: null, city: null }, rotinaWidget: true } }).settings.homeGrid, g);
});

test('Dia livre tem chave própria: fora da lista de widgets de Configurações', () => {
  assert.equal(homeToggles(null, undefined, []).some((c) => c.id === 'livre'), false);
});
