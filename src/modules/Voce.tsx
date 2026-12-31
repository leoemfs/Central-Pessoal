import { MOUSE } from '../mouse';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { go } from '../router';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import {
  acceptSuggestion, AREAS, completeness, countHomeSug, DAY, dismissSuggestion, EX_LONG, EX_SHORT, FREE, homeSugsLeft, interviewQuestions, LIKES, questionsLeft, LIMITS, MONEY, QUITS, SAVE,
  labelOf, setProfile, showAsk, snoozeAsk, suggestions, voceGoals, type Suggestion,
} from '../profile';
import type { AppData, Goal, Profile } from '../types';
import { formatMoney, uid } from '../utils';
import { Fullscreen, Icon, MultiChips, notify, PageHeader, Pill, Ring, Sheet, type IconName, type PillTone } from '../ui';
import type { QuickKey } from '../sabe';
import { MenuForm, MenuList, useMenuList, type MenuRow } from '../PageMenu';
import { AboutCard, AboutFlow, AboutOverview } from './VoceConte';
import { SugCard, useSugs, Why } from './Sugestoes';
import { VoceSabe } from './VoceSabe';
import { RetratoCard, VoceRetrato } from './VoceRetrato';
import { Cols } from '../Cols';

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const strOpts = (xs: [number, string][]) => xs.map(([v, l]) => [String(v), l] as [string, string]);

const KIND_TONE: Record<Suggestion['kind'], PillTone> = { Hábito: 'green', Ritual: 'green', Prática: 'blue', Troca: 'orange', Abandonar: 'orange', Agenda: 'blue', Caixinha: 'orange', Meta: 'blue', Dica: 'gray' };

/** `home`: no Início, a resposta gasta uma das 2 do dia (M53.2). */
export function SuggestionCard({ s, home = false }: { s: Suggestion; home?: boolean }) {
  const { update } = useStore();
  const [leaving, setLeaving] = useState(false);
  const after = (fn: (d: AppData) => AppData, msg?: [string, string]) => {
    setLeaving(true);
    window.setTimeout(() => {
      update((d) => (home ? countHomeSug()(fn(d)) : fn(d)));
      if (msg) notify(...msg);
    }, 200);
  };
  const a = s.act;
  const label = a.type === 'habit' ? 'Adicionar a Corpo e mente' : a.type === 'events' ? 'Pôr na Agenda' : a.type === 'box' ? 'Criar caixinha' : a.type === 'goal' ? 'Criar meta' : 'Entendi';
  const done: [string, string] | undefined =
    a.type === 'habit' ? ['Adicionado a Corpo e mente', a.habit.name]
    : a.type === 'events' ? ['Adicionado à Agenda', `${a.events.length} ${a.events.length === 1 ? 'compromisso' : 'compromissos'}`]
    : a.type === 'box' ? ['Caixinha criada em Finanças', `${a.box.name} · plano de R$ ${a.box.planAmount} por semana`]
    : a.type === 'goal' ? ['Meta criada em Evolução', a.goal.title]
    : undefined;
  return (
    <div className={`sug${leaving ? ' out' : ''}`}>
      <div className="sug-head">
        <span className="sug-icon">
          <Icon name={s.icon as IconName} size={18} />
        </span>
        <div className="sug-title">
          <Pill tone={KIND_TONE[s.kind]}>{s.kind}</Pill>
          <strong>{s.title}</strong>
        </div>
      </div>
      <Why text={s.why} />
      <div className="sug-acts">
        <button
          type="button"
          className="btn primary small"
          onClick={() =>
            a.type === 'none' ? after(dismissSuggestion(s.id)) : after(acceptSuggestion(s), done)
          }
        >
          {label}
        </button>
        <button type="button" className="btn ghost small" onClick={() => after(dismissSuggestion(s.id))}>
          Agora não
        </button>
      </div>
    </div>
  );
}

