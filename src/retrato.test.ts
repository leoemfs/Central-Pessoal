import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { isScheduled, weekday } from './habits.ts';
import { nextStack } from './navStack.ts';
import { emptyProfile, forgetLearned, setLearn, setSuggestOn } from './profile.ts';
import { emptyReason, retratoCard, retratoFacts, retratoPeriod, type RetratoFact } from './retrato.ts';
import { notSo, showAgain } from './sabe.ts';
import { moduleOf } from './setup.ts';
import { hideLocked } from './trancados.ts';
import type { AppData, Expense, Habit, MoodEntry, PracticeSession } from './types.ts';
import { addDays } from './utils.ts';

const TODAY = '2026-12-27'; // domingo
const make = (extra: Partial<AppData> = {}): AppData => ({ ...emptyData(), profile: emptyProfile('pulou'), ...extra });
const ago = (i: number) => addDays(TODAY, -i);
const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ago(from + i));
const mood = (v: number): MoodEntry => ({ v: v as MoodEntry['v'], tags: [], note: '', journalId: null });
const moods = (days: string[], v: (day: string, i: number) => number) => Object.fromEntries(days.map((day, i) => [day, mood(v(day, i))]));
const habit = (id: string, checks: string[], p: Partial<Habit> = {}): Habit => ({
  id, name: id, color: '#fff', kind: 'construir', checks, days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [], startDate: '', goal: null, unit: '', step: 1,
  amounts: {}, attrs: [], link: '', createdAt: `${checks.length ? [...checks].sort()[0] : TODAY}T15:00:00.000Z`, pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const between = (a: string, b: string, ok: (day: string) => boolean = () => true) => {
  const out: string[] = [];
  for (let day = a; day <= b; day = addDays(day, 1)) if (ok(day)) out.push(day);
  return out;
};
const session = (day: string, type: PracticeSession['type'] = 'treino'): PracticeSession => ({ id: `${type}${day}`, date: day, type, sub: 'A', title: type, minutes: 30, km: null, sets: null, volume: null, feel: null, createdAt: `${day}T15:00:00.000Z` });
const spend = (day: string, amount: number, categoryId: string, p: Partial<Expense> = {}): Expense => ({
  id: `${day}${categoryId}${amount}`, kind: 'avulsa', seriesId: null, installment: null, installments: null, description: 'x', categoryId, amount, method: 'pix', cardId: null, dueDate: day, purchaseDate: null, invoiceMonth: null, paidAt: day,
  createdAt: `${day}T15:00:00.000Z`, updatedAt: `${day}T15:00:00.000Z`, ...p,
});
const lines = (d: AppData) => retratoFacts(d, TODAY).map((f) => [f.text, f.from]);
const only = (d: AppData, part: string): RetratoFact | undefined => retratoFacts(d, TODAY).find((f) => f.id.startsWith(`retrato:${part}`));

test('M62a: melhores dias da semana e o mais pesado', () => {
  const v = (day: string) => ({ 6: 5, 2: 5, 1: 2 })[weekday(day)] ?? 3;
  assert.deepEqual(lines(make({ moods: moods(range(56), v) })), [['Seus melhores dias costumam ser **terça** e **sábado**', 'Segunda é o mais pesado · 56 dias com humor']]);
  // Menos de 21 dias, ou menos de 3 do mesmo dia da semana: ainda não fala.
  assert.deepEqual(lines(make({ moods: moods(range(20), v) })), []);
  assert.equal(only(make({ moods: moods(range(56).filter((d) => weekday(d) !== 6 || d >= ago(8)), v) }), 'semana')!.text, 'Seu melhor dia costuma ser **terça**');
  // Só o dia pesado.
  assert.deepEqual(lines(make({ moods: moods(range(56), (d) => (weekday(d) === 1 ? 2 : 4)) })), [['**Segunda** costuma ser o seu dia mais pesado', '56 dias com humor']]);
  // Tudo igual, ou um sábado muito bom no meio de sábados comuns: não é costume.
  assert.deepEqual(lines(make({ moods: moods(range(56), () => 4) })), []);
  assert.deepEqual(lines(make({ moods: moods(range(28), (d) => (d === ago(1) ? 5 : 3)) })), []);
});

test('M62a: noites curtas antes dos dias difíceis, e não de todos', () => {
  const days = range(30);
  const low = (i: number) => i % 6 === 0; // 5 dias difíceis
  const sleep = (short: (i: number) => boolean) => ({ ...emptyData().health, sleep: Object.fromEntries(days.map((day, i) => [day, { bed: short(i) ? '02:00' : '23:00', wake: '07:00', feel: null }])) });
  const m = moods(days, (_, i) => (low(i) ? 2 : 4));
  const f = only(make({ moods: m, health: sleep((i) => low(i) && i !== 0) }), 'sono')!;
  assert.deepEqual([f.text, f.from], ['Noites com **menos de 6 h** vieram antes de 4 dos seus 5 piores dias', 'Sono e Humor']);
  assert.equal(only(make({ moods: m, health: sleep(() => true) }), 'sono'), undefined); // dorme pouco sempre
  assert.equal(only(make({ moods: m, health: sleep((i) => i === 6 || i === 12) }), 'sono'), undefined); // 2 de 5 não é a maioria
  const few = make({ moods: moods(days, (_, i) => (low(i) && i ? 2 : 4)), health: sleep((i) => low(i)) });
  assert.equal(only(few, 'sono'), undefined); // 4 dias difíceis
});

test('M62a: gasto maior nos dias de humor baixo, sem conta fixa, compra única nem hoje', () => {
  const days = range(36, 1);
  const low = (i: number) => i % 6 === 0; // 6 dias
  const cats = ['Delivery', 'Mercado', 'Lazer', 'Farmácia', 'Transporte'].map((name) => ({ id: name, name, color: '#fff' })) as AppData['categories'];
  const [food, other] = cats;
  const m = moods(days, (_, i) => (low(i) ? 1 : 4));
  const base = days.flatMap((day, i) => (low(i) ? [spend(day, 54, other.id), spend(day, 38, food.id)] : [spend(day, 54, other.id)]));
  const f = only(make({ categories: cats, moods: m, expenses: base }), 'gasto')!;
  assert.equal(f.text.replace(/\u00a0/g, ' '), `Nos dias de humor baixo você gasta **R$ 38 a mais**, quase sempre em ${food.name}`);
  assert.equal(f.from.replace(/\u00a0/g, ' '), 'Média de R$ 92, contra R$ 54 nos outros dias');
  const same = days.map((day) => spend(day, 54, other.id));
  assert.equal(only(make({ categories: cats, moods: m, expenses: same }), 'gasto'), undefined);
  assert.equal(only(make({ categories: cats, moods: m, expenses: [...same, spend(days[0], 3000, food.id)] }), 'gasto'), undefined); // uma compra grande
  assert.equal(only(make({ categories: cats, moods: m, expenses: [...same, ...days.filter((_, i) => low(i)).map((day) => spend(day, 200, food.id, { kind: 'fixa' }))] }), 'gasto'), undefined);
  // Espalhado em categorias diferentes: fala do valor, não de onde.
  const spread = [...same, ...days.filter((_, i) => low(i)).map((day, i) => spend(day, 38, cats[1 + (i % 4)].id))];
  assert.doesNotMatch(only(make({ categories: cats, moods: m, expenses: spread }), 'gasto')!.text, /quase sempre/);
  // Finanças guardada, ou a chave do dinheiro desligada.
  const d = make({ categories: cats, moods: m, expenses: base });
  assert.equal(only({ ...d, settings: { ...d.settings, hiddenModules: ['financas'] } }, 'gasto'), undefined);
  assert.equal(only(setSuggestOn('financas', false)(d), 'gasto'), undefined);
});

test('M62a: virou costume, com a data de quando começou a não falhar', () => {
  // Antes, uma vez por semana; desde 02/11 (segunda), quase todo dia.
  const firm = [...between('2026-09-07', '2026-11-01', (d) => weekday(d) === 3), ...between('2026-11-02', ago(1), (d) => weekday(d) !== 0)];
  const d = make({ habits: [habit('Ler 10 páginas', firm)] });
  assert.deepEqual(lines(d), [['**Ler 10 páginas** virou costume em 02/11', 'Feito em 48 de 55 dias desde então']]);
  // A data não muda conforme o dia da semana em que a pessoa olha.
  for (const day of ['2026-12-21', '2026-12-23', '2026-12-26']) assert.match(retratoFacts(d, day)[0].text, /em 02\/11/);
  // 3 semanas é pouco; firme há mais de 3 meses não "virou" agora; nem ritual que nunca falhou.
  assert.deepEqual(lines(make({ habits: [habit('a', range(20))] })), []);
  assert.deepEqual(lines(make({ habits: [habit('a', range(150))] })), []);
  assert.deepEqual(lines(make({ habits: [habit('a', range(60), { kind: 'ritual' })] })), []);
  assert.equal(only(make({ habits: [habit('a', range(60))] }), 'virou')!.from, 'Feito em 60 de 60 dias desde então');
  // Pausado, arquivado ou no automático: fora.
  for (const p of [{ pauses: [{ from: ago(1), to: null }] }, { archivedAt: ago(1) }, { auto: [{ from: ago(1), to: null }] }]) assert.deepEqual(lines(make({ habits: [habit('a', range(60, 2), p)] })), []);
  // Depois de "Esquecer", o costume antigo não ganha a data de hoje.
  assert.deepEqual(retratoFacts(forgetLearned(ago(40))(make({ habits: [habit('a', range(150))] })), TODAY), []);
});

test('M62a: o que parou e desde quando', () => {
  const on = [1, 3, 5];
  const gym = between('2026-09-14', '2026-11-13', (d) => on.includes(weekday(d)));
  const active = { moods: moods(range(3), () => 4) };
  const h = habit('Treino em casa', gym, { days: on });
  assert.deepEqual(lines(make({ ...active, habits: [h] })), [['**Treino em casa** parou depois de 13/11', 'Antes, 3 vezes por semana']]);
  // Pausou de propósito, 13 dias, poucas faltas, ou quase nunca fazia: não fala.
  assert.deepEqual(lines(make({ ...active, habits: [{ ...h, pauses: [{ from: '2026-11-14', to: null }] }] })), []);
  assert.deepEqual(lines(make({ ...active, habits: [habit('a', range(20, 13))] })), []);
  assert.equal(only(make({ ...active, habits: [habit('a', range(20, 14))] }), 'parou')!.from, 'Antes, todos os dias');
  assert.deepEqual(lines(make({ ...active, habits: [habit('a', [ago(60), ago(45), ago(30)])] })), []);
  assert.deepEqual(lines(make({ ...active, habits: [habit('a', range(4, 30))] })), []); // 4 dias seguidos ainda não era costume
  // Prática sem hábito ligado; com ele, só o hábito fala.
  const sessions = gym.map((d) => session(d));
  assert.deepEqual(lines(make({ ...active, sessions })), [['**Treino** parou depois de 13/11', 'Antes, 3 vezes por semana']]);
  assert.equal(retratoFacts(make({ ...active, sessions, habits: [{ ...h, link: 'treino' }] }), TODAY).length, 1);
  // Sem registro nenhum há 2 semanas, quem parou foi o uso do app.
  assert.deepEqual(lines(make({ habits: [h] })), []);
  assert.ok(isScheduled(h, '2026-11-16'));
});

test('M62a: no máximo 3 no cartão, uma de cada bloco, e "Não é bem assim"', () => {
  const f = (id: string, block: RetratoFact['block'], force: number): RetratoFact => ({ id, block, icon: 'check', warn: false, text: id, from: '', force });
  assert.deepEqual(retratoCard([f('a', 'humor', 3), f('b', 'humor', 2), f('c', 'humor', 1), f('d', 'habitos', 0.5)]).map((x) => x.id), ['a', 'd']);
  assert.deepEqual(retratoCard([f('a', 'humor', 1), f('b', 'habitos', 0.5), f('c', 'conquistas', 3), f('d', 'desejado', 2)]).map((x) => x.id), ['c', 'd', 'a']);
  assert.deepEqual(retratoCard([f('a', 'humor', 1), f('d', 'habitos', 2)]).map((x) => x.id), ['d', 'a']);
  const d = notSo('firme:x')(make({ habits: [habit('a', range(60))] }));
  const gone = notSo('retrato:virou:a')(d);
  assert.deepEqual(lines(gone), []);
  assert.deepEqual(showAgain('retrato:')(gone).profile.notSo, ['firme:x']);
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(gone))).profile.notSo, ['firme:x', 'retrato:virou:a']);
});

