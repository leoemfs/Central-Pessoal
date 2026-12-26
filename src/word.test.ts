import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inflateRawSync } from 'node:zlib';
import { buildExport, defaultOptions, type ExportOptions } from './exportar.ts';
import { emptyStudy, library, newPage } from './estudos.ts';
import { mapNode } from './mapas.ts';
import type { RichNode, StudyData } from './types.ts';
import { cleanText, fitImage, imageSources, wordBlob, wordColor, type WordMedia } from './word.ts';

const NOW = '2026-12-24T10:00:00.000Z';
const t = (text: string, ...marks: { type: string; attrs?: Record<string, unknown> }[]): RichNode => ({ type: 'text', text, ...(marks.length ? { marks } : {}) }) as RichNode;
const p = (...content: (RichNode | string)[]): RichNode => ({ type: 'paragraph', content: content.map((x) => (typeof x === 'string' ? t(x) : x)) });
const n = (type: string, content: RichNode[], attrs?: Record<string, unknown>): RichNode => ({ type, content, ...(attrs ? { attrs } : {}) }) as RichNode;
const li = (...content: RichNode[]) => n('listItem', content);
const none: WordMedia = { maps: new Map(), images: new Map() };

const study = (content: RichNode[]): StudyData => {
  const s = emptyStudy();
  const top = { ...newPage('Verbos & tempos', null, null, NOW), id: 'p1', doc: n('doc', content), sourceIds: ['f1'] };
  const sub = { ...newPage('Exercícios', null, 'p1', NOW), id: 'p2', doc: n('doc', [p('Treinar.')]) };
  return {
    ...s,
    notebooks: [{ id: 'nb', name: 'Inglês', desc: 'Do zero', trackId: null, log: [], pages: [top, sub], createdAt: NOW, updatedAt: NOW } as unknown as StudyData['notebooks'][number]],
    sources: [{ id: 'f1', title: 'BBC', url: 'https://bbc.co.uk/x?a=1&b=2', kind: 'site', note: '', notebookIds: ['nb'] } as unknown as StudyData['sources'][number]],
    maps: [{ id: 'm1', name: 'Resumo', notebookId: 'nb', pageId: 'p1', root: mapNode('Centro', [mapNode('A'), mapNode('B')]) } as unknown as StudyData['maps'][number]],
  };
};

