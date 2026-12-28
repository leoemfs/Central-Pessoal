import { test } from 'node:test';
import assert from 'node:assert/strict';
import { answerIn, answerQuestion, concludePage, daysFor, explainPrompt, MAX_PER_DAY, newQuestion, questionsByTopic, reviewDay, reviewsToday, whenLabel } from './revisar.ts';
import { emptyStudy, newPage, normalizeStudy } from './estudos.ts';
import type { StudyData, StudyQuestion } from './types.ts';

const T = '2026-12-16';
const NOW = '2026-12-16T10:00:00.000Z';

const q = (over: Partial<StudyQuestion> = {}): StudyQuestion => ({ id: 'q1', q: 'O que é?', a: 'Isto', step: 0, due: T, seen: null, ...over });

function withQuestions(qs: StudyQuestion[], topicId: string | null = 't1'): StudyData {
  const page = { ...newPage('PROCV', topicId, null, NOW), id: 'p1', questions: qs };
  return { ...emptyStudy(), notebooks: [{ id: 'nb', name: 'Excel', desc: '', trackId: null, pages: [page], log: [], createdAt: NOW, updatedAt: NOW }] };
}

test('intervalos: 1, 3, 7, 21 e 60 dias; Lembrei sobe, Mais ou menos repete, Não lembrei volta amanhã', () => {
  const x = newQuestion(' Pergunta ', ' Resposta ', T);
  assert.equal(x.due, '2026-12-17');
  assert.equal(x.step, 0);
  assert.equal(x.q, 'Pergunta');
  let y = answerQuestion(x, 'sim', T);
  assert.equal(y.step, 1);
  assert.equal(y.due, '2026-12-19');
  assert.equal(y.seen, T);
  y = answerQuestion({ ...y, step: 1 }, 'sim', T);
  assert.equal(y.due, '2026-12-23');
  assert.equal(answerQuestion(q({ step: 3 }), 'sim', T).due, '2027-02-14');
  // No fim da lista, fica em 60 dias.
  assert.equal(answerQuestion(q({ step: 4 }), 'sim', T).step, 4);
  assert.equal(answerQuestion(q({ step: 2 }), 'mais', T).due, '2026-12-23');
  const no = answerQuestion(q({ step: 4 }), 'nao', T);
  assert.equal(no.step, 0);
  assert.equal(no.due, '2026-12-17');
  assert.equal(daysFor(1, 'mais'), 3);
  assert.equal(daysFor(1, 'sim'), 7);
  assert.equal(whenLabel(1), 'amanhã');
  assert.equal(whenLabel(7), 'em 7 dias');
});

test('fila de hoje: vencidas, as mais antigas primeiro, sem as do futuro nem as já vistas hoje', () => {
  const s = withQuestions([q({ id: 'a', due: T }), q({ id: 'b', due: '2026-12-01' }), q({ id: 'c', due: '2026-12-20' }), q({ id: 'd', due: '2026-12-17', seen: T })]);
  const day = reviewDay(s, T);
  assert.deepEqual(day.queue.map((x) => x.question.id), ['b', 'a']);
  assert.equal(day.done, 1);
  assert.equal(day.total, 3);
  assert.equal(reviewsToday(s, T), 2);
});

test('no máximo 20 por dia, contando as já feitas hoje (atrasadas não acumulam)', () => {
  const many = Array.from({ length: 30 }, (_, i) => q({ id: `q${i}`, due: '2026-12-01' }));
  assert.equal(reviewsToday(withQuestions(many), T), MAX_PER_DAY);
  const some = many.map((x, i) => (i < 5 ? { ...x, seen: T, due: '2026-12-19' } : x));
  const day = reviewDay(withQuestions(some), T);
  assert.equal(day.queue.length, 15);
  assert.equal(day.total, 20);
  const all = many.map((x, i) => (i < 20 ? { ...x, seen: T, due: '2026-12-19' } : x));
  assert.equal(reviewsToday(withQuestions(all), T), 0);
});

