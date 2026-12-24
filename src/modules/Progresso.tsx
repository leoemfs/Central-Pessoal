import { useStore } from '../store';
import { activeHabits, ATTRIBUTES, attributeTotals, bestClean, cleanDays, consistency, isDone, habitStreak, KIND_INFO, progressToRitual } from '../habits';
import type { Habit, HabitKind, PracticeSession, PracticeType } from '../types';
import { addDays, formatDMY, todayISO } from '../utils';
import { Empty, Icon, PageHeader, Pill, Progress, Segmented, type IconName } from '../ui';
import { Cols } from '../Cols';
import { useState, type ReactNode } from 'react';
import type { ViewProps } from '../App';
import { SaudeRegistros } from './Saude';
import { lightOn, routineWeek } from '../rotinas';

const pct = (v: number | null) => (v === null ? '—' : `${Math.round(v * 100)}%`);

/** Corpo e mente › Progresso: abas Hábitos (rituais, hábitos, rotinas, atributos e práticas) · Saúde (antes, Registros da Saúde; PE2). */
export function ProgressoPage({ route }: ViewProps) {
  const [tab, setTab] = useState<'habitos' | 'saude'>(route.path === 'saudereg' || route.sub === 'saude' ? 'saude' : 'habitos');
  const tabs = <Segmented label="Parte do Progresso" swipe value={tab} onChange={setTab} options={[{ value: 'habitos', label: 'Hábitos' }, { value: 'saude', label: 'Saúde' }]} />;
  if (tab === 'saude') return <SaudeRegistros route={route} tabs={tabs} />;
  return <HabitsProgress tabs={tabs} />;
}

