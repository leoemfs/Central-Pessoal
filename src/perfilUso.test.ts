import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalize } from './data.ts';
import { behindFacts, moodFacts, mostFacts, timeFacts, usualTime } from './perfilUso.ts';
import { recommended } from './practices.ts';
import { emptyProfile, forgetLearned, setLearn } from './profile.ts';
import { learnedFacts, notSo, undoOf } from './sabe.ts';
import type { AppData, FocusSession, Habit, MoodEntry, PracticeSession } from './types.ts';
import { addDays, fromISO } from './utils.ts';

const TODAY = '2026-12-26'; // sábado
const make = (extra: Partial<AppData> = {}): AppData => ({ ...emptyData(), profile: emptyProfile('pulou'), ...extra });
const ago = (i: number) => addDays(TODAY, -i);
/** Hora local do dia, como o app guarda (ISO). */
const at = (day: string, time: string) => { const d = fromISO(day); d.setHours(Number(time.slice(0, 2)), Number(time.slice(3)), 0, 0); return d.toISOString(); };
const session = (day: string, end: string, p: Partial<PracticeSession> = {}): PracticeSession => ({
  id: `${day}${end}`, date: day, type: 'meditacao', sub: 'dormir', title: 'Meditação para dormir', minutes: 10, km: null, sets: null, volume: null, feel: null, createdAt: at(day, end), ...p,
});
const habit = (id: string, checks: string[], p: Partial<Habit> = {}): Habit => ({
  id, name: id, color: '#fff', kind: 'construir', checks, days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', cue: '', target: 66, slips: [], startDate: '', goal: null, unit: '', step: 1,
  amounts: {}, attrs: [], link: '', createdAt: at(ago(39), '08:00'), pauses: [], archivedAt: null, auto: [], autoChecks: [], ...p,
});
const range = (n: number, from = 0) => Array.from({ length: n }, (_, i) => ago(from + i));

test('M53.1: horário de costume, dando a volta na meia-noite', () => {
  assert.equal(usualTime([1320, 1325, 1310]), null); // poucas vezes
  assert.deepEqual(usualTime([1320, 1325, 1310, 1330, 600]), { at: 1320, hits: 4, total: 5 });
  assert.deepEqual(usualTime([1430, 10, 20, 1420, 0]), { at: 0, hits: 5, total: 5 });
  assert.equal(usualTime([480, 485, 490, 1300, 1310, 1320]), null); // metade de manhã, metade à noite
});

test('M53.1: horários reais de prática, Foco e sono, com o que está na rotina e no perfil', () => {
  const sessions = [...range(4).map((d) => session(d, '22:10')), session(ago(5), '08:10'), session(ago(6), '14:00', { quick: true }), session(ago(7), '14:00', { minutes: 0 }), session(ago(80), '14:00')];
  const focus = range(5).map((d, i): FocusSession => ({ id: `f${i}`, mode: 'crono', topicId: null, label: 'Inglês', startedAt: at(d, '13:20'), endedAt: at(d, '14:00'), minutes: 40, log: [] }));
  const base = make({ sessions });
  const d = make({
    sessions, study: { ...base.study, focus: [...focus, { ...focus[0], id: 'x', label: 'Destravar: louça', startedAt: at(ago(1), '09:00') }] },
    health: { ...base.health, sleep: Object.fromEntries(['00:20', '00:10', '23:50', '00:30'].map((bed, i) => [ago(i), { bed, wake: '07:00', feel: null }])) },
  });
  assert.deepEqual(timeFacts(d, TODAY).map((f) => [f.id, f.text, f.from]), [
    // O "Dia de estudos" de fábrica tem meditação às 17:45 e estudos às 18:30.
    ['hora:meditacao', 'Costuma meditar por volta das 22:00', '4 de 5 vezes · na rotina está 17:45'],
    ['hora:estudo', 'Costuma estudar por volta da 13:15', '5 de 5 sessões de Foco · na rotina está 18:30'],
    ['hora:dormir', 'Costuma dormir por volta das 00:15', '4 de 4 noites · no perfil está 23:00'],
  ]);
  const same = make({ sessions: range(4).map((x) => session(x, '18:05')) });
  assert.equal(timeFacts(same, TODAY)[0].from, '4 de 4 vezes'); // bate com a rotina: não repete
});

test('M53.1: o que mais faz (hábito mais firme e prática mais feita)', () => {
  const habits = [
    habit('Beber água', range(38)), habit('Ler', range(20)), habit('Novo', range(3), { createdAt: at(ago(2), '08:00') }),
    habit('No automático', [], { kind: 'ritual', auto: [{ from: ago(39), to: null }] }), habit('Fumar', [], { kind: 'abandonar' }),
  ];
  const sessions = [...range(5).map((d) => session(d, '22:00')), ...range(3).map((d) => session(d, '08:00', { type: 'yoga', sub: 'comecar', title: 'Yoga' }))];
  const facts = mostFacts(make({ habits, sessions }), TODAY);
  assert.deepEqual(facts.map((f) => [f.text, f.from]), [['Beber água é o seu hábito mais firme', 'Feito em 38 de 40 dias'], ['Meditação para dormir é a prática que você mais faz', '5 vezes em 8 semanas']]);
  const tie = [...range(4).map((d) => session(d, '22:00')), ...range(4).map((d) => session(d, '08:00', { type: 'yoga', sub: 'comecar', title: 'Yoga' }))];
  assert.deepEqual(mostFacts(make({ sessions: tie }), TODAY), []);
});

