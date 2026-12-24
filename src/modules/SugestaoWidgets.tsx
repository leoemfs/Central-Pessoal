import { useStore } from '../store';
import { notify } from '../ui';
import { todayISO } from '../utils';
import { acceptHint, skipHints, undoHint, widgetHints, type HintId } from '../widgetSugestao';

const TEXT: Record<HintId, { label: string; hint: string; later: string }> = {
  nucleo: { label: 'Hábitos de hoje', hint: 'Continua avisando no sino', later: 'hábitos em ⋮ › Avisos e widgets' },
  remedios: { label: 'Remédios', hint: 'As doses do dia, com Tomei', later: 'remédios em ⋮ › Personalizar' },
};

/** E79, sessão 3: convite para pôr no Início os widgets do que a pessoa já usa. */
export function WidgetHintCard() {
  const { data, update } = useStore();
  const ids = widgetHints(data, todayISO());
  if (!ids.length) return null;

  const before = data.settings;
  const undo = { label: 'Desfazer', fn: () => update((d) => undoHint(d, before)) };
  const accept = (id: HintId) => {
    update((d) => acceptHint(d, id));
    notify(`${TEXT[id].label} no Início`, 'Para mudar o lugar ou o tamanho, segure o widget.', { action: undo });
  };
  const skip = () => {
    update((d) => skipHints(d, ids));
    notify('Tudo bem', `Se mudar de ideia: ${ids.map((id) => TEXT[id].later).join('; ')}.`, { action: undo });
  };

  return (
    <section className="card raised whint" aria-label="Sugestão de widgets">
      <div className="card-head">
        <h2>Marcar com 1 toque</h2>
      </div>
      <p className="muted small">Ponha no Início o que você já usa todo dia.</p>
      <ul className="whint-list">
        {ids.map((id) => (
          <li key={id}>
            <span>
              <strong>{TEXT[id].label}</strong>
              <span className="muted small">{TEXT[id].hint}</span>
            </span>
            <button type="button" className="btn primary small" aria-label={`Pôr ${TEXT[id].label} no Início`} onClick={() => accept(id)}>
              Pôr no Início
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="btn ghost small whint-skip" onClick={skip}>
        Agora não
      </button>
    </section>
  );
}
