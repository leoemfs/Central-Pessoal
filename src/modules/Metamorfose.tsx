/**
 * N13 (pacote 1a): Metamorfose, evento especial anual.
 * Cartão do convite no Início e a casa do evento.
 * Pacote 1b: a entrevista (`MetaEntrevista.tsx`). Pacote 2a: a proposta (`MetaProposta.tsx`). Pacote 2b: o compromisso
 * (`MetaCompromisso.tsx`).
 * PE2 (15/12): Eventos virou módulo. Abas Em andamento · Anteriores (#/eventos e #/eventos/anteriores; o antigo
 * #/metahist abre Anteriores); barra Desafios · Eventos · Compromisso, sempre.
 * N21A (21/12): eventos próprios com chave ativo · pausado e desafios como peças (`EventosProprios.tsx`).
 */
import { useEffect, useState, type ReactNode } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress } from '../router';
import { useStore } from '../store';
import { usePageMenu } from '../PageMenu';
import { notify, PageHeader, Segmented } from '../ui';
import { formatDMY, todayISO } from '../utils';
import {
  canSign, currentEdition, declineEdition, history, inviteFor, inviteWindow, INTENSITIES, offSeasonYear, postponeInvite, SNOOZE_DAYS, startEdition, STATUS_LABEL,
} from '../metamorfose';
import { hatched, selfDone, selfIsStep } from '../metaVersao';
import { interviewDone, progress, resumeAt } from '../metaEntrevista';
import { Diagnosis, MetaInterview } from './MetaEntrevista';
import { MetaProposalScreen, ProposalSummary } from './MetaProposta';
import { MetaCommitmentScreen, MetaHistoryList } from './MetaCompromisso';
import { MetaClosingCard, MetaClosingScreen } from './MetaEncerramento';
import { MetaFirstStepScreen, MetaSelfScreen, SelfSummary } from './MetaVersao';
import { MetaYear } from './MetaAno';
import { yearOn } from '../metaAno';
import { MetaMonthlyCard } from './MetaDesafios';
import { EventoSheet, EventosProprios, MetaPauseRow } from './EventosProprios';
import type { Metamorfose } from '../types';
import cena from '../assets/metamorfose-convite.png';
import { Cols } from '../Cols';

const closesText = (n: number) => (n > 0 ? `Fecha em ${n} dia${n === 1 ? '' : 's'}` : 'Fecha hoje');

