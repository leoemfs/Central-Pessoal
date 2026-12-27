import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyStudy, newNotebook, normalizeStudy } from './estudos.ts';
import { newSlot } from './cronograma.ts';
import { addReason, addWish, editWish, findWish, patchWish, removeReason, removeWish, renameReason, WISH_IDEAS, wishBadge, wishBook, wishChips, wishIdeas, wishLine, wishLists, wishUrl, type WishForm } from './queroAprender.ts';
import { mergeStudyFile, studyCounts } from './estudosArquivo.ts';
import type { StudyData } from './types.ts';

const NOW = '2026-12-27T10:00:00.000Z';
const TODAY = '2026-12-27';
const form = (p: Partial<WishForm>): WishForm => ({ title: '', cat: 'Curiosidade', why: '', book: '', url: '', ...p });
const add = (s: StudyData, id: string, p: Partial<WishForm>) => addWish(s, form(p), id, NOW);

test('dados antigos: começa sem temas, com os três motivos; lista vazia de motivos continua vazia', () => {
  const s = normalizeStudy({});
  assert.deepEqual(s.wishes, []);
  assert.deepEqual(s.wishCats, ['Curiosidade', 'Profissional', 'Pessoal']);
  assert.deepEqual(normalizeStudy({ wishCats: [] }).wishCats, []);
  const [w] = normalizeStudy({ wishes: [{ id: 'a', title: ' ', notebookId: 3 }, 'lixo', { title: 'sem id' }] }).wishes;
  assert.deepEqual({ ...w, createdAt: '' }, { id: 'a', title: 'Tema', cat: '', why: '', book: '', url: '', notebookId: null, doneAt: null, createdAt: '' });
  const full = add(emptyStudy(), 'x', { title: 'Vendas', cat: 'Profissional' });
  assert.deepEqual(normalizeStudy(JSON.parse(JSON.stringify(full))).wishes, full.wishes);
});

test('guardar: só o nome é preciso, não repete tema e cria o motivo novo', () => {
  let s = add(emptyStudy(), '1', { title: ' Geopolítica ', url: 'youtube.com/x' });
  assert.equal(s.wishes[0].title, 'Geopolítica');
  assert.equal(s.wishes[0].url, 'https://youtube.com/x');
  assert.equal(add(s, '2', { title: 'geopolitica' }), s);
  assert.equal(add(s, '2', { title: '  ' }), s);
  s = add(s, '3', { title: 'Violão', cat: 'Lazer' });
  assert.deepEqual(s.wishCats, ['Curiosidade', 'Profissional', 'Pessoal', 'Lazer']);
  assert.deepEqual(s.wishes.map((w) => w.id), ['3', '1']);
  assert.equal(add(s, '4', { title: 'Xadrez', cat: 'lazer' }).wishes[0].cat, 'Lazer');
  assert.equal(findWish(s, 'violao', '3'), undefined);
  assert.equal(add(add(s, '5', { title: 'C++' }), '6', { title: 'C#' }).wishes.length, 4);
});

test('link: completa o endereço e não mexe no que não é site', () => {
  assert.equal(wishUrl(' https://a.com '), 'https://a.com');
  assert.equal(wishUrl('a.com/b'), 'https://a.com/b');
  assert.equal(wishUrl('javascript:alert(1).com'), 'javascript:alert(1).com');
  assert.equal(wishUrl(''), '');
});

test('fichas e lista: contam só o que falta aprender', () => {
  let s = add(add(add(emptyStudy(), '1', { title: 'A' }), '2', { title: 'B' }), '3', { title: 'C', cat: 'Pessoal' });
  s = patchWish(s, '2', { doneAt: TODAY });
  assert.deepEqual(wishChips(s), [{ value: 'todos', count: 2 }, { value: 'Curiosidade', count: 1 }, { value: 'Profissional', count: 0 }, { value: 'Pessoal', count: 1 }]);
  assert.deepEqual(wishLists(s, 'todos').open.map((w) => w.id), ['3', '1']);
  assert.deepEqual(wishLists(s, 'Curiosidade').done.map((w) => w.id), ['2']);
  assert.equal(removeWish(s, '1').wishes.length, 2);
});

