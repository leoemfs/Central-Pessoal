import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from './data.ts';
import { startFreeDay } from './diaLivre.ts';
import { newNote } from './notas.ts';
import { countHomeSug, setLearn, setSuggestOn, snoozeSug } from './profile.ts';
import { undoBetween } from './sabe.ts';
import { allSugs, daysText, habitSugs, inOrder, moneySugs, noteSugs, type Sug } from './sugestoesModulos.ts';
import type { AppData, Expense, Habit, SuggestArea } from './types.ts';
import { addDays, addMonths, fromISO } from './utils.ts';

const TODAY = '2026-12-26'; // sábado
const ago = (n: number) => addDays(TODAY, -n);
const iso = (day: string, h = 12) => { const d = fromISO(day); d.setHours(h); return d.toISOString(); };
const base = (extra: Partial<AppData> = {}): AppData => ({ ...normalize({}), ...extra });
/** O espaço de "R$ 390" é o que não quebra a linha. */
const plain = (s: string) => s.replace(/\u00a0/g, ' ');

// ---------- Notas ----------
const note = (title: string, content = '', day = TODAY, extra = {}) => newNote('n1', 'nota', iso(day), { title, content, ...extra });
const ofNote = (n: ReturnType<typeof note>, extra: Partial<AppData> = {}, now = '10:00') => noteSugs(base({ notes: [n], ...extra }), TODAY, now)[0];

test('nota com dia marcado vira compromisso; a nota vai para Arquivados, e Desfazer volta tudo', () => {
  const d = base({ notes: [note('Dentista terça 15h')] });
  const s = noteSugs(d, TODAY, '10:00')[0];
  assert.deepEqual([s.id, s.title, s.why, s.where, s.after, s.label], ['nota:n1', 'Marcar dentista na terça', 'Está na nota **"Dentista terça 15h"**, de hoje.', 'Agenda', 'Dentista, ter 29/12 às 15:00', 'Pôr na Agenda']);
  const after = s.apply(d);
  const e = after.events.at(-1)!;
  assert.deepEqual([e.title, e.date, e.time], ['Dentista', '2026-12-29', '15:00']);
  assert.deepEqual([after.notes[0].archived, after.notes[0].became], [true, { kind: 'compromisso', id: e.id }]);
  assert.deepEqual(noteSugs(after, TODAY, '10:00'), []);
  // O que veio depois (outro compromisso) fica.
  const later = { ...after, events: [...after.events, { ...e, id: 'outro' }] };
  const back = undoBetween(d, after)(later);
  assert.deepEqual([back.notes, back.events.map((x) => x.id)], [d.notes, [...d.events.map((x) => x.id), 'outro']]);
});

test('nota: "terça" é a terça depois do dia em que foi escrita; o que passou não vira sugestão', () => {
  assert.equal(ofNote(note('Dentista terça 15h', '', '2026-12-20')), undefined);
  assert.equal(ofNote(note('Reunião com a Ana hoje às 9h')), undefined);
  assert.equal(ofNote(note('Reunião com a Ana hoje às 18h'))?.title, 'Marcar reunião com a Ana para hoje');
  assert.equal(ofNote(note('O jantar de sexta foi ótimo')), undefined);
});

test('nota: dia no texto usa o título; coisa a fazer vira tarefa com prazo', () => {
  const s = ofNote(note('Dentista', 'terça 15h, levar os exames'));
  assert.equal(s.after, 'Dentista, ter 29/12 às 15:00');
  const d = base({ notes: [note('Pagar o IPVA dia 10')] });
  const t = noteSugs(d, TODAY, '10:00')[0];
  assert.deepEqual([t.title, t.where, t.after], ['Pôr "Pagar o IPVA" nas tarefas', 'Agenda · Tarefas', 'Pagar o IPVA, até dom 10/01']);
  const made = t.apply(d);
  assert.deepEqual([made.tasks[0].title, made.tasks[0].due, made.notes[0].became?.kind], ['Pagar o IPVA', '2027-01-10', 'tarefa']);
});

