/**
 * M53.2: sugestões da rotina tiradas do uso (`src/sugestoes.ts`): o cartão de cada uma, igual no Início, em Rotinas › Semana e no Perfil.
 * Nada muda sem tocar em aceitar, e o aviso tem Desfazer.
 */
import { useMemo, useState } from 'react';
import { countHomeSug, snoozeSug } from '../profile';
import { undoOf } from '../sabe';
import { useStore } from '../store';
import { routineSugs, type RoutineSug } from '../sugestoes';
import type { AppData } from '../types';
import { Icon, notify, Pill, type IconName } from '../ui';
import { todayISO } from '../utils';
import { useVisible } from './FecharDia';

export function useRoutineSugs(): RoutineSug[] {
  const visible = useVisible();
  const today = todayISO();
  return useMemo(() => routineSugs(visible, today), [visible, today]);
}

/** "**destaque**" vira negrito. */
export function Why({ text }: { text: string }) {
  return (
    <p className="sug-why">
      {text.split('**').map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
    </p>
  );
}

/** `home`: no Início, a resposta gasta uma das 2 do dia. */
export function RoutineSugCard({ s, home = false }: { s: RoutineSug; home?: boolean }) {
  const { data, update } = useStore();
  const [leaving, setLeaving] = useState(false);
  const answer = (fn: (d: AppData) => AppData, msg?: [string, string]) => {
    const change = (d: AppData) => (home ? countHomeSug()(fn(d)) : fn(d));
    setLeaving(true);
    window.setTimeout(() => {
      update(change);
      if (msg) {
        const undo = undoOf(data, change);
        notify(...msg, { action: { label: 'Desfazer', fn: () => update(undo) } });
      }
    }, 200);
  };
  return (
    <div className={`sug${leaving ? ' out' : ''}`}>
      <div className="sug-head">
        <span className="sug-icon">
          <Icon name={s.icon as IconName} size={18} />
        </span>
        <div className="sug-title">
          <Pill tone="blue">Rotina</Pill>
          <strong>{s.title}</strong>
        </div>
      </div>
      <Why text={s.why} />
      <div className="sug-change">
        <span className="where">{s.where}</span>
        {s.before ? (
          <>
            <span className="was">{s.before}</span>
            <span aria-hidden="true">→</span>
            <span className="sr-only">passa a ser</span>
            <span className="will">{s.after}</span>
          </>
        ) : (
          <span className="will">+ {s.after}</span>
        )}
      </div>
      <div className="sug-acts">
        <button type="button" className="btn primary small" disabled={leaving} onClick={() => answer(s.apply, s.done)}>
          {s.label}
        </button>
        <button type="button" className="btn ghost small" disabled={leaving} onClick={() => answer(snoozeSug(s.id))}>
          Agora não
        </button>
      </div>
    </div>
  );
}

/** Rotinas › Semana: todas as da rotina. */
export function RoutineSugs() {
  const list = useRoutineSugs();
  if (!list.length) return null;
  return (
    <section className="card" aria-label="Sugestões para a rotina">
      <div className="card-head">
        <h2>Sugestões</h2>
        <span className="muted small">{list.length}</span>
      </div>
      <div className="sug-list">
        {list.map((s) => (
          <RoutineSugCard key={s.id} s={s} />
        ))}
      </div>
    </section>
  );
}
