import { useState } from 'react';
import { fixForReview } from '../../estudarClaude';
import { answerIn, daysFor, INTERVALS, MAX_PER_DAY, restoreQuestion, reviewDay, whenLabel, allQuestions, type ReviewAnswer } from '../../revisar';
import { Empty, Icon, notify, PageHeader, Progress } from '../../ui';
import { formatDMY, todayISO } from '../../utils';
import { useStudy } from './shared';

/**
 * M72b: tela Revisar (barra de Estudos: Ciclos · Estudos · Revisar).
 * Uma pergunta por vez: tentar lembrar → Mostrar resposta → Não lembrei / Mais ou menos / Lembrei.
 * Sem nota nem pontuação: a resposta só decide quando a pergunta volta (`src/revisar.ts`).
 */
const ANSWERS: { id: ReviewAnswer; label: string; cls: string }[] = [
  { id: 'nao', label: 'Não lembrei', cls: 'red' },
  { id: 'mais', label: 'Mais ou menos', cls: 'orange' },
  { id: 'sim', label: 'Lembrei', cls: 'green' },
];

export function RevisarPage() {
  const { study, set } = useStudy();
  const today = todayISO();
  const day = reviewDay(study, today);
  const cur = day.queue[0];
  const [shown, setShown] = useState<string | null>(null);
  const open = cur && shown === cur.question.id;

  function answer(ans: ReviewAnswer) {
    if (!cur) return;
    const snap = cur.question;
    set((s) => answerIn(s, cur.notebookId, cur.page.id, snap.id, ans, today));
    setShown(null);
    notify(ans === 'nao' ? 'Volta amanhã' : `Volta ${whenLabel(daysFor(snap.step, ans))}`, undefined, {
      action: { label: 'Desfazer', fn: () => set((s) => restoreQuestion(s, cur.notebookId, cur.page.id, snap, today)) },
    });
  }

  if (!cur) {
    const all = allQuestions(study);
    const next = all.map((x) => x.question.due).filter((d) => d > today).sort()[0];
    return (
      <>
        <PageHeader title="Revisar" />
        <section className="card st-rev-empty">
          {all.length ? (
            <>
              <span className="st-ok">
                <Icon name="check" size={18} /> {day.done ? `Revisões de hoje feitas (${day.done})` : 'Nada para revisar hoje'}
              </span>
              <p className="muted small">
                {next ? `A próxima pergunta volta em ${formatDMY(next).slice(0, 5)}.` : ''} Você tem {all.length} {all.length === 1 ? 'pergunta' : 'perguntas'} no Revisar.
              </p>
            </>
          ) : (
            <Empty>
              Ainda não há perguntas. Ao tocar em <b>Concluí este tópico</b>, explique com suas palavras e escreva algumas perguntas: elas voltam aqui em {INTERVALS.join(', ').replace(/, (\d+)$/, ' e $1')} dias.
            </Empty>
          )}
          <a className="btn soft block" href="#/estudos/biblioteca">
            Ir para a Biblioteca
          </a>
        </section>
      </>
    );
  }

  const pct = day.total ? Math.round((day.done / day.total) * 100) : 0;
  const left = day.queue.length;
  const explain = cur.page.explain && cur.page.explain !== cur.question.a ? cur.page.explain : '';
  // M82: o que faltou na explicação, segundo o Claude (sai quando a explicação muda).
  const missing = fixForReview(cur.page);
  const nb = study.notebooks.find((n) => n.id === cur.notebookId);
  return (
    <>
      <PageHeader title="Revisar" />
      <div className="st-rev-head">
        <strong className="tabular">
          Hoje: {day.done + 1} de {day.total}
        </strong>
        <span className="muted small">uns {Math.max(1, Math.round(left * 0.5))} min</span>
      </div>
      <Progress pct={pct} tone="orange" />
      <section className="card st-rev-card">
        <a className="pill gray st-rev-from" href={`#/estudos/notebook/${cur.notebookId}/${cur.page.id}`}>
          {nb ? `${nb.name} · ` : ''}
          {cur.page.name}
        </a>
        <h2>{cur.question.q}</h2>
        {!open ? (
          <>
            <p className="muted small">Tente responder de cabeça antes de ver.</p>
            <button type="button" className="btn soft block" onClick={() => setShown(cur.question.id)}>
              Mostrar resposta
            </button>
          </>
        ) : (
          <div className="st-rev-answer">
            <small className="st-ok">Resposta</small>
            <p>{cur.question.a || <span className="muted">Sem resposta escrita.</span>}</p>
            {explain && (
              <>
                <hr />
                <small className="st-rev-mine">Sua explicação (de quando concluiu)</small>
                <p>“{explain}”</p>
              </>
            )}
            {missing && (
              <div className="cl-box cl-rev">
                <small className="cl-lab orange">Correção do Claude · faltou</small>
                <p>{missing}</p>
              </div>
            )}
          </div>
        )}
      </section>
      {open && (
        <div className="st-rev-btns">
          {ANSWERS.map((a) => (
            <button key={a.id} type="button" className={`st-rev-btn ${a.cls}`} onClick={() => answer(a.id)}>
              {a.label}
              <small>{whenLabel(daysFor(cur.question.step, a.id))}</small>
            </button>
          ))}
        </div>
      )}
      <p className="muted small st-rev-note">
        Sem nota nem pontuação: a resposta só decide quando a pergunta volta ({INTERVALS.join(', ')} dias). No máximo {MAX_PER_DAY} por dia.
      </p>
    </>
  );
}
