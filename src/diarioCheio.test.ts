import test from 'node:test';
import assert from 'node:assert/strict';
import { dataDoTopo, quandoFoi, registroMudou, registroVazio } from './diarioCheio.ts';
import type { JournalEntry } from './types.ts';

const base: JournalEntry = { id: 'a', createdAt: new Date(2026, 11, 30, 21, 40, 17).toISOString(), title: 'Domingo', summary: '', content: 'Fomos à casa da vó', tag: '', photos: [], updatedAt: '' };

test('data do topo: mesmo ano curta, outro ano completa', () => {
  const agora = new Date(2026, 11, 30, 22, 0);
  assert.equal(dataDoTopo(base.createdAt, agora), '30 de dez · 21:40');
  assert.equal(dataDoTopo(new Date(2025, 0, 3, 8, 5).toISOString(), agora), '03/01/2025 · 08:05');
});

test('dia e hora: sem mudar, guarda o de antes com os segundos; mudando, vale o novo', () => {
  assert.equal(quandoFoi(base.createdAt, '2026-12-30', '21:40'), base.createdAt);
  assert.equal(quandoFoi(base.createdAt, '2026-12-28', '09:10'), new Date(2026, 11, 28, 9, 10).toISOString());
  assert.equal(quandoFoi(base.createdAt, '2026-12-28', ''), new Date(2026, 11, 28).toISOString());
  assert.equal(quandoFoi(base.createdAt, '', '09:10'), base.createdAt); // dia apagado: não quebra
});

test('registro vazio: nada escrito, ou só a pergunta do dia no título', () => {
  const nada = { title: ' ', summary: '', content: '\n', photos: [], audios: [], prompt: '' };
  assert.equal(registroVazio(nada), true);
  assert.equal(registroVazio({ ...nada, title: 'O que você aprendeu hoje?', prompt: 'O que você aprendeu hoje?' }), true);
  assert.equal(registroVazio({ ...nada, title: 'O que você aprendeu hoje?', content: 'A fazer pão', prompt: 'O que você aprendeu hoje?' }), false);
  assert.equal(registroVazio({ ...nada, title: 'Oi' }), false);
  assert.equal(registroVazio({ ...nada, photos: [{ id: 'f', type: 'image/jpeg', w: 1, h: 1 }] }), false);
});

test('mudou: campos novos vazios não contam; texto, cor, pessoas, fotos e formatação contam', () => {
  assert.equal(registroMudou(base, { ...base, prompt: '', color: '', people: [], audios: [], doc: null, updatedAt: 'x' }), false);
  assert.equal(registroMudou(base, { ...base, content: 'Fomos' }), true);
  assert.equal(registroMudou(base, { ...base, color: 'mar' }), true);
  assert.equal(registroMudou(base, { ...base, people: ['p1'] }), true);
  assert.equal(registroMudou(base, { ...base, photos: [{ id: 'f', type: 'image/jpeg', w: 1, h: 1 }] }), true);
  assert.equal(registroMudou(base, { ...base, doc: { type: 'doc', content: [] } }), true);
});
