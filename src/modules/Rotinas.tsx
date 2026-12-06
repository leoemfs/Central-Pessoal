import { useEffect, useState } from 'react';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import { go, useSubAction } from '../router';
import type { AppData, BlockMark, DayModel, Habit, RoutineBlock } from '../types';
import { formatLongDate, todayISO, uid, WEEKDAYS } from '../utils';
import { Empty, Field, Icon, notify, PageHeader, Pill, Segmented, Sheet } from '../ui';
import { LINK_OPTIONS } from '../practices';
import { cleanDays } from '../habits';
import { HabitCheck, qtyText } from './Habitos';
import {
  blockAction, blockTime, dayCount, isFreeBlock, markBlock, markOf,
  BLOCK_COLORS, blocksFor, currentBlock, daysOf, deleteModel, FREE_ID, habitsDuringDay, isSkipped, LINK_KINDS, modelFor, modelIdFor, saveModel,
  setToday, setWeekDay, skipDay, sortBlocks, toMin, fromMin,
} from '../rotinas';

type Tab = 'hoje' | 'semana' | 'modelos';
const nBlocks = (n: number) => `${n} ${n === 1 ? 'bloco' : 'blocos'}`;
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // segunda primeiro
const FULL_DAY = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const minText = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);

const nowMinutes = () => {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
};

/** Minuto atual, atualizado a cada 30 s (para o "agora"). */
function useNow(): number {
  const [n, setN] = useState(nowMinutes);
  useEffect(() => {
    const t = window.setInterval(() => setN(nowMinutes()), 30000);
    return () => window.clearInterval(t);
  }, []);
  return n;
}

/** Texto da ligação de um bloco ("Prática: Meditação", "Lista: Filmes"…). */
export function blockLinkLabel(link: string, data: AppData): string {
  if (!link) return 'Livre';
  if (link === 'estudos') return 'Estudos';
  if (link === 'sono') return 'Sono';
  const [kind, ...rest] = link.split(':');
  const val = rest.join(':');
  if (kind === 'pratica') return `Prática: ${LINK_OPTIONS.find((o) => o.value === val.split(':')[0])?.label ?? val}`;
  if (kind === 'habito') return `Hábito: ${data.habits.find((h) => h.id === val)?.name ?? 'apagado'}`;
  if (kind === 'lista') return `Lista: ${data.lists.find((l) => l.id === val)?.name ?? 'apagada'}`;
  return 'Livre';
}

export function RotinasPage({ route }: ViewProps) {
  const [tab, setTab] = useState<Tab>('hoje');
  const [editing, setEditing] = useState<DayModel | null>(null);
  const newModel = (): DayModel => ({ id: uid(), name: '', color: BLOCK_COLORS[1], base: false, blocks: [], hideHabits: [] });
  useSubAction(route, 'rotinas', {
    novo: () => setEditing(newModel()),
    semana: () => setTab('semana'),
    modelos: () => setTab('modelos'),
  });
  return (
    <>
      <PageHeader
        title="Rotinas"
        tabs={
          <Segmented
            label="Seção"
            swipe
            value={tab}
            onChange={setTab}
            options={[
              { value: 'hoje', label: 'Hoje' },
              { value: 'semana', label: 'Semana' },
              { value: 'modelos', label: 'Modelos' },
            ]}
          />
        }
      />
      {tab === 'hoje' ? <TodayTab onEdit={setEditing} /> : tab === 'semana' ? <WeekTab /> : <ModelsTab onEdit={setEditing} onNew={() => setEditing(newModel())} />}
      {editing && <ModelSheet model={editing} onClose={() => setEditing(null)} />}
    </>
  );
}

// ── Hoje ─────────────────────────────────────────────────────────────────────

