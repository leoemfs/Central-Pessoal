import test from 'node:test';
import assert from 'node:assert/strict';
import { finishTask, quickTask, reopenTask } from './agendaWidgets.ts';
import { normalize } from './data.ts';
import { finishNow } from './destravar.ts';
import { entender, salvarVoz } from './falar.ts';
import { settlePending } from './metaEntrevista.ts';
import { newRepeat, nextDay, nextText, repeatFor, repeatOf, rollTasks, searchTasks, skipTask } from './repeteTarefa.ts';
import { mergeData, trackChanges } from './sync.ts';
import { applyToApp, planTasks, readMark, withMark, type GTask } from './tasksSync.ts';
import type { AppData, Task } from './types.ts';
import { syncMeetingTodos } from './veioDe.ts';

const HOJE = '2026-12-29'; // terça
const as = (day: string) => new Date(`${day}T12:00:00`);
const task = (p: Partial<Task> = {}): Task => ({
  id: 't1', title: 'Pagar a internet', notes: 'boleto no e-mail', due: '2027-01-05', priority: 'alta', tag: 'casa', done: false,
  createdAt: '2026-12-01T12:00:00.000Z', doneAt: null, remind: true, goalId: 'g1', repeat: newRepeat({ freq: 'mes', until: null }, '2027-01-05', 's1'), ...p,
});
const dados = (...tasks: Task[]): AppData => ({ ...normalize({}), tasks });
const abertas = (d: AppData) => d.tasks.filter((t) => !t.done);
/** Conclui como o app: a mudança e, depois, a regra. */
const feita = (d: AppData, id: string, day: string) => rollTasks(finishTask(d, id, as(day)), day, as(day).toISOString());

test('concluir cria a próxima, contada do prazo e com tudo da anterior; uma vez só', () => {
  const d = feita(dados(task()), 't1', HOJE);
  const [n] = abertas(d);
  assert.equal(d.tasks.length, 2);
  assert.equal(n.due, '2027-02-05');
  assert.deepEqual([n.title, n.notes, n.priority, n.tag, n.remind, n.goalId, n.doneAt], ['Pagar a internet', 'boleto no e-mail', 'alta', 'casa', true, 'g1', null]);
  assert.equal(d.tasks.find((t) => t.id === 't1')!.done, true);
  assert.equal(rollTasks(d, HOJE), d);
  // e a próxima da próxima
  assert.deepEqual(abertas(feita(d, n.id, '2027-02-05')).map((t) => t.due), ['2027-03-05']);
});

test('atrasada: o dia combinado não muda e o que já passou é pulado', () => {
  assert.equal(abertas(feita(dados(task()), 't1', '2027-01-08'))[0].due, '2027-02-05');
  assert.equal(abertas(feita(dados(task()), 't1', '2027-03-20'))[0].due, '2027-04-05');
  assert.equal(abertas(feita(dados(task()), 't1', '2027-02-05'))[0].due, '2027-02-05'); // a de hoje ainda vale
});

test('dia 31, semana, ano e data para acabar', () => {
  const fim = task({ due: '2027-01-31', repeat: newRepeat({ freq: 'mes', until: null }, '2027-01-31', 's1') });
  const fev = feita(dados(fim), 't1', '2027-01-31');
  assert.equal(abertas(fev)[0].due, '2027-02-28');
  assert.equal(abertas(feita(fev, abertas(fev)[0].id, '2027-02-28'))[0].due, '2027-03-31');
  assert.equal(nextDay(newRepeat({ freq: 'semana', until: null }, '2027-01-02'), HOJE), '2027-01-09');
  assert.equal(nextDay(newRepeat({ freq: 'ano', until: null }, '2027-01-05'), HOJE), '2028-01-05');
  const ate = dados(task({ repeat: newRepeat({ freq: 'mes', until: '2027-02-05' }, '2027-01-05', 's1') }));
  const duas = feita(ate, 't1', '2027-01-05');
  const acabou = feita(duas, abertas(duas)[0].id, '2027-02-05');
  assert.equal(abertas(acabou).length, 0);
  assert.equal(rollTasks(acabou, '2028-01-01'), acabou);
});

test('desfazer tira a próxima; se ela foi mudada, fica e não duplica ao concluir de novo', () => {
  const d = feita(dados(task()), 't1', HOJE);
  const volta = rollTasks(reopenTask(d, 't1'), HOJE);
  assert.deepEqual(volta.tasks.map((t) => [t.id, t.done, t.repeat!.next]), [['t1', false, null]]);
  assert.equal(abertas(feita(volta, 't1', HOJE))[0].due, '2027-02-05');
  const mexida = { ...d, tasks: d.tasks.map((t) => (t.done ? t : { ...t, notes: 'mudou o plano' })) };
  const duas = rollTasks(reopenTask(mexida, 't1'), HOJE);
  assert.equal(abertas(duas).length, 2);
  assert.equal(repeatOf(duas.tasks.find((t) => t.id === 't1')), null);
  assert.equal(feita(duas, 't1', HOJE).tasks.length, 2);
});

