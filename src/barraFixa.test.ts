import { test } from 'node:test';
import assert from 'node:assert/strict';
import { todosDoMes, type TodoItem } from './afazeres.ts';
import { ABAS, abaDaRota, atalhosNoMenu } from './barraFixa.ts';
import { normalize, emptyData } from './data.ts';
import { barFor, toolOptions } from './moduleBar.ts';
import { asksBeforeHome, nextStack } from './navStack.ts';
import { alturaAoTrocar, paradas, vizinha } from './topo.ts';
import { upcomingInMonth } from './upcoming.ts';

const homeOf = (p: string) => barFor(p)?.items[1].section ?? null;
const abaDe = (r: string) => abaDaRota(r)?.modulo ?? null;
const ir = (s: string[], to: string, kind: 'open' | 'switch' = 'open') => nextStack(s, to, kind, homeOf, abaDe);

test('E112: quem já usa (ou backup sem o campo) fica na Dinâmica', () => {
  assert.equal(normalize(undefined).settings.barMode, 'dinamica');
  assert.equal(normalize({ version: 2, settings: { barMode: 'x' } }).settings.barMode, 'dinamica');
  assert.equal(normalize({ version: 2, settings: { barMode: 'fixa' } }).settings.barMode, 'fixa');
});

test('E114: no máximo 4 abas por módulo, todas de telas dele', () => {
  for (const [id, abas] of Object.entries(ABAS)) {
    assert.ok(abas.length <= 4);
    for (const a of abas) assert.equal(barFor(a.to.split('/')[0])?.id, id);
  }
  assert.equal(abaDaRota('tarefas/nova')?.aba.id, 'tarefas');
  assert.equal(abaDaRota('#/proximos')?.aba.id, 'proximos');
  assert.equal(abaDaRota('financas'), null);
});

test('E114: as abas não entram na trilha do voltar', () => {
  assert.deepEqual(ir(['inicio'], 'agenda', 'switch'), ['inicio', 'agenda']);
  assert.deepEqual(ir(['inicio', 'agenda'], 'tarefas'), ['inicio', 'tarefas']);
  assert.deepEqual(ir(['inicio', 'tarefas'], 'agenda', 'switch'), ['inicio', 'agenda']);
  assert.deepEqual(ir(['inicio'], 'proximos', 'switch'), ['inicio', 'proximos']);
  // Aberta de outra tela (uma conta que leva à Agenda): o voltar leva para lá.
  assert.deepEqual(ir(['inicio', 'financas'], 'agenda'), ['inicio', 'financas', 'agenda']);
  assert.deepEqual(ir(['inicio', 'financas', 'agenda'], 'tarefas'), ['inicio', 'financas', 'tarefas']);
  // Módulo ainda não convertido: como sempre.
  assert.deepEqual(ir(['inicio', 'financas'], 'controle'), ['inicio', 'financas', 'controle']);
  // Dinâmica: Tarefas segue em cima da Agenda.
  assert.deepEqual(nextStack(['inicio', 'agenda'], 'tarefas', 'open', homeOf), ['inicio', 'agenda', 'tarefas']);
});

test('E50 + E114: o voltar do celular pergunta em qualquer aba', () => {
  assert.equal(asksBeforeHome(['inicio', 'tarefas'], 0, homeOf, abaDe), true);
  assert.equal(asksBeforeHome(['inicio', 'tarefas'], 0, homeOf), false);
  assert.equal(asksBeforeHome(['inicio', 'financas', 'tarefas'], 1, homeOf, abaDe), false);
});

test('E112: módulo não convertido mostra as ferramentas no ⋮, sem repetir', () => {
  const fin = barFor('financas')!;
  const caixinhas = toolOptions(fin).find((t) => t.id === 'caixinhas')!;
  assert.deepEqual(atalhosNoMenu(fin, [fin.items[0], fin.items[1], caixinhas], 'financas').map((t) => t.id), ['controle', 'contas', 'caixinhas']);
  assert.deepEqual(atalhosNoMenu(fin, fin.items, 'controle').map((t) => t.id), ['contas']);
});

