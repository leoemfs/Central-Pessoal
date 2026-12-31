import { MOUSE } from '../mouse';
import { EscreverLinha } from '../EscreverLinha';
import { Cols } from '../Cols';
import { useEffect, useRef, useState } from 'react';
import type { ViewProps } from '../App';
import { SwipeOut } from '../Cards';
import {
  addDump, blocksOfMonth, buddyOf, candidates, canSwapBuddy, chooseTask, chooseText, chosenNow, current, DEST_LABEL, destsFor, DUMP_MAX, finishNow, guessDest, isRewarded, leader, MIN_MORE, MIN_START,
  notNow, OTHER_REASON, readFor, REASONS, recordBlock, recordStart, removeDump, sendDump, setStep, startPeriods, startsOn, STEP_IDEAS, swapBuddy, toggleBuddy, topReasons, undoSend, type Count, type Current, type DumpDest,
} from '../destravar';
import { addSession, clock, elapsed, finishRun, pauseRun, resumeRun, unlockId, unlockMore, unlockReached, type FocusRun } from '../foco';
import { textoById } from '../crescer';
import { PETS } from '../jornada/catalog';
import { REWARDS } from '../journey';
import { metodoById } from '../metodos';
import { MenuList, useMenuList, usePageMenu, type MenuRow } from '../PageMenu';
import { go, goReplace, navigate, useSubAction } from '../router';
import { isHidden } from '../setup';
import { useStore } from '../store';
import type { Destravar } from '../types';
import { Empty, Field, Icon, MonthNav, notify, PageHeader, Pill, Sheet, type IconName } from '../ui';
import { nextText } from '../repeteTarefa';
import { addMonths, formatMonth, monthKey, relativeDay, todayISO, uid } from '../utils';
import { W, WBtns, WHead, WMeta } from '../widgetUi';
import { DestravarGuideCard, DestravarGuideSheet } from './DestravarGuia';
import { unlockOn, useNow, useRun, writeRun } from './estudos/Foco';
import { confetti } from './jornadaFx';

/**
 * N18: Destravar, para começar (não para planejar mais). Endereços:
 * #/destravar (casa: Agora só isso; /comecar, /trocar, /nova, /menu) · #/despejar (Despejo mental; /novo) · #/travas.
 */

const nowISO = () => new Date().toISOString();
const plain = (label: string) => label.replace(/^Destravar: /, '');