test('M62a: chaves de Inteligência, módulo trancado, período e bloco vazio', () => {
  const d = make({ moods: moods(range(56), (x) => (weekday(x) === 6 ? 5 : 3)), habits: [habit('a', range(60))] });
  const blocks = (x: AppData) => retratoFacts(x, TODAY).map((f) => f.block);
  assert.deepEqual(blocks(d), ['humor', 'habitos']);
  assert.deepEqual(blocks(setLearn('humor', false)(d)), ['habitos']);
  assert.equal(emptyReason(setLearn('humor', false)(d), 'humor', TODAY), 'desligado');
  assert.deepEqual(blocks(setLearn('mais', false)(d)), ['humor']);
  assert.deepEqual(blocks(hideLocked(d, ['diario'])), ['habitos']);
  assert.deepEqual(blocks(hideLocked(d, ['nucleo'])), ['humor']);
  assert.equal(retratoPeriod(d, TODAY), 'últimos 3 meses');
  assert.equal(retratoPeriod(forgetLearned('2026-12-10')(d), TODAY), 'desde 10/12');
  assert.equal(emptyReason(make(), 'humor', TODAY), 'cedo');
  assert.equal(emptyReason(make({ moods: moods(range(30), () => 4) }), 'humor', TODAY), 'nada');
  assert.equal(emptyReason(make(), 'habitos', TODAY), 'cedo');
  assert.equal(emptyReason(make({ habits: [habit('a', [ago(40)])] }), 'habitos', TODAY), 'nada');
  assert.deepEqual(retratoFacts(make(), TODAY), []);
  assert.deepEqual(nextStack(['inicio', 'objetivos'], 'voce/retrato', 'open', moduleOf), ['inicio', 'objetivos', 'voce', 'voce/retrato']);
});
