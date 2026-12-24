import test from 'node:test';
import assert from 'node:assert/strict';
import { hintOf, isProtected, passwordProblem, protect, unprotect } from './backupSenha.ts';

const R = 1000; // poucas voltas: o teste fica rápido
const TEXT = JSON.stringify({ notes: ['ação 💚'], big: 'x'.repeat(100_000) });

test('ida e volta, com dica e sem deixar o conteúdo à mostra', async () => {
  const f = await protect(TEXT, 'senha-boa-1', ' cachorro ', R);
  assert.ok(isProtected(f));
  assert.ok(!f.includes('notes') && !f.includes('senha-boa-1'));
  assert.equal(hintOf(f), 'cachorro');
  assert.deepEqual(await unprotect(f, 'senha-boa-1'), { ok: true, text: TEXT });
  assert.deepEqual(await unprotect(f.replaceAll('\n', '\r\n'), 'senha-boa-1'), { ok: true, text: TEXT });
});

test('com as voltas de verdade', async () => {
  const f = await protect('{}', 'senha-boa-1');
  assert.deepEqual(await unprotect(f, 'senha-boa-1'), { ok: true, text: '{}' });
});

test('senha errada é diferente de arquivo com defeito', async () => {
  const f = await protect(TEXT, 'senha-boa-1', '', R);
  assert.deepEqual(await unprotect(f, 'Senha-boa-1'), { ok: false, why: 'senha' });
  assert.deepEqual(await unprotect(f.slice(0, -400), 'senha-boa-1'), { ok: false, why: 'defeito' });
  assert.deepEqual(await unprotect(f.split('\n')[0], 'senha-boa-1'), { ok: false, why: 'defeito' });
  assert.equal(hintOf(f.split('\n')[0]), null);
});

test('acento escrito de outro jeito abre igual', async () => {
  const f = await protect('{}', 'canção-longa'.normalize('NFC'), '', R);
  assert.equal((await unprotect(f, 'canção-longa'.normalize('NFD'))).ok, true);
});

test('cada arquivo sai diferente', async () => {
  assert.notEqual(await protect('{}', 'senha-boa-1', '', R), await protect('{}', 'senha-boa-1', '', R));
});

test('versão antiga recusa o arquivo protegido; backup sem senha não é protegido', async () => {
  const f = await protect('{}', 'senha-boa-1', '', R);
  assert.throws(() => JSON.parse(f));
  assert.equal(isProtected('{"expenses":[]}'), false);
});

test('conferência da senha', () => {
  assert.match(passwordProblem('curta', 'curta', '')!, /mínimo/);
  assert.match(passwordProblem('senha-boa-1', 'senha-boa-2', '')!, /diferentes/);
  assert.match(passwordProblem('senha-boa-1', 'senha-boa-1', 'é SENHA-boa-1')!, /dica/);
  assert.equal(passwordProblem('senha-boa-1', 'senha-boa-1', 'cachorro'), null);
});

test('E92: backup com senha feito com a marca antiga continua abrindo', async () => {
  const old = (await protect('{"a":1}', 'segredo-123', '', 1000)).replace('MYKHAOS-', 'CPHUB-');
  assert.equal(isProtected(old), true);
  assert.deepEqual(await unprotect(old, 'segredo-123'), { ok: true, text: '{"a":1}' });
});
