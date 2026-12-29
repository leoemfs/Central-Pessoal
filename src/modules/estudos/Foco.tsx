import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { formatMinutes, syncSlots } from '../../cronograma';
import {
  addSession,
  clock,
  defaultFocusPrefs,
  elapsed,
  EVENT_LABEL,
  finishRun,
  focusByTopic,
  focusMinutes,
  localDay,
  parseRun,
  pauseRun,
  PHASE_LABEL,
  pomoAt,
  resumeRun,
  startRun,
  startUnlock,
  syncPhases,
  unlockId,
  unlockTick,
  type FocusRun,
} from '../../foco';
import { usePageMenu } from '../../PageMenu';
import { go, goReplace, navigate } from '../../router';
import type { FocusMode, FocusPrefs, FocusSession, StudyData } from '../../types';
import { ask, Field, Icon, notify, PageHeader, Segmented, Sheet } from '../../ui';
import { todayISO, uid } from '../../utils';
import { Path, useStudy } from './shared';
import { parseVideoLink } from '../../videoLink';
import { VideoCard } from '../../VideoCard';
import type { Library } from '../../estudos';
import { useStore } from '../../store';
import { recordStart } from '../../destravar';
import { Cols } from '../../Cols';

// ---------- Sessão em andamento (só neste aparelho) ----------

const KEY = 'cp-foco-run';
const listeners = new Set<() => void>();
let cache: FocusRun | null | undefined;

export function readRun(): FocusRun | null {
  if (cache === undefined) {
    try {
      cache = parseRun(localStorage.getItem(KEY));
    } catch {
      cache = null;
    }
  }
  return cache;
}

export function writeRun(r: FocusRun | null) {
  cache = r;
  try {
    if (r) localStorage.setItem(KEY, JSON.stringify(r));
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento: continua só na memória */
  }
  listeners.forEach((l) => l());
}

/**
 * M72a "Estudar agora": liga o Foco (Pomodoro) neste tópico. Se já houver uma sessão andando, só troca o tópico dela.
 * Devolve true quando começou uma sessão nova.
 */
export function focusOn(topicId: string, label: string, prefs: FocusPrefs | undefined): boolean {
  const run = readRun();
  // N18: o cronômetro do Destravar não vira estudo; o Foco começa do zero.
  if (run && !run.unlock) {
    if (run.topicId !== topicId) writeRun({ ...run, topicId, label });
    return false;
  }
  writeRun(startRun({ mode: 'pomo', topicId, label, prefs: prefs ?? defaultFocusPrefs(), now: Date.now() }));
  return true;
}

export function useRun(): FocusRun | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    readRun,
  );
}

/**
 * N18 "Começar 2 min": liga o cronômetro do Destravar. Com um Foco de estudo já andando, não mexe nele
 * e devolve false (quem chamou avisa).
 */
export function unlockOn(taskId: string | null, label: string, minutes: number, prefs: FocusPrefs | undefined): boolean {
  const run = readRun();
  if (run && !run.unlock) return false;
  if (!run) writeRun(startUnlock({ taskId, label, minutes, prefs: prefs ?? defaultFocusPrefs(), now: Date.now() }));
  return true;
}

/** Hora atual, atualizada a cada segundo enquanto `on`. */
export function useNow(on: boolean): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!on) return;
    setNow(Date.now());
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [on]);
  return on ? now : Date.now();
}

/** O que mostrar no relógio: tempo, fase e quanto do círculo já andou. */
function view(r: FocusRun | null, mode: FocusMode, prefs: FocusPrefs, now: number) {
  if (!r) {
    return mode === 'pomo'
      ? { time: clock(prefs.focus * 60_000), label: `Foco · rodada 1 de ${prefs.rounds}`, pct: 0, phase: 'foco' as const, round: 1, done: 0 }
      : { time: clock(0), label: 'tempo estudado', pct: 0, phase: 'foco' as const, round: 1, done: 0 };
  }
  const ms = elapsed(r, now);
  if (r.mode === 'crono') return { time: clock(ms), label: 'tempo estudado', pct: (ms % 3_600_000) / 3_600_000, phase: 'foco' as const, round: 1, done: 0 };
  const st = pomoAt(ms, r.prefs);
  return {
    time: clock(st.remaining),
    label: st.phase === 'foco' ? `Foco · rodada ${st.round} de ${r.prefs.rounds}` : PHASE_LABEL[st.phase],
    pct: 1 - st.remaining / st.total,
    phase: st.phase,
    round: st.round,
    done: st.phase === 'foco' ? st.round - 1 : st.round,
  };
}

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

