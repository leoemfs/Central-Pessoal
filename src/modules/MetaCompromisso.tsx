/**
 * N13 (pacote 2b): compromisso da Metamorfose.
 * Assinar (tela cheia, texto-modelo editável, nome e data) deixa a edição "ativa". PE2: Compromisso é o 3º espaço
 * da barra de Eventos (Desafios · Eventos · Compromisso). Pode ser revisto; não vira cobrança. Regras em `src/metamorfose.ts`.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, Icon, notify, PageHeader } from '../ui';
import { formatDMY, todayISO } from '../utils';
import { canSign, COMMITMENT_TEXT, currentEdition, history, signCommitment, STATUS_LABEL } from '../metamorfose';
import type { Metamorfose } from '../types';
import { MetaClosingScreen } from './MetaEncerramento';
import { MetaFirstStepScreen } from './MetaVersao';

export function MetaCommitmentScreen({ ed, onClose }: { ed: Metamorfose; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [text, setText] = useState(ed.commitment?.text ?? COMMITMENT_TEXT);
  const [name, setName] = useState(ed.commitment?.name ?? data.profile.name ?? '');
  const review = !!ed.commitment;
  const ok = !!text.trim() && !!name.trim();
  const [signed, setSigned] = useState(false);
  const sign = () => {
    if (!ok) return notify('Falta pouco', 'Escreva o texto e o seu nome para assinar.');
    update((d) => signCommitment(d, ed.id, text, name, today));
    // N13.2: a primeira assinatura leva direto ao Primeiro passo (é ele que faz o ovo nascer).
    if (review) onClose();
    else setSigned(true);
    notify(review ? 'Compromisso revisto' : 'Compromisso assinado', review ? 'A versão anterior ficou guardada.' : `Sua Metamorfose ${ed.year} começou.`);
  };
  if (signed) return <MetaFirstStepScreen ed={ed} onClose={onClose} />;
  return (
    <Fullscreen onClose={onClose} label={`Metamorfose ${ed.year}: compromisso`} className="iv meta-prop meta-sign">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <span className="meta-badge">Compromisso</span>
      </div>
      <div className="iv-body">
        <h2>{review ? 'Rever o compromisso' : `Meu compromisso com ${ed.year}`}</h2>
        <p className="muted">Um combinado com você mesmo, não uma cobrança. Pode mudar as palavras e rever quando quiser.</p>
        <textarea className="input meta-quote-edit" rows={8} value={text} maxLength={800} aria-label="Texto do compromisso" onChange={(e) => setText(e.target.value)} />
        <button type="button" className="btn ghost small" onClick={() => setText(COMMITMENT_TEXT)}>Voltar ao texto sugerido</button>
        <label className="field">
          <span className="muted small">Assinado por</span>
          <input className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" />
        </label>
        <p className="muted small">Data: {formatDMY(today)}</p>
      </div>
      <div className="iv-foot">
        <button type="button" className="btn primary" disabled={!ok} onClick={sign}>{review ? 'Assinar de novo' : 'Assinar'}</button>
      </div>
    </Fullscreen>
  );
}

/** O texto assinado, com nome e data. */
function Signed({ text, name, signedAt }: { text: string; name: string; signedAt: string }) {
  return (
    <>
      <blockquote className="meta-quote">{text}</blockquote>
      <p className="meta-sig small">{name} · {formatDMY(signedAt)}</p>
    </>
  );
}

/** Barra da casa do evento: Compromisso. */
export function MetaCompromisso() {
  const { data } = useStore();
  const cur = currentEdition(data);
  const [open, setOpen] = useState(false);
  const c = cur?.commitment;
  return (
    <>
      <PageHeader title="Compromisso" />
      {!cur ? (
        <section className="card"><p className="muted small" style={{ margin: 0 }}>Nenhuma Metamorfose em andamento.</p></section>
      ) : !c ? (
        <section className="card">
          <p className="muted small" style={{ marginTop: 0 }}>{canSign(cur) ? 'O compromisso ainda não foi assinado.' : 'O compromisso vem depois da proposta aceita.'}</p>
          {canSign(cur) && <button type="button" className="btn primary small" onClick={() => setOpen(true)}>Assinar o compromisso</button>}
        </section>
      ) : (
        <>
          <section className="card raised meta-commit">
            <span className="meta-badge">Metamorfose {cur.year}</span>
            <Signed {...c} />
            <button type="button" className="btn small" onClick={() => setOpen(true)}>Rever o compromisso</button>
          </section>
          {c.past.length > 0 && (
            <>
              <h3 className="set-block">Versões anteriores</h3>
              {[...c.past].reverse().map((p, i) => (
                <section key={i} className="card meta-commit old"><Signed {...p} /></section>
              ))}
            </>
          )}
        </>
      )}
      {cur && open && <MetaCommitmentScreen ed={cur} onClose={() => setOpen(false)} />}
    </>
  );
}

/** Lista das edições (todas, ou sem a atual). */
export function MetaHistoryList({ skip, onOpen }: { skip?: string; onOpen?: (ed: Metamorfose) => void }) {
  const { data } = useStore();
  const [view, setView] = useState<Metamorfose | null>(null);
  const open = onOpen ?? setView;
  const past = history(data).filter((m) => m.id !== skip);
  if (past.length === 0) return <section className="card"><p className="muted small" style={{ margin: 0 }}>As Metamorfoses dos anos anteriores aparecem aqui.</p></section>;
  return (
    <section className="card">
      <ul className="list">
        {past.map((m) => {
          const body = (
            <>
              <span className="tile-icon"><Icon name="star" /></span>
              <span className="row-body">
                <span className="row-title">Metamorfose {m.year}</span>
                <span className="row-meta">
                  {STATUS_LABEL[m.status]}
                  {m.status === 'adiado' && m.snoozedUntil ? ` · volta em ${formatDMY(m.snoozedUntil)}` : ''}
                  {m.closing ? ` em ${formatDMY(m.closing.closedAt)} · ver a retrospectiva` : m.commitment ? ` · compromisso em ${formatDMY(m.commitment.signedAt)}` : ''}
                </span>
              </span>
              {m.closing && <Icon name="right" size={18} />}
            </>
          );
          return (
            <li key={m.id}>
              {m.closing ? <button type="button" className="row" onClick={() => open(m)}>{body}</button> : <div className="row">{body}</div>}
            </li>
          );
        })}
      </ul>
      {view && <MetaClosingScreen ed={view} onClose={() => setView(null)} />}
    </section>
  );
}