/** Cartão especial do convite no Início (1º/12 a 31/01). */
export function MetaInviteCard() {
  const { data, update } = useStore();
  const today = todayISO();
  const inv = inviteFor(data, today);
  if (!inv) return null;
  const later = () => {
    update((d) => postponeInvite(d, inv.year, today));
    notify('Tudo bem', `O convite volta em ${SNOOZE_DAYS} dias. Também fica no módulo Eventos.`);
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

type Tab = 'andamento' | 'anteriores';
export const eventosTab = (path: string, sub: string): Tab => (path === 'metahist' || sub === 'anteriores' ? 'anteriores' : 'andamento');

/** Casa do módulo Eventos: a edição do ano (Em andamento) e as dos anos anteriores. */
export function Eventos({ route }: ViewProps) {
  const [tab, setTab] = useState<Tab>(() => eventosTab(route.path, route.sub));
  useEffect(() => {
    setTab(eventosTab(route.path, route.sub));
    if (route.sub === 'anteriores' || route.path === 'metahist') cleanAddress('eventos');
  }, [route.n, route.path, route.sub]);
  const tabs = (
    <Segmented
      label="Parte de Eventos"
      swipe
      value={tab}
      onChange={setTab}
      options={[
        { value: 'andamento', label: 'Em andamento' },
        { value: 'anteriores', label: 'Anteriores' },
      ]}
    />
  );
  return tab === 'anteriores' ? <Anteriores tabs={tabs} /> : <EmAndamento tabs={tabs} route={route} />;
}

function Anteriores({ tabs }: { tabs: ReactNode }) {
  const { data } = useStore();
  const cur = currentEdition(data);
  return (
    <>
      <PageHeader title="Eventos" tabs={tabs} />
      <Cols>
      <MetaHistoryList skip={cur?.id} />
      </Cols>
    </>
  );
}

function EmAndamento({ tabs, route }: { tabs: ReactNode; route: ViewProps['route'] }) {
  const { data, update } = useStore();
  const [novo, setNovo] = useState(false);
  // N21A: o + de Eventos (#/eventos/novo) cria um evento próprio.
  useEffect(() => {
    if (route.sub !== 'novo' && route.sub !== 'passo') return;
    if (route.sub === 'novo') setNovo(true);
    else setStep(true);
    cleanAddress('eventos');
  }, [route.n, route.sub]);
  const today = todayISO();
  const inv = inviteFor(data, today);
  const win = inviteWindow(today);
  const cur = currentEdition(data);
  const year = win?.year ?? offSeasonYear(today);
  const [iv, setIv] = useState<number | null>(null);
  const [prop, setProp] = useState(false);
  const [sign, setSign] = useState(false);
  const [self, setSelf] = useState(false);
  const [step, setStep] = useState(false);
  const [closing, setClosing] = useState<Metamorfose | null>(null);
  const last = history(data).find((m) => m.closing);
  const decidedThisYear = history(data).some((m) => m.year === year && m.status !== 'adiado');

  usePageMenu([
    !cur && !inv && !decidedThisYear && { id: 'fora', label: `Começar a Metamorfose ${year}`, icon: 'star', run: () => update((d) => startEdition(d, year, today)) },
    inv && { id: 'recusar', label: 'Não participar este ano', icon: 'x', run: () => { update((d) => declineEdition(d, inv.year, today)); notify('Tudo bem', 'Fica para o próximo ano. Dá para mudar de ideia aqui no ⋮.'); } },
    !cur && !inv && win && history(data).some((m) => m.year === win.year && m.status === 'recusado') && { id: 'voltar', label: `Participar da Metamorfose ${win.year}`, icon: 'star', run: () => update((d) => startEdition(d, win.year, today)) },
  ]);

  return (
    <>
      <PageHeader title="Eventos" tabs={tabs} />
      <Cols>
      {data.settings.hiddenModules.includes('eventos') && (
        <p className="muted small">O módulo Eventos está desligado (Configurações › Módulos à vista): sem convite no Início nem no sino. O que já foi feito continua aqui.</p>
      )}

      <MetaClosingCard onOpen={setClosing} />

      {cur ? (
        <section className="card raised meta-invite">
          <img className="meta-art" src={cena} alt="Borboleta saindo do casulo" />
          <span className="meta-badge">{STATUS_LABEL[cur.status]}</span>
          <h2 className="meta-title">Metamorfose {cur.year}</h2>
          <p className="muted small">Começou em {cur.startedAt ? formatDMY(cur.startedAt) : '—'} · intensidade {INTENSITIES.find((i) => i.id === cur.intensity)?.label}</p>
          <MetaPauseRow ed={cur} />
          <ol className="meta-steps small">
            <li className="on">Convite aceito</li>
            {selfIsStep(cur) && (
              <li className={selfDone(cur) ? 'on' : undefined}>
                Nova versão de mim: quem você quer ser e o que ficou pelo caminho
                {!selfDone(cur) && (
                  <div className="btn-row">
                    <button type="button" className="btn primary small" onClick={() => setSelf(true)}>{cur.self ? 'Continuar' : 'Começar'}</button>
                  </div>
                )}
              </li>
            )}
            <li className={interviewDone(cur) ? 'on' : undefined}>
              Conhecer você: o que a Central já sabe e perguntas só do que falta
              {!interviewDone(cur) && (selfDone(cur) || !selfIsStep(cur) || Object.keys(cur.answers).length > 0) && (() => {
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
            {(!cur.commitment || cur.firstSteps || selfDone(cur)) && (
              <li className={cur.commitment && hatched(cur) ? 'on' : undefined}>
                Primeiro passo hoje: até 5 minutos, e o ovo da borboleta nasce
                {cur.commitment && (
                  <div className="btn-row">
                    <button type="button" className={`btn small${hatched(cur) ? '' : ' primary'}`} onClick={() => setStep(true)}>{hatched(cur) ? 'Ver os passos' : 'Dar o primeiro passo'}</button>
                  </div>
                )}
              </li>
            )}
            <li className={cur.closing ? 'on' : undefined}>Revisões: semanal, 3, 6 e 12 meses (encerramento em 1º/12)</li>
          </ol>
        </section>
      ) : inv ? (
        <MetaInviteCard />
      ) : (
        <>
          <section className="card">
            <p style={{ margin: 0 }}><strong>Nenhum evento agora</strong></p>
            <p className="muted small" style={{ margin: 0 }}>A próxima Metamorfose abre em 1º de dezembro, para planejar o ano seguinte.</p>
          </section>
          {last && (
            <section className="card">
              <p style={{ margin: 0 }}><strong>Metamorfose {last.year} terminou</strong></p>
              <p className="muted small">As metas que vieram dela continuam em Evolução.</p>
              <button type="button" className="btn small" onClick={() => setClosing(last)}>Ver a retrospectiva</button>
            </section>
          )}
        </>
      )}

      {cur && !selfIsStep(cur) && (
        <section className="card meta-diag">
          <h2>Nova versão de mim</h2>
          <p className="muted small">Opcional: diga quem você quer ser, escreva uma carta e veja o que ficou pelo caminho. A sua Metamorfose segue como está.</p>
          <button type="button" className="btn small" onClick={() => setSelf(true)}>Começar</button>
        </section>
      )}
      {cur && yearOn(cur) && <MetaYear ed={cur} />}
      {cur && !cur.pause && <MetaMonthlyCard ed={cur} />}
      {cur && selfDone(cur) && (
        <section className="card meta-diag">
          <SelfSummary ed={cur} votes={yearOn(cur)} />
          <button type="button" className="btn small" onClick={() => setSelf(true)}>Rever</button>
        </section>
      )}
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
      <EventosProprios meta={cur ?? null} onNew={() => setNovo(true)} />
      </Cols>
      {novo && <EventoSheet onClose={() => setNovo(false)} />}
      {closing && <MetaClosingScreen ed={closing} onClose={() => setClosing(null)} />}
      {cur && self && <MetaSelfScreen ed={cur} onClose={() => setSelf(false)} />}
      {cur?.commitment && step && <MetaFirstStepScreen ed={cur} onClose={() => setStep(false)} />}
      {cur && sign && <MetaCommitmentScreen ed={cur} onClose={() => setSign(false)} />}
      {cur && prop && <MetaProposalScreen ed={cur} onClose={() => setProp(false)} />}
      {cur && iv !== null && <MetaInterview ed={cur} start={iv} onClose={() => setIv(null)} />}
    </>
  );
}
