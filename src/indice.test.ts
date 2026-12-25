import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentHeading, docHeadings, INDEX_ALL, indexRows } from './indice.ts';
import { newPage } from './estudos.ts';
import { normalize } from './data.ts';
import type { RichNode, StudyPage } from './types.ts';

const t = (text: string): RichNode => ({ type: 'text', text });
const h = (level: number, ...c: RichNode[]): RichNode => ({ type: 'heading', attrs: { level }, content: c });
const p = (id: string, parentId: string | null = null): StudyPage => ({ ...newPage(id, null, parentId, ''), id });

test('títulos na ordem do texto, sem os vazios, e repetidos contam separado', () => {
  const doc: RichNode = { type: 'doc', content: [h(1, t('Verbo '), { type: 'text', text: 'to be', marks: [{ type: 'bold' }] }), { type: 'paragraph', content: [t('x')] }, h(2, t('Uso')), h(2), h(3, t('  ')), h(3, t('Exemplo')), h(2, t('Uso'))] };
  assert.deepEqual(docHeadings(doc), [{ text: 'Verbo to be', depth: 0 }, { text: 'Uso', depth: 1 }, { text: 'Exemplo', depth: 2 }, { text: 'Uso', depth: 1 }]);
});

test('títulos dentro de alternante e de lista entram; o recuo parte do maior título usado', () => {
  const doc: RichNode = {
    type: 'doc',
    content: [
      { type: 'details', attrs: { open: false }, content: [{ type: 'detailsSummary', content: [t('Abrir')] }, { type: 'detailsContent', content: [h(3, t('Escondido'))] }] },
      { type: 'blockquote', content: [h(2, t('Uma'), { type: 'hardBreak' }, t('linha'))] },
    ],
  };
  assert.deepEqual(docHeadings(doc), [{ text: 'Escondido', depth: 1 }, { text: 'Uma linha', depth: 0 }]);
});

test('página sem títulos ou sem texto', () => {
  assert.deepEqual(docHeadings({ type: 'doc', content: [{ type: 'paragraph' }] }), []);
  assert.deepEqual(docHeadings(undefined), []);
});

test('páginas: notebook pequeno mostra tudo, na ordem de leitura', () => {
  const nb = { pages: [p('a'), p('b'), p('a1', 'a'), p('a2', 'a')] };
  assert.deepEqual(indexRows(nb, 'b').map((r) => [r.page.id, r.depth, r.hidden]), [['a', 0, 0], ['a1', 1, 0], ['a2', 1, 0], ['b', 0, 0]]);
});

test('páginas: curso grande abre só a trilha onde a pessoa está', () => {
  const pages = ['t1', 't2'].flatMap((x) => [p(x), ...Array.from({ length: INDEX_ALL }, (_, i) => p(`${x}-${i}`, x))]);
  for (const id of ['t2', 't2-3']) {
    const r = indexRows({ pages }, id);
    assert.deepEqual([r[0].page.id, r[0].hidden, r[1].page.id, r[1].hidden, r.length], ['t1', INDEX_ALL, 't2', 0, 2 + INDEX_ALL]);
  }
});

test('onde estou: o último título que passou da linha, pulando os escondidos', () => {
  assert.equal(currentHeading([200, 500], 80), -1);
  assert.equal(currentHeading([-300, 60, null, 400], 80), 1);
  assert.equal(currentHeading([-900, null, -20], 80), 2);
  assert.equal(currentHeading([], 80), -1);
});

test('a escolha de recolher o índice fica guardada; dados antigos começam com ele aberto', () => {
  assert.equal(normalize({}).settings.nbIndexOff, false);
  assert.equal(normalize({ settings: { nbIndexOff: true } }).settings.nbIndexOff, true);
  assert.equal(normalize({ settings: { nbIndexOff: 'sim' } }).settings.nbIndexOff, false);
});