function TodayTab({ onEdit }: { onEdit: (m: DayModel) => void }) {
  const { data, update } = useStore();
  const today = todayISO();
  const now = useNow();
  const [pick, setPick] = useState(false);
  const r = data.rotinas;
  const model = modelFor(r, today);
  const skipped = isSkipped(r, today);
  const blocks = blocksFor(r, today);
  const cur = currentBlock(blocks, now);
  const during = habitsDuringDay(data.habits, r, today);
  const changed = today in r.overrides;
  const count = dayCount(r, today);
  const [open, setOpen] = useState<RoutineBlock | null>(null);

  return (
    <>
      <section className="card raised">
        <div className="toggle-row">
          <div>
            <strong>{model ? model.name : 'Sem modelo hoje'}</strong>
            <span className="muted small">
              {formatLongDate(today)}
              {changed ? ' · trocado só hoje' : ''}
            </span>
          </div>
          {model && <span className="dot" style={{ background: model.color }} />}
        </div>
        {skipped ? (
          <>
            <p className="muted small">Rotina de hoje pulada. Nada foi adiado: amanhã começa do modelo normal.</p>
            <div className="btn-row">
              <button type="button" className="btn small" onClick={() => update(skipDay(today, false))}>
                Desfazer
              </button>
            </div>
          </>
        ) : (
          <div className="btn-row">
            <button type="button" className="btn small" onClick={() => setPick(true)}>
              <Icon name="repeat" size={14} /> Trocar o de hoje
            </button>
            {blocks.length > 0 && (
              <button
                type="button"
                className="btn small ghost"
                onClick={() => {
                  update(skipDay(today, true));
                  notify('Hoje pulado', 'Sem culpa e sem adiar: amanhã começa limpo.');
                }}
              >
                Pular hoje
              </button>
            )}
          </div>
        )}
      </section>

      {during.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Durante o dia</h2>
            <span className="muted small">sem horário</span>
          </div>
          <ul className="list">
            {during.map((h) => (
              <DuringRow key={h.id} h={h} today={today} />
            ))}
          </ul>
        </section>
      )}

      {!skipped &&
        (blocks.length === 0 ? (
          <section className="card">
            <Empty>
              {model?.id === FREE_ID
                ? 'Dia livre: sem blocos e sem cobrança.'
                : model
                  ? 'Este modelo ainda não tem blocos.'
                  : 'Nenhum modelo para hoje. Toque em "Trocar o de hoje" ou escolha um modelo para cada dia na aba Semana.'}
            </Empty>
            {model && model.id !== FREE_ID && (
              <div className="btn-row">
                <button type="button" className="btn small" onClick={() => onEdit(model)}>
                  Montar os blocos
                </button>
              </div>
            )}
          </section>
        ) : (
          <section className="card">
            <div className="card-head">
              <h2>Blocos de hoje</h2>
              <span className="muted small">{count.total ? `${count.done} de ${count.total} feitos` : nBlocks(blocks.length)}</span>
            </div>
            <ul className="list routine-line">
              {blocks.map((b) => {
                const isNow = cur?.id === b.id && cur.from === b.from;
                const mark = markOf(r, today, b.id);
                const past = !isNow && toMin(b.end) <= now && toMin(b.end) > toMin(b.start);
                return (
                  <li key={`${b.from}-${b.id}`} className={`row routine-block${isNow ? ' now' : ''}${past && !mark ? ' past' : ''}${mark ? ` is-${mark}` : ''}`} style={{ borderLeftColor: b.color }}>
                    <span className="tabular routine-time">
                      {b.start}
                      <span className="muted small">{b.end}</span>
                    </span>
                    <button type="button" className="row-body routine-open" onClick={() => setOpen(b)} aria-label={`${b.name}: opções`}>
                      <span className="row-title">{b.name}</span>
                      <span className="row-meta">
                        {mark === 'feito' ? '✓ Feito · ' : mark === 'pulei' ? 'Pulei · ' : ''}
                        {blockLinkLabel(b.link, data)}
                      </span>
                      {isNow && !mark && (
                        <span className="routine-now-tag">
                          <Pill tone="green">Agora</Pill>
                        </span>
                      )}
                    </button>
                    {isNow && !mark && blockAction(b).to ? (
                      <BlockButton b={b} day={today} />
                    ) : (
                      <button
                        type="button"
                        className={`routine-check${mark === 'feito' ? ' on' : ''}`}
                        aria-pressed={mark === 'feito'}
                        aria-label={mark === 'feito' ? `Desfazer feito: ${b.name}` : `Feito: ${b.name}`}
                        onClick={() => update(markBlock(today, b, mark === 'feito' ? undefined : 'feito'))}
                      >
                        <Icon name="check" size={16} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

      {open && (
        <Sheet title={open.name} onClose={() => setOpen(null)}>
          <p className="muted small">
            <span className="tabular">
              {open.start} a {open.end}
            </span>{' '}
            · {blockLinkLabel(open.link, data)}
            {isFreeBlock(open) ? ' · tempo livre nunca é falha' : ''}
          </p>
          <div className="btn-row" onClick={() => setOpen(null)}>
            {!markOf(r, today, open.id) && <BlockButton b={open} day={today} />}
            <MarkButtons b={open} day={today} mark={markOf(r, today, open.id)} />
          </div>
        </Sheet>
      )}

      {pick && (
        <Sheet title="Trocar o modelo de hoje" onClose={() => setPick(false)}>
          <p className="muted small">Vale só para hoje. Amanhã volta ao modelo da semana.</p>
          <ul className="list">
            {[...r.models.filter((m) => !m.base), null].map((m) => {
              const id = m?.id ?? '';
              const on = modelIdFor(r, today) === id;
              return (
                <li key={id || 'nenhum'}>
                  <button
                    type="button"
                    className="row"
                    aria-pressed={on}
                    onClick={() => {
                      update(setToday(today, id));
                      setPick(false);
                    }}
                  >
                    <span className="dot" style={{ background: m?.color ?? 'transparent' }} />
                    <div className="row-body">
                      <span className="row-title">{m ? m.name : 'Sem rotina hoje'}</span>
                      {m && <span className="row-meta">{m.blocks.length ? nBlocks(m.blocks.length) : 'sem blocos'}</span>}
                    </div>
                    {on && <Icon name="check" size={18} />}
                  </button>
                </li>
              );
            })}
          </ul>
        </Sheet>
      )}
    </>
  );
}

function DuringRow({ h, today }: { h: Habit; today: string }) {
  if (h.kind === 'abandonar') {
    return (
      <li className="row">
        <span className="dot" style={{ background: h.color }} />
        <div className="row-body">
          <span className="row-title">{h.name}</span>
          <span className="row-meta">dia sem</span>
        </div>
        <Pill tone="green">{cleanDays(h, today)} dias</Pill>
      </li>
    );
  }
  return (
    <li className="row">
      <HabitCheck h={h} day={today} />
      <div className="row-body">
        <span className="row-title">{h.name}</span>
        {qtyText(h, today) && <span className="row-meta tabular">{qtyText(h, today)}</span>}
      </div>
    </li>
  );
}

/** M54.2: o botão da ferramenta do bloco (Começar, Abrir lista ou Marcar). Marcar = feito ✓. */
export function BlockButton({ b, day, primary = true }: { b: RoutineBlock; day: string; primary?: boolean }) {
  const { update } = useStore();
  const a = blockAction(b);
  const cls = `btn small${primary ? ' primary' : ''}`;
  if (a.to)
    return (
      <button type="button" className={cls} onClick={() => go(a.to)} aria-label={`${a.label}: ${b.name}`}>
        <Icon name="right" size={14} /> {a.label}
      </button>
    );
  return (
    <button type="button" className={cls} onClick={() => update(markBlock(day, b, 'feito'))} aria-label={`Marcar feito: ${b.name}`}>
      <Icon name="check" size={14} /> {a.label}
    </button>
  );
}

/** Feito ✓ e Pulei (Pulei não aparece em bloco livre: tempo livre nunca é falha). Marcado: mostra a situação e Desfazer. */
function MarkButtons({ b, day, mark }: { b: RoutineBlock; day: string; mark: BlockMark | undefined }) {
  const { update } = useStore();
  if (mark)
    return (
      <>
        <Pill tone={mark === 'feito' ? 'green' : 'gray'}>{mark === 'feito' ? '✓ Feito' : 'Pulei'}</Pill>
        <button type="button" className="btn small ghost" onClick={() => update(markBlock(day, b, undefined))}>
          Desfazer
        </button>
      </>
    );
  return (
    <>
      {blockAction(b).to && (
        <button type="button" className="btn small" onClick={() => update(markBlock(day, b, 'feito'))} aria-label={`Feito: ${b.name}`}>
          <Icon name="check" size={14} /> Feito
        </button>
      )}
      {!isFreeBlock(b) && (
        <button type="button" className="btn small ghost" onClick={() => update(markBlock(day, b, 'pulei'))} aria-label={`Pulei: ${b.name}`}>
          Pulei
        </button>
      )}
    </>
  );
}

/** M54.2: cartão especial do Início. Sem rotina no dia (sem modelo, dia livre ou pulado), some. */
export function RoutineHomeCard() {
  const { data } = useStore();
  const today = todayISO();
  const now = useNow();
  const r = data.rotinas;
  const blocks = blocksFor(r, today);
  if (!blocks.length) return null;
  const cur = currentBlock(blocks, now);
  const next = blocks.find((b) => toMin(b.start) > now && b !== cur);
  const model = modelFor(r, today);
  const count = dayCount(r, today);
  const mark = cur && markOf(r, today, cur.id);
  const t = cur && blockTime(cur, now);
  const color = cur?.color ?? next?.color ?? model?.color ?? '#94a3b8';
  return (
    <section className="card raised routine-hero" style={{ ['--block' as string]: color }} aria-label="Rotina de agora">
      <div className="card-head">
        <h2>{cur ? 'Agora' : next ? 'Próximo bloco' : 'Rotina de hoje'}</h2>
        <a className="link" href="#/rotinas">
          {model ? model.name : 'Ver o dia'}
        </a>
      </div>
      {cur && t ? (
        <>
          <p className="routine-hero-time tabular">
            {cur.start} a {cur.end}
          </p>
          <p className="routine-hero-name">{cur.name}</p>
          <div className="routine-bar" role="progressbar" aria-label="Tempo do bloco" aria-valuenow={Math.round(t.pct)} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${t.pct}%` }} />
          </div>
          <p className="muted small">Faltam {minText(t.left)}</p>
          <div className="btn-row">
            {!mark && <BlockButton b={cur} day={today} />}
            <MarkButtons b={cur} day={today} mark={mark} />
          </div>
        </>
      ) : next ? (
        <>
          <p className="routine-hero-time tabular">
            {next.start} a {next.end}
          </p>
          <p className="routine-hero-name">{next.name}</p>
          <p className="muted small">Começa em {minText(toMin(next.start) - now)}. Até lá, tempo livre.</p>
        </>
      ) : (
        <p className="muted small">
          Blocos de hoje encerrados
          {count.total ? ` · ${count.done} de ${count.total} feitos, sem culpa` : ''}.
        </p>
      )}
      {cur && next && (
        <p className="routine-next small">
          <span className="dot" style={{ background: next.color }} /> Depois: <span className="tabular">{next.start}</span> · {next.name}
        </p>
      )}
    </section>
  );
}

/** M54.1: cartão compacto da rotina na casa do Núcleo (começa oculto; liga em ⋮ › Personalizar cartões). M54.2: mesmo botão do Início. */
export function RoutineNowCard() {
  const { data } = useStore();
  const today = todayISO();
  const now = useNow();
  const blocks = blocksFor(data.rotinas, today);
  if (!blocks.length) return null;
  const cur = currentBlock(blocks, now);
  const next = blocks.find((b) => toMin(b.start) > now && b !== cur);
  const model = modelFor(data.rotinas, today);
  const mark = cur && markOf(data.rotinas, today, cur.id);
  return (
    <section className="card">
      <div className="card-head">
        <h2>Rotina{model ? `: ${model.name}` : ''}</h2>
        <a className="link" href="#/rotinas">
          Ver o dia
        </a>
      </div>
      {cur ? (
        <div className="toggle-row">
          <p>
            <span className="tabular">
              {cur.start} a {cur.end}
            </span>{' '}
            · <strong>{cur.name}</strong>
          </p>
          {mark ? <Pill tone={mark === 'feito' ? 'green' : 'gray'}>{mark === 'feito' ? '✓ Feito' : 'Pulei'}</Pill> : <BlockButton b={cur} day={today} primary={false} />}
        </div>
      ) : (
        <p className="muted small">Nenhum bloco agora.</p>
      )}
      {next && (
        <p className="muted small">
          Depois: {next.start} · {next.name}
        </p>
      )}
    </section>
  );
}

// ── Semana ───────────────────────────────────────────────────────────────────

function WeekTab() {
  const { data, update } = useStore();
  const r = data.rotinas;
  const models = r.models.filter((m) => !m.base);
  const base = r.models.find((m) => m.base);
  return (
    <>
      <section className="card">
        <div className="card-head">
          <h2>Modelo de cada dia</h2>
        </div>
        <ul className="list">
          {WEEK_ORDER.map((wd) => (
            <li key={wd} className="row">
              <div className="row-body">
                <span className="row-title">{FULL_DAY[wd]}</span>
              </div>
              <select className="input" aria-label={`Modelo de ${FULL_DAY[wd]}`} value={r.week[wd] ?? ''} onChange={(e) => update(setWeekDay(wd, e.target.value))} style={{ maxWidth: '55%' }}>
                <option value="">Sem rotina</option>
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      </section>
      {base && (
        <p className="muted small">
          Os blocos de <strong>{base.name}</strong> ({base.blocks.length}) entram em todo dia com rotina.
        </p>
      )}
    </>
  );
}

// ── Modelos ──────────────────────────────────────────────────────────────────

function ModelsTab({ onEdit, onNew }: { onEdit: (m: DayModel) => void; onNew: () => void }) {
  const { data } = useStore();
  const r = data.rotinas;
  const daysText = (m: DayModel) => {
    if (m.base) return 'Entra em todo dia com rotina';
    const d = daysOf(r, m.id);
    return d.length ? WEEK_ORDER.filter((x) => d.includes(x)).map((x) => WEEKDAYS[x]).join(', ') : 'Nenhum dia da semana';
  };
  return (
    <>
      <div className="section-head">
        <h2 className="section-title">Modelos de dia</h2>
        <button type="button" className="link" onClick={onNew}>
          + Novo modelo
        </button>
      </div>
      {r.models.length === 0 ? (
        <section className="card">
          <Empty>Crie tipos de dia (estudos, cozinhar, relaxar…) com blocos de horário.</Empty>
        </section>
      ) : (
        <section className="card">
          <ul className="list">
            {r.models.map((m) => (
              <li key={m.id}>
                <button type="button" className="row" onClick={() => onEdit(m)}>
                  <span className="dot" style={{ background: m.color }} />
                  <div className="row-body">
                    <span className="row-title">{m.name}</span>
                    <span className="row-meta">
                      {m.id === FREE_ID ? 'Sem blocos e sem cobrança' : nBlocks(m.blocks.length)} · {daysText(m)}
                    </span>
                  </div>
                  <Icon name="right" size={16} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function ModelSheet({ model, onClose }: { model: DayModel; onClose: () => void }) {
  const { data, update } = useStore();
  const isNew = !data.rotinas.models.some((m) => m.id === model.id);
  const [draft, setDraft] = useState<DayModel>(model);
  const [block, setBlock] = useState<RoutineBlock | null>(null);
  const [error, setError] = useState('');
  const habits = data.habits.filter((h) => !h.archivedAt && !h.time);
  const free = draft.id === FREE_ID;

  function save() {
    if (!draft.name.trim()) return setError('Dê um nome ao modelo.');
    update(saveModel({ ...draft, name: draft.name.trim(), blocks: sortBlocks(draft.blocks) }));
    onClose();
  }
  function copy() {
    const id = uid();
    update(saveModel({ ...draft, id, base: false, name: `${draft.name.trim() || 'Modelo'} (cópia)`, blocks: draft.blocks.map((b) => ({ ...b, id: uid() })) }));
    notify('Modelo copiado', 'Troque o que for diferente, como o bloco das 18:30.');
    onClose();
  }
  function del() {
    if (!window.confirm(`Apagar o modelo "${draft.name}"? Os dias que usavam ficam sem rotina.`)) return;
    update(deleteModel(draft.id));
    onClose();
  }
  const newBlock = (): RoutineBlock => {
    const last = sortBlocks(draft.blocks).at(-1);
    const start = last ? last.end : '18:00';
    return { id: uid(), start, end: fromMin(toMin(start) + 30), name: '', link: '', color: BLOCK_COLORS[5] };
  };

  return (
    <Sheet
      title={isNew ? 'Novo modelo de dia' : draft.name || 'Modelo'}
      onClose={onClose}
      footer={
        <>
          {!isNew && !draft.base && (
            <button type="button" className="btn ghost" onClick={copy}>
              Copiar
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            Salvar
          </button>
        </>
      }
    >
      <Field label="Nome">
        <input className="input" value={draft.name} placeholder="Ex.: Dia de cozinhar" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
      </Field>
      <div className="field">
        <span className="field-label">Cor</span>
        <div className="swatches" role="radiogroup" aria-label="Cor">
          {BLOCK_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={draft.color === c} aria-label={`Cor ${c}`} className={`swatch${draft.color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setDraft({ ...draft, color: c })}>
              {draft.color === c && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>

      {free ? (
        <p className="muted small">Dia livre não tem blocos: serve para folga, feriado ou dia ruim, sem quebrar nada.</p>
      ) : (
        <>
          <div className="section-head">
            <h2 className="section-title">Blocos</h2>
            <button type="button" className="link" onClick={() => setBlock(newBlock())}>
              + Bloco
            </button>
          </div>
          {draft.blocks.length === 0 ? (
            <p className="muted small">Nenhum bloco ainda.</p>
          ) : (
            <ul className="list">
              {sortBlocks(draft.blocks).map((b) => (
                <li key={b.id}>
                  <button type="button" className="row routine-block" style={{ borderLeftColor: b.color }} onClick={() => setBlock(b)}>
                    <span className="tabular routine-time">
                      {b.start}
                      <span className="muted small">{b.end}</span>
                    </span>
                    <div className="row-body">
                      <span className="row-title">{b.name}</span>
                      <span className="row-meta">{blockLinkLabel(b.link, data)}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {!draft.base && !free && habits.length > 0 && (
        <>
          <h2 className="section-title">Hábitos em "Durante o dia"</h2>
          <ul className="list">
            {habits.map((h) => {
              const on = !draft.hideHabits.includes(h.id);
              return (
                <li key={h.id} className="toggle-row">
                  <span>{h.name}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    aria-label={`Mostrar ${h.name}`}
                    className={`switch${on ? ' on' : ''}`}
                    onClick={() => setDraft({ ...draft, hideHabits: on ? [...draft.hideHabits, h.id] : draft.hideHabits.filter((x) => x !== h.id) })}
                  >
                    <span />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {error && <p className="error">{error}</p>}
      {!isNew && (
        <button type="button" className="btn danger ghost" onClick={del}>
          Apagar modelo
        </button>
      )}

      {block && (
        <BlockSheet
          block={block}
          onClose={() => setBlock(null)}
          onSave={(b) => setDraft({ ...draft, blocks: draft.blocks.some((x) => x.id === b.id) ? draft.blocks.map((x) => (x.id === b.id ? b : x)) : [...draft.blocks, b] })}
          onDelete={() => setDraft({ ...draft, blocks: draft.blocks.filter((x) => x.id !== block.id) })}
        />
      )}
    </Sheet>
  );
}

function BlockSheet({ block, onClose, onSave, onDelete }: { block: RoutineBlock; onClose: () => void; onSave: (b: RoutineBlock) => void; onDelete: () => void }) {
  const { data } = useStore();
  const [b, setB] = useState(block);
  const [error, setError] = useState('');
  const kind = b.link.split(':')[0];
  const val = b.link.split(':').slice(1).join(':');
  const habits = data.habits.filter((h) => !h.archivedAt && h.kind !== 'abandonar');
  const practices = LINK_OPTIONS.filter((o) => o.value);

  function setKind(k: string) {
    const first = k === 'pratica' ? practices[0].value : k === 'habito' ? habits[0]?.id : k === 'lista' ? data.lists[0]?.id : '';
    setB({ ...b, link: k === 'pratica' || k === 'habito' || k === 'lista' ? `${k}:${first ?? ''}` : k });
  }
  function save() {
    if (!b.name.trim()) return setError('Dê um nome ao bloco.');
    if (b.start === b.end) return setError('O fim precisa ser diferente do começo.');
    if (b.link.endsWith(':')) return setError('Escolha a ligação ou deixe como Livre.');
    onSave({ ...b, name: b.name.trim() });
    onClose();
  }
  const sub =
    kind === 'pratica' ? practices.map((o) => ({ value: o.value, label: o.label })) : kind === 'habito' ? habits.map((h) => ({ value: h.id, label: h.name })) : kind === 'lista' ? data.lists.map((l) => ({ value: l.id, label: l.name })) : null;

  return (
    <Sheet
      title={block.name ? 'Editar bloco' : 'Novo bloco'}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary" onClick={save}>
          Pronto
        </button>
      }
    >
      <Field label="Nome">
        <input className="input" value={b.name} placeholder="Ex.: Alongamento" onChange={(e) => setB({ ...b, name: e.target.value })} />
      </Field>
      <div className="grid-2">
        <Field label="Começa">
          <input type="time" className="input" value={b.start} onChange={(e) => setB({ ...b, start: e.target.value || b.start })} />
        </Field>
        <Field label="Termina">
          <input type="time" className="input" value={b.end} onChange={(e) => setB({ ...b, end: e.target.value || b.end })} />
        </Field>
      </div>
      <Field label="Ligação">
        <select className="input" value={kind} onChange={(e) => setKind(e.target.value)}>
          {LINK_KINDS.map((k) => (
            <option key={k.value} value={k.value}>
              {k.label}
            </option>
          ))}
        </select>
      </Field>
      {sub && (
        <Field label={kind === 'pratica' ? 'Qual prática' : kind === 'habito' ? 'Qual hábito' : 'Qual lista'}>
          {sub.length ? (
            <select className="input" value={val} onChange={(e) => setB({ ...b, link: `${kind}:${e.target.value}` })}>
              {sub.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ) : (
            <p className="muted small">Nada para ligar ainda.</p>
          )}
        </Field>
      )}
      {!b.link && <p className="muted small">Bloco livre conta como descanso: não existe falha em tempo livre.</p>}
      <div className="field">
        <span className="field-label">Cor</span>
        <div className="swatches" role="radiogroup" aria-label="Cor do bloco">
          {BLOCK_COLORS.map((c) => (
            <button key={c} type="button" role="radio" aria-checked={b.color === c} aria-label={`Cor ${c}`} className={`swatch${b.color === c ? ' on' : ''}`} style={{ background: c }} onClick={() => setB({ ...b, color: c })}>
              {b.color === c && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
      {block.name && (
        <button
          type="button"
          className="btn danger ghost"
          onClick={() => {
            onDelete();
            onClose();
          }}
        >
          Apagar bloco
        </button>
      )}
    </Sheet>
  );
}
