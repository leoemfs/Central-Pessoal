import { useState } from 'react';
import { defaultFocusPrefs, focusPrefsLabel } from '../../foco';
import { useStore } from '../../store';
import type { FocusPrefs } from '../../types';
import { Field, Sheet } from '../../ui';

/** Janela dos tempos do Pomodoro: a mesma no Foco (⋮) e em Configurações › Ajustes dos módulos. */
export function TemposPomodoro({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const [p, setP] = useState(data.study.focusPrefs);
  const field = (k: keyof FocusPrefs, label: string, max: number) => (
    <Field label={label}>
      <input
        className="input"
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={p[k] || ''}
        onChange={(e) => setP({ ...p, [k]: Math.min(max, Math.max(0, Math.round(Number(e.target.value) || 0))) })}
      />
    </Field>
  );
  const ok = p.focus > 0 && p.short > 0 && p.long > 0 && p.rounds > 0;
  return (
    <Sheet
      title="Tempos do Pomodoro"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          disabled={!ok}
          onClick={() => {
            update((d) => ({ ...d, study: { ...d.study, focusPrefs: p } }));
            onClose();
          }}
        >
          Salvar
        </button>
      }
    >
      <div className="fo-prefs">
        {field('focus', 'Foco (min)', 180)}
        {field('short', 'Pausa (min)', 60)}
        {field('long', 'Pausa longa (min)', 90)}
        {field('rounds', 'Focos até a pausa longa', 12)}
      </div>
      <button type="button" className="btn ghost small" onClick={() => setP(defaultFocusPrefs())}>
        Voltar ao padrão ({focusPrefsLabel(defaultFocusPrefs())})
      </button>
      <p className="muted small">Uma sessão que já começou segue com os tempos de antes.</p>
    </Sheet>
  );
}
