import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeIndex, barItems, menuModules, placeFavorite, swapIntoBar, barFor, crumb, DEFAULT_FAVORITES, FAVORITABLE, favoriteItems, MODULE_BARS, normalizeFavorites, normalizeShortcuts, DEFAULT_SIDE_SHORTCUTS } from './moduleBar.ts';

test('favoritos: sempre 3, válidos e sem repetir (quem tinha 4 fica com os 3 primeiros)', () => {
  assert.deepEqual(normalizeFavorites(undefined), DEFAULT_FAVORITES);
  // E85: Listas entrou em Notas: o favorito antigo vira Notas.
  assert.deepEqual(normalizeFavorites(['listas', 'listas', 'xyz']), ['arquivo', 'financas', 'diario']);
  assert.deepEqual(normalizeFavorites(['listas', 'arquivo', 'agenda']), ['arquivo', 'agenda', 'financas']);
  assert.deepEqual(normalizeFavorites(['financas', 'diario', 'agenda', 'listas']), ['financas', 'diario', 'agenda']);
  assert.deepEqual(normalizeFavorites(['nucleo', 'voce', 'jornada', 'diario']), ['nucleo', 'jornada', 'diario']); // E52: Você é atalho, não favorito
  assert.deepEqual(normalizeFavorites('lixo'), DEFAULT_FAVORITES);
});

test('itens dos favoritos', () => {
  assert.deepEqual(favoriteItems(['financas', 'arquivo', 'jornada']).map((f) => f.label), ['Finanças', 'Notas', 'Jornada']);
});

test('E59: escolher o módulo de um espaço troca só aquele espaço; repetido troca de lugar', () => {
  const r = placeFavorite(['financas', 'diario', 'agenda'], 1, 'nucleo');
  assert.deepEqual(r.favorites, ['financas', 'nucleo', 'agenda']);
  assert.equal(r.replaced, 'diario');
  assert.equal(r.swappedFrom, null);
  const s = placeFavorite(['financas', 'diario', 'agenda'], 0, 'agenda');
  assert.deepEqual(s.favorites, ['agenda', 'diario', 'financas']);
  assert.equal(s.replaced, 'financas');
  assert.equal(s.swappedFrom, 2);
  assert.equal(placeFavorite(['financas', 'diario', 'agenda'], 1, 'diario').replaced, null);
  assert.equal(placeFavorite(['financas', 'diario', 'agenda'], 5, 'nucleo').replaced, null);
  assert.equal(placeFavorite(['financas', 'diario', 'agenda'], 0, 'nao-existe').replaced, null);
});

test('cada tela cai na barra do seu módulo', () => {
  assert.equal(barFor('controle')?.id, 'financas');
  assert.equal(barFor('contas')?.id, 'financas');
  assert.equal(barFor('revisao')?.id, 'objetivos');
  assert.equal(barFor('humor')?.id, 'diario');
  assert.equal(barFor('inicio'), null);
  assert.equal(barFor('mais'), null);
  assert.equal(barFor('arquivo')?.id, 'arquivo');
  assert.equal(barFor('ideias')?.id, 'arquivo');
  assert.equal(barFor('notasarq')?.id, 'arquivo');
  // PE2: o Você (com Personagem e História) mora em Evolução.
  assert.equal(barFor('voce')?.id, 'objetivos');
  assert.equal(barFor('historia')?.id, 'objetivos');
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
  assert.deepEqual(crumb(nu, activeIndex(nu, 'rotinas')), { module: 'Corpo e mente', page: 'Rotinas' });
  // E85: Listas mora em Notas; as abas Compras e Preços marcam Listas, e Arquivados (no ⋮) marca Notas.
  const li = barFor('precos')!;
  assert.equal(li.id, 'arquivo');
  assert.equal(activeIndex(li, 'compras'), 2);
  assert.equal(activeIndex(li, 'listas'), 2);
  assert.equal(activeIndex(li, 'notasarq'), 1);
  assert.deepEqual(crumb(li, activeIndex(li, 'precos')), { module: 'Notas', page: 'Listas' });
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
  assert.deepEqual(ids(barItems(barFor('listas')!, favs)), [['ideias', 'arquivo', 'listas'], 1]);
});

