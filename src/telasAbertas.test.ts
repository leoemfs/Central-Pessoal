import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrirGuia, fecharGuia, lerGuias, MAX_GUIAS, type Guia } from './telasAbertas.ts';

const abrir = (telas: [string, string][], guias: Guia[] = lerGuias(null)) => telas.reduce((g, [k, r]) => abrirGuia(g, k, r).guias, guias);
const nomes = (g: Guia[]) => g.map((x) => x.key).join(' ');

test('uma guia por módulo, na ordem em que abriram, com a tela onde parou', () => {
  const g = abrir([['financas', 'financas'], ['arquivo', 'arquivo'], ['financas', 'contas']]);
  assert.equal(nomes(g), 'inicio financas arquivo');
  assert.equal(g[1].route, 'contas');
});

test('passou de 8: sai a usada há mais tempo, nunca o Início', () => {
  const cheia = abrir(['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((k) => [k, k]));
  assert.equal(cheia.length, MAX_GUIAS);
  const { guias, saiu } = abrirGuia(abrir([['a', 'a']], cheia), 'h', 'h');
  assert.equal(saiu?.key, 'b');
  assert.equal(nomes(guias), 'inicio a c d e f g h');
});

test('fechar a que está à vista volta para a usada antes; outra não troca de tela', () => {
  const g = abrir([['a', 'a'], ['b', 'b/1'], ['c', 'c'], ['a', 'a/2']]);
  assert.equal(fecharGuia(g, 'a', 'a').ir?.key, 'c');
  assert.equal(fecharGuia(g, 'b', 'a').ir, null);
  assert.equal(nomes(fecharGuia(g, 'b', 'a').guias), 'inicio a c');
  assert.equal(fecharGuia(g, 'inicio', 'inicio').guias, g);
  assert.equal(fecharGuia(abrir([['a', 'a']]), 'a', 'a').ir?.key, 'inicio');
});

test('guardado estragado, repetido ou comprido demais não quebra', () => {
  assert.equal(nomes(lerGuias('x')), 'inicio');
  assert.equal(nomes(lerGuias([null, { key: 'a' }, { key: 'a', route: 'a' }, { key: 'a', route: 'b' }, { key: 'inicio', route: 'inicio' }])), 'inicio a');
  assert.equal(lerGuias(Array.from({ length: 20 }, (_, i) => ({ key: `m${i}`, route: 'x' }))).length, MAX_GUIAS);
});
