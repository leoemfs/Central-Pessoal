/**
 * N13.2 (pacote A): "Uma nova versão de mim", em tela cheia. Regras em `src/metaVersao.ts`.
 * - `MetaSelfScreen`: Quem eu quero ser + carta → O que ficou pelo caminho (Retomar menor · Deixar ir).
 * - `MetaFirstStepScreen`: Primeiro passo hoje (o primeiro feito faz o ovo nascer).
 */
import { useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, Icon, notify } from '../ui';
import { todayISO } from '../utils';
import { addStep, cleanPhrase, emptySelf, finishSelf, firstSteps, hatched, lostItems, MAX_PHRASES, PHRASES, saveSelf, selfDone, toggleStep } from '../metaVersao';
import { useCargaGuard } from './Carga';
import type { MetaLostChoice, Metamorfose } from '../types';
import ovo from '../assets/meta-pet-ovo.png';

/** Quantos itens parados aparecem de início. */
const FIRST = 6;

export function MetaSelfScreen({ ed, onClose }: { ed: Metamorfose; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const { guard, sheet } = useCargaGuard();
  const self = ed.self ?? emptySelf();
  const [part, setPart] = useState<1 | 2>(1);
  const [letter, setLetter] = useState(self.letter);
  const [own, setOwn] = useState('');
  const [all, setAll] = useState(false);
  const review = selfDone(ed);

  const setPhrases = (phrases: string[]) => update((d) => saveSelf(d, ed.id, { phrases }));
  const toggle = (p: string) => {
    if (self.phrases.includes(p)) return setPhrases(self.phrases.filter((x) => x !== p));
    if (self.phrases.length >= MAX_PHRASES) return notify('Até três', 'Pouco é melhor que muito. Tire uma para trocar.');
    setPhrases([...self.phrases, p]);
  };
  const addOwn = () => {
    const p = cleanPhrase(own);
    if (p && !self.phrases.includes(p)) toggle(p);
    setOwn('');
  };
  const keepLetter = () => {
    if (letter.trim() !== self.letter) update((d) => saveSelf(d, ed.id, { letter: letter.trim() }));
  };
  const leave = () => {
    keepLetter();
    onClose();
  };
  const pick = (key: string, c: MetaLostChoice) => {
    const { [key]: old, ...rest } = self.picks;
    update((d) => saveSelf(d, ed.id, { picks: old === c ? rest : { ...rest, [key]: c } }));
  };
  const finish = () => {
    if (!guard((d) => finishSelf(d, ed.id, today))) return;
    onClose();
    notify(review ? 'Nova versão atualizada' : 'Nova versão guardada', 'Está em Eventos, para reler quando quiser.');
  };

  const items = part === 2 ? lostItems(data, ed, today) : [];
  const shown = all ? items : items.slice(0, FIRST);
  return (
    <Fullscreen onClose={leave} label={`Metamorfose ${ed.year}: nova versão de mim`} className="iv meta-prop">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={() => (part === 2 ? setPart(1) : leave())}><Icon name="left" /></button>
        <span className="meta-badge">Nova versão de mim</span>
        <button type="button" className="btn ghost small" onClick={leave}>Terminar depois</button>
      </div>
      <div className="iv-body" key={part}>
        <span className="iv-step">{part} de 2</span>
        {part === 1 ? (
          <>
            <h2>Quem é você em {ed.year}?</h2>
            <p className="muted">Não é meta, é identidade. Escolha até três frases ou escreva a sua.</p>
            <h3 className="set-block">Eu sou alguém que…</h3>
            <div className="chips wrap" role="group" aria-label="Eu sou alguém que">
              {[...new Set([...PHRASES.map((p) => p.text), ...self.phrases])].map((p) => (
                <button key={p} type="button" aria-pressed={self.phrases.includes(p)} className={`chip-btn${self.phrases.includes(p) ? ' on' : ''}`} onClick={() => toggle(p)}>…{p}</button>
              ))}
            </div>
            <label className="field">
              <span className="field-label">+ escrever a minha</span>
              <input className="input" value={own} maxLength={60} placeholder="cumpre o que promete" onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addOwn()} onBlur={addOwn} />
            </label>
            <label className="field">
              <span className="field-label">Carta para a nova versão (opcional)</span>
              <textarea className="input" rows={6} value={letter} maxLength={2000} placeholder="O que você quer lembrar no fim do ano? Você lê de novo no encerramento." onChange={(e) => setLetter(e.target.value)} onBlur={keepLetter} />
            </label>
          </>
        ) : (
          <>
            <h2>O que ficou pelo caminho</h2>
            <p className="muted">A Central lembra do que você já tentou. Nada aqui é falha: escolha o que volta, menor, e o que pode ir. O que você não marcar fica como está.</p>
            {!items.length && <p className="info-box"><Icon name="check" /> Nada parado por aqui. Ótimo ponto de partida.</p>}
            {shown.map((i) => {
              const c = self.picks[i.key];
              return (
                <section key={i.key} className="card meta-lost" aria-label={i.name}>
                  <strong>{i.name}</strong>
                  <span className="muted small">{i.note}</span>
                  <span className={`small${c === 'ir' ? ' muted' : ' meta-lost-new'}`}>{c === 'ir' ? i.letGo : `Volta menor: ${i.smaller}`}</span>
                  <div className="btn-row">
                    <button type="button" aria-pressed={c === 'retomar'} className={`chip-btn${c === 'retomar' ? ' on' : ''}`} onClick={() => pick(i.key, 'retomar')}>Retomar menor</button>
                    <button type="button" aria-pressed={c === 'ir'} className={`chip-btn${c === 'ir' ? ' on' : ''}`} onClick={() => pick(i.key, 'ir')}>Deixar ir</button>
                  </div>
                </section>
              );
            })}
            {items.length > shown.length && <button type="button" className="btn ghost small" onClick={() => setAll(true)}>Mostrar mais {items.length - shown.length}</button>}
          </>
        )}
      </div>
      <div className="iv-foot">
        {part === 1
          ? <button type="button" className="btn primary" onClick={() => { keepLetter(); setPart(2); }}>Continuar</button>
          : <button type="button" className="btn primary" onClick={finish}>Concluir</button>}
      </div>
      {sheet}
    </Fullscreen>
  );
}

