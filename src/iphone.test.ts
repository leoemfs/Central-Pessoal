import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ehIPhone, temRolagem } from './iphone.ts';

test('ehIPhone: iPhone e iPad sim; Android, Mac e Windows não', () => {
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15' }), true);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 5 }), true);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', platform: 'MacIntel', maxTouchPoints: 0 }), false);
  assert.equal(ehIPhone({ userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 7) Chrome/143', platform: 'Linux armv81', maxTouchPoints: 5 }), false);
});

test('temRolagem: só segura a página quando não há o que rolar no sentido do dedo', () => {
  const cheia = { scrollHeight: 900, clientHeight: 500, scrollWidth: 300, clientWidth: 300, y: 'auto', x: 'hidden' };
  assert.equal(temRolagem(cheia, 0, -20), true);
  assert.equal(temRolagem(cheia, 30, 4), false); // para o lado, a janela não anda
  assert.equal(temRolagem({ ...cheia, scrollHeight: 500 }, 0, -20), false); // coube inteira
  assert.equal(temRolagem({ ...cheia, y: 'visible' }, 0, -20), false);
  const fichas = { scrollHeight: 40, clientHeight: 40, scrollWidth: 900, clientWidth: 300, y: 'hidden', x: 'auto' };
  assert.equal(temRolagem(fichas, 30, 4), true);
  assert.equal(temRolagem(fichas, 4, 30), false);
});