/** O + do módulo (igual nas 3 telas) e o ⋮ "Como usar". */
function useModule(route: ViewProps['route'], section: string, actions: Record<string, () => void> = {}, extra: Parameters<typeof usePageMenu>[0] = []) {
  const { data, update } = useStore();
  const [open, setOpen] = useState<'menu' | 'guia' | null>(null);
  useSubAction(route, section, { menu: () => setOpen('menu'), ...actions });
  usePageMenu([
    ...extra,
    { id: 'guia', label: 'Como usar Destravar', icon: 'info', run: () => setOpen('guia') },
    data.settings.guidesOff.includes('destravar') && {
      id: 'guia-card',
      label: 'Mostrar o cartão "Como usar"',
      icon: 'info',
      run: () => update((d) => ({ ...d, settings: { ...d.settings, guidesOff: d.settings.guidesOff.filter((x) => x !== 'destravar'), guidesSeen: d.settings.guidesSeen.filter((x) => x !== 'destravar') } })),
    },
  ]);
  const items: { to: string; icon: IconName; title: string; hint: string }[] = [
    { to: 'destravar/nova', icon: 'bolt', title: 'Coisa para agora', hint: 'Escrever e já começar' },
    { to: 'despejar/novo', icon: 'list', title: 'Despejar', hint: 'Tirar da cabeça, sem organizar' },
    ...(isHidden(data, 'agenda') ? [] : [{ to: 'tarefas/nova', icon: 'tasks' as IconName, title: 'Tarefa', hint: 'Na Agenda, com prazo' }]),
  ];
  return (
    <>
      {open === 'guia' && <DestravarGuideSheet onClose={() => setOpen(null)} />}
      {open === 'menu' && (
        <Sheet title="Criar" onClose={() => setOpen(null)}>
          {/* C47: ação da própria tela troca no lugar, senão ela entra duas vezes na trilha do voltar. */}
          <div className="quick-list">
            <EscreverLinha onOpen={() => setOpen(null)} />
            {items.map((it) => (
              <button key={it.to} type="button" className="tile" onClick={() => (setOpen(null), it.to.startsWith(`${section}/`) ? goReplace(it.to) : go(it.to))}>
                <span className="tile-icon"><Icon name={it.icon} /></span>
                <span className="tile-text"><strong>{it.title}</strong><span className="muted">{it.hint}</span></span>
                <Icon name="right" size={18} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}

// ---------- Casa: Agora só isso ----------

type Open = { kind: 'passo' | 'travou'; c: Current } | { kind: 'trocar'; write: boolean } | null;

export function DestravarPage({ route }: ViewProps) {
  const { data, update } = useStore();
  const run = useRun();
  const unlock = run?.unlock ? run : null;
  const today = todayISO();
  const [open, setOpen] = useState<Open>(null);
  const c = current(data, today);
  const count = startsOn(data, today);

  function begin(x: Current | null) {
    if (!x) return setOpen({ kind: 'trocar', write: false });
    if (!unlockOn(x.taskId, x.title, MIN_START, data.study.focusPrefs)) {
      return notify('Já há um Foco andando', 'Pare a sessão de estudo para começar aqui.', { action: { label: 'Ver', fn: () => navigate('estudos/foco') } });
    }
    if (!x.chosen && x.taskId) update((d) => chooseTask(d, x.taskId!, uid(), nowISO()));
  }

  function finish(x: { taskId: string | null; title: string }) {
    const at = nowISO();
    const next = nextText(data.tasks.find((t) => t.id === x.taskId));
    update((d) => finishNow(d, x.taskId, at));
    notify('Feito!', x.taskId ? `"${x.title}" foi concluída na Agenda.${next ? ` ${next}.` : ''}` : `"${x.title}" saiu do agora.`);
  }

  const module = useModule(
    route,
    'destravar',
    {
      comecar: () => { if (!unlock) begin(c); },
      trocar: () => { if (!unlock) setOpen({ kind: 'trocar', write: false }); },
      nova: () => { if (!unlock) setOpen({ kind: 'trocar', write: true }); },
    },
    [
      !unlock && c && { id: 'feito', label: 'Já terminei esta', icon: 'check', run: () => finish(c) },
      { id: 'junto', label: data.destravar.buddy === 'off' ? 'Mostrar a companhia no cronômetro' : 'Tirar a companhia do cronômetro', icon: data.destravar.buddy === 'off' ? 'eye' : 'eyeOff', run: () => update(toggleBuddy) },
    ],
  );

  if (unlock) {
    const taskId = unlock.unlock!.taskId;
    const task = taskId ? data.tasks.find((t) => t.id === taskId) : null;
    const title = task?.title ?? plain(unlock.label);
    const step = task ? (task.step ?? '') : (data.destravar.now?.step ?? '');
    return (
      <>
        <PageHeader title="Destravar" />
        <Timer run={unlock} title={title} step={step} onFinish={() => finish({ taskId, title })} onEarly={() => setOpen({ kind: 'travou', c: { taskId, title, step, from: '', chosen: true } })} />
        {module}
      </>
    );
  }

  return (
    <>
      <PageHeader title="Destravar" />
      <DestravarGuideCard />
      <p className="muted small ds-lead">Agora só isso</p>
      {c ? (
        <>
          <section className="card ds-now">
            <p className="muted small">{c.chosen ? c.from : `Sugestão ${c.from}`}</p>
            <h2>{c.title}</h2>
            <button type="button" className="ds-step" onClick={() => setOpen({ kind: 'passo', c })} aria-label={c.step ? `Primeiro passo: ${c.step}. Trocar` : 'Escolher o primeiro passo'}>
              <span className="muted small">Primeiro passo</span>
              <b className={c.step ? undefined : 'ds-empty-step'}>{c.step || 'Escolher um bem pequeno'}</b>
            </button>
          </section>
          <button type="button" className="btn primary block ds-go" onClick={() => begin(c)}>
            Começar 2 min
          </button>
          <div className="fo-btns">
            <button type="button" className="btn soft" onClick={() => setOpen({ kind: 'trocar', write: false })}>Trocar</button>
            <button type="button" className="btn soft" onClick={() => setOpen({ kind: 'travou', c })}>Não agora</button>
          </div>
        </>
      ) : (
        <section className="card ds-now">
          <h2>Nada por agora</h2>
          <p className="muted">Tudo bem. Se tiver algo rodando na cabeça, escreva em Despejar ou escolha uma coisa só para começar.</p>
          <div className="fo-btns">
            <button type="button" className="btn soft" onClick={() => go('despejar/novo')}>Despejar</button>
            <button type="button" className="btn primary" onClick={() => setOpen({ kind: 'trocar', write: false })}>Escolher</button>
          </div>
        </section>
      )}
      {count > 0 && (
        <p className="muted small ds-count">
          Hoje você já começou <b>{count} {count === 1 ? 'coisa' : 'coisas'}</b>
        </p>
      )}

      {open?.kind === 'passo' && <StepSheet key="passo" c={open.c} onClose={() => setOpen(null)} />}
      {open?.kind === 'trocar' && <PickSheet write={open.write} onClose={() => setOpen(null)} onPicked={(x) => setOpen(x.step ? null : { kind: 'passo', c: x })} />}
      {open?.kind === 'travou' && <StuckSheet c={open.c} onClose={() => setOpen(null)} onStep={() => setOpen({ kind: 'passo', c: { ...open.c, step: '' } })} onStart={() => (setOpen(null), begin(open.c))} />}
      {module}
    </>
  );
}

/** "Qual o primeiro passo bem pequeno?" */
function StepSheet({ c, onClose }: { c: Current; onClose: () => void }) {
  const { update } = useStore();
  const [text, setText] = useState(c.step);
  const input = useRef<HTMLInputElement>(null);
  const save = () => {
    update((d) => setStep(d, c, text));
    onClose();
  };
  return (
    <Sheet
      title="Qual o primeiro passo bem pequeno?"
      onClose={onClose}
      footer={<button type="button" className="btn primary block" onClick={save} disabled={!text.trim() && !c.step}>Pronto</button>}
    >
      <p className="muted small ds-sub">{c.title}</p>
      <div className="chips wrap" role="group" aria-label="Sugestões de passo">
        {STEP_IDEAS.map((s) => (
          <button key={s} type="button" className={`chip-btn${text === s ? ' on' : ''}`} aria-pressed={text === s} onClick={() => setText(s)}>{s}</button>
        ))}
        <button type="button" className="chip-btn" onClick={() => (setText(''), input.current?.focus())}>+ Outro</button>
      </div>
      <Field label="Ou escreva o seu">
        <input ref={input} className="input" value={text} maxLength={120} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && text.trim() && save()} placeholder="Ex.: Abrir a pasta dos informes" />
      </Field>
    </Sheet>
  );
}

/** Trocar: escrever uma coisa na hora ou escolher da Agenda (5 por vez, para não virar uma lista sem fim). */
function PickSheet({ write, onClose, onPicked }: { write: boolean; onClose: () => void; onPicked: (c: Current) => void }) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  const [max, setMax] = useState(5);
  const today = todayISO();
  const now = chosenNow(data);
  const list = candidates(data, today).filter((t) => t.id !== now?.taskId);
  const useText = () => {
    const t = text.trim();
    if (!t) return;
    update((d) => chooseText(d, t, uid(), nowISO()));
    onPicked({ taskId: null, title: t, step: '', from: '', chosen: true });
  };
  return (
    <Sheet title={write ? 'Coisa para agora' : 'Uma coisa só'} onClose={onClose}>
      <form className="ds-form" onSubmit={(e) => (e.preventDefault(), useText())}>
        <input className="input" value={text} maxLength={DUMP_MAX} autoFocus={write} onChange={(e) => setText(e.target.value)} placeholder="O que quer começar?" aria-label="Coisa para agora" />
        <button type="submit" className="btn primary" disabled={!text.trim()}>Usar</button>
      </form>
      {!write && list.length > 0 && (
        <>
          <p className="muted small ds-sub">Ou escolha da Agenda</p>
          <ul className="list">
            {list.slice(0, max).map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="row"
                  onClick={() => {
                    update((d) => chooseTask(d, t.id, uid(), nowISO()));
                    onPicked({ taskId: t.id, title: t.title, step: t.step ?? '', from: '', chosen: true });
                  }}
                >
                  <span className="row-body">
                    <span className="row-title">{t.title}</span>
                    {(t.step || t.tag) && <span className="row-meta">{t.step || t.tag}</span>}
                  </span>
                  {t.due && t.due >= today && <Pill>{relativeDay(t.due)}</Pill>}
                </button>
              </li>
            ))}
          </ul>
          {list.length > max && <button type="button" className="btn ghost small" onClick={() => setMax(max + 10)}>Ver mais</button>}
        </>
      )}
    </Sheet>
  );
}

/** Nome do texto ou do método do Crescer que o endereço abre. */
const readTitle = (to: string) => {
  const [where, id] = to.split('/');
  return where === 'metodos' ? metodoById(id)?.nome : textoById(id)?.titulo;
};

/** "Tudo bem. O que travou?" Fechar sem marcar não anota nada. */
function StuckSheet({ c, onClose, onStep, onStart }: { c: Current; onClose: () => void; onStep: () => void; onStart: () => void }) {
  const { data, update } = useStore();
  const [pick, setPick] = useState<string | null>(null);
  const [other, setOther] = useState('');
  const isOther = pick === 'outro';
  const reason = isOther ? other.trim() : (pick ?? '');
  const found = pick ? (REASONS.find((r) => r.id === pick) ?? OTHER_REASON) : null;
  // Sem Corpo e mente à vista, a respiração não abre: fica a tentativa de 2 minutos.
  const tip = found?.move === 'respirar' && isHidden(data, 'nucleo') ? REASONS[0] : found;
  const note = () => update((d) => recordBlock(d, { id: uid(), at: nowISO(), reason, label: c.title, taskId: c.taskId }));

  const act = () => {
    if (!tip) return;
    note();
    if (tip.move === 'passo') return onStep();
    if (tip.move === 'comecar') return onStart();
    onClose();
    go('nucleo/mente');
  };
  const read = (to: string) => {
    note();
    onClose();
    go(to);
  };
  const later = () => {
    note();
    update((d) => notNow(d, c, todayISO(), uid(), nowISO()));
    onClose();
    notify('Tudo bem', c.taskId ? 'Fica para outra hora.' : 'Ficou guardada em Despejar.');
  };
  return (
    <Sheet title="Tudo bem. O que travou?" onClose={onClose}>
      <p className="muted small ds-sub">Sem nota, só para entender você.</p>
      <div className="chips wrap" role="radiogroup" aria-label="O que travou">
        {REASONS.map((r) => (
          <button key={r.id} type="button" role="radio" aria-checked={pick === r.id} className={`chip-btn${pick === r.id ? ' on' : ''}`} onClick={() => setPick(pick === r.id ? null : r.id)}>{r.id}</button>
        ))}
        <button type="button" role="radio" aria-checked={isOther} className={`chip-btn${isOther ? ' on' : ''}`} onClick={() => setPick(isOther ? null : 'outro')}>+ Outro</button>
      </div>
      {isOther && <input className="input ds-other" value={other} maxLength={60} autoFocus onChange={(e) => setOther(e.target.value)} placeholder="O que foi?" aria-label="Outro motivo" />}
      {tip && (
        <div className="card ds-tip">
          <strong>{tip.tip}</strong>
          <p className="muted small">{tip.hint}</p>
          <button type="button" className="btn primary block" onClick={act}>{tip.button}</button>
          {pick && !isHidden(data, 'crescer') && (
            <button type="button" className="btn ghost block ds-read" onClick={() => read(readFor(pick))}>
              Ler 1 min: {readTitle(readFor(pick))}
            </button>
          )}
        </div>
      )}
      <button type="button" className="btn soft block ds-later" onClick={later}>Deixar para depois</button>
    </Sheet>
  );
}

// ---------- Cronômetro (o círculo do Foco) e recompensa ----------

/** Fazer junto: pet, avatar ou bonequinho lendo ao lado do círculo. Tocar troca entre pet e avatar. Pausou, ele espera. */
function useBuddy(running: boolean) {
  const { data, update } = useStore();
  const who = buddyOf(data);
  const { avatar, equipped, petStyle, petNames } = data.journey;
  const pet = who === 'pet' ? equipped.pet : null;
  const style = pet ? petStyle[pet] : null;
  // Os desenhos só são baixados aqui, com o cronômetro aberto: o app inicial fica leve.
  const [frames, setFrames] = useState<[string, string] | null>(null);
  useEffect(() => {
    if (!who) return;
    let on = true;
    void import('../jornada/junto').then((j) => on && setFrames(pet ? j.juntoPet(pet, style) : who === 'avatar' && avatar ? j.juntoAvatar(avatar, equipped) : j.juntoDoll()));
    return () => {
      on = false;
    };
  }, [who, pet, style, avatar, equipped]);
  if (!who) return null;
  const name = pet ? petNames[pet]?.trim() || PETS.find((p) => p.id === pet)?.name || 'Seu pet' : who === 'avatar' ? 'Seu personagem' : 'O bonequinho';
  const art = (
    <span className={`ds-buddy-art${running ? '' : ' still'}`}>
      {frames?.map((f) => <img key={f} src={f} alt="" />)}
    </span>
  );
  return {
    text: running ? `${name} está fazendo junto com você.` : `${name} espera você.`,
    view: canSwapBuddy(data) ? (
      <button type="button" className="ds-buddy" onClick={() => update(swapBuddy)} aria-label={pet ? 'Trocar o pet pelo seu personagem' : 'Trocar o personagem pelo seu pet'}>{art}</button>
    ) : (
      <span className="ds-buddy">{art}</span>
    ),
  };
}

/** Confete uma vez só por alvo (voltar à tela não repete). */
let cheered = '';

function Timer({ run, title, step, onFinish, onEarly }: { run: FocusRun; title: string; step: string; onFinish: () => void; onEarly: () => void }) {
  const { data, update } = useStore();
  const now = useNow(run.running);
  const target = run.unlock!.target;
  const id = unlockId(run);
  const buddy = useBuddy(run.running);
  const began = data.destravar.starts.some((s) => s.id === id);
  const reached = unlockReached(run);

  useEffect(() => {
    const key = `${id}:${target}`;
    if (!reached || cheered === key) return;
    cheered = key;
    confetti();
  }, [reached, id, target]);

  /** Fecha a sessão: entra no histórico do Foco e atualiza os minutos do começo. */
  function close() {
    const t = Date.now();
    const end = reached ? Date.parse(run.log[run.log.length - 1].at) : t;
    const s = finishRun(run, end, uid());
    const minutes = Math.floor(elapsed(run, t) / 60_000);
    writeRun(null);
    update((d) => {
      const next = began ? recordStart(d, { id, at: run.startedAt, minutes, label: title, taskId: run.unlock!.taskId }) : d;
      return s ? { ...next, study: addSession(next.study, s) } : next;
    });
    return minutes;
  }

  if (reached) {
    const more = target > MIN_START * 60_000;
    const on = !!data.settings.journeyUnlockedAt && !isHidden(data, 'jornada');
    const paid = on && isRewarded(data, id);
    // Os +10 minutos valem uma vez por começo.
    const prize = !paid ? null : !more ? REWARDS.comecar : target === (MIN_START + MIN_MORE) * 60_000 ? REWARDS.continuar : null;
    return (
      <section className="ds-win">
        <div className="ds-glow">
          <span className="ds-badge"><Icon name="bolt" size={38} /></span>
          <h2>{more ? 'Você continuou.' : 'Você começou.'}</h2>
          <p className="muted">{more ? `Já são ${Math.round(target / 60_000)} minutos.` : 'Isso é o mais difícil.'}</p>
          {prize && (
            <div className="ds-tags">
              <span>+{prize.xp} XP</span>
              <span>+{prize.gold} ouro</span>
            </div>
          )}
          {on && !paid && !more && <p className="muted small">Os 3 começos com XP de hoje já foram. Este é seu.</p>}
        </div>
        <button type="button" className="btn primary block ds-go" onClick={() => writeRun(unlockMore(run, MIN_MORE, Date.now()))}>Continuar mais {MIN_MORE} min</button>
        <button type="button" className="btn soft block" onClick={() => close()}>Parar por aqui</button>
        <button type="button" className="btn ghost block" onClick={() => (close(), onFinish())}>Já terminei tudo</button>
        <p className="muted small ds-count">Qualquer um conta como vitória</p>
      </section>
    );
  }

  const ms = Math.min(elapsed(run, now), target);
  const R = 108;
  const C = 2 * Math.PI * R;
  return (
    <section className="ds-timer">
      <p className="ds-what">{step || title}</p>
      {step && <p className="muted small">{title}</p>}
      <div className={buddy ? 'ds-pair' : undefined}>
        <div className={`fo-ring${run.running ? '' : ' paused'}`}>
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r={R} className="fo-track" />
            <circle cx="120" cy="120" r={R} className="fo-arc" strokeDasharray={C} strokeDashoffset={C * (1 - ms / target)} />
          </svg>
          <div className="fo-time" role="timer" aria-live="off">
            <b className="tabular">{clock(ms)}</b>
            <span>{run.running ? `de ${clock(target)}` : 'pausado'}</span>
          </div>
        </div>
        {buddy?.view}
      </div>
      {buddy && <p className="muted small">{buddy.text}</p>}
      <p className="muted small">Só isso. Não precisa terminar.</p>
      <div className="fo-btns">
        <button type="button" className="btn soft" onClick={() => writeRun(run.running ? pauseRun(run, Date.now()) : resumeRun(run, Date.now()))}>{run.running ? 'Pausar' : 'Retomar'}</button>
        <button
          type="button"
          className="btn soft"
          onClick={() => {
            const minutes = close();
            if (began) notify('Boa!', `${minutes} minutos. Começar já valeu.`);
            else onEarly();
          }}
        >
          Parar
        </button>
      </div>
    </section>
  );
}

// ---------- Despejar ----------

const DEST_ICON: Record<DumpDest, IconName> = { tarefa: 'tasks', nota: 'note', agora: 'bolt' };
const DEST_HINT: Record<DumpDest, string> = { tarefa: 'Agenda, sem prazo', nota: 'em Notas', agora: 'a coisa de agora' };
const DEST_DONE: Record<DumpDest, string> = { tarefa: 'Virou tarefa', nota: 'Virou nota', agora: 'É a coisa de agora' };

export function DespejarPage({ route }: ViewProps) {
  const { data, update } = useStore();
  const [text, setText] = useState('');
  const [open, setOpen] = useState<Destravar['dump'][number] | null>(null);
  const pop = useMenuList<'destino'>();
  const input = useRef<HTMLInputElement>(null);
  const module = useModule(route, 'despejar', { novo: () => input.current?.focus() });
  const dump = data.destravar.dump;
  const dests = destsFor(data);

  const add = () => {
    if (!text.trim()) return;
    update((d) => addDump(d, text, uid(), nowISO()));
    setText('');
    input.current?.focus();
  };
  const send = (x: Destravar['dump'][number], dest: DumpDest) => {
    const newId = uid();
    const prev = data.destravar.now;
    update((d) => sendDump(d, x.id, dest, newId, nowISO()));
    pop.close();
    notify(DEST_DONE[dest], x.text, { action: { label: 'Desfazer', fn: () => update((d) => undoSend(d, x, dest, newId, prev)) } });
  };
  const drop = (x: Destravar['dump'][number]) => {
    update((d) => removeDump(d, x.id));
    pop.close();
    notify('Excluído', x.text, { action: { label: 'Desfazer', fn: () => update((d) => addDump(d, x.text, x.id, x.createdAt)) } });
  };

  return (
    <>
      <PageHeader title="Despejar" />
      <form className="ds-form" onSubmit={(e) => (e.preventDefault(), add())}>
        <input ref={input} className="input" value={text} maxLength={DUMP_MAX} onChange={(e) => setText(e.target.value)} placeholder="O que está na sua cabeça?" aria-label="O que está na sua cabeça?" enterKeyHint="done" />
        <button type="submit" className="btn primary" disabled={!text.trim()} aria-label="Guardar"><Icon name="plus" /></button>
      </form>
      {dump.length === 0 ? (
        <section className="card">
          <Empty>Escreva uma coisa por linha, sem organizar. Depois, com calma, cada uma vira tarefa, nota ou a coisa de agora.</Empty>
        </section>
      ) : (
        <>
          <p className="muted small ds-lead">{dump.length === 1 ? '1 coisa esperando destino' : `${dump.length} coisas esperando destino`}</p>
          <ul className="card ds-dump">
            {dump.map((x) => {
              const g = guessDest(x.text, dests);
              return (
                <li key={x.id}>
                  <SwipeOut onOut={() => drop(x)}>
                    <div className="ds-line">
                      <button type="button" className="ds-text" aria-haspopup="menu" onClick={(e) => (setOpen(x), pop.open(e.currentTarget, 'destino'))} aria-label={`${x.text}: escolher o destino`}>{x.text}</button>
                      <button type="button" className={`chip-btn${g === 'agora' ? ' on' : ''}`} onClick={() => send(x, g)} aria-label={`Mandar "${x.text}" para ${DEST_LABEL[g]}`}>{DEST_LABEL[g]}</button>
                    </div>
                  </SwipeOut>
                </li>
              );
            })}
          </ul>
          <p className="muted small ds-count">{MOUSE ? 'Clique no texto para outros destinos ou para excluir.' : 'Toque no texto para outros destinos. Deslize para excluir.'}</p>
        </>
      )}
      {pop.menu && open && (
        <MenuList
          anchor={pop.menu.at}
          view="destino"
          label={`Mandar "${open.text}" para`}
          rows={[
            { title: open.text },
            ...dests.map((k): MenuRow => ({ icon: DEST_ICON[k], label: DEST_LABEL[k], end: DEST_HINT[k], run: () => send(open, k) })),
            { icon: 'trash', label: 'Excluir', danger: true, run: () => drop(open) },
          ]}
          onClose={pop.dismiss}
        />
      )}
      {module}
    </>
  );
}

// ---------- Travas: padrões do mês e a lista ----------

const times = (n: number) => `${n} ${n === 1 ? 'vez' : 'vezes'}`;

function Bars({ list }: { list: Count[] }) {
  const max = Math.max(1, ...list.map((x) => x.n));
  return (
    <ul className="ds-bars">
      {list.map((x) => (
        <li key={x.label} aria-label={`${x.label}: ${times(x.n)}`}>
          <span>{x.label}</span>
          <i><em style={{ width: `${(x.n / max) * 100}%` }} /></i>
          <b className="tabular">{x.n}x</b>
        </li>
      ))}
    </ul>
  );
}

const IN_PERIOD: Record<string, string> = { Madrugada: 'De madrugada', Manhã: 'De manhã', Tarde: 'À tarde', Noite: 'À noite' };

export function TravasPage({ route }: ViewProps) {
  const { data } = useStore();
  const [month, setMonth] = useState(() => monthKey(todayISO()));
  const module = useModule(route, 'travas');
  const list = blocksOfMonth(data, month);
  const reasons = topReasons(data, month);
  const most = leader(reasons);
  const periods = startPeriods(data, month);
  const starts = periods.reduce((n, p) => n + p.n, 0);
  const best = leader(periods);
  const total = `${starts} ${starts === 1 ? 'começo' : 'começos'}`;
  return (
    <>
      <PageHeader title="Travas" actions={<MonthNav label={formatMonth(month)} onPrev={() => setMonth(addMonths(month, -1))} onNext={() => setMonth(addMonths(month, 1))} pick={{ month, onPick: setMonth }} />} />
      <Cols>
      {list.length > 0 && (
        <section className="card ds-pattern">
          <h2>O que mais travou</h2>
          <p className="muted small">{most ? `${most.label}, ${times(most.n)}` : `Empate entre ${reasons.filter((r) => r.n === reasons[0].n).length} motivos`}</p>
          <Bars list={reasons.slice(0, 5)} />
        </section>
      )}
      {starts > 0 && (
        <section className="card ds-pattern">
          <h2>Quando você mais começa</h2>
          <p className="muted small">{best ? `${IN_PERIOD[best.label]}, ${best.n} de ${total}` : `${total}, bem divididos`}</p>
          <Bars list={periods} />
        </section>
      )}
      <section className="card ds-pattern" data-lista>
        {list.length === 0 ? (
          <Empty>Nada marcado neste mês. Quando algo travar, "Não agora" pergunta o motivo e ele aparece aqui, só para você se entender.</Empty>
        ) : (
          <>
            <h2>Dia a dia</h2>
            <ul className="list duas-pc">
              {list.map((b) => (
                <li key={b.id} className="row">
                  <span className="row-body">
                    <span className="row-title">{b.reason}</span>
                    <span className="row-meta">{[b.label, relativeDay(b.date).toLowerCase()].filter(Boolean).join(' · ')}</span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      </Cols>
      {module}
    </>
  );
}

// ---------- Widget do Início ----------

/** "Agora só isso": P (nome e botão) e M (nome, passo e botão). Sem nada escolhido, convida a despejar. */
export function NowWidget({ size }: { size: 'P' | 'M' }) {
  const { data } = useStore();
  const run = useRun();
  const c = chosenNow(data);
  const small = size === 'P';
  const on = !!run?.unlock;
  return (
    <W to={c || on ? 'destravar' : 'despejar/novo'} label="Agora só isso" size={size}>
      <WHead>{small ? 'Agora' : 'Agora só isso'}</WHead>
      {on || c ? (
        <>
          <div className="wd-title">{on ? plain(run!.label) : c!.title}</div>
          {!small && c?.step && <WMeta>{c.step}</WMeta>}
          <WBtns items={[on ? { label: small ? 'Ver' : 'Ver o cronômetro', onClick: () => go('destravar') } : { label: small ? '2 min' : 'Começar 2 min', onClick: () => go('destravar/comecar') }]} />
        </>
      ) : (
        <>
          <WMeta>{small ? 'Nada escolhido' : 'Nada escolhido. Tire da cabeça o que está rodando aí.'}</WMeta>
          <WBtns items={[{ label: small ? 'Despejar' : 'Despejar a cabeça', onClick: () => go('despejar/novo') }]} />
        </>
      )}
    </W>
  );
}
