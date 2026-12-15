import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cvBody, cvFileName, cvHtml, cvItems, cvPeriod, emptyCvHead, normalizeCvHead } from './curriculoPdf.ts';
import { normalize } from './data.ts';
import type { ResumeItem } from './types.ts';

const it = (x: Partial<ResumeItem>): ResumeItem => ({ id: 'i', kind: 'experiencia', title: 'Analista', org: 'Acme', from: '', to: '', note: '', cycleId: null, createdAt: '2026-01-01', ...x });
const head = { ...emptyCvHead(), headline: 'Analista financeiro', email: 'a@b.com', link: 'https://www.linkedin.com/in/fulano/', summary: 'Dez anos de casa.' };

test('dados antigos ganham o topo do currículo vazio; lixo é limpo', () => {
  assert.deepEqual(normalize({}).career.cvHead, emptyCvHead());
  assert.deepEqual(normalizeCvHead({ name: 3, email: 'x@y' }), { ...emptyCvHead(), email: 'x@y' });
});

test('período: atual, intervalo, só ano no resumido', () => {
  assert.equal(cvPeriod(it({ from: '2020-03' })), 'mar 2020 – atual');
  assert.equal(cvPeriod(it({ from: '2019-01', to: '2022-06' })), 'jan 2019 – jun 2022');
  assert.equal(cvPeriod(it({ from: '2019-01', to: '2022-06' }), true), '2019 – 2022');
  assert.equal(cvPeriod(it({ kind: 'curso', from: '2024-06', to: '2024-06' })), 'jun 2024');
  assert.equal(cvPeriod(it({})), '');
});

test('ordem: atual primeiro, depois do mais recente; sem título fica fora', () => {
  const l = cvItems([it({ id: 'a', from: '2015-01', to: '2018-01' }), it({ id: 'b', from: '2019-01' }), it({ id: 'c', title: ' ' })], 'experiencia');
  assert.deepEqual(l.map((i) => i.id), ['b', 'a']);
});

test('os 3 modelos: nome, contato limpo, seções vazias somem, texto escapado', () => {
  const items = [it({ note: '- Fechei o mês em 3 dias\n- Montei o repasse <médico>' }), it({ id: 'h', kind: 'habilidade', title: 'Excel' })];
  for (const model of ['classico', 'resumido', 'moderno'] as const) {
    const b = cvBody({ model, name: 'Fulano', head, items });
    assert.match(b, /Fulano/);
    assert.match(b, /linkedin\.com\/in\/fulano/);
    assert.doesNotMatch(b, /https:/);
    assert.doesNotMatch(b, /Idiomas/);
    assert.doesNotMatch(b, /<médico>/);
    assert.match(b, /Excel/);
  }
  assert.match(cvBody({ model: 'classico', name: 'F', head, items }), /<li>Fechei o mês em 3 dias<\/li>/);
  assert.match(cvBody({ model: 'moderno', name: 'F', head, items }), /<aside>/);
});

test('resumido: no máximo 3 experiências e só a 1ª linha de cada', () => {
  const items = [1, 2, 3, 4].map((n) => it({ id: `e${n}`, title: `Cargo ${n}`, from: `201${n}-01`, to: `201${n}-12`, note: `linha um ${n}\nlinha dois` }));
  const b = cvBody({ model: 'resumido', name: 'F', head, items });
  assert.doesNotMatch(b, /Cargo 1/);
  assert.match(b, /Cargo 4/);
  assert.doesNotMatch(b, /linha dois/);
});

test('documento completo e nome do arquivo', () => {
  const doc = { model: 'moderno' as const, name: 'Fulano', head, items: [] };
  assert.match(cvHtml(doc), /^<!DOCTYPE html>.*@page/s);
  assert.equal(cvFileName(doc), 'Curriculo - Fulano (Moderno)');
  assert.match(cvBody({ ...doc, name: '' }), /Seu nome/);
});
