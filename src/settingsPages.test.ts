import { test } from 'node:test';
import assert from 'node:assert/strict';
import { appearanceSummary, MODULE_SETTINGS, moduleBlock, moduleSettingsLabel, moduleSettingsPath, searchSettings, shownSettings, type SettingsModule, SETTING_ITEMS, SETTINGS_GROUPS, SETTINGS_PAGES, settingKey, settingsHere, settingsPage } from './settingsPages.ts';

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
  assert.equal(searchSettings('esconder modulo')[0].key, 'vista');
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

test('E98 parte 4: os ajustes que só existiam nas telas entram na busca', () => {
  const keys = (q: string) => searchSettings(q).map((i) => i.key);
  assert.deepEqual(keys('pomodoro'), ['pomodoro']);
  assert.ok(keys('esconder peso').includes('medidas'));
  assert.deepEqual(keys('gps'), ['gps', 'caminho']);
  assert.ok(keys('aquecimento').includes('aquecer'));
  // O nome do módulo acha os ajustes dele, sem misturar com "cor".
  assert.deepEqual(keys('corpo'), ['som', 'medidas', 'gps', 'caminho', 'aquecer']);
  assert.ok(!keys('cor').includes('medidas'));
});

test('E98 parte 4: "Ajustes de X" leva ao bloco do módulo, e todo bloco tem ajuste', () => {
  assert.equal(moduleSettingsLabel('nucleo'), 'Ajustes de Corpo e mente');
  assert.equal(moduleSettingsLabel('jornada'), 'Ajustes da Jornada');
  for (const m of Object.keys(MODULE_SETTINGS) as SettingsModule[]) {
    const sub = moduleSettingsPath(m).replace(/^ajustes\//, '');
    assert.equal(settingsPage(sub)?.id, 'modulos');
    assert.equal(settingKey(sub), moduleBlock(m));
    assert.ok(SETTING_ITEMS.some((i) => i.module === m && i.page === 'modulos'), m);
    assert.ok(!SETTING_ITEMS.some((i) => i.key === moduleBlock(m)), m);
  }
});

test('E98 parte 4: módulo guardado some da busca, e a Jornada só aparece desbloqueada', () => {
  const keys = (hidden: string[], unlocked: boolean) => shownSettings(hidden, unlocked).map((i) => i.key);
  assert.equal(keys([], true).length, SETTING_ITEMS.length);
  assert.ok(!keys(['estudos'], true).includes('pomodoro'));
  assert.ok(keys(['estudos'], true).includes('gps'));
  assert.ok(!keys([], false).includes('jornada'));
  assert.ok(keys(['nucleo', 'estudos', 'jornada'], false).includes('tema'));
});

test('E111: cada aparelho só acha os ajustes que valem nele', () => {
  const keys = (desk: boolean, pc: boolean) => settingsHere(desk, pc).map((i) => i.key);
  const pc = keys(true, true);
  assert.deepEqual(settingsHere(true, true).filter((i) => i.page === 'barras').map((i) => i.key), ['montar', 'guias']);
  assert.ok(!keys(false, false).includes('guias') && keys(true, false).includes('guias'));
  for (const k of ['gps', 'caminho', 'aquecer', 'multijanelas', 'forma']) {
    assert.ok(!pc.includes(k), k);
    assert.ok(keys(false, false).includes(k), k);
  }
  for (const k of ['tema', 'vidro', 'som', 'cartoes']) assert.ok(pc.includes(k) && keys(false, false).includes(k), k);
  assert.ok(pc.includes('tamanho') && keys(true, false).includes('tamanho') && !keys(false, false).includes('tamanho'));
});