test('atalhos da coluna do computador: padrão e só módulos válidos', () => {
  assert.deepEqual(normalizeShortcuts(undefined), DEFAULT_SIDE_SHORTCUTS);
  assert.deepEqual(normalizeShortcuts(['agenda', 'agenda', 'xyz', 3]), ['agenda']);
  assert.deepEqual(normalizeShortcuts([]), []);
});

test('E1: nomes claros nas ferramentas e Revisão fora dos favoritos', () => {
  assert.equal(MODULE_BARS.find((b) => b.id === 'nucleo')!.items[2].label, 'Progresso');
  // PE2: a Revisão saiu do Diário; o 3º espaço é Memórias.
  assert.deepEqual(MODULE_BARS.find((b) => b.id === 'diario')!.items.map((i) => i.id), ['humor', 'diario', 'memorias']);
  assert.ok(!normalizeFavorites(['revisao', 'financas']).includes('revisao'));
});

test('E65: favoritos fora do Menu; o que sai da barra entra no começo do Menu', () => {
  const mods = ['financas', 'diario', 'agenda', 'listas', 'nucleo'].map((id) => ({ id }));
  assert.deepEqual(menuModules(mods, ['financas', 'diario', 'agenda']).map((m) => m.id), ['listas', 'nucleo']);
  const r = swapIntoBar(['financas', 'diario', 'agenda'], 1, 'nucleo', ['listas', 'nucleo', 'diario']);
  assert.deepEqual(r.favorites, ['financas', 'nucleo', 'agenda']);
  assert.deepEqual(r.order, ['diario', 'listas', 'nucleo']);
  // Troca de lugar dentro da barra: ninguém sai, o Menu fica igual.
  const s = swapIntoBar(['financas', 'diario', 'agenda'], 0, 'agenda', ['listas']);
  assert.deepEqual(s.order, ['listas']);
});

test('PE2: Núcleo + Saúde = Corpo e mente; favorito e telas antigas da Saúde vão para ele', () => {
  assert.ok(!MODULE_BARS.some((b) => b.id === 'saude'));
  const cm = barFor('saudehoje')!;
  assert.equal(cm.id, 'nucleo');
  assert.equal(cm.name, 'Corpo e mente');
  assert.deepEqual(cm.items.map((i) => i.label), ['Rotinas', 'Corpo e mente', 'Progresso']);
  assert.equal(activeIndex(cm, 'saude'), 1);
  assert.equal(activeIndex(cm, 'saudereg'), 2);
  assert.deepEqual(normalizeFavorites(['financas', 'saude', 'agenda']), ['financas', 'nucleo', 'agenda']);
  // Saúde e Núcleo nos favoritos: fica um só, e completa com um padrão.
  assert.deepEqual(normalizeFavorites(['saude', 'nucleo', 'agenda']), ['nucleo', 'agenda', 'financas']);
});

test('PE2: Objetivos + Você + Revisão = Evolução', () => {
  const ev = barFor('revisao')!;
  assert.equal(ev.name, 'Evolução');
  assert.deepEqual(ev.items.map((i) => i.label), ['Grandes', 'Evolução', 'Concluídas']);
  assert.ok(!MODULE_BARS.some((b) => b.id === 'voce'));
  assert.equal(FAVORITABLE.find((f) => f.id === 'objetivos')!.label, 'Evolução');
});

test('PE2: Eventos é módulo com barra Desafios · Eventos · Compromisso; Tempo sai dos favoritos', () => {
  assert.deepEqual(barFor('desafios')?.items.map((i) => i.id), ['desafios', 'eventos', 'compromisso']);
  assert.equal(barFor('eventos')?.name, 'Eventos');
  assert.ok(FAVORITABLE.some((f) => f.id === 'eventos'));
  assert.ok(!FAVORITABLE.some((f) => f.id === 'tempo'));
  assert.deepEqual(normalizeFavorites(['tempo', 'eventos']), ['eventos', 'financas', 'diario']);
});
