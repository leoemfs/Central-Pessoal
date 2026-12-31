import { test } from 'node:test';
import assert from 'node:assert/strict';
import { atalhoDe, guiaDe, proximoFoco } from './atalhos.ts';

const livre = { digitando: false, janela: false };

test('teclas soltas: N, /, ?, ← e →', () => {
  assert.equal(atalhoDe({ key: 'n' }, livre), 'novo');
  assert.equal(atalhoDe({ key: 'N' }, livre), 'novo');
  assert.equal(atalhoDe({ key: '/' }, livre), 'busca');
  assert.equal(atalhoDe({ key: '?', shift: true }, livre), 'ajuda');
  assert.equal(atalhoDe({ key: 'ArrowLeft' }, livre), 'antes');
  assert.equal(atalhoDe({ key: 'ArrowRight' }, livre), 'depois');
  assert.equal(atalhoDe({ key: 'x' }, livre), null);
});

test('enquanto se digita, nenhuma letra ou seta vale', () => {
  for (const key of ['n', '/', '?', 'ArrowLeft', 'ArrowRight']) {
    assert.equal(atalhoDe({ key }, { digitando: true, janela: false }), null);
    assert.equal(atalhoDe({ key }, { digitando: true, janela: true }), null);
  }
});

test('com janela aberta só valem a busca e o salvar', () => {
  const janela = { digitando: false, janela: true };
  for (const key of ['n', '?', 'ArrowLeft', 'ArrowRight']) assert.equal(atalhoDe({ key }, janela), null);
  assert.equal(atalhoDe({ key: '/' }, janela), 'busca');
});

test('Ctrl + Enter salva a janela, inclusive digitando; sem janela não faz nada', () => {
  assert.equal(atalhoDe({ key: 'Enter', ctrl: true }, { digitando: true, janela: true }), 'salvar');
  assert.equal(atalhoDe({ key: 'Enter', meta: true }, { digitando: true, janela: true }), 'salvar');
  assert.equal(atalhoDe({ key: 'Enter' }, { digitando: true, janela: true }), null);
  assert.equal(atalhoDe({ key: 'Enter', ctrl: true }, livre), null);
});

test('não atrapalha os atalhos do navegador (Ctrl+N, Alt+←, Shift+→)', () => {
  assert.equal(atalhoDe({ key: 'n', ctrl: true }, livre), null);
  assert.equal(atalhoDe({ key: 'n', meta: true }, livre), null);
  assert.equal(atalhoDe({ key: 'ArrowLeft', alt: true }, livre), null);
  assert.equal(atalhoDe({ key: 'ArrowRight', shift: true }, livre), null);
});

test('teclado brasileiro sem a tecla própria: AltGr + Q e W', () => {
  assert.equal(atalhoDe({ key: '/', ctrl: true, alt: true, altGr: true }, livre), 'busca');
  assert.equal(atalhoDe({ key: '?', ctrl: true, alt: true, altGr: true }, livre), 'ajuda');
  assert.equal(atalhoDe({ key: 'n', ctrl: true, alt: true, altGr: true }, livre), null);
});

test('Tab: dá a volta nas pontas e entra na janela quando o foco está fora', () => {
  assert.equal(proximoFoco(4, 3, false), 0);
  assert.equal(proximoFoco(4, 0, true), 3);
  assert.equal(proximoFoco(4, 1, false), null);
  assert.equal(proximoFoco(4, 1, true), null);
  assert.equal(proximoFoco(4, -1, false), 0);
  assert.equal(proximoFoco(4, -1, true), 3);
  assert.equal(proximoFoco(1, 0, false), 0);
  assert.equal(proximoFoco(0, -1, false), null);
});

test('E110: Alt + 1 a 8 escolhe a guia; digitando, com janela ou com outra tecla junto, não', () => {
  assert.equal(guiaDe('Digit1', { alt: true }, livre), 0);
  assert.equal(guiaDe('Digit8', { alt: true }, livre), 7);
  for (const code of ['Digit9', 'Digit0', 'Numpad1', 'KeyA']) assert.equal(guiaDe(code, { alt: true }, livre), null, code);
  assert.equal(guiaDe('Digit1', {}, livre), null);
  assert.equal(guiaDe('Digit1', { alt: true, ctrl: true }, livre), null);
  assert.equal(guiaDe('Digit1', { alt: true, altGr: true }, livre), null);
  assert.equal(guiaDe('Digit1', { alt: true }, { digitando: true, janela: false }), null);
  assert.equal(guiaDe('Digit1', { alt: true }, { digitando: false, janela: true }), null);
});
