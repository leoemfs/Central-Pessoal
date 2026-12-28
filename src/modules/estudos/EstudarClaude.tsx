import { useRef, useState } from 'react';
import { ASK_TITLE, askFix, askPrompt, asksInMonth, EASY_TITLE, readAnswer, roomFor, type AskAnswer, type AskKind } from '../../estudarClaude';
import type { StudyData, StudyFix, StudyPage } from '../../types';
import { Field, Icon, notify, Sheet, type IconName } from '../../ui';
import { todayISO } from '../../utils';
import { RichView } from './RichView';
import { copy } from './shared';

const ROWS: { kind: AskKind; icon: IconName; tone: string }[] = [
  { kind: 'explicar', icon: 'bulb', tone: 'st-orange' },
  { kind: 'perguntas', icon: 'help', tone: 'st-blue' },
  { kind: 'corrigir', icon: 'edit', tone: 'st-green' },
];

/** M82: cartão "Estudar com o Claude" no tópico (prévia docs/previas/m82-estudar-com-o-claude.png). */
export function ClaudeCard({ study, page, onOpen }: { study: StudyData; page: StudyPage; onOpen: (kind: AskKind) => void }) {
  const asks = asksInMonth(study, todayISO());
  const room = roomFor(page);
  const hint: Record<AskKind, string> = {
    explicar: 'Com palavras simples e um exemplo',
    perguntas: room ? `Para o Revisar · ${room === 1 ? 'cabe mais 1' : `cabem mais ${room}`}` : `Já tem ${page.questions.length} perguntas, o limite`,
    corrigir: 'O que está certo e o que faltou',
  };
  return (
    <section className="card cl-card">
      <div className="card-head">
        <h2>Estudar com o Claude</h2>
        {asks > 0 && <span className="muted small">{asks === 1 ? '1 pedido neste mês' : `${asks} pedidos neste mês`}</span>}
      </div>
      <ul className="list">
        {ROWS.map((r) => (
          <li key={r.kind}>
            <button type="button" className="row" disabled={r.kind === 'perguntas' && !room} onClick={() => onOpen(r.kind)}>
              <span className={`tile-icon small ${r.tone}`}>
                <Icon name={r.icon} size={18} />
              </span>
              <span className="tile-text">
                <span className="row-title">{ASK_TITLE[r.kind]}</span>
                <span className="muted small">{hint[r.kind]}</span>
              </span>
              <Icon name="right" size={18} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** As partes da correção: na folha Corrigir e, depois de guardada, na folha Concluí. */
export function FixParts({ fix }: { fix: Omit<StudyFix, 'of'> }) {
  const parts = [
    { label: 'Está certo', cls: 'green', text: fix.ok },
    { label: 'Faltou', cls: 'orange', text: fix.miss },
    { label: 'Dica', cls: 'blue', text: fix.tip },
  ];
  return (
    <div className="cl-box">
      {parts
        .filter((x) => x.text)
        .map((x) => (
          <div key={x.label}>
            <small className={`cl-lab ${x.cls}`}>{x.label}</small>
            <p>{x.text}</p>
          </div>
        ))}
    </div>
  );
}

function Step({ n, done, children }: { n: number; done?: boolean; children: string }) {
  return (
    <h3 className="cl-step">
      <span className={`st-step-n${done ? ' done' : ''}`}>{done ? <Icon name="check" size={15} /> : n}</span> {children}
    </h3>
  );
}

/**
 * A folha dos 3 botões: 1. mandar o pedido (à vista) · 2. colar a resposta → conferir antes de guardar.
 * Nada sai do app sozinho: quem copia ou compartilha é a pessoa. Fechou no meio, é só abrir de novo e colar.
 */
export function ClaudeSheet({
  kind,
  page,
  course,
  done,
  onClose,
  onExplain,
  onSave,
}: {
  kind: AskKind;
  page: StudyPage;
  /** Nome do curso ou do notebook, para o pedido. */
  course: string;
  /** Tópico concluído: as perguntas novas voltam amanhã; senão, esperam o Concluí. */
  done: boolean;
  onClose: () => void;
  /** Guarda a explicação escrita aqui (só em Corrigir). */
  onExplain: (text: string) => void;
  onSave: (answer: AskAnswer) => void;
}) {
  const [explain, setExplain] = useState(page.explain);
  const [writing, setWriting] = useState(kind === 'corrigir' && !page.explain.trim());
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [answer, setAnswer] = useState<AskAnswer | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const promptBox = useRef<HTMLTextAreaElement>(null);
  const answerBox = useRef<HTMLTextAreaElement>(null);
  const prompt = askPrompt(kind, page, course);
  const room = roomFor(page);
  const title = ASK_TITLE[kind];

  function check(raw: string) {
    const r = readAnswer(kind, raw, prompt);
    if (typeof r === 'string') return setError(r);
    setError('');
    setPicked(r.kind === 'perguntas' ? r.rows.map((_, i) => i).slice(0, room) : []);
    setAnswer(r);
  }
  async function paste() {
    if (text.trim()) return check(text);
    try {
      const t = await navigator.clipboard.readText();
      setText(t);
      check(t);
    } catch {
      // Sem permissão (ou navegador sem este recurso): cola à mão no campo.
      answerBox.current?.focus();
      notify('Cole no campo', 'Toque e segure nele e escolha Colar.');
    }
  }
  async function copyPrompt() {
    if (await copy(prompt, promptBox.current)) notify('Pedido copiado', 'Cole no Claude e copie a resposta dele.');
    else notify('Selecione e copie o texto do pedido');
  }
  async function share() {
    try {
      await navigator.share({ text: prompt });
    } catch (e) {
      if (!(e instanceof DOMException && e.name === 'AbortError')) await copyPrompt();
    }
  }
  function toggle(i: number) {
    if (picked.includes(i)) return setPicked(picked.filter((x) => x !== i));
    if (picked.length >= room) return notify(room === 1 ? 'Só cabe mais 1 pergunta' : `Só cabem mais ${room} perguntas`, 'Desmarque uma para trocar.');
    setPicked([...picked, i].sort((a, b) => a - b));
  }

  // Corrigir sem explicação ainda (ou "Mudar"): escreve primeiro. Fica guardada antes de sair do app.
  if (writing)
    return (
      <Sheet
        title={title}
        onClose={onClose}
        footer={
          <button type="button" className="btn primary block" disabled={!explain.trim()} onClick={() => (onExplain(explain.trim()), setWriting(false))}>
            Guardar e continuar
          </button>
        }
      >
        <div className="form">
          <Field label="Explique com suas palavras" hint="Em 2 ou 3 frases, como se fosse para um amigo. Fica guardada neste tópico.">
            <textarea className="input" rows={4} value={explain} onChange={(e) => setExplain(e.target.value)} placeholder="Ex.: Procura um valor na 1ª coluna e devolve o que está na mesma linha…" />
          </Field>
        </div>
      </Sheet>
    );

  if (answer)
    return (
      <Sheet
        title={title}
        onClose={onClose}
        footer={
          <div className="btn-row">
            <button type="button" className="btn soft" onClick={() => (setAnswer(null), setText(''))}>
              Colar outra
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={answer.kind === 'perguntas' && !picked.length}
              onClick={() => (onSave(answer.kind === 'perguntas' ? { ...answer, rows: picked.map((i) => answer.rows[i]) } : answer), onClose())}
            >
              {answer.kind === 'explicar' ? 'Pôr no tópico' : answer.kind === 'corrigir' ? 'Guardar correção' : picked.length === 1 ? 'Guardar 1 pergunta' : `Guardar ${picked.length} perguntas`}
            </button>
          </div>
        }
      >
        <div className="cl-sheet">
          <Step n={1} done>
            Pedido copiado
          </Step>
          <Step n={2}>{answer.kind === 'explicar' ? 'Confira a resposta' : answer.kind === 'corrigir' ? 'Confira a correção' : 'Escolha as que vão para o Revisar'}</Step>
          {answer.kind === 'explicar' && (
            <div className="cl-box cl-easy">
              <strong>{EASY_TITLE}</strong>
              <RichView doc={answer.doc} />
            </div>
          )}
          {answer.kind === 'perguntas' && (
            <>
              <div className="cl-box cl-qs">
                {answer.rows.map((r, i) => (
                  <button key={i} type="button" className="cl-q" role="checkbox" aria-checked={picked.includes(i)} onClick={() => toggle(i)}>
                    <span className="cl-check">{picked.includes(i) && <Icon name="check" size={15} />}</span>
                    <span>
                      <strong>{r.q}</strong>
                      <small className="muted">{r.a}</small>
                    </span>
                  </button>
                ))}
              </div>
              <p className="field-hint">
                {page.questions.length > 0 && `Este tópico já tem ${page.questions.length === 1 ? '1 pergunta' : `${page.questions.length} perguntas`}. `}
                {done ? 'As novas voltam amanhã no Revisar.' : 'As novas esperam você tocar em Concluí e depois voltam no Revisar.'}
              </p>
            </>
          )}
          {answer.kind === 'corrigir' && (
            <>
              <div className="cl-box">
                <div>
                  <small className="cl-lab">Sua explicação</small>
                  <p>“{page.explain}”</p>
                </div>
              </div>
              <FixParts fix={answer.fix} />
              <p className="field-hint">A sua explicação não muda. A correção fica junto dela, na folha Concluí e no Revisar.</p>
            </>
          )}
        </div>
      </Sheet>
    );

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="cl-sheet">
        <Step n={1}>Mande este pedido ao Claude</Step>
        <textarea ref={promptBox} className="input st-prompt" readOnly value={prompt} rows={9} aria-label="Pedido para o Claude" />
        <div className="btn-row">
          <button type="button" className="btn primary" onClick={copyPrompt}>
            <Icon name="note" size={16} /> Copiar pedido
          </button>
          {typeof navigator.share === 'function' ? (
            <button type="button" className="btn soft" onClick={share}>
              <Icon name="share" size={16} /> Compartilhar
            </button>
          ) : (
            <a className="btn soft" href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">
              Abrir o Claude
            </a>
          )}
        </div>
        <p className="field-hint">
          Só sai do app o que está neste quadro.{' '}
          {kind === 'corrigir' && (
            <button type="button" className="link" onClick={() => setWriting(true)}>
              Mudar minha explicação
            </button>
          )}
        </p>
        <hr />
        <Step n={2}>Cole a resposta aqui</Step>
        <textarea
          ref={answerBox}
          className="input"
          rows={3}
          value={text}
          onChange={(e) => (setText(e.target.value), setError(''))}
          onPaste={(e) => {
            const t = e.clipboardData.getData('text/plain');
            if (text.trim() || !t.trim()) return;
            e.preventDefault();
            setText(t);
            check(t);
          }}
          placeholder="Copie a resposta do Claude e toque em Colar"
          aria-label="Resposta do Claude"
        />
        {error && (
          <div className="cl-error" role="alert">
            <p>{error}</p>
            {kind !== 'explicar' && error.startsWith('Não encontrei') && (
              <button
                type="button"
                className="link"
                onClick={async () => {
                  const t = askFix(kind, page);
                  if (await copy(t)) notify('Pedido de correção copiado', 'Cole na mesma conversa com o Claude.');
                  else notify('Não deu para copiar', t);
                }}
              >
                Copiar pedido de correção
              </button>
            )}
          </div>
        )}
        <button type="button" className="btn soft block" onClick={paste}>
          {text.trim() ? 'Conferir' : 'Colar'}
        </button>
        <p className="field-hint">Pode fechar o app no meio: é só abrir este botão de novo e colar.</p>
      </div>
    </Sheet>
  );
}
