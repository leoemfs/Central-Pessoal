import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData } from './data.ts';
import { emptyProfile, forgetLearned, setLearn, setSuggestOn } from './profile.ts';
import { blockPeriod, emptyReason, retratoFacts } from './retrato.ts';
import { sameSubject } from './retratoVivido.ts';
import { notSo } from './sabe.ts';
import { hideLocked } from './trancados.ts';
import type { AppData, CareerGoal, Expense, FocusSession, Habit, PracticeSession, SavingsBox, StudyCycle, Task } from './types.ts';
import { addDays } from './utils.ts';

const TODAY = '2026-12-27'; // domingo
const ago = (i: number) => addDays(TODAY, -i);
const at = (day: string) => `${day}T15:00:00.000Z`;
const every = (n: number, step: number, from = 0) => Array.from({ length: n }, (_, i) => ago(from + i * step));
interface Extra { areas?: string[]; quits?: string[]; wishes?: string[]; goals?: CareerGoal[]; cycles?: StudyCycle[]; focus?: FocusSession[] }
const make = ({ areas = [], quits = [], wishes = [], goals = [], cycles = [], focus = [], ...extra }: Extra & Partial<AppData> = {}): AppData => {
  const [d, p] = [emptyData(), emptyProfile('feito')];
  return { ...d, profile: { ...p, areas, quits, about: { ...p.about, wishes } }, career: { ...d.career, goals }, study: { ...d.study, cycles, focus }, ...extra };
};
const goal = (title: string, created: string, doneAt: string | null, p: Partial<CareerGoal> = {}): CareerGoal => ({ id: title, area: 'voce', title, note: '', deadline: null, steps: [], doneAt, createdAt: at(created), ...p });
const box = (name: string, done: string | null, deadline: string | null = null): SavingsBox => ({
  id: name, name, color: '#fff', target: 100, deadline, plan: null, moves: done ? [{ id: name, date: done, amount: 100, kind: 'deposito', note: '' } as unknown as SavingsBox['moves'][number]] : [], marks: [], realizedAt: null, accountId: null, createdAt: at('2026-01-05'),
});
const cycle = (name: string, days: string[], p: Partial<StudyCycle> = {}): StudyCycle => ({ id: name, name, trackId: '', topics: days.map((day, i) => ({ id: `${name}${i}`, status: 'feito', doneAt: day })), notebookId: null, startedAt: '2026-01-01', finishedAt: null, pausedAt: null, createdAt: at('2026-01-01'), ...p });
const focus = (day: string, label: string): FocusSession => ({ id: `${label}${day}`, mode: 'livre' as FocusSession['mode'], topicId: null, label, startedAt: at(day), endedAt: at(day), minutes: 25, log: [] });
const session = (day: string, type: PracticeSession['type'] = 'treino'): PracticeSession => ({ id: `${type}${day}`, date: day, type, sub: 'A', title: type, minutes: 30, km: null, sets: null, volume: null, feel: null, createdAt: at(day) });
const spend = (day: string, kind: Expense['kind'] = 'avulsa'): Expense => ({
  id: day + kind, kind, seriesId: null, installment: null, installments: null, description: 'x', categoryId: 'c', amount: 10, method: 'pix', cardId: null, dueDate: day, purchaseDate: null, invoiceMonth: null, paidAt: day, createdAt: at(day), updatedAt: at(day),
});
const task = (day: string): Task => ({ id: day, title: 'x', notes: '', due: null, priority: 'media', tag: '', done: true, createdAt: at(day), doneAt: at(day) });
const habit = (name: string, checks: string[], p: Partial<Habit> = {}): Habit => ({
  id: name, name, color: '#fff', kind: 'construir', checks, days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [], startDate: '', goal: null, unit: '', step: 1,
  amounts: {}, attrs: [], link: '', createdAt: at(checks.length ? [...checks].sort()[0] : TODAY), pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const lines = (d: AppData, block: 'conquistas' | 'desejado') => retratoFacts(d, TODAY).filter((f) => f.block === block).map((f) => [f.text, f.from]);

test('M62b: quanto tempo uma meta costuma levar', () => {
  const goals = [goal('a', '2026-01-10', '2026-03-10'), goal('b', '2026-03-01', '2026-05-10'), goal('c', '2026-06-01', '2026-07-20')];
  assert.deepEqual(lines(make({ goals }), 'conquistas'), [['Você costuma alcançar uma meta em **cerca de 2 meses**', '3 metas alcançadas, da criação até o fim']]);
  assert.deepEqual(lines(make({ goals: goals.slice(1) }), 'conquistas'), []); // só 2
  // Anotada no dia em que ficou pronta não conta; tempos muito diferentes não são costume.
  assert.deepEqual(lines(make({ goals: [...goals.slice(1), goal('d', '2026-08-01', '2026-08-01')] }), 'conquistas'), []);
  assert.deepEqual(lines(make({ goals: [goal('a', '2026-01-01', '2026-01-04'), goal('b', '2026-02-01', '2026-04-01'), goal('c', '2025-01-01', '2026-06-01')] }), 'conquistas'), []);
  const quick = (n: number) => make({ goals: [1, 3, 5].map((m) => goal(`g${m}`, `2026-0${m}-01`, addDays(`2026-0${m}-01`, n))) });
  assert.match(lines(quick(9), 'conquistas')[0][0], /cerca de 9 dias/);
  assert.match(lines(quick(20), 'conquistas')[0][0], /cerca de 3 semanas/);
});

test('M62b: metas e caixinhas com prazo, contando a que passou da data', () => {
  // Criadas e prontas no mesmo dia: só o prazo interessa aqui.
  const g = (id: string, done: string | null, deadline: string) => goal(id, done ?? '2026-01-01', done, { deadline });
  const goals = [g('a', '2026-02-10', '2026-02-20'), g('b', '2026-04-10', '2026-04-10'), g('c', null, '2026-05-01'), g('futura', null, '2027-05-01')];
  assert.deepEqual(lines(make({ goals, boxes: [box('Viagem', '2026-07-01', '2026-08-01')] }), 'conquistas'), [['**3 das suas 4** metas com prazo ficaram prontas a tempo', 'Objetivos e Caixinhas']]);
  assert.deepEqual(lines(make({ goals: goals.slice(0, 2), boxes: [box('Viagem', '2026-07-01', '2026-08-01')] }), 'conquistas'), [['**Todas as suas 3** metas com prazo ficaram prontas a tempo', 'Objetivos e Caixinhas']]);
  // Metade fora do prazo: não é uma conquista, e o app não cobra.
  assert.deepEqual(lines(make({ goals: [...goals, g('d', '2026-06-10', '2026-06-01')] }), 'conquistas'), []);
});

test('M62b: o período mais forte, sem empate nem arrumação de um dia só', () => {
  const g = (id: string, done: string) => goal(id, done, done);
  const oct = [g('a', '2026-10-02'), g('b', '2026-10-20')];
  const d = make({ goals: [...oct, g('c', '2026-06-01')], boxes: [box('Viagem', '2026-10-25')] });
  assert.deepEqual(lines(d, 'conquistas'), [['Seu período mais forte foi **outubro**, com 3 conquistas', '2 metas e 1 caixinha']]);
  assert.deepEqual(lines(make({ goals: oct, boxes: [box('Viagem', '2026-10-25')] }), 'conquistas'), []); // nada com que comparar
  assert.deepEqual(lines(make({ goals: ['a', 'b', 'c'].map((x) => g(x, '2026-10-02')).concat(g('d', '2026-06-01')) }), 'conquistas'), []);
  const last = make({ goals: [g('a', '2025-10-02'), g('b', '2025-10-20'), g('c', '2026-06-01')], cycles: [cycle('Inglês', [], { finishedAt: '2025-10-05' })] });
  assert.deepEqual(lines(last, 'conquistas'), [['Seu período mais forte foi **outubro de 2025**, com 3 conquistas', '2 metas e 1 estudo']]);
  assert.deepEqual(lines(make({ goals: [g('a', ago(1)), g('b', ago(5)), g('c', ago(9)), g('d', '2026-06-01')] }), 'conquistas'), [['Seu período mais forte é **este mês**, com 3 conquistas', '3 metas']]);
  // "Esquecer o que percebeu", módulo trancado e a chave de Inteligência.
  assert.deepEqual(lines(forgetLearned('2026-10-10')(d), 'conquistas'), []);
  assert.deepEqual(lines(hideLocked(d, ['financas']), 'conquistas'), []);
  assert.deepEqual(lines(setLearn('mais', false)(d), 'conquistas'), []);
  assert.equal(emptyReason(setLearn('mais', false)(d), 'conquistas', TODAY), 'desligado');
  assert.equal(emptyReason(make({ goals: oct }), 'conquistas', TODAY), 'cedo');
  assert.equal(emptyReason(make({ goals: [...oct, g('c', '2026-06-01')] }), 'conquistas', TODAY), 'nada');
  assert.deepEqual([blockPeriod(d, 'conquistas', TODAY), blockPeriod(d, 'desejado', TODAY)], ['desde o começo', 'últimos 3 meses']);
  assert.equal(blockPeriod(forgetLearned('2026-10-10')(d), 'conquistas', TODAY), 'desde 10/10');
});

test('M62c: quis cuidar do dinheiro e anotou, sem contar a conta fixa', () => {
  const d = make({ areas: ['dinheiro'], expenses: every(22, 1).map((x) => spend(x)) });
  assert.deepEqual(lines(d, 'desejado'), [['Você quis **cuidar do dinheiro** e anotou gastos em 22 dos últimos 30 dias', 'Entrevista e Finanças']]);
  assert.deepEqual(lines(make({ areas: ['dinheiro'], expenses: every(22, 1).map((x) => spend(x, 'fixa')) }), 'desejado'), []);
  assert.deepEqual(lines(make({ areas: ['dinheiro'], expenses: every(11, 1).map((x) => spend(x)) }), 'desejado'), []); // pouco
  assert.deepEqual(lines(make({ areas: ['corpo'], expenses: d.expenses }), 'desejado'), []); // não é o que a pessoa quis
  assert.deepEqual(lines(setSuggestOn('financas', false)(d), 'desejado'), []);
  assert.deepEqual(lines(hideLocked(d, ['financas']), 'desejado'), []);
  assert.deepEqual(lines(forgetLearned(ago(10))(d), 'desejado'), []);
  assert.match(lines(forgetLearned(ago(23))(d), 'desejado')[0][0], /22 dos últimos 24 dias/);
});

test('M62c: quis cuidar do corpo e parou, sem repetir o que Hábitos já disse', () => {
  const using = { moods: { [TODAY]: { v: 4 as const, tags: [], note: '', journalId: null } } };
  const spread = every(4, 14, 24).map((x) => session(x)); // 1 treino a cada 2 semanas: pouco para Hábitos dizer que parou
  const d = make({ ...using, areas: ['corpo'], sessions: spread });
  assert.deepEqual(retratoFacts(d, TODAY).map((f) => [f.text, f.from, f.warn]), [['Você quis **cuidar do corpo**, mas está há 3 semanas sem treino nem caminhada', 'Entrevista e Corpo e mente', true]]);
  assert.deepEqual(lines(make({ areas: ['corpo'], sessions: spread }), 'desejado'), []); // parou de usar o app
  assert.deepEqual(lines(make({ ...using, areas: ['corpo'], sessions: spread.slice(0, 3) }), 'desejado'), []); // quase não registra aqui
  assert.deepEqual(lines(make({ ...using, areas: ['corpo'], sessions: [...spread, session(ago(3), 'yoga')] }), 'desejado'), []);
  assert.deepEqual(lines(setLearn('falta', false)(d), 'desejado'), []);
  // Treino frequente que parou: quem fala é Hábitos; com "Não é bem assim" lá, aqui também não volta.
  const often = make({ ...using, areas: ['corpo'], sessions: every(12, 2, 24).map((x) => session(x)) });
  const [stop, ...rest] = retratoFacts(often, TODAY);
  assert.equal(stop.id, `retrato:parou:treino:${ago(24)}`);
  assert.deepEqual(rest, []);
  assert.deepEqual(retratoFacts(notSo(stop.id)(often), TODAY), []);
  // Hábito marcado à mão também é se mexer; pausado, a pessoa parou de propósito.
  assert.deepEqual(lines(make({ areas: ['corpo'], habits: [habit('Correr', every(10, 2))] }), 'desejado'), [['Você quis **cuidar do corpo** e se mexeu em 10 dos últimos 30 dias', 'Entrevista e Corpo e mente']]);
  assert.deepEqual(lines(make({ ...using, areas: ['corpo'], sessions: spread, habits: [habit('Correr', [], { pauses: [{ from: ago(20), to: null }] })] }), 'desejado'), []);
});

test('M62c: rotina, mente, calma e largar hábitos; no máximo 3 áreas, na ordem da pessoa', () => {
  const quit = (name: string, days: number, p: Partial<Habit> = {}) => habit(name, [], { kind: 'abandonar', startDate: ago(days), ...p });
  const d = make({
    areas: ['bemestar', 'rotina', 'mente'], quits: ['doce'], tasks: every(14, 2).map(task), sessions: every(8, 3).map((x) => session(x, 'meditacao')), cycles: [cycle('Excel', every(5, 2))],
    habits: [habit('Ler 10 páginas', every(4, 2, 11)), quit('Doce', 23), quit('Refrigerante', 5)],
  });
  const all = [
    ['Você quis **ter mais calma** e teve um momento de calma em 8 dos últimos 30 dias', 'Entrevista e Corpo e mente'],
    ['Você quis **organizar a rotina** e concluiu tarefas ou blocos em 14 dos últimos 30 dias', 'Entrevista e Tarefas'],
    ['Você quis **cuidar da mente** e estudou ou leu em 9 dos últimos 30 dias', 'Entrevista, Estudos e Hábitos'],
    ['Você quis **largar hábitos** e está há 23 dias sem recaída', 'Entrevista e Hábitos · Doce'],
  ];
  assert.deepEqual(lines(d, 'desejado'), all.slice(0, 3));
  assert.deepEqual(lines(notSo('retrato:quis:bemestar:sim')(d), 'desejado'), all.slice(1)); // a próxima entra no lugar
  assert.deepEqual(lines(make({ quits: ['doce'], habits: [quit('Doce', 40, { slips: [ago(5)] })] }), 'desejado'), []); // recaída não vira frase
});

test('M62c: desejo escrito, só com meta ou estudo do mesmo assunto', () => {
  for (const [a, b] of [['Aprender inglês', 'Inglês básico'], ['Ler mais livros', 'Ler 12 livros'], ['Viajar mais', 'viajar mais'], ['Aprender a tocar violão', 'Violão para iniciantes']]) assert.ok(sameSubject(a, b), `${a} = ${b}`);
  for (const [a, b] of [['Aprender inglês', 'Aprender violão'], ['Viajar mais com a família', 'Jantar com a família'], ['Mais', 'Curso'], ['', '']]) assert.ok(!sameSubject(a, b), `${a} ≠ ${b}`);
  const wish = (extra: Parameters<typeof make>[0]) => lines(make({ wishes: ['Aprender inglês'], ...extra }), 'desejado');
  assert.deepEqual(wish({}), []);
  assert.deepEqual(wish({ cycles: [cycle('Inglês A1', every(5, 3))], focus: [...every(4, 3, 1).map((x) => focus(x, 'Inglês')), focus(ago(2), 'Violão')] }), [['Você quer **aprender inglês** e já estudou em 9 dias', 'Conte sobre você e Estudos']]);
  assert.deepEqual(wish({ cycles: [cycle('Inglês A1', every(2, 3))] }), []);
  const steps = [true, true, false].map((done, i) => ({ id: `${i}`, text: 'x', done }));
  assert.deepEqual(wish({ goals: [goal('Inglês fluente', ago(50), null, { steps })] }), [['Você quer **aprender inglês** e já fez 2 de 3 passos da meta', 'Conte sobre você e Objetivos']]);
  assert.deepEqual(wish({ goals: [goal('Aprender inglês', ago(50), ago(45))] }), [['Você quis **aprender inglês** e alcançou a meta em 12/11', 'Conte sobre você e Objetivos']]);
  // Parou de estudar; estudo pausado, não.
  const using = { moods: { [TODAY]: { v: 4 as const, tags: [], note: '', journalId: null } } };
  const old = every(5, 3, 30);
  assert.deepEqual(wish({ ...using, cycles: [cycle('Inglês A1', old)] }), [['Você quer **aprender inglês**, mas está há 4 semanas sem estudar', 'Conte sobre você e Estudos']]);
  assert.deepEqual(wish({ ...using, cycles: [cycle('Inglês A1', old, { pausedAt: ago(20) })] }), []);
  assert.equal(emptyReason(make(), 'desejado', TODAY), 'contar');
  assert.equal(emptyReason(make({ wishes: ['Aprender inglês'] }), 'desejado', TODAY), 'nada');
});
