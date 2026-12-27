import { test } from 'node:test';
import assert from 'node:assert/strict';
import { docToPlain, plainToDoc } from './richText.ts';
import { comTranscricao, juntarTrechos, podeTranscrever, type Navegador } from './transcrever.ts';

const nav = (brand: string, version: string, extra: Partial<Navegador> = {}): Navegador => ({ mobile: false, platform: 'Windows', brands: [{ brand: 'Not_A Brand', version: '99' }, { brand: 'Chromium', version }, { brand, version }], ...extra });

test('Transcrever só aparece no Chrome e no Edge atualizados, no computador', () => {
  assert.equal(podeTranscrever(nav('Google Chrome', '142')), true);
  assert.equal(podeTranscrever(nav('Microsoft Edge', '135')), true);
  assert.equal(podeTranscrever(nav('Google Chrome', '134')), false);
  assert.equal(podeTranscrever(nav('Opera', '142')), false);
  assert.equal(podeTranscrever(nav('Google Chrome', '142', { mobile: true, platform: 'Android' })), false);
  assert.equal(podeTranscrever(nav('Google Chrome', '142', { platform: 'Android' })), false); // tablet
  assert.equal(podeTranscrever(undefined), false); // Firefox e Safari
});

test('junta os trechos sem perder palavra repetida', () => {
  assert.equal(juntarTrechos([' é', 'é isso  mesmo', '', 'é isso mesmo ']), 'é é isso mesmo é isso mesmo');
});

test('o texto entra no fim da nota, e a formatação de antes fica', () => {
  const vazia = comTranscricao({ content: '', doc: null, checklist: false }, ' olá mundo ');
  assert.equal(vazia.content, 'olá mundo');
  assert.equal(docToPlain(vazia.doc), 'olá mundo');

  const negrito = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'antes', marks: [{ type: 'bold' }] }] }, { type: 'paragraph' }] };
  const r = comTranscricao({ content: 'antes', doc: negrito, checklist: false }, 'linha 1\nlinha 2');
  assert.equal(r.content, 'antes\n\nlinha 1\nlinha 2');
  assert.equal(docToPlain(r.doc), r.content); // senão o editor jogaria a formatação fora
  assert.deepEqual(r.doc!.content![0], negrito.content[0]);

  // Texto sem documento guardado.
  const s = comTranscricao({ content: 'só texto\n', doc: null, checklist: false }, 'novo');
  assert.equal(docToPlain(s.doc), s.content);
  assert.equal(docToPlain(comTranscricao({ content: 'a', doc: plainToDoc('a'), checklist: false }, 'b').doc), 'a\n\nb');
});

test('nas caixinhas, cada linha vira um item', () => {
  assert.equal(comTranscricao({ content: '[x] leite\novos', doc: null, checklist: true }, 'pão\n\n café ').content, '[x] leite\novos\npão\ncafé');
});
