import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addCat, bookKind, bookPct, bookShelves, bookWhere, moveTo, newBook, normalizeBooks, removeCat, renameCat, resolvePath, statusChips, titleFromFile, toggleMark } from './livros.ts';
import { normalizeStudy } from './estudos.ts';

const NOW = '2026-12-16T10:00:00.000Z';
const mk = (id: string, extra: Partial<ReturnType<typeof newBook>> = {}) => ({ ...newBook({ id, title: id, kind: 'pdf', fileName: `${id}.pdf`, size: 1000 }, NOW), ...extra });

test('dados antigos ganham livros vazios', () => {
  const s = normalizeStudy({});
  assert.deepEqual(s.books, []);
  assert.deepEqual(s.bookCats, []);
  assert.deepEqual(s.bookShut, []);
});

test('normalizeBooks corrige campos ruins', () => {
  const [b] = normalizeBooks([{ id: 'a', kind: 'xyz', status: '??', pos: 99, total: 10, frac: 3, marks: [{ pos: 5 }, { pos: 2, label: 'x' }, 'lixo'] }, { sem: 'id' }]);
  assert.equal(b.kind, 'pdf');
  assert.equal(b.status, 'quero');
  assert.equal(b.pos, 9);
  assert.equal(b.frac, 1);
  assert.deepEqual(b.marks.map((m) => m.pos), [2, 5]);
});

test('tipo e título pelo nome do arquivo', () => {
  assert.equal(bookKind('Livro.PDF'), 'pdf');
  assert.equal(bookKind('a.epub'), 'epub');
  assert.equal(bookKind('a.docx'), null);
  assert.equal(titleFromFile('Habitos_Atomicos.epub'), 'Habitos Atomicos');
});

test('progresso e onde parou', () => {
  assert.equal(bookPct(mk('a')), 0);
  assert.equal(bookPct(mk('a', { pos: 49, total: 100 })), 50);
  assert.equal(bookPct(mk('a', { kind: 'epub', pos: 1, frac: 0.5, total: 10 })), 15);
  assert.equal(bookPct(mk('a', { status: 'lido' })), 100);
  assert.equal(bookWhere(mk('a', { pos: 11, total: 300 })), 'Página 12 de 300');
  assert.equal(bookWhere(mk('a', { kind: 'epub', pos: 2, total: 20 })), 'Capítulo 3 de 20');
});

test('mover: Quero ler vira Lendo e o fim marca Lido', () => {
  let r = moveTo(mk('a'), 0, 10, 0, NOW);
  assert.equal(r.book.status, 'quero');
  r = moveTo(r.book, 3, 10, 0, NOW);
  assert.equal(r.book.status, 'lendo');
  assert.equal(r.finished, false);
  r = moveTo(r.book, 9, 10, 0, NOW);
  assert.equal(r.book.status, 'lido');
  assert.equal(r.finished, true);
  assert.equal(moveTo(r.book, 9, 10, 0, NOW).finished, false);
  const e = moveTo(mk('b', { kind: 'epub', status: 'lendo' }), 4, 5, 0.5, NOW);
  assert.equal(e.book.status, 'lendo');
  assert.equal(moveTo(e.book, 4, 5, 0.97, NOW).finished, true);
});

test('marca de página põe e tira', () => {
  let b = toggleMark(mk('a'), 7, '', NOW);
  b = toggleMark(b, 2, '', NOW);
  assert.deepEqual(b.marks.map((m) => m.pos), [2, 7]);
  assert.deepEqual(toggleMark(b, 7).marks.map((m) => m.pos), [2]);
});

test('estante: prateleiras por categoria, Sem categoria por último, fichas com contagem', () => {
  const books = [mk('a', { cat: 'Ficção', status: 'lido' }), mk('b', { cat: 'Ficção', status: 'lendo' }), mk('c'), mk('d', { cat: 'Apagada' })];
  const s = bookShelves(books, ['Ficção', 'Trabalho'], 'todos', ['Trabalho']);
  assert.deepEqual(s.map((x) => [x.name, x.items.map((i) => i.id), x.open]), [['Ficção', ['b', 'a'], true], ['Trabalho', [], false], ['Sem categoria', ['c', 'd'], true]]);
  assert.deepEqual(bookShelves(books, ['Ficção', 'Trabalho'], 'lendo').map((x) => x.name), ['Ficção']);
  assert.equal(bookShelves([mk('x')], [])[0].name, 'Livros');
  assert.deepEqual(statusChips(books).map((c) => c.count), [4, 1, 2, 1]);
});

test('categorias: criar sem repetir, renomear leva os livros, excluir solta os livros', () => {
  assert.deepEqual(addCat(['Ficção'], ' ficção '), ['Ficção']);
  const st = { books: [mk('a', { cat: 'Ficção' })], bookCats: ['Ficção'], bookShut: ['Ficção'] };
  const r = renameCat(st, 'Ficção', 'Romances');
  assert.equal(r.books[0].cat, 'Romances');
  assert.deepEqual(r.bookShut, ['Romances']);
  const d = removeCat(r, 'Romances');
  assert.equal(d.books[0].cat, '');
  assert.deepEqual(d.bookCats, []);
});

test('EPUB: caminhos relativos', () => {
  assert.equal(resolvePath('OEBPS/content.opf', 'Text/c1.xhtml'), 'OEBPS/Text/c1.xhtml');
  assert.equal(resolvePath('OEBPS/Text/c1.xhtml', '../Images/a%20b.jpg'), 'OEBPS/Images/a b.jpg');
  assert.equal(resolvePath('content.opf', 'c1.xhtml#x'), 'c1.xhtml');
});
