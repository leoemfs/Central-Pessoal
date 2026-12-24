import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addEpisode, addWatch, findLink, initials, linkName, nameFromTitle, newWatch, normWatch, readShared, saveWatch, stopText, watchCounts, watchOf, watchSections, wheresOf, WATCH_CAT, WATCH_LIST } from './assistir.ts';
import { addToList } from './listWidgets.ts';
import { priceCategories, toggleItem, uncheckAll } from './lists.ts';
import { emptyData, normalize } from './data.ts';

const base = () => ({ ...emptyData(), lists: [], listCategories: emptyData().listCategories.filter((c) => c.kind !== 'assistir') });
const T = '2026-12-24';

test('primeiro filme cria a categoria e a lista; o segundo usa as mesmas', () => {
  let d = addWatch(null, ' Duna ', newWatch({ where: 'HBO Max' }), 'a', T)(base());
  d = addWatch(null, 'The Bear', newWatch({ type: 'serie', status: 'vendo', season: 3, episode: 4, where: 'Disney+' }), 'b', T)(d);
  assert.equal(d.listCategories.filter((c) => c.kind === 'assistir').length, 1);
  assert.equal(d.lists.length, 1);
  assert.equal(d.lists[0].id, WATCH_LIST);
  assert.equal(d.lists[0].categoryId, WATCH_CAT);
  assert.deepEqual(d.lists[0].items.map((i) => i.text), ['Duna', 'The Bear']);
  assert.deepEqual(watchCounts(d.lists[0]), { todas: 2, quero: 1, vendo: 1, visto: 0 });
  assert.equal(watchCounts(d.lists[0], 'Disney+').todas, 1);
  assert.deepEqual(watchSections(d.lists[0], { status: 'todas', where: '' }).map((s) => s.status), ['vendo', 'quero']);
  assert.equal(wheresOf(d.lists[0]).length, 2);
  assert.ok(!priceCategories(d).some((c) => c.kind === 'assistir'));
});

test('visto ganha a data e marca o item; voltar atrás limpa', () => {
  let d = addWatch(null, 'Duna', newWatch(), 'a', T)(base());
  const get = () => d.lists[0].items[0];
  d = saveWatch(WATCH_LIST, 'a', 'Duna 2', newWatch({ status: 'visto', rating: 5 }), T)(d);
  assert.equal(get().text, 'Duna 2');
  assert.equal(get().done, true);
  assert.equal(get().watch?.seenAt, T);
  d = saveWatch(WATCH_LIST, 'a', '', newWatch({ status: 'visto', seenAt: '2026-01-02' }), T)(d);
  assert.equal(get().watch?.seenAt, '2026-01-02');
  d = toggleItem(WATCH_LIST, 'a')(d); // pelo widget do Início
  assert.deepEqual([get().done, get().watch?.status, get().watch?.seenAt], [false, 'quero', null]);
  d = toggleItem(WATCH_LIST, 'a')(d);
  assert.equal(get().watch?.status, 'visto');
  d = uncheckAll(WATCH_LIST)(d);
  assert.equal(get().watch?.status, 'quero');
});

test('+1 ep segue de onde parou e tira do Quero ver', () => {
  let d = addWatch(null, 'Severance', newWatch({ type: 'serie' }), 's', T)(base());
  d = addEpisode(WATCH_LIST, 's')(d);
  assert.equal(stopText(watchOf(d.lists[0].items[0])), 'T1 · E1');
  assert.equal(d.lists[0].items[0].watch?.status, 'vendo');
  d = addEpisode(WATCH_LIST, 's')(d);
  assert.equal(stopText(watchOf(d.lists[0].items[0])), 'T1 · E2');
});

test('item criado por fora (voz, widget) vale como filme em Quero ver', () => {
  const d = addToList(addWatch(null, 'Duna', newWatch(), 'a', T)(base()), WATCH_LIST, 'anora', 'x');
  assert.equal(watchOf(d.lists[0].items[1]).status, 'quero');
});

test('normalize guarda os detalhes, conserta o que veio errado e deixa os outros itens sem nada', () => {
  const d = addWatch(null, 'Duna', newWatch({ link: 'https://youtu.be/abc', by: 'Ana', rating: 4 }), 'a', T)(base());
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).lists[0], d.lists[0]);
  assert.equal(normWatch(undefined), null);
  assert.deepEqual(normWatch({ type: 'x', rating: 9, season: -1, link: 'javascript:alert(1)' }), newWatch());
});

test('links: acha no meio do texto, completa o https e recusa o que não é link', () => {
  assert.equal(findLink('Olha isso https://www.instagram.com/reel/abc/?x=1 !'), 'https://www.instagram.com/reel/abc/?x=1');
  assert.equal(findLink('instagram.com/reel/abc'), 'https://instagram.com/reel/abc');
  assert.equal(findLink('javascript:alert(1)'), '');
  assert.equal(findLink('ver com a Ana'), '');
  assert.equal(linkName('https://vm.tiktok.com/x'), 'TikTok');
  assert.equal(linkName('https://m.youtube.com/watch?v=x'), 'YouTube');
});

test('Compartilhar: link no texto ou no link; nome só quando o título serve', () => {
  const q = (o: Record<string, string>) => `?${new URLSearchParams(o)}`;
  assert.equal(readShared(''), null);
  assert.equal(readShared('?outra=1'), null);
  assert.deepEqual(readShared(q({ texto: 'https://www.instagram.com/reel/abc/', titulo: 'Fulano no Instagram: "vejam"' })), { name: '', link: 'https://www.instagram.com/reel/abc/' });
  assert.deepEqual(readShared(q({ titulo: 'Duna: Parte Dois | Trailer Oficial', texto: 'https://youtu.be/abcdefghijk' })), { name: 'Duna: Parte Dois', link: 'https://youtu.be/abcdefghijk' });
  assert.deepEqual(readShared(q({ texto: 'Anora' })), { name: 'Anora', link: '' });
});

test('nome a partir do título do vídeo e iniciais', () => {
  assert.equal(nameFromTitle('Anora - Trailer Oficial Legendado'), 'Anora');
  assert.equal(nameFromTitle('The Bear (Official Trailer) HD'), 'The Bear');
  assert.equal(nameFromTitle('Dune: Part Two | Official Trailer 3'), 'Dune: Part Two');
  assert.equal(nameFromTitle('Trailer'), 'Trailer');
  assert.equal(initials('The Bear'), 'TB');
  assert.equal(initials('Duna'), 'DU');
  assert.equal(initials(''), '?');
});