export function MetaFirstStepScreen({ ed: opened, onClose }: { ed: Metamorfose; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const [own, setOwn] = useState('');
  const ed = data.metamorfoses.find((m) => m.id === opened.id) ?? opened;
  const steps = firstSteps(ed);
  const born = hatched(ed);
  const add = () => {
    const t = own.trim();
    if (t) update((d) => addStep(d, ed.id, t));
    setOwn('');
  };
  const toggle = (id: string) => {
    update((d) => toggleStep(d, ed.id, id, today));
    if (!born) notify('O ovo nasceu!', 'Você deu o primeiro passo.', { icon: ovo });
  };
  return (
    <Fullscreen onClose={onClose} label={`Metamorfose ${ed.year}: primeiro passo`} className="iv meta-prop">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <span className="meta-badge">Primeiro passo hoje</span>
      </div>
      <div className="iv-body">
        <h2>A Metamorfose começa com uma ação</h2>
        <p className="muted">Cada escolha virou um passo de até 5 minutos. {born ? 'Faça os outros quando quiser.' : 'Faça um agora e toque nele: é ele que faz o ovo nascer.'}</p>
        <div className={`meta-egg${born ? ' born' : ''}`}>
          <img src={ovo} alt="" />
          <strong>{born ? 'O ovo nasceu!' : 'O ovo está esperando'}</strong>
        </div>
        <ul className="meta-firsts">
          {steps.map((s) => (
            <li key={s.id}>
              <button type="button" className={`card meta-first${s.doneAt ? ' on' : ''}`} aria-pressed={!!s.doneAt} onClick={() => toggle(s.id)}>
                <span className="meta-first-check" aria-hidden="true">{s.doneAt && <Icon name="check" size={20} />}</span>
                <span className="row-body">
                  <strong>{s.text}</strong>
                  <span className="muted small">{s.from} · {s.doneAt ? (s.doneAt === today ? 'feito hoje' : 'feito') : `${s.minutes} min`}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <label className="field">
          <span className="field-label">+ outro passo</span>
          <input className="input" value={own} maxLength={80} placeholder="Algo de até 5 minutos" onChange={(e) => setOwn(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} onBlur={add} />
        </label>
      </div>
      <div className="iv-foot">
        <button type="button" className={`btn${born ? ' primary' : ''}`} onClick={onClose}>{born ? 'Pronto' : 'Fazer mais tarde'}</button>
      </div>
    </Fullscreen>
  );
}

/** Resumo na casa do evento. `votes`: as frases já aparecem no cartão dos votos. */
export function SelfSummary({ ed, votes }: { ed: Metamorfose; votes?: boolean }) {
  const s = ed.self;
  if (!s) return null;
  const back = s.lost.filter((l) => l.choice === 'retomar');
  const gone = s.lost.length - back.length;
  return (
    <>
      <h2>Nova versão de mim</h2>
      {!votes && s.phrases.length > 0 && (
        <>
          <p className="muted small">Eu sou alguém que…</p>
          <ul className="meta-facts">{s.phrases.map((p) => <li key={p}><b>…{p}</b></li>)}</ul>
        </>
      )}
      {back.length > 0 && <p className="muted small">Voltou menor: {back.map((l) => l.name).join(', ')}</p>}
      {gone > 0 && <p className="muted small">{gone === 1 ? '1 coisa deixada ir' : `${gone} coisas deixadas ir`}</p>}
      {s.letter && <p className="muted small">A sua carta está guardada: você lê no encerramento.</p>}
    </>
  );
}
