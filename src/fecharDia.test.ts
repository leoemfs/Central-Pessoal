import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { addGratitude, autoLine, closeDay, closingDay, dayFacts, gratitudeOn, lastOfDay, offerClose, reviewToDo } from './fecharDia.ts';
import { entryDay } from './journal.ts';
import { clearMood, moodText, onlyInJournal, setMood, setMoodNote, toggleMoodTag } from './mood.ts';
import { recordSession } from './practices.ts';
import { reviewTitle, weekReview } from './review.ts';
import { saveSleep, setSleepFeel, setWater } from './saude.ts';
import { hideLocked } from './trancados.ts';
import { settle } from './umaVez.ts';
import type { AppData, Expense, Habit, JournalEntry, Task } from './types.ts';

// 2026-12-24 é quinta; 2026-12-27, domingo.
const DAY = '2026-12-24';
const SUNDAY = '2026-12-27';
const clock = { today: DAY, now: '21:30' };
/** Uma gravação como a do app: a mudança passa pelo `settle`. */
const run = (d: AppData, ...fns: ((d: AppData) => AppData)[]) => fns.reduce((x, fn) => settle(x, fn(x), clock), d);
const at = (day: string, time = '21:30') => new Date(`${day}T${time}:00`).toISOString();
const treino = recordSession({ type: 'treino', sub: 'A', title: 'Treino A', minutes: 42 }, DAY);
const curta = saveSleep(DAY, { bed: '01:00', wake: '06:40', feel: null });
const tags = (d: AppData, day = DAY) => d.moods[day]?.tags;

test('fichas do app: Exercício e Sono entram antes ou depois do rosto, e o motivo aparece', () => {
  const antes = run(emptyData(), curta, treino, setMood(4, DAY));
  assert.deepEqual(tags(antes), ['Sono', 'Exercício']);
  const depois = run(emptyData(), setMood(4, DAY), treino, curta);
  assert.deepEqual([...tags(depois)].sort(), ['Exercício', 'Sono']);
  assert.equal(autoLine(antes, DAY, DAY), 'Marcadas pelo app: dormiu 5h40 e treinou hoje. Toque para tirar.');
  assert.equal(autoLine(antes, DAY, '2026-12-25'), 'Marcadas pelo app: dormiu 5h40 e treinou. Toque para tirar.');
  assert.equal(autoLine(hideLocked(antes, ['nucleo']), DAY, DAY), 'Marcadas pelo app. Toque para tirar.', 'com o módulo trancado, sem o motivo');
  const caminhada = run(emptyData(), setMood(4, DAY), recordSession({ type: 'caminhada', sub: '', title: 'Caminhada', minutes: 30 }, DAY));
  assert.equal(autoLine(caminhada, DAY, DAY), 'Marcada pelo app: caminhou hoje. Toque para tirar.');
});

test('Sono só entra quando a noite fugiu do normal', () => {
  const noite = (bed: string, wake: string, feel: 'bem' | 'cansado' | null = null) => tags(run(emptyData(), setMood(3, DAY), saveSleep(DAY, { bed, wake, feel })));
  assert.deepEqual(noite('23:00', '07:00'), []);
  assert.deepEqual(noite('00:00', '07:00', 'bem'), [], '7h em ponto é normal');
  assert.deepEqual(noite('22:00', '07:00'), [], '9h em ponto é normal');
  assert.deepEqual(noite('00:10', '07:00'), ['Sono']);
  assert.deepEqual(noite('21:50', '07:00'), ['Sono']);
  assert.deepEqual(noite('23:00', '07:00', 'cansado'), ['Sono']);
  const cansou = run(emptyData(), setMood(3, DAY), saveSleep(DAY, { bed: '23:00', wake: '07:00', feel: null }), setSleepFeel(DAY, 'cansado'));
  assert.equal(autoLine(cansou, DAY, DAY), 'Marcada pelo app: acordou cansado. Toque para tirar.');
  assert.deepEqual(tags(run(cansou, setSleepFeel(DAY, 'bem'))), [], 'corrigiu: a ficha do app sai');
});

test('o que a pessoa marcou ou desmarcou à mão fica como está', () => {
  let d = run(emptyData(), setMood(4, DAY), curta, toggleMoodTag('Sono', DAY));
  assert.deepEqual(tags(d), [], 'desmarcou');
  d = run(d, treino, setMood(5, DAY), saveSleep(DAY, { bed: '02:00', wake: '06:00', feel: 'cansado' }));
  assert.deepEqual(tags(d), ['Exercício'], 'Sono não volta no mesmo dia');
  assert.deepEqual(tags(run(d, toggleMoodTag('Sono', DAY))), ['Exercício', 'Sono'], 'mas dá para marcar de novo à mão');
  // Marcada à mão antes do motivo: desmarcar depois também vale.
  const mao = run(emptyData(), setMood(4, DAY), toggleMoodTag('Exercício', DAY), treino);
  assert.deepEqual(tags(run(mao, toggleMoodTag('Exercício', DAY))), []);
  // Desfez o treino: some só a que o app marcou.
  const semTreino = (x: AppData): AppData => ({ ...x, sessions: [] });
  assert.deepEqual(tags(run(emptyData(), setMood(4, DAY), treino, semTreino)), []);
  assert.deepEqual(tags(run(mao, semTreino)), ['Exercício']);
});

