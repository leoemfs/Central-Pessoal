/**
 * N13 Metamorfose, pacote 7: encerramento anual (tela cheia).
 * Retrospectiva (números do ano, intenção × realidade, evolução registrada), "O que levo deste ano",
 * a carta para a nova versão (N13.2 B), botão Encerrar (congela tudo na edição) e o convite para a próxima. Edição encerrada abre só para ler.
 * Regras em `src/metaEncerramento.ts`.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { ask, Fullscreen, Icon, notify } from '../ui';
import { formatDMY, todayISO } from '../utils';
import { editionOf, inviteFor, startEdition } from '../metamorfose';
import { closeEdition, closingEdition, finalFightOpen, retrospective } from '../metaEncerramento';
import type { Metamorfose, MetaRetroLine } from '../types';

function Lines({ title, hint, lines }: { title: string; hint?: string; lines: MetaRetroLine[] }) {
  if (!lines.length) return null;
  return (
    <>
      <h3 className="meta-retro-h">{title}</h3>
      {hint && <p className="muted small">{hint}</p>}
      <ul className="meta-facts">
        {lines.map((l, i) => (
          <li key={i} className={l.ok === true ? 'ok' : l.ok === false ? 'warn' : undefined}>
            <span><b>{l.title}</b> {l.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** Convite para a próxima edição, depois de encerrar. */
function NextInvite({ year, onClose }: { year: number; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const next = year + 1;
  const inv = inviteFor(data, today);
  const started = editionOf(data, next);
  return (
    <section className="card raised meta-next">
      <span className="meta-badge">Próxima edição</span>
      <h3 className="meta-title">Metamorfose {next}</h3>
      {started && started.status !== 'adiado' ? (
        <p className="muted small">Sua Metamorfose {next} já está na casa do evento.</p>
      ) : inv?.year === next ? (
        <>
          <p className="muted small">O que este ano ensinou entra na entrevista da próxima. Sem pressa e sem sobrecarga.</p>
          <button type="button" className="btn primary small" onClick={() => { update((d) => startEdition(d, next, today)); onClose(); }}>
            Iniciar minha Metamorfose {next}
          </button>
        </>
      ) : (
        <p className="muted small">O convite da Metamorfose {next} abre em 1º de dezembro, aqui em Eventos.</p>
      )}
    </section>
  );
}

/** N13.2 B: a carta para a nova versão, lida antes da retrospectiva. */
function LetterScreen({ year, letter, onClose, onNext }: { year: number; letter: string; onClose: () => void; onNext: () => void }) {
  return (
    <Fullscreen onClose={onClose} label={`Metamorfose ${year}: a sua carta`} className="iv meta-prop meta-close">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <span className="meta-badge">Encerramento</span>
      </div>
      <div className="iv-body">
        <h2>Uma carta para você</h2>
        <p className="muted">Você escreveu para a sua versão de {year}. Leia com calma, antes de ver o ano.</p>
        <blockquote className="meta-quote meta-letter">{letter}</blockquote>
      </div>
      <div className="iv-foot">
        <button type="button" className="btn primary" onClick={onNext}>Ver o meu ano</button>
      </div>
    </Fullscreen>
  );
}

export function MetaClosingScreen({ ed, onClose }: { ed: Metamorfose; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [note, setNote] = useState('');
  // N13.2 B: a carta abre o encerramento; depois de encerrada, fica no fim da retrospectiva.
  const [read, setRead] = useState(false);
  const live = data.metamorfoses.find((m) => m.id === ed.id) ?? ed;
  const frozen = live.closing;
  const letter = live.self?.letter.trim() ?? '';
  if (letter && !frozen && !read) return <LetterScreen year={live.year} letter={letter} onClose={onClose} onNext={() => setRead(true)} />;
  const r = frozen ?? retrospective(data, live, today);
  const close = async () => {
    if (!(await ask(`Encerrar a Metamorfose ${live.year}?`, { text: 'A retrospectiva fica guardada como está hoje.', yes: 'Encerrar', safe: true }))) return;
    update((d) => closeEdition(d, live.id, note, today));
    notify(`Metamorfose ${live.year} encerrada`, 'A retrospectiva ficou guardada no Histórico.');
  };
  return (
    <Fullscreen onClose={onClose} label={`Metamorfose ${live.year}: encerramento`} className="iv meta-prop meta-close">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <span className="meta-badge">{frozen ? `Encerrada em ${formatDMY(frozen.closedAt)}` : 'Encerramento'}</span>
      </div>
      <div className="iv-body">
        <h2>Seu ano na Metamorfose {live.year}</h2>
        <p className="muted">Não é nota nem cobrança: é o que aconteceu, para guardar e aprender. Fazer menos também conta.</p>
        <Lines title="Números do ano" lines={r.numbers} />
        <Lines title="Intenção × realidade" hint="O que você propôs no começo e o que aconteceu." lines={r.intent} />
        <Lines title="Evolução registrada" lines={r.evolution} />
        {frozen ? (
          frozen.note && (
            <>
              <h3 className="meta-retro-h">O que levo deste ano</h3>
              <blockquote className="meta-quote">{frozen.note}</blockquote>
            </>
          )
        ) : (
          <>
            <h3 className="meta-retro-h">O que levo deste ano</h3>
            <textarea className="input" rows={4} maxLength={600} value={note} placeholder="Opcional: uma lição, um orgulho, algo para deixar para trás" aria-label="O que levo deste ano" onChange={(e) => setNote(e.target.value)} />
            {finalFightOpen(live, today) && (
              <p className="muted small">O confronto final com O Excesso fica aberto até 31/12 na Jornada. Encerrar agora fecha o chefe.</p>
            )}
          </>
        )}
        {letter && (
          <>
            <h3 className="meta-retro-h">A sua carta</h3>
            <blockquote className="meta-quote meta-letter">{letter}</blockquote>
          </>
        )}
        {frozen && <NextInvite year={live.year} onClose={onClose} />}
      </div>
      {!frozen && (
        <div className="iv-foot">
          <button type="button" className="btn primary" onClick={close}>Encerrar a Metamorfose {live.year}</button>
        </div>
      )}
    </Fullscreen>
  );
}

/** Cartão na casa do evento quando o encerramento está aberto (a partir de 1º/12). */
export function MetaClosingCard({ onOpen }: { onOpen: (ed: Metamorfose) => void }) {
  const { data } = useStore();
  const ed = closingEdition(data, todayISO());
  if (!ed) return null;
  return (
    <section className="card raised meta-next">
      <span className="meta-badge">Encerramento</span>
      <h2 className="meta-title">Metamorfose {ed.year}</h2>
      <p className="muted small">O ano chegou ao fim. Veja a retrospectiva, compare a intenção com a realidade e feche a edição.</p>
      <button type="button" className="btn primary small" onClick={() => onOpen(ed)}>Ver a retrospectiva</button>
    </section>
  );
}
