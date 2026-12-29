import { useEffect, useState } from 'react';
import { cleanAddress, go } from '../../router';
import type { StudyWish } from '../../types';
import { newNotebook } from '../../estudos';
import {
  addReason, addWish, editWish, findWish, patchWish, removeReason, removeWish, renameReason, wishBadge, wishBook, wishChips, wishIdeas, wishLine, wishLists, wishStarted, type WishForm,
} from '../../queroAprender';
import { slug } from '../../estudosCatalogo';
import { parseVideoLink } from '../../videoLink';
import { Chips, Field, Icon, notify, Sheet, type IconName } from '../../ui';
import { formatDMY, putBack, todayISO, toISO, uid } from '../../utils';
import { BookSheet } from './Livros';
import { AddSheet } from './Semana';
import { nowISO, SourceCard, useStudy } from './shared';

/** Ícone e cor do motivo. Os que a pessoa cria usam a etiqueta. */
const LOOK: Record<string, { icon: IconName; tone: string }> = {
  Curiosidade: { icon: 'bulb', tone: 'orange' },
  Profissional: { icon: 'briefcase', tone: 'blue' },
  Pessoal: { icon: 'sprout', tone: 'green' },
};
const lookOf = (cat: string) => LOOK[cat] ?? { icon: 'tag' as IconName, tone: '' };
const dm = (d: string) => formatDMY(d).slice(0, 5);

function ReasonTile({ cat }: { cat: string }) {
  const l = lookOf(cat);
  return (
    <span className={`tile-icon small${l.tone ? ` st-${l.tone}` : ''}`}>
      <Icon name={l.icon} size={18} />
    </span>
  );
}

type Open = { kind: 'tema' | 'editar' | 'livro' | 'horario'; id: string } | { kind: 'novo' } | { kind: 'motivos' };
export type WishExtra = { label: string; hint: string; icon: IconName; run: () => void; cats?: boolean };

/**
 * M83: aba Quero aprender da Biblioteca. Devolve as fichas dos motivos (bloco preso do topo), a lista, as janelas
 * e o que entra no + desta aba. `ask` = tema pedido pelo endereço (busca).
 */