/** Início: "Para você". No máximo 2 por dia: primeiro o que vem do uso (com data na frente e uma de cada assunto, M53.3), depois o que vem do perfil. */
export function ForYou() {
  const { data } = useStore();
  const used = useSugs();
  const told = suggestions(data);
  const left = homeSugsLeft(data.profile);
  const total = used.length + told.length;
  if (!left || !total) return null;
  const first = used.slice(0, left);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Para você</h2>
        <span className="muted small">pelo seu uso e perfil</span>
      </div>
      <div className="sug-list">
        {first.map((s) => (
          <SugCard key={s.id} s={s} home />
        ))}
        {told.slice(0, left - first.length).map((s) => (
          <SuggestionCard key={s.id} s={s} home />
        ))}
      </div>
      {total > left && (
        <a className="btn ghost small block" href="#/voce/sugestoes" style={{ marginTop: 12 }}>
          Ver todas as sugestões ({total})
        </a>
      )}
    </section>
  );
}

/** Início: "Complete seu perfil", para quem ainda não respondeu (E4: só o que a montagem não perguntou). */
export function AskCard({ onAnswer }: { onAnswer: () => void }) {
  const { data, update } = useStore();
  const p = data.profile;
  const nGoals = voceGoals(data).length;
  if (!showAsk(p, undefined, nGoals)) return null;
  const pc = completeness(p, nGoals);
  const left = questionsLeft(p);
  const resume = p.onboarding.step > 0;
  return (
    <section className="card raised ask-card">
      <div className="profile-head">
        <Ring pct={pc} />
        <div>
          <strong>Complete seu perfil</strong>
          <span className="muted small">
            {resume ? `Faltam ${left} ${left === 1 ? 'pergunta' : 'perguntas'}. Continue de onde parou.` : `Faltam ${left} perguntas rápidas: horários, metas, dinheiro e o que levar em conta. Com elas, o app sugere hábitos e práticas do seu jeito.`}
          </span>
        </div>
      </div>
      <div className="btn-row">
        <button type="button" className="btn primary small" onClick={onAnswer}>
          {resume ? 'Continuar' : 'Responder agora'}
        </button>
        <button
          type="button"
          className="btn ghost small"
          onClick={() => {
            update(snoozeAsk());
            notify('Tudo bem', 'Dá para responder quando quiser, em Você.');
          }}
        >
          Agora não
        </button>
      </div>
    </section>
  );
}

// ---------- Entrevista ----------

function GoalTags({ goals }: { goals: { id: string; text: string }[] }) {
  if (!goals.length) return null;
  return (
    <div className="chips">
      {goals.map((g) => (
        <Pill key={g.id} tone="green">
          {g.text}
        </Pill>
      ))}
    </div>
  );
}

const addGoal = (list: Goal[], text: string): Goal[] => {
  const t = text.trim();
  return t && !list.some((g) => g.text.toLowerCase() === t.toLowerCase()) ? [...list, { id: uid(), text: t, when: '', doneAt: null }] : list;
};

const parseAmount = (s: string) => {
  const n = Number(s.replace(/[^\d,]/g, '').replace(',', '.'));
  return n > 0 ? n : null;
};

/**
 * "Completar o perfil" (E4): complementa a montagem do app, sem repetir o que ela já perguntou
 * (o nome, se já veio, e as áreas). Cada resposta é salva na hora; "Terminar depois" guarda até onde foi.
 * `i` é o número da pergunta (ver `interviewQuestions`); -1 = boas-vindas; além da última = pronto.
 */
