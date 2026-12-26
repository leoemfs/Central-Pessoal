import assert from 'node:assert/strict';
import test from 'node:test';
import { outsideClick } from './sheetPanel.ts';

test('janela comum: clicar fora fecha, sem pergunta, como sempre foi', () => {
  assert.deepEqual(outsideClick({ panel: false, button: 0, item: 'vaga:1', next: 'vaga:2', dirty: true }), { act: 'fecha', ask: false });
});

test('painel: clicar em outro item troca; no vazio, fecha; no mesmo item, nada', () => {
  assert.deepEqual(outsideClick({ panel: true, button: 0, item: 'vaga:1', next: 'vaga:2' }), { act: 'troca', ask: false });
  assert.deepEqual(outsideClick({ panel: true, button: 0, item: 'vaga:1', next: null }), { act: 'fecha', ask: false });
  assert.deepEqual(outsideClick({ panel: true, button: 0, item: 'vaga:1', next: 'vaga:1', dirty: true }), { act: 'nada', ask: false });
});

test('painel com texto não salvo: pergunta antes de trocar ou fechar', () => {
  assert.deepEqual(outsideClick({ panel: true, button: 0, item: 'consulta:1', next: 'consulta:2', dirty: true }), { act: 'troca', ask: true });
  assert.deepEqual(outsideClick({ panel: true, button: 0, item: 'consulta:1', next: null, dirty: true }), { act: 'fecha', ask: true });
});

test('painel: botão direito do mouse não fecha nem troca', () => {
  assert.deepEqual(outsideClick({ panel: true, button: 2, item: 'vaga:1', next: 'vaga:2' }), { act: 'nada', ask: false });
});