test('M53.1: o que fica para trás; pausa e hoje não contam como falta', () => {
  const habits = [habit('Ler 10 páginas', range(6, 1)), habit('Correr', [], { pauses: [{ from: ago(39), to: null }] }), habit('Escrever', range(6, 1), { pauses: [{ from: ago(39), to: ago(7) }] })];
  assert.deepEqual(behindFacts(make({ habits }), TODAY).map((f) => [f.text, f.from]), [['Ler 10 páginas quase sempre fica para depois', 'Feito em 6 de 39 dias']]);
  // Rotina de fábrica: "Estudos, pesquisas, sem pressão" na segunda e na quarta.
  const mondays = [5, 12, 19, 26].map(ago);
  const base = make();
  // `light` desligado: no começo leve, bloco opcional não cobra.
  const rot = (marks: AppData['rotinas']['marks']) => make({ rotinas: { ...base.rotinas, light: { ...base.rotinas.light, off: true }, marks } });
  const some = behindFacts(rot(Object.fromEntries(mondays.map((d) => [d, { 'rot-e4': 'pulei' as const }]))), TODAY);
  assert.deepEqual(some, []); // 4 de 8 segundas: não chega a 60%
  const all = [5, 12, 19, 26, 33].map(ago);
  assert.deepEqual(behindFacts(rot(Object.fromEntries(all.map((d) => [d, { 'rot-e4': 'pulei' as const }]))), TODAY).map((f) => [f.text, f.from]), [['Você costuma pular Estudos, pesquisas, sem pressão na segunda', '5 de 8 segundas']]);
});

test('M53.1: humor por atividade, só com 4 dias de cada lado', () => {
  const mood = (v: MoodEntry['v']): MoodEntry => ({ v, tags: [], note: '', journalId: null });
  const moods = Object.fromEntries([...range(4, 1).map((d) => [d, mood(5)]), ...range(4, 5).map((d) => [d, mood(3)])]);
  const walk = range(4, 1).map((d) => session(d, '18:00', { type: 'caminhada', sub: '', title: 'Caminhada' }));
  const d = make({ moods, sessions: walk, habits: [habit('Doce', range(4, 5)), habit('Ligado', range(4, 1), { link: 'caminhada' })] });
  assert.deepEqual(moodFacts(d, TODAY).map((f) => [f.id, f.text, f.from]), [
    ['humor:caminhada', 'Nos dias com caminhada, seu humor é melhor', 'Média 5,0 com e 3,0 sem, em 8 semanas'],
    ['humor:habito:Doce', 'Nos dias com "Doce", seu humor é mais baixo', 'Média 3,0 com e 5,0 sem, em 8 semanas'],
  ]);
  assert.deepEqual(moodFacts({ ...d, habits: [], sessions: walk.slice(0, 3) }, TODAY), []);
});

test('M53.1: as chaves desligam o grupo, "Esquecer" recomeça a conta, e tudo tem volta', () => {
  const d = make({ sessions: range(6, 1).map((x) => session(x, '22:00', { feel: 'calmo' })) });
  const kinds = (x: AppData) => [...new Set(learnedFacts(x, TODAY).map((f) => f.kind))];
  assert.deepEqual(kinds(d), ['horarios', 'mais', 'sentiu']);
  assert.equal(recommended(d.profile, d.sessions, TODAY).guided, 'dormir');
  const off = setLearn('sentiu', false)(d);
  assert.deepEqual(kinds(off), ['horarios', 'mais']);
  assert.equal(recommended(off.profile, off.sessions, TODAY).guided, ''); // desligado, também não indica por isso
  assert.deepEqual(kinds(setLearn('sentiu', true)(off)), ['horarios', 'mais', 'sentiu']);
  assert.ok(!learnedFacts(notSo('hora:meditacao')(d), TODAY).some((f) => f.id === 'hora:meditacao'));
  const clean = forgetLearned(TODAY)(d);
  assert.deepEqual([learnedFacts(clean, TODAY), clean.sessions.length], [[], 6]);
  assert.deepEqual(kinds(undoOf(d, forgetLearned(TODAY))(clean)), ['horarios', 'mais', 'sentiu']);
  const later = { ...clean, sessions: [...clean.sessions, ...[1, 2, 3, 4].map((i) => session(addDays(TODAY, i), '22:00'))] };
  assert.equal(learnedFacts(later, addDays(TODAY, 5)).find((f) => f.kind === 'mais')?.from, '4 vezes desde 26/12');
});

test('M53.1: dados antigos ganham as chaves ligadas, e o que vier torto é limpo', () => {
  assert.deepEqual(normalize({ version: 2, profile: { name: 'Ana' } }).profile.learn, { off: [], since: '' });
  assert.deepEqual(normalize({ version: 2, profile: { learn: { off: ['humor', 'xyz', 3], since: 'ontem' } } }).profile.learn, { off: ['humor'], since: '' });
  const d = forgetLearned(TODAY)(setLearn('falta', false)(make()));
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(d))).profile.learn, { off: ['falta'], since: TODAY });
});
