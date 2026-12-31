/**
 * E69 (parte 1): sino do Início e central de avisos.
 * Tocar no sino ou puxá-lo para baixo abre a central, que desce até logo acima da barra de baixo;
 * empurrar para cima (pelo indicador, com área larga) ou tocar fora fecha. Deslizar um aviso: direita = feito, esquerda = dispensar.
 * Tocar no aviso abre o menu pequeno: Adiar · Nova data · Editar no módulo. Tudo com Desfazer. Regras em `notices.ts`.
 * E78 parte 3: no modo Vidro e no celular (`nc-vidro`), sem painel: cada aviso é uma peça solta, o X do pé limpa e fecha, e os avisos
 * passam por baixo dele, empilhando (bloco "E78 parte 3" no `styles.css`).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from './store';
import { useCloud } from './cloud';
import { go } from './router';
import { MenuList, useMenuList, type MenuRow } from './PageMenu';
import { afterClose, Icon, notify, Sheet, useBackToClose, type IconName } from './ui';
import { nextText } from './repeteTarefa';
import {
  allNotices, badge, dismissNotices, groupNotices, metaCurta, noticeDate, noticeDone, noticeNewDate, snoozeNotice, snoozeOptions, snoozeUntil, visibleNotices,
  type Notice, type NoticeGroup, type NoticeKind,
} from './notices';
import type { AppData } from './types';
import { todayISO } from './utils';
import { qtyText } from './remedios';
import { dayToques, dismissToques, type Toque } from './toques';
import { LembreteSheet } from './LembreteToque';
import { sessionMinutes } from './sessao';
import { useWeather } from './tempoStore';
import { rainToday } from './tempo';
import type { ToqueId } from './types';
import { useDesktop } from './wide';

const KIND_ICON: Record<NoticeKind, IconName> = {
  conta: 'wallet', tarefa: 'tasks', compromisso: 'calendar', habito: 'sprout', receita: 'coins',
  orcamento: 'pie', vale: 'card', revisao: 'calendarCheck', backup: 'download', nuvem: 'cloud', metamorfose: 'star', aniversario: 'cake', contato: 'people', encontro: 'people', tempo: 'weather', estudo: 'restore', desafio: 'coins', rituais: 'repeat', curso: 'globe', remedio: 'pill',
};
export const TOQUE_ICON: Record<ToqueId, { icon: IconName; tone: string }> = {
  sono: { icon: 'moon', tone: 'purple' }, agua: { icon: 'drop', tone: 'blue' }, diario: { icon: 'journal', tone: 'green' }, jornada: { icon: 'sword', tone: 'green' }, frase: { icon: 'spark', tone: 'orange' }, pessoas: { icon: 'people', tone: 'blue' },
  crescer: { icon: 'grow', tone: 'green' },
  refeicao: { icon: 'utensils', tone: 'orange' },
  planosono: { icon: 'moon', tone: 'purple' },
};
const GROUP_TONE: Record<NoticeGroup, string> = { vencidos: 'red', atrasados: 'orange', hoje: 'green', proximos: 'blue' };

/** Avisos à mostra agora (recalcula a cada minuto, para os adiados voltarem na hora). */
export function useNotices(): Notice[] {
  const { data } = useStore();
  const cloud = useCloud();
  // N16: a previsão (guardada no aparelho) dá o "Hoje vai chover".
  const weather = useWeather(data.settings.weather);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((x) => x + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return useMemo(() => {
    const now = new Date();
    const today = todayISO();
    const backupDays = data.settings.lastBackupAt ? Math.floor((Date.now() - new Date(data.settings.lastBackupAt).getTime()) / 864e5) : null;
    const hasData = data.expenses.length + data.journal.length + data.tasks.length + data.events.length > 0;
    const cloudDays = cloud?.lastSavedAt ? Math.floor((Date.now() - new Date(cloud.lastSavedAt).getTime()) / 864e5) : null;
    const env = {
      needsBackup: hasData && !cloud && (backupDays === null || backupDays > 30),
      backupDays,
      cloudStuck: !!cloud && cloud.status !== 'ok' && cloud.status !== 'salvando' && (cloudDays === null || cloudDays >= 1),
      cloudDays,
      rain: rainToday(weather.fc, now),
    };
    return visibleNotices(allNotices(data, today, now, env), data.settings.notices, now);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, cloud, tick, weather.fc]);
}

/** N14: toques do dia à mostra agora (recalcula a cada minuto, para chegarem na hora). */
export function useToques(): Toque[] {
  const { data } = useStore();
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setTick((x) => x + 1), 60_000);
    return () => window.clearInterval(t);
  }, []);
  return useMemo(() => {
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    return dayToques(data, todayISO(), hm, data.settings.notices.dismissed, sessionMinutes());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, tick]);
}

