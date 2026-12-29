/**
 * N21A: eventos modulares na aba Em andamento de Eventos.
 * - Cada evento tem a chave ativo · pausado (pausar não apaga nada; os hábitos dele pausam junto).
 * - Desafios são peças: "+ Pôr desafio" abre o banco único; tocar na peça troca ou tira.
 * - A Metamorfose ganha a mesma chave (`MetaPauseRow`).
 * - N21C: pôr peça, criar e religar evento passam pela trava de sobrecarga (`useCargaGuard`); o medidor fica em cima da lista.
 * Regras em `src/eventos.ts` e `src/carga.ts`.
 */
import { useState } from 'react';
import { useStore } from '../store';
import { ask, Chips, notify, Sheet, Toggle } from '../ui';
import { formatDMY, todayISO } from '../utils';
import { addPiece, createEvento, eventoModelId, eventCounts, eventoDay, removeEvento, removePiece, renameEvento, setEventoPaused, setMetaPaused, swapPiece } from '../eventos';
import { metaHabits } from '../metaAcompanhamento';
import { kindLabel } from '../metaDesafios';
import { MetaChallengeBank } from './MetaDesafios';
import { CargaCard, useCargaGuard } from './Carga';
import type { EventPiece, Evento, Metamorfose } from '../types';

const pausedText = (at: string) => `Pausado em ${formatDMY(at).slice(0, 5)} · nada se perde`;

/** Chave ativo · pausado da Metamorfose (só com a edição Ativa) e os hábitos dela como peças. */
export function MetaPauseRow({ ed }: { ed: Metamorfose }) {
  const { data, update } = useStore();
  const today = todayISO();
  if (ed.status !== 'ativa') return null;
  const paused = !!ed.pause;
  const habits = metaHabits(data, ed, today);
  const { guard, sheet } = useCargaGuard();
  const toggle = (on: boolean) => {
    if (on) { if (!guard((d) => setMetaPaused(d, ed.id, false, today))) return; }
    else update((d) => setMetaPaused(d, ed.id, true, today));
    notify(on ? 'Metamorfose ativa' : 'Metamorfose pausada', on ? 'Os hábitos dela voltaram.' : 'Os hábitos dela pausam junto. Nada se perde.');
  };
  return (
    <div className="ev-meta-switch">
      <div className="toggle-row">
        <span>
          <strong>{paused ? 'Pausada' : 'Ativa'}</strong>
          <span className="muted small">{paused ? pausedText(ed.pause!.at) : `${habits.length} hábito${habits.length === 1 ? '' : 's'} do evento`}</span>
        </span>
        <Toggle checked={!paused} onChange={toggle} label="Metamorfose ativa" />
      </div>
      {habits.length > 0 && (
        <div className="chips wrap" aria-label="Hábitos da Metamorfose">
          {habits.map((h) => <span key={h.id} className="chip-btn ev-piece-static">{h.name}</span>)}
        </div>
      )}
      {sheet}
    </div>
  );
}

type Filtro = 'todos' | 'ativos' | 'pausados';

/** Lista dos eventos próprios (com fichas Todos · Ativos · Pausados quando há mais de um). */
export function EventosProprios({ meta, onNew }: { meta: Metamorfose | null; onNew: () => void }) {
  const { data } = useStore();
  const [f, setF] = useState<Filtro>('todos');
  const evs = data.eventos;
  const c = eventCounts(evs, meta?.status === 'ativa' ? meta : null);
  const own = eventCounts(evs);
  const list = evs.filter((e) => (f === 'todos' ? true : f === 'ativos' ? !e.pause : !!e.pause));
  return (
    <>
      <div className="ev-head">
        <h2 className="section-title">Seus eventos</h2>
        <span className="muted small">{c.ativos} ativo{c.ativos === 1 ? '' : 's'}{c.pausados ? ` · ${c.pausados} pausado${c.pausados === 1 ? '' : 's'}` : ''}</span>
      </div>
      <CargaCard />
      {evs.length > 1 && own.pausados > 0 && (
        <Chips<Filtro>
          filter
          label="Filtrar eventos"
          value={f}
          onChange={setF}
          options={[
            { value: 'todos', label: 'Todos', count: evs.length },
            { value: 'ativos', label: 'Ativos', count: own.ativos },
            { value: 'pausados', label: 'Pausados', count: own.pausados },
          ]}
        />
      )}
      {evs.length === 0 ? (
        <section className="card">
          <p style={{ margin: 0 }}><strong>Crie um evento do seu jeito</strong></p>
          <p className="muted small">Ex.: Modo Caverna · 30 dias. Ponha desafios do banco como peças e pause quando precisar, sem perder nada.</p>
          <button type="button" className="btn small" onClick={onNew}>+ Novo evento</button>
        </section>
      ) : (
        list.map((e) => <EventoCard key={e.id} ev={e} />)
      )}
    </>
  );
}

