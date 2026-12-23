import { test } from 'node:test';
import assert from 'node:assert/strict';
import { afterMiss, hashPin, isPin, lockDue, missText, parsePin, parseTries, PENALTY_MS, waitLeft } from './pin.ts';

test('PIN tem exatamente 4 números', () => {
  assert.ok(isPin('0123'));
  for (const s of ['123', '12345', '12a4', '']) assert.equal(isPin(s), false, s);
});

test('sem PIN guardado, ou com lixo, o app abre normal; tempo estranho volta para 1 min', () => {
  for (const s of [null, '', 'x', '{}', '{"salt":"a"}', '3']) assert.equal(parsePin(s), null);
  assert.equal(parsePin('{"salt":"a","hash":"b","wait":7}')?.wait, 1);
  assert.equal(parsePin('{"salt":"a","hash":"b","wait":0}')?.wait, 0);
  assert.deepEqual(parseTries('{"n":-2}'), { n: 0, until: 0 });
});

test('PIN da parte 1 continua no app inteiro; módulos só com nomes válidos', () => {
  assert.equal(parsePin('{"salt":"a","hash":"b","wait":1}')?.mode, 'app');
  assert.deepEqual(parsePin('{"salt":"a","hash":"b","mode":"modulos","modules":["financas",3]}')?.modules, ['financas']);
});

test('pede de novo só depois do tempo escolhido', () => {
  assert.equal(lockDue(1000, 1000, 0), true);
  assert.equal(lockDue(0, 59_999, 1), false);
  assert.equal(lockDue(0, 60_000, 1), true);
  assert.equal(lockDue(0, 29 * 60_000, 30), false);
  assert.equal(lockDue(5000, 1000, 30), true); // relógio andou para trás
});

test('5 erros: espera 30 segundos e a conta recomeça', () => {
  let t = { n: 0, until: 0 };
  t = afterMiss(afterMiss(t, 0), 0);
  assert.equal(missText(t), 'PIN incorreto. Restam 3 tentativas');
  t = afterMiss(afterMiss(t, 0), 0);
  assert.equal(missText(t), 'PIN incorreto. Resta 1 tentativa');
  t = afterMiss(t, 1000);
  assert.deepEqual(t, { n: 0, until: 1000 + PENALTY_MS });
  assert.equal(waitLeft(t, 1000), PENALTY_MS);
  assert.equal(waitLeft(t, 1000 + PENALTY_MS), 0);
  assert.equal(waitLeft(t, -9e9), PENALTY_MS);
});

test('o PIN não fica escrito: guarda o embaralhado, que muda com o sal', async () => {
  const a = await hashPin('1234', 'sal');
  assert.equal(a, await hashPin('1234', 'sal'));
  assert.notEqual(a, await hashPin('1235', 'sal'));
  assert.notEqual(a, await hashPin('1234', 'outro'));
  assert.ok(!a.includes('1234') || a.length === 64);
});
