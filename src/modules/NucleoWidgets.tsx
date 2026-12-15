import { useMemo } from 'react';
import { useStore } from '../store';
import { go } from '../router';
import { atRiskToday, cleanDays, fmtQty, isQuantity } from '../habits';
import { weekPractice } from '../practices';
import { coreDays, coreStreak, lastPractices, missedYesterday, nextHabit, practiceWeekDays, restoreHabit, tapHabit, todayHabits, type CoreDay } from '../nucleoWidgets';
import { addDays, fromISO, todayISO } from '../utils';
import { notify } from '../ui';
import { W, WBig, WBtns, WHead, WMeta, WRow, WSmallBtn } from '../widgetUi';
import type { Habit } from '../types';

/**
 * E81, módulo 3: widgets do Núcleo no Início, cada um com o seu P, M e G (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf).
 * - Hábitos de hoje (era "Núcleo de hoje"): tocar no hábito marca (de novo desmarca), a mesma regra do "Fiz" do sino; sempre com Desfazer.
 * - Práticas da semana: minutos de mente, treinos e movimento; G com a semana dia a dia.
 * - Sequência (novo): dias seguidos com todos os hábitos do dia feitos.
 */
type Z = 'P' | 'M' | 'G';

const LETTERS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const days = (n: number) => `${n} ${n === 1 ? 'dia' : 'dias'}`;

/** Tocar num hábito: marca ou desmarca o dia, com Desfazer (volta como estava, quantidade inclusive). */
function useTap() {
  const { data, update } = useStore();
  return (h: Habit, day: string) => {
    const prev = data.habits.find((x) => x.id === h.id);
    if (!prev) return;
    const was = prev.checks.includes(day);
    update((d) => tapHabit(d, h.id, day));
    notify(was ? 'Desmarcado' : day === todayISO() ? 'Feito hoje' : 'Feito ontem', h.name, { action: { label: 'Desfazer', fn: () => update((d) => restoreHabit(d, prev)) } });
  };
}

// ---------- Hábitos de hoje ----------

export function HabitsTodayWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const tap = useTap();
  const day = useMemo(() => todayHabits(data, today), [data, today]);
  const missed = useMemo(() => (size === 'G' ? missedYesterday(data, today) : []), [data, today, size]);
  const count = day.total ? `${day.done} de ${day.total}` : undefined;
  const empty = (
    <>
      <WBig>{day.total ? 'Tudo feito' : 'Dia livre'}</WBig>
      <WMeta>{day.total ? 'Os de hoje estão prontos' : 'Nenhum hábito para hoje'}</WMeta>
    </>
  );

  if (size === 'P') {
    const h = nextHabit(data, today);
    return (
      <W to="nucleo" label="Hábitos de hoje" size="P">
        <WHead right={count}>HÁBITOS</WHead>
        {h ? (
          <>
            <div className="wd-title">{h.name}</div>
            <WMeta>
              <span className={atRiskToday(h, today) ? 'red' : ''}>{atRiskToday(h, today) ? 'não falhe duas vezes' : h.time || (h.kind === 'ritual' ? 'Ritual' : 'Construindo')}</span>
            </WMeta>
            <WBtns items={[{ label: 'Fiz', onClick: () => tap(h, today) }]} />
          </>
        ) : (
          empty
        )}
      </W>
    );
  }

  // Fichas: tocar marca (de novo desmarca). Quem falhou no último dia fica em vermelho (não falhe duas vezes).
  const max = size === 'M' ? 5 : 10;
  const shown = day.list.slice(0, max);
  const chips = (
    <div className="wd-chips">
      {shown.map((h) => {
        const on = h.checks.includes(today);
        return (
          <button key={h.id} type="button" className={`${on ? 'on' : ''}${!on && atRiskToday(h, today) ? ' late' : ''}`} aria-pressed={on} onClick={() => tap(h, today)}>
            {on ? '✓ ' : ''}
            {h.name}
            {isQuantity(h) && !on && h.amounts[today] ? ` ${fmtQty(h.amounts[today])}/${fmtQty(h.goal!)}` : ''}
          </button>
        );
      })}
      {day.list.length > shown.length && <span className="wd-meta">+{day.list.length - shown.length}</span>}
    </div>
  );

  if (size === 'M') {
    return (
      <W to="nucleo" label="Hábitos de hoje" size="M">
        <WHead right={count}>HÁBITOS DE HOJE</WHead>
        {day.total ? chips : empty}
      </W>
    );
  }

  // G: fichas de hoje + ontem sem marcar (Fiz marca ontem); sem pendência de ontem, os que está deixando.
  const quitting = data.habits.filter((h) => h.kind === 'abandonar' && h.archivedAt === null && h.startDate <= today);
  return (
    <W to="nucleo" label="Hábitos de hoje" size="G">
      <WHead right={count}>HÁBITOS DE HOJE</WHead>
      {day.total ? chips : empty}
      {missed.length > 0 ? (
        <>
          <WHead>ONTEM SEM MARCAR</WHead>
          <div className="wd-list">
            {missed.slice(0, 3).map((h) => (
              <WRow key={h.id} action={<WSmallBtn label={`Fiz ontem: ${h.name}`} onClick={() => tap(h, addDays(today, -1))}>Fiz</WSmallBtn>}>
                {h.name}
              </WRow>
            ))}
          </div>
        </>
      ) : (
        quitting.length > 0 && (
          <>
            <WHead>DEIXANDO</WHead>
            <div className="wd-list">
              {quitting.slice(0, 2).map((h) => (
                <WRow key={h.id} detail={`${days(cleanDays(h, today))} sem`}>
                  {h.name}
                </WRow>
              ))}
            </div>
          </>
        )
      )}
    </W>
  );
}

