import { useEffect, useState } from 'react';
import type { ViewProps } from '../App';
import { useStore } from '../store';
import { go, useSubAction } from '../router';
import type { AppData, BlockMark, DayModel, Habit, NightOption, RoutineBlock } from '../types';
import { formatLongDate, todayISO, uid, WEEKDAYS } from '../utils';
import { Empty, Field, Icon, notify, PageHeader, Pill, RemindToggle, Segmented, Sheet, type IconName } from '../ui';
import { LINK_OPTIONS } from '../practices';
import { cleanDays } from '../habits';
import { HABIT_COLORS, HabitCheck, qtyText } from './Habitos';
import { habitFromSpec } from '../profile';
import { newList } from '../lists';
import { upsert } from '../actions';
import {
  blockAction, blockTime, dayCount, isFreeBlock, markBlock, markOf,
  activeHabits, BLOCK_COLORS, blocksFor, currentBlock, daysOf, deleteModel, FREE_ID, habitsDuringDay, isSkipped, LINK_KINDS, modelFor, modelIdFor, saveModel,
  setToday, setWeekDay, skipDay, sortBlocks, toMin, fromMin,
  askNight, chooseNight, dayOver, daySummary, nightFor, nightPending, nightSummary, NIGHT_AT,
  adjustBlock, adjustPieces, conflictsFor, dayLine, outsideFor, outsideSoon, piecesText, unadjustBlock, type Conflict, type DayBlock, type OutsideBlock,
  blockWhen, dayMoved, isAnytime, pushRest, pushTargets, resetDay,
  anchorChoices, endLight, isAnchor, isOptional, lightDaysLeft, lightOn, setAnchors,
} from '../rotinas';
import type { BlockFlex, BlockGen } from '../types';
import { canEvent, generates, genLabel } from '../rotinaAgenda';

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
  const newModel = (): DayModel => ({ id: uid(), name: '', color: BLOCK_COLORS[1], base: false, blocks: [], hideHabits: [], nights: [], nightAt: NIGHT_AT });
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
  const [open, setOpen] = useState<DayBlock | null>(null);
  // M54.5: blocos de fora (Agenda, Saúde, Carreira) e conflitos com Ajustar.
  const outside = skipped || model?.id === FREE_ID ? [] : outsideFor(data, today);
  const conflicts = conflictsFor(blocks, outside, r.marks[today]);
  const line = dayLine(blocks, outside);
  const [nightPick, setNightPick] = useState(false);
  const night = nightFor(r, today);
  const pending = nightPending(r, today);
  const over = dayOver(r, today, now);
  // Ajustes do M54: Empurrar tudo e blocos "quando der".
  const [pushing, setPushing] = useState(false);
  const toPush = pushTargets(r, today, now);
  const moved = dayMoved(r, today);
  const anytime = blocks.filter(isAnytime);
  // Ajustes do M54: começo leve (2 primeiras semanas).
  const [anchoring, setAnchoring] = useState(false);
  const light = !skipped && model?.id !== FREE_ID && lightOn(r, today) && anchorChoices(r).length > 0;
  const tag = (b: RoutineBlock) => (isOptional(r, today, b) ? 'Opcional · ' : light && isAnchor(r, b) ? 'Âncora · ' : '');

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

      {light && (
        <section className="card routine-light" aria-label="Começo leve">
          <div className="card-head">
            <h2>Começo leve</h2>
            <span className="muted small">{lightDaysLeft(r, today) === 1 ? 'último dia' : `faltam ${lightDaysLeft(r, today)} dias`}</span>
          </div>
          {r.light.anchors.length ? (
            <p className="muted small">
              Âncoras: <strong>{anchorChoices(r).filter((c) => r.light.anchors.includes(c.key)).map((c) => c.name).join(' · ') || r.light.anchors.join(' · ')}</strong>. Os outros blocos são opcionais: só contam quando você faz.
            </p>
          ) : (
            <p className="muted small">Nas 2 primeiras semanas, escolha só 2 ou 3 blocos âncora. Os outros ficam opcionais e não cobram nada.</p>
          )}
          <div className="btn-row">
            <button type="button" className={`btn small${r.light.anchors.length ? '' : ' primary'}`} onClick={() => setAnchoring(true)}>
              {r.light.anchors.length ? 'Trocar âncoras' : 'Escolher âncoras'}
            </button>
            <button
              type="button"
              className="btn small ghost"
              onClick={() => {
                update(endLight());
                notify('Começo leve encerrado', 'Agora todos os blocos contam no "X de Y".');
              }}
            >
              Encerrar
            </button>
          </div>
        </section>
      )}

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
        (blocks.length === 0 && !(model && model.nights.length > 1) ? (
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
            {over && count.total > 0 && <DaySummary day={today} />}
            {conflicts.map((c) => (
              <ConflictWarn key={`${c.outside.id}-${c.block.id}`} c={c} day={today} />
            ))}
            <ul className="list routine-line">
              {line.map((it) => {
                if (it.kind === 'fora') {
                  const o = it.o;
                  const pastO = toMin(o.end) <= now && o.kind === 'evento';
                  return (
                    <li key={o.id} className={`row routine-block routine-ext${pastO ? ' past' : ''}`}>
                      <span className="tabular routine-time">
                        {o.start}
                        {o.kind === 'evento' && <span className="muted small">{o.end}</span>}
                      </span>
                      <button type="button" className="row-body routine-open" onClick={() => go(o.to)} aria-label={`${o.name}, de ${o.source}: abrir`}>
                        <span className="row-title">
                          {o.kind === 'remedio' ? '💊 ' : ''}
                          {o.name}
                        </span>
                        <span className="row-meta">
                          {o.meta} <span className="routine-src">de {o.source}</span>
                        </span>
                      </button>
                    </li>
                  );
                }
                const b = it.b;
                const isNow = cur?.id === b.id && cur.from === b.from;
                const mark = markOf(r, today, b.id);
                const past = !isNow && toMin(b.end) <= now && toMin(b.end) > toMin(b.start);
                return (
                  <li key={`${b.from}-${b.id}`} className={`row routine-block${isNow ? ' now' : ''}${past && !mark ? ' past' : ''}${mark ? ` is-${mark}` : ''}${isOptional(r, today, b) ? ' optional' : ''}`} style={{ borderLeftColor: b.color }}>
                    <span className="tabular routine-time">
                      {b.start}
                      <span className="muted small">{b.end}</span>
                    </span>
                    <button type="button" className="row-body routine-open" onClick={() => setOpen(b)} aria-label={`${b.name}: opções`}>
                      <span className="row-title">{b.name}</span>
                      <span className="row-meta">
                        {mark === 'feito' ? '✓ Feito · ' : mark === 'pulei' ? 'Pulei · ' : ''}
                        {tag(b)}
                        {b.flex === 'janela' ? `${blockWhen(b)} · ` : ''}
                        {generates(b) && isFreeBlock(b) ? genLabel(b) : blockLinkLabel(b.link, data)}{generates(b) && !isFreeBlock(b) ? ` · ${genLabel(b)}` : ''}
                        {b.moved ? ' · ajustado hoje' : ''}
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
            {anytime.length > 0 && (
              <>
                <h3 className="routine-sub">Quando der</h3>
                <ul className="list routine-line">
                  {anytime.map((b) => {
                    const mark = markOf(r, today, b.id);
                    return (
                      <li key={`${b.from}-${b.id}`} className={`row routine-block routine-flex${mark ? ` is-${mark}` : ''}${isOptional(r, today, b) ? ' optional' : ''}`} style={{ borderLeftColor: b.color }}>
                        <span className="tabular routine-time muted small">sem hora</span>
                        <button type="button" className="row-body routine-open" onClick={() => setOpen(b)} aria-label={`${b.name}: opções`}>
                          <span className="row-title">{b.name}</span>
                          <span className="row-meta">
                            {mark === 'feito' ? '✓ Feito · ' : mark === 'pulei' ? 'Pulei · ' : ''}
                            {tag(b)}
                            {generates(b) && isFreeBlock(b) ? genLabel(b) : blockLinkLabel(b.link, data)}{generates(b) && !isFreeBlock(b) ? ` · ${genLabel(b)}` : ''}
                          </span>
                        </button>
                        <button
                          type="button"
                          className={`routine-check${mark === 'feito' ? ' on' : ''}`}
                          aria-pressed={mark === 'feito'}
                          aria-label={mark === 'feito' ? `Desfazer feito: ${b.name}` : `Feito: ${b.name}`}
                          onClick={() => update(markBlock(today, b, mark === 'feito' ? undefined : 'feito'))}
                        >
                          <Icon name="check" size={16} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
            {(toPush.length > 0 || moved) && (
              <div className="btn-row">
                {toPush.length > 0 && (
                  <button type="button" className="btn small" onClick={() => setPushing(true)}>
                    <Icon name="clock" size={14} /> Empurrar tudo
                  </button>
                )}
                {moved && (
                  <button
                    type="button"
                    className="btn small ghost"
                    onClick={() => {
                      update(resetDay(today));
                      notify('Horário do modelo', 'Os blocos de hoje voltaram ao horário de sempre.');
                    }}
                  >
                    Voltar ao horário do modelo
                  </button>
                )}
              </div>
            )}
            {model && model.nights.length > 1 && (
              <div className={`routine-night-row${pending ? ' pending' : ''}`}>
                <Icon name="moon" size={18} />
                <div className="row-body">
                  <span className="row-title">{pending ? 'Noite: qual vai ser?' : night?.name}</span>
                  <span className="row-meta">{pending ? `Você escolhe a partir das ${model.nightAt}` : 'Os blocos dela já estão na linha'}</span>
                </div>
                <button type="button" className={`btn small${pending ? ' primary' : ' ghost'}`} onClick={() => setNightPick(true)}>
                  {pending ? 'Escolher' : 'Trocar'}
                </button>
              </div>
            )}
          </section>
        ))}

      {pushing && (
        <Sheet title="Empurrar tudo" onClose={() => setPushing(false)}>
          <p className="muted small">
            Cheguei atrasado: {toPush.length === 1 ? 'o bloco que falta vai' : `os ${toPush.length} blocos que faltam vão`} para frente, só hoje. Compromissos, remédios e blocos sem hora certa ficam no lugar.
          </p>
          <ul className="list">
            {toPush.slice(0, 4).map((b) => (
              <li key={`${b.from}-${b.id}`} className="row">
                <span className="tabular muted small">{b.start}</span>
                <span className="row-body">
                  <span className="row-title">{b.name}</span>
                </span>
              </li>
            ))}
            {toPush.length > 4 && <li className="muted small">e mais {toPush.length - 4}</li>}
          </ul>
          <div className="btn-row">
            {[15, 30].map((m) => (
              <button
                key={m}
                type="button"
                className="btn primary"
                onClick={() => {
                  update(pushRest(today, m, now));
                  setPushing(false);
                  notify(`Empurrado +${m} min`, 'Vale só hoje. Dá para voltar ao horário do modelo.');
                }}
              >
                +{m} min
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {anchoring && <AnchorSheet onClose={() => setAnchoring(false)} />}

      {nightPick && model && (
        <Sheet title="Como vai ser a noite?" onClose={() => setNightPick(false)}>
          <NightChoices nights={model.nights} day={today} chosen={night?.id} onDone={() => setNightPick(false)} />
        </Sheet>
      )}

      {open && (
        <Sheet title={open.name} onClose={() => setOpen(null)}>
          <p className="muted small">
            <span className="tabular">{blockWhen(open)}</span> · {blockLinkLabel(open.link, data)}
            {isFreeBlock(open) ? ' · tempo livre nunca é falha' : ''}
            {isOptional(r, today, open) ? ' · opcional no começo leve' : ''}
            {open.moved ? ` · no modelo: ${open.moved.start} a ${open.moved.end}` : ''}
          </p>
          <div className="btn-row" onClick={() => setOpen(null)}>
            {!markOf(r, today, open.id) && <BlockButton b={open} day={today} />}
            <MarkButtons b={open} day={today} mark={markOf(r, today, open.id)} />
            {open.moved && (
              <button type="button" className="btn small ghost" onClick={() => update(unadjustBlock(today, open.id))}>
                Voltar ao horário do modelo
              </button>
            )}
          </div>
        </Sheet>
      )}

      {pick && (
        <Sheet title="Trocar o modelo de hoje" onClose={() => setPick(false)}>
          <p className="muted small">Vale só para hoje. Amanhã volta ao modelo da semana.</p>
          <ul className="list">
            {[...r.models.filter((m) => !m.base && !m.evento), null].map((m) => {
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

/** Começo leve: escolher 2 ou 3 blocos âncora (vale para todos os modelos, pelo nome). */
function AnchorSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const choices = anchorChoices(data.rotinas);
  const [sel, setSel] = useState<string[]>(data.rotinas.light.anchors.filter((k) => choices.some((c) => c.key === k)));
  const toggle = (k: string) => setSel((x) => (x.includes(k) ? x.filter((y) => y !== k) : [...x, k]));
  return (
    <Sheet title="Blocos âncora" onClose={onClose}>
      <p className="muted small">Escolha 2 ou 3 blocos que você quer garantir. Os outros continuam na linha do dia como opcionais: fazer conta, não fazer não cobra.</p>
      <ul className="list">
        {choices.map((c) => {
          const on = sel.includes(c.key);
          return (
            <li key={c.key}>
              <button type="button" className="row" aria-pressed={on} onClick={() => toggle(c.key)}>
                <span className="dot" style={{ background: c.color }} />
                <div className="row-body">
                  <span className="row-title">{c.name}</span>
                </div>
                {on && <Icon name="check" size={18} />}
              </button>
            </li>
          );
        })}
      </ul>
      {sel.length > 3 && <p className="muted small">Mais de 3 âncoras deixa de ser leve. Que tal ficar com 2 ou 3?</p>}
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          disabled={!sel.length}
          onClick={() => {
            update(setAnchors(sel));
            onClose();
            notify('Âncoras escolhidas', 'Só elas cobram nestas 2 semanas.');
          }}
        >
          Salvar
        </button>
        {data.rotinas.light.anchors.length > 0 && (
          <button
            type="button"
            className="btn ghost"
            onClick={() => {
              update(setAnchors([]));
              onClose();
            }}
          >
            Sem âncoras
          </button>
        )}
      </div>
    </Sheet>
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

/** M54.3: as opções de noite do modelo; tocar escolhe e monta os blocos da noite. */
function NightChoices({ nights, day, chosen, onDone, hero = false }: { nights: NightOption[]; day: string; chosen?: string; onDone?: () => void; hero?: boolean }) {
  const { update } = useStore();
  return (
    <div className={hero ? 'routine-nights' : 'list'}>
      {nights.map((n) => (
        <button
          key={n.id}
          type="button"
          className={hero ? 'routine-night' : 'row'}
          aria-pressed={chosen === n.id}
          onClick={() => {
            update(chooseNight(day, n.id));
            onDone?.();
          }}
        >
          <div className="row-body">
            <span className="row-title">{n.name}</span>
            <span className="row-meta">{n.blocks.length ? nightSummary(n) : 'sem blocos'}</span>
          </div>
          {!hero && chosen === n.id && <Icon name="check" size={18} />}
        </button>
      ))}
    </div>
  );
}

/** M54.3: "Hoje: 5 de 7 blocos", sem culpa. */
function DaySummary({ day }: { day: string }) {
  const { data } = useStore();
  const c = dayCount(data.rotinas, day);
  return (
    <div className="routine-summary">
      <strong>{daySummary(data.rotinas, day)}</strong>
      <div className="routine-bar" aria-hidden="true">
        <span style={{ width: `${c.total ? (c.done / c.total) * 100 : 0}%` }} />
      </div>
      <span className="muted small">Sem culpa: tempo livre não entra na conta{c.skipped ? `, e pular ${c.skipped === 1 ? 'um bloco' : `${c.skipped} blocos`} é só um registro` : ''}.</span>
    </div>
  );
}

/** M54.5: aviso amarelo de conflito com Ajustar (Rotinas › Hoje e cartão do Início). */
function ConflictWarn({ c, day }: { c: Conflict; day: string }) {
  const { update } = useStore();
  const ps = adjustPieces(c.block, c.outside);
  return (
    <div className="routine-warn" role="status">
      <Icon name="calendar" size={18} />
      <span className="row-body">
        <span>
          {c.outside.name} às {c.outside.start} cai {toMin(c.outside.start) > toMin(c.block.start) ? 'no meio de' : 'em cima de'} <strong>{c.block.name}</strong>.
        </span>
        <span className="muted small">Ajustar: {ps.length > 1 ? `divide em ${piecesText(ps)}` : `empurra para ${piecesText(ps)}`}</span>
      </span>
      <button
        type="button"
        className="btn small"
        onClick={() => {
          update(adjustBlock(day, c.block, c.outside));
          notify(ps.length > 1 ? 'Bloco dividido' : 'Bloco empurrado', `${c.block.name}: ${piecesText(ps)}. Vale só hoje.`);
        }}
      >
        Ajustar
      </button>
    </div>
  );
}

/** M54 (depois): compromisso de fora no cartão do Início, com horário e etiqueta; tocar abre a origem. */
function OutsideRow({ o }: { o: OutsideBlock }) {
  return (
    <button type="button" className="row routine-ext routine-ext-home" onClick={() => go(o.to)} aria-label={`${o.name}, de ${o.source}: abrir`}>
      <span className="tabular routine-time">
        {o.start}
        <span className="muted small">{o.end}</span>
      </span>
      <span className="row-body">
        <span className="row-title">{o.name}</span>
        <span className="row-meta">
          {o.meta} <span className="routine-src">de {o.source}</span>
        </span>
      </span>
    </button>
  );
}

/** M54.2: cartão especial do Início. Sem rotina no dia (sem modelo, dia livre ou pulado), some. */
export function RoutineHomeCard() {
  const { data } = useStore();
  const today = todayISO();
  const now = useNow();
  const r = data.rotinas;
  const blocks = blocksFor(r, today);
  const model = modelFor(r, today);
  const count = dayCount(r, today);
  // M54.3: à noite (ou quando os blocos acabam), o cartão vira a escolha da noite.
  if (model && askNight(r, today, now))
    return (
      <section className="card raised routine-hero" style={{ ['--block' as string]: '#a78bfa' }} aria-label="Como vai ser a noite?">
        <div className="card-head">
          <h2>
            <Icon name="moon" size={18} /> Como vai ser a noite?
          </h2>
          <a className="link" href="#/rotinas">
            {count.total ? `${count.done} de ${count.total}` : model.name}
          </a>
        </div>
        <NightChoices nights={model.nights} day={today} hero />
        <p className="muted small">Escolha quando quiser; dá para trocar depois em Rotinas › Hoje.</p>
      </section>
    );
  if (!blocks.length) return null;
  const cur = currentBlock(blocks, now);
  const next = blocks.find((b) => !isAnytime(b) && toMin(b.start) > now && b !== cur);
  const over = dayOver(r, today, now);
  const anytime = blocks.filter((b) => isAnytime(b) && !markOf(r, today, b.id));
  const mark = cur && markOf(r, today, cur.id);
  const t = cur && blockTime(cur, now);
  const color = cur?.color ?? next?.color ?? model?.color ?? '#94a3b8';
  // Compromissos de fora acontecendo ou em menos de 30 min (remédio não entra); conflito só com o bloco atual.
  const soon = model?.id === FREE_ID ? [] : outsideSoon(outsideFor(data, today), now);
  const clash = cur ? conflictsFor([cur], soon, r.marks[today]) : [];
  return (
    <section className="card raised routine-hero" style={{ ['--block' as string]: color }} aria-label="Rotina de agora">
      <div className="card-head">
        <h2>{cur ? 'Agora' : next ? 'Próximo bloco' : 'Rotina de hoje'}</h2>
        <a className="link" href="#/rotinas">
          {model ? model.name : 'Ver o dia'}
        </a>
      </div>
      {soon.map((o) => (
        <OutsideRow key={o.id} o={o} />
      ))}
      {clash.map((c) => (
        <ConflictWarn key={`${c.outside.id}-${c.block.id}`} c={c} day={today} />
      ))}
      {cur && t ? (
        <>
          <p className="routine-hero-time tabular">
            {blockWhen(cur)}
            {isOptional(r, today, cur) ? <span className="muted small"> · opcional</span> : ''}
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
          <p className="routine-hero-time tabular">{blockWhen(next)}</p>
          <p className="routine-hero-name">{next.name}</p>
          <p className="muted small">Começa em {minText(toMin(next.start) - now)}. Até lá, tempo livre.</p>
        </>
      ) : (
        <p className="muted small">Blocos de hoje encerrados.</p>
      )}
      {over && count.total > 0 && (
        <div className="routine-next">
          <DaySummary day={today} />
        </div>
      )}
      {!cur && anytime.length > 0 && (
        <p className="routine-next small">
          <span className="dot" style={{ background: anytime[0].color }} /> Quando der: {anytime.map((b) => b.name).join(', ')}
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
  const next = blocks.find((b) => !isAnytime(b) && toMin(b.start) > now && b !== cur);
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
            <span className="tabular">{blockWhen(cur)}</span> · <strong>{cur.name}</strong>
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
  const models = r.models.filter((m) => !m.base && !m.evento);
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
    if (m.evento) return m.off ? 'Evento pausado: fora do dia' : 'Do evento: entra em todo dia com rotina';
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
  const [nightEdit, setNightEdit] = useState<NightOption | null>(null);
  const [error, setError] = useState('');
  const habits = activeHabits(data.habits, todayISO(), true);
  const saveNight = (n: NightOption) => setDraft({ ...draft, nights: draft.nights.some((x) => x.id === n.id) ? draft.nights.map((x) => (x.id === n.id ? n : x)) : [...draft.nights, n] });
  const free = draft.id === FREE_ID;

  function save() {
    if (!draft.name.trim()) return setError('Dê um nome ao modelo.');
    update(saveModel({ ...draft, name: draft.name.trim(), blocks: sortBlocks(draft.blocks) }));
    onClose();
  }
  function copy() {
    const id = uid();
    update(
      saveModel({
        ...draft,
        id,
        base: false,
        name: `${draft.name.trim() || 'Modelo'} (cópia)`,
        blocks: draft.blocks.map((b) => ({ ...b, id: uid() })),
        nights: draft.nights.map((n) => ({ ...n, id: uid(), blocks: n.blocks.map((b) => ({ ...b, id: uid() })) })),
      }),
    );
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
          {!isNew && !draft.base && !draft.evento && (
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

      {draft.evento && (
        <p className="muted small">
          Modelo do evento: os blocos entram em todo dia com rotina enquanto o evento está ativo. Pausado, saem do dia e as tarefas abertas que geraram saem da Agenda. Os desafios do evento entram e saem sozinhos.{' '}
          <a href="#/eventos">(Eventos)</a>
        </p>
      )}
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
                    <BlockTime b={b} />
                    <div className="row-body">
                      <span className="row-title">{b.name}</span>
                      <span className="row-meta">{b.remind && b.flex !== 'quando' ? '🔔 ' : ''}{flexLabel(b)}{blockLinkLabel(b.link, data)}{generates(b) ? ` · ${genLabel(b)}` : ''}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {!draft.base && !draft.evento && !free && (
        <>
          <div className="section-head">
            <h2 className="section-title">Noites</h2>
            <button type="button" className="link" onClick={() => setNightEdit({ id: uid(), name: '', blocks: [] })}>
              + Noite
            </button>
          </div>
          {draft.nights.length === 0 ? (
            <p className="muted small">Fechamento com opções: crie 2 noites (ex.: longa e curta) e escolha na hora qual vai ser.</p>
          ) : (
            <ul className="list">
              {draft.nights.map((n) => (
                <li key={n.id}>
                  <button type="button" className="row" onClick={() => setNightEdit(n)}>
                    <Icon name="moon" size={18} />
                    <div className="row-body">
                      <span className="row-title">{n.name}</span>
                      <span className="row-meta">{n.blocks.length ? nightSummary(n) : 'sem blocos'}</span>
                    </div>
                    <Icon name="right" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {draft.nights.length > 1 && (
            <Field label='Perguntar "Como vai ser a noite?" a partir de'>
              <input className="input" type="time" value={draft.nightAt} onChange={(e) => setDraft({ ...draft, nightAt: e.target.value || NIGHT_AT })} />
            </Field>
          )}
        </>
      )}

      {!draft.base && !draft.evento && !free && habits.length > 0 && (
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
      {!isNew && !draft.evento && (
        <button type="button" className="btn danger ghost" onClick={del}>
          Apagar modelo
        </button>
      )}

      {nightEdit && (
        <NightSheet
          night={nightEdit}
          onClose={() => setNightEdit(null)}
          onSave={saveNight}
          onDelete={() => setDraft({ ...draft, nights: draft.nights.filter((x) => x.id !== nightEdit.id) })}
        />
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

/** M54.3: uma opção de noite (nome e blocos). */
function NightSheet({ night, onClose, onSave, onDelete }: { night: NightOption; onClose: () => void; onSave: (n: NightOption) => void; onDelete: () => void }) {
  const { data } = useStore();
  const [n, setN] = useState(night);
  const [block, setBlock] = useState<RoutineBlock | null>(null);
  const [error, setError] = useState('');
  const isNew = !night.name;
  function save() {
    if (!n.name.trim()) return setError('Dê um nome à noite (ex.: Noite curta).');
    onSave({ ...n, name: n.name.trim(), blocks: sortBlocks(n.blocks) });
    onClose();
  }
  const newBlock = (): RoutineBlock => {
    const last = sortBlocks(n.blocks).at(-1);
    const start = last ? last.end : '22:00';
    return { id: uid(), start, end: fromMin(toMin(start) + 30), name: '', link: '', color: BLOCK_COLORS[5] };
  };
  return (
    <Sheet
      title={isNew ? 'Nova noite' : n.name || 'Noite'}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary" onClick={save}>
          Pronto
        </button>
      }
    >
      <Field label="Nome">
        <input className="input" value={n.name} placeholder="Ex.: Noite curta" onChange={(e) => setN({ ...n, name: e.target.value })} />
      </Field>
      <div className="section-head">
        <h2 className="section-title">Blocos da noite</h2>
        <button type="button" className="link" onClick={() => setBlock(newBlock())}>
          + Bloco
        </button>
      </div>
      {n.blocks.length === 0 ? (
        <p className="muted small">Nenhum bloco ainda.</p>
      ) : (
        <ul className="list">
          {sortBlocks(n.blocks).map((b) => (
            <li key={b.id}>
              <button type="button" className="row routine-block" style={{ borderLeftColor: b.color }} onClick={() => setBlock(b)}>
                <BlockTime b={b} />
                <div className="row-body">
                  <span className="row-title">{b.name}</span>
                  <span className="row-meta">{b.remind && b.flex !== 'quando' ? '🔔 ' : ''}{flexLabel(b)}{blockLinkLabel(b.link, data)}{generates(b) ? ` · ${genLabel(b)}` : ''}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="error">{error}</p>}
      {!isNew && (
        <button
          type="button"
          className="btn danger ghost"
          onClick={() => {
            onDelete();
            onClose();
          }}
        >
          Apagar noite
        </button>
      )}
      {block && (
        <BlockSheet
          block={block}
          onClose={() => setBlock(null)}
          onSave={(b) => setN({ ...n, blocks: n.blocks.some((x) => x.id === b.id) ? n.blocks.map((x) => (x.id === b.id ? b : x)) : [...n.blocks, b] })}
          onDelete={() => setN({ ...n, blocks: n.blocks.filter((x) => x.id !== block.id) })}
        />
      )}
    </Sheet>
  );
}

/** Coluna do horário nos modelos ("quando der" não tem hora). */
function BlockTime({ b }: { b: RoutineBlock }) {
  if (isAnytime(b)) return <span className="tabular routine-time muted small">sem hora</span>;
  return (
    <span className="tabular routine-time">
      {b.start}
      <span className="muted small">{b.end}</span>
    </span>
  );
}
const flexLabel = (b: RoutineBlock) => (b.flex === 'janela' ? 'Entre esses horários · ' : b.flex === 'quando' ? 'Quando der · ' : '');

type When = 'hora' | BlockFlex;

/** Listas agrupadas pela categoria (na ordem das categorias; sem categoria por último). */
function listGroups(data: AppData) {
  const groups = data.listCategories.map((c) => ({ group: c.name, icon: c.icon, items: data.lists.filter((l) => l.categoryId === c.id).map((l) => ({ value: l.id, label: l.name })) }));
  const loose = data.lists.filter((l) => !data.listCategories.some((c) => c.id === l.categoryId)).map((l) => ({ value: l.id, label: l.name }));
  const out = [...groups.filter((g) => g.items.length), ...(loose.length ? [{ group: 'Outras', icon: '', items: loose }] : [])];
  return out.length ? out : [{ group: '', icon: '', items: [] }];
}

function BlockSheet({ block, onClose, onSave, onDelete }: { block: RoutineBlock; onClose: () => void; onSave: (b: RoutineBlock) => void; onDelete: () => void }) {
  const { data, update } = useStore();
  const [b, setB] = useState(block);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const kind = b.link.split(':')[0];
  const val = b.link.split(':').slice(1).join(':');
  const habits = activeHabits(data.habits, todayISO()).filter((h) => h.kind !== 'abandonar');
  const practices = LINK_OPTIONS.filter((o) => o.value);

  function setKind(k: string) {
    setCreating(false);
    const first = k === 'pratica' ? practices[0].value : k === 'habito' ? habits[0]?.id : k === 'lista' ? data.lists[0]?.id : '';
    setB({ ...b, link: k === 'pratica' || k === 'habito' || k === 'lista' ? `${k}:${first ?? ''}` : k });
  }
  function save() {
    if (!b.name.trim()) return setError('Dê um nome ao bloco.');
    if (b.flex !== 'quando' && b.start === b.end) return setError('O fim precisa ser diferente do começo.');
    if (b.link.endsWith(':')) return setError('Escolha a ligação ou deixe como Livre.');
    const { gen, subs, ...rest } = b;
    const list = (subs ?? []).map((x) => x.trim()).filter(Boolean);
    const g = gen === 'compromisso' && !canEvent(b) ? undefined : gen;
    onSave({ ...rest, name: b.name.trim(), ...(g ? { gen: g } : {}), ...(g === 'tarefa' && list.length ? { subs: list } : {}) });
    onClose();
  }
  /** Opções em grupos: listas pela categoria; práticas e hábitos num grupo só. */
  const sub: { group: string; icon?: string; items: { value: string; label: string }[] }[] | null =
    kind === 'pratica'
      ? [{ group: '', items: practices.map((o) => ({ value: o.value, label: o.label })) }]
      : kind === 'habito'
        ? [{ group: '', items: habits.map((h) => ({ value: h.id, label: h.name })) }]
        : kind === 'lista'
          ? listGroups(data)
          : null;
  function createLinked() {
    const name = newName.trim();
    if (!name) return;
    if (kind === 'habito') {
      const h = habitFromSpec({ name, kind: 'construir', days: [0, 1, 2, 3, 4, 5, 6], period: 'livre', time: '', link: '' }, HABIT_COLORS[data.habits.length % HABIT_COLORS.length]);
      update(upsert('habits', h));
      setB({ ...b, link: `habito:${h.id}` });
    } else {
      const cat = data.listCategories.find((c) => c.id === data.lists.find((l) => l.id === val)?.categoryId) ?? data.listCategories[0];
      if (!cat) return;
      const l = newList(name, cat.id);
      update(upsert('lists', l));
      setB({ ...b, link: `lista:${l.id}` });
    }
    setNewName('');
    setCreating(false);
  }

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
      <div className="field">
        <span className="field-label">Horário</span>
        <Segmented<When>
          label="Horário"
          value={b.flex ?? 'hora'}
          onChange={(v) => {
            const { flex: _old, ...rest } = b;
            setB(v === 'hora' ? rest : { ...rest, flex: v });
          }}
          options={[
            { value: 'hora', label: 'Hora marcada' },
            { value: 'janela', label: 'Entre' },
            { value: 'quando', label: 'Quando der' },
          ]}
        />
      </div>
      {b.flex === 'quando' ? (
        <p className="muted small">Sem hora certa: fica numa lista à parte no dia, sem cobrar horário.</p>
      ) : (
        <>
          <div className="grid-2">
            <Field label={b.flex === 'janela' ? 'Entre' : 'Começa'}>
              <input type="time" className="input" value={b.start} onChange={(e) => setB({ ...b, start: e.target.value || b.start })} />
            </Field>
            <Field label={b.flex === 'janela' ? 'E' : 'Termina'}>
              <input type="time" className="input" value={b.end} onChange={(e) => setB({ ...b, end: e.target.value || b.end })} />
            </Field>
          </div>
          {b.flex === 'janela' && <p className="muted small">Faz quando quiser dentro desse horário (ex.: cozinhar). Não é empurrado e não avisa conflito.</p>}
          <RemindToggle
            checked={!!b.remind}
            onChange={(on) => {
              const { remind: _old, ...rest } = b;
              setB(on ? { ...rest, remind: true } : rest);
            }}
            google={data.settings.googleCalendar.on}
            hint={b.flex === 'janela' ? `às ${b.start}` : 'na hora em que começa'}
          />
        </>
      )}
      <div className="field">
        <span className="field-label">Ligação</span>
        <div className="chips wrap" role="radiogroup" aria-label="Ligação">
          {LINK_KINDS.map((k) => (
            <button key={k.value} type="button" role="radio" aria-checked={kind === k.value} className={`chip-btn${kind === k.value ? ' on' : ''}`} onClick={() => setKind(k.value)}>
              {k.label}
            </button>
          ))}
        </div>
      </div>
      {sub && (
        <div className="field">
          <span className="field-label">{kind === 'pratica' ? 'Qual prática' : kind === 'habito' ? 'Qual hábito' : 'Qual lista'}</span>
          {sub.map((g) => (
            <div key={g.group}>
              {g.group && (
                <span className="field-hint">
                  {g.icon && <Icon name={g.icon as IconName} size={14} />} {g.group}
                </span>
              )}
              <div className="chips wrap" role="radiogroup" aria-label={g.group || 'Opções'}>
                {g.items.map((o) => (
                  <button key={o.value} type="button" role="radio" aria-checked={val === o.value} className={`chip-btn${val === o.value ? ' on' : ''}`} onClick={() => setB({ ...b, link: `${kind}:${o.value}` })}>
                    {o.label}
                  </button>
                ))}
                {kind !== 'pratica' && g === sub[sub.length - 1] && !creating && (
                  <button type="button" className="chip-btn chip-add" onClick={() => setCreating(true)}>
                    + {kind === 'habito' ? 'Novo hábito' : 'Nova lista'}
                  </button>
                )}
              </div>
            </div>
          ))}
          {creating && (
            <div className="add-row">
              <input className="input" value={newName} autoFocus maxLength={60} onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && createLinked()} placeholder={kind === 'habito' ? 'Ex.: Alongar de manhã' : 'Ex.: Compras da semana'} aria-label={kind === 'habito' ? 'Nome do hábito' : 'Nome da lista'} />
              <button type="button" className="btn primary" disabled={!newName.trim()} onClick={createLinked}>
                Criar
              </button>
            </div>
          )}
        </div>
      )}
      {!b.link && <p className="muted small">Bloco livre conta como descanso: não existe falha em tempo livre.</p>}
      <div className="field">
        <span className="field-label">Gera na Agenda</span>
        <Segmented<BlockGen | 'nada'>
          label="Gera na Agenda"
          value={b.gen === 'compromisso' && !canEvent(b) ? 'nada' : (b.gen ?? 'nada')}
          onChange={(v) => {
            const { gen: _old, ...rest } = b;
            setB(v === 'nada' ? rest : { ...rest, gen: v });
          }}
          options={[
            { value: 'nada', label: 'Nada' },
            { value: 'tarefa', label: 'Tarefa' },
            ...(canEvent(b) ? [{ value: 'compromisso' as const, label: 'Compromisso' }] : []),
          ]}
        />
      </div>
      {b.gen === 'tarefa' && (
        <Field label="Subtarefas (uma por linha)">
          <textarea
            className="input"
            rows={3}
            value={(b.subs ?? []).join('\n')}
            placeholder={'Ex.: Lavar banheiro\nTrocar lençóis'}
            onChange={(e) => setB({ ...b, subs: e.target.value.split('\n') })}
          />
        </Field>
      )}
      {generates({ ...b, subs: (b.subs ?? []).filter((x) => x.trim()) }) && (
        <p className="muted small">
          {b.gen === 'tarefa' ? (b.subs ?? []).some((x) => x.trim()) ? 'Cada subtarefa vira uma tarefa' : `Vira a tarefa "${b.name.trim() || 'do bloco'}"` : `Vira um compromisso às ${b.start}`} na Agenda, só no dia. Feito lá marca o bloco aqui, e o contrário também.
        </p>
      )}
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
