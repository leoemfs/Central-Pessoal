import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceSummary, searchSettings, SETTING_ITEMS, SETTINGS_GROUPS, SETTINGS_PAGES, settingKey, settingsPage } from './settingsPages.ts';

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
  assert.equal(settingsPage('inicio/ritmo')?.label, 'Início');
});

test('E58: busca sem acento e por palavra parecida', () => {
  assert.deepEqual(searchSettings('cor').map((i) => i.key).slice(0, 2), ['destaque', 'cores']);
  assert.ok(searchSettings('modulo').some((i) => i.key === 'vista'));
  assert.ok(searchSettings('esconder modulo').every((i) => i.key === 'vista'));
  assert.ok(searchSettings('BACKUP').some((i) => i.key === 'backup'));
  assert.deepEqual(searchSettings('balde').map((i) => i.key), ['livre']);
  assert.deepEqual(searchSettings('   '), []);
  assert.deepEqual(searchSettings('xyzw'), []);
});

test('E60: sem atalhos; a busca ainda acha pelos nomes curtos de antes', () => {
  assert.ok(searchSettings('sincronizar').some((i) => i.key === 'conta'));
  assert.ok(searchSettings('nomes').some((i) => i.key === 'nomes'));
  assert.ok(searchSettings('rolagem').some((i) => i.key === 'rolagem'));
  assert.ok(searchSettings('apagar tudo').some((i) => i.key === 'apagar'));
  assert.ok(SETTING_ITEMS.every((i) => !('short' in i)));
  // Toda chave aponta para uma página que existe, sem repetir na mesma página.
  const seen = new Set<string>();
  for (const i of SETTING_ITEMS) {
    assert.ok(SETTINGS_PAGES.some((p) => p.id === i.page), i.key);
    assert.ok(!seen.has(`${i.page}/${i.key}`), i.key);
    seen.add(`${i.page}/${i.key}`);
  }
});
