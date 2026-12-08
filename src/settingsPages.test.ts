import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceSummary, searchSettings, SETTING_ITEMS, SETTINGS_GROUPS, SETTINGS_PAGES, settingKey, settingsPage, shortcutsFor } from './settingsPages.ts';

test('endereço abre a página do tema', () => {
  assert.equal(settingsPage('aparencia')?.label, 'Aparência');
  assert.equal(settingsPage('backup/algo')?.id, 'backup');
});

test('endereço vazio ou desconhecido mostra a lista', () => {
  assert.equal(settingsPage(''), null);
  assert.equal(settingsPage('xyz'), null);
});

test('cada tema aparece em um lugar só', () => {
  const inGroups = SETTINGS_GROUPS.flatMap((g) => g.pages);
  assert.equal(new Set(inGroups).size, inGroups.length);
  // A conta fica no topo, fora dos grupos; todas as outras estão em algum grupo.
  for (const p of SETTINGS_PAGES) assert.equal(inGroups.includes(p.id), p.id !== 'conta', p.id);
});

test('resumo da aparência', () => {
  assert.equal(appearanceSummary('dark', null), 'Escuro · cor padrão');
  assert.equal(appearanceSummary('system', 'Roxo'), 'Automático · Roxo');
});

test('E58: endereço com o ajuste', () => {
  assert.equal(settingKey('aparencia/destaque'), 'destaque');
  assert.equal(settingKey('aparencia'), null);
  assert.equal(settingsPage('modulos/ritmo')?.label, 'Ajustes dos módulos');
});

test('E58: busca sem acento e por palavra parecida', () => {
  assert.deepEqual(searchSettings('cor').map((i) => i.key).slice(0, 2), ['destaque', 'cores']);
  assert.ok(searchSettings('modulo').some((i) => i.key === 'vista'));
  assert.ok(searchSettings('esconder modulo').every((i) => i.key === 'vista'));
  assert.ok(searchSettings('BACKUP').some((i) => i.key === 'backup'));
  assert.deepEqual(searchSettings('   '), []);
  assert.deepEqual(searchSettings('xyzw'), []);
});

test('E58: atalhos de cada tema', () => {
  assert.deepEqual(shortcutsFor('aparencia').map((i) => i.short), ['Tema', 'Cor de destaque', 'Ícones', 'Vidro fosco']);
  // "Módulos à vista" mora nos Ajustes dos módulos, mas o atalho fica embaixo do Início e módulos.
  assert.ok(shortcutsFor('inicio').some((i) => i.key === 'vista'));
  assert.ok(!shortcutsFor('modulos').some((i) => i.key === 'vista'));
  // Toda chave aponta para uma página que existe, sem repetir na mesma página.
  const seen = new Set<string>();
  for (const i of SETTING_ITEMS) {
    assert.ok(SETTINGS_PAGES.some((p) => p.id === i.page), i.key);
    assert.ok(!seen.has(`${i.page}/${i.key}`), i.key);
    seen.add(`${i.page}/${i.key}`);
  }
});
