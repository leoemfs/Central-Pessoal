/**
 * M53.1: Configurações › Inteligência (#/ajustes/inteligencia): o que o app pode observar, o que ele sugere (M53.2), a pergunta "Gostou desta prática?"
 * e "Esquecer o que percebeu". Ver e corrigir fica em Você › O que o app sabe (`VoceSabe.tsx`); aqui só tem o caminho até lá.
 */
import { useMemo } from 'react';
import { forgetLearned, LEARN_KINDS, learnOn, setLearn, setLikeOff, setSuggestOn, SUGGEST_AREAS, suggestOn } from '../profile';
import { learnedFacts, toldFacts, undoOf } from '../sabe';
import { useStore } from '../store';
import { Icon, notify, Toggle } from '../ui';
import { formatDMY, todayISO } from '../utils';
import { useVisible } from './FecharDia';

export function InteligenciaPage({ hit }: { hit: string | null }) {
  const { data, update } = useStore();
  const visible = useVisible();
  const learned = useMemo(() => learnedFacts(visible).length, [visible]);
  const told = toldFacts(data).length;
  const p = data.profile;

  function forget() {
    const fn = forgetLearned(todayISO());
    const undo = undoOf(data, fn);
    update(fn);
    notify('Pronto, o app esqueceu', 'A conta recomeça hoje. Seus registros continuam.', { action: { label: 'Desfazer', fn: () => update(undo) } });
  }
  const line = (id: string, label: string, desc: string, on: boolean, set: (v: boolean) => void) => (
    <div key={id} id={`aj-${id}`} className={`set-line set-switch${hit === id ? ' hit' : ''}`}>
      <div className="set-text">
        <strong>{label}</strong>
        <span className="set-desc">{desc}</span>
      </div>
      <Toggle checked={on} onChange={set} label={label} />
    </div>
  );

  return (
    <>
      <div className="set-group">
        <a className="set-row" href="#/voce/sabe">
          <span className="set-text">
            <strong>O que o app sabe sobre você</strong>
            <span>
              {learned} {learned === 1 ? 'percebida' : 'percebidas'} · {told} {told === 1 ? 'contada' : 'contadas'}
            </span>
          </span>
          <Icon name="right" size={18} />
        </a>
      </div>

      <h3 className="set-block" id="aj-observar">
        O que o app pode observar
      </h3>
      <div className={`set-group${hit === 'observar' ? ' hit' : ''}`}>{LEARN_KINDS.map((k) => line(k.id, k.label, k.desc, learnOn(p, k.id), (v) => update(setLearn(k.id, v))))}</div>

      <h3 className="set-block">Sugestões</h3>
      <div className="set-group">{SUGGEST_AREAS.map((a) => line(`sugere-${a.id}`, a.label, a.desc, suggestOn(p, a.id), (v) => update(setSuggestOn(a.id, v))))}</div>

      <h3 className="set-block">Perguntas</h3>
      <div className="set-group">{line('gostou', 'Perguntar se gostei da prática', 'Uma vez por prática, no máximo uma por dia', !p.practiceLikes.off, (v) => update(setLikeOff(!v)))}</div>

      <h3 className="set-block">Recomeçar</h3>
      <section className={`card${hit === 'esquecer' ? ' hit' : ''}`} id="aj-esquecer">
        <strong>Esquecer o que percebeu</strong>
        <p className="muted small">
          O app volta a contar a partir de hoje. Seus registros, o seu humor e o que você contou continuam.
          {p.learn.since && ` Contando desde ${formatDMY(p.learn.since)}.`}
        </p>
        <button type="button" className="btn block" style={{ marginTop: 12 }} onClick={forget}>
          Esquecer e contar de novo
        </button>
      </section>

      <p className="private">
        <Icon name="lock" size={16} /> Calculado neste aparelho, sem internet e sem IA.
      </p>
    </>
  );
}