test('selo: curso, notebook ou horário na Semana; some quando o notebook é excluído', () => {
  let s = add(emptyStudy(), '1', { title: 'IA' });
  const badge = (x: StudyData) => wishBadge(x, x.wishes[0], TODAY);
  assert.equal(badge(s), '');
  const slot = newSlot({ date: '2026-12-28', time: '19:00', minutes: 30, title: 'IA' });
  s = { ...s, schedule: { ...s.schedule, slots: [slot] } };
  assert.equal(badge(s), 'Na Semana');
  assert.equal(wishBadge(s, s.wishes[0], '2026-12-29'), '');
  const nb = newNotebook('IA', null, null, NOW);
  s = patchWish({ ...s, notebooks: [nb] }, '1', { notebookId: nb.id });
  assert.equal(badge(s), 'Notebook');
  assert.equal(badge({ ...s, notebooks: [], schedule: { ...s.schedule, slots: [] } }), '');
  const pack = (name: string) => ({ ...s, packs: [{ id: 'p', name, importedAt: NOW, parts: 1, project: null }] }) as StudyData;
  assert.equal(badge(pack('História do Brasil')), 'Notebook');
  assert.equal(badge(pack('IA do zero')), 'Curso');
});

test('livro indicado: acha na estante, com ou sem subtítulo', () => {
  const books = [{ id: 'b', title: 'O gene: uma história íntima' }] as StudyData['books'];
  assert.equal(wishBook({ books }, { book: 'O gene' })?.id, 'b');
  assert.equal(wishBook({ books }, { book: 'O ge' }), undefined);
  assert.equal(wishBook({ books }, { book: '' }), undefined);
  assert.equal(wishLine({ book: 'O gene', why: 'x' }), 'Livro: O gene');
  assert.equal(wishLine({ book: '', why: 'x' }), 'x');
});

test('motivos: criar, renomear (junta com o que já existe) e apagar sem perder tema', () => {
  let s = add(add(emptyStudy(), '1', { title: 'A' }), '2', { title: 'B', cat: 'Pessoal' });
  assert.equal(addReason(s, 'curiosidade'), s);
  assert.deepEqual(addReason(s, 'Lazer').wishCats.at(-1), 'Lazer');
  assert.equal(renameReason(s, 'Pessoal', ' '), s);
  assert.equal(renameReason(s, 'Pessoal', 'pessoal').wishCats[2], 'pessoal');
  s = renameReason(s, 'Pessoal', 'curiosidade');
  assert.deepEqual(s.wishCats, ['Curiosidade', 'Profissional']);
  assert.ok(s.wishes.every((w) => w.cat === 'Curiosidade'));
  s = removeReason(s, 'Curiosidade');
  assert.deepEqual([s.wishCats, s.wishes.map((w) => w.cat)], [['Profissional'], ['', '']]);
});

test('editar: troca os campos e não deixa o nome vazio', () => {
  const s = editWish(add(emptyStudy(), '1', { title: 'A' }), '1', form({ title: ' ', cat: 'Trabalho', why: 'porque sim' }));
  assert.deepEqual([s.wishes[0].title, s.wishes[0].cat, s.wishes[0].why, s.wishCats.at(-1)], ['A', 'Trabalho', 'porque sim', 'Trabalho']);
});

test('sugestões: os 5 temas somem conforme são guardados e usam os motivos iniciais', () => {
  assert.equal(wishIdeas(emptyStudy()).length, 5);
  assert.ok(WISH_IDEAS.every((i) => emptyStudy().wishCats.includes(i.cat)));
  const s = WISH_IDEAS.reduce((x, i, n) => addWish(x, i, String(n), NOW), emptyStudy());
  assert.equal(s.wishes.length, 5);
  assert.equal(wishIdeas(s).length, 0);
});

test('arquivo de Estudos: os temas e os motivos dos dois lados se juntam', () => {
  const here = add(emptyStudy(), '1', { title: 'A' });
  const there = patchWish(add(emptyStudy(), '2', { title: 'B', cat: 'Lazer' }), '2', { notebookId: 'nao-existe' });
  const r = mergeStudyFile({ study: here, stamps: {}, deleted: {} }, { study: there, stamps: {}, at: null, backup: false });
  assert.deepEqual(r.study.wishes.map((w) => w.title).sort(), ['A', 'B']);
  assert.equal(r.study.wishes.find((w) => w.id === '2')?.notebookId, null);
  assert.ok(r.study.wishCats.includes('Lazer'));
  assert.equal(r.added.wishes, 1);
  assert.equal(studyCounts(r.study).wishes, 2);
});