// ---------- Tópicos para escolher ----------

interface TopicOption {
  topicId: string | null;
  label: string;
  /** Grupo: 'hoje', 'agora' ou o id da trilha (roadmap) do ciclo. */
  group: string;
}

const FREE: TopicOption = { topicId: null, label: 'Estudo livre', group: 'livre' };

/** Do cronograma de hoje, Estudando agora e o resto dos ciclos, por trilha. O estudo livre fica à parte, em cima. */
function topicOptions(study: StudyData, lib: Library, today: string): TopicOption[] {
  const out: TopicOption[] = [];
  const seen = new Set<string>();
  const add = (topicId: string | null, label: string, group: string) => {
    const k = topicId ?? `livre:${label}`;
    if (seen.has(k) || k === 'livre:Estudo livre') return;
    seen.add(k);
    out.push({ topicId, label, group });
  };
  const name = (id: string) => lib.topic(id)?.name ?? 'Tópico';
  for (const s of study.schedule.slots.filter((x) => x.date === today && !x.done).sort((a, b) => a.time.localeCompare(b.time)))
    add(s.topicId, s.topicId ? name(s.topicId) : s.title || 'Estudo livre', 'hoje');
  const cycles = study.cycles.filter((c) => !c.finishedAt);
  for (const c of cycles) for (const t of c.topics) if (t.status === 'andando') add(t.id, name(t.id), 'agora');
  for (const c of cycles) for (const t of c.topics) if (t.status === 'afazer') add(t.id, name(t.id), c.trackId || 'sem-trilha');
  return out;
}

// ---------- Tela ----------

