import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeIndex, addFavorite, barItems, barFor, crumb, DEFAULT_FAVORITES, favoriteItems, MODULE_BARS, normalizeFavorites, normalizeShortcuts, DEFAULT_SIDE_SHORTCUTS } from './moduleBar.ts';

test('favoritos: sempre 4, válidos e sem repetir (quem tinha 3 ganha o 4º)', () => {
  assert.deepEqual(normalizeFavorites(undefined), DEFAULT_FAVORITES);
  assert.deepEqual(normalizeFavorites(['listas', 'listas', 'xyz']), ['listas', 'financas', 'diario', 'agenda']);
  assert.deepEqual(normalizeFavorites(['financas', 'diario', 'agenda']), ['financas', 'diario', 'agenda', 'listas']);
  assert.deepEqual(normalizeFavorites(['nucleo', 'listas', 'voce', 'jornada', 'diario']), ['nucleo', 'listas', 'jornada', 'diario']); // E52: Você é atalho, não favorito
  assert.deepEqual(normalizeFavorites('lixo'), DEFAULT_FAVORITES);
});

test('marcar favorito: entra no fim e o mais antigo sai', () => {
  const r = addFavorite(['financas', 'diario', 'agenda', 'listas'], 'nucleo');
  assert.deepEqual(r.favorites, ['diario', 'agenda', 'listas', 'nucleo']);
  assert.equal(r.removed, 'financas');
  const same = addFavorite(['financas', 'diario', 'agenda'], 'diario');
  assert.equal(same.removed, null);
  assert.deepEqual(same.favorites, ['financas', 'diario', 'agenda']);
  assert.equal(addFavorite(['financas', 'diario', 'agenda'], 'nao-existe').removed, null);
  assert.deepEqual(favoriteItems(['financas', 'listas', 'jornada']).map((f) => f.label), ['Finanças', 'Listas', 'Jornada']);
});

test('cada tela cai na barra do seu módulo', () => {
  assert.equal(barFor('controle')?.id, 'financas');
  assert.equal(barFor('contas')?.id, 'financas');
  assert.equal(barFor('revisao')?.id, 'diario');
  assert.equal(barFor('humor')?.id, 'diario');
  assert.equal(barFor('inicio'), null);
  assert.equal(barFor('mais'), null);
  assert.equal(barFor('arquivo')?.id, 'arquivo');
  assert.equal(barFor('ideias')?.id, 'arquivo');
  assert.equal(barFor('notasarq')?.id, 'arquivo');
  assert.equal(barFor('voce'), null);
  // Nenhuma tela em dois módulos, e cada barra tem 3 itens com a casa no centro.
  const all = MODULE_BARS.flatMap((b) => b.sections);
  assert.equal(new Set(all).size, all.length);
  for (const b of MODULE_BARS) assert.equal(b.items.length, 3);
});

test('item ativo e texto do topo', () => {
  const fin = barFor('financas')!;
  assert.equal(activeIndex(fin, 'financas'), 1);
  assert.equal(activeIndex(fin, 'controle'), 0);
  assert.equal(activeIndex(fin, 'contas'), 2);
  assert.deepEqual(crumb(fin, 0), { module: 'Finanças', page: 'Controle' });
  assert.deepEqual(crumb(fin, 1), { module: 'Finanças', page: null });
  const ag = barFor('proximos')!;
  assert.equal(ag.id, 'agenda');
  assert.equal(activeIndex(ag, 'agenda'), 1);
  assert.equal(activeIndex(ag, 'proximos'), 2);
  const nu = barFor('progresso')!;
  assert.equal(nu.id, 'nucleo');
  assert.deepEqual(crumb(nu, activeIndex(nu, 'rotinas')), { module: 'Núcleo', page: 'Rotinas' });
  const li = barFor('precos')!;
  assert.equal(li.id, 'listas');
  assert.equal(activeIndex(li, 'compras'), 0);
});

test('regra: cada item da barra é uma tela diferente, e nenhuma tela se repete entre módulos', () => {
  for (const b of MODULE_BARS) {
    const secs = b.items.map((i) => i.section).filter(Boolean);
    assert.equal(new Set(secs).size, secs.length, b.id);
    assert.equal(b.items[1].section, b.id === 'agenda' ? 'agenda' : b.items[1].id, `${b.id}: casa no centro`);
    for (const s of secs) assert.ok(b.sections.includes(s!), `${b.id}: ${s} fora do módulo`);
  }
});

test('E21: dentro do módulo, a casa fica sempre no centro (o jeito antigo da barra é ignorado)', () => {
  const favs = ['financas', 'diario', 'agenda', 'listas'];
  const ids = (x: { items: { id: string }[]; home: number }) => [x.items.map((i) => i.id), x.home];
  assert.deepEqual(ids(barItems(barFor('financas')!, favs)), [['controle', 'financas', 'contas'], 1]);
  assert.deepEqual(ids(barItems(barFor('contas')!, favs, 'fixo')), [['controle', 'financas', 'contas'], 1]);
  assert.deepEqual(ids(barItems(barFor('agenda')!, favs, 'lado')), [['tarefas', 'agenda', 'proximos'], 1]);
  assert.deepEqual(ids(barItems(barFor('listas')!, favs)), [['compras', 'listas', 'precos'], 1]);
  assert.deepEqual(ids(barItems(barFor('arquivo')!, favs)), [['ideias', 'arquivo', 'notasarq'], 1]);
});

test('atalhos da coluna do computador: padrão e só módulos válidos', () => {
  assert.deepEqual(normalizeShortcuts(undefined), DEFAULT_SIDE_SHORTCUTS);
  assert.deepEqual(normalizeShortcuts(['agenda', 'agenda', 'xyz', 3]), ['agenda']);
  assert.deepEqual(normalizeShortcuts([]), []);
});

test('E1: nomes claros nas ferramentas e Revisão fora dos favoritos', () => {
  assert.deepEqual(MODULE_BARS.find((b) => b.id === 'saude')!.items.map((i) => i.label), ['Dia', 'Saúde', 'Hoje']);
  assert.equal(MODULE_BARS.find((b) => b.id === 'nucleo')!.items[2].label, 'Progresso');
  assert.ok(MODULE_BARS.find((b) => b.id === 'diario')!.items.some((i) => i.id === 'revisao'));
  assert.ok(!normalizeFavorites(['revisao', 'financas']).includes('revisao'));
});