test('E114: deslizar passa pelas telas de dentro antes de trocar de aba', () => {
  const abas = [
    { value: 'mes', label: 'Mês', dentro: [{ value: 'desp', label: 'Despesas' }, { value: 'ent', label: 'Entradas' }] },
    { value: 'caixinhas', label: 'Caixinhas' },
    { value: 'contas', label: 'Contas', dentro: [{ value: 'contas', label: 'Contas' }, { value: 'cartoes', label: 'Cartões' }] },
  ];
  assert.equal(paradas(abas).length, 5);
  assert.deepEqual(vizinha(abas, 'mes', 'desp', 1), { aba: 'mes', tela: 'ent' });
  assert.deepEqual(vizinha(abas, 'mes', 'ent', 1), { aba: 'caixinhas', tela: null });
  assert.deepEqual(vizinha(abas, 'caixinhas', null, -1), { aba: 'mes', tela: 'ent' });
  assert.deepEqual(vizinha(abas, 'caixinhas', null, 1), { aba: 'contas', tela: 'contas' });
  assert.equal(vizinha(abas, 'mes', 'desp', -1), null);
  assert.equal(vizinha(abas, 'contas', 'cartoes', 1), null);
});

test('E114: cada tela volta à altura em que parou', () => {
  assert.equal(alturaAoTrocar(undefined, false, 100), 0);
  assert.equal(alturaAoTrocar(undefined, true, 100), 100);
  assert.equal(alturaAoTrocar(640, true, 100), 640);
  assert.equal(alturaAoTrocar(640, false, 100), 640);
});

const HOJE = '2027-01-28';
const t = (itemId: string, due: string | null, done = false, doneAt: string | null = null): TodoItem => ({ key: itemId, source: 'tarefa', parentId: itemId, itemId, title: itemId, due, done, from: '', to: '', high: false, tag: '', doneAt });

test('E114: tarefas do mês, sem nada sumir', () => {
  const todas = [t('atrasada', '2026-12-10'), t('mes', '2027-01-30'), t('fev', '2027-02-05'), t('sem', null), t('feitaDez', '2027-01-02', true, '2026-12-20T15:00:00Z'), t('feitaSemData', null, true)];
  const ids = (m: string) => todosDoMes(todas, m, HOJE).map((x) => x.itemId);
  assert.deepEqual(ids('2027-01'), ['atrasada', 'mes', 'sem', 'feitaSemData']);
  assert.deepEqual(ids('2027-02'), ['fev', 'sem']);
  assert.deepEqual(ids('2026-12'), ['atrasada', 'feitaDez']);
});

test('E114: Próximos do mês atual (com 7 dias no mínimo), do futuro e do passado', () => {
  const ev = (id: string, date: string) => ({ id, title: id, date, time: '', location: '', description: '' });
  const d = { ...emptyData(), events: [ev('antes', '2027-01-10'), ev('hoje', HOJE), ev('fev3', '2027-02-03'), ev('fev20', '2027-02-20'), ev('mar', '2027-03-01')] } as ReturnType<typeof emptyData>;
  d.tasks = [{ id: 't', title: 'dez', notes: '', due: '2026-12-10', priority: 'media', tag: '', done: true, createdAt: '', doneAt: null }] as typeof d.tasks;
  const ids = (m: string) => upcomingInMonth(d, m, HOJE).days.flatMap((x) => x.items.map((i) => i.title));
  assert.deepEqual(ids('2027-01'), ['hoje', 'fev3']);
  assert.deepEqual(ids('2027-02'), ['fev3', 'fev20']);
  assert.deepEqual(ids('2026-12'), ['dez']);
  assert.equal(upcomingInMonth(d, '2026-12', HOJE).days[0].items[0].feito, true);
});
