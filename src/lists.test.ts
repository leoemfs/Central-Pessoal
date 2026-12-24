import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize, seedCategories } from './data.ts';
import { addExpense } from './finance.ts';
import {
  amountText, autoLinked, chooseProduct, pendingLink, undoChoose, mergeProducts, oddPrice, addShopItem, cheapest, ensureCategoryProduct,
  catalogByAisle, createListWithItems, deletePriceEntry, deleteProduct, itemCost, packLabel, priceCategories, updatePriceEntry, updateProduct,
  lastPurchase, packCount, paidTotal, payItem,
  ensureProduct, linkMarketItems, marketEstimate, matchKey, priceRange, productSuggestions, productsWithoutPrice, sizeOptions,
  addItemFromText, addListCategory, addPrice, bestPrice, deleteListCategory, finishShopping, kindOf, launchBought, listEstimate, newItem, newList, purchaseHistory,
  normalizeListData, parseItemText, priceCheck, qtyText, scaledQty, sendIngredients, toggleItem, uncheckAll, updateListCategory,
} from './lists.ts';
import type { AppData, ListItem, UserList } from './types.ts';

const TODAY = '2026-11-18';

/** Base de preços de exemplo: arroz (2 marcas, 5 kg), feijão 1 kg e leite 1 L em 2 mercados. */
function withPrices(): AppData {
  let d = seedCategories(emptyData());
  d = addPrice({ storeName: 'Atacadão', productName: 'Arroz branco', aisle: 'Mercearia', unit: 'kg', brand: 'Tio João', size: 5, sizeUnit: 'kg', price: 27.9, date: '2026-10-01' })(d);
  d = addPrice({ storeName: 'Atacadão', productName: 'Arroz branco', brand: 'Tio João', size: 5, sizeUnit: 'kg', price: 29.9, date: '2026-11-10' })(d);
  d = addPrice({ storeName: 'Assaí', productName: 'Arroz branco', brand: 'Tio João', size: 5, sizeUnit: 'kg', price: 26.5 })(d);
  d = addPrice({ storeName: 'Atacadão', productName: 'Arroz branco', brand: 'Camil', size: 5, sizeUnit: 'kg', price: 24.9 })(d);
  d = addPrice({ storeName: 'Atacadão', productName: 'Feijão carioca', aisle: 'Mercearia', unit: 'kg', brand: 'Kicaldo', size: 1, sizeUnit: 'kg', price: 8.49 })(d);
  d = addPrice({ storeName: 'Assaí', productName: 'Feijão carioca', brand: 'Kicaldo', size: 1, sizeUnit: 'kg', price: 8.99 })(d);
  d = addPrice({ storeName: 'assaí', productName: 'leite integral', aisle: 'Laticínios', unit: 'L', brand: 'Italac', size: 1, sizeUnit: 'L', price: 4.59 })(d);
  return d;
}

test('anotar preços cria mercado, produto e marca uma vez só (sem diferenciar maiúsculas e acentos)', () => {
  const d = withPrices();
  assert.deepEqual(d.stores.map((s) => s.name), ['Atacadão', 'Assaí']);
  assert.deepEqual(d.products.map((p) => p.name), ['Arroz branco', 'Feijão carioca', 'Leite integral'.replace('L', 'l')]);
  assert.equal(d.variants.length, 4);
  assert.equal(d.prices.length, 7);
});

test('menor preço por unidade usa o último preço de cada mercado', () => {
  const d = withPrices();
  const arroz = d.products[0].id;
  const b = bestPrice(d, arroz)!;
  assert.equal(b.variant.brand, 'Camil');
  assert.equal(Math.round(b.perUnit * 100) / 100, 4.98);
  // No Atacadão, o Tio João agora custa 29,90 (o 27,90 é antigo).
  const tio = d.variants.find((v) => v.brand === 'Tio João')!;
  const check = priceCheck(d, tio.id, 31.9)!;
  assert.equal(Math.round(check.diff * 100), 28);
  assert.equal(priceCheck(d, tio.id, 20)!.diff < 0, true);
});

test('lista de mercado: itens pelo texto, estimativa por mercado e concluir compra', () => {
  let d = withPrices();
  const mercado = d.listCategories.find((c) => c.kind === 'mercado')!;
  const l = newList('Mercado do mês', mercado.id);
  d = { ...d, lists: [l] };
  d = addItemFromText(l.id, 'arroz branco')(d);
  d = addItemFromText(l.id, '2 kg feijão carioca')(d);
  d = addItemFromText(l.id, '6 L leite integral')(d);
  d = addItemFromText(l.id, 'Tomate')(d);
  const items = d.lists[0].items;
  assert.equal(items[1].qty, 2);
  assert.equal(items[1].unit, 'kg');
  assert.equal(items[1].aisle, 'Mercearia');
  // M2: item sem preço também vira produto (o Tomate vem do catálogo pronto, já no Hortifrúti).
  assert.ok(items[3].productId);
  assert.equal(items[3].aisle, 'Hortifrúti');
  const est = listEstimate(d, d.lists[0]);
  // Assaí: arroz 26,50 + feijão 2 × 8,99 + leite 6 × 4,59 = 72,02 (só o tomate sem preço).
  // Atacadão: arroz 24,90 + feijão 2 × 8,49 = 41,88 (leite e tomate sem preço).
  assert.deepEqual(est.map((e) => [d.stores.find((s) => s.id === e.storeId)!.name, e.total, e.missing]), [['Assaí', 72.02, 1], ['Atacadão', 41.88, 2]]);
  d = toggleItem(l.id, items[0].id)(d);
  const food = d.categories.find((c) => c.name === 'Alimentação')!.id;
  d = finishShopping(l.id, { total: 71.5, storeName: 'Assaí', categoryId: food, reset: true }, TODAY)(d);
  assert.equal(d.expenses.length, 1);
  assert.equal(d.expenses[0].amount, 71.5);
  assert.equal(d.expenses[0].paidAt, TODAY);
  assert.equal(d.expenses[0].description, 'Mercado · Assaí');
  assert.equal(d.lists[0].items.every((i) => !i.done), true);
  // Fica no histórico de compras (Listas › Compras).
  assert.deepEqual(purchaseHistory(d).map((r) => [r.date, r.store, r.total, r.items]), [[TODAY, 'Assaí', 71.5, 1]]);
});

