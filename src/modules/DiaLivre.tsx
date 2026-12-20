/** Dia livre (modo "meter o loko"): convite do Início, confirmação e barra de percurso do dia livre ligado. */
import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { endFreeDay, freeCardHidden, freeDayProgress, freeInviteShown, hideFreeCard, isFreeDay, startFreeDay } from '../diaLivre';
import { SwipeOut } from '../Cards';
import { todayISO } from '../utils';
import { Icon, notify, Sheet } from '../ui';

const PAUSES = [
  'Avisos e lembretes em silêncio',
  'Hábitos, metas e rotina pausados',
  'Sem missões nem cobrança na Jornada',
  'Sem alerta de orçamento',
  'Sequências não quebram',
  'Nada é registrado sobre o dia',
];

/** Confirmação "Dia livre hoje?": usada pelo convite e pelo ⋮ do Início. */
export function FreeDaySheet({ onClose }: { onClose: () => void }) {
  const { update } = useStore();
  const start = () => {
    update(startFreeDay(todayISO()));
    onClose();
    notify('Dia livre ligado', 'Hoje nada te cobra.');
  };
  return (
    <Sheet
      title="Dia livre hoje?"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>Agora não</button>
          <button type="button" className="btn primary" onClick={start}>Ativar dia livre</button>
        </>
      }
    >
      <p className="muted">Até a meia-noite, o app não te cobra nada.</p>
      <ul className="free-list">
        {PAUSES.map((t) => (
          <li key={t}><Icon name="check" size={18} />{t}</li>
        ))}
      </ul>
      <p className="muted small">Volta ao normal sozinho amanhã. Dá para encerrar antes.</p>
    </Sheet>
  );
}

/** Hora atual, renovada a cada minuto (para a barra de percurso). */
function useMinute() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

function FreeDayBar({ onOut }: { onOut: () => void }) {
  const { update } = useStore();
  const now = useMinute();
  const { done, left } = freeDayProgress(now);
  const end = () => {
    update(endFreeDay(todayISO()));
    notify('Dia livre encerrado', 'Tudo voltou ao normal.');
  };
  return (
    <SwipeOut onOut={onOut}>
      <section className="card free-bar" aria-label="Dia livre ligado">
        <div className="free-bar-row">
          <Icon name="sun" size={16} />
          <strong>Dia livre</strong>
          <span className="muted small free-left">· faltam {left}</span>
          <button type="button" className="free-end" onClick={end}>Encerrar</button>
        </div>
        <div className="free-track" role="progressbar" aria-label="Quanto do dia livre já passou" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(done * 100)}>
          <div style={{ width: `${done * 100}%` }} />
        </div>
      </section>
    </SwipeOut>
  );
}

export function FreeDayCard() {
  const { data, update } = useStore();
  const [ask, setAsk] = useState(false);
  const today = todayISO();
  if (freeCardHidden(data, today)) return null;
  // Arrastar para o lado: o cartão some só hoje (o dia livre continua) e volta amanhã; enquanto isso, fica no ⋮.
  const hide = () => {
    const before = data.settings.freeCardHiddenOn;
    update(hideFreeCard(today));
    notify('Dia livre saiu do Início', isFreeDay(data, today) ? 'Volta amanhã.' : 'Volta amanhã. Até lá, fica no ⋮ do Início.', { action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, settings: { ...d.settings, freeCardHiddenOn: before } })) } });
  };

  if (isFreeDay(data, today)) return <FreeDayBar onOut={hide} />;
  // Nas 72h depois de usar, o convite fica só no ⋮.
  if (!freeInviteShown(data, today, Date.now())) return null;

  return (
    <>
      <SwipeOut onOut={hide}>
      <section className="card raised free-card">
        <div className="free-head">
          <Icon name="sun" size={24} />
          <h2>Hoje eu chuto o balde</h2>
        </div>
        <p className="muted small">Um dia sem cobrança, sem anotação e sem julgamento.</p>
        <button type="button" className="btn primary small" onClick={() => setAsk(true)}>Ativar dia livre</button>
      </section>
      </SwipeOut>
      {ask && <FreeDaySheet onClose={() => setAsk(false)} />}
    </>
  );
}
