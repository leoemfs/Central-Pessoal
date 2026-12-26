/**
 * M61: Você › Conte sobre você. Uma biografia e um manual do usuário para o app aprender sobre a pessoa.
 * Uma pergunta por tela, tudo opcional. As respostas entram nas sugestões (regras em `profile.ts`), sempre com o porquê.
 */
import { useState, type ReactNode } from 'react';
import { useStore } from '../store';
import {
  ABOUT_SCORES, ABOUT_STEPS, aboutParts, BEST, cameFrom, currentScores, daysText, ENJOYS, FITNESS, hasBody, hasRhythm, labelOf, listText, needsCare, restLabel, restOptions, setAbout, setAboutScore, sleepScore,
  suggestions, WISH_EX, WORKS,
  type AboutStep,
} from '../profile';
import { fmtDuration, lastDays, nightsAverage } from '../saude';
import type { AboutMe, AboutScore, AppData } from '../types';
import { addDays, formatDMY, todayISO, WEEKDAYS } from '../utils';
import { Fullscreen, Icon, MultiChips, notify, PageHeader } from '../ui';
import { SuggestionCard } from './Voce';

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const isScore = (s: AboutStep): s is AboutScore => ABOUT_SCORES.some((x) => x.key === s);
const SCORE_STEPS = ABOUT_SCORES.length;
/** De segunda a domingo, para marcar os dias mais cheios. */
const WEEK_OPTIONS = [1, 2, 3, 4, 5, 6, 0].map((n) => [String(n), WEEKDAYS[n]] as [string, string]);

/** Há quantos dias foi a última atualização ("hoje", "ontem", "há 12 dias"). */
export function updatedAgo(iso: string, today: string = todayISO()): string {
  if (!iso) return '';
  const day = iso.slice(0, 10);
  if (day >= today) return 'atualizado hoje';
  if (addDays(day, 1) === today) return 'atualizado ontem';
  const n = Math.round((new Date(`${today}T12:00`).getTime() - new Date(`${day}T12:00`).getTime()) / 86400000);
  return `atualizado há ${n} dias`;
}

/** Sono médio das últimas 2 semanas na Saúde (M60), em minutos. */
const healthSleep = (d: Pick<AppData, 'health'>) => nightsAverage(d, lastDays(todayISO(), 14));

/** Termômetro: uma linha por nota respondida (laranja = pede atenção). */
export function Meters({ about }: { about: AboutMe }) {
  const sc = currentScores(about);
  const rows = ABOUT_SCORES.filter((x) => sc[x.key] !== null);
  if (!rows.length) return null;
  return (
    <div className="about-meters">
      {rows.map((x) => (
        <div key={x.key} className="about-meter">
          <span>{x.label}</span>
          <div className="progress">
            <div className={needsCare(x.key, sc[x.key]) ? 'orange' : 'green'} style={{ width: `${(sc[x.key]! / 5) * 100}%` }} />
          </div>
          <b>{sc[x.key]}/5</b>
        </div>
      ))}
    </div>
  );
}

/** Primeira parte ainda sem resposta (para "Continuar"). */
export function firstOpenStep(a: AboutMe): number {
  const sc = currentScores(a);
  const open = (s: AboutStep) =>
    isScore(s) ? sc[s] === null
    : s === 'rotina' ? !(a.routine.manha || a.routine.tarde || a.routine.noite)
    : s === 'ritmo' ? !hasRhythm(a)
    : s === 'gostos' ? !a.enjoys.length
    : s === 'corpo' ? !hasBody(a)
    : s === 'desejos' ? !a.wishes.length
    : s === 'funciona' ? !a.works.length
    : !a.story.trim();
  const i = ABOUT_STEPS.findIndex(open);
  return i < 0 ? 0 : i;
}