/** Muda os dados e oferece Desfazer (volta ao que era antes). */
function useAct() {
  const { full, update } = useStore();
  return (fn: (d: AppData) => AppData, title: string, text?: string) => {
    const before = full; // C33: nunca a cópia sem os módulos trancados
    update(fn);
    notify(title, text, { action: { label: 'Desfazer', fn: () => update(() => before) } });
  };
}

/** E78 parte 3: as peças de vidro soltas só existem no modo Vidro e no celular. */
function useVidro(): boolean {
  const { data } = useStore();
  return !useDesktop() && data.settings.frostedGlass && data.settings.glassMode === 'vidro';
}

/** Sino com o número de avisos (vermelho com vencido ou atrasado). Tocar ou puxar para baixo abre a central. */
export function NoticeBell() {
  const { data, update } = useStore();
  const list = useNotices();
  const toques = useToques();
  const b0 = badge(list);
  const b = { count: b0.count + toques.length, urgent: b0.urgent };
  const [open, setOpen] = useState(false);
  const [pull, setPull] = useState<number | null>(null);
  const start = useRef<{ y: number; moved: boolean } | null>(null);
  const tip = !data.settings.notices.tipSeen && b.count > 0;

  function openIt() {
    setOpen(true);
    setPull(null);
    if (!data.settings.notices.tipSeen) update((d) => ({ ...d, settings: { ...d.settings, notices: { ...d.settings.notices, tipSeen: true } } }));
  }
  const down = (e: RPointerEvent<HTMLButtonElement>) => {
    start.current = { y: e.clientY, moved: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: RPointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (dy > 8) s.moved = true;
    if (s.moved) setPull(Math.max(0, dy));
  };
  const up = (e: RPointerEvent<HTMLButtonElement>) => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (!s.moved || dy > 60) openIt();
    else setPull(null);
  };

  return (
    <>
      <button
        type="button"
        className="icon-btn nc-bell"
        aria-label={b.count ? `Notificações: ${b.count}` : 'Notificações'}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          start.current = null;
          setPull(null);
        }}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openIt())}
      >
        <Icon name="bell" />
        {b.count > 0 && <span className={`bell-badge${b.urgent ? '' : ' calm'}`}>{b.count > 99 ? '99+' : b.count}</span>}
        {tip && (
          <span className="bell-tip" aria-hidden="true">
            puxe <Icon name="down" size={12} />
          </span>
        )}
      </button>
      {(open || pull !== null) && <NoticeCenter list={list} toques={toques} pull={open ? null : pull} onClose={() => setOpen(false)} />}
    </>
  );
}