test('nota: texto comprido, dois dias, repetição, lembrete, ideia e o que já está na Agenda ficam fora', () => {
  assert.equal(ofNote(note('Viagem', `${'Muita coisa para pensar antes de decidir. '.repeat(5)}Sair na sexta`)), undefined);
  assert.equal(ofNote(note('Prova terça ou quinta', 'ver quarta')), undefined);
  assert.equal(ofNote(note('Academia toda segunda')), undefined);
  assert.equal(ofNote(note('Dentista terça 15h', '', TODAY, { remindAt: '2026-12-28T09:00' })), undefined);
  assert.equal(ofNote(note('Dentista terça 15h', '', TODAY, { kind: 'ideia' })), undefined);
  assert.equal(ofNote(note('Dentista terça 15h'), { events: [{ id: 'e', title: 'dentista', date: '2026-12-29', time: '', location: '', description: '' }] }), undefined);
});

test('nota com lista de compras vai para Listas, sem o que já estava marcado', () => {
  const d = base({ notes: [note('Compras', 'arroz\nfeijão\n2 kg tomate\n[x] leite\nparafuso\novos')] });
  const s = noteSugs(d, TODAY)[0];
  assert.deepEqual([s.title, s.why, s.where, s.after, s.label], ['Levar "Compras" para Listas', 'A nota tem **5 itens**, e 4 são de mercado.', 'Listas · Mercado', 'Compras, com 5 itens', 'Levar para Listas']);
  const after = s.apply(d);
  const list = after.lists.find((l) => l.id === after.notes[0].became?.id)!;
  assert.deepEqual(list.items.map((i) => [i.text, i.qty]), [['Arroz', null], ['Feijão', null], ['Tomate', 2], ['Parafuso', null], ['Ovos', null]]);
  const back = undoBetween(d, after)(after);
  assert.deepEqual([back.lists, back.products, back.notes], [d.lists, d.products, d.notes]);
});

test('lista: numa linha só, com cabeçalho no texto; receita e texto comum ficam fora', () => {
  assert.equal(ofNote(note('', 'Comprar no mercado:\narroz, feijão, leite e café'))?.after, 'Comprar no mercado, com 4 itens');
  assert.equal(ofNote(note('', 'arroz\nfeijão\nleite'))?.after, 'Compras, com 3 itens');
  assert.equal(ofNote(note('Receita de bolo', 'ovos\nleite\nfarinha de trigo')), undefined);
  assert.equal(ofNote(note('Ideias', 'mudar o quarto\npintar a sala\ntrocar a cama')), undefined);
});

// ---------- Finanças ----------
let seq = 0;
const spend = (day: string, amount: number, description: string, extra: Partial<Expense> = {}): Expense => ({
  id: `e${seq++}`, kind: 'avulsa', seriesId: null, installment: null, installments: null, description, categoryId: 'lazer', amount, method: 'pix', cardId: null,
  dueDate: day, purchaseDate: null, invoiceMonth: null, paidAt: day, createdAt: iso(day), updatedAt: iso(day), ...extra,
});
const gym = (...days: string[]) => days.map((x) => spend(x, 99.9, 'Academia'));
const cat = (id: string, name: string) => ({ id, name, icon: 'tag', color: '#22c55e' });
const money = (expenses: Expense[], extra: Partial<AppData> = {}) => base({ expenses, categories: [cat('lazer', 'Lazer')], ...extra });

test('gasto repetido 3 meses vira conta fixa a partir do mês que vem', () => {
  const d = money(gym('2026-10-10', '2026-11-10', '2026-12-10'));
  const [s, ...rest] = moneySugs(d, TODAY);
  assert.equal(rest.length, 0);
  assert.deepEqual([s.title, s.why, s.where, plain(s.after)], ['Academia vira conta fixa', 'Você lançou em **3 meses seguidos**, sempre no dia **10** e com o mesmo valor.', 'Contas fixas · a partir de janeiro', 'Academia, R$ 99,90 todo dia 10']);
  const after = s.apply(d);
  assert.equal(after.series.length, 1);
  assert.equal(after.expenses.filter((e) => e.kind === 'fixa').map((e) => e.dueDate).sort()[0], '2027-01-10');
  assert.deepEqual(moneySugs(after, TODAY), []);
  const back = undoBetween(d, after)(after);
  assert.deepEqual([back.series, back.expenses], [d.series, d.expenses]);
});

