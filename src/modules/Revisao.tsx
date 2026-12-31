import { MoodWeek } from './Humor';
import { go } from '../router';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSwipeMonth } from '../useSwipeMonth';
import { useStore } from '../store';
import { upsert } from '../actions';
import { careerReview, defaultReviewWeek, healthReview, reviewTitle, weekReview, weekStart } from '../review';
import { studyWeek } from '../estudos';
import { formatMinutes } from '../cronograma';
import type { JournalEntry } from '../types';
import { addDays, addMonths, formatDate, formatDateTime, formatMoney, formatMonth, todayISO, uid } from '../utils';
import { Cabe } from '../Cabe';
import { ask, CategoryBadge, Empty, Field, Icon, type IconName, MonthNav, notify, PageHeader, Pill, Progress, WeekNav } from '../ui';
import { bestStreak, currentStreak, monthWeeks, weekDays, writtenDays } from '../journal';
import { BillRow } from './financas/Financas';
import { useCategoryOf } from './financas/shared';
import { entryTitle } from './Diario';
import { useSugs } from './Sugestoes';
import { useVisible } from './FecharDia';
import { weekFacts } from '../semanaPercebeu';
import { activeEdition, metaHabits, metaWeek } from '../metaAcompanhamento';
import { archiveHabit } from '../habits';
import { answerCheck, checkOpen, RITUAL_ANSWERS, weekChecks } from '../rituais';
import { fmtDuration } from '../saude';
import { avatarOf, weekCompany } from '../pessoas';
import { startsBetween } from '../destravar';
import { Cols } from '../Cols';

const short = (d: string) => formatDate(d, { day: '2-digit', month: 'short' });