test('a ficha do app atualiza o resumo do registro, sem mexer no texto editado no Diário', () => {
  let d = run(emptyData(), setMood(4, DAY), setMoodNote('dia corrido', DAY));
  d = { ...d, journal: d.journal.map((j) => ({ ...j, content: 'Texto maior, escrito no Diário' })) };
  d = run(d, treino);
  assert.equal(d.journal[0].summary, 'Exercício');
  assert.equal(d.journal[0].content, 'Texto maior, escrito no Diário');
  d = run(d, setMood(5, DAY), toggleMoodTag('Trabalho', DAY));
  assert.equal(d.journal[0].title, '😄 Ótimo');
  assert.equal(d.journal[0].content, 'Texto maior, escrito no Diário', 'trocar o rosto não volta o texto antigo');
  assert.equal(moodText(d, DAY), 'Texto maior, escrito no Diário');
  d = { ...d, journal: [] };
  d = run(d, setMood(2, DAY));
  assert.equal(d.journal.length, 0, 'registro excluído no Diário não volta');
  assert.equal(moodText(d, DAY), '');
});

test('registro com fotos ou formatação só se edita no Diário', () => {
  const d = run(emptyData(), setMood(4, DAY), setMoodNote('oi', DAY));
  assert.equal(onlyInJournal(d, DAY), false);
  assert.equal(onlyInJournal({ ...d, journal: d.journal.map((j) => ({ ...j, photos: [{ id: 'f', type: 'image/jpeg', w: 1, h: 1 }] })) }, DAY), true);
});

test('fechar o dia: sem texto não cria registro; com texto, um só, mesmo salvando de novo', () => {
  const base = run(emptyData(), setMood(4, DAY));
  const fechar = (text: string | null, good: string[] = []) => closeDay({ day: DAY, today: DAY, text, good, now: at(DAY) });
  const seco = run(base, fechar(''));
  assert.equal(seco.moods[DAY].closed, true);
  assert.equal(seco.journal.length, 0);
  let d = run(seco, fechar('Linha 1\nLinha 2'));
  d = run(d, fechar('Linha 1\nLinha 2'), fechar('Linha 1\nLinha 2 e 3'));
  assert.equal(d.journal.length, 1);
  assert.equal(d.journal[0].content, 'Linha 1\nLinha 2 e 3');
  assert.equal(d.journal[0].title, '🙂 Bem');
  assert.equal(run(emptyData(), fechar('oi')).journal.length, 0, 'sem rosto, nada acontece');
  assert.equal(normalize(JSON.parse(JSON.stringify(d))).moods[DAY].closed, true);
  assert.equal(run(d, setMood(5, DAY)).moods[DAY].closed, true, 'trocar o rosto não reabre o dia');
  assert.equal(run(d, clearMood(DAY)).moods[DAY], undefined);
});

test('Três coisas boas: vira registro e marca o hábito do dia fechado', () => {
  const habit = { ...normalize({ habits: [{ id: 'g', name: 'Gratidão', kind: 'construir', checks: [], link: 'gratidao', createdAt: at('2026-12-01') }] }).habits[0] } as Habit;
  let d: AppData = { ...emptyData(), habits: [habit] };
  // 00:30 de sexta: fecha a quinta.
  d = run(d, setMood(4, DAY), closeDay({ day: DAY, today: '2026-12-25', text: 'boa', good: ['café', ' ', 'sol'], now: at('2026-12-25', '00:30') }));
  assert.deepEqual(d.journal.map(entryDay), [DAY, DAY]);
  assert.equal(gratitudeOn(d, DAY)!.content, '• café\n• sol');
  assert.deepEqual(d.habits[0].checks, [DAY]);
  assert.equal(addGratitude(['', ' '], DAY, at(DAY))(d), d);
});

test('até as 4h ainda é o dia anterior; o convite vai das 20h às 4h e some com o dia fechado', () => {
  assert.equal(closingDay('2026-12-25', '03:59'), DAY);
  assert.equal(closingDay('2026-12-25', '04:00'), '2026-12-25');
  const d = run(emptyData(), setMood(4, DAY));
  assert.equal(offerClose(d, DAY, '19:59'), false);
  assert.equal(offerClose(d, DAY, '20:00'), true);
  const f = run(d, closeDay({ day: DAY, today: DAY, text: '', good: [], now: at(DAY) }));
  assert.equal(offerClose(f, DAY, '23:00'), false);
  assert.equal(offerClose(f, '2026-12-25', '01:00'), false);
  assert.equal(offerClose(d, '2026-12-25', '01:00'), true);
});

