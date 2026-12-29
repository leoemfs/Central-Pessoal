import { test } from 'node:test';
import assert from 'node:assert/strict';
import { asksBeforeHome, backStack, cardMove, forgetScreen, historyMoves, nextStack, noteScreen, replaceTop, resumeRoute } from './navStack.ts';

const HOMES: Record<string, string> = { financas: 'financas', orcamento: 'financas', relatorios: 'financas', diario: 'diario', humor: 'diario' };
const homeOf = (p: string) => HOMES[p] ?? null;
const go = (s: string[], to: string, kind: 'open' | 'switch' = 'open') => nextStack(s, to, kind, homeOf);

/** Aperta voltar até o Início, guardando as telas por onde passou. */
function backAll(s: string[]): string[] {
  const seen: string[] = [];
  while (s.length > 1) {
    s = backStack(s);
    seen.push(s[s.length - 1]);
  }
  return seen;
}

test('ferramenta → casa do módulo → Início', () => {
  let s = go(['inicio'], 'financas', 'switch');
  s = go(s, 'orcamento', 'switch');
  assert.deepEqual(s, ['inicio', 'financas', 'orcamento']);
  assert.deepEqual(backAll(s), ['financas', 'inicio']);
});

test('trocar de ferramenta não empilha: volta direto para a casa', () => {
  let s = go(['inicio', 'financas', 'orcamento'], 'relatorios', 'switch');
  assert.deepEqual(s, ['inicio', 'financas', 'relatorios']);
});

test('abrir uma tela que já está na trilha volta até ela', () => {
  assert.deepEqual(go(['inicio', 'guardados', 'financas', 'orcamento'], 'guardados'), ['inicio', 'guardados']);
  assert.deepEqual(go(['inicio', 'guardados', 'financas', 'orcamento'], 'financas', 'switch'), ['inicio', 'guardados', 'financas']);
});

test('ir e voltar muitas vezes nunca passa do limite nem repete telas', () => {
  let s = ['inicio'];
  for (let k = 0; k < 50; k++) s = go(s, k % 2 ? 'guardados' : `estudos/notebook/${k}`);
  assert.ok(s.length <= 8);
  assert.equal(new Set(s).size, s.length);
});

test('ferramenta aberta por um link fora do módulo passa pela casa do módulo', () => {
  assert.deepEqual(go(['inicio'], 'orcamento'), ['inicio', 'financas', 'orcamento']);
});

test('gaveta e barra: módulo fica logo acima do Início', () => {
  assert.deepEqual(go(['inicio', 'guardados', 'estudos/notebook/1'], 'diario', 'switch'), ['inicio', 'diario']);
});

test('trocar a tela de cima no lugar não deixa a mesma tela duas vezes', () => {
  assert.deepEqual(replaceTop(['inicio', 'financas', 'financas/nova'], 'financas'), ['inicio', 'financas']);
  assert.deepEqual(replaceTop(['inicio'], 'agenda/hoje'), ['inicio', 'agenda/hoje']);
  assert.deepEqual(replaceTop(['inicio', 'financas'], 'inicio'), ['inicio']);
});

test('no Início, voltar continua no Início (o celular decide se sai do app)', () => {
  assert.deepEqual(backStack(['inicio']), ['inicio']);
});

test('E39: entradas do histórico a voltar e a criar ao trocar de trilha', () => {
  assert.deepEqual(historyMoves(1, 2), { back: 0, push: 1 });
  assert.deepEqual(historyMoves(2, 4), { back: 0, push: 2 });
  assert.deepEqual(historyMoves(3, 2), { back: 1, push: 0 });
  assert.deepEqual(historyMoves(3, 3), { back: 0, push: 0 });
  assert.deepEqual(historyMoves(3, 1, 2), { back: 4, push: 0 });
  assert.deepEqual(historyMoves(2, 3, 1), { back: 1, push: 1 });
});

test('E50: voltar da casa do módulo para o Início pede confirmação; das ferramentas e outras telas, não', () => {
  const homeOf = (p: string) => (p === 'financas' || p === 'orcamento' ? 'financas' : p === 'ajustes' ? null : p);
  assert.equal(asksBeforeHome(['inicio', 'financas'], 0, homeOf), true);
  assert.equal(asksBeforeHome(['inicio', 'financas', 'orcamento'], 1, homeOf), false); // Orçamento → Finanças
  assert.equal(asksBeforeHome(['inicio', 'orcamento'], 0, homeOf), false); // ferramenta não é casa
  assert.equal(asksBeforeHome(['inicio', 'ajustes'], 0, homeOf), false); // tela fora de módulo
  assert.equal(asksBeforeHome(['inicio', 'financas/nova'], 0, homeOf), false);
  assert.equal(asksBeforeHome(['inicio'], 0, homeOf), false);
});

