import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addAsk, addEasy, addQuestions, asksInMonth, askPrompt, docToMd, EASY_TITLE, fixForReview, mergeAsks, readAnswer, roomFor, saveExplain, saveFix } from './estudarClaude.ts';
import { docText, emptyStudy, newPage, normalizeStudy } from './estudos.ts';
import { concludePage, explainPrompt, isActive, MAX_QUESTIONS, newQuestion } from './revisar.ts';
import { mdToDoc } from './studyPack.ts';
import type { StudyPage } from './types.ts';

const T = '2026-12-28';
const NOW = '2026-12-28T10:00:00.000Z';
const page = (over: Partial<StudyPage> = {}): StudyPage => ({ ...newPage('PROCV', 't1', null, NOW), id: 'p1', doc: mdToDoc('Procura na **1ª coluna**.\n\n- um\n- dois\n\n```\n=PROCV(A1;B:C;2;FALSO)\n```'), ...over });
const course3 = () => ['a?', 'b?', 'c?'].map((q) => ({ ...newQuestion(q, 'r', T), due: '' }));
const ok = (x: ReturnType<typeof readAnswer>) => (typeof x === 'string' ? assert.fail(x) : x);

test('pedido: leva só curso, tópico e texto; explicação e perguntas só no botão delas', () => {
  const p = page({ explain: 'Acha um valor.', questions: course3() });
  const easy = askPrompt('explicar', p, 'Excel');
  assert.match(easy, /^Estou estudando "PROCV", de "Excel"\./);
  assert.ok(easy.includes('Procura na **1ª coluna**.\n\n- um\n- dois\n\n```\n=PROCV(A1;B:C;2;FALSO)\n```'));
  assert.ok(!easy.includes('Acha um valor') && !easy.includes('a?'));
  const qs = askPrompt('perguntas', p, 'Excel');
  assert.ok(qs.includes('Crie 3 perguntas') && qs.includes('Perguntas que já tenho:\n- a?\n- b?\n- c?') && !qs.includes('Acha um valor'));
  assert.ok(askPrompt('perguntas', page({ questions: [...course3(), ...course3().slice(1)] }), 'Excel').includes('Crie 1 pergunta '));
  assert.ok(askPrompt('corrigir', p, 'Excel').includes('Minha explicação:\nAcha um valor.'));
  assert.ok(askPrompt('explicar', newPage('Vazio', 't', null, NOW), 'Excel').includes('ainda sem texto'));
});

test('texto do tópico em markdown: títulos, numerada, marcável, citação, sem imagem', () => {
  const doc = {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'T' }] },
      { type: 'orderedList', content: [{ type: 'listItem', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'x' }] }] }] },
      { type: 'taskList', content: [{ type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'feito' }] }] }] },
      { type: 'blockquote', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'cita' }] }] },
      { type: 'image', attrs: { src: 'data:x' } },
      { type: 'paragraph' },
    ],
  };
  assert.equal(docToMd(doc), '## T\n\n1. x\n\n- [x] feito\n\n> cita');
});

test('explicar: entra no fim do texto com título, sem mexer no que já estava', () => {
  const p = page();
  const prompt = askPrompt('explicar', p, 'Excel');
  const r = ok(readAnswer('explicar', '```markdown\n# Explicação mais fácil\n\nPense na *agenda*.\n\n---\n\n1) nome\n\n2) telefone\n\nA1*B1*C1\n```', prompt));
  assert.equal(r.kind, 'explicar');
  if (r.kind !== 'explicar') return;
  assert.deepEqual(r.doc.content!.map((n) => n.type), ['paragraph', 'orderedList', 'paragraph']);
  assert.equal(r.doc.content![1].content!.length, 2);
  assert.equal(docText(r.doc.content![0]), 'Pense na agenda.');
  assert.equal(docText(r.doc.content![2]), 'A1*B1*C1');
  const out = addEasy(p, r.doc);
  assert.deepEqual(out.doc.content!.slice(0, 3), p.doc.content);
  assert.equal(docText(out.doc.content![3]), EASY_TITLE);
  // De novo: acrescenta embaixo. Tópico vazio: começa pelo título.
  assert.equal(addEasy(out, r.doc).doc.content!.length, 11);
  assert.equal(docText(addEasy(newPage('V', 't', null, NOW), r.doc).doc.content![0]), EASY_TITLE);
});

test('colar o próprio pedido ou nada: avisa', () => {
  const p = page();
  const prompt = askPrompt('explicar', p, 'Excel');
  assert.match(readAnswer('explicar', prompt, prompt) as string, /não a resposta/);
  assert.match(readAnswer('explicar', '  \n', prompt) as string, /Não há texto/);
});

