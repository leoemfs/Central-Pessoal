/**
 * N13 (pacote 1a): Metamorfose, evento especial anual.
 * Cartão do convite no Início e a casa do evento (situação + histórico). Atalho "Eventos" na gaveta.
 * Pacote 1b: a entrevista (`MetaEntrevista.tsx`). Pacote 2a: a proposta (`MetaProposta.tsx`). Pacote 2b: o compromisso
 * (`MetaCompromisso.tsx`); assinado, a casa ganha a barra Histórico · Metamorfose · Compromisso.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { usePageMenu } from '../PageMenu';
import { notify, PageHeader } from '../ui';
import { formatDMY, todayISO } from '../utils';
import {
  canSign, currentEdition, declineEdition, eventBarOn, history, inviteFor, inviteWindow, INTENSITIES, offSeasonYear, postponeInvite, SNOOZE_DAYS, startEdition, STATUS_LABEL,
} from '../metamorfose';
import { interviewDone, progress, resumeAt } from '../metaEntrevista';
import { Diagnosis, MetaInterview } from './MetaEntrevista';
import { MetaProposalScreen, ProposalSummary } from './MetaProposta';
import { MetaCommitmentScreen, MetaHistoryList } from './MetaCompromisso';
import { MetaClosingCard, MetaClosingScreen } from './MetaEncerramento';
import { MetaChallengeBank, MetaMonthlyCard } from './MetaDesafios';
import type { Metamorfose } from '../types';
import cena from '../assets/metamorfose-convite.png';

const closesText = (n: number) => (n > 0 ? `Fecha em ${n} dia${n === 1 ? '' : 's'}` : 'Fecha hoje');

/** Cartão especial do convite no Início (1º/12 a 31/01). */
export function MetaInviteCard() {
  const { data, update } = useStore();
  const today = todayISO();
  const inv = inviteFor(data, today);
  if (!inv) return null;
  const later = () => {
    update((d) => postponeInvite(d, inv.year, today));
    notify('Tudo bem', `O convite volta em ${SNOOZE_DAYS} dias. Também fica em Eventos, na gaveta.`);
  };
  return (
    <section className="card raised meta-invite">
      <img className="meta-art" src={cena} alt="Borboleta saindo do casulo" />
      <span className="meta-badge">Evento especial</span>
      <h2 className="meta-title">Metamorfose {inv.year}</h2>
      <p className="muted small">Pronto para a sua Metamorfose {inv.year}? Um novo ano, uma nova versão de você, sem sobrecarga.</p>
      <p className="meta-count small">{closesText(inv.daysLeft)}</p>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={() => { update((d) => startEdition(d, inv.year, today)); location.hash = '#/eventos'; }}>
          Iniciar minha Metamorfose
        </button>
        <button type="button" className="btn ghost small" onClick={later}>Agora não</button>
      </div>
    </section>
  );
}

