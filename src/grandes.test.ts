import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { startEdition } from './metamorfose.ts';
import { acceptProposal, draftProposal } from './metaProposta.ts';
import { bigGoalView, doneBigGoalViews, goalChoices, metaGoalId, newBigGoal, openBigGoals, removeBigGoal, saveBigGoal, tasksOfGoal, toggleLink, withMetaGoals } from './grandes.ts';
import type { GoalView } from './objetivos.ts';
import type { AppData, Task } from './types.ts';

const T = '2026-12-11';
const goal = (id: string, pct: number, status: GoalView['status'] = 'andando'): GoalView => ({
  id, kind: 'caixinha', refId: id, area: 'financas', title: id, where: 'Finanças › Caixinhas', pct, value: '', deadline: null, status, late: '', doneAt: null, to: '',
});

test('N10.2: progresso é a média das metas ligadas (concluída conta 100; meta que sumiu sai da conta)', () => {
  const b = { ...newBigGoal(), title: 'Viajar', links: ['caixinha:a', 'caixinha:b', 'caixinha:sumiu'] };
  const v = bigGoalView(b, [goal('caixinha:a', 40), goal('caixinha:b', 70, 'concluida')], T);
  assert.equal(v.linked.length, 2);
  assert.equal(v.pct, 70, '(40 + 100) / 2');
  assert.equal(bigGoalView({ ...b, links: [] }, [], T).pct, 0);
  assert.equal(bigGoalView({ ...b, doneAt: T }, [], T).pct, 100);
});

test('N10.2: atrasado pelo prazo; ordem atrasados → prioridade → prazo; concluído vai para Concluídos', () => {
  let d: AppData = emptyData();
  const mk = (title: string, p: Partial<ReturnType<typeof newBigGoal>>) => ({ ...newBigGoal(), title, ...p });
  d = saveBigGoal(mk('baixa', { priority: 'baixa' }))(d);
  d = saveBigGoal(mk('alta', { priority: 'alta', deadline: '2027-05-01' }))(d);
  d = saveBigGoal(mk('vencido', { priority: 'baixa', deadline: '2026-12-01' }))(d);
  d = saveBigGoal(mk('feito', { doneAt: '2026-12-05' }))(d);
  const open = openBigGoals(d, [], T);
  assert.deepEqual(open.map((v) => v.goal.title), ['vencido', 'alta', 'baixa']);
  assert.equal(open[0].status, 'atrasada');
  const done = doneBigGoalViews(d);
  assert.equal(done.length, 1);
  assert.equal(done[0].kind, 'grande');
  const id = d.bigGoals[0].id;
  d = removeBigGoal(id)(d);
  assert.ok(!d.bigGoals.some((b) => b.id === id) && d.deleted[id]);
});

test('N10.2: ligar e desligar uma meta', () => {
  const b = toggleLink(newBigGoal(), 'habito:x');
  assert.deepEqual(b.links, ['habito:x']);
  assert.deepEqual(toggleLink(b, 'habito:x').links, []);
});

test('N13 2c: aceitar a proposta cria os objetivos grandes (prazo no fim do ano), uma vez só', () => {
  const d0 = startEdition(emptyData(), 2027, T);
  const ed = d0.metamorfoses[0];
  const p = { ...draftProposal(d0, ed, T), newHabits: [], goals: ['Dormir melhor', ' Juntar dinheiro ', ''] };
  const d1 = acceptProposal(d0, ed.id, p, T);
  assert.deepEqual(d1.bigGoals.map((b) => b.title).sort(), ['Dormir melhor', 'Juntar dinheiro']);
  assert.ok(d1.bigGoals.every((b) => b.deadline === '2027-12-31' && b.source === `metamorfose:${ed.id}`));
  assert.ok(d1.metamorfoses[0].proposal!.created.includes(metaGoalId(ed.id, 0)));
  // Excluir não faz voltar, nem ao abrir o app de novo (normalize).
  const d2 = removeBigGoal(metaGoalId(ed.id, 0))(d1);
  assert.equal(withMetaGoals(d2), d2);
  assert.equal(normalize(JSON.parse(JSON.stringify(d2))).bigGoals.length, 1);
});

test('N13 2c: proposta já aceita antes desta versão ganha os objetivos ao abrir o app', () => {
  const d0 = startEdition(emptyData(), 2027, T);
  const ed = d0.metamorfoses[0];
  const old = { ...d0, metamorfoses: [{ ...ed, proposal: { newHabits: [], choices: {}, quits: [], once: [], goals: ['Ler mais'], created: [], acceptedAt: T } }] } as AppData;
  const raw = JSON.parse(JSON.stringify(old));
  delete raw.bigGoals;
  const d = normalize(raw);
  assert.deepEqual(d.bigGoals.map((b) => b.title), ['Ler mais']);
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).bigGoals.length, 1, 'não repete');
});

test('4C: tarefa que faz parte de um objetivo aparece nele, sem mudar o progresso', () => {
  const task = (id: string, p: Partial<Task> = {}): Task => ({ id, title: id, notes: '', due: null, priority: 'media', tag: '', done: false, createdAt: T, doneAt: null, goalId: 'g', ...p });
  const tasks = [
    task('feita-antes', { done: true, doneAt: '2026-12-01T10:00:00Z' }), task('sem-prazo'), task('feita-agora', { done: true, doneAt: '2026-12-10T10:00:00Z' }),
    task('depois', { due: '2026-12-20' }), task('logo', { due: '2026-12-12' }), task('de-outro', { goalId: 'h' }), task('solta', { goalId: undefined }),
  ];
  assert.deepEqual(tasksOfGoal(tasks, 'g').map((t) => t.id), ['logo', 'depois', 'sem-prazo', 'feita-agora', 'feita-antes']);
  const b = { ...newBigGoal(), id: 'g', title: 'Viajar', links: ['caixinha:a'] };
  assert.equal(bigGoalView(b, [goal('caixinha:a', 40)], T).pct, 40);

  // Escolha: só os em andamento, mais o que a tarefa já tem.
  const d = { bigGoals: [b, { ...b, id: 'feito', doneAt: T }] };
  assert.deepEqual(goalChoices(d).map((x) => x.id), ['g']);
  assert.deepEqual(goalChoices(d, 'feito').map((x) => x.id), ['g', 'feito']);

  // Dados antigos ou estragados: sem ligação; a boa continua.
  const saved = normalize({ tasks: [task('ok'), { ...task('ruim'), goalId: 5 }, { ...task('antiga'), goalId: undefined }] }).tasks;
  assert.deepEqual(saved.map((t) => t.goalId), ['g', undefined, undefined]);
});
