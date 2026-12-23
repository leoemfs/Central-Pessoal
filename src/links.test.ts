import test from 'node:test';
import assert from 'node:assert/strict';
import { webUrl } from './links.ts';

test('C9: http e https abrem como estão; sem nada na frente, completa', () => {
  assert.equal(webUrl('https://a.com/x?y=1#z'), 'https://a.com/x?y=1#z');
  assert.equal(webUrl('HTTP://a.com'), 'HTTP://a.com');
  assert.equal(webUrl(' site.com/vaga '), 'https://site.com/vaga');
  assert.equal(webUrl('site.com:8080/x'), 'https://site.com:8080/x');
  assert.equal(webUrl('medium.com/@ana'), 'https://medium.com/@ana');
  assert.equal(webUrl('site.com/a:b'), 'https://site.com/a:b');
});

test('C9: outros tipos de link, texto solto e lixo não abrem', () => {
  for (const x of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'java\nscript:alert(1)', 'data:text/html,oi', 'file:///etc', 'vbscript:x', 'mailto:a@b.com', 'a@b.com', 'intent://x', 'blob:https://a.com/1', 'https://', 'https:', 'dois termos', '', null, undefined, 3]) assert.equal(webUrl(x), null, String(x));
});