test('responder tira a pergunta da fila de hoje', () => {
  const s = withQuestions([q()]);
  const after = answerIn(s, 'nb', 'p1', 'q1', 'nao', T);
  assert.equal(reviewsToday(after, T), 0);
  assert.equal(after.notebooks[0].pages[0].questions[0].due, '2026-12-17');
  assert.equal(reviewsToday(after, '2026-12-17'), 1);
});

test('Concluí: explicação e perguntas; sem perguntas, a explicação vira a pergunta', () => {
  const page = { ...newPage('PROCV', 't1', null, NOW), questions: [] };
  const a = concludePage(page, ' Procura na 1ª coluna ', [{ q: '', a: '' }], T, NOW);
  assert.equal(a.explain, 'Procura na 1ª coluna');
  assert.equal(a.questions.length, 1);
  assert.equal(a.questions[0].q, explainPrompt('PROCV'));
  assert.equal(a.questions[0].a, 'Procura na 1ª coluna');
  // Mudar só a explicação mantém a mesma pergunta (e a data).
  const moved = { ...a, questions: [{ ...a.questions[0], step: 2, due: '2026-12-30' }] };
  const b = concludePage(moved, 'Outra explicação', [], T, NOW);
  assert.equal(b.questions[0].a, 'Outra explicação');
  assert.equal(b.questions[0].due, '2026-12-30');
  // Com perguntas, a automática sai; no máximo 6 (M82; era 3).
  const c = concludePage(b, 'x', [{ q: 'P1', a: 'R1' }, { q: 'P2', a: '' }, { q: 'P3', a: '' }, { q: 'P4', a: '' }, { q: 'P5', a: '' }, { q: 'P6', a: '' }, { q: 'P7', a: '' }], T, NOW);
  assert.deepEqual(c.questions.map((x) => x.q), ['P1', 'P2', 'P3', 'P4', 'P5', 'P6']);
  // Pergunta que já existia mantém o passo, mesmo com o texto mudado.
  const kept = { ...c, questions: c.questions.map((x, i) => (i === 0 ? { ...x, step: 3, due: '2027-01-10' } : x)) };
  const d = concludePage(kept, 'x', [{ id: kept.questions[0].id, q: 'P1 novo', a: 'R1' }], T, NOW);
  assert.equal(d.questions.length, 1);
  assert.equal(d.questions[0].q, 'P1 novo');
  assert.equal(d.questions[0].step, 3);
  assert.equal(d.questions[0].due, '2027-01-10');
  // Sem nada, nada fica.
  assert.deepEqual(concludePage(page, '  ', [], T, NOW).questions, []);
});

test('marca de revisão por tópico', () => {
  const s = withQuestions([q(), q({ id: 'q2' })]);
  assert.equal(questionsByTopic(s).get('t1'), 2);
  assert.equal(questionsByTopic(withQuestions([q()], null)).size, 0);
});

test('dados antigos ganham explicação vazia e lista de perguntas', () => {
  const raw = { notebooks: [{ id: 'nb', name: 'N', pages: [{ id: 'p', name: 'P' }, { id: 'p2', name: 'P2', explain: 'oi', questions: [{ q: 'Q', a: 'A', step: 9, due: '2027-01-01' }, { q: '' }, 'lixo'] }] }] };
  const s = normalizeStudy(raw);
  const [p, p2] = s.notebooks[0].pages;
  assert.equal(p.explain, '');
  assert.deepEqual(p.questions, []);
  assert.equal(p2.explain, 'oi');
  assert.equal(p2.questions.length, 1);
  assert.equal(p2.questions[0].step, 4);
  assert.equal(p2.questions[0].due, '2027-01-01');
  assert.equal(p2.questions[0].seen, null);
  assert.ok(p2.questions[0].id);
});