test('lista de compras: lançar os comprados uma vez só', () => {
  let d = seedCategories(emptyData());
  const roupas = d.listCategories.find((c) => c.name === 'Roupas')!;
  const l: UserList = { ...newList('Inverno', roupas.id), items: [newItem({ text: 'Jaqueta', price: 249.9 }), newItem({ text: 'Bota', price: 320 }), newItem({ text: 'Cachecol', price: null })] };
  d = { ...d, lists: [l] };
  assert.equal(kindOf(d, l), 'compras');
  for (const it of l.items) d = toggleItem(l.id, it.id)(d);
  const comp = d.categories.find((c) => c.name === 'Compras')!.id;
  d = launchBought(l.id, comp, TODAY)(d);
  d = launchBought(l.id, comp, TODAY)(d);
  assert.deepEqual(d.expenses.map((e) => e.amount), [249.9, 320]);
  // Uma compra só no histórico, com o total dos itens lançados.
  assert.deepEqual(d.purchases.map((p) => [p.listName, p.total, p.items]), [['Inverno', 569.9, 2]]);
  assert.deepEqual(d.lists[0].items.map((i) => i.launched), [true, true, false]);
  d = uncheckAll(l.id)(d);
  assert.equal(d.lists[0].items.some((i) => i.launched || i.done), false);
});

test('receita: porções arredondadas e ingredientes para a lista de mercado', () => {
  let d = withPrices();
  const rec: UserList = { ...newList('Bolo', 'lc-receitas'), serves: 10, baseServes: 8, items: [newItem({ text: 'Ovos', qty: 4, unit: 'un' }), newItem({ text: 'Óleo', qty: 1, unit: 'xícara' }), newItem({ text: 'Feijão carioca', qty: 1, unit: 'kg' })] };
  const shop = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [rec, shop] };
  assert.equal(scaledQty(3, 'un', 10 / 8), 4);
  assert.equal(scaledQty(1, 'xícara', 10 / 8), 1.5);
  assert.equal(qtyText(1.5), '1 ½');
  assert.equal(qtyText(0.5), '½');
  d = sendIngredients(rec.id, shop.id, [rec.items[0].id, rec.items[2].id])(d);
  const got = d.lists[1].items;
  assert.deepEqual(got.map((i) => [i.text, i.qty, i.aisle]), [['Ovos', 5, 'Hortifrúti'], ['Feijão carioca', 1.5, 'Mercearia']]);
  assert.ok(got[1].productId);
});

test('categorias: criar, não mudar o jeito com listas dentro, não excluir com listas', () => {
  let d = seedCategories(emptyData());
  assert.equal(d.listCategories.length, 6);
  d = addListCategory({ name: 'Presentes', icon: 'gift', color: '#22c55e', kind: 'compras' })(d);
  const pres = d.listCategories[6];
  d = { ...d, lists: [newList('Natal', pres.id)] };
  d = updateListCategory(pres.id, { name: 'Presentes de Natal', kind: 'checklist' })(d);
  assert.equal(d.listCategories[6].name, 'Presentes de Natal');
  assert.equal(d.listCategories[6].kind, 'compras');
  d = deleteListCategory(pres.id)(d);
  assert.equal(d.listCategories.length, 7);
  d = deleteListCategory('lc-viagem')(d);
  assert.equal(d.listCategories.length, 6);
});

test('texto do item e backup', () => {
  assert.deepEqual(parseItemText('2 kg tomate'), { qty: 2, unit: 'kg', text: 'Tomate' });
  assert.deepEqual(parseItemText('1,5 l suco'), { qty: 1.5, unit: 'L', text: 'Suco' });
  assert.deepEqual(parseItemText('3 bananas'), { qty: 3, unit: 'un', text: 'Bananas' });
  assert.deepEqual(parseItemText('pão'), { qty: null, unit: '', text: 'Pão' });
  let d = withPrices();
  d = { ...d, lists: [{ ...newList('X', 'lc-mercado'), items: [newItem({ text: 'Arroz', qty: 1, unit: 'un', productId: d.products[0].id })] }] };
  const back = normalize(JSON.parse(JSON.stringify(d)));
  assert.equal(back.lists[0].items[0].productId, d.products[0].id);
  assert.equal(back.prices.length, 7);
  assert.equal(back.listCategories.length, 6);
  // Backup antigo (sem listas): ganha as categorias padrão.
  assert.equal(normalize({ version: 2 }).listCategories.length, 6);
});

