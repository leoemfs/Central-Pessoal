import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arrange, hideCard, moveCard, normalizeLayouts, reorder, showCard, type CardInfo } from './cardLayout.ts';
import { DEFAULT_SIDE_CARDS, moveSide, normalizeSideCards, sideCandidates } from './cardLayout.ts';
import { placeCard, placeSide } from './cardLayout.ts';
import { normalize } from './data.ts';

const CARDS: CardInfo[] = [
  { id: 'humor', label: 'Humor', lock: 'top' },
  { id: 'dia', label: 'Seu dia', lock: 'keep' },
  { id: 'orc', label: 'Orçamento' },
  { id: 'listas', label: 'Listas' },
  { id: 'aviso', label: 'Contas a vencer', lock: 'keep' },
];
const ids = (x: CardInfo[]) => x.map((c) => c.id);

test('sem nada salvo: ordem padrão', () => {
  assert.deepEqual(ids(arrange(CARDS, undefined).shown), ['humor', 'dia', 'orc', 'listas', 'aviso']);
});

test('subir e descer: o do topo nunca sai do lugar', () => {
  let l = moveCard(CARDS, undefined, 'aviso', -1);
  assert.deepEqual(ids(arrange(CARDS, l).shown), ['humor', 'dia', 'orc', 'aviso', 'listas']);
  l = moveCard(CARDS, l, 'dia', -1); // já é o primeiro dos que se movem
  assert.deepEqual(ids(arrange(CARDS, l).shown), ['humor', 'dia', 'orc', 'aviso', 'listas']);
  l = moveCard(CARDS, l, 'humor', 1); // trava "top"
  assert.equal(arrange(CARDS, l).shown[0].id, 'humor');
});

test('ocultar: só os sem trava; mostrar de novo volta ao mesmo lugar', () => {
  let l = hideCard(CARDS, undefined, 'orc');
  l = hideCard(CARDS, l, 'aviso'); // aviso importante: não some
  l = hideCard(CARDS, l, 'humor');
  const r = arrange(CARDS, l);
  assert.deepEqual(ids(r.shown), ['humor', 'dia', 'listas', 'aviso']);
  assert.deepEqual(ids(r.hidden), ['orc']);
  l = showCard(CARDS, l, 'orc');
  assert.deepEqual(ids(arrange(CARDS, l).shown), ['humor', 'dia', 'orc', 'listas', 'aviso']);
});

test('cartão novo numa atualização aparece; ordem salva antiga continua valendo', () => {
  const saved = { order: ['listas', 'orc', 'dia', 'aviso'], hidden: [] };
  const withNew = [...CARDS.slice(0, 3), { id: 'novo', label: 'Novo' }, ...CARDS.slice(3)];
  assert.deepEqual(ids(arrange(withNew, saved).shown), ['humor', 'listas', 'orc', 'dia', 'aviso', 'novo']);
  // Cartão que deixou de existir é ignorado.
  assert.deepEqual(ids(arrange(CARDS, { order: ['sumiu', 'aviso'], hidden: ['sumiu'] }).shown), ['humor', 'aviso', 'dia', 'orc', 'listas']);
});

test('backup: só o que é válido', () => {
  assert.deepEqual(normalizeLayouts({ inicio: { order: ['a', 'a', 3, 'b'], hidden: 'x' }, ruim: 5 }), { inicio: { order: ['a', 'b'], hidden: [] } });
  assert.deepEqual(normalizeLayouts(null), {});
});

test('coluna do computador: padrão, backup e ordem', () => {
  assert.deepEqual(normalizeSideCards(undefined), DEFAULT_SIDE_CARDS);
  assert.deepEqual(normalizeSideCards(['diario', 'diario', 3, 'contas']), ['diario', 'contas']);
  assert.deepEqual(normalizeSideCards([]), []);
  assert.deepEqual(moveSide(['a', 'b', 'c'], 'b', -1), ['b', 'a', 'c']);
  assert.deepEqual(moveSide(['a', 'b', 'c'], 'c', 1), ['a', 'b', 'c']);
  assert.deepEqual(sideCandidates([{ id: 'humor', label: 'Humor', lock: 'top' }, { id: 'diario', label: 'Diário' }]).map((c) => c.id), ['diario']);
});

