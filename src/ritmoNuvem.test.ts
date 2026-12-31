import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHECK_EVERY, extraDue, FULL_EVERY, nextStep, RETRY_AFTER, SAVE_DELAY, type Rhythm } from './ritmoNuvem.ts';

const at = (p: Partial<Rhythm> = {}) => nextStep({ now: 10 * FULL_EVERY, lastSync: 10 * FULL_EVERY - CHECK_EVERY, status: 'ok', online: true, waiting: false, ...p });

test('C59: com tudo em dia, confere só a data; a cada 5 minutos, tudo', () => {
  assert.equal(at(), 'data');
  assert.equal(at({ lastSync: 0 }), 'tudo');
  assert.ok(SAVE_DELAY >= 3000 && SAVE_DELAY <= 5000);
});

test('C59: não atropela o que já está andando nem insiste sem internet ou sem acesso', () => {
  assert.equal(at({ status: 'salvando' }), 'nada');
  assert.equal(at({ online: false, lastSync: 0 }), 'nada');
  assert.equal(at({ status: 'reconectar' }), 'nada');
  assert.equal(at({ waiting: true }), 'nada');
});

test('C59: depois de um erro, tenta de novo em 1 minuto', () => {
  assert.equal(at({ status: 'erro' }), 'nada');
  assert.equal(at({ status: 'erro', lastSync: 10 * FULL_EVERY - RETRY_AFTER }), 'tudo');
});

test('C59: fotos e Agenda só quando mudaram, ou na sincronização inteira', () => {
  assert.equal(extraDue('a', 'a', false), false);
  assert.equal(extraDue('b', 'a', false), true);
  assert.equal(extraDue('a', null, false), true);
  assert.equal(extraDue('a', 'a', true), true);
});
