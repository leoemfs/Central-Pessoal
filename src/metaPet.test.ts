import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import type { AppData, JournalEntry, Metamorfose } from './types.ts';
import { metaPet, petLine } from './metaPet.ts';

function ativa(d: AppData, status: Metamorfose['status'] = 'ativa'): AppData {
  const ed = {
    id: 'm1', type: 'anual', year: 2027, status, createdAt: '2026-12-01', startedAt: '2026-12-01', snoozedUntil: null, intensity: 'leve', answers: {},
    proposal: null, commitment: status === 'ativa' ? { text: 'x', name: 'Leo', signedAt: '2026-12-15', past: [] } : null, updatedAt: '',
  } as unknown as Metamorfose;
  return { ...d, metamorfoses: [ed], settings: { ...d.settings, specialEvents: true } };
}
const nota = (createdAt: string, tag = ''): JournalEntry => ({ id: createdAt + tag, createdAt: `${createdAt}T10:00:00.000Z`, title: '', summary: '', content: 'x', tag, photos: [], updatedAt: '' }) as JournalEntry;

test('N13 p4: pet só com edição Ativa e a chave Eventos especiais', () => {
  assert.equal(metaPet(emptyData(), '2027-01-10'), null);
  assert.equal(metaPet(ativa(emptyData(), 'andamento'), '2027-01-10'), null);
  const off = ativa(emptyData());
  assert.equal(metaPet({ ...off, settings: { ...off.settings, specialEvents: false } }, '2027-01-10'), null);
  assert.equal(metaPet(ativa(emptyData()), '2027-01-10')?.phase, 'ovo');
});

test('N13 p4: fase muda nos marcos de 3, 6 e 9 meses e não volta', () => {
  const d = ativa(emptyData());
  assert.equal(metaPet(d, '2026-12-20')?.phase, 'ovo');
  assert.equal(metaPet(d, '2027-03-31')?.phase, 'ovo');
  assert.equal(metaPet(d, '2027-03-31')?.next, '2027-04-01');
  assert.equal(metaPet(d, '2027-04-01')?.phase, 'lagarta');
  assert.equal(metaPet(d, '2027-07-01')?.phase, 'casulo');
  assert.equal(metaPet(d, '2027-10-01')?.phase, 'borboleta');
  assert.equal(metaPet(d, '2027-12-31')?.phase, 'borboleta');
  assert.equal(metaPet(d, '2027-12-31')?.next, null);
});

test('N13 p4: presença (revisão, Diário, sono) deixa ativo; sem nada, descansa', () => {
  const d = ativa(emptyData());
  const parado = metaPet(d, '2027-02-10')!;
  assert.equal(parado.active, false);
  assert.match(petLine(parado), /Descansando/);
  assert.doesNotMatch(petLine(parado), /triste/i);
  const rev = metaPet({ ...d, journal: [nota('2027-02-08', 'Revisão')] }, '2027-02-10')!;
  assert.deepEqual([rev.active, rev.review, rev.diary], [true, true, false]);
  const velho = metaPet({ ...d, journal: [nota('2027-02-01')] }, '2027-02-10')!;
  assert.equal(velho.active, false);
  const s = { ...d, health: { ...d.health, sleep: { '2027-02-09': { bed: '23:00', wake: '07:00', feel: null } } } } as AppData;
  const dormiu = metaPet({ ...s, journal: [nota('2027-02-10')] }, '2027-02-10')!;
  assert.deepEqual([dormiu.active, dormiu.sleep, dormiu.diary], [true, true, true]);
  assert.equal(petLine(dormiu), 'Acordado: esta semana teve o Diário e o sono.');
});