test('mudar o prazo só desta vez volta ao dia combinado; para as próximas, muda o dia', () => {
  const r = task().repeat!;
  const rule = { freq: 'mes' as const, until: null };
  const uma = dados(task({ due: '2027-01-08', repeat: repeatFor(r, rule, '2027-01-08', 'one') }));
  assert.equal(abertas(feita(uma, 't1', '2027-01-08'))[0].due, '2027-02-05');
  const todas = dados(task({ due: '2027-01-08', repeat: repeatFor(r, rule, '2027-01-08', 'next') }));
  assert.equal(abertas(feita(todas, 't1', '2027-01-08'))[0].due, '2027-02-08');
  // Adiada para depois da próxima data: não nasce outra antes nem no mesmo dia.
  const longe = dados(task({ due: '2027-02-05' }));
  assert.equal(abertas(feita(longe, 't1', '2027-02-05'))[0].due, '2027-03-05');
  assert.equal(repeatFor(r, null, '2027-01-08'), null);
});

test('excluir só desta vez deixa a próxima', () => {
  const d = skipTask(dados(task()), 't1', HOJE);
  assert.deepEqual(d.tasks.map((t) => [t.due, t.done]), [['2027-02-05', false]]);
});

test('Destravar e Metamorfose também criam a próxima', () => {
  const a = rollTasks(finishNow(dados(task()), 't1', as(HOJE).toISOString()), HOJE);
  const b = rollTasks(settlePending(dados(task()), 't1', 'feito', HOJE), HOJE);
  assert.deepEqual([abertas(a)[0].due, abertas(b)[0].due], ['2027-02-05', '2027-02-05']);
});

test('tarefa da rotina e tarefa comum não repetem', () => {
  const rotina = dados(task({ origin: 'rotinas/2026-12-29/b1/0' }));
  assert.equal(feita(rotina, 't1', HOJE).tasks.length, 1);
  assert.equal(feita(dados(task({ repeat: undefined })), 't1', HOJE).tasks.length, 1);
  assert.equal(feita(dados(task({ repeat: null })), 't1', HOJE).tasks.length, 1);
});

test('tarefa de combinado: a próxima não conclui nem reabre com a reunião', () => {
  const antes = dados(task({ from: 'combinado/m1/c1' }));
  const d = feita(antes, 't1', HOJE);
  assert.equal(abertas(d)[0].from, undefined);
  assert.equal(abertas(syncMeetingTodos(antes, d)).length, 1);
  assert.equal(abertas(feita(dados(task({ from: 'nota/n1' })), 't1', HOJE))[0].from, 'nota/n1');
});

// ---------- Google Tarefas (ida e volta) ----------

const noGoogle = (t: Task, p: Partial<GTask> = {}): GTask => ({ id: `g-${t.id}`, title: t.title, notes: withMark(t.notes, t.id), due: t.due, done: t.done, updated: '2026-12-29T10:00:00.000Z', deleted: false, ...p });
const sync = (d: AppData, google: GTask[], today: string) => {
  const veio = applyToApp(d, planTasks(d, google));
  const junto = veio ? mergeData(d, veio) : d;
  return trackChanges(junto, rollTasks(junto, today), '2027-01-05T15:00:00.000Z');
};

test('concluir no Google cria a próxima no app, e ela vai para o Google sem duplicar', () => {
  const t = task();
  const d = { ...dados(t), stamps: { t1: '2026-12-29T09:00:00.000Z' } };
  const feitaLa = noGoogle(t, { done: true, updated: '2027-01-05T14:00:00.000Z' });
  const depois = sync(d, [feitaLa], '2027-01-05');
  const [n] = abertas(depois);
  assert.equal(n.due, '2027-02-05');
  const plano = planTasks(depois, [feitaLa]);
  assert.deepEqual(plano.create.map((c) => [c.due, readMark(c.notes).appId]), [['2027-02-05', n.id]]);
  // Já no Google: a marca é reconhecida e não há mais nada a fazer.
  const igual = planTasks(depois, [feitaLa, noGoogle(n)]);
  assert.deepEqual([igual.create.length, igual.update.length, igual.remove.length, igual.toApp.length, igual.deleteInApp.length], [0, 0, 0, 0, 0]);
});

test('código de série com caracteres estranhos continua valendo na marca do Google', () => {
  const d = feita(dados(task({ repeat: newRepeat({ freq: 'mes', until: null }, '2027-01-05', 'a~b/ç') })), 't1', HOJE);
  const [n] = abertas(d);
  assert.equal(readMark(withMark('', n.id)).appId, n.id);
});

