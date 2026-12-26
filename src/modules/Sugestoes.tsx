/**
 * M53.2 e M53.3: sugestões tiradas do uso (`src/sugestoes.ts` e `src/sugestoesModulos.ts`): o cartão de cada uma, igual no Início,
 * dentro do módulo e no Perfil. Nada muda sem tocar em aceitar, e o aviso tem Desfazer.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { countHomeSug, snoozeSug } from '../profile';
import { undoBetween } from '../sabe';
import { useStore } from '../store';
import { allSugs, type Sug } from '../sugestoesModulos';
import type { AppData, SuggestArea } from '../types';
import { Icon, notify, Pill, type IconName, type PillTone } from '../ui';
import { todayISO } from '../utils';
import { useVisible } from './FecharDia';

const TAG: Record<SuggestArea, { label: string; tone: PillTone }> = {
  rotina: { label: 'Rotina', tone: 'blue' },
  notas: { label: 'Notas', tone: 'orange' },
  financas: { label: 'Finanças', tone: 'green' },
  habitos: { label: 'Hábitos', tone: 'purple' },
};

/** Todas as que valem agora, na ordem do Início, sem as dos módulos trancados. */
export function useSugs(): Sug[] {
  const visible = useVisible();
  const today = todayISO();
  return useMemo(() => allSugs(visible, today), [visible, today]);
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
export function SugCard({ s, home = false }: { s: Sug; home?: boolean }) {
  const { update } = useStore();
  const [leaving, setLeaving] = useState(false);
  const answer = (fn: (d: AppData) => AppData, msg?: [string, string]) => {
    // O Desfazer sai do que mudou de verdade: o que é criado (compromisso, lista, conta fixa) ganha um id novo a cada vez.
    let undo = (d: AppData) => d;
    setLeaving(true);
    window.setTimeout(() => {
      update((d) => {
        const next = home ? countHomeSug(todayISO(), s.area)(fn(d)) : fn(d);
        undo = undoBetween(d, next);
        return next;
      });
      if (msg) notify(...msg, { action: { label: 'Desfazer', fn: () => update((d) => undo(d)) } });
    }, 200);
  };
  return (
    <div className={`sug${leaving ? ' out' : ''}`}>
      <div className="sug-head">
        <span className="sug-icon">
          <Icon name={s.icon as IconName} size={18} />
        </span>
        <div className="sug-title">
          <Pill tone={TAG[s.area].tone}>{TAG[s.area].label}</Pill>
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

/** Dentro do módulo: todas as do assunto, num cartão só. `children`: as que vêm do perfil, com quantas são em `more`. */
export function AreaSugs({ area, more = 0, children }: { area: SuggestArea; more?: number; children?: ReactNode }) {
  const list = useSugs().filter((s) => s.area === area);
  if (!list.length && !more) return null;
  return (
    <section className="card" aria-label="Sugestões">
      <div className="card-head">
        <h2>Sugestões</h2>
        <span className="muted small">{list.length + more}</span>
      </div>
      <div className="sug-list">
        {list.map((s) => (
          <SugCard key={s.id} s={s} />
        ))}
        {children}
      </div>
    </section>
  );
}