/** Cartão da casa do Você: partes, termômetro e os botões. */
export function AboutCard({ onOpen }: { onOpen: (start: number, onlyScores?: boolean) => void }) {
  const { data } = useStore();
  const a = data.profile.about;
  const { done, total } = aboutParts(a);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Conte sobre você</h2>
        <a className="muted small" href="#/voce/conte">
          Ver tudo
        </a>
      </div>
      <p className="muted small" style={{ margin: '0 0 8px' }}>
        {done === 0 ? 'Seu manual: quanto mais contar, melhor o app te conhece. Tudo opcional.' : `${done} de ${total} partes${a.updatedAt ? ` · ${updatedAgo(a.updatedAt)}` : ''}`}
      </p>
      <Meters about={a} />
      <div className="btn-row" style={{ marginTop: 10 }}>
        {done < total && (
          <button type="button" className="btn primary small" onClick={() => onOpen(firstOpenStep(a))}>
            {done === 0 ? 'Começar' : 'Continuar'}
          </button>
        )}
        <button type="button" className={`btn small${done === total ? ' primary' : ''}`} onClick={() => onOpen(0, true)}>
          Como estou hoje
        </button>
      </div>
    </section>
  );
}

/** Tela "Conte sobre você" (Você / Conte sobre você): as partes em cartões; tocar abre a pergunta. */
export function AboutOverview({ onOpen }: { onOpen: (start: number, onlyScores?: boolean) => void }) {
  const { data } = useStore();
  const a = data.profile.about;
  const sc = currentScores(a);
  const prev = a.checks.length > 1 ? a.checks[a.checks.length - 2] : null;
  const part = (step: AboutStep, title: string, body: ReactNode, empty: string) => (
    <button type="button" className="card about-part" onClick={() => onOpen(ABOUT_STEPS.indexOf(step))}>
      <div className="card-head">
        <h2>{title}</h2>
        <Icon name="edit" size={16} />
      </div>
      {body || <span className="muted small">{empty}</span>}
    </button>
  );
  const enjoys = a.enjoys.map((k) => labelOf(ENJOYS, k));
  const works = a.works.map((k) => labelOf(WORKS, k));
  return (
    <>
      <PageHeader title="Conte sobre você" />
      <section className="card">
        <div className="card-head">
          <h2>Como estou agora</h2>
          {a.checks.length > 0 && <span className="muted small">{formatDMY(a.checks[a.checks.length - 1].date)}</span>}
        </div>
        {ABOUT_SCORES.some((x) => sc[x.key] !== null) ? (
          <div className="about-lines">
            {ABOUT_SCORES.map((x) => (
              <button key={x.key} type="button" className="about-line" onClick={() => onOpen(ABOUT_STEPS.indexOf(x.key))}>
                <em>{x.label}</em>
                <span>
                  <b className={needsCare(x.key, sc[x.key]) ? 'warn' : undefined}>{sc[x.key] ?? '–'}</b>
                  {prev && prev.scores[x.key] !== null && prev.scores[x.key] !== sc[x.key] && <small className="muted"> (antes {prev.scores[x.key]})</small>}
                  {a.notes[x.key] && <> · {a.notes[x.key]}</>}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="muted small">De 1 a 5: sono, estresse, saúde, energia e finanças. Refazer todo mês mostra a evolução.</p>
        )}
        <button type="button" className="btn small" style={{ marginTop: 10 }} onClick={() => onOpen(0, true)}>
          Como estou hoje
        </button>
      </section>
      {part(
        'rotina',
        'Minha rotina hoje',
        (a.routine.manha || a.routine.tarde || a.routine.noite) && (
          <div className="about-lines">
            {(['manha', 'tarde', 'noite'] as const).map((k) => a.routine[k] && (
              <div key={k} className="about-line">
                <em>{k === 'manha' ? 'Manhã' : k === 'tarde' ? 'Tarde' : 'Noite'}</em>
                <span>{a.routine[k]}</span>
              </div>
            ))}
          </div>
        ),
        'Manhã, tarde e noite, em poucas palavras.',
      )}
      {part(
        'ritmo',
        'Meu ritmo',
        hasRhythm(a) && (
          <div className="about-lines wide">
            {a.rhythm.best && <Line label="Rendo melhor">{labelOf(BEST, a.rhythm.best)}</Line>}
            {a.rhythm.busy.length > 0 && <Line label="Dias cheios">{daysText(a.rhythm.busy)}</Line>}
            {a.rhythm.home && <Line label="Em casa às">{a.rhythm.home}</Line>}
          </div>
        ),
        'Quando rende melhor, os dias mais cheios e a hora que chega em casa.',
      )}
      {part('gostos', 'Do que eu gosto', enjoys.length > 0 && <Tags items={enjoys} />, 'Caminhar, música, cozinhar…')}
      {part(
        'corpo',
        'Corpo e descanso',
        hasBody(a) && (
          <div className="about-lines wide">
            {a.rest.length > 0 && <Line label="Me descansa">{listText(a.rest.map(restLabel))}</Line>}
            {a.fitness && <Line label="O corpo">{labelOf(FITNESS, a.fitness)}</Line>}
          </div>
        ),
        'O que te descansa e como anda o corpo.',
      )}
      {part('desejos', 'O que quero trazer para a minha vida', a.wishes.length > 0 && <Tags items={a.wishes} />, 'Aprender violão, viajar mais…')}
      {part('funciona', 'O que funciona comigo', works.length > 0 && <Tags items={works} />, 'Metas pequenas, lembrete à noite, desafios…')}
      {part('historia', 'Minha história', a.story.trim() && <p className="about-story">{a.story}</p>, 'Texto livre, como uma biografia.')}
      <p className="private">
        <Icon name="lock" size={16} /> Fica só neste aparelho e entra no backup.
      </p>
    </>
  );
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="about-line">
      <em>{label}</em>
      <span>{children}</span>
    </div>
  );
}

function Tags({ items }: { items: string[] }) {
  return (
    <div className="chips wrap">
      {items.map((t) => (
        <span key={t} className="chip-btn on">
          {t}
        </span>
      ))}
    </div>
  );
}

/** As perguntas, uma por tela. `onlyScores` = "Como estou hoje" (só as 5 notas); `single` = só a pergunta `start` (corrigir uma resposta). */
export function AboutFlow({ start, onlyScores, single, onClose }: { start: number; onlyScores?: boolean; single?: boolean; onClose: () => void }) {
  const { data, update } = useStore();
  const a = data.profile.about;
  const steps = single ? ABOUT_STEPS.slice(start, start + 1) : onlyScores ? ABOUT_STEPS.slice(0, SCORE_STEPS) : ABOUT_STEPS;
  const [i, setI] = useState(single ? 0 : Math.min(start, steps.length - 1));
  const step = steps[i];
  const sc = currentScores(a);
  const [note, setNote] = useState(isScore(step) ? (a.notes[step] ?? '') : '');
  const [routine, setRoutine] = useState(a.routine);
  const [story, setStory] = useState(a.story);
  const [other, setOther] = useState('');
  const [wish, setWish] = useState('');
  const sleepMin = healthSleep(data);

  /** Guarda o texto da tela atual. */
  function keep() {
    if (isScore(step)) {
      const t = note.trim();
      if (t !== (a.notes[step] ?? '')) update(setAbout((x) => ({ ...x, notes: { ...x.notes, [step]: t || undefined } })));
    } else if (step === 'rotina') update(setAbout((x) => ({ ...x, routine: { manha: routine.manha.trim(), tarde: routine.tarde.trim(), noite: routine.noite.trim() } })));
    else if (step === 'historia') update(setAbout((x) => ({ ...x, story: story.trim() })));
    else if (step === 'gostos' && other.trim()) update(setAbout((x) => ({ ...x, enjoys: x.enjoys.includes(other.trim()) ? x.enjoys : [...x.enjoys, other.trim()] })));
    else if (step === 'desejos' && wish.trim()) update(setAbout((x) => ({ ...x, wishes: x.wishes.includes(wish.trim()) ? x.wishes : [...x.wishes, wish.trim()] })));
  }
  function goTo(n: number, save: boolean) {
    if (save) keep();
    if (n >= steps.length) {
      onClose();
      if (single) return;
      notify('Obrigado por contar', 'As sugestões em "Para você" já levam isso em conta.');
      return;
    }
    const next = steps[Math.max(0, n)];
    setNote(isScore(next) ? (data.profile.about.notes[next] ?? '') : '');
    setOther('');
    setWish('');
    setI(Math.max(0, n));
  }
  function later() {
    keep();
    onClose();
  }

  const effect = suggestions(data).filter((s) => cameFrom(s, step)).slice(0, 2);
  let body: ReactNode;
  if (isScore(step)) {
    const q = ABOUT_SCORES.find((x) => x.key === step)!;
    const v = sc[step];
    const fromHealth = step === 'sono' ? sleepScore(sleepMin) : null;
    body = (
      <>
        <h2>{q.question}</h2>
        <p className="muted">Pense nas últimas 2 semanas.</p>
        <div className="about-scale" role="radiogroup" aria-label={q.label}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={v === n} className={v === n ? 'on' : undefined} onClick={() => update(setAboutScore(step, v === n ? null : n))}>
              {n}
            </button>
          ))}
        </div>
        <div className="about-scale-labels">
          <span>{q.low}</span>
          <span>{q.high}</span>
        </div>
        {fromHealth !== null && sleepMin !== null && (
          <div className="info-box about-health">
            <Icon name="moon" />
            <div>
              Na Saúde, a média das suas noites nas últimas 2 semanas é <b>{fmtDuration(sleepMin)}</b>.
              {v !== fromHealth && (
                <div>
                  <button type="button" className="btn small" onClick={() => update(setAboutScore('sono', fromHealth))}>
                    Usar nota {fromHealth}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        <label className="field">
          <span className="field-label">Quer contar mais? (opcional)</span>
          <input className="input" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} placeholder={step === 'sono' ? 'Ex.: durmo umas 6 h, acordo cansado' : 'Uma frase, se quiser'} />
        </label>
      </>
    );
  } else if (step === 'rotina') {
    body = (
      <>
        <h2>Como é a sua rotina hoje?</h2>
        <p className="muted">Em poucas palavras. Ajuda o app a sugerir no horário certo.</p>
        {(['manha', 'tarde', 'noite'] as const).map((k) => (
          <label key={k} className="field">
            <span className="field-label">{k === 'manha' ? 'Manhã' : k === 'tarde' ? 'Tarde' : 'Noite'}</span>
            <input className="input" value={routine[k]} maxLength={120} onChange={(e) => setRoutine({ ...routine, [k]: e.target.value })} placeholder={k === 'manha' ? 'Ex.: café rápido, trânsito, trabalho' : k === 'tarde' ? 'Ex.: trabalho, almoço na mesa' : 'Ex.: série e celular até tarde'} />
          </label>
        ))}
      </>
    );
  } else if (step === 'ritmo') {
    const { best, busy, home } = a.rhythm;
    const setRhythm = (patch: Partial<AboutMe['rhythm']>) => update(setAbout((x) => ({ ...x, rhythm: { ...x.rhythm, ...patch } })));
    body = (
      <>
        <h2>Qual é o seu ritmo?</h2>
        <p className="muted">O app usa isso para sugerir no dia e na hora certos.</p>
        <div className="field">
          <span className="field-label">Rendo melhor</span>
          <MultiChips label="Rendo melhor" options={BEST} value={best ? [best] : []} onToggle={(k) => setRhythm({ best: best === k ? '' : (k as typeof best) })} />
        </div>
        <div className="field">
          <span className="field-label">Dias mais cheios</span>
          <MultiChips label="Dias mais cheios" options={WEEK_OPTIONS} value={busy.map(String)} onToggle={(k) => setRhythm({ busy: toggle(busy.map(String), k).map(Number).sort((x, y) => x - y) })} />
        </div>
        <label className="field">
          <span className="field-label">Nos dias de trabalho, chego em casa às</span>
          <input type="time" className="input" value={home} onChange={(e) => setRhythm({ home: e.target.value })} />
        </label>
      </>
    );
  } else if (step === 'corpo') {
    body = (
      <>
        <h2>Corpo e descanso</h2>
        <p className="muted">Ajuda a sugerir pausas e treinos do tamanho certo.</p>
        <div className="field">
          <span className="field-label">Depois de um dia cheio, o que te descansa?</span>
          <MultiChips label="O que me descansa" options={restOptions(a)} value={a.rest} onToggle={(k) => update(setAbout((x) => ({ ...x, rest: toggle(x.rest, k) })))} />
        </div>
        <div className="field">
          <span className="field-label">E o corpo, como anda?</span>
          <MultiChips label="Como anda o corpo" options={FITNESS} value={a.fitness ? [a.fitness] : []} onToggle={(k) => update(setAbout((x) => ({ ...x, fitness: x.fitness === k ? '' : (k as AboutMe['fitness']) })))} />
        </div>
      </>
    );
  } else if (step === 'gostos') {
    const extra = a.enjoys.filter((k) => !ENJOYS.some((o) => o[0] === k)).map((k) => [k, k] as [string, string]);
    body = (
      <>
        <h2>Do que você gosta?</h2>
        <p className="muted">Pode marcar quantos quiser. O app junta isso às sugestões.</p>
        <MultiChips label="Do que eu gosto" options={[...ENJOYS, ...extra]} value={a.enjoys} onToggle={(k) => update(setAbout((x) => ({ ...x, enjoys: toggle(x.enjoys, k) })))} />
        <label className="field">
          <span className="field-label">+ outro</span>
          <input className="input" value={other} maxLength={40} onChange={(e) => setOther(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (keep(), setOther(''))} placeholder="Ex.: dançar" />
        </label>
      </>
    );
  } else if (step === 'desejos') {
    body = (
      <>
        <h2>O que quer trazer para a sua vida?</h2>
        <p className="muted">Desejos, não obrigações. Cada um pode virar meta em Evolução, se você quiser.</p>
        {a.wishes.length > 0 && (
          <div className="chips wrap">
            {a.wishes.map((w) => (
              <button key={w} type="button" className="chip-btn on" aria-label={`Tirar ${w}`} onClick={() => update(setAbout((x) => ({ ...x, wishes: x.wishes.filter((y) => y !== w) })))}>
                {w} <Icon name="x" size={14} />
              </button>
            ))}
          </div>
        )}
        <div className="field">
          <input className="input" value={wish} maxLength={60} onChange={(e) => setWish(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (keep(), setWish(''))} placeholder="Ex.: aprender violão" aria-label="Novo desejo" />
          <div className="chips ex wrap">
            {WISH_EX.filter((t) => !a.wishes.includes(t)).map((t) => (
              <button key={t} type="button" className="chip-btn" onClick={() => update(setAbout((x) => ({ ...x, wishes: [...x.wishes, t] })))}>
                + {t}
              </button>
            ))}
          </div>
        </div>
      </>
    );
  } else if (step === 'funciona') {
    body = (
      <>
        <h2>O que funciona com você?</h2>
        <p className="muted">O app ajusta o jeito de sugerir: mais curto, à noite, como desafio…</p>
        <MultiChips label="O que funciona comigo" options={WORKS} value={a.works} onToggle={(k) => update(setAbout((x) => ({ ...x, works: toggle(x.works, k) })))} />
      </>
    );
  } else {
    body = (
      <>
        <h2>Conte a sua história</h2>
        <p className="muted">Texto livre, como uma biografia: de onde veio, o que viveu, o que importa. Só você lê.</p>
        <textarea className="input" rows={8} value={story} onChange={(e) => setStory(e.target.value)} placeholder="Escreva do seu jeito…" />
      </>
    );
  }

  return (
    <Fullscreen onClose={later} label={onlyScores ? 'Como estou hoje' : 'Conte sobre você'} className="iv">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={() => (i === 0 ? later() : goTo(i - 1, true))}>
          <Icon name="left" />
        </button>
        {!single && (
          <>
            <div className="progress" role="progressbar" aria-valuenow={i + 1} aria-valuemin={1} aria-valuemax={steps.length}>
              <div className="green" style={{ width: `${((i + 1) / steps.length) * 100}%` }} />
            </div>
            <button type="button" className="btn ghost small" onClick={later}>
              Terminar depois
            </button>
          </>
        )}
      </div>
      <div className="iv-body" key={step}>
        {!single && (
          <span className="iv-step">
            {i + 1} de {steps.length}
          </span>
        )}
        {body}
        {effect.length > 0 && (
          <>
            <p className="muted small about-effect">O que isso muda em "Para você":</p>
            <div className="sug-list">
              {effect.map((s) => (
                <SuggestionCard key={s.id} s={s} />
              ))}
            </div>
          </>
        )}
      </div>
      <div className="iv-foot">
        {!single && (
          <button type="button" className="btn ghost" onClick={() => goTo(i + 1, false)}>
            Pular
          </button>
        )}
        <button type="button" className="btn primary" onClick={() => goTo(i + 1, true)}>
          {single ? 'Pronto' : i + 1 >= steps.length ? 'Concluir' : 'Próxima'}
        </button>
      </div>
    </Fullscreen>
  );
}