test('perguntas: lê lista, numerada, negrito e tabela; sem perguntas, explica o formato', () => {
  const rd = (t: string) => readAnswer('perguntas', t, 'x\n');
  assert.deepEqual(rd('Aqui estão:\n- **Qual coluna?** | A 1ª.\n2. E o FALSO? | `Exato`.\n• Erro? | #N/D'), {
    kind: 'perguntas',
    rows: [
      { q: 'Qual coluna?', a: 'A 1ª.' },
      { q: 'E o FALSO?', a: 'Exato.' },
      { q: 'Erro?', a: '#N/D' },
    ],
  });
  assert.deepEqual(rd('| Pergunta | Resposta |\n|---|---|\n| Qual? | Esta |'), { kind: 'perguntas', rows: [{ q: 'Qual?', a: 'Esta' }] });
  assert.equal(typeof rd('Não sei.'), 'string');
});

test('perguntas entram no Revisar: limite de 6, sem repetir, guardadas até o Concluí', () => {
  assert.equal(MAX_QUESTIONS, 6);
  const p = page({ questions: course3() });
  assert.equal(roomFor(p), 3);
  const rows = [{ q: ' A? ', a: 'repetida' }, { q: 'd?', a: '1' }, { q: 'e?', a: '2' }, { q: 'f?', a: '3' }, { q: 'g?', a: '4' }];
  const waiting = addQuestions(p, rows, false, T);
  assert.deepEqual(waiting.questions.map((x) => x.q), ['a?', 'b?', 'c?', 'd?', 'e?', 'f?']);
  assert.ok(!waiting.questions.some(isActive));
  assert.equal(addQuestions(waiting, rows, false, T), waiting);
  // Já concluído: voltam amanhã.
  assert.equal(addQuestions(page(), [{ q: 'd?', a: '1' }], true, T).questions[0].due, '2026-12-29');
  // Ao concluir, as 6 ficam (antes, a folha cortava em 3) e passam a valer.
  const done = concludePage(waiting, 'Explico.', waiting.questions, T, NOW);
  assert.equal(done.questions.length, 6);
  assert.ok(done.questions.every(isActive));
});

test('corrigir: lê as 3 partes; no Revisar, só o que faltou e enquanto a explicação for a mesma', () => {
  const r = ok(readAnswer('corrigir', 'Claro!\n\n**Certo:** acha o valor.\n\n## Faltou\n- Só na 1ª coluna.\n- O `FALSO`.\n\n**Dica**: cite o FALSO.', 'x\n'));
  assert.deepEqual(r, { kind: 'corrigir', fix: { ok: 'Acha o valor.', miss: 'Só na 1ª coluna.\nO FALSO.', tip: 'Cite o FALSO.' } });
  if (r.kind !== 'corrigir') return;
  assert.equal(typeof readAnswer('corrigir', 'Está ótimo.', 'x\n'), 'string');
  const p = saveFix(page({ explain: 'Acha um valor.' }), r.fix);
  assert.equal(p.explain, 'Acha um valor.');
  assert.equal(fixForReview(p), 'Só na 1ª coluna.\nO FALSO.');
  assert.equal(fixForReview({ ...p, explain: 'Outra.' }), '');
  assert.equal(fixForReview(saveFix(p, { ...r.fix, miss: 'nada' })), '');
});

test('guardar a explicação sem concluir não cria pergunta; concluído, a resposta do Revisar acompanha', () => {
  const p = saveExplain(page(), ' Acha. ', false, T, NOW);
  assert.equal(p.explain, 'Acha.');
  assert.equal(p.questions.length, 0);
  const done = saveExplain(page(), 'Acha.', true, T, NOW);
  assert.equal(done.questions[0].q, explainPrompt('PROCV'));
  assert.equal(saveExplain(done, 'Acha melhor.', true, T, NOW).questions[0].a, 'Acha melhor.');
  assert.equal(saveExplain(page({ questions: course3() }), 'Acha.', true, T, NOW).questions.length, 3);
});

test('pedidos do mês e dados antigos', () => {
  let s = { ...emptyStudy(), askDays: ['2026-11-30'] };
  s = addAsk(addAsk(s, T), T);
  assert.equal(asksInMonth(s, T), 2);
  assert.deepEqual(mergeAsks([T, T], [T, '2026-12-01']), ['2026-12-01', T, T]);
  assert.deepEqual(normalizeStudy({}).askDays, []);
  const nb = { id: 'nb', name: 'Excel', pages: [{ id: 'p', name: 'PROCV' }, { id: 'q', name: 'SE', explain: 'x', fix: { of: 'x', ok: 'a', miss: 'b' } }] };
  const back = normalizeStudy({ notebooks: [nb], askDays: [T, 3, 'x', T] });
  assert.deepEqual(back.askDays, [T, T]);
  assert.equal(back.notebooks[0].pages[0].fix, null);
  assert.deepEqual(back.notebooks[0].pages[1].fix, { of: 'x', ok: 'a', miss: 'b', tip: '' });
});