/** Casa do evento: a edição do ano e o histórico. */
export function Eventos() {
  const { data, update } = useStore();
  const today = todayISO();
  const inv = inviteFor(data, today);
  const win = inviteWindow(today);
  const cur = currentEdition(data);
  const year = win?.year ?? offSeasonYear(today);
  const [iv, setIv] = useState<number | null>(null);
  const [prop, setProp] = useState(false);
  const [sign, setSign] = useState(false);
  const [closing, setClosing] = useState<Metamorfose | null>(null);
  const [bank, setBank] = useState(false);
  const withBar = eventBarOn(data);
  const decidedThisYear = history(data).some((m) => m.year === year && m.status !== 'adiado');

  usePageMenu([
    { id: 'desafios', label: 'Banco de desafios', icon: 'star', run: () => setBank(true) },
    !cur && !inv && !decidedThisYear && { id: 'fora', label: `Começar a Metamorfose ${year}`, icon: 'star', run: () => update((d) => startEdition(d, year, today)) },
    inv && { id: 'recusar', label: 'Não participar este ano', icon: 'x', run: () => { update((d) => declineEdition(d, inv.year, today)); notify('Tudo bem', 'Fica para o próximo ano. Dá para mudar de ideia aqui no ⋮.'); } },
    !cur && !inv && win && history(data).some((m) => m.year === win.year && m.status === 'recusado') && { id: 'voltar', label: `Participar da Metamorfose ${win.year}`, icon: 'star', run: () => update((d) => startEdition(d, win.year, today)) },
  ]);

  return (
    <>
      <PageHeader title="Metamorfose" />
      {!data.settings.specialEvents && (
        <p className="muted small">Eventos especiais estão desligados (Configurações › Ajustes dos módulos). O histórico continua aqui para consulta.</p>
      )}

      <MetaClosingCard onOpen={setClosing} />

      {cur ? (
        <section className="card raised meta-invite">
          <img className="meta-art" src={cena} alt="Borboleta saindo do casulo" />
          <span className="meta-badge">{STATUS_LABEL[cur.status]}</span>
          <h2 className="meta-title">Metamorfose {cur.year}</h2>
          <p className="muted small">Começou em {cur.startedAt ? formatDMY(cur.startedAt) : '—'} · intensidade {INTENSITIES.find((i) => i.id === cur.intensity)?.label}</p>
          <ol className="meta-steps small">
            <li className="on">Convite aceito</li>
            <li className={interviewDone(cur) ? 'on' : undefined}>
              Conhecer você: o que a Central já sabe e perguntas só do que falta
              {!interviewDone(cur) && (() => {
                const p = progress(data, cur);
                const started = Object.keys(cur.answers).length > 0;
                return (
                  <div className="btn-row">
                    <button type="button" className="btn primary small" onClick={() => setIv(resumeAt(data, cur))}>
                      {started ? `Continuar (${p.done} de ${p.total})` : 'Começar a entrevista'}
                    </button>
                  </div>
                );
              })()}
            </li>
            <li className={cur.proposal?.acceptedAt ? 'on' : undefined}>
              Proposta sem sobrecarga: sono, água e rotina na base
              {interviewDone(cur) && !cur.proposal?.acceptedAt && (
                <div className="btn-row">
                  <button type="button" className="btn primary small" onClick={() => setProp(true)}>
                    {cur.proposal ? 'Continuar a proposta' : 'Ver a proposta'}
                  </button>
                </div>
              )}
            </li>
            <li className={cur.commitment ? 'on' : undefined}>
              Compromisso assinado: um combinado com você, não uma cobrança
              {canSign(cur) && !cur.commitment && (
                <div className="btn-row">
                  <button type="button" className="btn primary small" onClick={() => setSign(true)}>Assinar o compromisso</button>
                </div>
              )}
            </li>
            <li className={cur.closing ? 'on' : undefined}>Revisões: semanal, 3, 6 e 12 meses (encerramento em 1º/12)</li>
          </ol>
        </section>
      ) : inv ? (
        <MetaInviteCard />
      ) : (
        <section className="card">
          <p className="muted" style={{ margin: 0 }}>
            Nenhuma Metamorfose em andamento. O convite abre sozinho em 1º de dezembro, para planejar o ano seguinte.
          </p>
        </section>
      )}

      {cur && <MetaMonthlyCard ed={cur} />}
      {bank && <MetaChallengeBank onClose={() => setBank(false)} />}
      {cur?.proposal?.acceptedAt && (
        <section className="card meta-diag">
          <ProposalSummary ed={cur} />
        </section>
      )}
      {cur && interviewDone(cur) && (
        <section className="card meta-diag">
          <Diagnosis ed={cur} />
          <button type="button" className="btn small" onClick={() => setIv(0)}>Rever a entrevista</button>
        </section>
      )}
      {closing && <MetaClosingScreen ed={closing} onClose={() => setClosing(null)} />}
      {cur && sign && <MetaCommitmentScreen ed={cur} onClose={() => setSign(false)} />}
      {cur && prop && <MetaProposalScreen ed={cur} onClose={() => setProp(false)} />}
      {cur && iv !== null && <MetaInterview ed={cur} start={iv} onClose={() => setIv(null)} />}

      {!withBar && (
        <>
          <h3 className="set-block">Histórico</h3>
          <MetaHistoryList skip={cur?.id} onOpen={setClosing} />
        </>
      )}
    </>
  );
}