test('compras: as de antes do histórico vêm das despesas de mercado; backup guarda', () => {
  let d = seedCategories(emptyData());
  const food = d.categories.find((c) => c.name === 'Alimentação')!.id;
  d = addExpense(d, { kind: 'avulsa', description: 'Mercado · Atacadão', categoryId: food, method: 'pix', cardId: null, date: '2026-10-02', amounts: [210], paidAt: '2026-10-02' }, '2026-10-02');
  d = addExpense(d, { kind: 'avulsa', description: 'Padaria', categoryId: food, method: 'pix', cardId: null, date: '2026-10-03', amounts: [12], paidAt: '2026-10-03' }, '2026-10-03');
  d = { ...d, purchases: [{ id: 'p1', date: '2026-11-10', listId: 'x', listName: 'Mercado do mês', store: 'Assaí', total: 380, items: 22, lines: [], expenseIds: [] }] };
  const h = purchaseHistory(d);
  assert.deepEqual(h.map((r) => [r.date, r.title, r.store, r.items]), [['2026-11-10', 'Mercado do mês', 'Assaí', 22], ['2026-10-02', 'Compra de mercado', 'Atacadão', null]]);
  const back = normalize(JSON.parse(JSON.stringify(d)));
  assert.deepEqual(back.purchases, d.purchases);
  assert.deepEqual(normalize({ version: 2, purchases: [{ id: 1 }, 'lixo'] }).purchases, []);
});

test('M2: busca sem acento e sem plural, sugestões com os seus produtos e o catálogo', () => {
  const d = withPrices();
  assert.equal(matchKey('Bananas'), matchKey('banana'));
  assert.equal(matchKey('Limões'), matchKey('limão'));
  const s = productSuggestions(d, 'arr');
  assert.equal(s[0].name, 'Arroz branco');
  assert.ok(s[0].productId);
  assert.ok(s.some((x) => x.name === 'Arroz integral' && x.productId === null));
  assert.equal(productSuggestions(d, 'bananas')[0].name, 'Banana');
  const r = priceRange(d, s[0].productId!)!;
  assert.deepEqual([r.min, r.max].map((n) => Math.round(n * 100) / 100), [4.98, 5.3]);
});

test('M2: itens antigos da lista ganham produto na primeira abertura, sem duplicar', () => {
  let d = withPrices();
  const items = [newItem({ text: 'bananas', aisle: 'Outros' }), newItem({ text: 'Arroz Branco' }), newItem({ text: 'Pão caseiro da vó', unit: 'kg' })];
  d = { ...d, lists: [{ ...newList('Mercado', 'lc-mercado'), items }, { ...newList('Viagem', 'lc-viagem'), items: [newItem({ text: 'Mala' })] }] };
  const n = d.products.length;
  d = linkMarketItems(d);
  const got = d.lists[0].items;
  assert.equal(d.products.length, n + 2);
  assert.equal(d.products.find((p) => p.id === got[0].productId)!.name, 'Banana');
  assert.equal(got[0].aisle, 'Hortifrúti');
  assert.equal(got[1].productId, d.products.find((p) => p.name === 'Arroz branco')!.id);
  assert.equal(d.products.find((p) => p.id === got[2].productId)!.unit, 'kg');
  assert.equal(d.lists[1].items[0].productId, null);
  assert.equal(linkMarketItems(d), d);
  // Outro aparelho cria o mesmo id.
  assert.equal(ensureProduct(withPrices(), 'Bananas').product.id, got[0].productId);
});

test('M2: estimativa por loja com faixa dos itens que faltam, melhor combinação e sem preço', () => {
  let d = withPrices();
  const l = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [l] };
  for (const t of ['arroz branco', '2 kg feijão carioca', '6 L leite integral', 'Tomate']) d = addItemFromText(l.id, t)(d);
  const e = marketEstimate(d, d.lists[0]);
  const name = (id: string) => d.stores.find((s) => s.id === id)!.name;
  // Atacadão: arroz 24,90 + feijão 16,98 = 41,88; o leite (só no Assaí) estimado em 27,54.
  assert.deepEqual(e.stores.map((s) => [name(s.storeId), s.total, s.missing, s.estMin, s.estMax]), [['Atacadão', 41.88, 1, 27.54, 27.54], ['Assaí', 72.02, 0, 0, 0]]);
  assert.equal(e.combo, 69.42);
  assert.equal(e.savings, 0);
  assert.deepEqual(e.unpriced.map((i) => i.text), ['Tomate']);
  // "Sem preço": tomate em geral; no Atacadão, leite e tomate.
  assert.deepEqual(productsWithoutPrice(d).map((p) => p.name), ['Tomate']);
  const ata = d.stores.find((s) => s.name === 'Atacadão')!.id;
  assert.deepEqual(productsWithoutPrice(d, { storeId: ata }).map((p) => p.name), ['leite integral', 'Tomate']);
  const tomate = d.products.find((p) => p.name === 'Tomate')!;
  assert.deepEqual(sizeOptions(d, tomate), [{ size: 1, sizeUnit: 'kg' }]);
  const arroz = d.products.find((p) => p.name === 'Arroz branco')!;
  assert.deepEqual(sizeOptions(d, arroz), [{ size: 5, sizeUnit: 'kg' }, { size: 1, sizeUnit: 'kg' }]);
});

test('M2: backup antigo passa pelo normalize e já liga os itens do mercado', () => {
  const d = normalize({ lists: [{ id: 'l1', name: 'Mercado', categoryId: 'lc-mercado', items: [{ id: 'i1', text: 'Detergente' }] }] });
  const it = d.lists[0].items[0];
  assert.equal(d.products.find((p) => p.id === it.productId)?.aisle, 'Limpeza');
  assert.equal(it.aisle, 'Limpeza');
});

test('M23: nome genérico aproveita o parecido do catálogo, com o nome da pessoa', () => {
  const d = withPrices();
  const { product } = ensureProduct(d, 'Café');
  assert.deepEqual([product.name, product.aisle, product.unit], ['Café', 'Mercearia', 'kg']);
  assert.deepEqual(sizeOptions(d, product), [{ size: 250, sizeUnit: 'g' }, { size: 500, sizeUnit: 'g' }, { size: 1, sizeUnit: 'kg' }]);
  assert.equal(ensureProduct(d, 'Xampu artesanal').product.aisle, 'Outros');
});