/** Estudos › Foco (M16): Pomodoro e Cronômetro, com o tópico, Parar · Pausa e o registro da sessão. */
export function FocoPage() {
  const { study, lib, set } = useStudy();
  const run = useRun();
  const now = useNow(!!run?.running);
  // N18: sessão do Destravar tem a tela dela.
  const unlocking = !!run?.unlock;
  useEffect(() => {
    if (unlocking) goReplace('destravar');
  }, [unlocking]);
  const today = todayISO();
  const options = topicOptions(study, lib, today);
  const [mode, setMode] = useState<FocusMode>(run?.mode ?? 'pomo');
  const [pick, setPick] = useState<TopicOption>(() => (run ? { topicId: run.topicId, label: run.label, group: '' } : (options[0] ?? FREE)));
  const [sheet, setSheet] = useState<'topico' | 'tempos' | 'historico' | null>(null);
  const prefs = study.focusPrefs ?? defaultFocusPrefs();
  const activeMode = run?.mode ?? mode;
  const v = view(run, activeMode, prefs, now);
  const todayList = focusByTopic(study.focus, today);
  const todayTotal = focusMinutes(study.focus, today);

  usePageMenu([
    { id: 'tempos', label: 'Ajustar tempos do Pomodoro', icon: 'timer', run: () => setSheet('tempos') },
    { id: 'historico', label: 'Histórico de sessões', icon: 'clock', run: () => setSheet('historico') },
  ]);

  function toggle() {
    const t = Date.now();
    if (!run) writeRun(startRun({ mode, topicId: pick.topicId, label: pick.label, prefs, now: t }));
    else writeRun(run.running ? pauseRun(run, t) : resumeRun(run, t));
  }

  function stop() {
    if (!run) return;
    const s = finishRun(run, Date.now(), uid());
    writeRun(null);
    if (!s) return notify('Sessão descartada', 'Teve menos de 1 minuto de foco.');
    // O horário da Semana é marcado na gravação (`umaVez.ts`); aqui só se confere, para contar no aviso.
    const after = addSession(study, s);
    const marked = syncSlots(study, after) !== after;
    set((st) => addSession(st, s));
    notify('Sessão salva', `${formatMinutes(s.minutes)} em ${s.label}${marked ? '. O horário da Semana ficou feito.' : ''}`);
  }

  function choose(o: TopicOption) {
    setPick(o);
    if (run) writeRun({ ...run, topicId: o.topicId, label: o.label });
    setSheet(null);
  }

  const R = 108;
  const C = 2 * Math.PI * R;
  const current = run ? { topicId: run.topicId, label: run.label } : pick;
  return (
    <>
      <Path items={[{ label: 'Estudos', to: 'estudos' }, { label: 'Foco' }]} />
      <PageHeader
        title="Foco"
        tabs={
          <Segmented<FocusMode>
            label="Tipo de foco"
            swipe
            value={activeMode}
            onChange={(m) => (run ? notify('Pare a sessão para trocar', `Agora está no ${run.mode === 'pomo' ? 'Pomodoro' : 'Cronômetro'}.`) : setMode(m))}
            options={[
              { value: 'pomo', label: 'Pomodoro' },
              { value: 'crono', label: 'Cronômetro' },
            ]}
          />
        }
      />
      <Cols apoio>
      <section className="card fo-main">
        <span className="fo-label muted small">No que vou focar</span>
        <button type="button" className="fo-pick" onClick={() => setSheet('topico')}>
          <Icon name={current.topicId ? 'cap' : 'timer'} size={18} />
          <span className="fo-pick-name">{current.label}</span>
          <Icon name="down" size={18} />
        </button>
        <div className={`fo-ring${v.phase === 'foco' ? '' : ' rest'}${run && !run.running ? ' paused' : ''}`}>
          <svg viewBox="0 0 240 240" aria-hidden="true">
            <circle cx="120" cy="120" r={R} className="fo-track" />
            <circle cx="120" cy="120" r={R} className="fo-arc" strokeDasharray={C} strokeDashoffset={C * (1 - v.pct)} />
          </svg>
          <div className="fo-time" role="timer" aria-live="off">
            <b className="tabular">{v.time}</b>
            <span>{run && !run.running ? 'pausado' : v.label}</span>
          </div>
        </div>
        {activeMode === 'pomo' && (
          <>
            <div className="fo-rounds" aria-label={`Rodada ${v.round} de ${(run?.prefs ?? prefs).rounds}`}>
              {Array.from({ length: (run?.prefs ?? prefs).rounds }, (_, i) => (
                <i key={i} className={i < v.done ? 'on' : ''} />
              ))}
            </div>
            <p className="fo-hint muted small">
              {(run?.prefs ?? prefs).focus} min de foco · {(run?.prefs ?? prefs).short} de pausa · a cada {(run?.prefs ?? prefs).rounds}, pausa longa de {(run?.prefs ?? prefs).long}
            </p>
          </>
        )}
        <div className="fo-btns">
          <button type="button" className="btn soft" onClick={stop} disabled={!run}>
            <span className="fo-stop" aria-hidden="true" /> Parar
          </button>
          <button type="button" className="btn primary" onClick={toggle}>
            <Icon name={run?.running ? 'pause' : 'right'} size={18} /> {run ? (run.running ? 'Pausa' : 'Retomar') : 'Começar'}
          </button>
        </div>
      </section>

      <div className="cols-group" data-apoio>
      <PlayCard />

      {run && (
        <section className="card">
          <div className="card-head">
            <h2>Esta sessão</h2>
          </div>
          <EventLog log={run.log} />
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Hoje em Estudos</h2>
          {todayTotal > 0 && <span className="muted small tabular">{formatMinutes(todayTotal)}</span>}
        </div>
        {todayList.length ? (
          <ul className="list">
            {todayList.map((t) => (
              <li key={t.key} className="row fo-today">
                <span className="row-title">{t.topicId ? (lib.topic(t.topicId)?.name ?? t.label) : t.label}</span>
                <span className="muted small tabular">{formatMinutes(t.minutes)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Nenhuma sessão hoje. O tempo de foco conta no tópico, na meta da Semana, na Revisão e dá Inteligência na Jornada.</p>
        )}
      </section>
      </div>
      </Cols>

      {sheet === 'topico' && <TopicSheet options={options} current={current} lib={lib} onPick={choose} onClose={() => setSheet(null)} />}
      {sheet === 'tempos' && <PrefsSheet prefs={prefs} running={!!run} onClose={() => setSheet(null)} onSave={(p) => set((s) => ({ ...s, focusPrefs: p }))} />}
      {sheet === 'historico' && <HistorySheet sessions={study.focus} lib={lib} onClose={() => setSheet(null)} onDelete={(id) => set((s) => ({ ...s, focus: s.focus.filter((x) => x.id !== id) }))} />}
    </>
  );
}

/** "No que vou focar": estudo livre em destaque no topo; depois hoje, Estudando agora e cada trilha (roadmap) recolhível. */
function TopicSheet({ options, current, lib, onPick, onClose }: { options: TopicOption[]; current: { topicId: string | null; label: string }; lib: Library; onPick: (o: TopicOption) => void; onClose: () => void }) {
  const isOn = (o: TopicOption) => o.topicId === current.topicId && (o.topicId !== null || o.label === current.label);
  const groups = new Map<string, TopicOption[]>();
  for (const o of options) groups.set(o.group, [...(groups.get(o.group) ?? []), o]);
  const tracks = [...groups.keys()].filter((g) => g !== 'hoje' && g !== 'agora');
  // Começa aberta só a trilha do tópico escolhido.
  const [open, setOpen] = useState<Set<string>>(() => new Set(tracks.filter((g) => groups.get(g)!.some(isOn))));
  const rows = (list: TopicOption[]) => (
    <ul className="list">
      {list.map((o) => (
        <li key={o.topicId ?? o.label}>
          <button type="button" className="row" onClick={() => onPick(o)} aria-pressed={isOn(o)}>
            <Icon name={o.topicId ? 'cap' : 'timer'} size={18} />
            <span className="row-body">
              <span className="row-title">{o.label}</span>
            </span>
            {isOn(o) && <Icon name="check" size={18} />}
          </button>
        </li>
      ))}
    </ul>
  );
  const freeOn = isOn(FREE);
  return (
    <Sheet title="No que vou focar" onClose={onClose}>
      <button type="button" className={`fo-free${freeOn ? ' on' : ''}`} onClick={() => onPick(FREE)} aria-pressed={freeOn}>
        <Icon name="timer" size={20} />
        <span className="row-body">
          <span className="row-title">Estudo livre</span>
          <span className="row-meta">Sem tópico, só o tempo</span>
        </span>
        {freeOn && <Icon name="check" size={18} />}
      </button>
      {groups.has('hoje') && (
        <div className="fo-group">
          <span className="muted small">No cronograma de hoje</span>
          {rows(groups.get('hoje')!)}
        </div>
      )}
      {groups.has('agora') && (
        <div className="fo-group">
          <span className="muted small">Estudando agora</span>
          {rows(groups.get('agora')!)}
        </div>
      )}
      {tracks.map((g) => {
        const tr = lib.track(g);
        const area = tr ? lib.area(tr.areaId)?.name : null;
        const list = groups.get(g)!;
        const on = open.has(g);
        return (
          <div key={g} className="fo-fold">
            <button
              type="button"
              className="fo-fold-head"
              aria-expanded={on}
              onClick={() =>
                setOpen((s) => {
                  const n = new Set(s);
                  if (n.has(g)) n.delete(g);
                  else n.add(g);
                  return n;
                })
              }
            >
              <Icon name="route" size={18} />
              <span className="row-body">
                <span className="row-title">{tr?.name ?? 'Outros tópicos'}</span>
                {area && <span className="row-meta">{area}</span>}
              </span>
              <span className="muted small tabular">{list.length}</span>
              <Icon name={on ? 'up' : 'down'} size={18} />
            </button>
            {on && rows(list)}
          </div>
        );
      })}
      {options.length === 0 && <p className="muted small">Monte um ciclo em Ciclos para escolher um tópico aqui.</p>}
    </Sheet>
  );
}

function EventLog({ log }: { log: FocusSession['log'] }) {
  return (
    <ul className="fo-log">
      {log.map((e, i) => (
        <li key={i}>
          <span>{EVENT_LABEL[e.kind]}</span>
          <span className="tabular muted">{hhmm(e.at)}</span>
        </li>
      ))}
    </ul>
  );
}

function PrefsSheet({ prefs, running, onClose, onSave }: { prefs: FocusPrefs; running: boolean; onClose: () => void; onSave: (p: FocusPrefs) => void }) {
  const [p, setP] = useState(prefs);
  const field = (k: keyof FocusPrefs, label: string, max: number) => (
    <Field label={label}>
      <input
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
            onSave(p);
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
        Voltar ao padrão (25 · 5 · 15, a cada 4)
      </button>
      {running && <p className="muted small">Os novos tempos valem a partir da próxima sessão.</p>}
    </Sheet>
  );
}

function HistorySheet({ sessions, lib, onClose, onDelete }: { sessions: FocusSession[]; lib: Library; onClose: () => void; onDelete: (id: string) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const days = new Map<string, FocusSession[]>();
  for (const s of sessions.slice(0, 200)) days.set(localDay(s.startedAt), [...(days.get(localDay(s.startedAt)) ?? []), s]);
  return (
    <Sheet title="Histórico de sessões" onClose={onClose}>
      {sessions.length === 0 && <p className="muted">Nenhuma sessão ainda. Escolha um tópico e toque em Começar.</p>}
      {[...days].map(([day, list]) => (
        <div key={day} className="fo-group">
          <span className="muted small">
            {new Date(`${day}T12:00:00`).toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })} · {formatMinutes(list.reduce((n, s) => n + s.minutes, 0))}
          </span>
          <ul className="list">
            {list.map((s) => (
              <li key={s.id}>
                <button type="button" className="row" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}>
                  <Icon name={s.mode === 'pomo' ? 'timer' : 'clock'} size={18} />
                  <span className="row-body">
                    <span className="row-title">{s.topicId ? (lib.topic(s.topicId)?.name ?? s.label) : s.label}</span>
                    <span className="row-meta tabular">
                      {hhmm(s.startedAt)}–{hhmm(s.endedAt)} · {s.mode === 'pomo' ? 'Pomodoro' : 'Cronômetro'}
                    </span>
                  </span>
                  <span className="tabular">{formatMinutes(s.minutes)}</span>
                </button>
                {open === s.id && (
                  <div className="fo-detail">
                    <EventLog log={s.log} />
                    <button type="button" className="btn danger small" onClick={async () => (await ask('Excluir esta sessão?', { text: 'O tempo dela sai dos totais, e não dá para desfazer.' })) && onDelete(s.id)}>
                      Excluir sessão
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Sheet>
  );
}

// ---------- Relógio flutuante (fora da tela de Foco) ----------

const POS_KEY = 'cp-foco-pos';

/**
 * Fica montado no app inteiro: anota as trocas de fase do Pomodoro (avisa e vibra) e, fora da tela de Foco,
 * mostra o relógio flutuante. Arrastar leva para qualquer canto (a posição fica guardada); tocar volta ao Foco.
 */
export function FocusPill({ screen }: { screen: string }) {
  const run = useRun();
  const { update } = useStore();
  // Cada sessão some só na tela dela (o Foco em Estudos › Foco; o Destravar na casa do Destravar).
  const home = run?.unlock ? 'destravar' : 'foco';
  const hidden = screen === home;
  const now = useNow(!!run?.running);
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const dragged = useRef(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(() => {
    try {
      const p = JSON.parse(localStorage.getItem(POS_KEY) ?? 'null');
      return p && typeof p.left === 'number' && typeof p.top === 'number' ? p : null;
    } catch {
      return null;
    }
  });

  // Troca de fase: anota no registro, avisa e vibra (uma vez por troca).
  useEffect(() => {
    if (!run?.running || run.mode !== 'pomo') return;
    const { run: next, changed } = syncPhases(run, now);
    if (next === run) return;
    writeRun(next);
    if (changed) {
      notify(changed === 'foco' ? 'Hora de focar' : changed === 'longa' ? 'Pausa longa' : 'Pausa', changed === 'foco' ? `De volta a ${run.label}.` : 'Respira um pouco.');
      try {
        navigator.vibrate?.([200, 100, 200]);
      } catch {
        /* sem vibração */
      }
    }
  }, [run, now]);

  // N18: chegou nos 2 minutos (ou nos +10): para no alvo e anota o começo, em qualquer tela.
  useEffect(() => {
    if (!run?.unlock || !run.running) return;
    const next = unlockTick(run, now);
    if (next === run) return;
    writeRun(next);
    const at = next.log[next.log.length - 1].at;
    update((d) => recordStart(d, { id: unlockId(next), at, minutes: Math.round(next.acc / 60_000), label: next.label.replace(/^Destravar: /, ''), taskId: next.unlock!.taskId }));
    if (!hidden) notify('Você começou!', 'Isso é o mais difícil.', { action: { label: 'Ver', fn: () => navigate('destravar') } });
    try {
      navigator.vibrate?.([200, 100, 200]);
    } catch {
      /* sem vibração */
    }
  }, [run, now, hidden, update]);

  if (!run || hidden) return null;
  const v = view(run, run.mode, run.prefs, now);
  const clamp = (left: number, top: number) => {
    const el = ref.current;
    const w = el?.offsetWidth ?? 120;
    const h = el?.offsetHeight ?? 40;
    return { left: Math.max(4, Math.min(window.innerWidth - w - 4, left)), top: Math.max(4, Math.min(window.innerHeight - h - 4, top)) };
  };
  const style = pos ? clamp(pos.left, pos.top) : undefined;
  return (
    <button
      ref={ref}
      type="button"
      className={`fo-pill${run.running ? '' : ' paused'}${v.phase === 'foco' ? '' : ' rest'}`}
      style={style}
      aria-label={`Foco: ${v.time}, ${run.running ? v.label : 'pausado'}. Tocar volta ao ${run.unlock ? 'Destravar' : 'Foco'}.`}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        drag.current = { x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const dx = e.clientX - d.x;
        const dy = e.clientY - d.y;
        if (!d.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        d.moved = true;
        setPos(clamp(d.left + dx, d.top + dy));
      }}
      onPointerUp={() => {
        const d = drag.current;
        drag.current = null;
        dragged.current = !!d?.moved;
        if (d?.moved && pos) localStorage.setItem(POS_KEY, JSON.stringify(pos));
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
      onClick={() => {
        // Navega no clique (e não ao soltar o dedo): senão o clique caía na tela de Foco, embaixo do relógio,
        // e abria a lista "No que vou focar".
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        navigate(run.unlock ? 'destravar' : 'estudos/foco');
      }}
    >
      <span aria-hidden="true">{run.unlock ? '⚡' : v.phase === 'foco' ? '🍅' : '☕'}</span>
      <b className="tabular">{v.time}</b>
      <small>{run.unlock && run.acc >= run.unlock.target ? 'feito!' : run.running ? (run.unlock ? 'Destravar' : run.mode === 'pomo' ? PHASE_LABEL[v.phase] : 'Cronômetro') : 'pausado'}</small>
    </button>
  );
}

/** M70: atalho "Tocar playlist" (Músicas de estudo): a primeira de Foco, senão a primeira guardada. */
function PlayCard() {
  const { study } = useStudy();
  const pickOne = study.music.find((m) => m.cat === 'Foco' && parseVideoLink(m.url)?.kind === 'playlist') ?? study.music.find((m) => m.cat === 'Foco') ?? study.music[0];
  const v = pickOne ? parseVideoLink(pickOne.url) : null;
  return (
    <section className="card">
      <div className="card-head">
        <h2>Tocar playlist</h2>
        <button type="button" className="link" onClick={() => go('estudos/musicas')}>
          {study.music.length ? 'Ver todas' : 'Guardar uma'}
        </button>
      </div>
      {pickOne && v ? (
        <VideoCard v={v} title={pickOne.title} play />
      ) : (
        <p className="muted small" style={{ margin: 0 }}>
          Guarde suas playlists do YT Music em Músicas de estudo e toque daqui para abrir.
        </p>
      )}
    </section>
  );
}
