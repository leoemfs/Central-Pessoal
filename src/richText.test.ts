import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docFor, docToPlain, fixDoc, hasFormat, plainToDoc } from './richText.ts';
import type { RichNode } from './types.ts';

const t = (text: string, marks?: RichNode['marks']): RichNode => ({ type: 'text', text, ...(marks ? { marks } : {}) });
const p = (...c: RichNode[]): RichNode => ({ type: 'paragraph', ...(c.length ? { content: c } : {}) });

test('texto simples ida e volta', () => {
  const text = 'Mercado\n\nCafé e pão';
  assert.equal(docToPlain(plainToDoc(text)), text);
});

test('documento formatado vira linhas, listas sem marcador', () => {
  const doc: RichNode = {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 1 }, content: [t('Dia')] },
      p(t('Fui ao '), t('parque', [{ type: 'bold' }])),
      { type: 'bulletList', content: [{ type: 'listItem', content: [p(t('Correr'))] }, { type: 'listItem', content: [p(t('Ler'))] }] },
      p(),
    ],
  };
  assert.equal(docToPlain(doc), 'Dia\nFui ao parque\nCorrer\nLer');
  assert.equal(hasFormat(doc), true);
  assert.equal(hasFormat(plainToDoc('a\nb')), false);
});

test('docFor usa o guardado só se ainda bate com o texto', () => {
  const doc: RichNode = { type: 'doc', content: [p(t('Oi', [{ type: 'italic' }]))] };
  assert.equal(docFor('Oi', doc), doc);
  assert.equal(docFor('Oi\n', doc), doc);
  assert.deepEqual(docFor('Outro', doc), plainToDoc('Outro'));
  assert.deepEqual(docFor('Sem doc', null), plainToDoc('Sem doc'));
});

test('fixDoc aceita só documento bem formado', () => {
  assert.equal(fixDoc(null), null);
  assert.equal(fixDoc({ type: 'paragraph' }), null);
  assert.equal(fixDoc({ type: 'doc', content: 'x' }), null);
  const ok = { type: 'doc', content: [{ type: 'paragraph' }] };
  assert.equal(fixDoc(ok), ok);
});

test('M70: card de vídeo guarda o link no texto simples', () => {
  const doc = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Aula' }] }, { type: 'videoCard', attrs: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', title: 'PROCV' } }] };
  assert.equal(docToPlain(doc), 'Aula\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(hasFormat(doc), true);
});