test('conta fixa: não sugere com 2 meses, duas vezes no mês, valor ou dia muito diferente, nem no vale', () => {
  const none = (xs: Expense[]) => assert.deepEqual(moneySugs(money(xs), TODAY), []);
  none(gym('2026-11-10', '2026-12-10'));
  none(gym('2026-10-10', '2026-11-10', '2026-12-10', '2026-12-20'));
  none(gym('2026-10-02', '2026-11-20', '2026-12-10'));
  none([...gym('2026-10-10', '2026-11-10'), spend('2026-12-10', 180, 'Academia')]);
  none(gym('2026-10-10', '2026-11-10', '2026-12-10').map((e) => ({ ...e, method: 'vale' as const, voucherId: 'v' })));
  // Este mês ainda não foi lançado e o dia já passou: espera o próximo lançamento.
  none(gym('2026-09-10', '2026-10-10', '2026-11-10'));
});

const months = (values: number[]) => values.map((v, i) => spend(`${addMonths('2026-12', i - 3)}-05`, v, `Passeio ${i}`));
test('categoria acima do normal e sem limite ganha limite', () => {
  const d = money(months([380, 400, 390, 520]));
  const [s] = moneySugs(d, TODAY);
  assert.deepEqual([plain(s.title), plain(s.why), s.before, plain(s.after)], ['Limite de R$ 390 para Lazer', 'Já foram **R$ 520** em dezembro. O normal é **R$ 390** por mês.', 'sem limite', 'R$ 390 por mês']);
  assert.deepEqual(s.apply(d).budgets, { lazer: 390 });
  assert.deepEqual(undoBetween(d, s.apply(d))(s.apply(d)).budgets, {});
  assert.deepEqual(moneySugs({ ...d, budgets: { lazer: 800 } }, TODAY), []); // com limite, o sino já avisa
  assert.deepEqual(moneySugs(money(months([380, 400, 390, 430])), TODAY), []);
  assert.deepEqual(moneySugs(money(months([0, 400, 390, 520]).slice(1)), TODAY), []); // sem 3 meses, não há normal
});

// ---------- Hábitos ----------
const habit = (id: string, name: string, done: (day: string) => boolean, extra: Partial<Habit> = {}): Habit => {
  const [h] = normalize({ habits: [{ id, name, kind: 'construir', createdAt: iso(ago(60)), checks: Array.from({ length: 60 }, (_, i) => ago(i)).filter(done), ...extra }] }).habits;
  return h;
};
const wd = (day: string) => fromISO(day).getDay();