test('M3: "Quanto custou aqui?" marca o item, anota em Preços e vira o total real da compra', () => {
  let d = withPrices();
  const l = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [l] };
  for (const t of ['2 kg feijão carioca', '3 un sabonete', 'arroz branco']) d = addItemFromText(l.id, t)(d);
  const [feijao, sabonete] = d.lists[0].items;
  const prod = (id: string | null) => d.products.find((p) => p.id === id);
  assert.equal(packCount(feijao, prod(feijao.productId), { size: 1, sizeUnit: 'kg' }), 2);
  assert.equal(packCount(feijao, prod(feijao.productId), { size: 500, sizeUnit: 'g' }), 4);
  assert.equal(packCount(sabonete, prod(sabonete.productId), { size: 1, sizeUnit: 'un' }), 3);
  const assai = d.stores.find((s) => s.name === 'Assaí')!.id;
  const n = d.prices.length;
  d = payItem(l.id, feijao.id, { storeId: assai, price: 7.99, count: 2, size: 1, sizeUnit: 'kg' }, TODAY)(d);
  d = payItem(l.id, sabonete.id, { storeId: assai, price: 2.5, count: 3, size: 1, sizeUnit: 'un' }, TODAY)(d);
  assert.equal(d.prices.length, n + 2);
  assert.equal(bestPrice(d, feijao.productId!)!.price, 7.99);
  assert.deepEqual(paidTotal(d.lists[0]), { total: 23.48, count: 2 });
  d = finishShopping(l.id, { total: 23.48, storeName: 'Assaí', categoryId: null, reset: true }, TODAY)(d);
  const p = lastPurchase(d, l.id)!;
  assert.deepEqual(p.lines.map((x) => [x.text, x.price]), [['Feijão carioca', 15.98], ['Sabonete', 7.5]]);
  assert.equal(d.lists[0].items.every((i) => i.paid === null && !i.done), true);
});

test('M24: catálogo por corredor com busca e lista criada já com os itens escolhidos', () => {
  const all = catalogByAisle();
  assert.equal(all[0].aisle, 'Hortifrúti');
  assert.ok(all.reduce((a, g) => a + g.names.length, 0) >= 300);
  assert.deepEqual(catalogByAisle('arroz').map((g) => [g.aisle, g.names]), [['Mercearia', ['Arroz branco', 'Arroz integral']]]);
  let d = withPrices();
  const l = newList('Semana', 'lc-mercado');
  d = createListWithItems(l, ['Banana', 'Arroz branco', '2 kg tomate'])(d);
  const items = d.lists.find((x) => x.id === l.id)!.items;
  assert.deepEqual(items.map((i) => [i.text, i.aisle, i.qty]), [['Banana', 'Hortifrúti', null], ['Arroz branco', 'Mercearia', null], ['Tomate', 'Hortifrúti', 2]]);
  assert.ok(items.every((i) => i.productId));
});

test('M4: categorias de Preços, dados antigos em Mercado, editar e apagar', () => {
  const old = normalize({ version: 2, stores: [{ id: 's', name: 'Muffato' }], products: [{ id: 'p', name: 'Arroz', unit: 'kg' }] });
  assert.equal(old.stores[0].categoryId, 'lc-mercado');
  assert.equal(old.products[0].categoryId, 'lc-mercado');
  let d = withPrices();
  assert.deepEqual(priceCategories(d).map((c) => c.name), ['Mercado', 'Roupas', 'Casa', 'Viagem']);
  const roupas = d.listCategories.find((c) => c.name === 'Roupas')!.id;
  d = addPrice({ storeName: 'Renner', productName: 'Calça jeans', unit: 'un', size: 1, sizeUnit: 'un', price: 129, categoryId: roupas })(d);
  assert.equal(d.stores.find((s) => s.name === 'Renner')!.categoryId, roupas);
  assert.equal(d.products.find((p) => p.name === 'Calça jeans')!.categoryId, roupas);
  const arroz = d.products.find((p) => p.name === 'Arroz branco')!;
  d = updateProduct(arroz.id, { name: '  Arroz tipo 1 ', aisle: 'Mercearia' })(d);
  assert.equal(d.products.find((p) => p.id === arroz.id)!.name, 'Arroz tipo 1');
  // Corrigir o preço: Camil 5 kg vira Camil 2 kg, R$ 11,00.
  const camil = d.variants.find((v) => v.brand === 'Camil')!;
  const e = d.prices.find((p) => p.variantId === camil.id)!;
  d = updatePriceEntry(e.id, { brand: 'Camil', size: 2, sizeUnit: 'kg', storeId: e.storeId, price: 11 })(d);
  const fixed = d.prices.find((p) => p.id === e.id)!;
  assert.equal(fixed.price, 11);
  assert.equal(d.variants.find((v) => v.id === fixed.variantId)!.size, 2);
  assert.equal(d.variants.some((v) => v.id === camil.id), false);
  d = deletePriceEntry(e.id)(d);
  assert.equal(d.prices.some((p) => p.id === e.id), false);
  const l = { ...newList('M', 'lc-mercado'), items: [newItem({ text: 'Arroz', productId: arroz.id })] };
  d = { ...d, lists: [l] };
  d = deleteProduct(arroz.id)(d);
  assert.equal(d.products.some((p) => p.id === arroz.id), false);
  assert.equal(d.variants.some((v) => v.productId === arroz.id), false);
  assert.equal(d.lists[0].items[0].productId, null);
});