export function useQueroAprender(ask: string, askN: number) {
  const { study, set } = useStudy();
  const [filter, setFilter] = useState('todos');
  const [open, setOpen] = useState<Open | null>(null);
  const [showDone, setShowDone] = useState(false);
  const today = todayISO();
  const cur = filter === 'todos' || study.wishCats.includes(filter) ? filter : 'todos';
  const { open: list, done } = wishLists(study, cur);
  const ideas = cur === 'todos' ? wishIdeas(study) : [];
  const wish = open && 'id' in open ? study.wishes.find((w) => w.id === open.id) : undefined;
  const close = () => setOpen(null);

  useEffect(() => {
    if (!ask) return;
    if (study.wishes.some((w) => w.id === ask)) setOpen({ kind: 'tema', id: ask });
    cleanAddress('estudos/biblioteca/aprender');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ask, askN]);

  const save = (items: WishForm[]) => {
    const now = nowISO();
    // De trás para a frente: a lista fica na ordem em que as sugestões aparecem.
    set((s) => [...items].reverse().reduce((x, i) => addWish(x, i, uid(), now), s));
    notify(items.length === 1 ? 'Tema guardado' : `${items.length} temas guardados`);
  };

  const row = (w: StudyWish) => {
    const badge = w.doneAt ? '' : wishBadge(study, w, today);
    const line = w.doneAt ? `Aprendi em ${dm(w.doneAt)}` : wishLine(w);
    return (
      <li key={w.id}>
        <button type="button" className="row" data-item={w.id} onClick={() => setOpen({ kind: 'tema', id: w.id })}>
          <ReasonTile cat={w.cat} />
          <span className="tile-text">
            <span className="row-title">{w.title}</span>
            {line && <span className="muted small qa-line">{line}</span>}
          </span>
          {badge && <span className="pill">{badge}</span>}
          <Icon name="right" size={18} />
        </button>
      </li>
    );
  };

  const chips =
    study.wishes.length > 0 && study.wishCats.length > 0 ? (
      <Chips<string>
        filter
        label="Motivo"
        value={cur}
        onChange={setFilter}
        options={wishChips(study).map((c) => ({
          value: c.value,
          count: c.count,
          label:
            c.value === 'todos' ? (
              'Todos'
            ) : (
              <>
                <Icon name={lookOf(c.value).icon} size={16} /> {c.value}
              </>
            ),
        }))}
      />
    ) : null;

  const body = (
    <>
      {list.length > 0 && (
        <section className="card">
          <ul className="list">{list.map(row)}</ul>
        </section>
      )}
      {!list.length &&
        (study.wishes.length ? (
          <p className="muted">{cur === 'todos' ? 'Nenhum tema esperando. Use o + para guardar outro.' : 'Nenhum tema com este motivo.'}</p>
        ) : (
          <p className="muted">Guarde aqui o que você quer aprender, mesmo sem curso nem livro. Use o +, ou comece por uma destas sugestões.</p>
        ))}
      {ideas.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Sugestões</h2>
            {ideas.length > 1 && (
              <button type="button" className="link" onClick={() => save(ideas)}>
                Guardar todos
              </button>
            )}
          </div>
          <ul className="list">
            {ideas.map((i) => (
              <li key={i.title} className="row">
                <ReasonTile cat={i.cat} />
                <span className="tile-text">
                  <span className="row-title">{i.title}</span>
                  <span className="muted small qa-line">{wishLine(i)}</span>
                </span>
                <button type="button" className="btn soft small" onClick={() => save([i])} aria-label={`Guardar ${i.title}`}>
                  Guardar
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {done.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Já aprendi ({done.length})</h2>
            <button type="button" className="link" aria-expanded={showDone} onClick={() => setShowDone((v) => !v)}>
              {showDone ? 'Esconder' : 'Mostrar'}
            </button>
          </div>
          {showDone && <ul className="list">{done.map(row)}</ul>}
        </section>
      )}
    </>
  );

  const sheets = (
    <>
      {open?.kind === 'novo' && <WishSheet cat={cur === 'todos' ? undefined : cur} onClose={close} />}
      {open?.kind === 'motivos' && <ReasonsSheet onClose={close} />}
      {wish && open?.kind === 'tema' && <WishView key={wish.id} wish={wish} onClose={close} onOpen={(kind) => setOpen({ kind, id: wish.id })} />}
      {wish && open?.kind === 'editar' && <WishSheet wish={wish} onClose={() => setOpen({ kind: 'tema', id: wish.id })} onDeleted={close} />}
      {wish && open?.kind === 'livro' && <BookSheet name={wish.book} onClose={() => setOpen({ kind: 'tema', id: wish.id })} />}
      {wish && open?.kind === 'horario' && <AddSheet date={today} name={wish.title} onClose={() => setOpen({ kind: 'tema', id: wish.id })} />}
    </>
  );

  const extra: WishExtra[] = [
    { label: 'Novo tema', hint: 'Algo que você quer aprender', icon: 'bulb', run: () => setOpen({ kind: 'novo' }) },
    { label: 'Motivos dos temas', hint: 'Curiosidade, Profissional, Pessoal e os seus', icon: 'tag', run: () => setOpen({ kind: 'motivos' }), cats: true },
  ];
  return { chips, body, sheets, extra };
}

/** O tema aberto: o que foi guardado e os três jeitos de começar. */
function WishView({ wish: w, onClose, onOpen }: { wish: StudyWish; onClose: () => void; onOpen: (kind: 'editar' | 'livro' | 'horario') => void }) {
  const { study, set } = useStudy();
  const today = todayISO();
  const { pack, notebookId, slot } = wishStarted(study, w, today);
  const book = wishBook(study, w);
  const look = lookOf(w.cat);

  function leave(to: string) {
    onClose();
    go(to);
  }
  function notebook() {
    if (notebookId) return leave(`estudos/notebook/${notebookId}`);
    const nb = newNotebook(w.title, null, null, nowISO(), w.why);
    set((s) => patchWish({ ...s, notebooks: [nb, ...s.notebooks] }, w.id, { notebookId: nb.id }));
    notify('Notebook criado', 'Está também em Meus notebooks.');
    leave(`estudos/notebook/${nb.id}`);
  }
  const start = (icon: IconName, title: string, sub: string, run: () => void) => (
    <li>
      <button type="button" className="row" onClick={run}>
        <span className="tile-icon small st-green">
          <Icon name={icon} size={18} />
        </span>
        <span className="tile-text">
          <span className="row-title">{title}</span>
          <span className="muted small">{sub}</span>
        </span>
        <Icon name="right" size={18} />
      </button>
    </li>
  );
  return (
    <Sheet
      size="side"
      item={w.id}
      title={w.title}
      onClose={onClose}
      footer={
        <div className="btn-row">
          <button type="button" className="btn" onClick={() => onOpen('editar')}>
            Editar
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              set((s) => patchWish(s, w.id, { doneAt: w.doneAt ? null : today }));
              onClose();
              if (w.doneAt) notify('Tema de volta à lista');
              else notify('Tema aprendido', 'Ele fica em "Já aprendi", no fim da lista.');
            }}
          >
            {w.doneAt ? 'Voltar para a lista' : 'Já aprendi'}
          </button>
        </div>
      }
    >
      <div className="qa-view">
        <div className="qa-top">
          {w.cat && (
            <span className={`pill${look.tone ? ` ${look.tone}` : ''}`}>
              <Icon name={look.icon} size={14} /> {w.cat}
            </span>
          )}
          <span className="muted small">{w.doneAt ? `Aprendi em ${dm(w.doneAt)}` : `Guardado em ${dm(toISO(new Date(w.createdAt)))}`}</span>
        </div>
        {w.why && <p className="qa-why">{w.why}</p>}
        {w.book && (
          <div className="st-res">
            <span className="st-res-main">
              <span className="st-res-icon">
                <Icon name="book" size={18} />
              </span>
              <span className="st-res-text">
                <b>{w.book}</b>
                <small>{book ? 'Na sua estante' : 'Livro indicado'}</small>
              </span>
            </span>
            <button type="button" className="link" onClick={() => (book ? leave('estudos/biblioteca/livros') : onOpen('livro'))}>
              {book ? 'Ver' : 'Anexar'}
            </button>
          </div>
        )}
        {w.url && <SourceCard s={{ title: parseVideoLink(w.url) ? w.title : 'Link guardado', url: w.url, kind: 'site' }} />}
        <h3>{w.doneAt ? 'Continuar' : 'Começar a estudar'}</h3>
        <ul className="list">
          {pack
            ? start('cap', 'Abrir o curso', pack.name, () => leave(`estudos/curso/${slug(pack.id)}`))
            : start('cap', 'Criar um curso', 'Pedido pronto para a IA, já com o tema', () => leave(`estudos/importar-curso/tema-${w.id}`))}
          {start('notebook', 'Abrir um notebook', notebookId ? 'Continuar no caderno deste tema' : 'Um caderno com o nome do tema', notebook)}
          {slot
            ? start('calendar', 'Marcado na Semana', `${dm(slot.date)}, às ${slot.time}`, () => leave(`ciclos/semana/${slot.date}`))
            : start('calendar', 'Marcar horário na Semana', 'Estudo livre, sem precisar de curso', () => onOpen('horario'))}
        </ul>
      </div>
    </Sheet>
  );
}

/** Novo tema e editar tema. Só o nome é preciso. */
export function WishSheet({ wish, cat: start, onClose, onSaved, onDeleted }: { wish?: StudyWish; cat?: string; onClose: () => void; onSaved?: () => void; onDeleted?: () => void }) {
  const { study, set } = useStudy();
  const [title, setTitle] = useState(wish?.title ?? '');
  const [cat, setCat] = useState(wish ? wish.cat : (start ?? study.wishCats[0] ?? ''));
  const [newCat, setNewCat] = useState<string | null>(null);
  const [why, setWhy] = useState(wish?.why ?? '');
  const [book, setBook] = useState(wish?.book ?? '');
  const [url, setUrl] = useState(wish?.url ?? '');
  const [confirm, setConfirm] = useState(false);
  function save() {
    if (!title.trim()) return notify('Escreva o que você quer aprender');
    const same = findWish(study, title, wish?.id);
    if (same) return notify('Este tema já está na lista', same.doneAt ? 'Está em "Já aprendi".' : undefined);
    const form: WishForm = { title, cat: newCat?.trim() || cat, why, book, url };
    set((s) => (wish ? editWish(s, wish.id, form) : addWish(s, form, uid(), nowISO())));
    onClose();
    onSaved?.();
    notify(wish ? 'Tema salvo' : 'Tema guardado');
  }
  function del() {
    if (!wish) return;
    if (!confirm) return setConfirm(true);
    set((s) => removeWish(s, wish.id));
    (onDeleted ?? onClose)();
    notify('Tema excluído', wish.notebookId && study.notebooks.some((n) => n.id === wish.notebookId) ? 'O notebook dele continua em Meus notebooks.' : undefined);
  }
  return (
    <Sheet
      title={wish ? 'Editar tema' : 'Novo tema'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {wish && (
            <button type="button" className="btn danger" onClick={del}>
              {confirm ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
          <button type="button" className="btn primary" onClick={save}>
            Salvar
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="O que você quer aprender?">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Geopolítica" autoFocus={!wish} />
        </Field>
        <div className="field">
          <span className="field-label">Motivo</span>
          <div className="chips wrap" role="radiogroup" aria-label="Motivo">
            {study.wishCats.map((c) => {
              const on = newCat === null && cat === c;
              return (
                <button key={c} type="button" role="radio" aria-checked={on} className={`chip-btn${on ? ' on' : ''}`} onClick={() => (setCat(on ? '' : c), setNewCat(null))}>
                  <Icon name={lookOf(c).icon} size={16} /> {c}
                </button>
              );
            })}
            <button type="button" className={`chip-btn chip-add${newCat !== null ? ' on' : ''}`} aria-expanded={newCat !== null} onClick={() => setNewCat(newCat === null ? '' : null)}>
              <Icon name="plus" size={16} /> Novo
            </button>
          </div>
          {newCat !== null && <input className="input" style={{ marginTop: 8 }} value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Nome do motivo" aria-label="Nome do motivo novo" autoFocus />}
        </div>
        <Field label="Por que chamou a atenção? (se quiser)">
          <input className="input" value={why} onChange={(e) => setWhy(e.target.value)} placeholder="Ex.: Entender as notícias do mundo" />
        </Field>
        <Field label="Livro indicado (se quiser)">
          <input className="input" value={book} onChange={(e) => setBook(e.target.value)} placeholder="Só o nome; o arquivo você anexa depois" />
        </Field>
        <Field label="Link (se quiser)">
          <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Colar um site ou vídeo" inputMode="url" />
        </Field>
      </div>
    </Sheet>
  );
}

/** Motivos dos temas: criar, renomear e apagar (os temas do motivo apagado ficam sem motivo). */
function ReasonsSheet({ onClose }: { onClose: () => void }) {
  const { study, set } = useStudy();
  const [name, setName] = useState('');
  const [edit, setEdit] = useState<{ from: string; to: string } | null>(null);
  function add() {
    if (!name.trim()) return;
    if (addReason(study, name) === study) return notify('Esse motivo já existe');
    set((s) => addReason(s, name));
    setName('');
  }
  function rename() {
    if (edit) set((s) => renameReason(s, edit.from, edit.to));
    setEdit(null);
  }
  function drop(c: string) {
    const at = study.wishCats.indexOf(c);
    const ids = study.wishes.filter((w) => w.cat === c).map((w) => w.id);
    set((s) => removeReason(s, c));
    notify('Motivo apagado', ids.length ? 'Os temas dele continuam em Todos.' : undefined, {
      action: {
        label: 'Desfazer',
        fn: () => set((s) => ({ ...s, wishCats: s.wishCats.includes(c) ? s.wishCats : putBack(s.wishCats, at, c), wishes: s.wishes.map((w) => (ids.includes(w.id) && !w.cat ? { ...w, cat: c } : w)) })),
      },
    });
  }
  return (
    <Sheet title="Motivos dos temas" onClose={onClose}>
      <div className="form">
        <ul className="list">
          {study.wishCats.map((c) =>
            edit?.from === c ? (
              <li key={c} className="row">
                <input className="input" style={{ flex: 1, minWidth: 0 }} value={edit.to} onChange={(e) => setEdit({ from: c, to: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && rename()} aria-label={`Novo nome de ${c}`} autoFocus />
                <button type="button" className="btn soft small" onClick={rename}>
                  Salvar
                </button>
              </li>
            ) : (
              <li key={c} className="row">
                <ReasonTile cat={c} />
                <span className="tile-text">{c}</span>
                <span className="muted small">{study.wishes.filter((w) => w.cat === c).length}</span>
                <button type="button" className="icon-btn" aria-label={`Renomear ${c}`} onClick={() => setEdit({ from: c, to: c })}>
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Apagar ${c}`}
                  onClick={() => drop(c)}
                >
                  <Icon name="trash" size={16} />
                </button>
              </li>
            ),
          )}
        </ul>
        <Field label="Novo motivo">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Ex.: Viagem" />
        </Field>
        <button type="button" className="btn soft" onClick={add}>
          Criar motivo
        </button>
      </div>
    </Sheet>
  );
}
