import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countLabel, moveById, moveOne, nameOptions, nameOwner } from './categoriasRegras.ts';
import { emptyData } from './data.ts';
import { deleteListCategory, listCatTargets, listCatUse, MARKET_CAT, newList } from './lists.ts';
import { removeMusicCat, renameMusicCat } from './musicas.ts';
import type { AppData } from './types.ts';

test('nome repetido: não liga para maiúsculas e deixa corrigir a própria', () => {
  const rows = [{ id: 'a', name: 'Ficção' }, { id: 'b', name: 'Trabalho' }];
  assert.equal(nameOwner(rows, ' ficção ')?.id, 'a');
  assert.equal(nameOwner(rows, 'FICÇÃO', 'a'), undefined);
  assert.equal(nameOwner(rows, 'Trabalho', 'a')?.id, 'b');
});

test('subir e descer: uma casa por vez, e nada muda na ponta', () => {
  assert.deepEqual(moveOne(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b']);
  assert.deepEqual(moveOne(['a', 'b'], 0, -1), ['a', 'b']);
  assert.deepEqual(moveOne(['a', 'b'], -1, 1), ['a', 'b']);
  assert.deepEqual(moveById([{ id: 'a' }, { id: 'b' }], 'a', 1).map((x) => x.id), ['b', 'a']);
});

test('fichas do formulário: a recém-criada aparece antes de salvar, sem repetir', () => {
  assert.deepEqual(nameOptions(['Foco'], 'Relaxar').map((o) => o.label), ['Sem categoria', 'Foco', 'Relaxar']);
  assert.deepEqual(nameOptions(['Foco'], 'Foco').map((o) => o.value), ['', 'Foco']);
  assert.equal(countLabel(0, 'livro', 'livros'), 'vazia');
  assert.equal(countLabel(1, 'livro', 'livros'), '1 livro');
});

const base = (): AppData => {
  const d = emptyData();
  return {
    ...d,
    listCategories: [...d.listCategories, { id: 'feira', name: 'Feira', icon: 'cart', color: '#eab308', kind: 'mercado' }],
    lists: [newList('Compras do mês', MARKET_CAT), newList('Sábado', 'feira'), newList('Camisas', 'lc-roupas')],
    products: [{ id: 'arroz', name: 'Arroz', aisle: 'Mercearia', unit: 'kg', categoryId: MARKET_CAT }, { id: 'camisa', name: 'Camisa', aisle: 'Outros', unit: 'un', categoryId: 'lc-roupas' }],
    stores: [{ id: 's1', name: 'Loja', categoryId: 'lc-roupas' }],
  };
};

test('Listas: em uso, só exclui dizendo para onde vai, e só para o mesmo tipo', () => {
  const d = base();
  assert.equal(deleteListCategory('lc-roupas')(d), d);
  assert.equal(deleteListCategory('lc-roupas', 'feira')(d), d);
  assert.deepEqual(listCatTargets(d, 'lc-roupas').map((c) => c.id), ['lc-casa']);
  const out = deleteListCategory('lc-roupas', 'lc-casa')(d);
  assert.equal(out.listCategories.some((c) => c.id === 'lc-roupas'), false);
  assert.deepEqual(listCatUse(out, 'lc-casa'), { lists: 1, products: 1, stores: 1 });
  assert.equal(out.lists.length, d.lists.length);
});

test('Listas: excluir Mercado passa o endereço dos preços para a outra', () => {
  const d = base();
  const out = deleteListCategory(MARKET_CAT, 'feira')(d);
  assert.deepEqual(out.listCategories.filter((c) => c.kind === 'mercado').map((c) => [c.id, c.name]), [[MARKET_CAT, 'Feira']]);
  assert.equal(listCatUse(out, MARKET_CAT).lists, 2);
  assert.equal(listCatUse(out, 'feira').lists, 0);
  // Sem outra de mercado e com coisas dentro: nada muda.
  const one = { ...d, listCategories: d.listCategories.filter((c) => c.id !== 'feira'), lists: d.lists.filter((l) => l.categoryId !== 'feira') };
  assert.equal(deleteListCategory(MARKET_CAT)(one), one);
});

test('Músicas: renomear leva as músicas junto; excluir deixa sem categoria', () => {
  const m = (id: string, cat: string | null) => ({ id, title: id, url: '', cat, createdAt: '' });
  const s = { musicCats: ['Foco', 'Aulas'], music: [m('1', 'Foco'), m('2', null)] };
  const r = renameMusicCat(s, 'Foco', 'Concentração');
  assert.deepEqual(r.musicCats, ['Concentração', 'Aulas']);
  assert.equal(r.music[0].cat, 'Concentração');
  assert.deepEqual(renameMusicCat(s, 'Foco', 'aulas').musicCats, s.musicCats);
  assert.equal(removeMusicCat(s, 'Foco').music[0].cat, null);
});