test('M41: embalagem escolhida no item e preço do quilo', () => {
  let d = withPrices();
  const ata = d.stores.find((s) => s.name === 'Atacadão')!.id;
  d = addPrice({ storeId: ata, productName: 'Arroz branco', brand: 'Prato Fino', size: 1, sizeUnit: 'kg', price: 6.5 })(d);
  const arroz = d.products.find((p) => p.name === 'Arroz branco')!;
  // Sem embalagem: o mais barato por kg (Camil 5 kg, 24,90).
  assert.equal(bestPrice(d, arroz.id, ata)!.price, 24.9);
  const pack1 = { size: 1, sizeUnit: 'kg' as const };
  const b1 = bestPrice(d, arroz.id, ata, undefined, pack1)!;
  assert.equal(b1.price, 6.5);
  // "2 kg arroz" em pacote de 1 kg = 2 pacotes; sem quantidade = 1 pacote.
  assert.equal(itemCost({ qty: 2, unit: 'kg', pack: pack1 }, b1, arroz), 13);
  assert.equal(itemCost({ qty: null, unit: '', pack: pack1 }, b1, arroz), 6.5);
  const b5 = bestPrice(d, arroz.id, ata, undefined, { size: 5, sizeUnit: 'kg' })!;
  assert.equal(itemCost({ qty: 2, unit: 'kg', pack: { size: 5, sizeUnit: 'kg' } }, b5, arroz), 24.9);
  // Carne: bandeja de 230 g ou preço do quilo comparam pelo R$/kg.
  d = addPrice({ storeId: ata, productName: 'Carne moída', unit: 'kg', size: 230, sizeUnit: 'g', price: 9.2 })(d);
  const carne = d.products.find((p) => p.name === 'Carne moída')!;
  assert.equal(Math.round(bestPrice(d, carne.id)!.perUnit * 100) / 100, 40);
  assert.equal(Math.round(itemCost({ qty: 500, unit: 'g' }, bestPrice(d, carne.id)!, carne) * 100) / 100, 20);
  assert.equal(packLabel({ size: 1, sizeUnit: 'kg' }), 'Preço do quilo');
  assert.ok(sizeOptions(d, carne).some((x) => x.size === 1 && x.sizeUnit === 'kg'));
  // Item antigo sem embalagem passa pelo normalize.
  assert.equal(normalize({ lists: [{ id: 'l', name: 'M', categoryId: 'lc-mercado', items: [{ id: 'i', text: 'Arroz' }] }] }).lists[0].items[0].pack, null);
});

test('M42: juntar produtos duplicados', () => {
  let d = withPrices();
  const ata = d.stores.find((s) => s.name === 'Atacadão')!.id;
  d = addPrice({ storeId: ata, productName: 'Arroz', unit: 'kg', brand: 'Camil', size: 5, sizeUnit: 'kg', price: 23.9 })(d);
  d = addPrice({ storeId: ata, productName: 'Arroz', brand: 'Urbano', size: 1, sizeUnit: 'kg', price: 5.5 })(d);
  const keep = d.products.find((p) => p.name === 'Arroz branco')!;
  const drop = d.products.find((p) => p.name === 'Arroz')!;
  d = { ...d, lists: [{ ...newList('M', 'lc-mercado'), items: [newItem({ text: 'Arroz', productId: drop.id })] }] };
  const nPrices = d.prices.length;
  d = mergeProducts(keep.id, drop.id)(d);
  assert.equal(d.products.some((p) => p.id === drop.id), false);
  assert.equal(d.prices.length, nPrices);
  const vs = d.variants.filter((v) => v.productId === keep.id);
  assert.deepEqual(vs.map((v) => v.brand).sort(), ['Camil', 'Tio João', 'Urbano']);
  assert.equal(d.lists[0].items[0].productId, keep.id);
  assert.equal(bestPrice(d, keep.id, ata)!.price, 23.9);
  assert.equal(mergeProducts(keep.id, keep.id)(d), d);
});

test('E1: a categoria Receitas de Listas vira Cozinha (nome trocado só se era o padrão)', () => {
  const old = normalizeListData({ listCategories: [{ id: 'lc-receitas', name: 'Receitas', icon: 'pot', color: '#8b5cf6', kind: 'receita' }, { id: 'x', name: 'Receitas', kind: 'receita' }] });
  assert.equal(old.listCategories[0].name, 'Cozinha');
  assert.equal(old.listCategories[0].kind, 'receita');
  assert.equal(old.listCategories[1].name, 'Receitas');
  const renamed = normalizeListData({ listCategories: [{ id: 'lc-receitas', name: 'Minhas receitas', kind: 'receita' }] });
  assert.equal(renamed.listCategories[0].name, 'Minhas receitas');
});

// ---------- E6: Listas e Preços integrados (M43) ----------

test('E6: item de lista de compras vira produto na categoria da lista e usa o menor preço', () => {
  let d = seedCategories(emptyData());
  const l = newList('Roupas do verão', 'lc-roupas');
  d = { ...d, lists: [l] };
  d = addShopItem(l.id, 'camiseta', null)(d);
  const p = d.products.find((x) => x.name === 'Camiseta');
  assert.equal(p?.categoryId, 'lc-roupas');
  assert.equal(d.lists[0].items[0].productId, p!.id);
  assert.equal(d.lists[0].items[0].price, null);
  d = addPrice({ storeName: 'Renner', productId: p!.id, price: 49.9, categoryId: 'lc-roupas' })(d);
  d = addPrice({ storeName: 'C&A', productId: p!.id, price: 39.9, categoryId: 'lc-roupas' })(d);
  assert.deepEqual(cheapest(d, p!.id), { price: 39.9, store: 'C&A' });
  d = addShopItem(l.id, 'Camiseta', null)(d);
  assert.equal(d.products.filter((x) => x.categoryId === 'lc-roupas').length, 1);
  assert.equal(d.lists[0].items[1].price, 39.9);
  assert.equal(d.lists[0].items[1].store, 'C&A');
  // valor digitado vale mais que o anotado
  d = addShopItem(l.id, 'Camiseta', 55)(d);
  assert.equal(d.lists[0].items[2].price, 55);
  // mesmo nome em outra categoria é outro produto
  const r = ensureCategoryProduct(d, 'Camiseta', 'lc-casa');
  assert.notEqual(r.product.id, p!.id);
  assert.equal(r.product.categoryId, 'lc-casa');
});

