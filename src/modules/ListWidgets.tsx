import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { toggleItem } from '../lists';
import { addToList, listView, quickListOptions, quickNewList, quickToList, removeFromList, undoQuickNewList } from '../listWidgets';
import { Icon, notify, Sheet, useBackToClose } from '../ui';
import { uid } from '../utils';
import { W, WHead, WMeta } from '../widgetUi';
import { notifyLinked } from './ligaProduto';

/**
 * Widgets de lista (16/12, prévia simples https://claude.ai/artifact/X2bTG7guZMbfWoyiPx4DrM). Regras em `src/listWidgets.ts`.
 * - ListWidget (id `lista:<id>`): um por lista; marcar itens ali mesmo e "+ Adicionar item" (M e G). P: só os 2 primeiros que faltam.
 * - SaveToListMenu: o "Salvar em" do botão Lista do Anotar, compacto e colado no botão, no estilo do ⋮.
 */
type Z = 'P' | 'M' | 'G';
const MAX: Record<Z, number> = { P: 2, M: 3, G: 8 };

export function ListWidget({ listId, size }: { listId: string; size: Z }) {
  const { data, update } = useStore();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const l = data.lists.find((x) => x.id === listId);
  if (!l) return null;
  const v = listView(size === 'P' ? { ...l, items: l.items.filter((i) => !i.done) } : l, MAX[size]);
  const done = l.items.filter((i) => i.done).length;
  const total = l.items.length;
  const complete = total > 0 && done === total;

  const add = (e: FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return setAdding(false);
    const id = uid();
    update((d) => addToList(d, l.id, t, id));
    notifyLinked(update, addToList(data, l.id, t, id), l.id, id);
    setText('');
  };

  return (
    <W to={`listas/${l.id}`} label={l.name} size={size} className="wd-listw">
      <WHead right={total ? (size === 'P' ? `${done}/${total}` : `${done} de ${total}`) : undefined}>{l.name.toUpperCase()}</WHead>
      {size !== 'P' && total > 0 && (
        <span className="wd-bar" aria-hidden="true">
          <b style={{ width: `${Math.round((done / total) * 100)}%` }} />
        </span>
      )}
      {complete ? (
        <WMeta>
          <Icon name="check" size={14} /> Lista completa
        </WMeta>
      ) : total === 0 ? (
        <WMeta>Lista vazia</WMeta>
      ) : (
        <div className="wd-list wd-checks">
          {v.items.map((i) => (
            <button
              key={i.id}
              type="button"
              role="checkbox"
              aria-checked={i.done}
              className={`wd-check${i.done ? ' done' : ''}`}
              onClick={() => update(toggleItem(l.id, i.id))}
            >
              <span className="wd-box" aria-hidden="true">{i.done && <Icon name="check" size={14} />}</span>
              <span className="wd-row-t">{i.text}</span>
            </button>
          ))}
        </div>
      )}
      {size !== 'P' &&
        (adding ? (
          <form className="wd-quick wd-additem" onSubmit={add}>
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              onBlur={() => !text.trim() && setAdding(false)}
              placeholder="Novo item"
              aria-label={`Novo item em ${l.name}`}
              autoComplete="off"
              enterKeyHint="done"
            />
          </form>
        ) : (
          <button type="button" className="wd-addbtn" onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} /> Adicionar item
          </button>
        ))}
    </W>
  );
}

/** Anotar › Lista: menu "Salvar em" (a última lista marcada, + Nova lista). Chama `onDone` depois de salvar. */
export function SaveToListMenu({ anchor, text, onDone, onClose }: { anchor: HTMLElement | null; text: string; onDone: () => void; onClose: () => void }) {
  const { data, update } = useStore();
  const [naming, setNaming] = useState(false);
  const options = quickListOptions(data);

  const pick = (listId: string, name: string) => {
    const id = uid();
    const prev = data.settings.lastQuickList;
    update((d) => quickToList(d, listId, text, id));
    notify(`${text.trim()} foi para ${name}`, undefined, {
      action: { label: 'Desfazer', fn: () => update((d) => ({ ...removeFromList(d, listId, id), settings: { ...d.settings, lastQuickList: prev } })) },
    });
    onDone();
  };

  if (naming) return <NewListSheet text={text} onDone={onDone} onClose={onClose} />;
  return <ListPop anchor={anchor} options={options.map((o) => ({ id: o.list.id, name: o.list.name, last: o.last }))} onPick={pick} onNew={() => setNaming(true)} onClose={onClose} />;
}

/** "+ Nova lista": nome e pronto; a linha já entra nela. */
function NewListSheet({ text, onDone, onClose }: { text: string; onDone: () => void; onClose: () => void }) {
  const { data, update } = useStore();
  const [name, setName] = useState('');
  const create = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    const listId = uid();
    const prev = data.settings.lastQuickList;
    update((d) => quickNewList(d, n, text, listId, uid(), new Date().toISOString()));
    notify(`${text.trim()} foi para ${n.charAt(0).toUpperCase() + n.slice(1)}`, 'Lista nova em Notas › Listas', { action: { label: 'Desfazer', fn: () => update((d) => undoQuickNewList(d, listId, prev)) } });
    onDone();
  };
  return (
    <Sheet title="Nova lista" onClose={onClose}>
      <form onSubmit={create}>
        <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome da lista (ex.: Farmácia)" aria-label="Nome da lista" autoComplete="off" enterKeyHint="done" />
        <button type="submit" className="btn primary block" disabled={!name.trim()} style={{ marginTop: 12 }}>
          Criar e salvar "{text.trim()}"
        </button>
      </form>
    </Sheet>
  );
}

/** Menu compacto colado em cima do botão (como o ⋮, mas abrindo para cima, porque o botão fica no pé do widget). */
function ListPop({
  anchor,
  options,
  onPick,
  onNew,
  onClose,
}: {
  anchor: HTMLElement | null;
  options: { id: string; name: string; last: boolean }[];
  onPick: (id: string, name: string) => void;
  onNew: () => void;
  onClose: () => void;
}) {
  useBackToClose(onClose);
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => first.current?.focus({ preventScroll: true }), []);
  const r = anchor?.getBoundingClientRect();
  const w = Math.min(260, window.innerWidth - 16);
  const left = r ? Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) : 8;
  const style = r ? { bottom: window.innerHeight - r.top + 6, left, width: w } : { top: 60, left, width: w };
  return createPortal(
    <>
      <div
        className="page-menu-shade"
        onPointerDown={(e) => {
          e.preventDefault();
          onClose();
        }}
        onClick={onClose}
      />
      <div className="page-menu list-pop" role="menu" aria-label="Salvar em" style={style} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
        <div className="list-pop-t">Salvar em</div>
        {options.map((o, k) => (
          <button key={o.id} ref={k === 0 ? first : undefined} type="button" role="menuitem" className={o.last ? 'on' : undefined} onClick={() => onPick(o.id, o.name)}>
            <span>{o.name}</span>
            {o.last && <em>última</em>}
          </button>
        ))}
        <button ref={options.length ? undefined : first} type="button" role="menuitem" className="search" onClick={onNew}>
          <Icon name="plus" size={18} />
          <span>Nova lista</span>
        </button>
      </div>
    </>,
    document.body,
  );
}
