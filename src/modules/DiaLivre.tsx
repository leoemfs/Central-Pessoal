/** Dia livre (modo "meter o loko"): cartão do Início, confirmação e faixa de "Nada te cobra hoje". */
import { useState } from 'react';
import { useStore } from '../store';
import { endFreeDay, freeCardHidden, hideFreeCard, isFreeDay, startFreeDay } from '../diaLivre';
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

export function FreeDayCard() {
  const { data, update } = useStore();
  const [ask, setAsk] = useState(false);
  const today = todayISO();
  if (freeCardHidden(data, today)) return null;
  // Arrastar para o lado: o cartão some só hoje (o dia livre continua) e volta amanhã.
  const hide = () => {
    const before = data.settings.freeCardHiddenOn;
    update(hideFreeCard(today));
    notify('Dia livre saiu do Início', 'Volta amanhã.', { action: { label: 'Desfazer', fn: () => update((d) => ({ ...d, settings: { ...d.settings, freeCardHiddenOn: before } })) } });
  };

  if (isFreeDay(data, today)) {
    const end = () => {
      update(endFreeDay(today));
      notify('Dia livre encerrado', 'Tudo voltou ao normal.');
    };
    return (
      <SwipeOut onOut={hide}>
      <section className="card free-on">
        <h2>Dia livre</h2>
        <p>Nada te cobra hoje. Faz o que der na telha.</p>
        <div className="free-row">
          <span className="small">Até 23:59</span>
          <button type="button" className="free-end" onClick={end}>Encerrar</button>
        </div>
      </section>
      </SwipeOut>
    );
  }

  const start = () => {
    update(startFreeDay(today));
    setAsk(false);
    notify('Dia livre ligado', 'Hoje nada te cobra.');
  };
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
      {ask && (
        <Sheet
          title="Dia livre hoje?"
          onClose={() => setAsk(false)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setAsk(false)}>Agora não</button>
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
      )}
    </>
  );
}