test('E6: itens antigos de listas de compras ganham produto na primeira abertura', () => {
  const l: UserList = { ...newList('Casa nova', 'lc-casa'), items: [newItem({ text: 'Toalha', price: 30 })] };
  const d = normalize({ version: 2, lists: [l] });
  const it = d.lists[0].items[0];
  const p = d.products.find((x) => x.id === it.productId);
  assert.equal(p?.name, 'Toalha');
  assert.equal(p?.categoryId, 'lc-casa');
});

test('E6: lançar compras liga despesa e compra, e anota o preço da loja', () => {
  let d = seedCategories(emptyData());
  const l = newList('Roupas', 'lc-roupas');
  d = { ...d, lists: [l] };
  d = addShopItem(l.id, 'Tênis', 300)(d);
  d = addShopItem(l.id, 'Meia', 20)(d);
  d = { ...d, lists: d.lists.map((x) => ({ ...x, items: x.items.map((i, n) => ({ ...i, done: true, store: n === 0 ? 'Centauro' : '' })) })) };
  const cat = d.categories[0].id;
  d = launchBought(l.id, cat, TODAY)(d);
  assert.equal(d.expenses.length, 2);
  assert.ok(d.expenses.every((e) => e.listId === l.id));
  const pur = d.purchases[0];
  assert.deepEqual([...pur.expenseIds].sort(), d.expenses.map((e) => e.id).sort());
  assert.equal(pur.store, 'Centauro');
  const tenis = d.products.find((p) => p.name === 'Tênis')!;
  assert.equal(cheapest(d, tenis.id)?.store, 'Centauro');
  assert.equal(d.stores.find((s) => s.name === 'Centauro')?.categoryId, 'lc-roupas');
  const row = purchaseHistory(d)[0];
  assert.equal(row.expenseIds.length, 2);
  // despesa excluída some do atalho
  d = { ...d, expenses: d.expenses.slice(1) };
  assert.equal(purchaseHistory(d)[0].expenseIds.length, 1);
});

test('E6: concluir o mercado liga a despesa; compra antiga acha a despesa pela data e valor', () => {
  let d = seedCategories(emptyData());
  const l = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [l] };
  d = addItemFromText(l.id, 'arroz')(d);
  d = toggleItem(l.id, d.lists[0].items[0].id)(d);
  d = finishShopping(l.id, { total: 50, storeName: 'Assaí', categoryId: d.categories[0].id, reset: false }, TODAY)(d);
  assert.equal(d.expenses[0].listId, l.id);
  assert.deepEqual(d.purchases[0].expenseIds, [d.expenses[0].id]);
  // compra salva antes do E6 (sem expenseIds)
  const old = normalize({ ...d, purchases: d.purchases.map(({ expenseIds: _x, ...p }) => p) });
  assert.deepEqual(old.purchases[0].expenseIds, []);
  assert.deepEqual(purchaseHistory(old)[0].expenseIds, [d.expenses[0].id]);
  assert.equal(normalize({ ...d }).expenses[0].listId, l.id);
});

test('M59 c: concluir compra no débito desconta da conta escolhida', async () => {
  const { accountBalance } = await import('./accounts.ts');
  const acc = { id: 'nu', name: 'Nubank', color: '#000', kind: 'banco' as const, startBalance: 500, startDate: '2026-01-01', createdAt: '' };
  let d: AppData = { ...emptyData(), accounts: [acc], categories: [{ id: 'cat', name: 'Mercado', icon: 'tag', color: '#000' }] };
  const l = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [l] };
  d = finishShopping(l.id, { total: 80, storeName: 'Assaí', categoryId: 'cat', reset: true, accountId: 'nu' }, '2026-12-08')(d);
  assert.equal(d.expenses[0].method, 'debito');
  assert.equal(accountBalance(d, acc), 420);
});

test('M25: avisa preço 3 vezes acima ou abaixo do normal, com 2 ou mais anteriores', () => {
  let d = seedCategories(emptyData());
  const add = (price: number, size = 1, sizeUnit: 'L' | 'ml' | 'un' = 'L') => {
    d = addPrice({ storeName: 'Assaí', productName: 'Leite', unit: 'L', size, sizeUnit, price })(d);
  };
  add(4.49);
  const id = d.products[0].id;
  const L = { size: 1, sizeUnit: 'L' as const };
  assert.equal(oddPrice(d, id, L, 4490), null, 'um preço só ainda não diz o normal');
  add(4.49);
  assert.deepEqual(oddPrice(d, id, L, 4490), { normal: 4.49, high: true });
  assert.deepEqual(oddPrice(d, id, L, 0.45), { normal: 4.49, high: false });
  assert.equal(oddPrice(d, id, L, 13.4), null);
  assert.ok(oddPrice(d, id, L, 13.47), '3 vezes certinho já avisa');
  assert.equal(oddPrice(d, id, L, 1.6), null);
  assert.deepEqual(oddPrice(d, id, { size: 500, sizeUnit: 'ml' }, 449), { normal: 2.25, high: true }, 'o normal vem no tamanho digitado');
  assert.equal(oddPrice(d, id, { size: 12, sizeUnit: 'un' }, 449), null, 'não compara litro com unidade');
  assert.equal(oddPrice(d, id, L, null), null);
  assert.equal(oddPrice(d, undefined, L, 10), null);
  add(4490); // um erro antigo não vira o normal
  assert.deepEqual(oddPrice(d, id, L, 4490), { normal: 4.49, high: true });
  assert.deepEqual(oddPrice(d, id, L, 4490, d.prices[2].id), { normal: 4.49, high: true }, 'ao corrigir, o próprio preço não conta');
  assert.equal(oddPrice({ ...d, prices: d.prices.slice(1) }, id, L, 4.49, d.prices[1].id), null);
});

