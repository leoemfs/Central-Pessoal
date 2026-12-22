import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvPdf, pdfText } from './curriculoArquivo.ts';
import { emptyCvHead, type CvModel } from './curriculoPdf.ts';
import type { ResumeItem } from './types.ts';

const it = (x: Partial<ResumeItem>): ResumeItem => ({ id: 'i', kind: 'experiencia', title: 'Analista', org: 'Acme', from: '2020-03', to: '', note: '', cycleId: null, createdAt: '2026-01-01', ...x });
const head = { ...emptyCvHead(), headline: 'Análise financeira', email: 'a@b.com', summary: 'Dez anos de gestão.' };
const MODELS: CvModel[] = ['classico', 'resumido', 'moderno'];

/** Lê o PDF de volta com o pdf.js: texto de cada página. */
async function read(bytes: Uint8Array): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const doc = await pdfjs.getDocument({ data: bytes, verbosity: 0 }).promise;
  const out: string[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const c = await (await doc.getPage(n)).getTextContent();
    out.push(c.items.map((x) => ('str' in x ? x.str : '')).join(' ').replace(/ +/g, ' '));
  }
  return out;
}

test('texto: acentos ficam, emoji sai, seta vira ->', () => {
  const has = (c: number) => c < 256 || c === 0x2022;
  assert.equal(pdfText('Gestão 🚀 de ação', has), 'Gestão de ação');
  assert.equal(pdfText('A → B', has), 'A -> B');
  assert.equal(pdfText('ação', has), 'ação'); // acento separado (NFD) é juntado
});

test('os 3 modelos saem em PDF com texto de verdade, em 1 página', async () => {
  const items = [it({ note: '- Fechei o mês em 3 dias 🚀\n- Montei o repasse' }), it({ id: 'h', kind: 'habilidade', title: 'Excel avançado' }), it({ id: 'l', kind: 'idioma', title: 'Inglês', note: 'fluente' })];
  for (const model of MODELS) {
    const pages = await read(await cvPdf({ model, name: 'João Conceição', head, items }));
    assert.equal(pages.length, 1, model);
    for (const s of ['João Conceição', 'Análise financeira', 'a@b.com', 'Dez anos de gestão.', 'Acme', 'Fechei o mês em 3 dias', 'Excel avançado', 'Inglês']) assert.ok(pages[0].includes(s), `${model}: ${s}`);
  }
});

test('currículo longo passa de página sem perder nada; vazio não quebra', async () => {
  const items = Array.from({ length: 30 }, (_, n) => it({ id: `e${n}`, title: `Cargo ${n}!`, note: '- Uma linha comprida de resultado que ocupa bem o espaço da folha inteira\n- Outra' }));
  items.push(it({ id: 'x', kind: 'conquista', title: 'x'.repeat(400), note: 'linha\n'.repeat(120) }));
  for (const model of ['classico', 'moderno'] as const) {
    const pages = await read(await cvPdf({ model, name: 'Eu', head, items }));
    assert.ok(pages.length > 2);
    for (let n = 0; n < 30; n++) assert.ok(pages.join(' ').includes(`Cargo ${n}!`), `${model} ${n}`);
  }
  for (const model of MODELS) assert.equal((await read(await cvPdf({ model, name: '', head: emptyCvHead(), items: [] }))).length, 1);
});
