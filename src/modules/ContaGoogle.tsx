import { useEffect, useState } from 'react';
import { useStore } from '../store';
import { ask, Chips, Icon, Toggle } from '../ui';
import { formatDate, formatDateTime, relativeDay, toISO, todayISO } from '../utils';
import { calendarSummary, eventsByDay, reminderText, wantedEvents, type CalendarKind, type WantedEvent } from '../calendarSync';
import { connect, disableCalendar, disconnect, enableCalendar, GOOGLE_CLIENT_ID, hasUnsaved, loadGis, syncNow, useCloud } from '../cloud';

type Message = { tone: 'green' | 'red'; text: string };

/** Configurações › Conta Google (N9.1 + N9.2): sincronização automática pelo Drive (pasta escondida do app). */
export function GoogleCard({ onMessage }: { onMessage: (m: Message) => void }) {
  const { data } = useStore();
  const cloud = useCloud();
  const [working, setWorking] = useState(false);

  // Carrega o script do Google antes do toque, para a janela de login abrir na hora.
  useEffect(() => {
    if (GOOGLE_CLIENT_ID) loadGis().catch(() => undefined);
  }, []);

  if (!GOOGLE_CLIENT_ID) return null;

  async function enter() {
    setWorking(true);
    const r = await connect();
    setWorking(false);
    if (r === 'ok') onMessage({ tone: 'green', text: 'Conta Google ligada. Este aparelho agora sincroniza sozinho com os outros pelo seu Drive.' });
    else if (typeof r === 'object') onMessage({ tone: 'red', text: r.aviso });
    else if (r === 'erro') onMessage({ tone: 'red', text: 'Não deu para ligar a conta Google agora. Confira a internet e tente de novo.' });
  }

  async function leave() {
    if (!(await ask('Sair da conta Google neste aparelho?', { text: 'Os dados continuam aqui; só para de sincronizar.', yes: 'Sair', safe: true }))) return;
    disconnect();
    onMessage({ tone: 'green', text: 'Conta Google desligada neste aparelho.' });
  }

  if (!cloud) {
    return (
      <section className="card">
        <div className="card-head">
          <h2>Conta Google</h2>
        </div>
        <p className="muted">
          Sincronize seus dados entre o celular e o computador pelo seu Google Drive, sozinho. Fica numa pasta escondida que só o app enxerga; o app não vê o resto do seu Drive.
        </p>
        <button type="button" className="btn primary block" style={{ marginTop: 14 }} onClick={enter} disabled={working}>
          <Icon name="cloud" size={18} /> {working ? 'Entrando…' : 'Entrar com Google'}
        </button>
      </section>
    );
  }

  const pending = hasUnsaved(data, cloud);
  const statusText =
    cloud.status === 'salvando'
      ? 'Sincronizando…'
      : cloud.status === 'offline'
        ? 'Sem internet: sincroniza quando a conexão voltar.'
        : cloud.status === 'erro'
          ? 'Não deu para sincronizar da última vez. Tenta de novo sozinho.'
          : cloud.lastSavedAt
            ? `Sincronizado: ${formatDateTime(cloud.lastSavedAt)}${pending ? ' · mudanças esperando' : ''}`
            : 'Ainda não sincronizado.';

  return (
    <section className="card">
      <div className="card-head">
        <h2>Conta Google</h2>
        <span className="muted small">{cloud.email}</span>
      </div>

      {cloud.status === 'reconectar' ? (
        <div className="info-box">
          <Icon name="cloud" />
          <div>
            <strong>Toque para continuar sincronizando</strong>
            O acesso ao Google vence depois de um tempo. Um toque e o app volta a sincronizar sozinho.
          </div>
        </div>
      ) : (
        <p className="muted" role="status">
          <Icon name={cloud.status === 'ok' && !pending ? 'checkCircle' : 'cloud'} size={16} /> {statusText}
        </p>
      )}
      <p className="muted small" style={{ marginTop: 6 }}>
        Sincroniza ao abrir o app, ao voltar para ele e segundos depois de cada mudança. Com o app aberto nos dois aparelhos, o que você muda em um aparece no outro em menos de meio minuto.
      </p>

      <CalendarSection
        settings={data.settings.googleCalendar}
        status={cloud.calendar}
        count={wantedEvents(data).length}
        onMessage={onMessage}
      />

      <button type="button" className="btn primary block" style={{ marginTop: 14 }} onClick={() => void syncNow(true)} disabled={cloud.status === 'salvando'}>
        <Icon name="cloud" size={18} /> {cloud.status === 'reconectar' ? 'Continuar sincronizando' : 'Sincronizar agora'}
      </button>
      <button type="button" className="btn ghost" style={{ marginTop: 10, width: '100%' }} onClick={leave}>
        Sair da conta Google
      </button>
    </section>
  );
}