function EventoCard({ ev }: { ev: Evento }) {
  const { data, update } = useStore();
  const model = data.rotinas.models.find((m) => m.id === eventoModelId(ev.id));
  const today = todayISO();
  const [bank, setBank] = useState<'add' | EventPiece | null>(null);
  const [piece, setPiece] = useState<EventPiece | null>(null);
  const [edit, setEdit] = useState(false);
  const { guard, sheet } = useCargaGuard();
  const paused = !!ev.pause;
  const dia = eventoDay(ev, today);
  const sub = paused
    ? pausedText(ev.pause!.at)
    : dia.of
      ? dia.over ? `Terminou: ${dia.of} dias` : `Dia ${dia.day} de ${dia.of}`
      : `Dia ${dia.day}`;
  const toggle = (on: boolean) => {
    if (on) { if (!guard((d) => setEventoPaused(d, ev.id, false, today))) return; }
    else update((d) => setEventoPaused(d, ev.id, true, today));
    notify(on ? `${ev.name} ativo` : `${ev.name} pausado`, on ? 'Os hábitos e a rotina dele voltaram.' : 'Os hábitos e a rotina dele pausam junto; as tarefas abertas da rotina saem. Nada se perde.');
  };
  return (
    <section className={`card ev-card${paused ? ' ev-paused' : ''}`}>
      <div className="ev-card-top">
        <button type="button" className="ev-card-name" onClick={() => setEdit(true)} aria-label={`Editar ${ev.name}`}>
          <strong>{ev.name}</strong>
          <span className="muted small">{sub}</span>
        </button>
        <Toggle checked={!paused} onChange={toggle} label={`${ev.name} ativo`} />
      </div>
      <span className="field-label">Desafios (peças)</span>
      {ev.pieces.length > 0 ? (
        <div className="chips wrap" aria-label={`Desafios de ${ev.name}`}>
          {ev.pieces.map((p) => (
            <button key={p.id} type="button" className="chip-btn on ev-piece" onClick={() => setPiece(p)}>{p.text}</button>
          ))}
        </div>
      ) : (
        <p className="muted small" style={{ margin: 0 }}>Nenhuma peça ainda.</p>
      )}
      <button type="button" className="btn ghost small ev-add" onClick={() => setBank('add')}>+ Pôr desafio</button>
      {model && (
        <p className="muted small" style={{ margin: 0 }}>
          Rotina: <a href="#/rotinas/modelos">{model.blocks.length === 1 ? '1 bloco' : `${model.blocks.length} blocos`} em Rotinas</a>{paused ? ', fora do dia enquanto pausado' : ', todo dia'}.
        </p>
      )}

      {piece && (
        <Sheet title="Peça do evento" badge={kindLabel(piece.kind)} onClose={() => setPiece(null)}
          footer={
            <div className="btn-row">
              <button type="button" className="btn danger" onClick={async () => { if (!(await ask(`Tirar "${piece.text}"?`, { text: piece.kind === 'unico' ? 'A tarefa sai da Agenda. Se já estava feita, fica.' : 'O hábito vai para os arquivados, com o histórico guardado.', yes: 'Tirar' }))) return; update((d) => removePiece(d, ev.id, piece.id, today)); setPiece(null); notify('Peça tirada'); }}>Tirar</button>
              <button type="button" className="btn primary" onClick={() => { setBank(piece); setPiece(null); }}>Trocar</button>
            </div>
          }
        >
          <p style={{ margin: 0 }}><strong>{piece.text}</strong></p>
          <p className="muted small">{piece.kind === 'unico' ? 'Virou tarefa na Agenda.' : piece.kind === 'diario' ? 'Virou hábito em Corpo e mente e bloco na rotina do evento.' : 'Virou hábito em Corpo e mente.'} Entrou em {formatDMY(piece.at)}.</p>
          <p className="muted small">Trocar põe outro desafio no lugar, sem refazer o evento.</p>
        </Sheet>
      )}
      {bank && (
        <MetaChallengeBank
          onClose={() => setBank(null)}
          isPicked={(c) => ev.pieces.some((p) => p.text === c.text)}
          onPick={(c) => {
            if (ev.pieces.some((p) => p.text === c.text)) return notify('Já está no evento', 'Escolha outro desafio.');
            if (!guard((d) => (bank === 'add' ? addPiece(d, ev.id, c, today) : swapPiece(d, ev.id, bank.id, c, today)))) return;
            notify(bank === 'add' ? 'Peça posta' : 'Peça trocada', c.kind === 'unico' ? 'Virou tarefa, sem prazo.' : paused ? 'Virou hábito, pausado junto com o evento.' : c.kind === 'diario' ? 'Virou hábito e bloco na rotina do evento.' : 'Virou hábito em Corpo e mente.');
            setBank(null);
          }}
        />
      )}
      {edit && <EventoSheet ev={ev} onClose={() => setEdit(false)} />}
      {sheet}
    </section>
  );
}

