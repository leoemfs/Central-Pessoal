import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { destinoProvavel, guardar, itensDe, lerCompartilhado, listasPara, nomeDe } from './guardar.ts';
import type { AppData } from './types.ts';

const HOJE = '2026-12-28'; // segunda
const NOW = '2026-12-28T15:00:00.000Z';
const base = (): AppData => normalize({});
const q = (o: Record<string, string>) => `?${new URLSearchParams(o)}`;
const ler = (o: Record<string, string>) => lerCompartilhado(q(o))!;
const RECEITA = { titulo: '7 receitas rápidas para a semana', texto: 'https://receitas.exemplo.com/semana' };

test('lê o que chegou, sem repetir título nem link', () => {
  assert.equal(lerCompartilhado(''), null);
  const a = ler(RECEITA);
  assert.deepEqual([a.title, a.text, a.link], ['7 receitas rápidas para a semana', '', 'https://receitas.exemplo.com/semana']);
  const b = ler({ texto: 'Olha que legal https://exemplo.com/a.' });
  assert.equal(b.link, 'https://exemplo.com/a');
  assert.ok(b.text.startsWith('Olha que legal'));
  assert.ok(!b.text.includes('http'));
  assert.equal(ler({ titulo: 'Comprar pão', texto: 'Comprar pão' }).text, '');
  assert.equal(nomeDe(ler({ link: 'https://www.exemplo.com/x' })), 'Link de exemplo.com');
});

test('destino mais provável', () => {
  const d = base();
  const vai = (o: Record<string, string>, l = {}) => destinoProvavel(d, ler(o), HOJE, l);
  assert.equal(vai(RECEITA), 'nota');
  assert.equal(vai({ titulo: 'Duna: Parte Dois | Trailer Oficial', texto: 'https://youtu.be/abcdefghijk' }), 'filme');
  assert.equal(vai({ titulo: 'Anora', texto: 'https://www.netflix.com/title/1' }), 'filme');
  assert.equal(vai({ titulo: 'Aula de Excel', texto: 'https://youtu.be/abcdefghijk' }), 'nota');
  // Sem nada para se basear, Instagram segue como era; depois da 1ª escolha, a dela.
  assert.equal(vai({ texto: 'https://www.instagram.com/reel/abc/' }), 'filme');
  assert.equal(vai({ texto: 'https://www.instagram.com/reel/abc/' }, { Instagram: 'nota' }), 'nota');
  assert.equal(vai({ texto: 'arroz\nfeijão\ncafé' }), 'lista');
  assert.equal(vai({ texto: 'pagar o IPVA amanhã' }), 'tarefa');
  assert.equal(vai({ texto: 'O silêncio também responde.' }), 'nota');
});

test('nota: título, o que escreveu junto e o link; o desfazer tira', () => {
  const d = base();
  const r = guardar(d, ler(RECEITA), 'nota', 'fazer no domingo', null, HOJE, NOW, () => 'n1');
  const n = r.data.notes.find((x) => x.id === 'n1')!;
  assert.equal(n.title, RECEITA.titulo);
  assert.equal(n.content, 'fazer no domingo\n\nhttps://receitas.exemplo.com/semana');
  assert.equal(r.undo(r.data).notes.length, d.notes.length);
});

test('tarefa: o que escreveu junto dá o nome e o prazo', () => {
  const d = base();
  const t = guardar(d, ler(RECEITA), 'tarefa', 'ver receitas sexta', null, HOJE, NOW, () => 't1').data.tasks.find((x) => x.id === 't1')!;
  assert.equal(t.title, 'Ver receitas');
  assert.equal(t.due, '2027-01-01');
  assert.equal(t.notes, `${RECEITA.titulo}\n\nhttps://receitas.exemplo.com/semana`);
  const s = guardar(d, ler(RECEITA), 'tarefa', '', null, HOJE, NOW, () => 't2').data.tasks.find((x) => x.id === 't2')!;
  assert.deepEqual([s.title, s.due, s.notes], [RECEITA.titulo, null, 'https://receitas.exemplo.com/semana']);
  const u = guardar(d, ler({ texto: 'pagar o IPVA amanhã' }), 'tarefa', '', null, HOJE, NOW, () => 't3');
  const v = u.data.tasks.find((x) => x.id === 't3')!;
  assert.deepEqual([v.title, v.due], ['Pagar o IPVA', '2026-12-29']);
  assert.equal(u.undo(u.data).tasks.length, d.tasks.length);
});

test('lista: um item por linha, sem os marcadores; cria a lista quando não há nenhuma', () => {
  const d = { ...base(), lists: [] };
  const c = ler({ texto: '- arroz\n• feijão\n[ ] café\n1. leite' });
  assert.deepEqual(itensDe(d, c, HOJE), ['arroz', 'feijão', 'café', 'leite']);
  assert.deepEqual(itensDe(d, ler({ texto: 'leite, ovos e pão' }), HOJE), ['Leite', 'Ovos', 'Pão']);
  assert.deepEqual(itensDe(d, ler(RECEITA), HOJE), [RECEITA.titulo]);
  assert.equal(listasPara(d).length, 0);
  const r = guardar(d, c, 'lista', '', null, HOJE, NOW);
  assert.equal(r.data.lists.length, 1);
  assert.equal(r.data.lists[0].items.length, 4);
  assert.equal(r.undo(r.data).lists.length, 0);
});