test('domingo: oferece a Revisão da semana, se ainda não foi feita', () => {
  const d = emptyData();
  assert.equal(reviewToDo(d, DAY), null);
  assert.equal(reviewToDo(d, SUNDAY), '2026-12-21');
  const feita = { id: 'r', tag: 'Revisão', title: reviewTitle('2026-12-21'), summary: '', content: 'x', photos: [], createdAt: at(SUNDAY), updatedAt: at(SUNDAY) } as JournalEntry;
  assert.equal(reviewToDo({ ...d, journal: [feita] }, SUNDAY), null);
  assert.equal(reviewToDo({ ...d, settings: { ...d.settings, hiddenModules: ['objetivos'] } }, SUNDAY), null);
});

const gasto = (o: Partial<Expense>): Expense => ({ id: Math.random().toString(36), kind: 'avulsa', seriesId: null, installment: null, installments: null, description: 'x', categoryId: 'c', amount: 10, method: 'pix', cardId: null, dueDate: DAY, purchaseDate: null, invoiceMonth: null, paidAt: DAY, createdAt: at(DAY), updatedAt: at(DAY), ...o });

test('Seu dia: conta o que já está no app, sem os módulos guardados ou trancados', () => {
  const task = (id: string, doneAt: string | null) => ({ id, title: id, notes: '', due: null, priority: 'media', tag: '', done: !!doneAt, createdAt: at(DAY), doneAt }) as Task;
  let d: AppData = { ...emptyData(), tasks: [task('a', at(DAY)), task('b', at(DAY)), task('c', null), task('d', at('2026-12-23'))] };
  d = run(d, curta, treino, setWater(DAY, 2000));
  d = { ...d, expenses: [gasto({ amount: 57.4 }), gasto({ amount: 30, cardId: 'k', purchaseDate: DAY, dueDate: '2027-01-10', paidAt: null }), gasto({ dueDate: '2026-12-20', amount: 99 })] };
  const nb = (x: string) => x.replace(/\u00a0/g, ' ');
  const texts = (x: AppData, day = DAY) => dayFacts(x, day).map((f) => nb(f.text));
  assert.deepEqual(texts(d), ['2 tarefas feitas', 'Treino, 42 min', 'Sono 5h40', 'Água 2.000 ml', 'Gastos R$ 87,40']);
  assert.deepEqual(texts(hideLocked(d, ['financas', 'nucleo'])), ['2 tarefas feitas']);
  assert.deepEqual(texts({ ...d, settings: { ...d.settings, hiddenModules: ['financas', 'agenda'] } }), ['Treino, 42 min', 'Sono 5h40', 'Água 2.000 ml']);
  assert.deepEqual(texts(d, '2026-12-25'), ['Sem gastos']);
  assert.deepEqual(texts(emptyData()), [], 'quem não usa nada não vê "Sem gastos"');
  assert.deepEqual(texts(d, '2026-12-01'), [], 'antes de começar a lançar, também não');
});

test('Seu dia: hábitos do dia, sem contar os criados depois', () => {
  const mk = (id: string, checks: string[], created: string) => ({ id, name: id, kind: 'construir', checks, days: [0, 1, 2, 3, 4, 5, 6], createdAt: at(created) });
  const d = normalize({ habits: [mk('a', [DAY], '2026-12-01'), mk('b', [], '2026-12-01'), mk('novo', [], '2026-12-26')] });
  assert.equal(dayFacts(d, DAY)[0].text, 'Hábitos 1 de 2');
});

test('os gastos dos 7 dias somam o gasto da Revisão', () => {
  const d: AppData = { ...emptyData(), expenses: [gasto({ amount: 12.5 }), gasto({ dueDate: '2026-12-21', amount: 40 }), gasto({ dueDate: SUNDAY, amount: 7 }), gasto({ kind: 'parcelada', seriesId: 's', installment: 1, installments: 2, cardId: 'k', purchaseDate: '2026-12-22', amount: 50 }), gasto({ kind: 'parcelada', seriesId: 's', installment: 2, installments: 2, cardId: 'k', purchaseDate: '2026-12-22', amount: 50 })] };
  const day = (x: string) => Number((dayFacts(d, x).find((f) => f.id === 'gastos')?.text ?? '').replace(/[^\d,]/g, '').replace(',', '.') || 0);
  const total = ['21', '22', '23', '24', '25', '26', '27'].reduce((s, x) => s + day(`2026-12-${x}`), 0);
  assert.equal(total, 159.5);
  assert.equal(weekReview(d, '2026-12-21', SUNDAY).spent, 159.5);
});

test('Diário: o resumo aparece só no registro mais recente de cada dia', () => {
  const e = (id: string, when: string) => ({ id, createdAt: when }) as JournalEntry;
  assert.deepEqual([...lastOfDay([e('a', at(DAY, '09:00')), e('b', at(DAY, '21:00')), e('c', at('2026-12-23'))])].sort(), ['b', 'c']);
});