/** N9.5: lembretes pelo Google Agenda (agenda "MyKhaos", só de ida). */
function CalendarSection({ settings, status, count, onMessage }: { settings: { on: boolean }; status: 'ok' | 'permissao' | 'erro' | undefined; count: number; onMessage: (m: Message) => void }) {
  const [working, setWorking] = useState(false);

  async function turnOn() {
    setWorking(true);
    const r = await enableCalendar();
    setWorking(false);
    if (r === 'ok') onMessage({ tone: 'green', text: 'Lembretes ligados: veja a agenda "MyKhaos" no seu Google Agenda. O celular avisa pelo app Google Agenda.' });
    else if (r === 'cancelado') onMessage({ tone: 'red', text: 'Sem a permissão da agenda, os lembretes não podem ser ligados. Na janela do Google, deixe marcada a opção da agenda.' });
    else onMessage({ tone: 'red', text: 'Não deu para ligar os lembretes agora. Tente de novo.' });
  }

  async function turnOff() {
    if (!(await ask('Desligar os lembretes no Google Agenda?', { yes: 'Desligar', safe: true }))) return;
    const remove = await ask('Excluir também o que já está no Google?', { text: 'A agenda "MyKhaos" do Google Agenda e a lista "MyKhaos" do Google Tarefas. Os lembretes são desligados de qualquer jeito.', no: 'Manter lá' });
    setWorking(true);
    await disableCalendar(remove);
    setWorking(false);
    onMessage({ tone: 'green', text: remove ? 'Lembretes desligados; agenda e lista "MyKhaos" excluídas.' : 'Lembretes desligados.' });
  }

  return (
    <div className="google-calendar">
      <div className="toggle-row">
        <div>
          <strong>Google Agenda e Tarefas</strong>
          <span className="muted small">Compromissos e contas vão para a agenda "MyKhaos" do Google Agenda (o celular avisa; só de ida), e as tarefas para a lista "MyKhaos" do Google Tarefas (ida e volta).</span>
        </div>
        <Toggle checked={settings.on} onChange={(v) => void (v ? turnOn() : turnOff())} label="Google Agenda e Tarefas" />
      </div>
      {settings.on && (
        <>
          {status === 'permissao' ? (
            <button type="button" className="btn block" style={{ marginTop: 10 }} onClick={() => void turnOn()} disabled={working}>
              <Icon name="calendar" size={18} /> Dar acesso ao Google Agenda e Tarefas neste aparelho
            </button>
          ) : (
            <a className="set-row gcal-link" href="#/ajustes/conta/agenda">
              <span className="set-text">
                <strong>Google Agenda</strong>
                <span>{status === 'erro' ? 'Não deu para atualizar da última vez' : 'O que vai para a agenda'}</span>
              </span>
              <span className="set-val">{count} {count === 1 ? 'aviso' : 'avisos'}</span>
              <Icon name="right" size={18} />
            </a>
          )}
        </>
      )}
    </div>
  );
}

type Part = 'events' | 'bills' | 'tasks' | 'meds';
const KINDS: Record<CalendarKind, { label: string; color: string; href: string }> = {
  evento: { label: 'Compromisso', color: 'var(--blue, #3b82f6)', href: '#/agenda' },
  conta: { label: 'Conta', color: 'var(--orange, #f59e0b)', href: '#/financas' },
  tarefa: { label: 'Tarefa', color: 'var(--accent)', href: '#/tarefas' },
  remedio: { label: 'Remédio', color: '#ec4899', href: '#/saude' },
  rotina: { label: 'Rotina', color: '#a855f7', href: '#/rotinas' },
  toque: { label: 'Lembrete', color: '#14b8a6', href: '#/ajustes/notificacoes' },
};
type Filter = 'tudo' | CalendarKind;

/** "Atualizada hoje, 14:32" (ou "ontem", ou a data). */
function updatedText(at: string): string {
  const d = new Date(at);
  const day = toISO(d);
  const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const rel = relativeDay(day);
  return `Atualizada ${rel === 'Hoje' || rel === 'Ontem' ? rel.toLowerCase() : `em ${formatDateTime(at).slice(0, 10)}`}, ${hm}`;
}

/** "Hoje · ter, 8 dez" */
function dayTitle(day: string): string {
  const wd = formatDate(day, { weekday: 'short' }).replace('.', '');
  const dm = formatDate(day, { day: 'numeric', month: 'short' }).replace(' de ', ' ');
  const rel = relativeDay(day);
  return `${rel === 'Hoje' || rel === 'Amanhã' ? `${rel} · ` : ''}${wd}, ${dm}`;
}

