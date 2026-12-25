import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COURSES, LOOSE, NB_ICONS, catId, coverOf, nbChips, nbShelves, removeNbCat, renameNbCat, sameCat, setNbItems } from './notebooks.ts';
import { newNotebook, normalizeStudy } from './estudos.ts';
import type { StudyNotebook } from './types.ts';

const mk = (id: string, day: number, extra: Partial<StudyNotebook> = {}): StudyNotebook => ({ ...newNotebook(id, null, null, `2026-12-${String(day).padStart(2, '0')}T10:00:00.000Z`), id, ...extra });

test('dados antigos: sem categoria, sem cor e com o ícone de caderno', () => {
  const s = normalizeStudy({ notebooks: [{ id: 'n', name: 'Antigo' }] });
  assert.deepEqual([s.nbCats, s.nbShut], [[], []]);
  assert.deepEqual([s.notebooks[0].cat, s.notebooks[0].color, s.notebooks[0].icon], ['', '', '']);
  assert.deepEqual(coverOf(s.notebooks[0]), { hex: null, icon: 'notebook' });
});

test('normalize guarda a capa boa e corrige a ruim', () => {
  const s = normalizeStudy({ nbCats: [' Idiomas ', 'Idiomas', 3, ''], nbShut: ['livres', 'livres'], notebooks: [{ id: 'a', cat: ' Idiomas ', color: 'azul', icon: 'globe' }, { id: 'b', cat: 7, color: '#fff', icon: 'xpto' }] });
  assert.deepEqual([s.nbCats, s.nbShut], [['Idiomas'], ['livres']]);
  assert.deepEqual(coverOf(s.notebooks[0]), { hex: '#3b82f6', icon: 'globe' });
  assert.equal(s.notebooks[0].cat, 'Idiomas');
  assert.deepEqual([s.notebooks[1].cat, s.notebooks[1].color, s.notebooks[1].icon], ['', '', '']);
  assert.deepEqual(normalizeStudy(JSON.parse(JSON.stringify(s))).notebooks, s.notebooks);
});

test('ícones da capa sem repetição', () => {
  assert.equal(new Set(NB_ICONS.map((i) => i.id)).size, NB_ICONS.length);
  assert.equal(new Set(NB_ICONS.map((i) => i.name)).size, NB_ICONS.length);
});

test('prateleiras: ordem das categorias, sem categoria e, por último, os cursos', () => {
  const list = [mk('velho', 1, { cat: 'Idiomas' }), mk('novo', 9, { cat: 'Idiomas' }), mk('solto', 2), mk('pk-sql-nb', 3), mk('orfa', 4, { cat: 'Apagada' }), mk('pk-en-nb', 5, { cat: 'Idiomas' })];
  const s = nbShelves(list, ['Trabalho', 'Idiomas'], [LOOSE]);
  assert.deepEqual(s.map((x) => [x.name, x.open, x.items.map((n) => n.id)]), [
    ['Trabalho', true, []],
    ['Idiomas', true, ['novo', 'pk-en-nb', 'velho']],
    ['Sem categoria', false, ['orfa', 'solto']],
    ['Dos cursos', true, ['pk-sql-nb']],
  ]);
  // Com filtro: só a escolhida, aberta mesmo se estava recolhida.
  assert.deepEqual(nbShelves(list, ['Trabalho', 'Idiomas'], [LOOSE], LOOSE).map((x) => [x.id, x.open]), [[LOOSE, true]]);
});

test('fichas: só prateleiras com notebook, e nenhuma quando não há o que separar', () => {
  assert.deepEqual(nbChips(nbShelves([mk('a', 1)], [])), []);
  assert.deepEqual(nbChips(nbShelves([mk('a', 1)], ['Vazia'])), []);
  const c = nbChips(nbShelves([mk('a', 1, { cat: 'todos' }), mk('b', 1), mk('pk-x-nb', 1)], ['todos', 'Vazia']));
  assert.deepEqual(c.map((x) => [x.value, x.count]), [['todos', 3], [catId('todos'), 1], [LOOSE, 1], [COURSES, 1]]);
  assert.equal(new Set(c.map((x) => x.value)).size, c.length);
});

test('categorias: renomear, excluir e pôr ou tirar notebooks', () => {
  const st = { notebooks: [mk('a', 1, { cat: 'Idiomas' }), mk('b', 1)], nbCats: ['Idiomas', 'Arte'], nbShut: [catId('Idiomas'), LOOSE] };
  const r = renameNbCat(st, 'Idiomas', ' Línguas ');
  assert.deepEqual([r.notebooks[0].cat, r.nbCats, r.nbShut], ['Línguas', ['Línguas', 'Arte'], [catId('Línguas'), LOOSE]]);
  assert.deepEqual(renameNbCat(st, 'Idiomas', 'arte').nbCats, st.nbCats);
  assert.deepEqual(renameNbCat(st, 'Idiomas', 'IDIOMAS').nbCats, ['IDIOMAS', 'Arte']);
  const d = removeNbCat(st, 'Idiomas');
  assert.deepEqual([d.notebooks[0].cat, d.nbCats, d.nbShut], ['', ['Arte'], [LOOSE]]);
  const m = setNbItems(st.notebooks, 'Arte', ['b']);
  assert.deepEqual(m.map((n) => n.cat ?? ''), ['Idiomas', 'Arte']);
  assert.deepEqual(setNbItems(m, 'Idiomas', ['b']).map((n) => n.cat), ['', 'Idiomas']);
  assert.equal(m[1].updatedAt, st.notebooks[1].updatedAt);
  assert.equal(sameCat(['Idiomas'], ' idiomas '), 'Idiomas');
  assert.equal(sameCat(['Idiomas'], ' Arte '), 'Arte');
});
