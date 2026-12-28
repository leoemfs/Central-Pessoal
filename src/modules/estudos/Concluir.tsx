import { useState } from 'react';
import { fixIsCurrent } from '../../estudarClaude';
import { explainPrompt, MAX_QUESTIONS } from '../../revisar';
import type { StudyPage } from '../../types';
import { Field, Icon, Sheet } from '../../ui';
import { FixParts } from './EstudarClaude';
import { QuizBlock } from './Quiz';

type Row = { id?: string; q: string; a: string };

/**
 * M72b: folha "Concluí" (prévia https://claude.ai/artifact/4QqX3ZyWCWLXz5wQYLKiwN).
 * 1. Explique com suas palavras (vira a resposta nas revisões).
 * 2. Até 6 perguntas do tópico, com resposta curta, que voltam no Revisar.
 * "Pular" conclui sem guardar nada; com `editing`, só guarda (o tópico já está concluído).
 * M72c: com questionário do curso, ele aparece como 2 (as perguntas viram 3). As perguntas que vieram do curso
 * já chegam preenchidas e entram no Revisar ao concluir.
 * M82: a correção do Claude, se houver, fica embaixo da explicação.
 */
export function ConcluirSheet({ page, editing, onClose, onSave }: { page: StudyPage; editing?: boolean; onClose: () => void; onSave: (explain: string | null, rows: Row[], quizDone: boolean) => void }) {
  const auto = explainPrompt(page.name);
  const [explain, setExplain] = useState(page.explain);
  // M72d: questionário respondido até o fim nesta folha (vale na Jornada ao concluir ou salvar).
  const [quizDone, setQuizDone] = useState(false);
  const [rows, setRows] = useState<Row[]>(() => {
    const mine = page.questions.filter((x) => x.q !== auto).map((x) => ({ id: x.id, q: x.q, a: x.a }));
    return mine.length ? mine : [{ q: '', a: '' }];
  });
  const put = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  return (
    <Sheet
      title={`${editing ? 'Explicação e perguntas' : 'Concluí'}: ${page.name}`}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {!editing && (
            <button type="button" className="btn soft" onClick={() => (onSave(null, [], quizDone), onClose())}>
              Pular
            </button>
          )}
          <button type="button" className="btn primary" onClick={() => (onSave(explain, rows, quizDone), onClose())}>
            {editing ? 'Salvar' : 'Concluir tópico'}
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="1. Explique com suas palavras" hint="Em 2 ou 3 frases, como se fosse para um amigo. Vira a sua resposta nas revisões.">
          <textarea className="input" rows={3} value={explain} onChange={(e) => setExplain(e.target.value)} placeholder="Ex.: Procura um valor na 1ª coluna e devolve o que está na mesma linha…" />
        </Field>
        {page.fix && (
          <div className="field">
            <span className="field-label">Correção do Claude{fixIsCurrent(page) ? '' : ' (da explicação anterior)'}</span>
            <FixParts fix={page.fix} />
          </div>
        )}
        {page.quiz.length > 0 && <QuizBlock items={page.quiz} label="2. Questionário do curso" onFinish={() => setQuizDone(true)} />}
        <div className="field">
          <span className="field-label">{page.quiz.length > 0 ? 3 : 2}. Perguntas para revisar (até {MAX_QUESTIONS})</span>
          {rows.map((r, i) => (
            <div key={r.id ?? `n${i}`} className="st-q-row">
              <input className="input" value={r.q} onChange={(e) => put(i, { q: e.target.value })} placeholder="Pergunta (ex.: Para que serve o 4º argumento?)" aria-label={`Pergunta ${i + 1}`} />
              <input className="input" value={r.a} onChange={(e) => put(i, { a: e.target.value })} placeholder="Resposta curta" aria-label={`Resposta ${i + 1}`} />
              {rows.length > 1 && (
                <button type="button" className="icon-btn" onClick={() => setRows((x) => x.filter((_, k) => k !== i))} aria-label={`Tirar a pergunta ${i + 1}`}>
                  <Icon name="x" size={16} />
                </button>
              )}
            </div>
          ))}
          {rows.length < MAX_QUESTIONS && (
            <button type="button" className="link" onClick={() => setRows((x) => [...x, { q: '', a: '' }])}>
              + Outra pergunta
            </button>
          )}
          <span className="field-hint">Voltam no Revisar em 1, 3, 7, 21 e 60 dias. Sem perguntas, a explicação vira a pergunta.</span>
        </div>
      </div>
    </Sheet>
  );
}
