import { useState } from 'react';
import { useStore } from './store';
import { moveSide, placeSide, sideCandidates } from './cardLayout';
import { DragGrip, useDrop } from './cardDrag';
import { FAVORITABLE, favoriteItems } from './moduleBar';
import { isHidden } from './setup';
import { useHomeCards } from './modules/Dashboard';
import { Icon } from './ui';
import { NoticeColumn, NoticeRailBell } from './Notices';
import { useNoticeColumn, useWideScreen } from './wide';

/**
 * E35.2: coluna "Sempre à vista" do computador (janela de 1280 px ou mais).
 * Usa os mesmos cartões do Início; os que estão aqui saem do Início enquanto a coluna aparece.
 */
export function SideCards() {
  const wide = useWideScreen();
  const column = useNoticeColumn();
  return wide ? <SideColumn /> : column ? <TabletColumn /> : null;
}

/** E87: no tablet deitado, a coluna mostra só as Notificações (os cartões seguem no Início). */
function TabletColumn() {
  const { data, update } = useStore();
  const show = (midPanel: 'avisos' | 'nenhum') => update((d) => ({ ...d, settings: { ...d.settings, midPanel } }));
  if (data.settings.midPanel === 'avisos')
    return (
      <aside className="quick" aria-label="Notificações">
        <NoticeColumn onCollapse={() => show('nenhum')} />
      </aside>
    );
  return (
    <aside className="quick mini" aria-label="Notificações (recolhida)">
      <button type="button" className="rail-toggle" onClick={() => show('avisos')} aria-label="Abrir as Notificações" title="Abrir as Notificações">
        <Icon name="dleft" size={18} />
      </button>
      <NoticeRailBell onOpen={() => show('avisos')} />
    </aside>
  );
}

