import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyData, normalizeHabit } from './data.ts';
import { bestClean, cleanDays } from './habits.ts';
import { allNotices, noticeDone } from './notices.ts';
import { coreDay, coreDays, coreStreak, habitRows, lastPractices, missedYesterday, nextHabit, practiceWeekDays, quittingToday, restoreHabit, slipHabit, slipText, tapHabit, todayHabits } from './nucleoWidgets.ts';
import type { AppData, Habit, PracticeSession } from './types.ts';

const TODAY = '2026-12-15'; // terça
const now = new Date(2026, 11, 15, 11, 0);
const habit = (p: Partial<Habit>): Habit => normalizeHabit({ name: p.id, kind: 'ritual', days: [0, 1, 2, 3, 4, 5, 6], createdAt: '2026-12-01T12:00:00', ...p });
const withData = (p: Partial<AppData>): AppData => ({ ...emptyData(), ...p });
const session = (date: string, type: PracticeSession['type'] = 'meditacao'): PracticeSession => ({ id: date + type, date, type, sub: '', title: type, minutes: 10, km: null, sets: null }) as PracticeSession;

test('Hábitos de hoje: contagem, próximo e tocar marca e desmarca', () => {
  const d = withData({ habits: [habit({ id: 'ler', checks: [TODAY] }), habit({ id: 'meditar' }), habit({ id: 'parar', kind: 'abandonar' })] });
  assert.deepEqual([todayHabits(d, TODAY).done, todayHabits(d, TODAY).total], [1, 2]);
  assert.equal(nextHabit(d, TODAY)?.id, 'meditar');
  const marked = tapHabit(d, 'meditar', TODAY);
  assert.equal(todayHabits(marked, TODAY).done, 2);
  assert.equal(nextHabit(marked, TODAY), null);
  assert.equal(todayHabits(tapHabit(marked, 'meditar', TODAY), TODAY).done, 1);
});

test('Hábitos de hoje: marcar no widget tira o aviso do sino; Desfazer devolve', () => {
  const d = withData({ habits: [habit({ id: 'meditar' })] });
  const has = (x: AppData) => allNotices(x, TODAY, now).some((n) => n.kind === 'habito' && n.ref === 'meditar');
  assert.ok(has(d));
  const marked = tapHabit(d, 'meditar', TODAY);
  assert.ok(!has(marked));
  assert.ok(has(restoreHabit(marked, d.habits[0])));
  // O "Fiz" do sino e o toque no widget dão o mesmo resultado.
  const n = allNotices(d, TODAY, now).find((x) => x.ref === 'meditar')!;
  assert.deepEqual(noticeDone(d, n, TODAY).habits[0].checks, marked.habits[0].checks);
});

test('Hábito com quantidade: marcar enche a meta e Desfazer volta ao que tinha', () => {
  const h = habit({ id: 'agua', goal: 2000, unit: 'ml', amounts: { [TODAY]: 500 } });
  const d = withData({ habits: [h] });
  const marked = tapHabit(d, 'agua', TODAY);
  assert.equal(marked.habits[0].amounts[TODAY], 2000);
  assert.equal(restoreHabit(marked, h).habits[0].amounts[TODAY], 500);
});

test('Ontem sem marcar: só os programados ontem que já existiam', () => {
  const d = withData({
    habits: [habit({ id: 'ler', checks: ['2026-12-14'] }), habit({ id: 'caminhar' }), habit({ id: 'novo', createdAt: '2026-12-15T08:00:00' }), habit({ id: 'seg', days: [1] })],
  });
  assert.deepEqual(missedYesterday(d, TODAY).map((h) => h.id), ['caminhar', 'seg']);
});