function HabitsProgress({ tabs }: { tabs: ReactNode }) {
  const { data } = useStore();
  const today = todayISO();
  const habits = activeHabits(data.habits, today);
  const doing = habits.filter((h) => h.kind !== 'abandonar');
  const values = doing.map((h) => consistency(h, today, 30)).filter((v): v is number => v !== null);
  const avg = values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const doneWeek = doing.reduce((a, h) => a + week.filter((d) => isDone(h, d)).length, 0);
  const attrs = attributeTotals(habits, addDays(today, -29), today);
  const maxAttr = Math.max(1, ...attrs.map((a) => a.points));
  const groups: HabitKind[] = ['ritual', 'construir', 'abandonar'];

  if (!habits.length) {
    return (
      <>
        <PageHeader title="Progresso" tabs={tabs} />
        <Cols>
        <section className="card">
          <Empty>Crie um ritual ou hábito na aba Hábitos. O progresso deles aparece aqui: constância, sequências e os atributos que você está treinando.</Empty>
        </section>
        <RoutinesProgress />
        <PracticesHistory />
        </Cols>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Progresso" tabs={tabs} />
      <Cols>
      <section className="card">
        <div className="summary">
          <div className="summary-box">
            <span className="label">Constância (30 dias)</span>
            <span className="value">{pct(avg)}</span>
          </div>
          <div className="summary-box">
            <span className="label">Feitos nos últimos 7 dias</span>
            <span className="value">{doneWeek}</span>
          </div>
        </div>
      </section>

      <RoutinesProgress />

      {groups.map((kind) => {
        const list = habits.filter((h) => h.kind === kind);
        if (!list.length) return null;
        return (
          <section key={kind} className="card">
            <div className="card-head">
              <h2>{KIND_INFO[kind].plural}</h2>
              <span className="muted small">{list.length}</span>
            </div>
            <ul className="list">
              {list.map((h) => (
                <ProgressRow key={h.id} h={h} today={today} />
              ))}
            </ul>
          </section>
        );
      })}

      <section className="card">
        <div className="card-head">
          <h2>Atributos (30 dias)</h2>
        </div>
        {attrs.every((a) => a.points === 0) ? (
          <p className="muted small">Escolha os atributos de cada ritual ou hábito (Força, Inteligência…) para ver aqui o que você está treinando.</p>
        ) : (
          <ul className="list">
            {attrs.map((a) => (
              <li key={a.code} className="row attr-row">
                <span className="attr-code" style={{ color: a.color }}>
                  {a.code}
                </span>
                <div className="row-body">
                  <span className="row-title">{ATTRIBUTES.find((x) => x.code === a.code)?.name ?? a.name}</span>
                  <div className="attr-bar">
                    <i style={{ width: `${(a.points / maxAttr) * 100}%`, background: a.color }} />
                  </div>
                </div>
                <strong className="tabular">{a.points}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
      <PracticesHistory />
      </Cols>
    </>
  );
}

const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Ajustes do M54: Rotinas no Progresso. Blocos feitos nas últimas 4 semanas (de 7 em 7 dias), o que nunca pula e o mais pulado. */
function RoutinesProgress() {
  const { data } = useStore();
  const r = data.rotinas;
  const today = todayISO();
  if (!r.models.some((m) => m.blocks.length || m.nights.some((n) => n.blocks.length))) return null;
  // Só desde que as Rotinas começaram (começo leve ou a 1ª marca): dia antes disso não vira "0 de Y".
  const from = [r.light.since, ...Object.keys(r.marks)].filter(Boolean).sort()[0] ?? today;
  const clamp = (d: string) => (d < from ? from : d);
  const weeks = [0, 1, 2, 3]
    .map((i) => {
      const last = addDays(today, -7 * i);
      const start = clamp(addDays(last, -6));
      return { start, last, w: routineWeek(r, start, last, today) };
    })
    .filter((x) => x.last >= from);
  const all = routineWeek(r, clamp(addDays(today, -27)), today, today);
  return (
    <section className="card" aria-label="Rotinas">
      <div className="card-head">
        <h2>Rotinas (4 semanas)</h2>
        <a className="link" href="#/rotinas">
          Abrir
        </a>
      </div>
      {all.total === 0 ? (
        <p className="muted small">Marque feito nos blocos em Rotinas › Hoje. Os blocos feitos de cada semana aparecem aqui (a conta começa quando as Rotinas começaram).</p>
      ) : (
        <>
          <div className="toggle-row">
            <span>Blocos feitos</span>
            <strong className="tabular">
              {all.done} de {all.total}
            </strong>
          </div>
          <ul className="list">
            {weeks.map(({ start, last, w }, i) => (
              <li key={start} className="row">
                <div className="row-body">
                  <span className="row-meta">{i === 0 ? 'Últimos 7 dias' : `${dm(start)} a ${dm(last)}`}</span>
                  <Progress pct={w.total ? (w.done / w.total) * 100 : 0} />
                </div>
                <span className="muted small tabular">{w.total ? `${w.done} de ${w.total}` : '—'}</span>
              </li>
            ))}
            {all.never.length > 0 && (
              <li className="row">
                <div className="row-body">
                  <span className="row-meta">Nunca pula</span>
                  <span className="row-title">{all.never.map((x) => x.name).join(' · ')}</span>
                </div>
                <Pill tone="green">Funciona</Pill>
              </li>
            )}
            {all.mostSkipped && (
              <li className="row">
                <div className="row-body">
                  <span className="row-meta">Mais pulado</span>
                  <span className="row-title">{all.mostSkipped.name}</span>
                </div>
                <span className="muted small tabular">
                  {all.mostSkipped.skipped} de {all.mostSkipped.total}
                </span>
              </li>
            )}
          </ul>
        </>
      )}
      {lightOn(r, today) && r.light.anchors.length > 0 && <p className="muted small">Começo leve: só as âncoras contam; os opcionais entram quando feitos.</p>}
    </section>
  );
}

function ProgressRow({ h, today }: { h: Habit; today: string }) {
  if (h.kind === 'abandonar') {
    return (
      <li className="row">
        <span className="dot" style={{ background: h.color }} />
        <div className="row-body">
          <span className="row-title">{h.name}</span>
          <span className="row-meta">Melhor marca: {bestClean(h, today)} dias</span>
        </div>
        <Pill tone="green">{cleanDays(h, today)} dias sem</Pill>
      </li>
    );
  }
  const c = consistency(h, today, 30);
  const prog = h.kind === 'construir' ? progressToRitual(h) : null;
  return (
    <li className="row progress-row">
      <span className="dot" style={{ background: h.color }} />
      <div className="row-body">
        <span className="row-title">{h.name}</span>
        <span className="row-meta">
          <Icon name="flame" size={12} /> {habitStreak(h, today)} seguidos · constância {pct(c)}
          {prog ? ` · ${prog.done} de ${prog.target} para virar ritual` : ''}
        </span>
        <Progress pct={(c ?? 0) * 100} />
      </div>
    </li>
  );
}

const TYPE: Record<PracticeType, { label: string; icon: IconName }> = {
  meditacao: { label: 'Meditação', icon: 'heart' },
  respiracao: { label: 'Respiração', icon: 'heart' },
  alongamento: { label: 'Alongamento', icon: 'smile' },
  treino: { label: 'Treino', icon: 'dumbbell' },
  caminhada: { label: 'Caminhada', icon: 'flag' },
  yoga: { label: 'Yoga', icon: 'smile' },
};

function sessionMeta(s: PracticeSession): string {
  const bits = s.minutes ? [`${s.minutes} min`] : [];
  if (s.km) bits.push(`${s.km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km`);
  if (s.sets) bits.push(`${s.sets} séries`);
  if (s.volume) bits.push(`${Math.round(s.volume).toLocaleString('pt-BR')} kg levantados`);
  return bits.join(' · ') || 'marcado sem abrir a ficha';
}

/** Práticas feitas (meditações, respirações, alongamentos, treinos e caminhadas), no fim do Progresso. */
function PracticesHistory() {
  const { data } = useStore();
  const month = todayISO().slice(0, 7);
  const sessions = [...data.sessions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  const inMonth = sessions.filter((s) => s.date.startsWith(month));
  const mind = inMonth.filter((s) => s.type === 'meditacao' || s.type === 'respiracao').reduce((a, s) => a + s.minutes, 0);
  const workouts = inMonth.filter((s) => s.type === 'treino').length;
  const km = inMonth.reduce((a, s) => a + (s.km ?? 0), 0);
  const days = new Map<string, PracticeSession[]>();
  for (const s of sessions.slice(0, 80)) days.set(s.date, [...(days.get(s.date) ?? []), s]);
  return (
    <>
      <div className="section-head">
        <h2 className="section-title">Práticas</h2>
      </div>
      <section className="card">
        <div className="summary">
          <div className="summary-box">
            <span className="label">Mente no mês</span>
            <span className="value">{mind} min</span>
          </div>
          <div className="summary-box">
            <span className="label">Treinos no mês</span>
            <span className="value">{workouts}</span>
          </div>
          {km > 0 && (
            <div className="summary-box full">
              <span className="label">Caminhada e corrida no mês</span>
              <span className="value">{km.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} km</span>
            </div>
          )}
        </div>
      </section>
      {sessions.length === 0 ? (
        <section className="card">
          <Empty>Nada feito ainda. Comece uma meditação, respiração, alongamento, yoga ou treino nas abas Mente e Treino.</Empty>
        </section>
      ) : (
        [...days].map(([day, list]) => (
          <section key={day} className="card">
            <div className="card-head">
              <h2>{day === todayISO() ? 'Hoje' : formatDMY(day)}</h2>
              {list.some((s) => s.minutes) && <span className="muted small">{list.reduce((a, s) => a + s.minutes, 0)} min</span>}
            </div>
            <ul className="list">
              {list.map((s) => (
                <li key={s.id} className="row">
                  <span className="tile-icon">
                    <Icon name={TYPE[s.type].icon} size={18} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{s.title}</span>
                    <span className="row-meta">
                      {TYPE[s.type].label} · {sessionMeta(s)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}
