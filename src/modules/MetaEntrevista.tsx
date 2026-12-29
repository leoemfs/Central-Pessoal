/**
 * N13 (pacote 1b): entrevista da Metamorfose, em tela cheia (uma pergunta por tela, como em Conte sobre você).
 * O que a Central já sabe → perguntas só do que falta → retrospectiva → organização das pendências → diagnóstico.
 * Regras em `src/metaEntrevista.ts`; respostas em `Metamorfose.answers`.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, Icon, notify, type IconName } from '../ui';
import { nextText } from '../repeteTarefa';
import { formatDMY, todayISO } from '../utils';
import {
  dataOptions, diagnosis, DONE_KEY, joinAnswer, knownFacts, pendencias, screens, setAnswer, settlePending, splitAnswer,
  type Area, type OrgChoice, type Question,
} from '../metaEntrevista';
import type { Metamorfose } from '../types';

export const AREA_ICON: Record<Area, IconName> = {
  habitos: 'sprout', sono: 'moon', agua: 'drop', rotina: 'clock', tarefas: 'tasks', diario: 'journal', financas: 'wallet', estudos: 'cap', voce: 'user', metamorfose: 'star',
};

/** Escolha de fichas (várias ou uma) com "+ outro". Fichas de escolha ficam todas à mostra (E76). */
function ChipQuestion({ q, value, extra, onChange }: { q: Question; value: string[]; extra: string[]; onChange: (v: string[]) => void }) {
  const [other, setOther] = useState('');
  const opts = [...new Set([...(q.options ?? []), ...extra, ...value])];
  const max = q.id === 'mudar' ? 3 : 0;
  const toggle = (o: string) => {
    if (q.single) return onChange(value[0] === o ? [] : [o]);
    if (value.includes(o)) return onChange(value.filter((x) => x !== o));
    if (max && value.length >= max) return notify('Até três', 'Pouco é melhor que muito. Tire uma para trocar.');
    onChange([...value, o]);
  };
  const add = () => {
    const t = other.trim();
    if (t && !value.includes(t)) toggle(t);
    setOther('');
  };
  return (
    <>
      <div className="chips wrap" role="group" aria-label={q.title}>
        {opts.map((o) => (
          <button key={o} type="button" aria-pressed={value.includes(o)} className={`chip-btn${value.includes(o) ? ' on' : ''}`} onClick={() => toggle(o)}>
            {o}
          </button>
        ))}
      </div>
      {!q.single && (
        <label className="field">
          <span className="field-label">+ outro</span>
          <input className="input" value={other} maxLength={40} onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} onBlur={add} placeholder="Escreva e toque fora" />
        </label>
      )}
    </>
  );
}