/** Revisão da semana: o que aconteceu em todas as áreas + uma reflexão que vai para o diário. */
export function Revisao({ tabs, week }: { tabs?: ReactNode; week?: string } = {}) {
  const { data, update } = useStore();
  const categoryOf = useCategoryOf();
  const today = todayISO();
  const [start, setStart] = useState(week ? weekStart(week) : defaultReviewWeek(today));
  const r = useMemo(() => weekReview(data, start, today), [data, start, today]);
  const visible = useVisible();
  const sugs = useSugs();
  // M53.3: a semana contra o normal de antes.
  const facts = useMemo(() => weekFacts(visible, start, today), [visible, start, today]);
  // M11: Estudos na revisão (só se o módulo está à vista e tem algo para mostrar).
  const study = useMemo(() => {
    if (data.settings.hiddenModules.includes('estudos')) return null;
    const w = studyWeek(data.study, r.start, r.end < today ? r.end : today);
    return w.topicsDone.length || w.noteDays || w.cycles.length || w.focusMinutes ? w : null;
  }, [data.study, data.settings.hiddenModules, r.start, r.end, today]);
  // I4: Saúde (mora em Corpo e mente) e Carreira, só com o que foi usado na semana.
  const health = useMemo(() => (data.settings.hiddenModules.includes('nucleo') ? null : healthReview(data, start, today)), [data, start, today]);
  const career = useMemo(() => (data.settings.hiddenModules.includes('carreira') ? null : careerReview(data, start, today)), [data, start, today]);
  const company = useMemo(() => weekCompany(data.people, r.start, r.end), [data.people, r.start, r.end]);
  // N18: quantas vezes começou com 2 minutos (só soma, nunca aparece como falha).
  const began = data.settings.hiddenModules.includes('destravar') ? 0 : startsBetween(data, r.start, r.end);
  const title = reviewTitle(start);
  const existing = data.journal.find((j) => j.tag === 'Revisão' && j.title === title);
  const [worked, setWorked] = useState('');
  const [didnt, setDidnt] = useState('');
  const [adjust, setAdjust] = useState('');
  // N13 pacote 3: bloco da Metamorfose (só com a edição Ativa, compromisso assinado).
  const meta = activeEdition(data);
  const [heavy, setHeavy] = useState('');
  const mHabits = useMemo(() => (meta ? metaHabits(data, meta, today) : []), [data, meta, today]);
  const mWeek = useMemo(() => (meta ? metaWeek(data, start, today) : null), [data, meta, start, today]);
  const [saved, setSaved] = useState(false);
  const inProgress = today >= start && today < r.end;
  /** Sugestão é de agora: só aparece na semana atual e na passada. */
  const recent = r.end >= addDays(today, -7);
  const routineSugs = sugs.filter((s) => s.area === 'rotina').length;
  const routinePct = r.routineScheduled ? Math.round((r.routineDone / r.routineScheduled) * 100) : null;

  function changeWeek(s: string) {
    setStart(s);
    setWorked('');
    setDidnt('');
    setAdjust('');
    setHeavy('');
    setSaved(false);
  }

  function saveReflection() {
    const parts = [
      worked.trim() && `O que funcionou:\n${worked.trim()}`,
      didnt.trim() && `O que não funcionou:\n${didnt.trim()}`,
      heavy.trim() && `O que está pesando:\n${heavy.trim()}`,
      adjust.trim() && `O que ajustar na próxima semana:\n${adjust.trim()}`,
    ].filter(Boolean);
    if (!parts.length) return;
    const summary = [routinePct !== null && `Rotina ${routinePct}%`, `gastos ${formatMoney(r.spent)}`, `${r.tasksDone} tarefa(s) concluída(s)`].filter(Boolean).join(' · ');
    const now = new Date().toISOString();
    const entry: JournalEntry = {
      id: existing?.id ?? uid(),
      createdAt: existing?.createdAt ?? now,
      title,
      summary,
      content: existing ? `${existing.content}\n\n${parts.join('\n\n')}` : parts.join('\n\n'),
      tag: 'Revisão',
      photos: existing?.photos ?? [],
      audios: existing?.audios ?? [],
      updatedAt: now,
    };
    update(upsert('journal', entry));
    setWorked('');
    setDidnt('');
    setHeavy('');
    setAdjust('');
    setSaved(true);
  }

  return (
    <>
      {/* E47 parte 2: a semana tem linha própria no topo, igual à do mês (tocar escolhe, deslizar troca). */}
      <PageHeader title="Evolução" tabs={tabs} actions={<WeekNav monday={start} onChange={changeWeek} badge={(w) => (data.journal.some((j) => j.tag === 'Revisão' && j.title === reviewTitle(w)) ? 'revisada' : null)} />} />
      <Cols>
      <ReviewCalendar week={start} today={today} onPick={changeWeek} />
      <div className="review-week-head">
        {start > today ? <Pill>Ainda não começou</Pill> : inProgress ? <Pill tone="green">Em andamento</Pill> : <Pill>Fechada</Pill>}
        {inProgress && <span className="muted small">Os números vão até hoje.</span>}
      </div>

      <section className="card">
        <div className="summary">
          <div className="summary-box">
            <span className="label">Rotina</span>
            <span className="value">{routinePct === null ? '—' : `${routinePct}%`}</span>
            <span className="muted small">{r.routineScheduled ? `${r.routineDone} de ${r.routineScheduled} feitos` : 'nada programado'}</span>
          </div>
          <div className="summary-box">
            <span className="label">Gastos</span>
            <Cabe className="value">{formatMoney(r.spent)}</Cabe>
            <span className="muted small">{formatMoney(r.paid)} pagos · {formatMoney(r.received)} entrou</span>
          </div>
          <div className="summary-box">
            <span className="label">Tarefas</span>
            <span className="value">{r.tasksDone}</span>
            <span className="muted small">concluída(s)</span>
          </div>
          <div className="summary-box">
            <span className="label">Diário</span>
            <span className="value">{r.journal.length}</span>
            <span className="muted small">registro(s)</span>
          </div>
        </div>
      </section>

      {facts.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>O que o app percebeu</h2>
            <span className="muted small">{facts.length}</span>
          </div>
          <ul className="list">
            {facts.map((f) => (
              <li key={f.id} className="row">
                <span className="sug-icon">
                  <Icon name={f.icon as IconName} size={18} />
                </span>
                <div className="row-body">
                  <span className="row-title">{f.text}</span>
                  <span className="row-meta">{f.sub}</span>
                </div>
              </li>
            ))}
          </ul>
          {sugs.length > 0 && recent && (
            <a className="know-link" href="#/voce/sugestoes">
              {sugs.length === 1 ? '1 sugestão' : `${sugs.length} sugestões`} esperando
              <Icon name="right" size={18} />
            </a>
          )}
        </section>
      )}

      <RitualChecks week={start} today={today} />

      <MoodWeek start={start} />

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h2>Corpo e mente</h2>
            <a className="link" href="#/nucleo/rituais">Abrir</a>
          </div>
          {r.routine.length === 0 && r.quitting.length === 0 ? (
            <Empty>Nenhum ritual ou hábito nesta semana.</Empty>
          ) : (
            <ul className="bars">
              {r.routine.map(({ habit: h, done, scheduled }) => {
                const pct = (done / scheduled) * 100;
                return (
                  <li key={h.id}>
                    <div className="bar-head">
                      <span>
                        {h.name} {pct < 50 && <Pill tone="orange">Atenção</Pill>}
                      </span>
                      <span className="muted tabular">
                        {done}/{scheduled}
                      </span>
                    </div>
                    <div className="bar">
                      <div style={{ width: `${pct}%`, background: h.color }} />
                    </div>
                  </li>
                );
              })}
              {data.settings.journeyUnlockedAt && r.attributes.length > 0 && (
                <li className="attr-week">
                  <span className="muted small">Atributos treinados</span>
                  <span className="attr-week-list">
                    {r.attributes.map((a) => (
                      <span key={a.code} className="pill">
                        <span className="attr-code" style={{ color: a.color }}>
                          {a.code}
                        </span>{' '}
                        +{a.points}
                      </span>
                    ))}
                  </span>
                </li>
              )}
              {r.quitting.map(({ habit: h, slips }) => (
                <li key={h.id} className="toggle-row">
                  <span>Sem {h.name.charAt(0).toLowerCase() + h.name.slice(1)}</span>
                  {slips ? <Pill tone="red">{slips} recaída(s)</Pill> : <Pill tone="green">Sem recaídas</Pill>}
                </li>
              ))}
            </ul>
          )}
        </section>

        {health && (
          <section className="card">
            <div className="card-head">
              <h2>Saúde</h2>
              <a className="link" href="#/saudereg">Abrir</a>
            </div>
            <dl className="detail-rows">
              {health.sleep && (
                <div>
                  <dt>Sono médio</dt>
                  <dd>
                    {fmtDuration(health.sleep.average)} <span className="muted small">· {health.sleep.nights === 1 ? '1 noite' : `${health.sleep.nights} noites`}</span>
                  </dd>
                </div>
              )}
              {health.water && (
                <div>
                  <dt>Dias na meta de água</dt>
                  <dd>{health.water.met} de {health.water.days}</dd>
                </div>
              )}
              {health.meds && (
                <div>
                  <dt>Dias com todos os remédios</dt>
                  <dd>{health.meds.full} de {health.meds.days}</dd>
                </div>
              )}
              {health.appts > 0 && (
                <div>
                  <dt>Consultas e exames feitos</dt>
                  <dd>{health.appts}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {r.routines.total > 0 && (
          <section className="card">
            <div className="card-head">
              <h2>Rotinas</h2>
              <a className="link" href="#/rotinas">Abrir</a>
            </div>
            <div className="toggle-row">
              <span>Blocos feitos</span>
              <strong className="tabular">
                {r.routines.done} de {r.routines.total}
              </strong>
            </div>
            <Progress pct={(r.routines.done / r.routines.total) * 100} />
            <ul className="list">
              {r.routines.never.length > 0 && (
                <li className="row">
                  <div className="row-body">
                    <span className="row-meta">Nunca pula</span>
                    <span className="row-title">{r.routines.never.map((x) => x.name).join(', ')}</span>
                  </div>
                  <Pill tone="green">Funciona</Pill>
                </li>
              )}
              {r.routines.mostSkipped && (
                <li className="row">
                  <div className="row-body">
                    <span className="row-meta">Mais pulado</span>
                    <span className="row-title">{r.routines.mostSkipped.name}</span>
                  </div>
                  <span className="muted small tabular">
                    {r.routines.mostSkipped.skipped} de {r.routines.mostSkipped.total}
                  </span>
                </li>
              )}
            </ul>
            <p className="muted small">Sem culpa: tempo livre não entra na conta. Se um bloco vive sendo pulado, talvez o horário é que não serve.</p>
            {/* M53.2: a pergunta mora em Rotinas › Semana (e no Início); aqui só o caminho, quando ele não está em "O que o app percebeu". */}
            {!facts.length && recent && routineSugs > 0 && (
              <a className="know-link" href="#/rotinas/semana">
                {routineSugs === 1 ? '1 sugestão' : `${routineSugs} sugestões`} para a sua rotina
                <Icon name="right" size={18} />
              </a>
            )}
          </section>
        )}

        <section className="card">
          <div className="card-head">
            <h2>Finanças</h2>
            <a className="link" href="#/financas">Abrir</a>
          </div>
          {r.byCategory.length === 0 ? (
            <Empty>Nenhum gasto nesta semana.</Empty>
          ) : (
            <>
              <p className="day-sub">Onde mais gastou</p>
              <ul className="list">
                {r.byCategory.slice(0, 3).map((c) => {
                  const cat = categoryOf(c.categoryId);
                  return (
                    <li key={c.categoryId} className="row">
                      <CategoryBadge icon={cat.icon} color={cat.color} size={34} />
                      <div className="row-body">
                        <span className="row-title">{cat.name}</span>
                      </div>
                      <span className="amount">{formatMoney(c.amount)}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {r.overdue.length > 0 && (
            <p className="risk-note">
              <Icon name="alert" size={16} /> {r.overdue.length} conta(s) vencida(s) em aberto.
            </p>
          )}
          {r.nextBills.length > 0 && (
            <>
              <p className="day-sub">Vencem na semana seguinte</p>
              <ul className="list">
                {r.nextBills.slice(0, 5).map((b) => (
                  <li key={b.key}>
                    <BillRow bill={b} today={today} categoryOf={categoryOf} onClick={() => go('financas')} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Agenda</h2>
            <a className="link" href="#/agenda">Abrir</a>
          </div>
          <dl className="detail-rows">
            <div>
              <dt>Compromissos na semana</dt>
              <dd>{r.events}</dd>
            </div>
            <div>
              <dt>Tarefas concluídas</dt>
              <dd>{r.tasksDone}</dd>
            </div>
            {began > 0 && (
              <div>
                <dt>Começos no Destravar</dt>
                <dd>{began}</dd>
              </div>
            )}
            <div>
              <dt>Tarefas atrasadas</dt>
              <dd className={r.tasksOverdue ? 'orange' : undefined}>{r.tasksOverdue}</dd>
            </div>
            <div>
              <dt>Compromissos na semana seguinte</dt>
              <dd>{r.nextEvents}</dd>
            </div>
          </dl>
        </section>

        {career && (
          <section className="card">
            <div className="card-head">
              <h2>Carreira</h2>
              <a className="link" href="#/carreira">Abrir</a>
            </div>
            <dl className="detail-rows">
              {career.meetings > 0 && (
                <div>
                  <dt>Reuniões na semana</dt>
                  <dd>{career.meetings}</dd>
                </div>
              )}
              {career.deliveries > 0 && (
                <div>
                  <dt>Entregas da semana feitas</dt>
                  <dd>{career.deliveriesDone} de {career.deliveries}</dd>
                </div>
              )}
              {career.late > 0 && (
                <div>
                  <dt>Entregas atrasadas</dt>
                  <dd className="orange">{career.late}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* N17.4: com quem você esteve (só com a lista de Pessoas; nunca como falha). */}
        {!data.settings.hiddenModules.includes('pessoas') && data.people.length > 0 && (
          <section className="card">
            <div className="card-head">
              <h2>Com quem você esteve esta semana?</h2>
              <a className="link" href="#/visitas">Abrir</a>
            </div>
            {company.length === 0 ? (
              <Empty>Nada marcado nesta semana. Esteve com alguém? Marque em Visitas com "Vi hoje" ou "Falei hoje".</Empty>
            ) : (
              <ul className="list">
                {company.map((c) => (
                  <li key={c.person.id} className="row">
                    <span className="person-av" aria-hidden="true">{avatarOf(c.person)}</span>
                    <div className="row-body">
                      <span className="row-title">{c.person.name}</span>
                      <span className="row-meta">{[c.seen && `viu ${c.seen === 1 ? '1 vez' : `${c.seen} vezes`}`, c.talked && `falou ${c.talked === 1 ? '1 vez' : `${c.talked} vezes`}`].filter(Boolean).join(' · ')}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {(r.care.total > 0 || r.saved.boxes.length > 0 || r.desafios.length > 0 || r.vouchers.length > 0) && (
          <section className="card">
            <div className="card-head">
              <h2>Autocuidado e dinheiro guardado</h2>
            </div>
            <dl className="detail-rows">
              {r.care.total > 0 && (
                <>
                  <div>
                    <dt>Meditação e respiração</dt>
                    <dd>{r.care.mindMinutes} min</dd>
                  </div>
                  <div>
                    <dt>Treinos</dt>
                    <dd>{r.care.workouts}</dd>
                  </div>
                  <div>
                    <dt>Alongamentos, yoga e caminhadas</dt>
                    <dd>{r.care.moves}</dd>
                  </div>
                </>
              )}
              {r.saved.boxes.length > 0 && (
                <div>
                  <dt>Guardado nas caixinhas</dt>
                  <dd className="green">{formatMoney(r.saved.deposited)}{r.saved.withdrawn > 0 ? ` (tirou ${formatMoney(r.saved.withdrawn)})` : ''}</dd>
                </div>
              )}
              {r.desafios.map((x) => (
                <div key={`dz-${x.nome}`}>
                  <dt>Desafio {x.nome}</dt>
                  <dd className={x.guardado >= 0 ? 'green' : undefined}>
                    {x.guardado >= 0 ? '+' : '−'}{formatMoney(Math.abs(x.guardado))}
                    {x.rendimento ? <span className="muted small"> · rendeu {formatMoney(x.rendimento)}</span> : null}
                  </dd>
                </div>
              ))}
              {r.vouchers.map((v) => (
                <div key={v.name}>
                  <dt>{v.name}: gasto na semana</dt>
                  <dd>
                    {formatMoney(v.spent)} <span className="muted small">· saldo {formatMoney(v.balance)}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {r.saved.boxes.length > 0 && (
              <p className="muted small" style={{ marginTop: 8 }}>
                {r.saved.boxes.map((b) => `${b.name}: ${b.amount >= 0 ? '+' : '−'}${formatMoney(Math.abs(b.amount))}`).join(' · ')}
              </p>
            )}
          </section>
        )}

        {study && (
          <section className="card">
            <div className="card-head">
              <h2>O que estudei</h2>
              <a className="link" href="#/estudos">Abrir</a>
            </div>
            <dl className="detail-rows">
              <div>
                <dt>Tópicos concluídos</dt>
                <dd>{study.topicsDone.length}</dd>
              </div>
              <div>
                <dt>Dias com anotação</dt>
                <dd>{study.noteDays}</dd>
              </div>
              {study.focusMinutes > 0 && (
                <div>
                  <dt>Tempo de foco</dt>
                  <dd>{formatMinutes(study.focusMinutes)}</dd>
                </div>
              )}
            </dl>
            {study.topicsDone.length > 0 && (
              <ul className="list">
                {study.topicsDone.slice(0, 6).map((t) => (
                  <li key={t.id} className="row">
                    <Icon name="check" size={16} />
                    <div className="row-body">
                      <span className="row-title">{t.name}</span>
                      <span className="row-meta">{t.cycle}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {study.cycles.map((c) => (
              <div key={c.id} className="review-study-cycle">
                <span className="small">
                  {c.name} · {c.done} de {c.total}
                </span>
                <Progress pct={c.pct} />
              </div>
            ))}
          </section>
        )}

        <section className="card">
          <div className="card-head">
            <h2>Diário da semana</h2>
            <a className="link" href="#/diario">Abrir</a>
          </div>
          {r.journal.length === 0 ? (
            <Empty>Nenhum registro nesta semana.</Empty>
          ) : (
            <ul className="list">
              {r.journal.map((j) => (
                <li key={j.id} className="row">
                  <div className="row-body">
                    <span className="row-title">{entryTitle(j)}</span>
                    <span className="row-meta">{formatDateTime(j.createdAt)}</span>
                  </div>
                  {j.tag && <Pill>{j.tag}</Pill>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {meta && mWeek && (
        <section className="card">
          <div className="card-head">
            <h2>Metamorfose {meta.year}</h2>
            <a className="link" href="#/eventos">
              Compromisso
            </a>
          </div>
          <ul className="list">
            <li className="row">
              <div className="row-body">
                <span className="row-title">Sono</span>
                <span className="row-meta">
                  {mWeek.nights} noite{mWeek.nights === 1 ? '' : 's'} registrada{mWeek.nights === 1 ? '' : 's'}
                </span>
              </div>
              <span className="tabular">{mWeek.sleepAvg === null ? '—' : `${fmtDuration(mWeek.sleepAvg)} de média`}</span>
            </li>
            <li className="row">
              <div className="row-body">
                <span className="row-title">Água</span>
                <span className="row-meta">dias com a meta batida</span>
              </div>
              <span className="tabular">
                {mWeek.waterDays} de {mWeek.days}
              </span>
            </li>
          </ul>
          {mHabits.length > 0 && (
            <>
              <p className="day-sub">Hábitos da Metamorfose</p>
              <ul className="list">
                {mHabits.map((h) => {
                  const w = r.routine.find((x) => x.habit.id === h.id);
                  return (
                    <li key={h.id} className="row">
                      <div className="row-body">
                        <span className="row-title">{h.name}</span>
                        <span className="row-meta">{w ? `${w.done} de ${w.scheduled} nesta semana` : 'nada programado nesta semana'}</span>
                      </div>
                      <button
                        type="button"
                        className="btn ghost small"
                        onClick={() => {
                          update(archiveHabit(h.id, today));
                          notify(`${h.name}: deixado ir`, 'O histórico fica em Arquivados.', { action: { label: 'Desfazer', fn: () => update(archiveHabit(h.id, null)) } });
                        }}
                      >
                        Deixar ir
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="muted small">Deixar ir também é ajuste, sem culpa. O que está pesando entra na reflexão abaixo.</p>
            </>
          )}
        </section>
      )}

      <section className="card raised">
        <div className="card-head">
          <h2>Reflexão</h2>
          {existing && <Pill tone="green">Salva no diário</Pill>}
        </div>
        <div className="form">
          <Field label="O que funcionou?">
            <textarea className="input" rows={2} value={worked} onChange={(e) => setWorked(e.target.value)} placeholder="Ex.: dormi no horário 4 dias" />
          </Field>
          <Field label="O que não funcionou?">
            <textarea className="input" rows={2} value={didnt} onChange={(e) => setDidnt(e.target.value)} placeholder="Ex.: gastei mais com delivery" />
          </Field>
          {meta && (
            <Field label="O que está pesando?">
              <textarea className="input" rows={2} value={heavy} onChange={(e) => setHeavy(e.target.value)} placeholder="Ex.: acordar cedo todo dia" />
            </Field>
          )}
          <Field label="O que ajustar na próxima semana?">
            <textarea className="input" rows={2} value={adjust} onChange={(e) => setAdjust(e.target.value)} placeholder="Ex.: preparar marmitas no domingo" />
          </Field>
          <button type="button" className="btn primary block" disabled={!worked.trim() && !didnt.trim() && !heavy.trim() && !adjust.trim()} onClick={saveReflection}>
            <Icon name="journal" size={18} /> {existing ? 'Acrescentar ao registro da revisão' : 'Salvar no diário'}
          </button>
          {saved && <p className="muted small center">Reflexão salva no diário com a etiqueta “Revisão”.</p>}
        </div>
      </section>
      </Cols>
    </>
  );
}

/** M76: conferência semanal dos rituais no automático ("ainda está firme?"). */
function RitualChecks({ week, today }: { week: string; today: string }) {
  const { data, update } = useStore();
  if (data.settings.hiddenModules.includes('nucleo')) return null;
  const items = weekChecks(data, week, today);
  if (!items.length) return null;
  const open = checkOpen(week, today);
  const left = items.filter((i) => i.answer === null).length;
  return (
    <section className="card raised">
      <div className="card-head">
        <h2>Rituais no automático</h2>
        {open && <Pill tone={left ? 'orange' : 'green'}>{left ? `${left} a conferir` : 'Conferidos'}</Pill>}
      </div>
      <p className="muted small">{open ? 'Ainda está firme?' : `A conferência desta semana abre no domingo, ${short(addDays(week, 6))}. Até lá, contam como feitos.`}</p>
      <ul className="list">
        {items.map(({ habit: h, answer }) => (
          <li key={h.id} className="ritual-check">
            <span className="row-title">{h.name}</span>
            {answer === 'perdi' ? (
              <span className="row-meta">Perdi o ritmo · voltou a ser hábito de marcar</span>
            ) : (
              open && (
                <div className="chips wrap" role="group" aria-label={`${h.name}: ainda está firme?`}>
                  {RITUAL_ANSWERS.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      className={`chip-btn${answer === a.id ? ' on' : ''}`}
                      aria-pressed={answer === a.id}
                      onClick={async () => {
                        if (a.id === 'perdi' && !(await ask(`Voltar a marcar "${h.name}" todo dia?`, { text: 'A contagem para virar ritual recomeça. O histórico fica.', yes: 'Voltar a marcar', safe: true }))) return;
                        update(answerCheck(h.id, week, a.id, today));
                        if (a.id === 'perdi') notify(`${h.name} voltou para Construindo`, 'Sem culpa: hoje já dá para marcar.');
                      }}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              )
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * M44: calendário do mês no topo da Revisão. Verde = dia com registro no Diário; cada linha é uma semana
 * e tocar nela escolhe a semana da revisão. Embaixo, dias escritos no mês, sequência e recorde.
 */
function ReviewCalendar({ week, today, onPick }: { week: string; today: string; onPick: (monday: string) => void }) {
  const { data } = useStore();
  const [month, setMonth] = useState(() => {
    const end = addDays(week, 6);
    return (today >= week && today <= end ? today : week).slice(0, 7);
  });
  // A semana mudou pela linha do topo: o calendário vai para o mês dela.
  useEffect(() => {
    if (!monthWeeks(month).includes(week)) setMonth((today >= week && today <= addDays(week, 6) ? today : week).slice(0, 7));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week]);
  const days = useMemo(() => writtenDays(data.journal), [data.journal]);
  const inMonth = [...days].filter((d) => d.startsWith(month)).length;
  function changeMonth(n: number) {
    goMonth(addMonths(month, n));
  }
  function goMonth(m: string) {
    setMonth(m);
    const weeks = monthWeeks(m);
    onPick(m === today.slice(0, 7) ? weekStart(today) : weeks.find((w) => w.slice(0, 7) === m) ?? weeks[0]);
  }
  // E45: deslizar o calendário para o lado troca o mês.
  const calRef = useSwipeMonth(() => changeMonth(-1), () => changeMonth(1));
  return (
    <section className="card raised review-cal" ref={calRef}>
      <MonthNav label={formatMonth(month)} onPrev={() => changeMonth(-1)} onNext={() => changeMonth(1)} pick={{ month, onPick: goMonth, badge: (m) => { const n = [...days].filter((d) => d.startsWith(m)).length; return n ? `${n} ${n === 1 ? 'dia' : 'dias'}` : null; } }} />
      <div className="rc-row rc-head" aria-hidden="true">
        {'STQQSSD'.split('').map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
      <div className="rc-weeks">
        {monthWeeks(month).map((w) => (
          <button key={w} type="button" className={`rc-row rc-week${w === week ? ' on' : ''}`} aria-pressed={w === week} aria-label={`Semana de ${formatDate(w, { day: '2-digit', month: 'short' })}`} onClick={() => onPick(w)}>
            {weekDays(w).map((d) => {
              const out = !d.startsWith(month);
              const cls = out ? ' out' : `${days.has(d) ? ' wrote' : ''}${d === today ? ' today' : ''}${d > today ? ' fut' : ''}`;
              return (
                <span key={d} className={`rc-day${cls}`}>
                  {Number(d.slice(8))}
                </span>
              );
            })}
          </button>
        ))}
      </div>
      <div className="rc-legend">
        <span>
          <i className="wrote" /> Escreveu no diário
        </span>
        <span>
          <i className="sel" /> Semana da revisão
        </span>
      </div>
      <div className="rc-nums">
        <span>
          <strong>{inMonth}</strong> {inMonth === 1 ? 'dia escrito' : 'dias escritos'}
        </span>
        <span>
          <strong>{currentStreak(days, today)}</strong> seguidos
        </span>
        <span>
          <strong>{bestStreak(days)}</strong> recorde
        </span>
      </div>
    </section>
  );
}