test('reabrir no Google tira a próxima do app e do Google', () => {
  const d0 = { ...dados(task()), stamps: { t1: '2026-12-29T09:00:00.000Z' } };
  const d = trackChanges(d0, feita(d0, 't1', HOJE), '2026-12-29T10:00:00.000Z');
  const [n] = abertas(d);
  const jan = d.tasks.find((t) => t.id === 't1')!;
  const google = [noGoogle(jan, { done: false, updated: '2026-12-29T11:00:00.000Z' }), noGoogle(n)];
  const depois = sync(d, google, HOJE);
  assert.deepEqual(depois.tasks.map((t) => [t.id, t.done]), [['t1', false]]);
  assert.deepEqual(planTasks(depois, google).remove, [`g-${n.id}`]);
});

test('adiar no Google vale só desta vez; excluir no Google para de repetir', () => {
  const t = task();
  const d = { ...dados(t), stamps: { t1: '2026-12-29T09:00:00.000Z' } };
  const adiada = sync(d, [noGoogle(t, { due: '2027-01-12' })], HOJE);
  assert.equal(adiada.tasks[0].due, '2027-01-12');
  assert.equal(abertas(feita(adiada, 't1', '2027-01-12'))[0].due, '2027-02-05');
  assert.equal(sync(d, [noGoogle(t, { deleted: true })], HOJE).tasks.length, 0);
});

test('dois aparelhos concluem a mesma tarefa: nasce uma só', () => {
  const d0 = dados(task());
  const a = trackChanges(d0, feita(d0, 't1', '2027-01-05'), '2027-01-05T15:00:00.000Z');
  const b = trackChanges(d0, feita(d0, 't1', '2027-01-06'), '2027-01-06T15:00:00.000Z');
  const m = mergeData(a, b);
  const fim = rollTasks(m, '2027-01-06');
  assert.deepEqual(abertas(fim).map((t) => t.due), ['2027-02-05']);
});

test('parou de repetir num aparelho: a junção não traz de volta', () => {
  const d0 = trackChanges(dados(), dados(task()), '2026-12-29T08:00:00.000Z');
  const a = trackChanges(d0, { ...d0, tasks: [task({ repeat: repeatFor(task().repeat!, null, '2027-01-05') })] }, '2026-12-29T09:00:00.000Z');
  assert.equal(mergeData(a, d0).tasks[0].repeat, null);
  assert.equal(mergeData(d0, a).tasks[0].repeat, null);
});

// ---------- Escrever, falar, dados e avisos ----------

test('"todo dia 5" na voz e na folha rápida cria a tarefa que se repete', () => {
  const e = entender(normalize({}), 'tarefa pagar a internet todo dia 5', HOJE);
  assert.deepEqual(e, { tipo: 'tarefa', title: 'Pagar a internet', due: '2027-01-05', repeat: 'mes' });
  const t = salvarVoz(normalize({}), e, HOJE, as(HOJE).toISOString()).data.tasks[0];
  assert.deepEqual([t.repeat!.freq, t.repeat!.day], ['mes', '2027-01-05']);
  assert.equal(quickTask(normalize({}), 'Trocar a roupa de cama', '2027-01-02', as(HOJE), 'x', 'semana').data.tasks[0].repeat!.freq, 'semana');
  assert.equal(quickTask(normalize({}), 'Sem prazo', null, as(HOJE), 'x', 'semana').data.tasks[0].repeat, undefined);
});

test('backup: a repetição volta inteira; com defeito, a tarefa fica sem ela', () => {
  assert.deepEqual(normalize({ tasks: [task()] }).tasks[0].repeat, task().repeat);
  assert.equal(normalize({ tasks: [task({ repeat: null })] }).tasks[0].repeat, null);
  assert.equal(normalize({ tasks: [{ ...task(), repeat: { freq: 'mes', start: 'ontem' } }] }).tasks[0].repeat, undefined);
});

test('aviso ao concluir e Busca sem repetidas', () => {
  assert.equal(nextText(task(), HOJE), 'A próxima ficou para 5 de fevereiro');
  assert.equal(nextText(task({ repeat: newRepeat({ freq: 'ano', until: null }, '2027-01-05') }), HOJE), 'A próxima ficou para 5 de janeiro de 2028');
  assert.equal(nextText(task({ repeat: newRepeat({ freq: 'mes', until: '2027-01-05' }, '2027-01-05') }), HOJE), 'Era a última vez');
  assert.equal(nextText(task({ repeat: undefined }), HOJE), '');
  const d = feita(dados(task(), task({ id: 'x', repeat: undefined, done: true })), 't1', HOJE);
  assert.deepEqual(searchTasks(d.tasks).map((t) => t.id).sort(), ['rep-s1-2027-02-05', 'x']);
});
