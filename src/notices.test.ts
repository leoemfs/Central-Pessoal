import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { allNotices, badge, dismissNotices, groupNotices, metaCurta, noticeDone, noticeNewDate, snoozeNotice, snoozeOptions, snoozeUntil, visibleNotices } from './notices.ts';
import { newMed } from './remedios.ts';
import { syncRoutineAgenda } from './rotinaAgenda.ts';
import type { AppData, Expense } from './types.ts';

const today = '2026-12-08'; // terça
const now = new Date('2026-12-08T10:00:00');

function expense(id: string, dueDate: string, extra: Partial<Expense> = {}): Expense {
  return {
    id, description: `Conta ${id}`, amount: 100, categoryId: 'c', kind: 'avulsa', dueDate, paidAt: null, cardId: null,
    seriesId: null, installment: null, installments: null, createdAt: '', updatedAt: '', ...extra,
  } as unknown as Expense;
}

function base(): AppData {
  const d = emptyData();
  return {
    ...d,
    // N13: sem o convite da Metamorfose (dezembro), que tem teste próprio.
    settings: { ...d.settings, specialEvents: false },
    expenses: [expense('a', '2026-12-05'), expense('b', today), expense('c', '2026-12-12'), expense('d', '2026-12-30')],
    tasks: [
      { id: 't1', title: 'Atrasada', notes: '', due: '2026-12-07', priority: 'media', tag: '', done: false, createdAt: '', doneAt: null },
      { id: 't2', title: 'Hoje', notes: '', due: today, priority: 'media', tag: '', done: false, createdAt: '', doneAt: null },
      { id: 't3', title: 'Longe', notes: '', due: '2026-12-20', priority: 'media', tag: '', done: false, createdAt: '', doneAt: null },
    ],
    events: [
      { id: 'e1', title: 'Já passou', date: today, time: '08:00', location: '', description: '' },
      { id: 'e2', title: 'Dentista', date: '2026-12-09', time: '14:00', location: '', description: '' },
    ],
    incomes: [{ id: 'i1', seriesId: null, installment: null, description: 'Salário', sourceId: 's', amount: 5000, date: '2026-12-05', receivedAt: null, accountId: null, createdAt: '', updatedAt: '' }],
  } as AppData;
}

test('separa em Vencidos, Atrasados, Hoje e Próximos dias', () => {
  const list = allNotices(base(), today, now);
  const g = (key: string) => list.find((n) => n.key.startsWith(key))?.group;
  assert.equal(g('conta:a:'), 'vencidos');
  assert.equal(g('conta:b:'), 'hoje');
  assert.equal(g('conta:c:'), 'proximos');
  assert.equal(g('conta:d:'), undefined); // mais de 7 dias
  assert.equal(g('tarefa:t1:'), 'atrasados');
  assert.equal(g('tarefa:t2:'), 'hoje');
  assert.equal(g('tarefa:t3:'), undefined);
  assert.equal(g('compromisso:e1:'), undefined); // hora já passou
  assert.equal(g('compromisso:e2:'), 'proximos');
  const salario = list.find((n) => n.kind === 'receita');
  assert.equal(salario?.group, 'atrasados');
  assert.deepEqual(salario?.ask, { yes: 'Sim', no: 'Ainda não' });
  assert.deepEqual(groupNotices(list).map((x) => x.id), ['vencidos', 'atrasados', 'hoje', 'proximos']);
  assert.deepEqual(badge(list), { count: list.length, urgent: true });
});

test('módulo guardado não gera aviso', () => {
  const d = base();
  const list = allNotices({ ...d, settings: { ...d.settings, hiddenModules: ['financas', 'agenda'] } }, today, now);
  assert.equal(list.length, 0);
});

test('dispensar some até mudar; conta vencida fica', () => {
  let d = base();
  const list = allNotices(d, today, now);
  d = dismissNotices(d, list, today); // Limpar tudo
  const left = visibleNotices(allNotices(d, today, now), d.settings.notices, now);
  assert.deepEqual(left.map((n) => n.key), ['conta:a:2026-12-05']);
  // Mudou a data da tarefa: o aviso volta.
  const t1 = list.find((n) => n.ref === 't1')!;
  d = noticeNewDate(d, t1, today);
  const back = visibleNotices(allNotices(d, today, now), d.settings.notices, now);
  assert.ok(back.some((n) => n.key === `tarefa:t1:${today}`));
});

test('adiar esconde até a hora marcada', () => {
  let d = base();
  const n = allNotices(d, today, now).find((x) => x.ref === 't2')!;
  d = snoozeNotice(d, n.key, snoozeUntil('hora', now), now);
  assert.ok(!visibleNotices(allNotices(d, today, now), d.settings.notices, now).some((x) => x.key === n.key));
  const later = new Date('2026-12-08T11:30:00');
  assert.ok(visibleNotices(allNotices(d, today, later), d.settings.notices, later).some((x) => x.key === n.key));
});

test('horários de adiar', () => {
  assert.equal(snoozeUntil('noite', now).getHours(), 20);
  const am = snoozeUntil('amanha', now);
  assert.equal(am.getDate(), 9);
  assert.equal(am.getHours(), 8);
  assert.equal(snoozeUntil('semana', now).getDate(), 15);
  assert.ok(!snoozeOptions(new Date('2026-12-08T21:00:00')).some((o) => o.id === 'noite'));
});