const homeOfT = (p: string) => ({ financas: 'financas', contas: 'financas', agenda: 'agenda' })[p] ?? null;

test('E63: cada módulo lembra a última tela e os recentes ficam do mais novo ao mais antigo', () => {
  let s = { last: {} as Record<string, string>, recent: [] as string[] };
  s = noteScreen(s.last, s.recent, 'financas', homeOfT);
  s = noteScreen(s.last, s.recent, 'contas', homeOfT);
  s = noteScreen(s.last, s.recent, 'agenda', homeOfT);
  assert.deepEqual(s.recent, ['agenda', 'financas']);
  assert.equal(s.last.financas, 'contas');
  s = noteScreen(s.last, s.recent, '#/financas', homeOfT);
  assert.deepEqual(s.recent, ['financas', 'agenda']);
});

test('E63: tocar num módulo abre onde parou; dentro do módulo, a casa leva à casa', () => {
  const last = { financas: 'contas', agenda: 'agenda' };
  assert.equal(resumeRoute('financas', 'agenda', last, homeOfT), 'contas');
  assert.equal(resumeRoute('financas', 'contas', last, homeOfT), 'financas');
  assert.equal(resumeRoute('financas', 'inicio', {}, homeOfT), 'financas');
  assert.equal(resumeRoute('contas', 'agenda', last, homeOfT), 'contas');
  assert.equal(resumeRoute('inicio', 'agenda', last, homeOfT), 'inicio');
});

test('E63: empurrar o cartão para cima tira o módulo das Recentes e esquece onde parou', () => {
  const s = forgetScreen({ financas: 'contas', diario: 'humor' }, ['diario', 'financas'], 'financas');
  assert.deepEqual(s.recent, ['diario']);
  assert.deepEqual(s.last, { diario: 'humor' });
  assert.deepEqual(forgetScreen({}, ['diario'], 'agenda').recent, ['diario']);
});

const NOTAS = (p: string) => (['arquivo', 'listas', 'compras', 'precos'].includes(p) ? 'arquivo' : homeOf(p));

test('E97: de dentro de uma lista, o voltar passa pela tela de Listas', () => {
  const s = nextStack(['inicio', 'arquivo', 'listas'], 'listas/l5', 'open', NOTAS);
  assert.deepEqual(s, ['inicio', 'arquivo', 'listas', 'listas/l5']);
  assert.deepEqual(backAll(s), ['listas', 'arquivo', 'inicio']);
  // Filtro de Receitas: a receita volta para ele.
  assert.deepEqual(backAll(nextStack([...s.slice(0, 3), 'listas/receitas'], 'listas/r1', 'open', NOTAS)), ['listas/receitas', 'listas', 'arquivo', 'inicio']);
  // Vindo de outro módulo ou da barra, igual a antes.
  assert.deepEqual(nextStack(['inicio', 'financas'], 'listas/l5', 'open', NOTAS), ['inicio', 'financas', 'arquivo', 'listas/l5']);
  assert.deepEqual(nextStack(s, 'listas', 'switch', NOTAS), ['inicio', 'arquivo', 'listas']);
});

test('E97: endereço que só abre uma janela em Listas não vira um nível', () => {
  for (const x of ['nova', 'filme', 'menu', 'categorias', 'compartilhado']) assert.deepEqual(nextStack(['inicio', 'arquivo', 'listas'], `listas/${x}`, 'open', NOTAS), ['inicio', 'arquivo', `listas/${x}`]);
});

test('E97: abrir pelo cartão, voltar para ele e o que não anima', () => {
  const lista = ['inicio', 'arquivo', 'listas'];
  const dentro = [...lista, 'listas/l5'];
  assert.equal(cardMove(lista, dentro, 'listas/l5'), 'abre');
  assert.equal(cardMove(lista, dentro, null), null); // lista nova, busca, aviso: abre direto
  assert.equal(cardMove(dentro, lista, null), 'fecha');
  assert.equal(cardMove(dentro, lista.slice(0, 2), null), null); // outra tela do módulo
  assert.equal(cardMove(lista, lista, null), null);
  // Só no mesmo módulo: a lista fixada no Início abre direto.
  assert.equal(cardMove(['inicio'], ['inicio', 'arquivo', 'listas/l5'], 'listas/l5'), null);
  // Sair da própria tela de cima não é voltar para um cartão.
  assert.equal(cardMove(['inicio', 'estudos'], ['inicio'], null), null);
  // Cartão de uma tela que já estava na trilha (mapa › notebook › o mesmo mapa).
  assert.equal(cardMove(['inicio', 'estudos', 'estudos/mapa/m', 'estudos/notebook/n'], ['inicio', 'estudos', 'estudos/mapa/m'], 'estudos/mapa/m'), 'abre');
});