// ---------- E79 (sessão 6): item da lista ligado ao produto de Preços ----------

/** Uma lista de mercado com os textos adicionados, em cima dos preços de exemplo. */
function withList(texts: string[], more: Parameters<typeof addPrice>[0][] = []): { d: AppData; l: UserList } {
  let d = withPrices();
  for (const p of more) d = addPrice(p)(d);
  const l = newList('Mercado', 'lc-mercado');
  d = { ...d, lists: [l] };
  for (const t of texts) d = addItemFromText(l.id, t)(d);
  return { d, l: d.lists[0] };
}
const nameOf = (d: AppData, i: ListItem) => d.products.find((p) => p.id === i.productId)?.name;
const INTEGRAL = { storeName: 'Assaí', productName: 'Arroz integral', aisle: 'Mercearia', unit: 'kg' as const, brand: 'Camil', size: 1, sizeUnit: 'kg' as const, price: 8.9 };
const CONDENSADO = { storeName: 'Assaí', productName: 'Leite condensado', aisle: 'Mercearia', unit: 'kg' as const, brand: 'Moça', size: 395, sizeUnit: 'g' as const, price: 7.5 };

test('E79: o tamanho no fim do texto é lido ("arroz 5 kg", "leite 1L", "2 arroz 5 kg")', () => {
  assert.deepEqual(parseItemText('arroz 5 kg'), { qty: null, unit: '', text: 'Arroz', size: { size: 5, sizeUnit: 'kg' } });
  assert.deepEqual(parseItemText('leite 1L').size, { size: 1, sizeUnit: 'L' });
  assert.deepEqual(parseItemText('2 arroz 5 kg'), { qty: 2, unit: 'un', text: 'Arroz', size: { size: 5, sizeUnit: 'kg' } });
  for (const t of ['Álcool 70%', 'Pizza 4 queijos', 'Vitamina B12']) assert.deepEqual(parseItemText(t), { qty: null, unit: '', text: t });
});

test('E79: com um produto só, liga sozinho e usa o preço do pacote', () => {
  const { d, l } = withList(['arroz 5 kg', 'arroz', 'arroz branco 5kg', '2 arroz 5 kg', 'leite 1 L']);
  assert.deepEqual(l.items.map((i) => nameOf(d, i)), ['Arroz branco', 'Arroz branco', 'Arroz branco', 'Arroz branco', 'leite integral']);
  assert.deepEqual(l.items.map(amountText), ['5 kg', '', '5 kg', '2 un de 5 kg', '1 L']);
  assert.equal(l.items[0].aisle, 'Mercearia');
  // 24,90 + 24,90 + 24,90 + 2 × 24,90 + 4,59
  assert.equal(marketEstimate(d, l).combo, 129.09);
  assert.equal(d.products.length, 3, 'nenhum produto repetido em Preços');
  assert.equal(autoLinked(d, l.id, l.items[0].id)?.name, 'Arroz branco');
  assert.equal(autoLinked(d, l.id, withList(['arroz branco']).l.items[0].id), null);
});

test('E79: dois possíveis ou um parente distante: pergunta, não liga', () => {
  const two = withList(['arroz 5 kg'], [INTEGRAL]);
  assert.deepEqual(pendingLink(two.d, two.l.items[0]).map((p) => p.name), ['Arroz branco', 'Arroz integral']);
  assert.equal(marketEstimate(two.d, two.l).combo, 0);
  // Só Leite condensado com preço: "leite" não vira condensado sozinho; "leite 1 L" nem de longe.
  let d = addPrice(CONDENSADO)(seedCategories(emptyData()));
  const l = newList('M', 'lc-mercado');
  d = addItemFromText(l.id, 'leite 1 L')(addItemFromText(l.id, 'leite')({ ...d, lists: [l] }));
  for (const i of d.lists[0].items) {
    assert.equal(nameOf(d, i), 'Leite');
    assert.deepEqual(pendingLink(d, i).map((p) => p.name), ['Leite condensado']);
  }
  // Nome que já é um produto do catálogo não procura parente de outro corredor.
  assert.deepEqual(pendingLink(...(((x) => [x.d, x.l.items[0]]) (withList(['batata'], [{ ...INTEGRAL, productName: 'Batata frita congelada', aisle: 'Congelados' }])) as [AppData, ListItem])), []);
});