export function Interview({ start, onClose }: { start: number; onClose: () => void }) {
  const { data, update } = useStore();
  const p = data.profile;
  // A lista fica fixa enquanto a entrevista está aberta (mexer nas respostas não muda as perguntas).
  const [plan] = useState(() => interviewQuestions(p));
  const total = plan.length;
  const [i, setI] = useState(() => (start < 0 ? start : (plan.find((q) => q >= start) ?? plan[0])));
  const pos = plan.indexOf(i);
  const [askName] = useState(() => !p.name.trim());
  const [name, setName] = useState(p.name);
  const [shortText, setShortText] = useState('');
  const [longText, setLongText] = useState('');
  const [amount, setAmount] = useState(p.money.amount ? String(p.money.amount) : '');
  const firstTime = p.onboarding.state === 'novo';

  const set = (fn: (p: Profile) => Profile) => update(setProfile(fn));
  /** Guarda os campos de texto da pergunta atual. */
  function keep(q: Profile): Profile {
    if (i === 0) return askName ? { ...q, name: name.trim() } : q;
    if (i === 3) return { ...q, shortGoals: addGoal(q.shortGoals, shortText), longGoals: addGoal(q.longGoals, longText) };
    if (i === 4) return { ...q, money: { ...q.money, amount: q.money.saveFor && q.money.saveFor !== 'nada' ? parseAmount(amount) : null } };
    if (i === 5) return { ...q, noQuit: q.quits.length === 0 };
    if (i === 6) return { ...q, noLimit: q.limits.length === 0 };
    return q;
  }
  /** Anda pela lista de perguntas: +1 próxima, -1 anterior. */
  const step = (dir: 1 | -1) => (pos + dir >= total ? 99 : pos + dir < 0 ? -1 : plan[pos + dir]);
  function goTo(n: number, save: boolean) {
    if (i === 3) {
      setShortText('');
      setLongText('');
    }
    set((q) => {
      const next = save ? keep(q) : q;
      if (n > plan[total - 1]) return { ...next, onboarding: { ...next.onboarding, state: 'feito', step: 0 } };
      return { ...next, onboarding: { ...next.onboarding, step: Math.max(0, n) } };
    });
    setI(n);
  }
  function later() {
    set((q) => ({ ...keep(q), onboarding: { ...q.onboarding, state: q.onboarding.state === 'feito' ? 'feito' : 'pulou', step: i < 0 ? 0 : i, askHiddenUntil: null } }));
    onClose();
    notify(i < 0 ? 'Tudo certo' : 'Salvo até aqui', i < 0 ? 'O app já está pronto. Quando quiser, responda em Você.' : 'Continue quando quiser, no Início ou em Você.');
  }

  let body: ReactNode;
  const foot: ReactNode = (
    <>
      <button type="button" className="btn ghost" onClick={() => goTo(step(1), false)}>
        Pular
      </button>
      <button type="button" className="btn primary" onClick={() => goTo(step(1), true)}>
        Continuar
      </button>
    </>
  );
  const q = (title: string, sub: string, content: ReactNode) => (
    <>
      <span className="iv-step">
        {pos + 1} de {total}
      </span>
      <h2>{title}</h2>
      <p className="muted">{sub}</p>
      {content}
    </>
  );

  if (i < 0) {
    return (
      <Fullscreen onClose={later} label="Complete seu perfil" className="iv">
        <div className="iv-center">
          <span className="iv-logo">
            <Icon name="user" size={32} />
          </span>
          <h2>Complete seu perfil</h2>
          <p className="muted">São {total} perguntas rápidas, uns 2 minutos. O que você já contou na montagem do app não é perguntado de novo.</p>
          <ul className="iv-points">
            <li>
              <Icon name="lock" size={18} /> Tudo fica só neste aparelho.
            </li>
            <li>
              <Icon name="right" size={18} /> Qualquer pergunta pode ser pulada.
            </li>
            <li>
              <Icon name="edit" size={18} /> Dá para responder ou mudar depois, em Você.
            </li>
          </ul>
        </div>
        <div className="iv-foot col">
          <button type="button" className="btn primary" onClick={() => setI(plan[0])}>
            Começar
          </button>
          <button type="button" className="btn ghost" onClick={later}>
            Pular e usar o app
          </button>
        </div>
      </Fullscreen>
    );
  }

  if (i > plan[total - 1]) {
    const list = suggestions(data);
    return (
      <Fullscreen onClose={onClose} label="Pronto" className="iv">
        <div className="iv-center">
          <span className="iv-logo">
            <Icon name="check" size={32} />
          </span>
          <h2>Pronto{p.name ? `, ${p.name}` : ''}!</h2>
          {list.length ? (
            <>
              <p className="muted">
                Com o que você contou, o app preparou <b>{list.length} {list.length === 1 ? 'sugestão' : 'sugestões'}</b>. As principais:
              </p>
              <ul className="list iv-sum">
                {list.slice(0, 3).map((s) => (
                  <li key={s.id} className="row">
                    <span className="sug-icon">
                      <Icon name={s.icon as IconName} size={18} />
                    </span>
                    <div className="row-body">
                      <span className="row-title">{s.title}</span>
                      <span className="row-meta">{s.kind}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <p className="muted small">Elas ficam no Início, em "Para você". Nada é adicionado sem você tocar.</p>
            </>
          ) : (
            <p className="muted">Você pulou quase tudo, e tudo bem. O app funciona normalmente. Quando quiser, conte mais em Você.</p>
          )}
        </div>
        <div className="iv-foot">
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              onClose();
              if (location.hash !== '#/inicio') window.setTimeout(() => go('inicio'), 50);
            }}
          >
            Ver no Início
          </button>
        </div>
      </Fullscreen>
    );
  }

  if (i === 0)
    body = q(
      askName ? 'Como quer ser chamado(a)?' : 'Que horas você acorda e dorme?',
      askName ? 'E em que horário costuma acordar e dormir.' : 'Ajuda o app a sugerir os horários certos para hábitos e práticas.',
      <>
        {askName && <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" maxLength={30} autoComplete="given-name" aria-label="Seu nome" />}
        <div className="form-row">
          <label className="field">
            <span className="field-label">Acordo</span>
            <input type="time" className="input" value={p.wake} onChange={(e) => e.target.value && set((x) => ({ ...x, wake: e.target.value }))} />
          </label>
          <label className="field">
            <span className="field-label">Durmo</span>
            <input type="time" className="input" value={p.sleep} onChange={(e) => e.target.value && set((x) => ({ ...x, sleep: e.target.value }))} />
          </label>
        </div>
      </>,
    );
  else if (i === 1)
    body = q(
      'Como é o seu dia a dia?',
      'Pode marcar mais de um.',
      <>
        <MultiChips label="Dia a dia" options={DAY} value={p.day} onToggle={(v) => set((x) => ({ ...x, day: toggle(x.day, v) }))} />
        <div className="field">
          <span className="field-label">Quanto tempo livre por dia só para você?</span>
          <MultiChips label="Tempo livre" options={strOpts(FREE)} value={[String(p.free)]} onToggle={(v) => set((x) => ({ ...x, free: Number(v) }))} />
        </div>
      </>,
    );
  else if (i === 2)
    body = q('O que você quer melhorar?', 'Toque na ordem de importância. O primeiro é a prioridade.', <MultiChips label="Áreas" numbered options={AREAS} value={p.areas} onToggle={(v) => set((x) => ({ ...x, areas: toggle(x.areas, v) }))} />);
  else if (i === 3)
    body = q(
      'Tem alguma meta?',
      'Uma para os próximos meses e outra maior, para daqui a um ano ou mais. Pode tocar num exemplo. Elas ficam em Evolução.',
      <>
        <GoalTags goals={voceGoals(data).map((g) => ({ id: g.id, text: g.title }))} />
        <div className="field">
          <span className="field-label">Nos próximos meses</span>
          <input className="input" value={shortText} onChange={(e) => setShortText(e.target.value)} placeholder="Ex.: correr 5 km" aria-label="Meta para os próximos meses" />
          <div className="chips ex wrap">
            {EX_SHORT.map((t) => (
              <button key={t} type="button" className="chip-btn" onClick={() => setShortText(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="field">
          <span className="field-label">Daqui a um ano ou mais</span>
          <input className="input" value={longText} onChange={(e) => setLongText(e.target.value)} placeholder="Ex.: juntar R$ 10 mil" aria-label="Meta para daqui a um ano ou mais" />
          <div className="chips ex wrap">
            {EX_LONG.map((t) => (
              <button key={t} type="button" className="chip-btn" onClick={() => setLongText(t)}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </>,
    );
  else if (i === 4)
    body = q(
      'E o dinheiro, como está?',
      'Ajuda o app a sugerir o que faz sentido em Finanças. Não pedimos dados da sua conta.',
      <>
        <MultiChips label="Como está o dinheiro" options={MONEY} value={[p.money.challenge]} onToggle={(v) => set((x) => ({ ...x, money: { ...x.money, challenge: x.money.challenge === v ? '' : (v as Profile['money']['challenge']) } }))} />
        <div className="field">
          <span className="field-label">Quer juntar dinheiro para algo?</span>
          <MultiChips label="Juntar para" options={SAVE} value={[p.money.saveFor]} onToggle={(v) => set((x) => ({ ...x, money: { ...x.money, saveFor: x.money.saveFor === v ? '' : v } }))} />
        </div>
        {p.money.saveFor && p.money.saveFor !== 'nada' && (
          <label className="field">
            <span className="field-label">Quanto, mais ou menos (R$)? Opcional.</span>
            <input className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Ex.: 3.000" />
          </label>
        )}
      </>,
    );
  else if (i === 5) body = q('Algum hábito que quer largar?', 'Sem julgamento: serve só para sugerir trocas que ajudam.', <MultiChips label="Hábitos a largar" options={QUITS} value={p.quits} onToggle={(v) => set((x) => ({ ...x, quits: toggle(x.quits, v) }))} />);
  else
    body = q(
      'Algo que o app deve levar em conta?',
      'Assim ele não sugere o que não serve para você.',
      <>
        <MultiChips label="Limitações" options={LIMITS} value={p.limits} onToggle={(v) => set((x) => ({ ...x, limits: toggle(x.limits, v) }))} />
        <div className="field">
          <span className="field-label">Prefiro fazer as coisas</span>
          <MultiChips label="Preferências" options={LIKES} value={p.likes} onToggle={(v) => set((x) => ({ ...x, likes: toggle(x.likes, v) }))} />
        </div>
      </>,
    );

  return (
    <Fullscreen onClose={later} label="Conhecer você" className="iv">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={() => (pos === 0 && !firstTime ? later() : goTo(step(-1), true))}>
          <Icon name="left" />
        </button>
        <div className="progress" role="progressbar" aria-valuenow={pos + 1} aria-valuemin={1} aria-valuemax={total}>
          <div className="green" style={{ width: `${((pos + 1) / total) * 100}%` }} />
        </div>
        <button type="button" className="btn ghost small" onClick={later}>
          Terminar depois
        </button>
      </div>
      <div className="iv-body" key={i}>
        {body}
      </div>
      <div className="iv-foot">{foot}</div>
    </Fullscreen>
  );
}

// ---------- Página Você (M63: casa do Você) ----------

const QUICK_TITLE: Record<QuickKey, string> = {
  sobre: 'Acordo e durmo', livre: 'Tempo livre', areas: 'Prioridade', dia: 'Dia a dia', dinheiro: 'Dinheiro', cuidados: 'Cuidados', largar: 'Quero largar', prefiro: 'Prefiro', mais: 'Algo mais',
};

/** Resumo curto de uma lista ("Corpo e saúde +1"). */
const brief = (list: [string, string][], vals: string[], none = '—') => (vals.length ? `${labelOf(list, vals[0])}${vals.length > 1 ? ` +${vals.length - 1}` : ''}` : none);

/** M63: cliques rápidos. Cada quadrinho mostra a resposta; tocar abre só aquela parte, com as fichas de um toque. */
function QuickClicks() {
  const { data } = useStore();
  const p = data.profile;
  const quick = useQuick();
  const moneyText = p.money.challenge ? labelOf(MONEY, p.money.challenge) : p.money.saveFor ? `Juntar: ${labelOf(SAVE, p.money.saveFor)}` : '—';
  const tiles: [QuickKey, string][] = [
    ['sobre', `${p.wake} · ${p.sleep}`],
    ['livre', `${labelOf(strOpts(FREE), String(p.free))} por dia`],
    ['areas', brief(AREAS, p.areas)],
    ['dia', brief(DAY, p.day)],
    ['dinheiro', moneyText],
    ['cuidados', p.noLimit ? 'Nenhum' : brief(LIMITS, p.limits)],
    ['largar', p.noQuit ? 'Nada' : brief(QUITS, p.quits)],
    ['prefiro', brief(LIKES, p.likes)],
    ['mais', p.notes.trim() ? p.notes.trim() : '—'],
  ];
  return (
    <section className="card">
      <div className="card-head">
        <h2>Cliques rápidos</h2>
        <span className="muted small">{MOUSE ? 'clique' : 'toque'} para mudar</span>
      </div>
      <div className="quick-grid">
        {tiles.map(([k, value]) => (
          <button key={k} type="button" className="quick-tile" aria-haspopup={isMenu(k) ? 'menu' : undefined} onClick={(e) => quick.open(k, e.currentTarget)}>
            <em>{QUICK_TITLE[k]}</em>
            <span>{value}</span>
          </button>
        ))}
        <a className="quick-tile" href="#/objetivos/area-voce">
          <em>Metas</em>
          <span>{(() => { const n = voceGoals(data).filter((g) => !g.doneAt).length; return n ? `${n} em Evolução` : 'Criar uma meta'; })()}</span>
        </a>
      </div>
      {quick.node}
    </section>
  );
}

/** Tempo livre e Dinheiro são uma escolha só: abrem no menu pequeno (E95 parte 3). As outras, na janela. */
type QuickMenuKey = 'livre' | 'dinheiro';
const isMenu = (k: QuickKey): k is QuickMenuKey => k === 'livre' || k === 'dinheiro';

/** Abre uma parte dos cliques rápidos colada em `at` (também em "Corrigir", na tela O que o app sabe). `node` vai no fim da tela. */
export function useQuick() {
  const pop = useMenuList<QuickMenuKey | 'juntar' | 'valor'>();
  const [sheet, setSheet] = useState<Exclude<QuickKey, QuickMenuKey> | null>(null);
  return {
    open: (k: QuickKey, at: HTMLElement) => (isMenu(k) ? pop.open(at, k) : setSheet(k)),
    node: (
      <>
        {pop.menu && <QuickMenu at={pop.menu.at} view={pop.menu.view} swap={pop.swap} onDone={pop.close} onClose={pop.dismiss} />}
        {sheet && <QuickSheet key={sheet} open={sheet} onClose={() => setSheet(null)} />}
      </>
    ),
  };
}

function QuickMenu({ at, view, swap, onDone, onClose }: { at: HTMLElement; view: QuickMenuKey | 'juntar' | 'valor'; swap: (v: 'dinheiro' | 'juntar' | 'valor') => void; onDone: () => void; onClose: () => void }) {
  const { data, update } = useStore();
  const p = data.profile;
  const { challenge, saveFor, amount } = p.money;
  const money = (m: Partial<Profile['money']>) => update(setProfile((x) => ({ ...x, money: { ...x.money, ...m } })));
  const saving = !!saveFor && saveFor !== 'nada';
  const rows: MenuRow[] =
    view === 'livre'
      ? [
          { title: 'Quanto tempo livre por dia?' },
          ...FREE.map(([v, label]) => ({ label, on: p.free === v, run: () => (onDone(), update(setProfile((x) => ({ ...x, free: v })))) })),
        ]
      : view === 'dinheiro'
        ? [
            { title: 'Como está o dinheiro hoje' },
            // Tocar na escolhida desmarca, como nas fichas.
            ...MONEY.map(([v, label]) => ({ label, on: challenge === v, run: () => (onDone(), money({ challenge: challenge === v ? '' : v })) })),
            { icon: 'piggy', label: 'Juntar para', end: saveFor ? labelOf(SAVE, saveFor) : 'escolher', run: () => swap('juntar') },
            ...(saving ? [{ icon: 'coins' as IconName, label: 'Quanto', end: amount ? formatMoney(amount) : 'escrever', run: () => swap('valor') }] : []),
          ]
        : view === 'juntar'
          ? [
              { back: 'Quero juntar para', run: () => swap('dinheiro') },
              ...SAVE.map(([v, label]) => ({
                label,
                on: saveFor === v,
                run: () => {
                  const off = saveFor === v;
                  money({ saveFor: off ? '' : v, amount: off || v === 'nada' ? null : amount });
                  swap('dinheiro');
                },
              })),
            ]
          : [
              { back: 'Quanto, mais ou menos (R$)', run: () => swap('dinheiro') },
              { key: 'valor', node: <MenuForm valor label="Quanto juntar, em reais" button="Salvar valor" value={amount ? String(amount).replace('.', ',') : ''} onSave={(v) => (money({ amount: parseAmount(v) }), swap('dinheiro'))} /> },
              ...(amount ? [{ text: `Guardando R$ 100 por semana, você chega a ${formatMoney(amount)} em uns ${Math.max(1, Math.ceil(amount / 100 / 4.33))} meses.` }] : []),
            ];
  return <MenuList anchor={at} view={view} rows={rows} label={QUICK_TITLE[view === 'livre' ? 'livre' : 'dinheiro']} onClose={onClose} />;
}

/** A janela de uma parte dos cliques rápidos com várias respostas ou campo para escrever. */
function QuickSheet({ open, onClose }: { open: Exclude<QuickKey, QuickMenuKey>; onClose: () => void }) {
  const { data, update } = useStore();
  const p = data.profile;
  const [notes, setNotes] = useState(p.notes);
  const set = (fn: (p: Profile) => Profile) => update(setProfile(fn));
  let body: ReactNode = null;
  if (open === 'sobre')
    body = (
      <div className="stack-sm">
        <label className="field">
          <span className="field-label">Como quer ser chamado(a)?</span>
          <input className="input" defaultValue={p.name} onBlur={(e) => set((x) => ({ ...x, name: e.target.value.trim() }))} placeholder="Seu nome" maxLength={30} />
        </label>
        <div className="form-row">
          <label className="field">
            <span className="field-label">Acordo</span>
            <input type="time" className="input" value={p.wake} onChange={(e) => e.target.value && set((x) => ({ ...x, wake: e.target.value }))} />
          </label>
          <label className="field">
            <span className="field-label">Durmo</span>
            <input type="time" className="input" value={p.sleep} onChange={(e) => e.target.value && set((x) => ({ ...x, sleep: e.target.value }))} />
          </label>
        </div>
      </div>
    );
  else if (open === 'dia') body = <MultiChips label="Dia a dia" options={DAY} value={p.day} onToggle={(v) => set((x) => ({ ...x, day: toggle(x.day, v) }))} />;
  else if (open === 'prefiro') body = <MultiChips label="Preferências" options={LIKES} value={p.likes} onToggle={(v) => set((x) => ({ ...x, likes: toggle(x.likes, v) }))} />;
  else if (open === 'areas')
    body = (
      <>
        <p className="muted small">Toque na ordem de importância. O primeiro é a prioridade.</p>
        <MultiChips label="Áreas" numbered options={AREAS} value={p.areas} onToggle={(v) => set((x) => ({ ...x, areas: toggle(x.areas, v) }))} />
      </>
    );
  else if (open === 'largar') body = <MultiChips label="Hábitos a largar" options={QUITS} value={p.quits} onToggle={(v) => set((x) => ({ ...x, quits: toggle(x.quits, v), noQuit: false }))} />;
  else if (open === 'cuidados') body = <MultiChips label="Limitações" options={LIMITS} value={p.limits} onToggle={(v) => set((x) => ({ ...x, limits: toggle(x.limits, v), noLimit: false }))} />;
  else if (open === 'mais')
    body = (
      <label className="field">
        <span className="field-label">Algo mais que o app deve saber?</span>
        <textarea className="input" rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => notes !== p.notes && set((x) => ({ ...x, notes }))} placeholder="Ex.: tenho dois filhos pequenos, trabalho de casa às sextas" />
      </label>
    );
  const close = () => {
    if (open === 'mais' && notes !== p.notes) set((x) => ({ ...x, notes }));
    onClose();
  };
  return (
    <Sheet title={QUICK_TITLE[open]} onClose={close} footer={<button type="button" className="btn primary block" onClick={close}>Pronto</button>}>
      {body}
    </Sheet>
  );
}

export function Voce({ route, tabs }: ViewProps & { tabs?: ReactNode }) {
  const { data, update } = useStore();
  const p = data.profile;
  const [iv, setIv] = useState<number | null>(null);
  const [about, setAboutOpen] = useState<{ start: number; onlyScores?: boolean } | null>(null);
  const list = suggestions(data);
  const used = useSugs();
  const pc = completeness(p, voceGoals(data).length);
  const set = (fn: (p: Profile) => Profile) => update(setProfile(fn));
  const st = p.onboarding;
  const sugRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (route.sub === 'sugestoes') requestAnimationFrame(() => sugRef.current?.scrollIntoView({ block: 'start' }));
  }, [route.n, route.sub]);
  const ivLabel = st.state === 'feito' ? 'Refazer a entrevista' : st.step > 0 ? `Continuar a entrevista (faltam ${questionsLeft(p)})` : 'Responder a entrevista (2 min)';
  const openAbout = (start: number, onlyScores?: boolean) => setAboutOpen({ start, onlyScores });
  const flow = about && <AboutFlow start={about.start} onlyScores={about.onlyScores} onClose={() => setAboutOpen(null)} />;

  if (route.sub === 'conte')
    return (
      <>
        <AboutOverview onOpen={openAbout} />
        {flow}
      </>
    );

  if (route.sub === 'sabe') return <VoceSabe />;
  if (route.sub === 'retrato') return <VoceRetrato />;

  return (
    <>
      <PageHeader title="Evolução" tabs={tabs} />
      <Cols>
      <section className="card raised">
        <div className="profile-head">
          <Ring pct={pc} />
          <div>
            <strong>{p.name || 'Seu perfil'}</strong>
            <span className="muted small">Perfil {pc}% · o que você conta aqui vira sugestões de hábitos, práticas e compromissos.</span>
          </div>
        </div>
        <p className="private">
          <Icon name="lock" size={16} /> Fica só neste aparelho e entra no backup.
        </p>
        <button type="button" className={`btn small ${st.state === 'feito' ? '' : 'primary'}`} onClick={() => setIv(st.state === 'feito' ? 0 : st.step)}>
          <Icon name="edit" size={16} /> {ivLabel}
        </button>
        <a className="know-link" href="#/voce/sabe">
          O que o app sabe sobre você
          <Icon name="right" size={18} />
        </a>
      </section>

      <RetratoCard />

      <QuickClicks />

      <AboutCard onOpen={openAbout} />

      <section className="card" id="sugestoes" data-lista ref={sugRef}>
        <div className="card-head">
          <h2>Para você</h2>
          <span className="muted small">{used.length + list.length}</span>
        </div>
        {used.length + list.length ? (
          <div className="sug-list grade-pc">
            {used.map((s) => (
              <SugCard key={s.id} s={s} />
            ))}
            {list.map((s) => (
              <SuggestionCard key={s.id} s={s} />
            ))}
          </div>
        ) : (
          <p className="empty">{pc ? 'Nenhuma sugestão nova agora. Mude algo no seu perfil e veja as sugestões mudarem.' : 'Conte um pouco sobre você e as sugestões aparecem aqui.'}</p>
        )}
        {p.dismissed.length > 0 && (
          <button type="button" className="link" onClick={() => set((x) => ({ ...x, dismissed: [] }))}>
            Mostrar de novo as {p.dismissed.length} dispensadas
          </button>
        )}
      </section>

      </Cols>

      {iv !== null && <Interview start={iv} onClose={() => setIv(null)} />}
      {flow}
    </>
  );
}