export const DURACOES = [
  { value: '7', label: '7 dias' },
  { value: '21', label: '21 dias' },
  { value: '30', label: '30 dias' },
  { value: '0', label: 'Sem fim' },
];

/** Novo evento (pelo +) ou editar o nome e a duração; excluir não apaga hábitos nem tarefas. */
export function EventoSheet({ ev, onClose }: { ev?: Evento; onClose: () => void }) {
  const { update } = useStore();
  const { guard, sheet } = useCargaGuard();
  const today = todayISO();
  const [name, setName] = useState(ev?.name ?? '');
  const [days, setDays] = useState(String(ev?.days ?? 30));
  const n = Number(days) || null;
  const save = () => {
    if (!name.trim()) return notify('Falta o nome', 'Ex.: Modo Caverna.');
    if (ev) update((d) => renameEvento(d, ev.id, name, n));
    else if (!guard((d) => createEvento(d, name, n, today))) return;
    if (!ev) notify('Evento criado', 'Agora ponha desafios do banco como peças.');
    onClose();
  };
  const del = async () => {
    if (!ev || !(await ask(`Excluir "${ev.name}"?`, { text: 'Os hábitos e as tarefas dele continuam.' }))) return;
    update((d) => removeEvento(d, ev.id, today));
    onClose();
  };
  return (
    <Sheet title={ev ? 'Editar evento' : 'Novo evento'} onClose={onClose}
      footer={
        <div className="btn-row">
          {ev && <button type="button" className="btn danger" onClick={del}>Excluir</button>}
          <button type="button" className="btn primary" onClick={save}>{ev ? 'Salvar' : 'Criar'}</button>
        </div>
      }
    >
      <label className="field">
        <span className="field-label">Nome</span>
        <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Modo Caverna" />
      </label>
      <span className="field-label">Duração</span>
      <Chips label="Duração" value={DURACOES.some((x) => x.value === days) ? days : null} onChange={setDays} options={DURACOES} />
      <label className="field">
        <span className="field-label">Ou quantos dias</span>
        <input className="input" type="number" inputMode="numeric" min={0} value={days === '0' ? '' : days} onChange={(e) => setDays(e.target.value || '0')} placeholder="Sem fim" />
      </label>
      {sheet}
    </Sheet>
  );
}