// ---------- Práticas da semana ----------

export function PracticesWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const w = useMemo(() => weekPractice(data.sessions, today), [data.sessions, today]);
  const stats = (
    <div className="wd-stats">
      <span>
        <b>{w.mindMinutes}</b>
        <small>min de mente</small>
      </span>
      <span>
        <b>{w.workouts}</b>
        <small>{w.workouts === 1 ? 'treino' : 'treinos'}</small>
      </span>
      <span>
        <b>{w.moves}</b>
        <small>movimento</small>
      </span>
    </div>
  );

  const week = practiceWeekDays(data.sessions, today);
  const top = Math.max(1, ...week.map((x) => x.count));
  const cols = (
    <div className="wd-cols">
      {week.map((x) => (
        <span key={x.day}>
          {x.count > 0 && <i style={{ height: `${Math.round((x.count / top) * 100)}%` }} />}
          <small className={x.day === today ? 'today' : ''}>{LETTERS[fromISO(x.day).getDay()]}</small>
        </span>
      ))}
    </div>
  );

  if (size === 'P') {
    return (
      <W to="nucleo" label="Práticas da semana" size="P">
        <WHead>PRÁTICAS</WHead>
        <WBig>
          {w.total} <small>na semana</small>
        </WBig>
        <WMeta>{w.total ? `${w.mindMinutes} min de mente · ${w.workouts} ${w.workouts === 1 ? 'treino' : 'treinos'}` : 'Nenhuma ainda'}</WMeta>
        {cols}
      </W>
    );
  }

  if (size === 'M') {
    return (
      <W to="nucleo" label="Práticas da semana" size="M">
        <WHead right={w.total ? `${w.total} na semana` : undefined}>PRÁTICAS DA SEMANA</WHead>
        {stats}
        {cols}
      </W>
    );
  }

  const last = lastPractices(data.sessions, today);
  return (
    <W to="nucleo" label="Práticas da semana" size="G">
      <WHead right={w.total ? `${w.total} na semana` : undefined}>PRÁTICAS DA SEMANA</WHead>
      {stats}
      {cols}
      <div className="wd-list">
        {last.map((s) => (
          <WRow key={s.id} detail={s.date === today ? 'hoje' : s.date === addDays(today, -1) ? 'ontem' : LETTERS[fromISO(s.date).getDay()]}>
            {s.title}
            {s.minutes ? ` · ${s.minutes} min` : ''}
          </WRow>
        ))}
      </div>
      <WBtns
        items={[
          { label: 'Meditar', onClick: () => go('nucleo/pratica/meditacao') },
          { label: 'Alongar', onClick: () => go('nucleo/pratica/alongamento') },
        ]}
      />
    </W>
  );
}

// ---------- Sequência ----------

const DAY_WORD: Record<CoreDay, string> = { all: 'tudo feito', some: 'parte feita', none: 'nada feito', free: 'sem hábitos' };

function DayBlocks({ list, today, letters }: { list: { day: string; state: CoreDay }[]; today: string; letters?: boolean }) {
  return (
    <div className="wd-days">
      {list.map((x) => (
        <span key={x.day} title={`${x.day.slice(8, 10)}/${x.day.slice(5, 7)}: ${DAY_WORD[x.state]}`}>
          <i className={`${x.state}${x.day === today ? ' today' : ''}`} />
          {letters && <small>{LETTERS[fromISO(x.day).getDay()]}</small>}
        </span>
      ))}
    </div>
  );
}

export function StreakWidget({ size }: { size: Z }) {
  const { data } = useStore();
  const today = todayISO();
  const s = useMemo(() => coreStreak(data, today), [data, today]);
  const list = useMemo(() => coreDays(data, today, size === 'G' ? 28 : 7), [data, today, size]);
  const none = !data.habits.some((h) => h.kind !== 'abandonar' && h.archivedAt === null);
  const allWeek = list.slice(-7).filter((x) => x.state === 'all').length;

  if (none) {
    return (
      <W to="nucleo" label="Sequência" size={size}>
        <WHead>SEQUÊNCIA</WHead>
        <WBig>0 dias</WBig>
        <WMeta>Crie um hábito em Corpo e mente</WMeta>
      </W>
    );
  }

  if (size === 'P') {
    return (
      <W to="nucleo" label="Sequência" size="P">
        <WHead>SEQUÊNCIA</WHead>
        <WBig>{days(s.current)}</WBig>
        <WMeta>melhor {days(s.best)}</WMeta>
        <DayBlocks list={list} today={today} />
      </W>
    );
  }

  return (
    <W to="nucleo" label="Sequência" size={size}>
      <WHead right={size === 'G' ? `${days(s.current)} · melhor ${s.best}` : days(s.current)}>SEQUÊNCIA</WHead>
      <DayBlocks list={list} today={today} letters={size === 'M'} />
      <WMeta>
        {size === 'M' ? `Tudo feito em ${allWeek} de 7 dias · melhor ${days(s.best)}` : `Tudo feito em ${list.filter((x) => x.state === 'all').length} dos últimos 28 dias`}
      </WMeta>
    </W>
  );
}
