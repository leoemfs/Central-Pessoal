/**
 * E69 (parte 2): "Avisos e widgets" (Aviso · Widget · Os dois · Desligado), o widget Agenda (Semana · Mês)
 * e o widget Atalhos dos módulos. Regras em `widgets.ts`.
 */
import { useMemo } from 'react';
import { useStore } from './store';
import { go } from './router';
import { Icon, Segmented, Sheet, notify } from './ui';
import { agendaMonth, agendaWeek, dualList, MODES, modeOf, nextEvents, setMode, type AgendaView, type NoticeMode } from './widgets';
import { formatMonth, fromISO, monthKey, pad, todayISO, WEEKDAYS } from './utils';
import { homeShortcuts } from './modules/Mais';
import type { AppData } from './types';

const setNotices = (d: AppData, patch: Partial<AppData['settings']['notices']>): AppData => ({
  ...d,
  settings: { ...d.settings, notices: { ...d.settings.notices, ...patch } },
});

const MODE_TEXT: Record<NoticeMode, string> = {
  aviso: 'vai para o sino',
  widget: 'fica no Início',
  ambos: 'fica no Início e vai para o sino',
  off: 'não aparece',
};

/** Lista "Aviso · Widget · Desligado" do que pode ser os dois (usada na janela e em Configurações › Notificações). */
export function ModesList() {
  const { data, update } = useStore();
  const modes = data.settings.notices.modes;
  const list = dualList(data.settings.hiddenModules);
  function pick(id: string, label: string, m: NoticeMode) {
    const before = modes;
    update((d) => setNotices(d, { modes: setMode(d.settings.notices.modes, id, m) }));
    notify(`${label}: ${MODE_TEXT[m]}`, undefined, { action: { label: 'Desfazer', fn: () => update((d) => setNotices(d, { modes: before })) } });
  }
  return (
    <div className="aw-list">
      {list.map((x) => (
        <div key={x.id} className="aw-row">
          <span className="aw-text">
            <strong>{x.label}</strong>
            <span className="muted small">{x.hint}</span>
          </span>
          <Segmented label={x.label} options={MODES} value={modeOf(modes, x.id)} onChange={(m) => pick(x.id, x.label, m)} />
        </div>
      ))}
    </div>
  );
}

/** Janela "Avisos e widgets": só o que pode ser os dois (o resto sai e volta no Personalizar cartões). */
export function ModesSheet({ onClose }: { onClose: () => void }) {
  return (
    <Sheet title="Avisos e widgets" onClose={onClose}>
      <p className="muted small" style={{ marginTop: 0 }}>
        <strong>Aviso</strong> pede ação e vai para o sino. <strong>Widget</strong> só mostra e fica no Início. <strong>Os dois</strong> faz as duas coisas. Aqui estão só as coisas que podem ser os dois.
      </p>
      <ModesList />
      <p className="muted small">Confirmações, backup e sincronização são sempre aviso. Os widgets saem do Início deslizando para a esquerda e voltam em ⋮ › Personalizar cartões.</p>
    </Sheet>
  );
}

const dayNum = (d: string) => fromISO(d).getDate();

/** Widget Agenda: a semana (7 dias com bolinhas e os próximos 2) ou o mês (calendário com bolinhas). */
export function AgendaWidget() {
  const { data, update } = useStore();
  const today = todayISO();
  const view = data.settings.notices.agendaView;
  const now = new Date();
  const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const month = monthKey(today);
  const days = useMemo(() => (view === 'mes' ? agendaMonth(data.events, month) : agendaWeek(data.events, today)), [data.events, view, month, today]);
  const next = useMemo(() => nextEvents(data.events, today, hm, 2), [data.events, today, hm]);
  const setView = (v: AgendaView) => update((d) => setNotices(d, { agendaView: v }));
  return (
    <section className="card aw-agenda">
      <div className="card-head">
        <h2>{view === 'mes' ? formatMonth(month) : 'Esta semana'}</h2>
        <Segmented label="Agenda do Início" options={[{ value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mês' }]} value={view} onChange={setView} />
      </div>
      <div className={`aw-cal ${view}`} role="grid" aria-label={view === 'mes' ? formatMonth(month) : 'Esta semana'}>
        {WEEKDAYS.map((w) => (
          <span key={w} className="aw-wd" role="columnheader">
            {w.slice(0, 1)}
          </span>
        ))}
        {days.map((d) => (
          <button
            key={d.date}
            type="button"
            role="gridcell"
            className={`aw-day${d.date === today ? ' today' : ''}${'out' in d && d.out ? ' out' : ''}`}
            aria-label={`Dia ${dayNum(d.date)}: ${d.count} compromisso(s)`}
            onClick={() => go(d.date === today ? 'agenda/hoje' : 'agenda')}
          >
            <span className="aw-num">{dayNum(d.date)}</span>
            <span className="aw-dots" aria-hidden="true">
              {Array.from({ length: Math.min(d.count, 3) }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </button>
        ))}
      </div>
      {view === 'semana' && (
        <ul className="aw-next">
          {next.length === 0 && <li className="muted small">Nenhum compromisso marcado.</li>}
          {next.map((e) => (
            <li key={e.id}>
              <a href="#/agenda">
                <span className="aw-when">
                  {e.date === today ? 'Hoje' : `${WEEKDAYS[fromISO(e.date).getDay()]} ${dayNum(e.date)}`}
                  {e.time ? ` · ${e.time}` : ''}
                </span>
                <span className="aw-title">{e.title}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Widget "Atalhos dos módulos": os favoritos e o menu, até 8, como na gaveta. */
export function ShortcutsWidget() {
  const { data } = useStore();
  const all = homeShortcuts(data);
  const list = all.slice(0, 8);
  if (!list.length) return null;
  return (
    <section className="card aw-short">
      <div className="card-head">
        <h2>Atalhos</h2>
        {all.length > list.length && (
          <a className="link" href="#/mais">
            Todos
          </a>
        )}
      </div>
      <div className="mg-grid small">
        {list.map((m) => (
          <a key={m.id} className="mg-cell" href={m.href}>
            <span className="mg-icon" data-mod={m.id}>
              <Icon name={m.icon} size={22} />
            </span>
            <span className="mg-name">{m.short}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