function SideColumn() {
  const { data, update } = useStore();
  const { cards, extra } = useHomeCards();
  const [editing, setEditing] = useState(false);
  const ids = data.settings.sideCards;
  const byId = new Map(cards.map((c) => [c.id, c]));
  const shown = ids.flatMap((id) => byId.get(id) ?? []);
  const available = sideCandidates(cards).filter((c) => !ids.includes(c.id));
  const save = (sideCards: string[]) => update((d) => ({ ...d, settings: { ...d.settings, sideCards } }));
  const shortcuts = favoriteItems(data.settings.sideShortcuts).filter((it) => !isHidden(data, it.to));
  const moreShortcuts = FAVORITABLE.filter((f) => !data.settings.sideShortcuts.includes(f.id) && !isHidden(data, f.to));
  const saveShortcuts = (sideShortcuts: string[]) => update((d) => ({ ...d, settings: { ...d.settings, sideShortcuts } }));
  // E74: « » recolhe a coluna numa faixa fina só com os atalhos; os cartões dela voltam ao Início.
  const collapse = (sideCollapsed: boolean) => update((d) => ({ ...d, settings: { ...d.settings, sideCollapsed } }));
  // E73: arrastar com o mouse. Vindo do Início, o cartão entra na coluna (e sai do Início); daqui, muda de lugar.
  const candidates = new Set(sideCandidates(cards).map((c) => c.id));
  const drop = useDrop(
    (d) => !editing && (d.from === 'coluna' || candidates.has(d.id)),
    (d, target) => save(placeSide(ids, d.id, target === 'fim' ? null : target)),
  );

  // E106: cada parte recolhe a si mesma numa linha, e recolher uma abre a outra (nunca as duas fechadas).
  const { sideFold } = data.settings;
  const fold = (next: typeof sideFold) => {
    setEditing(false);
    update((d) => ({ ...d, settings: { ...d.settings, sideFold: next } }));
  };
  // Ao arrastar um cartão do Início, a lista volta para receber o cartão.
  const cardsFolded = sideFold === 'cartoes' && !drop.ok;

  if (data.settings.sideCollapsed)
    return (
      <aside className="quick mini" aria-label="Sempre à vista (recolhida)">
        <button type="button" className="rail-toggle" onClick={() => collapse(false)} aria-label="Abrir a coluna Sempre à vista" title="Abrir a coluna">
          <Icon name="dleft" size={18} />
        </button>
        <NoticeRailBell onOpen={() => collapse(false)} />
        <nav className="quick-rail" aria-label="Atalhos">
          {shortcuts.map((it) => (
            <a key={it.id} className="quick-rail-sc" href={`#/${it.to}`} title={it.label} aria-label={it.label}>
              <span className="mg-icon" data-mod={it.id}>
                <Icon name={it.icon} size={20} />
              </span>
            </a>
          ))}
        </nav>
        {extra}
      </aside>
    );

  if (cardsFolded)
    return (
      <aside className="quick tall" aria-label="Notificações">
        <NoticeColumn onCollapse={() => collapse(true)} onFold={() => fold('avisos')} />
        <button type="button" className="quick-more" onClick={() => fold('nenhuma')} aria-expanded={false} aria-label="Abrir Sempre à vista" title="Abrir">
          <b>Sempre à vista</b>
          <Icon name="up" size={18} />
        </button>
        {extra}
      </aside>
    );

  return (
    <aside className={`quick${editing ? ' editing' : ''}`} aria-label="Sempre à vista">
      <NoticeColumn onCollapse={() => collapse(true)} folded={sideFold === 'avisos'} onFold={() => fold(sideFold === 'avisos' ? 'nenhuma' : 'avisos')} />
      <div className="quick-head">
        <b>Sempre à vista</b>
        <button type="button" className="quick-edit" aria-pressed={editing} onClick={() => setEditing(!editing)}>
          {editing ? 'Pronto' : (
            <>
              <Icon name="edit" size={14} /> Editar
            </>
          )}
        </button>
        <button type="button" className="rail-toggle" onClick={() => fold('cartoes')} aria-expanded aria-label="Recolher Sempre à vista" title="Recolher">
          <Icon name="down" size={18} />
        </button>
      </div>
      <div className="quick-list">
        {(shortcuts.length > 0 || editing) && (
          <nav className="quick-shortcuts" aria-label="Atalhos">
            {shortcuts.map((it) => (
              <span key={it.id} className="quick-sc-wrap">
                <a className="quick-sc" href={`#/${it.to}`}>
                  <span className="mg-icon" data-mod={it.id}>
                    <Icon name={it.icon} size={20} />
                  </span>
                  <span className="quick-sc-name">{it.label}</span>
                </a>
                {editing && (
                  <button type="button" className="quick-sc-x" aria-label={`Tirar o atalho ${it.label}`} onClick={() => saveShortcuts(data.settings.sideShortcuts.filter((x) => x !== it.id))}>
                    <Icon name="x" size={12} />
                  </button>
                )}
              </span>
            ))}
          </nav>
        )}
        {editing && moreShortcuts.length > 0 && (
          <div className="quick-add">
            <span className="muted small">Adicionar atalho</span>
            <div className="quick-add-chips">
              {moreShortcuts.map((f) => (
                <button key={f.id} type="button" onClick={() => saveShortcuts([...data.settings.sideShortcuts, f.id])}>
                  <Icon name="plus" size={14} /> {f.label}
                </button>
              ))}
            </div>
          </div>
        )}
        {shown.map((c, i) => (
          <div
            key={c.id}
            className={`quick-item${editing ? '' : ' drag'}${drop.dragging?.lifted && drop.dragging.id === c.id ? ' dragging' : ''}${drop.over === c.id ? ' drop-before' : ''}`}
            {...drop.props(c.id)}
          >
            {!editing && <DragGrip id={c.id} from="coluna" label={c.label} />}
            {editing && (
              <div className="quick-ctl">
                <strong>{c.label}</strong>
                <button type="button" aria-label={`Subir ${c.label}`} disabled={i === 0} onClick={() => save(moveSide(ids, c.id, -1))}>
                  <Icon name="up" size={16} />
                </button>
                <button type="button" aria-label={`Descer ${c.label}`} disabled={i === shown.length - 1} onClick={() => save(moveSide(ids, c.id, 1))}>
                  <Icon name="down" size={16} />
                </button>
                <button type="button" aria-label={`Tirar ${c.label} da coluna (volta para o Início)`} onClick={() => save(ids.filter((x) => x !== c.id))}>
                  <Icon name="x" size={16} />
                </button>
              </div>
            )}
            <div className="quick-slot" data-empty={`${c.label} (aparece quando houver algo)`}>
              {c.node}
            </div>
          </div>
        ))}
        {drop.ok && (
          <div className={`drop-zone${drop.over === 'fim' ? ' over' : ''}`} {...drop.props('fim')}>
            {drop.dragging?.from === 'inicio' ? 'Solte aqui · sai do Início' : 'Solte aqui · vai para o fim'}
          </div>
        )}
        {shown.length === 0 && !editing && <p className="muted small quick-empty">Nenhum cartão aqui. Arraste um cartão do Início para cá ou toque em Editar.</p>}
        {editing && available.length > 0 && (
          <div className="quick-add">
            <span className="muted small">Adicionar (sai do Início enquanto estiver aqui)</span>
            {available.map((c) => (
              <button key={c.id} type="button" onClick={() => save([...ids, c.id])}>
                <Icon name="plus" size={14} /> {c.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {extra}
    </aside>
  );
}
