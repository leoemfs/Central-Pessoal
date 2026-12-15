import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { fromLinkedIn, liMonth, linkedinText, newFromLinkedIn, parseCsv, readZipCsv } from './linkedin.ts';
import type { ResumeItem } from './types.ts';

test('CSV com aspas, vírgulas e quebra de linha; pula a linha de aviso', () => {
  const rows = parseCsv('﻿Notes:\n"Aviso longo, bem longo, que o LinkedIn põe antes do cabeçalho de algumas planilhas exportadas"\n\nTitle,Description\nAnalista,"Fiz a, b\ne ""c"""\n');
  assert.deepEqual(rows, [{ Title: 'Analista', Description: 'Fiz a, b\ne "c"' }]);
  assert.deepEqual(parseCsv('Name\nExcel\nSQL\n'), [{ Name: 'Excel' }, { Name: 'SQL' }]);
});

test('datas do LinkedIn em inglês e português', () => {
  assert.equal(liMonth('Mar 2020'), '2020-03');
  assert.equal(liMonth('fev. de 2019'), '2019-02');
  assert.equal(liMonth('2015'), '2015-01');
  assert.equal(liMonth('03/2021'), '2021-03');
  assert.equal(liMonth(''), '');
});

const FILES = {
  'Positions.csv': 'Company Name,Title,Description,Location,Started On,Finished On\nAcme,Analista,Fechamento mensal,São Paulo,Mar 2020,\nBeta,Assistente,,,Jan 2017,Feb 2020\n',
  'Education.csv': 'School Name,Start Date,End Date,Notes,Degree Name,Activities\nUSP,2012,2016,,Administração,\n',
  'Skills.csv': 'Name\nExcel\n',
  'Languages.csv': 'Name,Proficiency\nInglês,Professional working proficiency\n',
  'Certifications.csv': 'Name,Url,Authority,Started On,Finished On,License Number\nPower BI,https://x.y,Microsoft,Jun 2024,,\n',
  'Profile.csv': 'First Name,Last Name,Maiden Name,Address,Birth Date,Headline,Summary,Industry,Zip Code,Geo Location,Twitter Handles,Websites,Instant Messengers\nFulano,de Tal,,,,Analista financeiro,Resumo aqui,,,"São Paulo, Brasil",,[PORTFOLIO:https://fulano.dev],\n',
  'Email Addresses.csv': 'Email Address,Confirmed,Primary,Updated On\nvelho@x.com,Yes,No,\nnovo@x.com,Yes,Yes,\n',
};

test('planilhas do LinkedIn viram itens do currículo e topo', () => {
  const r = fromLinkedIn(FILES);
  const exp = r.items.filter((i) => i.kind === 'experiencia');
  assert.deepEqual(exp[0], { kind: 'experiencia', title: 'Analista', org: 'Acme', from: '2020-03', to: '', note: 'Fechamento mensal\nLocal: São Paulo', cycleId: null });
  assert.equal(exp[1].to, '2020-02');
  assert.deepEqual(r.items.find((i) => i.kind === 'formacao'), { kind: 'formacao', title: 'Administração', org: 'USP', from: '2012-01', to: '2016-01', note: '', cycleId: null });
  assert.equal(r.items.find((i) => i.kind === 'curso')?.org, 'Microsoft');
  assert.equal(r.items.find((i) => i.kind === 'idioma')?.note, 'Professional working proficiency');
  assert.equal(r.items.filter((i) => i.kind === 'habilidade').length, 1);
  assert.deepEqual(r.head, { name: 'Fulano de Tal', headline: 'Analista financeiro', summary: 'Resumo aqui', city: 'São Paulo, Brasil', email: 'novo@x.com', link: 'https://fulano.dev' });
});

test('não repete o que já está no currículo', () => {
  const cur = [{ id: 'x', kind: 'habilidade', title: 'excel', org: '', from: '', to: '', note: '', cycleId: null, createdAt: '' } as ResumeItem];
  const found = fromLinkedIn(FILES).items;
  const fresh = newFromLinkedIn([...found, found[0]], cur);
  assert.equal(fresh.length, found.length - 1);
  assert.ok(!fresh.some((i) => i.kind === 'habilidade'));
});

test('texto para colar no LinkedIn', () => {
  const base = { id: 'a', org: 'Acme', from: '2020-03', to: '', note: 'Fechamento mensal', cycleId: null, createdAt: '' };
  assert.equal(linkedinText({ ...base, kind: 'experiencia', title: 'Analista' }), 'Cargo: Analista\nEmpresa: Acme\nInício: mar 2020\nTérmino: Atual\n\nFechamento mensal');
  assert.equal(linkedinText({ ...base, kind: 'habilidade', title: 'Excel' }), 'Excel');
});

test('abre o ZIP do LinkedIn (guardado e comprimido)', async () => {
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let off = 0;
  const add = (name: string, text: string, deflate: boolean) => {
    const raw = enc.encode(text);
    const data = deflate ? new Uint8Array(deflateRawSync(raw)) : raw;
    const n = enc.encode(name);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true), lh.setUint16(8, deflate ? 8 : 0, true), lh.setUint32(18, data.length, true), lh.setUint32(22, raw.length, true), lh.setUint16(26, n.length, true);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true), ch.setUint16(10, deflate ? 8 : 0, true), ch.setUint32(20, data.length, true), ch.setUint32(24, raw.length, true), ch.setUint16(28, n.length, true), ch.setUint32(42, off, true);
    parts.push(new Uint8Array(lh.buffer), n, data);
    central.push(new Uint8Array(ch.buffer), n);
    off += 30 + n.length + data.length;
  };
  add('Basic_LinkedInDataExport/Skills.csv', 'Name\nExcel\n', true);
  add('Positions.csv', FILES['Positions.csv'], false);
  add('foto.jpg', 'x', false);
  const cdSize = central.reduce((s, x) => s + x.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true), end.setUint16(10, 3, true), end.setUint32(12, cdSize, true), end.setUint32(16, off, true);
  const all = [...parts, ...central, new Uint8Array(end.buffer)];
  const buf = new Uint8Array(all.reduce((s, x) => s + x.length, 0));
  let p = 0;
  for (const x of all) buf.set(x, p), (p += x.length);
  const files = await readZipCsv(buf.buffer);
  assert.deepEqual(Object.keys(files).sort(), ['Positions.csv', 'Skills.csv']);
  assert.equal(files['Skills.csv'], 'Name\nExcel\n');
  await assert.rejects(readZipCsv(new ArrayBuffer(40)));
});
