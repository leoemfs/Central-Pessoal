import { test } from 'node:test';
import assert from 'node:assert/strict';
import { activeIndex, activeSlot, barItems, normalizeModuleTools, placeTool, toolOptions, toolsOffBar, menuModules, placeFavorite, swapIntoBar, barFor, crumb, DEFAULT_FAVORITES, FAVORITABLE, favoriteItems, MODULE_BARS, normalizeFavorites, normalizeShortcuts, DEFAULT_SIDE_SHORTCUTS } from './moduleBar.ts';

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
  const ids = (x: { items: { id: string }[]; home: number }) => [x.items.map((i) => i.id), x.home];
  assert.deepEqual(ids(barItems(barFor('financas')!)), [['controle', 'financas', 'contas'], 1]);
  assert.deepEqual(ids(barItems(barFor('contas')!)), [['controle', 'financas', 'contas'], 1]);
  assert.deepEqual(ids(barItems(barFor('agenda')!)), [['tarefas', 'agenda', 'proximos'], 1]);
  assert.deepEqual(ids(barItems(barFor('listas')!)), [['ideias', 'arquivo', 'listas'], 1]);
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

test('E62: ferramentas da barra de cada módulo', () => {
  const fin = barFor('financas')!;
  const ids = (t = {}) => barItems(fin, t).items.map((i) => i.id);
  // Sem escolha, o padrão; escolha estragada, repetida ou de outro módulo também.
  assert.deepEqual(ids(), ['controle', 'financas', 'contas']);
  assert.deepEqual(normalizeModuleTools({ financas: ['cartoes', 'cartoes'], agenda: ['tarefas', 'xyz'], diario: 'lixo', nada: ['a', 'b'] }), {});
  assert.deepEqual(normalizeModuleTools(undefined), {});
  assert.deepEqual(normalizeModuleTools({ financas: ['controle', 'contas'] }), {}); // igual ao padrão não é guardado
  // Trocar um lado só mexe nele; a que está do outro lado troca as duas.
  let r = placeTool({}, 'financas', 1, 'cartoes');
  assert.deepEqual([ids(r.tools), r.swapped], [['controle', 'financas', 'cartoes'], false]);
  assert.deepEqual(toolsOffBar(fin, r.tools).map((t) => t.id), ['contas']);
  r = placeTool(r.tools, 'financas', 0, 'cartoes');
  assert.deepEqual([ids(r.tools), r.swapped], [['cartoes', 'financas', 'controle'], true]);
  assert.deepEqual(placeTool({}, 'financas', 0, 'financas').tools, {}); // a casa nunca vai para o lado
  // Opções sem repetir e sem a casa, em todos os módulos.
  for (const b of MODULE_BARS) {
    const o = toolOptions(b).map((x) => x.id);
    assert.equal(new Set(o).size, o.length, b.id);
    assert.ok(!o.includes(b.items[1].id), b.id);
  }
});

test('E62: a barra marca a parte aberta, e a tela inteira quando a parte não está na barra', () => {
  const fin = barFor('financas')!;
  const both = barItems(fin, { financas: ['cartoes', 'contas'] }).items;
  assert.equal(activeSlot(both, 'contas', '', 'cartoes'), 0);
  assert.equal(activeSlot(both, 'contas', '', 'contas'), 2);
  assert.equal(activeSlot(both, 'controle', '', 'orcamento'), null);
  assert.equal(activeSlot(barItems(fin).items, 'contas', '', 'cartoes'), 2);
  const est = barItems(barFor('estudos')!, { estudos: ['ciclos', 'biblioteca'] }).items;
  assert.equal(activeSlot(est, 'estudos', 'biblioteca/livros', 'livros'), 2);
  assert.equal(activeSlot(est, 'estudos', '', null), 1);
  const notas = barFor('arquivo')!;
  assert.equal(activeSlot(barItems(notas).items, 'compras', '', 'compras'), 2);
  assert.equal(activeSlot(barItems(notas, { arquivo: ['compras', 'listas'] }).items, 'compras', '', 'compras'), 0);
});