test('feito paga a conta, conclui a tarefa e confirma a receita', () => {
  let d = base();
  const list = allNotices(d, today, now);
  for (const ref of ['a', 't2', 'i1']) d = noticeDone(d, list.find((n) => n.ref === ref)!, today);
  assert.equal(d.expenses.find((e) => e.id === 'a')?.paidAt, today);
  assert.equal(d.tasks.find((t) => t.id === 't2')?.done, true);
  assert.equal(d.incomes[0].receivedAt, today);
  const keys = allNotices(d, today, now).map((n) => n.ref);
  assert.ok(!keys.includes('a') && !keys.includes('t2') && !keys.includes('i1'));
});

test('N13: convite da Metamorfose no sino em dezembro, abre Eventos', () => {
  const list = allNotices(emptyData(), today, now);
  const n = list.find((x) => x.kind === 'metamorfose');
  assert.equal(n?.title, 'Pronto para a sua Metamorfose 2027?');
  assert.equal(n?.edit.to, 'eventos');
});

test('M72b: "n revisões para hoje" de Estudos, um aviso por dia, só se houver', () => {
  const d = base();
  assert.equal(allNotices(d, today, now).filter((n) => n.kind === 'estudo').length, 0);
  const q = (id: string, due: string) => ({ id, q: 'Pergunta', a: 'Resposta', step: 0, due, seen: null });
  const page = { id: 'p', parentId: null, name: 'PROCV', topicId: null, doc: { type: 'doc' }, sourceIds: [], explain: '', questions: [q('a', '2026-12-01'), q('b', today), q('c', '2026-12-20')], quiz: [], quizDone: null, updatedAt: '' };
  const withQ = { ...d, study: { ...d.study, notebooks: [{ id: 'nb', name: 'Excel', desc: '', trackId: null, pages: [page], log: [], createdAt: '', updatedAt: '' }] } } as AppData;
  const n = allNotices(withQ, today, now).find((x) => x.kind === 'estudo');
  assert.equal(n?.title, '2 revisões para hoje');
  assert.equal(n?.key, `estudo:${today}`);
  assert.equal(n?.edit.to, 'revisar');
  const hidden = { ...withQ, settings: { ...withQ.settings, hiddenModules: ['estudos'] } };
  assert.equal(allNotices(hidden, today, now).some((x) => x.kind === 'estudo'), false);
});

test('nova data pelo sino: a tarefa de rotina vira tarefa sua e não some na virada do dia', () => {
  const d0 = base();
  const rot = { ...d0.tasks[0], id: 'rt', title: 'Limpeza', due: today, origin: `rotinas/${today}/b1/0` };
  let d: AppData = { ...d0, tasks: [rot] };
  const n = { ...allNotices(base(), today, now).find((x) => x.kind === 'tarefa')!, ref: 'rt' };
  assert.equal(syncRoutineAgenda(d, '2026-12-09').tasks.length, 0); // sem adiar, a de ontem sai
  d = noticeNewDate(d, n, '2026-12-10');
  assert.deepEqual(syncRoutineAgenda(d, '2026-12-09').tasks.map((t) => [t.id, t.due]), [['rt', '2026-12-10']]);
});

test('4B: remédio acabando avisa para comprar; Comprei soma e tira o aviso; módulo guardado não avisa', () => {
  const d0 = base();
  const med = { ...newMed('m', '2026-12-01', ''), name: 'Losartana', stock: { left: 3, per: 1, box: 30 } };
  const d: AppData = { ...d0, health: { ...d0.health, meds: [med] } };
  const find = (x: AppData) => allNotices(x, today, now).find((n) => n.kind === 'remedio');
  const n = find(d)!;
  assert.deepEqual([n.title, n.meta, n.done, n.group], ['Losartana está acabando', 'Restam 3 · falta a partir de 11/12', 'Comprei', 'hoje']);
  const after = noticeDone(d, n, today);
  assert.equal(after.health.meds[0].stock!.left, 33);
  assert.equal(find(after), undefined);
  assert.equal(find({ ...d, settings: { ...d.settings, hiddenModules: ['nucleo'] } }), undefined);
  assert.equal(find({ ...d, health: { ...d.health, meds: [{ ...med, stock: null }] } }), undefined);
});

test('E78 parte 3: o detalhe curto do grupo recolhido tira o valor e o tipo da frente', () => {
  const list = allNotices(base(), today, now);
  const curto = (title: string) => metaCurta(list.find((n) => n.title === title)!);
  assert.equal(curto('Conta a'), 'venceu há 3 dias');
  assert.equal(curto('Atrasada'), 'era para ontem');
  assert.equal(curto('Hoje'), 'hoje');
  assert.equal(metaCurta({ kind: 'orcamento', meta: '92% usado · R$ 920,00 de R$ 1.000,00' }), '92% usado · R$ 920,00 de R$ 1.000,00');
  assert.equal(metaCurta({ kind: 'compromisso', meta: 'Compromisso · hoje às 15:00 · Centro' }), 'hoje às 15:00 · Centro');
  assert.equal(metaCurta({ kind: 'backup', meta: 'Seus dados ficam só neste aparelho' }), 'Seus dados ficam só neste aparelho');
});