/** Abre o .docx (um ZIP) e devolve o texto de um arquivo de dentro. */
function part(zip: Buffer, name: string): string {
  let at = zip.readUInt32LE(zip.lastIndexOf(Buffer.from([0x50, 0x4b, 5, 6])) + 16);
  while (zip.readUInt32LE(at) === 0x02014b50) {
    const len = zip.readUInt16LE(at + 28);
    if (zip.toString('utf8', at + 46, at + 46 + len) === name) {
      const local = zip.readUInt32LE(at + 42);
      const from = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const raw = zip.subarray(from, from + zip.readUInt32LE(at + 20));
      return (zip.readUInt16LE(at + 10) === 8 ? inflateRawSync(raw) : raw).toString('utf8');
    }
    at += 46 + len + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`sem ${name}`);
}
async function word(content: RichNode[], opts: Partial<ExportOptions> = {}, media = none) {
  const s = study(content);
  const zip = Buffer.from(await (await wordBlob(buildExport(s, library(s), 'nb', { ...defaultOptions('Leonardo'), ...opts }, NOW)!, media)).arrayBuffer());
  const xml = part(zip, 'word/document.xml');
  /** Parágrafos: estilo e texto. */
  const paras = [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map(([x]) => ({ style: /<w:pStyle w:val="([^"]+)"/.exec(x)?.[1] ?? '', text: [...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)</g)].map((m) => m[1]).join(''), xml: x }));
  const find = (text: string) => paras.find((x) => x.text === text) ?? paras.filter((x) => x.text.includes(text)).at(-1)!;
  return { zip, xml, paras, find };
}

test('texto: tira o que corromperia o arquivo e mantém acento e emoji', () => {
  assert.equal(cleanText('Ação\u0002 \u000b🚀\nfim \ud83d.'), 'Ação 🚀\nfim .');
});

test('cor: hex curto, hex, rgb; o resto fica sem cor', () => {
  assert.deepEqual(['#f00', '#DC2626', '#dc2626ff', 'rgb(1, 20, 300)', 'red', null].map(wordColor), ['FF0000', 'DC2626', 'DC2626', '0114FF', undefined, undefined]);
});

test('imagem: só diminui, e mantém a proporção', () => {
  assert.deepEqual(fitImage({ w: 100, h: 50 }, { w: 600, h: 800 }), { width: 100, height: 50 });
  assert.deepEqual(fitImage({ w: 1200, h: 600 }, { w: 600, h: 800 }), { width: 600, height: 300 });
});

test('estrutura: capa, sumário com página, títulos do Word, mapa e referências', async () => {
  const w = await word([n('heading', [t('Presente')], { level: 1 }), p('Texto')]);
  assert.equal(w.find('1 Verbos &amp; tempos').style, 'Heading1');
  assert.equal(w.find('1.1 Exercícios').style, 'Heading2');
  assert.equal(w.find('Presente').style, 'Heading3');
  assert.equal(w.find('Inglês').style, 'Title');
  assert.ok(w.paras.some((x) => x.style === 'TOC1' && x.text === '1 Verbos &amp; tempos3'), 'a página do sumário já vem escrita');
  assert.equal(w.find('Anexos: mapas mentais').style, 'Heading1');
  assert.ok(w.find('O desenho deste mapa'), 'mapa sem desenho avisa no lugar');
  assert.match(w.find('BBC. Site. Disponível em:').text, /Usada em: 1 Verbos/);
  assert.match(part(w.zip, 'word/_rels/document.xml.rels'), /https:\/\/bbc\.co\.uk\/x\?a=1&amp;b=2/);
  assert.match(part(w.zip, 'docProps/core.xml'), /Leonardo/);
  const bare = await word([p('Texto')], { cover: false, toc: false, maps: false, refs: false });
  assert.deepEqual(bare.paras.map((x) => x.text).filter(Boolean), ['1 Verbos &amp; tempos', 'Texto', '1.1 Exercícios', 'Treinar.']);
});

test('formatação: negrito, realce, cor, link e endereço perigoso', async () => {
  const w = await word([p(t('forte', { type: 'bold' }), t('marca', { type: 'highlight' }), t('cor', { type: 'textStyle', attrs: { color: '#dc2626' } }), t('site', { type: 'link', attrs: { href: 'https://a.com' } }), t('ruim', { type: 'link', attrs: { href: 'javascript:alert(1)' } }))]);
  const x = w.find('forte').xml;
  assert.match(x, /<w:b\/>.*forte/);
  assert.match(x, /w:fill="FDE68A".*marca/);
  assert.match(x, /w:val="DC2626".*cor/);
  assert.equal((x.match(/<w:hyperlink/g) ?? []).length, 1);
  assert.ok(!part(w.zip, 'word/_rels/document.xml.rels').includes('javascript'));
});

test('listas: cada numerada recomeça, a de dentro desce um nível, a tarefa vira caixinha', async () => {
  const w = await word([
    n('orderedList', [li(p('um'), n('bulletList', [li(p('dentro'))])), li(p('dois'))], { start: 1 }),
    p('meio'),
    n('orderedList', [li(p('outra'))], { start: 1 }),
    n('orderedList', [li(p('cinco'))], { start: 5 }),
    n('taskList', [n('taskItem', [p('feita')], { checked: true }), n('taskItem', [p('falta')], { checked: false })]),
  ]);
  const num = (x: string) => /<w:ilvl w:val="(\d)"\/><w:numId w:val="(\d+)"/.exec(w.find(x).xml)!.slice(1);
  assert.deepEqual(num('um'), num('dois'));
  assert.equal(num('dentro')[0], '1');
  assert.equal(new Set(['um', 'outra', 'cinco'].map((x) => num(x)[1])).size, 3);
  assert.match(part(w.zip, 'word/numbering.xml'), /<w:start w:val="5"\/>/);
  assert.match(w.find('feita').xml, /<w14:checked w14:val="1"\/>/);
  assert.match(w.find('feita').xml, /<w:strike\/>/);
  assert.match(w.find('falta').xml, /<w14:checked w14:val="0"\/>/);
});

test('imagens: a que abriu entra; a que não abriu vira link; vídeo vira título e link', async () => {
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
  const src = 'data:image/png;base64,abc';
  const content = [n('image', [], { src, alt: 'Foto' }), n('image', [], { src: 'https://a.com/x.png' }), n('image', [], { src, alt: 'De novo' }), n('videoCard', [], { url: 'https://youtu.be/dQw4w9WgXcQ', title: 'Aula' })];
  const s = study(content);
  assert.deepEqual(imageSources(buildExport(s, library(s), 'nb', defaultOptions(''), NOW)!), [src, 'https://a.com/x.png']);
  const w = await word(content, { maps: false }, { maps: new Map(), images: new Map([[src, { type: 'png', data: new Uint8Array(png), w: 1, h: 1 }]]) });
  assert.equal((w.xml.match(/<w:drawing>/g) ?? []).length, 2);
  assert.match(w.find('https://a.com/x.png').text, /^Imagem: /);
  assert.match(w.find('Aula').text, /youtu\.be/);
});
