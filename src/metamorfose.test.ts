import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { currentEdition, declineEdition, inviteFor, inviteWindow, postponeInvite, startEdition } from './metamorfose.ts';

test('N13: janela do convite de 1º/12 a 31/01, para o ano seguinte', () => {
  assert.deepEqual(inviteWindow('2026-12-10'), { year: 2027, closes: '2027-01-31', daysLeft: 52 });
  assert.equal(inviteWindow('2027-01-31')?.year, 2027);
  assert.equal(inviteWindow('2027-01-31')?.daysLeft, 0);
  assert.equal(inviteWindow('2027-02-01'), null);
  assert.equal(inviteWindow('2026-11-30'), null);
});

test('N13: convite some com a chave desligada, ao adiar (volta em 3 dias), ao recusar e ao começar', () => {
  const d = emptyData();
  assert.equal(inviteFor(d, '2026-12-10')?.year, 2027);
  assert.equal(inviteFor({ ...d, settings: { ...d.settings, specialEvents: false } }, '2026-12-10'), null);
  const adiado = postponeInvite(d, 2027, '2026-12-10');
  assert.equal(inviteFor(adiado, '2026-12-12'), null);
  assert.equal(inviteFor(adiado, '2026-12-13')?.year, 2027);
  assert.equal(inviteFor(declineEdition(d, 2027, '2026-12-10'), '2026-12-20'), null);
  const comecou = startEdition(adiado, 2027, '2026-12-14');
  assert.equal(inviteFor(comecou, '2026-12-20'), null);
  assert.equal(comecou.metamorfoses.length, 1, 'uma edição por ano');
  assert.equal(currentEdition(comecou)?.status, 'andamento');
  assert.equal(currentEdition(comecou)?.intensity, 'leve');
});

test('N13: normalize() dá padrão à lista e à chave, e guarda as edições do backup', () => {
  const vazio = normalize({});
  assert.deepEqual(vazio.metamorfoses, []);
  assert.equal(vazio.settings.specialEvents, true);
  const d = normalize({ settings: { specialEvents: false }, metamorfoses: [{ id: 'a', year: 2027, status: 'xx', answers: { q: 'r', n: 1 } }, { year: 2028 }] });
  // PE2: a chave desligada virou o módulo Eventos guardado.
  assert.equal(d.settings.specialEvents, true);
  assert.ok(d.settings.hiddenModules.includes('eventos'));
  assert.equal(inviteFor({ ...d, settings: { ...d.settings } }, '2026-12-10'), null);
  assert.equal(d.metamorfoses.length, 1);
  assert.equal(d.metamorfoses[0].status, 'adiado');
  assert.deepEqual(d.metamorfoses[0].answers, { q: 'r' });
});
