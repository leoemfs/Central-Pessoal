import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEFORE_NEWS, LATEST, NOVIDADES, compareVersions, pendingNews } from './novidades.ts';
import { normalize } from './data.ts';

test('compara versões por número, não por texto', () => {
  assert.ok(compareVersions('0.260.0', '0.259.1') > 0);
  assert.ok(compareVersions('0.99.0', '0.100.0') < 0);
  assert.equal(compareVersions('1.2.0', '1.2'), 0);
});

test('mostra só o que é mais novo que a última versão vista', () => {
  assert.equal(pendingNews(LATEST).length, 0);
  const desde = pendingNews('0.265.0').map((n) => n.version);
  assert.deepEqual(desde, NOVIDADES.map((n) => n.version).filter((v) => compareVersions(v, '0.265.0') > 0));
  assert.equal(desde.slice(-3).join(), '0.268.0,0.267.0,0.266.0');
  assert.equal(pendingNews(BEFORE_NEWS).length, NOVIDADES.length);
});

test('a lista fica da mais nova para a mais antiga', () => {
  for (let i = 1; i < NOVIDADES.length; i++) assert.ok(compareVersions(NOVIDADES[i - 1].version, NOVIDADES[i].version) > 0);
});

test('instalação nova não vê novidades; quem já usava vê as de Estudos', () => {
  assert.equal(normalize({}).settings.newsSeen, LATEST);
  assert.equal(normalize({ settings: { theme: 'dark' } }).settings.newsSeen, BEFORE_NEWS);
  assert.equal(normalize({ settings: { newsSeen: '0.265.0' } }).settings.newsSeen, '0.265.0');
});
