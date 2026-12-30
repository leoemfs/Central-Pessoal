/**
 * N13.1: desafios da Metamorfose.
 * - Banco de desafios (tela cheia): fichas por grupo, editar, criar, tirar e trazer de volta as sugestões.
 *   Aberto pela Proposta (modo escolher) e pelo cartão do desafio do mês; PE2: também é a tela Desafios da barra de Eventos.
 * - Cartão "Desafio do mês" na casa do evento (edição Ativa): uma sugestão por vez, opcional.
 * Regras em `src/metaDesafios.ts`.
 */
import { useEffect, useState } from 'react';
import type { ViewProps } from '../App';
import { cleanAddress } from '../router';
import { useStore } from '../store';
import { ask, Fullscreen, Icon, notify, PageHeader, Segmented, Sheet } from '../ui';
import { todayISO } from '../utils';
import {
  acceptMonthly, DEFAULT_CHALLENGES, GROUPS, groupLabel, KINDS, kindLabel, missingDefaults, monthlyOf, metaModelId, monthSuggestion, newChallenge, removeChallenge, restoreDefaults, saveChallenge,
} from '../metaDesafios';
import { useCargaGuard } from './Carga';
import type { Metamorfose, MetaChallenge, MetaChallengeGroup, MetaChallengeKind } from '../types';

const KIND_ICON: Record<MetaChallengeKind, string> = { diario: 'repeat', parar: 'x', unico: 'flag' };

function ChallengeSheet({ start, onClose }: { start: MetaChallenge; onClose: () => void }) {
  const { data, update } = useStore();
  const [c, setC] = useState(start);
  const isNew = !data.metaChallenges.some((x) => x.id === start.id);
  // Sugestão do app só sai do banco (dá para trazer de volta); a sua some de vez.
  const sugestao = DEFAULT_CHALLENGES.some((x) => x.id === start.id);
  const save = () => {
    if (!c.text.trim()) return notify('Falta o texto', 'Escreva o desafio do seu jeito.');
    update((d) => saveChallenge(d, c));
    onClose();
  };
  return (
    <Sheet
      title={isNew ? 'Novo desafio' : 'Editar desafio'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {!isNew && <button type="button" className="btn danger" onClick={async () => { if (!(await (sugestao ? ask(`Tirar "${start.text}" do banco?`, { text: 'Dá para trazer de volta no fim do banco, com o texto original.', yes: 'Tirar' }) : ask(`Excluir "${start.text}"?`, { text: 'Este desafio é seu: não dá para trazer de volta.' })))) return; update((d) => removeChallenge(d, c.id)); onClose(); notify(sugestao ? 'Desafio tirado' : 'Desafio excluído'); }}>{sugestao ? 'Tirar' : 'Excluir'}</button>}
          <button type="button" className="btn primary" onClick={save}>Salvar</button>
        </div>
      }
    >
      <label className="field">
        <span className="field-label">Desafio</span>
        <textarea className="input" rows={2} maxLength={90} value={c.text} onChange={(e) => setC({ ...c, text: e.target.value })} placeholder="Ex.: Caminhe 15 minutos depois do almoço" />
      </label>
      <span className="field-label">Como entra no app</span>
      <Segmented label="Como entra no app" options={KINDS.map((k) => ({ value: k.id, label: k.label }))} value={c.kind} onChange={(kind) => setC({ ...c, kind })} />
      <p className="muted small">{KINDS.find((k) => k.id === c.kind)!.hint}</p>
      <span className="field-label">Grupo</span>
      <div className="chips wrap" role="radiogroup" aria-label="Grupo">
        {GROUPS.map((g) => (
          <button key={g.id} type="button" role="radio" aria-checked={c.group === g.id} className={`chip-btn${c.group === g.id ? ' on' : ''}`} onClick={() => setC({ ...c, group: g.id })}>{g.label}</button>
        ))}
      </div>
    </Sheet>
  );
}

/** Fichas por grupo, a lista e "trazer de volta" (usado no Banco em tela cheia e na tela Desafios da barra). */
function BankList({ isPicked, onPick, group, setGroup, onEdit }: { isPicked?: (c: MetaChallenge) => boolean; onPick?: (c: MetaChallenge) => void; group: MetaChallengeGroup | 'todos'; setGroup: (g: MetaChallengeGroup | 'todos') => void; onEdit: (c: MetaChallenge) => void }) {
  const { data, update } = useStore();
  const all = data.metaChallenges;
  const list = group === 'todos' ? all : all.filter((c) => c.group === group);
  const miss = missingDefaults(data).length;
  const setEdit = onEdit;
  return (
    <>
    <div className="chips" role="group" aria-label="Grupos">
      <button type="button" className={`chip-btn${group === 'todos' ? ' on' : ''}`} aria-pressed={group === 'todos'} onClick={() => setGroup('todos')}>Todos {all.length}</button>
      {GROUPS.map((g) => {
        const n = all.filter((c) => c.group === g.id).length;
        return n ? <button key={g.id} type="button" className={`chip-btn${group === g.id ? ' on' : ''}`} aria-pressed={group === g.id} onClick={() => setGroup(g.id)}>{g.label} {n}</button> : null;
      })}
    </div>
    {list.length === 0 ? (
      <p className="muted small">Nenhum desafio aqui. Toque no + para criar.</p>
    ) : (
      <ul className="duas list meta-bank-list">
        {list.map((c) => {
          const on = isPicked?.(c) ?? false;
          return (
            <li key={c.id} className={`row${on ? ' on' : ''}`}>
              <button type="button" className="row-body meta-bank-main" aria-pressed={onPick ? on : undefined} onClick={() => (onPick ? onPick(c) : setEdit(c))}>
                <span className="row-title">{c.text}</span>
                <span className="row-meta">{kindLabel(c.kind)} · {groupLabel(c.group)}{on ? ' · na proposta' : ''}</span>
              </button>
              {onPick ? (
                <>
                  <span className="tile-icon" aria-hidden>{on ? <Icon name="check" /> : <Icon name={KIND_ICON[c.kind]} />}</span>
                  <button type="button" className="icon-btn" aria-label={`Editar ${c.text}`} onClick={() => setEdit(c)}><Icon name="edit" /></button>
                </>
              ) : (
                <Icon name="right" size={18} />
              )}
            </li>
          );
        })}
      </ul>
    )}
    {miss > 0 && (
      <button type="button" className="btn ghost small" onClick={() => update(restoreDefaults)}>Trazer de volta {miss === 1 ? 'a sugestão tirada' : `as ${miss} sugestões tiradas`}</button>
    )}
    </>
  );
}