export function MetaInterview({ ed, start, onClose }: { ed: Metamorfose; start: number; onClose: () => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const list = screens(data);
  const [i, setI] = useState(Math.min(start, list.length - 1));
  const s = list[i];
  const answers = data.metamorfoses.find((m) => m.id === ed.id)?.answers ?? ed.answers;
  const [text, setText] = useState(s.kind === 'q' && !s.q.options ? (answers[s.q.id] ?? '') : '');

  const save = (key: string, value: string) => update((d) => setAnswer(d, ed.id, key, value));
  const keep = () => {
    if (s.kind === 'q' && !s.q.options && text.trim() !== (answers[s.q.id] ?? '')) save(s.q.id, text);
  };
  const goTo = (n: number) => {
    keep();
    if (n >= list.length) {
      save(DONE_KEY, today);
      onClose();
      notify('Entrevista concluída', 'O diagnóstico fica na casa do evento e vai montar a sua proposta.');
      return;
    }
    const next = list[Math.max(0, n)];
    setText(next.kind === 'q' && !next.q.options ? (answers[next.q.id] ?? '') : '');
    setI(Math.max(0, n));
  };
  const later = () => {
    keep();
    onClose();
  };

  let body;
  if (s.kind === 'sabe') {
    const facts = knownFacts(data, today);
    body = (
      <>
        <h2>O que a Central já sabe de você</h2>
        <p className="muted">Tirado dos seus registros. Por isso a entrevista pergunta só o que falta.</p>
        {facts.length ? (
          <ul className="meta-facts">
            {facts.map((f, k) => (
              <li key={k} className={f.warn ? 'warn' : undefined}>
                <span className="tile-icon"><Icon name={AREA_ICON[f.area]} /></span>
                <span><b>{f.label}</b> {f.text}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Ainda há poucos registros. Sem problema: as perguntas cobrem o resto.</p>
        )}
      </>
    );
  } else if (s.kind === 'q') {
    const q = s.q;
    const year = Number(ed.year) - 1;
    body = (
      <>
        {q.part === 'retro' && <span className="meta-badge">Retrospectiva {year}</span>}
        <h2>{q.title}</h2>
        <p className="muted">{q.hint}</p>
        {q.options ? (
          <ChipQuestion q={q} value={splitAnswer(answers[q.id])} extra={dataOptions(data, q)} onChange={(v) => save(q.id, joinAnswer(v))} />
        ) : (
          <textarea className="input" rows={5} value={text} maxLength={600} onChange={(e) => setText(e.target.value)} placeholder="Escreva do seu jeito… (opcional)" />
        )}
      </>
    );
  } else if (s.kind === 'org') {
    const pend = pendencias(data, today);
    const act = (id: string, c: OrgChoice) => {
      const next = c === 'feito' ? nextText(data.tasks.find((t) => t.id === id), today) : '';
      update((d) => settlePending(d, id, c, today));
      notify(c === 'feito' ? 'Concluída' : c === 'adiar' ? 'Adiada para daqui a 1 semana' : 'Deixada ir', next || undefined);
    };
    body = (
      <>
        <span className="meta-badge">Organização</span>
        <h2>Pendências antigas</h2>
        <p className="muted">Tarefas atrasadas ou paradas há mais de 2 meses. Começar o ano mais leve: resolver, adiar ou deixar ir.</p>
        {pend.length ? (
          <ul className="list meta-pend">
            {pend.slice(0, 12).map((t) => (
              <li key={t.id} className="row">
                <span className="row-body">
                  <a className="row-title" href="#/tarefas">{t.title}</a>
                  <span className="row-meta">{t.due ? `prazo ${formatDMY(t.due)}` : `criada em ${formatDMY(t.createdAt.slice(0, 10))}`}</span>
                  <span className="btn-row">
                    <button type="button" className="btn small" onClick={() => act(t.id, 'feito')}>Feito</button>
                    <button type="button" className="btn small" onClick={() => act(t.id, 'adiar')}>Adiar</button>
                    <button type="button" className="btn ghost small" onClick={() => act(t.id, 'deixar')}>Deixar ir</button>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="info-box"><Icon name="check" /> Nenhuma pendência antiga. Ótimo ponto de partida.</p>
        )}
        {pend.length > 12 && <p className="muted small">E mais {pend.length - 12} em Tarefas.</p>}
      </>
    );
  } else {
    body = <Diagnosis ed={{ ...ed, answers }} />;
  }

  const last = i + 1 >= list.length;
  return (
    <Fullscreen onClose={later} label={`Metamorfose ${ed.year}: conhecer você`} className="iv">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={() => (i === 0 ? later() : goTo(i - 1))}>
          <Icon name="left" />
        </button>
        <div className="progress" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={list.length}>
          <div className="green" style={{ width: `${((i + 1) / list.length) * 100}%` }} />
        </div>
        <button type="button" className="btn ghost small" onClick={later}>Terminar depois</button>
      </div>
      <div className="iv-body" key={i}>
        <span className="iv-step">{i + 1} de {list.length}</span>
        {body}
      </div>
      <div className="iv-foot">
        {s.kind === 'q' && <button type="button" className="btn ghost" onClick={() => goTo(i + 1)}>Pular</button>}
        <button type="button" className="btn primary" onClick={() => goTo(i + 1)}>
          {last ? 'Concluir' : s.kind === 'sabe' ? 'Começar' : 'Próxima'}
        </button>
      </div>
    </Fullscreen>
  );
}

/** Diagnóstico de contexto (não clínico). Também aparece na casa do evento. */
export function Diagnosis({ ed }: { ed: Metamorfose }) {
  const { data } = useStore();
  const lines = diagnosis(data, ed, todayISO());
  return (
    <>
      <h2>Seu ponto de partida</h2>
      <p className="muted">Não é avaliação: é o contexto que a proposta vai respeitar, começando por sono, água e rotina.</p>
      <ul className="meta-facts">
        {lines.map((l) => (
          <li key={l.title} className={l.warn ? 'warn' : undefined}>
            <span><b>{l.title}</b> {l.text}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