test('hábito: tira o dia da semana que não dá certo', () => {
  const d = base({ habits: [habit('h', 'Ler 20 min', (x) => wd(x) !== 0 || x === ago(6))] });
  const [s, ...rest] = habitSugs(d, TODAY);
  assert.equal(rest.length, 0);
  assert.deepEqual([s.title, s.why, s.before, s.after, s.label], ['Ler 20 min sem o domingo', 'Você fez em **1 de 8 domingos**. Nos outros dias, em **48 de 48**.', 'todos os dias', 'segunda a sábado', 'Tirar o domingo']);
  const after = s.apply(d);
  assert.deepEqual(after.habits[0].days, [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(undoBetween(d, after)(after).habits, d.habits);
  assert.deepEqual(habitSugs(after, TODAY), []);
});

test('hábito: dia acrescentado agora não conta como falta', () => {
  const d = base({ habits: [habit('h', 'Ler', (x) => wd(x) !== 0, { daysFrom: { 0: ago(10) } })] });
  assert.deepEqual(d.habits[0].daysFrom, { 0: ago(10) });
  assert.deepEqual(habitSugs(d, TODAY), []);
});

test('hábito esquecido 5 vezes: pausa 1 semana e volta sozinho', () => {
  const d = base({ habits: [habit('h', 'Violão', (x) => x < ago(5))] });
  const [s] = habitSugs(d, TODAY);
  assert.deepEqual([s.title, s.why, s.after], ['Pausar Violão por 1 semana', 'Ficou de fora nos últimos **5 dias**. Na pausa não conta como falha, e ele volta sozinho.', 'volta em 02/01']);
  const after = s.apply(d);
  assert.deepEqual(after.habits[0].pauses, [{ from: TODAY, to: '2027-01-01' }]);
  assert.deepEqual(habitSugs(after, TODAY), []);
  // Voltou da pausa: a conta começa de novo.
  assert.deepEqual(habitSugs(after, '2027-01-04'), []);
  assert.deepEqual(habitSugs(base({ habits: [habit('h', 'Violão', (x) => x < ago(4))] }), TODAY), []); // só 4 dias
  assert.deepEqual(habitSugs(startFreeDay(TODAY)(d), TODAY), []);
  assert.deepEqual(habitSugs(setLearn('falta', false)(d), TODAY), []);
});

test('dias em texto', () => {
  assert.equal(daysText([0, 1, 2, 3, 4, 5, 6]), 'todos os dias');
  assert.equal(daysText([1, 2, 3, 4, 5]), 'segunda a sexta');
  assert.equal(daysText([5, 1, 3]), 'segunda, quarta e sexta');
  assert.equal(daysText([0, 6]), 'sábado e domingo');
});

// ---------- Ordem e chaves ----------
const sug = (area: SuggestArea, id: string, date?: string): Sug => ({ area, id, date, icon: '', title: '', why: '', where: '', before: '', after: '', label: '', done: ['', ''], apply: (d) => d });
const order = (list: Sug[], d = base(), today = TODAY) => inOrder(list, d.profile, today).map((s) => s.id);

test('Início: o que tem data primeiro, depois uma de cada assunto, sem repetir no dia', () => {
  const list = [sug('notas', 'n1', '2026-12-29'), sug('notas', 'n2', '2026-12-30'), sug('rotina', 'r1'), sug('rotina', 'r2'), sug('financas', 'f1'), sug('habitos', 'h1')];
  const first = order(list);
  assert.equal(first[0], 'n1');
  assert.deepEqual([...first.slice(1, 4)].sort(), ['f1', 'h1', 'r1']);
  assert.deepEqual([...first.slice(4)].sort(), ['n2', 'r2']);
  // Respondeu uma de Notas: a próxima é de outro assunto, a mesma que já estava à vista.
  assert.equal(order(list.slice(1), countHomeSug(TODAY, 'notas')(base()))[0], first[1]);
  // O assunto que começa muda a cada dia.
  const rest = list.slice(2);
  assert.equal(new Set([0, 1, 2, 3].map((n) => order(rest, base(), addDays(TODAY, n))[0])).size, 3);
});

test('chaves, módulo guardado e "Agora não" calam só o assunto', () => {
  const d = base({ notes: [note('Dentista terça 15h')], expenses: gym('2026-10-10', '2026-11-10', '2026-12-10'), habits: [habit('h', 'Violão', (x) => x < ago(5))] });
  const areas = (x: AppData) => allSugs(x, TODAY, '10:00').map((s) => s.area).sort();
  assert.deepEqual(areas(d), ['financas', 'habitos', 'notas']);
  assert.deepEqual(areas(setSuggestOn('notas', false)(d)), ['financas', 'habitos']);
  assert.deepEqual(areas({ ...d, settings: { ...d.settings, hiddenModules: ['financas'] } }), ['habitos', 'notas']);
  assert.deepEqual(areas({ ...d, settings: { ...d.settings, hiddenModules: ['agenda'] } }), ['financas', 'habitos']);
  assert.deepEqual(areas(snoozeSug('habito:h:pausa', TODAY)(d)), ['financas', 'notas']);
  const saved = normalize(JSON.parse(JSON.stringify(countHomeSug(TODAY, 'notas')(setSuggestOn('habitos', false)(d)))));
  assert.deepEqual([saved.profile.suggest.off, saved.profile.suggest.answered], [['habitos'], { day: TODAY, n: 1, areas: ['notas'] }]);
});