test('Sequência: dias com tudo feito; dia livre não quebra; hoje pendente não quebra', () => {
  const days = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => `2026-12-${String(from + i).padStart(2, '0')}`);
  // Programado de segunda a sábado (domingo 13/12 livre); falhou em 09/12.
  const d = withData({ habits: [habit({ id: 'ler', days: [1, 2, 3, 4, 5, 6], checks: [...days(1, 8), ...days(10, 14)] })] });
  assert.equal(coreDay(d, '2026-12-13'), 'free');
  assert.equal(coreDay(d, '2026-12-09'), 'none');
  assert.equal(coreDay(d, TODAY), 'none');
  // 10, 11, 12, 14 (13 é livre) = 4; antes: 01 a 08 menos o domingo 06 = 7.
  assert.deepEqual(coreStreak(d, TODAY), { current: 4, best: 7 });
  assert.equal(coreStreak(tapHabit(d, 'ler', TODAY), TODAY).current, 5);
  const two = withData({ habits: [...d.habits, habit({ id: 'b', checks: ['2026-12-14'] })] });
  assert.equal(coreDay(two, '2026-12-12'), 'some');
  assert.equal(coreDays(d, TODAY, 7).length, 7);
  assert.equal(coreDays(d, TODAY, 7).at(-1)?.day, TODAY);
});

test('Práticas da semana: dia a dia de segunda a domingo e as últimas', () => {
  const s = [session('2026-12-14'), session('2026-12-15', 'treino'), session('2026-12-15'), session('2026-12-13')];
  const w = practiceWeekDays(s, TODAY);
  assert.equal(w[0].day, '2026-12-14');
  assert.deepEqual(w.map((x) => x.count), [1, 2, 0, 0, 0, 0, 0]);
  assert.equal(lastPractices(s, TODAY).length, 3);
  assert.equal(lastPractices(s, TODAY)[0].date, TODAY);
});

test('E54: Recaí registra o dia uma vez, zera a contagem, guarda o recorde e desfaz', () => {
  const refri = habit({ id: 'refri', kind: 'abandonar', startDate: '2026-12-03' });
  const d = withData({ habits: [refri, habit({ id: 'velho', kind: 'abandonar', startDate: '2026-12-01', archivedAt: '2026-12-10' }), habit({ id: 'depois', kind: 'abandonar', startDate: '2026-12-20' }), habit({ id: 'ler' })] });
  assert.deepEqual(quittingToday(d, TODAY).map((h) => h.id), ['refri']);
  assert.equal(slipText(refri, TODAY), 'A contagem recomeça hoje. Os 12 dias ficam no histórico.');
  assert.equal(slipText({ ...refri, startDate: '2026-12-14' }, TODAY), 'A contagem recomeça hoje. O dia que passou fica no histórico.');
  assert.equal(slipText({ ...refri, startDate: TODAY }, TODAY), 'A contagem recomeça hoje.');
  const caiu = slipHabit(d, 'refri', TODAY);
  const h = caiu.habits.find((x) => x.id === 'refri')!;
  assert.deepEqual([h.slips, cleanDays(h, TODAY), bestClean(h, TODAY)], [[TODAY], 0, 12]);
  assert.equal(slipHabit(caiu, 'refri', TODAY), caiu, 'tocar duas vezes não apaga a recaída');
  assert.deepEqual(restoreHabit(caiu, refri).habits, d.habits);
});

test('E54: o cartão grande divide o espaço entre as fichas, Ontem sem marcar e Deixando', () => {
  const cabe = (...x: [number, number, number]) => Object.values(habitRows(...x));
  assert.deepEqual(cabe(4, 0, 2), [4, 0, 2]);
  assert.deepEqual(cabe(4, 3, 0), [4, 3, 0]);
  assert.deepEqual(cabe(4, 5, 3), [4, 2, 2]);
  assert.deepEqual(cabe(6, 5, 2), [6, 1, 2]);
  assert.deepEqual(cabe(11, 5, 2), [8, 1, 1]);
  assert.deepEqual(cabe(12, 0, 2), [10, 0, 1]);
  assert.deepEqual(cabe(0, 0, 3), [0, 0, 2]);
});
