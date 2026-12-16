import { useEffect, useRef, useState } from 'react';
import type { StudyQuizItem } from '../../types';
import { Icon, Sheet } from '../../ui';

/**
 * M72c: questionário vindo do curso (prévia https://claude.ai/artifact/4QqX3ZyWCWLXz5wQYLKiwN, tela Concluí).
 * Uma pergunta por vez. Múltipla escolha: tocar numa opção mostra na hora a certa (verde) e a errada (vermelho),
 * com a explicação. Resposta curta: escreve e toca em "Ver resposta". Sem nota: as respostas não são guardadas.
 * M72d: respondido até o fim, chama `onFinish` (uma vez), que marca o dia para a Jornada.
 */
export function QuizBlock({ items, label, onFinish }: { items: StudyQuizItem[]; label: string; onFinish?: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const finished = items.length > 0 && items.every((x) => (x.options.length ? picked[x.id] !== undefined : !!shown[x.id]));
  const told = useRef(false);
  useEffect(() => {
    if (finished && !told.current) {
      told.current = true;
      onFinish?.();
    }
  }, [finished, onFinish]);
  const it = items[i];
  if (!it) return null;
  const choice = picked[it.id];
  const open = it.options.length ? choice !== undefined : !!shown[it.id];
  const free = /^\(?livre\)?$/i.test(it.answer.trim());
  const rightText = it.options.length ? it.options[it.right] : it.answer;
  const hits = items.filter((x) => x.options.length && picked[x.id] === x.right).length;
  const asked = items.filter((x) => x.options.length && picked[x.id] !== undefined).length;

  return (
    <div className="field st-quiz">
      <span className="field-label">
        {label} · {i + 1} de {items.length}
      </span>
      <p className="st-quiz-q">{it.q}</p>
      {it.options.length ? (
        <div className="st-quiz-opts" role="radiogroup" aria-label={it.q}>
          {it.options.map((o, k) => {
            const cls = !open ? '' : k === it.right ? ' right' : k === choice ? ' wrong' : '';
            return (
              <button key={k} type="button" role="radio" aria-checked={choice === k} className={`st-quiz-opt${cls}`} disabled={open} onClick={() => setPicked((p) => ({ ...p, [it.id]: k }))}>
                <span className="st-quiz-mark" aria-hidden="true">
                  {cls === ' right' ? <Icon name="check" size={12} /> : cls === ' wrong' ? <Icon name="x" size={12} /> : null}
                </span>
                {o}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="st-quiz-short">
          <input className="input" value={typed[it.id] ?? ''} onChange={(e) => setTyped((t) => ({ ...t, [it.id]: e.target.value }))} placeholder="Sua resposta" aria-label="Sua resposta" />
          {!open && (
            <button type="button" className="btn soft small" onClick={() => setShown((s) => ({ ...s, [it.id]: true }))}>
              Ver resposta
            </button>
          )}
        </div>
      )}
      {open && (
        <p className="st-quiz-why">
          {free ? (
            <b>Resposta livre.</b>
          ) : (
            <b className="st-ok">
              {it.options.length ? (choice === it.right ? 'Certa!' : `Certa: ${rightText}.`) : `Resposta: ${rightText}.`}
            </b>
          )}{' '}
          {it.why}
        </p>
      )}
      <div className="st-quiz-nav">
        {i > 0 && (
          <button type="button" className="link" onClick={() => setI(i - 1)}>
            ‹ Anterior
          </button>
        )}
        {i < items.length - 1 ? (
          <button type="button" className="btn soft small" onClick={() => setI(i + 1)}>
            Próxima pergunta
          </button>
        ) : (
          asked > 0 && (
            <span className="muted small tabular">
              {hits} de {asked} certas
            </span>
          )
        )}
      </div>
    </div>
  );
}

/** M72c: prova da trilha (o questionário maior do fim da trilha), aberta pela página do curso. */
export function ProvaSheet({ track, items, onClose, onFinish }: { track: string; items: StudyQuizItem[]; onClose: () => void; onFinish?: () => void }) {
  return (
    <Sheet
      title={`Prova: ${track}`}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={onClose}>
          Fechar
        </button>
      }
    >
      <QuizBlock items={items} label="Prova da trilha" onFinish={onFinish} />
    </Sheet>
  );
}