/** E61: Configurações › Contas e sincronização › Google Agenda: o que está indo para a agenda, por tipo e por dia. */
export function CalendarPage() {
  const { data, update } = useStore();
  const cloud = useCloud();
  const [filter, setFilter] = useState<Filter>('tudo');
  const g = data.settings.googleCalendar;

  if (!cloud || !g.on) {
    return (
      <section className="card">
        <p className="muted">O Google Agenda está desligado. Ligue em Contas e sincronização para ver aqui o que vai para a agenda.</p>
        <a className="btn primary block" style={{ marginTop: 14 }} href="#/ajustes/conta">
          <Icon name="calendar" size={18} /> Ir para Contas e sincronização
        </a>
      </section>
    );
  }

  const events = wantedEvents(data, todayISO());
  const sum = calendarSummary(events);
  const setPart = (part: Part, v: boolean) => update((d) => ({ ...d, settings: { ...d.settings, googleCalendar: { ...d.settings.googleCalendar, [part]: v } } }));
  const line = (k: CalendarKind, when: string) => `${sum[k].count} nos próximos ${sum[k].days} dias · ${when}`;
  const parts: { id: Part; kind: CalendarKind; label: string; hint: string }[] = [
    { id: 'events', kind: 'evento', label: 'Compromissos', hint: line('evento', 'aviso 1 dia antes e 30 min antes; sem hora, às 9h') },
    { id: 'bills', kind: 'conta', label: 'Contas a pagar', hint: line('conta', 'aviso às 9h, com o valor') },
    { id: 'tasks', kind: 'tarefa', label: 'Tarefas', hint: `${line('tarefa', 'as com 🔔, aviso às 9h')}. Todas com prazo vão para o Google Tarefas.` },
    { id: 'meds', kind: 'remedio', label: 'Remédios', hint: line('remedio', 'na hora de cada dose') },
  ];
  const shown = filter === 'tudo' ? events : events.filter((e) => e.kind === filter);
  const chips: { value: Filter; label: string; count: number }[] = [
    { value: 'tudo', label: 'Tudo', count: events.length },
    { value: 'evento', label: 'Compromissos', count: sum.evento.count },
    { value: 'conta', label: 'Contas', count: sum.conta.count },
    { value: 'tarefa', label: 'Tarefas', count: sum.tarefa.count },
    ...(sum.remedio.count ? [{ value: 'remedio' as Filter, label: 'Remédios', count: sum.remedio.count }] : []),
    ...(sum.rotina.count ? [{ value: 'rotina' as Filter, label: 'Rotina', count: sum.rotina.count }] : []),
    ...(sum.toque.count ? [{ value: 'toque' as Filter, label: 'Lembretes', count: sum.toque.count }] : []),
  ];
  const syncing = cloud.status === 'salvando';

  return (
    <>
      <div className="gcal-top">
        <p className="muted small" role="status">
          {cloud.calendar === 'erro' ? 'Não deu para atualizar da última vez' : cloud.calendar === 'permissao' ? 'Falta dar acesso à agenda neste aparelho' : cloud.calendarAt ? updatedText(cloud.calendarAt) : 'Ainda não atualizada'}
        </p>
        <button type="button" className="btn small" onClick={() => void syncNow(true)} disabled={syncing}>
          <Icon name="cloud" size={16} /> {syncing ? 'Atualizando…' : 'Atualizar agora'}
        </button>
      </div>

      <section className="card" data-lista>
        <div className="grade-pc">
        {parts.map((p) => (
          <div className="toggle-row" key={p.id}>
            <span className="gcal-dot" style={{ background: KINDS[p.kind].color }} aria-hidden />
            <div>
              <strong>{p.label}</strong>
              <span className="muted small">{g[p.id] ? p.hint : 'Desligado: não vai para a agenda'}</span>
            </div>
            <Toggle checked={g[p.id]} onChange={(v) => setPart(p.id, v)} label={p.label} />
          </div>
        ))}
        </div>
        {sum.rotina.count > 0 && (
          <p className="muted small" style={{ marginTop: 10 }}>
            Blocos da rotina com 🔔: {line('rotina', 'na hora do bloco')}. Liga e desliga em cada bloco, nas Rotinas.
          </p>
        )}
        {sum.toque.count > 0 && (
          <p className="muted small" style={{ marginTop: 10 }}>
            Toques que viraram lembrete: {line('toque', 'na hora escolhida')}. Mude cada um em Configurações › Notificações.
          </p>
        )}
      </section>

      <h3 className="set-block">O que vai para a agenda</h3>
      <Chips<Filter> filter label="Tipo" value={filter} onChange={setFilter} options={chips.map((c) => ({ value: c.value, label: c.label, count: c.count }))} />
      {shown.length === 0 ? (
        <p className="muted small center" style={{ marginTop: 14 }}>Nada indo para a agenda{filter === 'tudo' ? '' : ' deste tipo'} nos próximos dias.</p>
      ) : (
        eventsByDay(shown).map(({ day, items }) => (
          <section key={day} className="gcal-day">
            <h4 className="gcal-day-title">{dayTitle(day)}</h4>
            <div className="set-group">
              {items.map((e) => (
                <GcalItem key={e.id} e={e} />
              ))}
            </div>
          </section>
        ))
      )}
      <p className="muted small center" style={{ marginTop: 16 }}>
        Só de ida: o que você muda no app muda na agenda na próxima sincronização.
      </p>
    </>
  );
}

function GcalItem({ e }: { e: WantedEvent }) {
  const k = KINDS[e.kind];
  return (
    <a className="set-row gcal-item" href={k.href}>
      <span className="gcal-time">{e.start.slice(11, 16)}</span>
      <span className="gcal-dot" style={{ background: k.color }} aria-hidden />
      <span className="set-text">
        <strong>{e.title}</strong>
        <span>
          {k.label} · {reminderText(e)}
        </span>
      </span>
      <Icon name="right" size={18} />
    </a>
  );
}