/** A central: desce do topo até logo acima da barra de baixo. */
function NoticeCenter({ list, toques, pull, onClose }: { list: Notice[]; toques: Toque[]; pull: number | null; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const list$ = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const vidro = useVidro();

  useEffect(() => {
    // Tela cheia: a barra de baixo sai da tela enquanto a central está aberta (e volta ao fechar).
    document.body.classList.add('notices-open');
    const r = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(r);
      document.body.classList.remove('notices-open');
    };
  }, []);
  // Lista no fim (ou sem rolagem): continuar empurrando para cima leva a central junto e fecha.
  useEffect(() => {
    const el = list$.current;
    if (!el) return;
    let y0: number | null = null;
    let pulling = false;
    const atEnd = () => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const start = (e: TouchEvent) => {
      y0 = e.touches[0].clientY;
      pulling = false;
    };
    const move = (e: TouchEvent) => {
      if (y0 === null) return;
      const dy = e.touches[0].clientY - y0;
      if (!pulling && dy < -6 && atEnd()) {
        pulling = true;
        y0 = e.touches[0].clientY;
      }
      if (pulling) {
        e.preventDefault();
        setDrag(Math.min(0, e.touches[0].clientY - y0));
      }
    };
    const end = (e: TouchEvent) => {
      if (pulling && y0 !== null) {
        const dy = (e.changedTouches[0]?.clientY ?? y0) - y0;
        setDrag(null);
        if (dy < -60) close();
      }
      y0 = null;
      pulling = false;
    };
    el.addEventListener('touchstart', start, { passive: true });
    el.addEventListener('touchmove', move, { passive: false });
    el.addEventListener('touchend', end);
    el.addEventListener('touchcancel', end);
    return () => {
      el.removeEventListener('touchstart', start);
      el.removeEventListener('touchmove', move);
      el.removeEventListener('touchend', end);
      el.removeEventListener('touchcancel', end);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const real = pull === null;
  useBackToClose(() => real && close());

  function close() {
    setShown(false);
    window.setTimeout(onClose, 220);
  }

  // Altura do painel para acompanhar o dedo ao puxar o sino.
  const h = panel.current?.offsetHeight ?? window.innerHeight;
  const offset = pull !== null ? Math.min(0, -h + pull * 1.2) : drag !== null ? Math.min(0, drag) : shown ? 0 : -h - 20;

  const hDown = (e: RPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStart.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const hMove = (e: RPointerEvent<HTMLElement>) => {
    if (dragStart.current === null) return;
    setDrag(Math.min(0, e.clientY - dragStart.current));
  };
  const hUp = (e: RPointerEvent<HTMLElement>) => {
    if (dragStart.current === null) return;
    const dy = e.clientY - dragStart.current;
    dragStart.current = null;
    setDrag(null);
    if (dy < -60) close();
  };
  const handle = { onPointerDown: hDown, onPointerMove: hMove, onPointerUp: hUp, onPointerCancel: () => ((dragStart.current = null), setDrag(null)) };

  /** Fecha a central e, com ela fechada, segue para a tela pedida. */
  function leave(then?: () => void) {
    close();
    if (then) window.setTimeout(then, 280);
  }

  const moving = drag !== null || pull !== null;
  return createPortal(
    <>
      <div
        className={`notice-dim${vidro ? ' vidro' : ''}${shown || pull !== null ? ' on' : ''}${moving ? ' dragging' : ''}`}
        // No Vidro, o fundo desfocado é esta camada: aparece e some junto com o dedo (fecha logo no começo, para o texto de trás não misturar).
        style={vidro && moving ? { opacity: Math.min(1, Math.max(0, (1 + offset / h) * 2.5)) } : undefined}
        onClick={() => real && close()}
        aria-hidden="true"
      />
      <div
        ref={panel}
        className={`notice-center${vidro ? ' nc-vidro' : ''}${moving ? ' dragging' : ''}`}
        style={{ transform: `translateY(${offset}px)` }}
        role="dialog"
        aria-modal="true"
        aria-label="Avisos"
      >
        <div className="nc-head" {...handle}>
          <h2>Notificações</h2>
          <button
            type="button"
            className="link small nc-modes"
            onClick={() => leave(() => go('ajustes/notificacoes'))}
          >
            Ajustes
          </button>
        </div>
        <div className="nc-list" ref={list$}>
          <NoticeList list={list} toques={toques} leave={leave} vidro={vidro} />
        </div>
        <div className="nc-foot" {...handle}>
          {vidro ? <ClearAndClose list={list} toques={toques} leave={leave} /> : <ClearAll list={list} toques={toques} />}
        </div>
        <div className="nc-grab" {...handle} aria-hidden="true">
          <span />
        </div>
      </div>
    </>,
    document.body,
  );
}

/** A lista de avisos e toques do dia, igual na central (sino) e na coluna do computador (E87). `leave` sai da central antes de mudar de tela. */
function NoticeList({ list, toques, leave, vidro = false }: { list: Notice[]; toques: Toque[]; leave: (then?: () => void) => void; vidro?: boolean }) {
  const today = todayISO();
  const { data, update } = useStore();
  const [avisosOpen, setAvisosOpen] = useState(true);
  const toquesOpen = !data.settings.notices.toques.collapsed;
  const setToquesOpen = (open: boolean) =>
    update((d) => ({ ...d, settings: { ...d.settings, notices: { ...d.settings.notices, toques: { ...d.settings.notices.toques, collapsed: !open } } } }));
  const act = useAct();
  const menu = useNoticeMenu(leave);
  const [remind, setRemind] = useState<ToqueId | null>(null);
  const groups = groupNotices(list);
  // Vidro: a ordem de cada peça, para as de baixo ficarem atrás das de cima na pilha do pé.
  let n$ = 0;
  const ordem = () => ({ '--n': n$++ }) as CSSProperties;

  function done(n: Notice) {
    const opens = n.kind === 'revisao' || n.kind === 'rituais' || n.kind === 'estudo' || n.kind === 'metamorfose' || n.kind === 'curso';
    if (opens || (!n.done && !n.ask)) {
      if (opens) {
        if (n.kind === 'revisao' || n.kind === 'estudo' || n.ref === 'marco') act((d) => dismissNotices(d, [n], today), 'Aviso tirado');
        leave(() => go(n.edit.to));
        return;
      }
      return dismiss(n);
    }
    const msg: Partial<Record<NoticeKind, string>> = { conta: 'Conta paga', tarefa: 'Tarefa concluída', habito: 'Marcado como feito', receita: 'Entrada confirmada', contato: 'Contato marcado', encontro: 'Marcado como visto', desafio: 'Guardado no desafio' };
    if (n.kind === 'remedio') return act((d) => noticeDone(d, n, today), `Somado ao estoque: +${qtyText(data.health.meds.find((m) => m.id === n.ref)?.stock?.box ?? 0)}`);
    const next = n.kind === 'tarefa' ? nextText(data.tasks.find((t) => t.id === n.ref), today) : '';
    act((d) => noticeDone(d, n, today), msg[n.kind] ?? 'Feito', next || undefined);
  }
  function dismiss(n: Notice) {
    if (n.sticky) {
      notify('Contas vencidas ficam até serem pagas', 'Dá para adiar tocando no aviso.');
      return;
    }
    act((d) => dismissNotices(d, [n], today), 'Aviso dispensado');
  }
  function openToque(t: Toque) {
    leave(() => go(t.to));
  }
  function dismissToque(t: Toque) {
    act((d) => dismissToques(d, [t.key], today), 'Toque dispensado por hoje');
  }
  function notYet(n: Notice) {
    if (n.kind === 'encontro') return act((d) => dismissNotices(d, [n], today), 'Tudo bem, fica para a próxima');
    act((d) => snoozeNotice(d, n.key, snoozeUntil('amanha0', new Date()), new Date()), 'Pergunto de novo amanhã');
  }

  return (
    <>
      {groups.length === 0 && toques.length === 0 && (
        <div className="nc-empty">
          <Icon name="check" size={28} />
          <strong>Tudo em dia</strong>
          <span className="muted small">Nenhum aviso agora.</span>
        </div>
      )}
      {groups.length > 0 && <GroupHead label="Avisos" count={list.length} open={avisosOpen} onToggle={() => setAvisosOpen(!avisosOpen)} />}
      {!avisosOpen && groups.length > 0 && (vidro ? (
        <Pilha
          icon={KIND_ICON[groups[0].items[0].kind]}
          tone={GROUP_TONE[groups[0].id]}
          lines={groups.flatMap((g) => g.items).map((n) => ({ key: n.key, title: n.title, meta: metaCurta(n) }))}
          style={ordem()}
          onOpen={() => setAvisosOpen(true)}
        />
      ) : (
        <button type="button" className="nc-stack" onClick={() => setAvisosOpen(true)}>
          <span className="nc-title">{groups[0].items[0].title}</span>
          <span className="nc-meta">{list.length > 1 ? `+ ${list.length - 1} ${list.length === 2 ? 'aviso' : 'avisos'} · toque para abrir` : 'Toque para abrir'}</span>
        </button>
      ))}
      {avisosOpen && groups.map((g) => {
        const canClear = g.items.some((n) => !n.sticky);
        return (
          <section key={g.id} className="nc-group">
            <div className={`nc-group-head ${GROUP_TONE[g.id]}`}>
              <span>{g.label}</span>
              {canClear && (
                <button type="button" className="link small" onClick={() => act((d) => dismissNotices(d, g.items, today), `${g.label}: limpo`)}>
                  Limpar
                </button>
              )}
            </div>
            {g.items.map((n) => (
              <SwipeNotice key={n.key} n={n} tone={GROUP_TONE[n.group]} style={ordem()} onDone={() => done(n)} onDismiss={() => dismiss(n)} onNotYet={() => notYet(n)} onOpen={(at) => (n.kind === 'curso' ? done(n) : menu.open(at, n))} />
            ))}
          </section>
        );
      })}
      {toques.length > 0 && (
        <>
          <GroupHead label="Toques do dia" count={toques.length} open={toquesOpen} onToggle={() => setToquesOpen(!toquesOpen)} />
          {toquesOpen ? (
            toques.map((t) => <ToqueCard key={t.key} t={t} style={ordem()} onOpen={() => openToque(t)} onDismiss={() => dismissToque(t)} onRemind={() => setRemind(t.id)} />)
          ) : vidro ? (
            <Pilha
              icon={TOQUE_ICON[toques[0].id].icon}
              tone={TOQUE_ICON[toques[0].id].tone}
              lines={toques.map((t) => ({ key: t.key, title: t.title, meta: t.meta }))}
              style={ordem()}
              onOpen={() => setToquesOpen(true)}
            />
          ) : (
            <button type="button" className="nc-stack" onClick={() => setToquesOpen(true)}>
              <span className="nc-title">{toques[0].title}</span>
              <span className="nc-meta">{toques.length > 1 ? `+ ${toques.length - 1} ${toques.length === 2 ? 'toque' : 'toques'} · toque para abrir` : 'Toque para abrir'}</span>
            </button>
          )}
        </>
      )}
      {menu.node}
      {remind && <LembreteSheet id={remind} onClose={() => setRemind(null)} onLeave={() => leave()} />}
    </>
  );
}

/** O que "Limpar tudo" tira (contas vencidas ficam). Sem nada para tirar, devolve null. */
function useClearAll(list: Notice[], toques: Toque[]): (() => void) | null {
  const today = todayISO();
  const act = useAct();
  const clearable = list.filter((n) => !n.sticky);
  if (clearable.length + toques.length === 0) return null;
  return () => act((d) => dismissToques(dismissNotices(d, clearable, today), toques.map((t) => t.key), today), 'Notificações limpas');
}

function ClearAll({ list, toques }: { list: Notice[]; toques: Toque[] }) {
  const clear = useClearAll(list, toques);
  if (!clear) return null;
  return (
    <button type="button" className="btn soft" onClick={clear}>
      Limpar tudo
    </button>
  );
}

/** E78 parte 3: o X redondo do pé limpa e fecha num toque só (o Desfazer aparece na tela de trás). Sem nada para limpar, só fecha. */
function ClearAndClose({ list, toques, leave }: { list: Notice[]; toques: Toque[]; leave: (then?: () => void) => void }) {
  const clear = useClearAll(list, toques);
  return (
    <button type="button" className="nc-limpa" aria-label={clear ? 'Limpar tudo e fechar' : 'Fechar'} onClick={() => leave(clear ?? undefined)}>
      <Icon name="x" size={24} />
    </button>
  );
}

/** E78 parte 3: grupo recolhido no Vidro: os 3 primeiros em uma linha cada, o número no canto do ícone e a ponta das peças de trás. */
function Pilha({ icon, tone, lines, style, onOpen }: { icon: IconName; tone: string; lines: { key: string; title: string; meta: string }[]; style: CSSProperties; onOpen: () => void }) {
  return (
    <button type="button" className="nc-stack" data-atras={Math.min(2, lines.length - 1)} style={style} onClick={onOpen}>
      <i className="nc-fecha" aria-hidden="true" />
      <span className={`nc-icon ${tone}`}>
        <Icon name={icon} size={20} />
        {lines.length > 1 && <b aria-hidden="true">{lines.length > 99 ? '99+' : lines.length}</b>}
      </span>
      <span className="nc-linhas">
        {lines.slice(0, 3).map((l) => (
          <span key={l.key}>
            <strong>{l.title}</strong> {l.meta}
          </span>
        ))}
      </span>
    </button>
  );
}

/** E87: Notificações sempre à vista na coluna da direita (tela de 1000 px ou mais). O sino do topo some: os avisos já estão aqui. */
export function NoticeColumn({ onCollapse, folded, onFold }: { onCollapse: () => void; folded?: boolean; onFold?: () => void }) {
  const list = useNotices();
  const toques = useToques();
  // E106: recolhida, vira uma linha com o número; a linha inteira abre (no teclado, a seta).
  const count = list.length + toques.length;
  return (
    <section className={`ncol${folded ? ' folded' : ''}`} aria-label="Notificações">
      <div className="ncol-head">
        <h2 onClick={folded ? onFold : undefined}>
          Notificações
          {folded && count > 0 && <span className={`bell-badge${badge(list).urgent ? '' : ' calm'}`}>{count > 99 ? '99+' : count}</span>}
        </h2>
        {!folded && (
          <button type="button" className="link small nc-modes" onClick={() => go('ajustes/notificacoes')}>
            Ajustes
          </button>
        )}
        {onFold && (
          <button type="button" className="rail-toggle" onClick={onFold} aria-expanded={!folded} aria-label={folded ? 'Abrir as Notificações' : 'Recolher as Notificações'} title={folded ? 'Abrir' : 'Recolher'}>
            <Icon name={folded ? 'down' : 'up'} size={18} />
          </button>
        )}
        <button type="button" className="rail-toggle" onClick={onCollapse} aria-label="Recolher a coluna" title="Recolher a coluna">
          <Icon name="dright" size={18} />
        </button>
      </div>
      {!folded && (
        <div className="nc-list">
          <NoticeList list={list} toques={toques} leave={(then) => then?.()} />
          <div className="nc-foot">
            <ClearAll list={list} toques={toques} />
          </div>
        </div>
      )}
    </section>
  );
}

/** E87: coluna recolhida: o sino com o número é o primeiro ícone da faixa e abre a coluna. */
export function NoticeRailBell({ onOpen }: { onOpen: () => void }) {
  const b0 = badge(useNotices());
  const count = b0.count + useToques().length;
  return (
    <button type="button" className="quick-rail-sc ncol-bell" onClick={onOpen} title="Notificações" aria-label={count ? `Notificações: ${count}. Abrir a coluna` : 'Notificações. Abrir a coluna'}>
      <Icon name="bell" size={20} />
      {count > 0 && <span className={`bell-badge${b0.urgent ? '' : ' calm'}`}>{count > 99 ? '99+' : count}</span>}
    </button>
  );
}

/** Cabeçalho de grupo, no estilo do Android: nome, contagem e a seta ^ para recolher. */
function GroupHead({ label, count, open, onToggle }: { label: string; count: number; open: boolean; onToggle: () => void }) {
  return (
    <div className="nc-sect">
      <strong>
        {label} <span>({count})</span>
      </strong>
      <button type="button" className={`nc-fold${open ? '' : ' closed'}`} aria-expanded={open} aria-label={open ? `Recolher ${label}` : `Abrir ${label}`} onClick={onToggle}>
        <Icon name="up" size={18} />
      </button>
    </div>
  );
}

/** Um toque do dia: cartão com hora, botão da área certa e × para dispensar por hoje. */
function ToqueCard({ t, style, onOpen, onDismiss, onRemind }: { t: Toque; style: CSSProperties; onOpen: () => void; onDismiss: () => void; onRemind: () => void }) {
  const ic = TOQUE_ICON[t.id];
  return (
    <div className="nc-toque" style={style}>
      <i className="nc-fecha" aria-hidden="true" />
      <span className={`nc-icon ${ic.tone}`}>
        <Icon name={ic.icon} size={18} />
      </span>
      <div className="nc-toque-body">
        <div className="nc-toque-head">
          <span className="nc-toque-title">{t.title}</span>
          <span className="nc-time">{t.time}</span>
        </div>
        <span className="nc-meta">{t.meta}</span>
        <div className="nc-toque-acts">
          <button type="button" className="nc-act" onClick={onOpen}>
            {t.open}
          </button>
          <button type="button" className={`nc-act nc-remind${t.remind ? ' edit' : ''}`} aria-label={t.remind ? 'Editar lembrete' : undefined} onClick={onRemind}>
            <Icon name={t.remind ? 'edit' : 'bell'} size={14} /> {t.remind ? 'Editar' : 'Tornar lembrete'}
          </button>
        </div>
      </div>
      <button type="button" className="icon-btn nc-x" aria-label="Dispensar por hoje" onClick={onDismiss}>
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

/** Um aviso que desliza: direita = feito, esquerda = dispensar. Tocar abre o menu do aviso. */
function SwipeNotice({ n, tone, style, onDone, onDismiss, onNotYet, onOpen }: { n: Notice; tone: string; style: CSSProperties; onDone: () => void; onDismiss: () => void; onNotYet: () => void; onOpen: (at: HTMLElement) => void }) {
  const [dx, setDx] = useState(0);
  const [gone, setGone] = useState<'l' | 'r' | null>(null);
  // Vidro: a peça é transparente; o "Dispensar" de baixo só aparece (e ela só fecha) do começo do deslize até voltar ao lugar.
  const [slide, setSlide] = useState(false);
  const back = useRef(0);
  useEffect(() => () => window.clearTimeout(back.current), []);
  const s = useRef<{ x: number; y: number; axis: 'x' | 'y' | null } | null>(null);
  const w = useRef(300);

  const down = (e: RPointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('.nc-act')) return;
    s.current = { x: e.clientX, y: e.clientY, axis: null };
    w.current = e.currentTarget.offsetWidth;
  };
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st) return;
    const x = e.clientX - st.x;
    const y = e.clientY - st.y;
    if (!st.axis && Math.abs(x) + Math.abs(y) > 8) {
      st.axis = Math.abs(x) > Math.abs(y) ? 'x' : 'y';
      if (st.axis === 'x') {
        e.currentTarget.setPointerCapture(e.pointerId);
        window.clearTimeout(back.current);
        setSlide(true);
      }
    }
    if (st.axis === 'x') setDx(x);
  };
  const settle = () => {
    back.current = window.setTimeout(() => setSlide(false), 220);
  };
  const up = () => {
    const st = s.current;
    s.current = null;
    if (!st) return;
    // Toque sem arrastar: quem abre o menu é o clique no texto do aviso.
    if (st.axis !== 'x') return;
    settle();
    const limit = w.current * 0.35;
    if (dx > limit) {
      setGone('r');
      window.setTimeout(onDone, 180);
    } else if (dx < -limit && !n.sticky) {
      setGone('l');
      window.setTimeout(onDismiss, 180);
    } else if (dx < -limit) {
      onDismiss(); // conta vencida: explica e volta
    }
    setDx(0);
  };
  const doneLabel = n.ask ? n.ask.yes : n.done ?? 'Tirar';
  const x = gone === 'r' ? w.current : gone === 'l' ? -w.current : dx;

  return (
    <div className={`nc-swipe${gone ? ' gone' : ''}${slide || gone ? ' slide' : ''}`} style={style}>
      <div className="nc-under" aria-hidden="true">
        <span className="nc-under-done">
          <Icon name="check" size={16} /> {doneLabel}
        </span>
        <span className="nc-under-off">{n.sticky ? 'Fica até pagar' : 'Dispensar'}</span>
      </div>
      <div
        className={`nc-item${dx !== 0 && !gone ? ' dragging' : ''}`}
        style={{ transform: `translateX(${x}px)` }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => ((s.current = null), setDx(0), settle())}
      >
        <i className="nc-fecha" aria-hidden="true" />
        <span className={`nc-icon ${tone}`}>
          <Icon name={KIND_ICON[n.kind]} size={18} />
        </span>
        <button type="button" className="nc-body" aria-haspopup={n.kind === 'curso' ? undefined : 'menu'} onClick={(e) => onOpen(e.currentTarget)}>
          <span className="nc-title">{n.title}</span>
          <span className="nc-meta">{n.meta}</span>
        </button>
        {n.ask ? (
          <span className="nc-two">
            <button type="button" className="nc-act" onClick={onDone}>
              {n.ask.yes}
            </button>
            <button type="button" className="nc-act no" onClick={onNotYet}>
              {n.ask.no}
            </button>
          </span>
        ) : (
          n.done && (
            <button type="button" className="nc-act" onClick={onDone}>
              {n.done}
            </button>
          )
        )}
      </div>
    </div>
  );
}

/** Menu pequeno do aviso, colado nele: Adiar · Nova data · Editar no módulo. Só a data, que é um campo, abre uma janela. */
function useNoticeMenu(leave: (then?: () => void) => void) {
  const act = useAct();
  const pop = useMenuList<'mais' | 'adiar'>();
  const [n, setN] = useState<Notice | null>(null);
  const [dating, setDating] = useState<Notice | null>(null);

  function rows(view: 'mais' | 'adiar', n: Notice): MenuRow[] {
    if (view === 'adiar') {
      const now = new Date();
      return [
        { back: 'Adiar', run: () => pop.swap('mais') },
        ...snoozeOptions(now).map((o): MenuRow => ({
          icon: 'clock',
          label: o.label,
          end: snoozeUntil(o.id, now).toTimeString().slice(0, 5),
          run: () => {
            pop.close();
            act((d) => snoozeNotice(d, n.key, snoozeUntil(o.id, new Date()), new Date()), `Adiado: ${o.label.toLowerCase()}`);
          },
        })),
      ];
    }
    return [
      { title: n.title },
      { icon: 'clock', label: 'Adiar', run: () => pop.swap('adiar') },
      ...(n.newDate ? [{ icon: 'calendar' as const, label: 'Nova data', run: () => (pop.close(), setDating(n)) }] : []),
      // O menu termina de fechar antes de mudar de tela.
      { icon: 'edit', label: `Editar em ${n.edit.label}`, run: () => (pop.close(), afterClose(() => leave(() => go(n.edit.to)))) },
    ];
  }

  return {
    open(at: HTMLElement, x: Notice) {
      setN(x);
      pop.open(at, 'mais');
    },
    node: (
      <>
        {pop.menu && n && <MenuList anchor={pop.menu.at} view={pop.menu.view} rows={rows(pop.menu.view, n)} label={`Opções de ${n.title}`} onClose={pop.dismiss} />}
        {dating && <NoticeDate n={dating} onClose={() => setDating(null)} />}
      </>
    ),
  };
}

/** Nova data de um aviso (muda no próprio item). */
function NoticeDate({ n, onClose }: { n: Notice; onClose: () => void }) {
  const { data } = useStore();
  const act = useAct();
  const [date, setDate] = useState(() => noticeDate(data, n) ?? todayISO());
  function save() {
    if (!date) return;
    act((d) => noticeNewDate(d, n, date), 'Data mudada');
    onClose();
  }
  return (
    <Sheet title={n.title} onClose={onClose}>
      <div className="nc-date">
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Nova data" />
        <button type="button" className="btn primary" data-salvar="" onClick={save} disabled={!date}>
          Salvar
        </button>
      </div>
    </Sheet>
  );
}