test('E73: arrastar no Início põe o cartão antes do outro; o do topo não sai do lugar', () => {
  assert.deepEqual(ids(arrange(CARDS, placeCard(CARDS, undefined, 'listas', 'dia')).shown), ['humor', 'listas', 'dia', 'orc', 'aviso']);
  // Soltar em cima do fixo no topo: logo depois dele.
  assert.deepEqual(ids(arrange(CARDS, placeCard(CARDS, undefined, 'aviso', 'humor')).shown), ['humor', 'aviso', 'dia', 'orc', 'listas']);
  // Sem alvo: vai para o fim. O fixo no topo não se arrasta.
  assert.deepEqual(ids(arrange(CARDS, placeCard(CARDS, undefined, 'dia', null)).shown), ['humor', 'orc', 'listas', 'aviso', 'dia']);
  assert.deepEqual(placeCard(CARDS, undefined, 'humor', null).order, ['dia', 'orc', 'listas', 'aviso']);
  // Oculto que é solto volta a aparecer.
  assert.ok(!placeCard(CARDS, hideCard(CARDS, undefined, 'orc'), 'orc', null).hidden.includes('orc'));
});

test('E73: arrastar na coluna reordena e põe cartão novo no lugar certo', () => {
  assert.deepEqual(placeSide(['x', 'y', 'z'], 'z', 'x'), ['z', 'x', 'y']);
  assert.deepEqual(placeSide(['x', 'y'], 'n', 'y'), ['x', 'n', 'y']);
  assert.deepEqual(placeSide(['x', 'y'], 'n', null), ['x', 'y', 'n']);
  assert.deepEqual(placeSide(['x', 'y'], 'x', 'x'), ['x', 'y']);
});

test('E74: menu e coluna abertos por padrão; escolha guardada', () => {
  const d = normalize({});
  assert.equal(d.settings.menuCollapsed, false);
  assert.equal(d.settings.sideCollapsed, false);
  const s = normalize({ settings: { menuCollapsed: true, sideCollapsed: true } }).settings;
  assert.equal(s.menuCollapsed && s.sideCollapsed, true);
});

test('E106: uma parte da coluna recolhida por vez; a escolha antiga do E91 continua valendo', () => {
  assert.equal(normalize({}).settings.sideFold, 'nenhuma');
  assert.equal(normalize({ settings: { sideFold: 'avisos' } }).settings.sideFold, 'avisos');
  assert.equal(normalize({ settings: { sideFold: 'xx' } }).settings.sideFold, 'nenhuma');
  assert.equal(normalize({ settings: { noticesTall: true } }).settings.sideFold, 'cartoes');
  // Depois de escolher de novo, a escolha nova manda.
  assert.equal(normalize({ settings: { noticesTall: true, sideFold: 'nenhuma' } }).settings.sideFold, 'nenhuma');
});

test('E87: no tablet deitado, uma coluna aberta por vez; notificações por padrão', () => {
  assert.equal(normalize({}).settings.midPanel, 'avisos');
  assert.equal(normalize({ settings: { midPanel: 'menu' } }).settings.midPanel, 'menu');
  assert.equal(normalize({ settings: { midPanel: 'nenhum' } }).settings.midPanel, 'nenhum');
  assert.equal(normalize({ settings: { midPanel: 'x' } }).settings.midPanel, 'avisos');
});

test('E84: arrastar põe o item no lugar do outro, e os do meio andam uma casa', () => {
  assert.deepEqual(reorder(['a', 'b', 'c', 'd'], 'a', 'c'), ['b', 'c', 'a', 'd']);
  assert.deepEqual(reorder(['a', 'b', 'c', 'd'], 'd', 'b'), ['a', 'd', 'b', 'c']);
  assert.deepEqual(reorder(['a', 'b'], 'a', 'x'), ['a', 'b']);
});