test('E79: responder "Qual é?" liga, e a resposta vale para as próximas vezes', () => {
  const { d, l } = withList(['arroz 5 kg'], [INTEGRAL]);
  const branco = d.products.find((p) => p.name === 'Arroz branco')!;
  let e = chooseProduct(l.id, l.items[0].id, branco.id)(d);
  const it = e.lists[0].items[0];
  assert.deepEqual([it.text, it.productId, it.pack, it.asked], ['Arroz', branco.id, { size: 5, sizeUnit: 'kg' }, true]);
  assert.equal(marketEstimate(e, e.lists[0]).combo, 24.9);
  assert.equal(e.products.some((p) => p.name === 'Arroz'), false, 'o "Arroz" sem preço que a lista criou sai');
  e = addItemFromText(l.id, 'arroz')(e);
  assert.equal(nameOf(e, e.lists[0].items[1]), 'Arroz branco');
  assert.equal(autoLinked(e, l.id, e.lists[0].items[1].id), null, 'já respondeu: sem aviso');
  // Desfazer devolve o item e o produto.
  const back = undoChoose(l.id, l.items[0], d.products.find((p) => p.name === 'Arroz'))(chooseProduct(l.id, l.items[0].id, branco.id)(d));
  assert.deepEqual(back.lists, d.lists);
  assert.deepEqual(back.products, d.products);
});

test('E79: Nenhum (ou Desfazer a ligação) não pergunta nem liga de novo', () => {
  const { d, l } = withList(['arroz 5 kg']);
  let e = chooseProduct(l.id, l.items[0].id, null)(d);
  assert.deepEqual([nameOf(e, e.lists[0].items[0]), e.lists[0].items[0].pack], ['Arroz', null]);
  assert.deepEqual(pendingLink(e, e.lists[0].items[0]), []);
  e = addItemFromText(l.id, 'arroz')(e);
  assert.equal(nameOf(e, e.lists[0].items[1]), 'Arroz');
  assert.deepEqual(pendingLink(e, e.lists[0].items[1]), []);
  // Produto que nasceu "Arroz" e foi renomeado: recusar cria outro, em vez de voltar para ele.
  let r: AppData = { ...d, products: d.products.map((p) => (p.name === 'Arroz branco' ? { ...p, id: 'prod-arroz' } : p)), variants: d.variants.map((v) => (v.productId === l.items[0].productId ? { ...v, productId: 'prod-arroz' } : v)), lists: [{ ...l, items: [{ ...l.items[0], productId: 'prod-arroz' }] }] };
  r = chooseProduct(l.id, l.items[0].id, null)(r);
  assert.equal(nameOf(r, r.lists[0].items[0]), 'Arroz');
});

test('E79: item antigo "Arroz 5 kg" não muda sozinho; só ganha a sugestão', () => {
  const l = { ...newList('M', 'lc-mercado'), items: [newItem({ id: 'i', text: 'Arroz 5 kg', aisle: 'Outros' })] };
  const { asked: _, ...old } = l.items[0];
  const d = normalize({ ...withPrices(), lists: [{ ...l, items: [old] }] });
  const it = d.lists[0].items[0];
  assert.deepEqual([it.text, it.asked, nameOf(d, it)], ['Arroz 5 kg', false, 'Arroz 5 kg']);
  assert.deepEqual(pendingLink(d, it).map((p) => p.name), ['Arroz branco']);
  const e = chooseProduct(l.id, 'i', pendingLink(d, it)[0].id)(d);
  const now = e.lists[0].items[0];
  assert.deepEqual([now.text, amountText(now), now.aisle, nameOf(e, now)], ['Arroz', '5 kg', 'Mercearia', 'Arroz branco']);
  assert.equal(e.products.some((p) => p.name === 'Arroz 5 kg'), false);
  // Comprado ou com preço próprio: nada a perguntar.
  assert.deepEqual(pendingLink(d, { ...it, done: true }), []);
});

test('E79: pacote por unidade e produto com número no nome', () => {
  const { d, l } = withList(['ovos 12 un', 'morango 250 g', 'coca-cola 2 l'], [
    { storeName: 'Assaí', productName: 'Ovos', aisle: 'Hortifrúti', unit: 'un', size: 12, sizeUnit: 'un', price: 12 },
    { storeName: 'Assaí', productName: 'Morango', aisle: 'Hortifrúti', unit: 'un', size: 1, sizeUnit: 'un', price: 9 },
    { storeName: 'Assaí', productName: 'Coca-cola 2 L', aisle: 'Bebidas', unit: 'L', size: 2, sizeUnit: 'L', price: 10 },
  ]);
  assert.deepEqual(l.items.map((i) => [i.text, amountText(i)]), [['Ovos', '12 un'], ['Morango', '250 g'], ['Coca-cola 2 l', '']]);
  // 12 ovos = 1 caixa (e não 12); 250 g de morango = 1 bandeja (e não 250).
  assert.equal(marketEstimate(d, l).combo, 31);
  assert.equal(packCount(l.items[1], d.products.find((p) => p.name === 'Morango'), { size: 1, sizeUnit: 'un' }), 1);
});

test('E79: ingrediente da receita e item da dieta seguem a mesma ligação', () => {
  const { d, l } = withList([]);
  const rec = { ...newList('Risoto', 'lc-receitas'), items: [newItem({ id: 'a', text: 'Arroz', qty: 500, unit: 'g' }), newItem({ id: 'b', text: 'Açafrão', qty: 1, unit: 'colher' })] };
  let e = sendIngredients(rec.id, l.id, ['a', 'b'])({ ...d, lists: [...d.lists, rec] });
  assert.deepEqual(e.lists[0].items.map((i) => [nameOf(e, i), i.aisle]), [['Arroz branco', 'Mercearia'], ['Açafrão', 'Receita: Risoto']]);
  // Quem manda a quantidade pronta (dieta) mantém o texto como veio.
  e = addItemFromText(l.id, 'Iogurte 170 g', { qty: 2, unit: 'un' })(e);
  assert.deepEqual([e.lists[0].items[2].text, amountText(e.lists[0].items[2])], ['Iogurte 170 g', '2 un']);
});