/** Banco de desafios em tela cheia. Com `isPicked`/`onPick`, tocar no desafio escolhe (Proposta); sem, tocar edita. */
export function MetaChallengeBank({ onClose, isPicked, onPick }: { onClose: () => void; isPicked?: (c: MetaChallenge) => boolean; onPick?: (c: MetaChallenge) => void }) {
  const [group, setGroup] = useState<MetaChallengeGroup | 'todos'>('todos');
  const [edit, setEdit] = useState<MetaChallenge | null>(null);
  return (
    <Fullscreen onClose={onClose} label="Banco de desafios" className="iv meta-prop meta-bank">
      <div className="iv-top">
        <button type="button" className="icon-btn" aria-label="Voltar" onClick={onClose}><Icon name="left" /></button>
        <span className="meta-badge">Desafios</span>
        <button type="button" className="btn ghost small" onClick={() => setEdit(newChallenge(group === 'todos' ? 'mente' : group))}>+ Novo</button>
      </div>
      <div className="iv-body">
        <h2>Banco de desafios</h2>
        <p className="muted">{onPick ? 'Toque para pôr ou tirar da proposta; o lápis edita.' : 'Mude o texto e os números, tire o que não serve e crie os seus.'} "Todo dia" e "Parar de" viram hábitos; "Uma vez" vira tarefa.</p>
        <BankList isPicked={isPicked} onPick={onPick} group={group} setGroup={setGroup} onEdit={setEdit} />
      </div>
      {edit && <ChallengeSheet start={edit} onClose={() => setEdit(null)} />}
    </Fullscreen>
  );
}

/** PE2: tela Desafios da barra de Eventos (o Banco de desafios saiu do ⋮). O + (#/desafios/novo) cria um desafio. */
export function MetaDesafiosPage({ route }: ViewProps) {
  const [group, setGroup] = useState<MetaChallengeGroup | 'todos'>('todos');
  const [edit, setEdit] = useState<MetaChallenge | null>(null);
  useEffect(() => {
    if (route.sub !== 'novo') return;
    setEdit(newChallenge(group === 'todos' ? 'mente' : group));
    cleanAddress(route.path);
  }, [route.n, route.sub]);
  return (
    <>
      <PageHeader title="Desafios" />
      <BankList group={group} setGroup={setGroup} onEdit={setEdit} />
      {edit && <ChallengeSheet start={edit} onClose={() => setEdit(null)} />}
    </>
  );
}

/** Cartão "Desafio do mês" na casa do evento (edição Ativa). Opcional: fazer menos também conta. */
export function MetaMonthlyCard({ ed }: { ed: Metamorfose }) {
  const { data } = useStore();
  const today = todayISO();
  const month = today.slice(0, 7);
  const [skip, setSkip] = useState(0);
  const [bank, setBank] = useState(false);
  const { guard, sheet } = useCargaGuard();
  const live = data.metamorfoses.find((m) => m.id === ed.id) ?? ed;
  if (live.status !== 'ativa' || month < `${live.year}-01` || month > `${live.year}-12`) return null;
  const sug = monthSuggestion(data, live, month, skip);
  const done = monthlyOf(live, month);
  const accept = (c: MetaChallenge) => {
    if (!guard((d) => acceptMonthly(d, live.id, c, today))) return;
    const inModel = c.kind === 'diario' && data.rotinas.models.some((m) => m.id === metaModelId(live.year));
    notify('Desafio aceito', c.kind === 'unico' ? 'Virou tarefa, sem prazo.' : inModel ? 'Virou hábito e entrou no Dia da Metamorfose, em Rotinas.' : 'Virou hábito em Corpo e mente.');
    setSkip(0);
  };
  return (
    <section className="card meta-diag meta-month">
      <h2>Desafio do mês</h2>
      <p className="muted small">Opcional. Um por vez, quando quiser; fazer menos também conta.</p>
      {done.length > 0 && (
        <ul className="meta-facts">
          {done.map((m) => <li key={m.createdId} className="ok"><span><b>{kindLabel(m.kind)}</b> {m.text}</span></li>)}
        </ul>
      )}
      {sug ? (
        <div className="meta-month-sug">
          <p className="meta-month-text">{sug.text}</p>
          <p className="muted small">{kindLabel(sug.kind)} · {groupLabel(sug.group)}</p>
          <div className="btn-row">
            <button type="button" className="btn primary small" onClick={() => accept(sug)}>Aceitar</button>
            <button type="button" className="btn small" onClick={() => setSkip((s) => s + 1)}>Outro</button>
            <button type="button" className="btn ghost small" onClick={() => setBank(true)}>Ver o banco</button>
          </div>
        </div>
      ) : (
        <button type="button" className="btn small" onClick={() => setBank(true)}>Ver o banco de desafios</button>
      )}
      {bank && <MetaChallengeBank onClose={() => setBank(false)} />}
      {sheet}
    </section>
  );
}
