/**
 * N13 (pacote 2a): proposta da Metamorfose, em tela cheia.
 * Intensidade → carga (com o porquê) → base sono · água · rotina → Manter · Pausar · Integrar → hábitos pequenos → objetivos.
 * Regras em `src/metaProposta.ts`; o rascunho fica em `Metamorfose.proposal` até o aceite.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, Icon, notify, Progress, Segmented } from '../ui';
import { todayISO } from '../utils';
import { INTENSITIES } from '../metamorfose';
import {
  acceptProposal, baseLines, isBaseName, cannotAccept, capacity, currentItems, draftProposal, habitIdeas, load, newSlots, saveProposal,
} from '../metaProposta';
import { AREA_ICON } from './MetaEntrevista';
import { MetaChallengeBank } from './MetaDesafios';
import { kindLabel, suggestChallenges } from '../metaDesafios';
import type { Metamorfose, MetaChallenge, MetaChoice, MetaIntensity, MetaProposal } from '../types';

const CHOICES: { value: MetaChoice; label: string }[] = [
  { value: 'manter', label: 'Manter' },
  { value: 'pausar', label: 'Pausar' },
  { value: 'integrar', label: 'Integrar' },
];

export function MetaProposalScreen({ ed: start, onClose }: { ed: Metamorfose; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const ed = data.metamorfoses.find((m) => m.id === start.id) ?? start;
  const raw: MetaProposal = ed.proposal ?? draftProposal(data, ed, today);
  const p: MetaProposal = { ...raw, quits: raw.quits ?? [], once: raw.once ?? [] };
  const [other, setOther] = useState('');
  const [bank, setBank] = useState(false);

  const items = currentItems(data, today);
  const cap = capacity(data, ed, today);
  const n = load(items, p);
  const slots = newSlots(items, p, cap.limit);
  const ideas = habitIdeas(data, ed);
  const opts = [...new Set([...ideas.map((i) => i.name), ...p.newHabits])];
  const focus = data.profile.areas.length ? data.profile.areas : (ed.answers.mudar ?? '').split(' · ').filter(Boolean);

  const save = (patch: Partial<MetaProposal>) => update((d) => saveProposal(d, ed.id, { proposal: { ...p, ...patch } }));
  const setIntensity = (v: MetaIntensity) => update((d) => saveProposal(d, ed.id, { intensity: v, proposal: ed.proposal ? p : null }));
  const setChoice = (id: string, c: MetaChoice) => save({ choices: { ...p.choices, [id]: c } });
  const toggleHabit = (name: string) => {
    if (p.newHabits.includes(name)) return save({ newHabits: p.newHabits.filter((x) => x !== name) });
    if (!isBaseName(name) && n >= cap.limit) {
      return notify('Chegou no limite', 'Pause algo ou tire um hábito para trocar. Continuidade antes de intensidade.');
    }
    if (p.newHabits.length >= 3) return notify('Até três', 'Pouco é melhor que muito.');
    save({ newHabits: [...p.newHabits, name] });
  };
  const addOther = () => {
    const t = other.trim();
    setOther('');
    if (t && !p.newHabits.includes(t)) toggleHabit(t);
  };
  // N13.1: desafios do banco. "Todo dia" entra como hábito novo; "Parar de" conta na carga; "Uma vez" vira tarefa.
  const picked = (c: Pick<MetaChallenge, 'text'>) => p.newHabits.includes(c.text) || p.quits.includes(c.text) || p.once.includes(c.text);
  const pickChallenge = (c: MetaChallenge) => {
    if (c.kind === 'diario') return toggleHabit(c.text);
    if (c.kind === 'parar') {
      if (p.quits.includes(c.text)) return save({ quits: p.quits.filter((x) => x !== c.text) });
      if (n >= cap.limit) return notify('Chegou no limite', 'Parar de algo também pede energia. Pause algo ou tire um hábito para trocar.');
      if (p.quits.length >= 3) return notify('Até três', 'Pouco é melhor que muito.');
      return save({ quits: [...p.quits, c.text] });
    }
    if (p.once.includes(c.text)) return save({ once: p.once.filter((x) => x !== c.text) });
    if (p.once.length >= 5) return notify('Até cinco', 'Os outros podem virar desafio do mês, durante o ano.');
    save({ once: [...p.once, c.text] });
  };
  const sugs = suggestChallenges(data, focus, [], 40).filter((c) => !picked(c)).slice(0, 6);
  const chosen = data.metaChallenges.filter(picked);
  const extra = [...p.quits, ...p.once].filter((t) => !chosen.some((c) => c.text === t));
  const setGoal = (i: number, v: string) => save({ goals: Object.assign([...p.goals], { [i]: v }) });
  const addGoal = (v = '') => p.goals.length < 3 && save({ goals: [...p.goals, v] });

  const accept = () => {
    const why = cannotAccept(data, ed, p, today);
    if (why) return notify('Ainda não', why);
    update((d) => acceptProposal(d, ed.id, p, today));
    onClose();
    notify('Proposta aceita', 'Cada coisa foi para o módulo dela. O próximo passo é o compromisso.');
  };
  const later = () => {
    if (!ed.proposal) save({});
    onClose();
  };

  const over = n > cap.limit;
  return (
    <Fullscreen onClose={later} label={`Metamorfose ${ed.year}: proposta`} className="iv meta-prop">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={later}><Icon name="left" /></button>
        <span className="meta-badge">Proposta</span>
        <button type="button" className="btn ghost small" onClick={later}>Terminar depois</button>
      </div>
      <div className="iv-body">
        <h2>Sua Metamorfose {ed.year}</h2>
        <p className="muted">Uma direção para começar, sem pressão. Tudo pode ser trocado ou recusado antes de aceitar.</p>

        <h3 className="set-block">Intensidade</h3>
        <Segmented label="Intensidade" options={INTENSITIES.map((i) => ({ value: i.id, label: i.label }))} value={ed.intensity} onChange={setIntensity} />

        <section className={`card meta-load${over ? ' warn' : ''}`}>
          <div className="meta-load-top">
            <b>Carga</b>
            <span className="tabular">{n} de {cap.limit}</span>
          </div>
          <Progress pct={(n / cap.limit) * 100} tone={over ? 'orange' : 'green'} />
          <ul className="muted small meta-why">
            {cap.why.map((w) => <li key={w}>{w}</li>)}
            <li>Sono e água não contam como carga.</li>
          </ul>
        </section>

        <h3 className="set-block">Base: sono · água · rotina</h3>
        <ul className="meta-facts">
          {baseLines(data, ed, today).map((b) => (
            <li key={b.area} className={b.warn ? 'warn' : undefined}>
              <span className="tile-icon"><Icon name={AREA_ICON[b.area]} /></span>
              <span><b>{b.title}</b> {b.text}</span>
            </li>
          ))}
        </ul>

        {items.length > 0 && (
          <>
            <h3 className="set-block">Hábitos e ciclos atuais</h3>
            <p className="muted small">{over ? 'Passou do limite: a proposta começa sugerindo pausar.' : 'Integrar = entra na Metamorfose. Pausar não apaga nada.'}</p>
            <ul className="list meta-choices">
              {items.map((i) => (
                <li key={i.id} className="row">
                  <span className="row-body">
                    <span className="row-title">{i.name}</span>
                    <span className="row-meta">{i.note}</span>
                    <Segmented
                      label={`Escolha para ${i.name}`}
                      options={i.canPause ? CHOICES : CHOICES.filter((c) => c.value !== 'pausar')}
                      value={p.choices[i.id] ?? 'manter'}
                      onChange={(c) => setChoice(i.id, c)}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <h3 className="set-block">Hábitos pequenos novos</h3>
        <p className="muted small">
          {slots > 0 || p.newHabits.length ? `Cabe${slots === 1 ? '' : 'm'} ${slots} na sua carga (até 3). Moram em Corpo e mente.` : 'Sem espaço agora: pause algo para abrir lugar, ou comece só pela base.'}
        </p>
        <div className="chips wrap" role="group" aria-label="Hábitos pequenos novos">
          {opts.map((o) => (
            <button key={o} type="button" aria-pressed={p.newHabits.includes(o)} className={`chip-btn${p.newHabits.includes(o) ? ' on' : ''}`} onClick={() => toggleHabit(o)} title={ideas.find((i) => i.name === o)?.why}>
              {o}
            </button>
          ))}
        </div>
        <label className="field">
          <span className="field-label">+ outro</span>
          <input className="input" value={other} maxLength={50} onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addOther()} onBlur={addOther} placeholder="Escreva e toque fora" />
        </label>

        <h3 className="set-block">Desafios</h3>
        <p className="muted small">Do seu banco de desafios. "Parar de" conta na carga; "Uma vez" vira tarefa e não conta.</p>
        <div className="chips wrap" role="group" aria-label="Desafios">
          {chosen.map((c) => (
            <button key={c.id} type="button" aria-pressed className="chip-btn on" onClick={() => pickChallenge(c)}>{c.text} · {kindLabel(c.kind)}</button>
          ))}
          {extra.map((t) => (
            <button key={t} type="button" aria-pressed className="chip-btn on" onClick={() => save({ quits: p.quits.filter((x) => x !== t), once: p.once.filter((x) => x !== t) })}>{t}</button>
          ))}
          {sugs.map((c) => (
            <button key={c.id} type="button" aria-pressed={false} className="chip-btn" onClick={() => pickChallenge(c)}>{c.text} · {kindLabel(c.kind)}</button>
          ))}
        </div>
        <button type="button" className="btn small" onClick={() => setBank(true)}>Ver todos os desafios</button>

        <h3 className="set-block">Objetivos principais</h3>
        <p className="muted small">Até três. Poucos e claros. Depois viram objetivos grandes em Objetivos.</p>
        {p.goals.map((g, i) => (
          <div key={i} className="meta-goal">
            <input className="input" value={g} maxLength={80} aria-label={`Objetivo ${i + 1}`} onChange={(e) => setGoal(i, e.target.value)} placeholder="Ex.: Dormir melhor" />
            <button type="button" className="icon-btn" aria-label="Tirar objetivo" onClick={() => save({ goals: p.goals.filter((_, k) => k !== i) })}><Icon name="x" /></button>
          </div>
        ))}
        {p.goals.length < 3 && (
          <div className="chips wrap">
            {focus.filter((f) => !p.goals.includes(f)).slice(0, 4).map((f) => (
              <button key={f} type="button" className="chip-btn" onClick={() => addGoal(f)}>+ {f}</button>
            ))}
            <button type="button" className="chip-btn" onClick={() => addGoal()}>+ Escrever</button>
          </div>
        )}
      </div>
      <div className="iv-foot">
        <button type="button" className="btn primary" onClick={accept}>Aceitar proposta</button>
      </div>
      {bank && <MetaChallengeBank onClose={() => setBank(false)} isPicked={picked} onPick={pickChallenge} />}
    </Fullscreen>
  );
}

/** Resumo da proposta aceita, na casa do evento. */
export function ProposalSummary({ ed }: { ed: Metamorfose }) {
  const { data } = useStore();
  const p = ed.proposal;
  if (!p?.acceptedAt) return null;
  const habits = data.habits.filter((h) => p.created.includes(h.id) && h.kind !== 'abandonar');
  const paused = Object.entries(p.choices).filter(([, c]) => c === 'pausar').length;
  const integ = Object.entries(p.choices).filter(([, c]) => c === 'integrar').map(([id]) => data.habits.find((h) => h.id === id)?.name ?? data.study.cycles.find((c) => c.id === id)?.name).filter(Boolean);
  return (
    <>
      <h2>Sua proposta</h2>
      <ul className="meta-facts">
        {p.goals.length > 0 && <li><span><b>Objetivos</b> {p.goals.join(' · ')} <a href="#/grandes">(Objetivos › Grandes)</a></span></li>}
        {habits.length > 0 && <li><span><b>Hábitos novos</b> {habits.map((h) => h.name).join(' · ')} <a href="#/nucleo/rituais">(Corpo e mente)</a></span></li>}
        {(p.quits ?? []).length > 0 && <li><span><b>Parar de</b> {p.quits.join(' · ')} <a href="#/nucleo/rituais">(Corpo e mente)</a></span></li>}
        {(p.once ?? []).length > 0 && <li><span><b>Uma vez</b> {p.once.join(' · ')} <a href="#/tarefas">(Tarefas)</a></span></li>}
        {integ.length > 0 && <li><span><b>Integrados</b> {integ.join(' · ')}</span></li>}
        {paused > 0 && <li><span><b>Pausados</b> {paused} (dá para retomar no módulo de cada um)</span></li>}
        {p.created.some((x) => x.startsWith('rot-meta-')) && <li><span><b>Rotina</b> modelo "Dia da Metamorfose" <a href="#/rotinas">(Rotinas)</a></span></li>}
      </ul>
    </>
  );
}
