import { useEffect, useState } from 'react';
import { go } from '../../router';
import { usePageMenu } from '../../PageMenu';
import { addTopicsAsPages, isHidden, shortDesc, defaultCycleName, findSource, missingBefore, moveItem, newCycle, nextStatus, newNotebook, remainingTopics, topicState, touch, trackPath, trackProgress, type TrackView } from '../../estudos';
import type { StudyCollection, StudyQuizItem, StudySource } from '../../types';
import { moveCollection, moveItem as moveColItem, newCollection, placeItem, removeCollection, renameCollection, setItems, toggleCollection } from '../../colecoes';
import { Empty, Field, Icon, notify, PageHeader, Progress, Segmented, Sheet, type IconName } from '../../ui';
import { pctOf, progressBadge, shelfChips, shelves } from '../../biblioteca';
import { todayISO, uid } from '../../utils';
import { courseView, listCourses, markCourseTopic, mineReach, removeCourse, removeMine, startCourse, toggleProjectItem, type CourseTopic } from '../../curso';
import { focusOn } from './Foco';
import { questionsByTopic, reviewDay } from '../../revisar';
import { projectDoc } from '../../studyPack';
import { RichView } from '../RichView';
import { CourseCta, DeleteSheet } from './Cursos';
import { ProvaSheet } from './Quiz';
import { useMateriais } from './Materiais';
import { useLivros } from './Livros';
import { useQueroAprender, type WishExtra } from './QueroAprender';
import { AreasSheet, NotebookSheet, nowISO, Path, SourceCard, StatusPill, TrackSheet, trackCrumbs, useStudy } from './shared';
import { Cols } from '../../Cols';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Um item que se exclui (M38): curso importado ou área, tema e trilha da pessoa. */
type Doomed = { kind: 'curso'; id: string; name: string; pages: number; hasLibrary: boolean } | { kind: 'area' | 'tema' | 'trilha'; id: string; name: string };

/** Confirmação de excluir, com o texto certo para cada tipo de item. */
function DeleteDoomed({ item, onClose }: { item: Doomed; onClose: () => void }) {
  const { study, set } = useStudy();
  if (item.kind === 'curso') {
    return (
      <DeleteSheet
        name={item.name}
        what="o curso"
        keep={item.hasLibrary ? 'Sai da Biblioteca com as trilhas, os ciclos e os mapas do curso. O notebook e as suas anotações ficam.' : null}
        all={`Também apaga o notebook do curso, com o que você escreveu nele${item.pages ? ` (${plural(item.pages, 'página', 'páginas')})` : ''}. Materiais usados em outros notebooks ficam.`}
        pages={item.pages}
        onClose={onClose}
        onConfirm={(tudo) => {
          set((s) => removeCourse(s, item.id, tudo));
          onClose();
          notify(tudo ? 'Curso excluído com o notebook' : 'Curso excluído da Biblioteca', tudo ? undefined : 'O notebook e as suas anotações continuam em Meus notebooks.');
        }}
      />
    );
  }
  const sel = item.kind === 'area' ? { areas: [item.id] } : item.kind === 'tema' ? { themes: [item.id] } : { tracks: [item.id] };
  const r = mineReach(study, sel);
  const what = item.kind === 'area' ? 'a área' : item.kind === 'tema' ? 'o tema' : 'a trilha';
  const inside = [item.kind !== 'trilha' && r.tracks ? plural(r.tracks, 'trilha', 'trilhas') : '', r.cycles ? plural(r.cycles, 'ciclo', 'ciclos') : ''].filter(Boolean).join(' e ');
  const keep = `${inside ? `Saem também ${inside}. ` : ''}${r.notebooks ? 'Os notebooks ligados e as suas anotações ficam.' : 'Nenhum notebook está ligado a ela.'}`;
  return (
    <DeleteSheet
      name={item.name}
      what={what}
      keep={keep}
      all={r.notebooks ? `Também apaga ${plural(r.notebooks, 'notebook ligado', 'notebooks ligados')} (${plural(r.pages, 'página', 'páginas')}) e os mapas deles. Os materiais ficam.` : null}
      pages={r.pages}
      onClose={onClose}
      onConfirm={(tudo) => {
        set((s) => removeMine(s, sel, tudo));
        onClose();
        notify(`"${item.name}" ${item.kind === 'tema' ? 'excluído' : 'excluída'}`);
        if (item.kind === 'area') go('estudos/biblioteca');
      }}
    />
  );
}

/** Ícones de arquivar (ou trazer de volta) e excluir, na própria linha (M38). */
function RowActions({ name, archived, onArchive, onDelete }: { name: string; archived?: boolean; onArchive?: () => void; onDelete?: () => void }) {
  return (
    <>
      {onArchive && (
        <button type="button" className="icon-btn st-quiet" onClick={onArchive} aria-label={archived ? `Trazer ${name} de volta` : `Arquivar ${name}`} title={archived ? 'Trazer de volta' : 'Arquivar'}>
          <Icon name={archived ? 'restore' : 'archive'} size={18} />
        </button>
      )}
      {onDelete && (
        <button type="button" className="icon-btn st-quiet" onClick={onDelete} aria-label={`Excluir ${name}`} title="Excluir">
          <Icon name="trash" size={18} />
        </button>
      )}
    </>
  );
}

type LibTab = 'cursos' | 'livros' | 'materiais' | 'aprender';

/** Um cartão de curso ou área na Biblioteca (M71a). */
type Item = { key: string; name: string; icon: IconName; meta: string; href: string | null; done: number; total: number; onDelete?: () => void };

/** `ask`/`askN`: tema de Quero aprender pedido pelo endereço. `setExtra`: o que o + ganha na aba aberta. */
export function BibliotecaPage({ start = 'cursos', ask = '', askN = 0, setExtra }: { start?: LibTab; ask?: string; askN?: number; setExtra: (x: WishExtra[] | undefined) => void }) {
  const { study, lib, set } = useStudy();
  const [tab, setTab] = useState<LibTab>(start);
  const mat = useMateriais();
  const livros = useLivros();
  const quero = useQueroAprender(ask, askN);
  useEffect(() => {
    setExtra(tab === 'aprender' ? quero.extra : undefined);
    return () => setExtra(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  const [filter, setFilter] = useState('todas');
  const [areas, setAreas] = useState(false);
  const [doomed, setDoomed] = useState<Doomed | null>(null);
  const [organizing, setOrganizing] = useState(false);
  const [sheet, setSheet] = useState<ColSheet | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const grid = study.libView !== 'lista' && !organizing;
  const setCols = (fn: (c: StudyCollection[]) => StudyCollection[]) => set((s) => ({ ...s, collections: fn(s.collections) }));
  const archive = (id: string, name: string, on: boolean) => {
    set((s) => ({ ...s, archived: on ? [...s.archived, id] : s.archived.filter((x) => x !== id) }));
    notify(on ? `${name}: arquivado` : `${name} voltou para a biblioteca`, on ? 'Nada foi apagado. Fica em "Arquivados".' : undefined);
  };
  const progressOf = (trs: TrackView[]) => trs.reduce((p, t) => {
    const r = trackProgress(study.cycles, t);
    return { done: p.done + r.done, total: p.total + r.total };
  }, { done: 0, total: 0 });
  // M71a: todo curso importado é um cartão próprio, mesmo quando os temas moram numa área do app.
  const courses: Item[] = listCourses(study).map((c) => {
    const key = `pk-${c.id}`;
    const themes = study.themes.filter((t) => t.id.startsWith(`${key}-t-`));
    const href = themes.length ? `#/estudos/curso/${c.id}` : c.notebookId ? `#/estudos/notebook/${c.notebookId}` : null;
    const p = progressOf(lib.tracks.filter((t) => t.id.startsWith(`${key}-tr-`)));
    const meta = c.tracks
      ? [plural(c.tracks, 'trilha', 'trilhas'), plural(c.topics, 'tópico', 'tópicos')].join(' · ')
      : `Só o notebook${c.pages ? ` · ${plural(c.pages, 'página', 'páginas')}` : ''}`;
    return { key, name: c.name, icon: 'cap', meta, href, ...p, onDelete: () => setDoomed({ kind: 'curso', id: c.id, name: c.name, pages: c.pages, hasLibrary: c.tracks > 0 }) };
  });
  // Áreas criadas pela pessoa continuam como cartões. O catálogo do app saiu daqui: virou "Ideias de curso" no Importar.
  const mineAreas: Item[] = lib.areas
    .filter((a) => a.mine && !a.id.startsWith('pk-'))
    .map((a) => {
      const trs = lib.tracks.filter((t) => t.areaId === a.id && !isHidden(study.archived, a.id, t.id));
      return { key: a.id, name: a.name, icon: a.icon as IconName, meta: `Área · ${plural(trs.length, 'trilha', 'trilhas')}`, href: `#/estudos/area/${a.id}`, ...progressOf(trs), onDelete: () => setDoomed({ kind: 'area', id: a.id, name: a.name }) };
    });
  const all = [...courses, ...mineAreas];
  const off = (i: Item) => study.archived.includes(i.key);
  const shown = all.filter((i) => !off(i));
  const archived = all.filter(off);
  const visible = new Set(shown.map((i) => i.key));
  const chips = shelfChips(study.collections, shown);
  const cur = chips.some((c) => c.id === filter) ? filter : 'todas';
  const list = shelves(study.collections, shown, cur);

  const card = (i: Item) => {
    const badge = progressBadge(i.done, i.total);
    const body = (
      <>
        <div className="st-lib-card-top">
          <span className="tile-icon st-green">
            <Icon name={i.icon} size={20} />
          </span>
          <span className={`pill${badge === 'Concluído' ? ' st-lib-done' : ''}`}>{badge}</span>
        </div>
        <div className="st-lib-card-text">
          <b>{i.name}</b>
          <small>{i.meta}</small>
        </div>
        <Progress pct={pctOf(i.done, i.total)} />
      </>
    );
    return i.href ? (
      <a key={i.key} className="card st-lib-card" href={i.href} data-abre>
        {body}
      </a>
    ) : (
      <div key={i.key} className="card st-lib-card">
        {body}
      </div>
    );
  };
  const row = (i: Item, col: StudyCollection | null = null, idx = 0, count = 1) => {
    const isOff = off(i);
    const body = (
      <>
        <span className={`tile-icon${isOff ? '' : ' st-green'}`}>
          <Icon name={i.icon} size={20} />
        </span>
        <div className="row-body">
          <span className="row-title">{i.name}</span>
          <span className="row-meta">{[i.meta, i.done ? `${pctOf(i.done, i.total)}% estudado` : ''].filter(Boolean).join(' · ')}</span>
        </div>
      </>
    );
    return (
      <li key={i.key} className="row">
        {isOff || !i.href ? (
          <div className={`st-row-main${isOff ? ' dim' : ''}`}>{body}</div>
        ) : (
          <a className="st-row-main" href={i.href} data-abre>
            {body}
          </a>
        )}
        {organizing && !isOff ? (
          <span className="st-order-btns">
            {col && (
              <>
                <button type="button" className="icon-btn" disabled={idx === 0} onClick={() => setCols((c) => moveColItem(c, col.id, i.key, -1, visible))} aria-label={`Subir ${i.name}`}>
                  <Icon name="up" size={16} />
                </button>
                <button type="button" className="icon-btn" disabled={idx === count - 1} onClick={() => setCols((c) => moveColItem(c, col.id, i.key, 1, visible))} aria-label={`Descer ${i.name}`}>
                  <Icon name="down" size={16} />
                </button>
              </>
            )}
            <button type="button" className="icon-btn" onClick={() => setSheet({ kind: 'place', key: i.key })} aria-label={`Mudar ${i.name} de categoria`}>
              <Icon name="folder" size={16} />
            </button>
          </span>
        ) : (
          <RowActions name={i.name} archived={isOff} onArchive={() => archive(i.key, i.name, !isOff)} onDelete={i.onDelete} />
        )}
      </li>
    );
  };
  // E41: ações secundárias no menu ⋮ da barra de cima.
  usePageMenu(
    tab === 'cursos'
      ? [
          { id: 'importar', label: 'Importar curso', icon: 'download', run: () => go('estudos/importar-curso') },
          { id: 'vista', label: study.libView === 'lista' ? 'Ver em grade' : 'Ver em lista', icon: study.libView === 'lista' ? 'grid' : 'list', run: () => set((s) => ({ ...s, libView: s.libView === 'lista' ? 'grade' : 'lista' })) },
          { id: 'categoria', label: 'Nova categoria', icon: 'folder', run: () => setSheet({ kind: 'name', id: null }) },
          study.collections.length > 0 && { id: 'organizar', label: 'Organizar categorias', icon: 'sliders', run: () => setOrganizing(true) },
          { id: 'area', label: 'Criar área ou tema', icon: 'plus', run: () => setAreas(true) },
          archived.length > 0 && { id: 'arquivados', label: `Arquivados (${archived.length})`, icon: 'archive', run: () => setShowArchived(true) },
        ]
      : tab === 'livros'
        ? livros.menu
        : [{ id: 'importar', label: 'Importar curso', icon: 'download', run: () => go('estudos/importar-curso') }],
  );
  return (
    <>
      <Path items={[{ label: 'Estudos', to: 'estudos' }, { label: 'Biblioteca' }]} />
      <PageHeader
        title="Biblioteca"
        tabs={
          <>
            <Segmented label="Biblioteca" swipe value={tab} onChange={setTab} options={[{ value: 'cursos', label: 'Cursos' }, { value: 'livros', label: 'Livros' }, { value: 'materiais', label: 'Materiais' }, { value: 'aprender', label: 'Quero aprender' }]} />
            {tab === 'cursos' && chips.length > 1 && (
              <div className="chips cat-chips" role="group" aria-label="Categorias">
                {chips.map((c) => (
                  <button key={c.id} type="button" aria-pressed={cur === c.id} className={`chip-btn${cur === c.id ? ' on' : ''}`} onClick={() => setFilter(c.id)}>
                    {c.name} <b>{c.count}</b>
                  </button>
                ))}
              </div>
            )}
            {tab === 'livros' && livros.chips}
            {tab === 'materiais' && mat.chips}
            {tab === 'aprender' && quero.chips}
          </>
        }
      />

      {tab === 'livros' && livros.body}
      {livros.sheets}
      {tab === 'materiais' && mat.body}
      {tab === 'aprender' && quero.body}
      {quero.sheets}

      {tab === 'cursos' && (
        <>
          {shown.length === 0 && <CourseCta />}
          {list.map((s, si) => {
            const col = s.col;
            const open = s.open || organizing || cur !== 'todas';
            const items = s.items;
            const content = items.length ? (
              grid ? (
                <div className="st-lib-grid">{items.map(card)}</div>
              ) : (
                <ul className="list">{items.map((it, i) => row(it, col, i, items.length))}</ul>
              )
            ) : (
              <p className="muted small">Categoria vazia. Toque em ⋯ › Pôr ou tirar cursos.</p>
            );
            // Sem categorias: só os cartões, sem prateleira.
            if (!col && list.length === 1 && study.collections.length === 0) return <div key={s.id}>{grid ? content : <section className="card">{content}</section>}</div>;
            return (
              <section key={s.id} className={`st-shelf${open ? ' open' : ''}`}>
                <div className="st-col-head">
                  <button type="button" className="st-col-toggle" disabled={organizing || !col || cur !== 'todas'} aria-expanded={open} onClick={() => col && setCols((c) => toggleCollection(c, col.id))}>
                    {col && !organizing && cur === 'todas' && (
                      <span className="st-col-chev">
                        <Icon name="right" size={18} />
                      </span>
                    )}
                    <span className="st-col-title">
                      <b>{s.name}</b>
                      {!open && <small>{items.map((x) => x.name).join(' · ') || 'Vazia'}</small>}
                    </span>
                    <span className="pill">{items.length}</span>
                  </button>
                  {organizing && col && (
                    <span className="st-order-btns">
                      <button type="button" className="icon-btn" disabled={si === 0} onClick={() => setCols((c) => moveCollection(c, col.id, -1))} aria-label={`Subir a categoria ${col.name}`}>
                        <Icon name="up" size={16} />
                      </button>
                      <button type="button" className="icon-btn" disabled={!list[si + 1]?.col} onClick={() => setCols((c) => moveCollection(c, col.id, 1))} aria-label={`Descer a categoria ${col.name}`}>
                        <Icon name="down" size={16} />
                      </button>
                    </span>
                  )}
                  {col && (
                    <button type="button" className="icon-btn st-quiet" onClick={() => setSheet({ kind: 'menu', id: col.id })} aria-label={`Opções de ${col.name}`}>
                      <Icon name="more" size={20} />
                    </button>
                  )}
                </div>
                {open && (grid ? content : <section className="card">{content}</section>)}
              </section>
            );
          })}
          {organizing && (
            <div className="st-actionbar">
              <div className="st-actionbar-text">
                <span className="muted small">As setas mudam a ordem. A pasta muda o curso de categoria.</span>
              </div>
              <button type="button" className="btn primary" onClick={() => setOrganizing(false)}>
                Pronto
              </button>
            </div>
          )}
        </>
      )}
      {showArchived && archived.length > 0 && (
        <Sheet title={`Arquivados (${archived.length})`} onClose={() => setShowArchived(false)}>
          <p className="muted small">Fora da sua biblioteca, mas tudo continua guardado.</p>
          <ul className="list">{archived.map((i) => row(i))}</ul>
        </Sheet>
      )}
      {areas && <AreasSheet onClose={() => setAreas(false)} />}
      {doomed && <DeleteDoomed item={doomed} onClose={() => setDoomed(null)} />}
      {sheet && <CollectionSheets sheet={sheet} setSheet={setSheet} items={shown} />}
    </>
  );
}

/** Um item que pode entrar numa categoria (as mesmas linhas da Biblioteca). */
type ColItem = { key: string; name: string; meta: string };

type ColSheet = { kind: 'menu'; id: string } | { kind: 'name'; id: string | null } | { kind: 'items'; id: string } | { kind: 'delete'; id: string } | { kind: 'place'; key: string };

/** As fichas das categorias: opções (⋯), nome, escolher itens, excluir e mudar um item de categoria. */
function CollectionSheets({ sheet, setSheet, items }: { sheet: ColSheet; setSheet: (s: ColSheet | null) => void; items: ColItem[] }) {
  const { study, set } = useStudy();
  const cols = study.collections;
  const close = () => setSheet(null);
  const setCols = (fn: (c: StudyCollection[]) => StudyCollection[]) => set((s) => ({ ...s, collections: fn(s.collections) }));
  const col = 'id' in sheet && sheet.id ? cols.find((c) => c.id === sheet.id) : undefined;
  const owner = (key: string) => cols.find((c) => c.items.includes(key));

  if (sheet.kind === 'menu' && col) {
    const i = cols.indexOf(col);
    const opt = (icon: IconName, label: string, run: () => void, extra = '') => (
      <button type="button" className={`row st-menu-row ${extra}`} onClick={run}>
        <Icon name={icon} size={20} />
        <span className="row-title">{label}</span>
      </button>
    );
    return (
      <Sheet title={col.name} onClose={close}>
        <div className="list">
          {opt('edit', 'Renomear', () => setSheet({ kind: 'name', id: col.id }))}
          {opt('list', 'Pôr ou tirar cursos', () => setSheet({ kind: 'items', id: col.id }))}
          {i > 0 && opt('up', 'Subir a categoria', () => (setCols((c) => moveCollection(c, col.id, -1)), close()))}
          {i < cols.length - 1 && opt('down', 'Descer a categoria', () => (setCols((c) => moveCollection(c, col.id, 1)), close()))}
          {opt('trash', 'Excluir categoria', () => setSheet({ kind: 'delete', id: col.id }), 'st-danger')}
        </div>
      </Sheet>
    );
  }
  if (sheet.kind === 'name') return <NameSheet col={col} onClose={close} onSave={(name) => {
    if (col) {
      setCols((c) => renameCollection(c, col.id, name));
      notify('Categoria renomeada');
      close();
    } else {
      const n = newCollection(name);
      setCols((c) => [...c, n]);
      setSheet({ kind: 'items', id: n.id });
    }
  }} />;
  if (sheet.kind === 'items' && col) return <ItemsSheet col={col} items={items} owner={owner} onClose={close} onSave={(keys) => {
    const r = setItems(cols, col.id, keys);
    setCols(() => r.cols);
    notify('Categoria salva', r.moved ? `${plural(r.moved, 'item mudou', 'itens mudaram')} de categoria.` : undefined);
    close();
  }} />;
  if (sheet.kind === 'delete' && col) {
    const n = col.items.filter((k) => items.some((i) => i.key === k)).length;
    return (
      <Sheet
        title={`Excluir "${col.name}"?`}
        onClose={close}
        footer={
          <div className="btn-row">
            <button type="button" className="btn soft" onClick={close}>
              Cancelar
            </button>
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                setCols((c) => removeCollection(c, col.id));
                notify('Categoria excluída', 'Os cursos continuam na Biblioteca, em "Sem categoria".');
                close();
              }}
            >
              Excluir categoria
            </button>
          </div>
        }
      >
        <p className="muted" style={{ marginTop: 0 }}>
          Só a categoria some. {n ? `${plural(n, 'item volta', 'itens voltam')} para "Sem categoria", com tudo o que você estudou.` : 'Ela está vazia.'}
        </p>
      </Sheet>
    );
  }
  if (sheet.kind === 'place') {
    const it = items.find((i) => i.key === sheet.key);
    const o = owner(sheet.key);
    if (!it) return null;
    const go = (to: string | null) => {
      setCols((c) => placeItem(c, sheet.key, to));
      notify(to ? 'Item mudou de categoria' : 'Item saiu da categoria');
      close();
    };
    return (
      <Sheet title={it.name} onClose={close}>
        <div className="list">
          {cols.map((c) => (
            <button key={c.id} type="button" className="row st-menu-row" disabled={c === o} onClick={() => go(c.id)}>
              <Icon name="folder" size={20} />
              <span className="row-title">{c.name}</span>
              {c === o && <span className="muted small">aqui agora</span>}
            </button>
          ))}
          <button type="button" className="row st-menu-row" disabled={!o} onClick={() => go(null)}>
            <Icon name="list" size={20} />
            <span className="row-title">Nenhuma: tirar da categoria</span>
          </button>
          <button
            type="button"
            className="row st-menu-row"
            onClick={() => {
              const n = newCollection('Nova categoria', []);
              setCols((c) => [...placeItem(c, sheet.key, null), { ...n, items: [sheet.key] }]);
              setSheet({ kind: 'name', id: n.id });
            }}
          >
            <Icon name="plus" size={20} />
            <span className="row-title">Nova categoria com este item</span>
          </button>
        </div>
      </Sheet>
    );
  }
  return null;
}

function NameSheet({ col, onClose, onSave }: { col?: StudyCollection; onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState(col && col.name !== 'Nova categoria' ? col.name : '');
  return (
    <Sheet
      title={col ? 'Nome da categoria' : 'Nova categoria'}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={() => (name.trim() ? onSave(name.trim()) : notify('Dê um nome à categoria'))}>
          {col ? 'Salvar' : 'Criar e escolher os itens'}
        </button>
      }
    >
      <Field label="Nome">
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Idiomas, Software, IA" autoFocus />
      </Field>
    </Sheet>
  );
}

/** Marcar o que fica na categoria. Item que está em outra categoria muda para esta (um lugar só). */
export function ItemsSheet({ col, items, owner, onClose, onSave }: { col: StudyCollection; items: ColItem[]; owner: (k: string) => StudyCollection | undefined; onClose: () => void; onSave: (keys: string[]) => void }) {
  const [sel, setSel] = useState<string[]>(col.items.filter((k) => items.some((i) => i.key === k)));
  return (
    <Sheet
      title={col.name}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={() => onSave(sel)}>
          Salvar ({plural(sel.length, 'item', 'itens')})
        </button>
      }
    >
      <p className="muted small" style={{ marginTop: 0 }}>
        Marque o que fica nesta categoria. Se um item já está em outra, ele muda para esta.
      </p>
      <ul className="list">
        {items.map((it) => {
          const on = sel.includes(it.key);
          const o = owner(it.key);
          return (
            <li key={it.key}>
              <button type="button" className="row" aria-pressed={on} onClick={() => setSel((v) => (on ? v.filter((x) => x !== it.key) : [...v, it.key]))}>
                <span className={`check${on ? ' on' : ''}`}>{on && <Icon name="check" size={16} />}</span>
                <div className="row-body">
                  <span className="row-title">{it.name}</span>
                  <span className={`row-meta${o && o.id !== col.id && on ? ' st-move' : ''}`}>
                    {o && o.id !== col.id ? (on ? `Sai de "${o.name}"` : `Em "${o.name}"`) : it.meta}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Sheet>
  );
}


/**
 * #/estudos/curso/:id (M72a): a página única do curso. Progresso, "Começar" (cria o ciclo com todos os tópicos),
 * "Estudar agora" (abre o próximo tópico com o Foco ligado) e as trilhas com os tópicos; tocar num tópico abre o texto.
 */
export function CursoPage({ id }: { id: string }) {
  const { study, set } = useStudy();
  const course = listCourses(study).find((c) => c.id === id);
  const v = courseView(study, id);
  const [open, setOpen] = useState<string[]>(() => {
    const first = v.tracks.find((t) => t.topics.some((x) => x.id === v.next?.id)) ?? v.tracks[0];
    return first ? [first.id] : [];
  });
  const [prova, setProva] = useState<{ track: string; items: StudyQuizItem[]; pageId: string } | null>(null);
  usePageMenu(
    course
      ? [
          ...(v.notebookId ? [{ id: 'nb', label: 'Abrir o notebook do curso', icon: 'notebook' as IconName, run: () => go(`estudos/notebook/${v.notebookId}`) }] : []),
          ...(v.started ? [{ id: 'ciclos', label: 'Ver os ciclos', icon: 'repeat' as IconName, run: () => go('ciclos') }] : []),
          ...(v.notebookId ? [{ id: 'exportar', label: 'Exportar (PDF ou Word)', icon: 'download' as IconName, run: () => go(`estudos/exportar/${v.notebookId}`) }] : []),
        ]
      : [],
  );
  if (!course || !v.tracks.length) return <Missing what="Curso" />;
  const pct = v.total ? Math.round((v.done / v.total) * 100) : 0;
  const nextCycle = v.next?.cycleId ? study.cycles.find((c) => c.id === v.next!.cycleId) : undefined;
  const minutes = (topicId: string) => study.focus.filter((f) => f.topicId === topicId).reduce((n, f) => n + f.minutes, 0);
  // M72b: marca de revisão no tópico e "n revisões para hoje" do curso.
  const qs = questionsByTopic(study);
  const mine = new Set(v.tracks.flatMap((t) => t.topics.map((x) => x.id)));
  const revs = reviewDay(study, todayISO()).queue.filter((x) => x.page.topicId && mine.has(x.page.topicId)).length;
  // M72c: prova da trilha (questionário na página da trilha) e projeto do curso.
  const nb = study.notebooks.find((n) => n.id === v.notebookId);
  const provaPage = (topics: CourseTopic[]) => {
    const child = nb?.pages.find((p) => topics.some((t) => t.pageId === p.id));
    return nb?.pages.find((p) => p.id === child?.parentId);
  };
  const provaOf = (topics: CourseTopic[]) => provaPage(topics)?.quiz ?? [];
  // M72d: prova respondida até o fim conta na Jornada (uma vez por trilha).
  const provaDone = (pageId: string) =>
    set((s) => ({
      ...s,
      notebooks: s.notebooks.map((n) => (n.id !== nb?.id ? n : { ...n, pages: n.pages.map((p) => (p.id === pageId && !p.quizDone ? { ...p, quizDone: todayISO() } : p)) })),
    }));
  const project = study.packs.find((p) => p.id === id)?.project ?? null;
  const projectDone = project ? project.items.filter((x) => x.done).length : 0;

  function begin() {
    set((s) => startCourse(s, id, todayISO(), nowISO()));
    notify(v.started ? 'Tópicos incluídos no ciclo' : 'Curso começado', 'Os tópicos seguem a ordem do curso. Toque em Estudar agora.');
  }
  function studyNow(t: CourseTopic) {
    if (t.status === null || t.status === 'afazer') set((s) => markCourseTopic(s, id, t.id, 'andando', todayISO(), nowISO()));
    const fresh = focusOn(t.id, t.name, study.focusPrefs);
    notify(fresh ? 'Foco ligado' : 'Foco neste tópico', `Pomodoro em ${t.name}.`);
    go(t.pageId && v.notebookId ? `estudos/notebook/${v.notebookId}/${t.pageId}` : 'estudos/foco');
  }
  function toggle(t: CourseTopic) {
    // Fora do ciclo: a trilha dele entra num ciclo e o tópico fica Estudando.
    set((s) => markCourseTopic(s, id, t.id, nextStatus(t.status ?? 'afazer'), todayISO(), nowISO()));
  }
  const meta = (t: CourseTopic) => {
    if (t.status === 'andando') {
      const m = minutes(t.id);
      return m ? `Estudando · ${m} min de foco` : 'Estudando';
    }
    return t.status === 'feito' ? 'Concluído' : t.status === 'afazer' ? 'A estudar' : 'Fora do ciclo';
  };

  return (
    <>
      <Path items={[{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: course.name }]} />
      <PageHeader title={course.name} />
      <section className="card st-course-hero">
        <div className="st-course-count">
          <strong className="tabular">
            {v.done} de {plural(v.total, 'tópico', 'tópicos')}
          </strong>
          <span className="muted small tabular">{pct}%</span>
        </div>
        <Progress pct={pct} />
        {nextCycle && (
          <div className="st-course-tags">
            <a className="pill gray" href={`#/ciclos/${nextCycle.id}`}>
              Ciclo: {nextCycle.name}
            </a>
          </div>
        )}
        {!v.started ? (
          <>
            <button type="button" className="btn primary block" onClick={begin}>
              <Icon name="cap" size={18} /> Começar o curso
            </button>
            <span className="muted small">{v.tracks.length > 1 ? 'Cria um ciclo para cada trilha, na ordem do curso.' : 'Cria o ciclo com os tópicos, na ordem do curso.'}</span>
          </>
        ) : v.next ? (
          <button type="button" className="btn primary block st-course-go" onClick={() => studyNow(v.next!)}>
            <Icon name="timer" size={18} /> <span>Estudar agora: {v.next.name}</span>
          </button>
        ) : (
          <span className="pill green st-course-done">
            <Icon name="check" size={14} /> Curso concluído
          </span>
        )}
        {revs > 0 && (
          <a className="btn soft block" href="#/revisar">
            <Icon name="restore" size={18} /> {revs} {revs === 1 ? 'revisão' : 'revisões'} para hoje
          </a>
        )}
        {v.started && v.outside > 0 && (
          <button type="button" className="link" onClick={begin}>
            Incluir no ciclo {plural(v.outside, 'tópico que falta', 'tópicos que faltam')}
          </button>
        )}
      </section>

      {v.tracks.map((tr, i) => {
        const isOpen = open.includes(tr.id);
        const all = tr.done === tr.topics.length;
        return (
          <section key={tr.id} className="card st-course-track">
            <button type="button" className="st-course-track-head" aria-expanded={isOpen} onClick={() => setOpen((o) => (o.includes(tr.id) ? o.filter((x) => x !== tr.id) : [...o, tr.id]))}>
              <strong>
                {i + 1} · {tr.name}
              </strong>
              <span className={`small tabular${all ? ' st-ok' : ' muted'}`}>
                {tr.done} de {tr.topics.length}
                {all && ' ✓'}
              </span>
              <Icon name={isOpen ? 'up' : 'down'} size={16} />
            </button>
            {isOpen && (
              <ul className="st-course-topics">
                {tr.topics.map((t) => (
                  <li key={t.id} className={t.status === 'andando' ? 'on' : undefined}>
                    <button type="button" className={`st-dot ${t.status ?? 'fora'}`} onClick={() => toggle(t)} aria-label={`${t.name}: ${meta(t)}. Tocar muda a situação.`}>
                      {t.status === 'feito' ? <Icon name="check" size={14} /> : t.status === 'andando' ? <span /> : null}
                    </button>
                    <a href={t.pageId && v.notebookId ? `#/estudos/notebook/${v.notebookId}/${t.pageId}` : `#/estudos/trilha/${t.trackId}`}>
                      <span className="st-course-topic-name">
                        {t.name}
                        {qs.get(t.id) ? (
                          <span className="st-rev-mark" title={`${qs.get(t.id)} para revisar`} aria-label={`tem ${qs.get(t.id)} para revisar`}>
                            <Icon name="restore" size={12} />
                          </span>
                        ) : null}
                      </span>
                      <small className={t.status === 'andando' ? 'st-ok' : 'muted'}>{meta(t)}</small>
                    </a>
                  </li>
                ))}
              </ul>
            )}
            {isOpen && provaOf(tr.topics).length > 0 && (
              <button type="button" className="btn soft small st-course-prova" onClick={() => setProva({ track: tr.name, items: provaOf(tr.topics), pageId: provaPage(tr.topics)!.id })}>
                <Icon name="check" size={16} /> Prova da trilha ({plural(provaOf(tr.topics).length, 'pergunta', 'perguntas')})
              </button>
            )}
          </section>
        );
      })}

      {project && (
        <section className="card">
          <div className="card-head">
            <h2>Projeto: {project.name}</h2>
            <span className={`small tabular nowrap${project.doneAt ? ' st-ok' : ' muted'}`}>
              {projectDone} de {project.items.length}
              {project.doneAt && ' ✓'}
            </span>
          </div>
          {project.text && <RichView doc={projectDoc(project.text)} className="st-project-text muted small" />}
          {project.items.length > 0 && (
            <ul className="st-project-items">
              {project.items.map((x) => (
                <li key={x.id} className={x.done ? 'done' : undefined}>
                  <label>
                    <input type="checkbox" checked={x.done} onChange={() => set((s) => toggleProjectItem(s, id, x.id, todayISO()))} />
                    <span>{x.text}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          {project.doneAt && (
            <p className="muted small" style={{ marginBottom: 0 }}>
              Projeto concluído. Em Carreira › Currículo, toque em Adicionar para pôr nas suas conquistas.
            </p>
          )}
        </section>
      )}
      {prova && <ProvaSheet track={prova.track} items={prova.items} onClose={() => setProva(null)} onFinish={() => provaDone(prova.pageId)} />}
    </>
  );
}

export function AreaPage({ id }: { id: string }) {
  const { study, lib } = useStudy();
  const [newTheme, setNewTheme] = useState(false);
  const [doomed, setDoomed] = useState<Doomed | null>(null);
  const area = lib.area(id);
  if (!area) return <Missing what="Área" />;
  const active = new Set(study.cycles.filter((c) => !c.finishedAt).map((c) => lib.track(c.trackId)?.themeId));
  return (
    <>
      <Path items={[{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: area.name }]} />
      <PageHeader title={area.name} subtitle={area.desc} />
      {study.archived.includes(area.id) && <div className="alert orange">Esta área está arquivada. Traga de volta na Biblioteca para ela aparecer na lista.</div>}
      <section className="card">
        {area.themes.length ? (
          <ul className="list">
            {area.themes.filter((t) => !isHidden(study.archived, area.id, t.id)).map((t) => {
              const trs = [...(t.levels ?? []).flatMap((l) => l.tracks), ...t.tracks];
              const done = trs.reduce((n, x) => n + trackProgress(study.cycles, x).done, 0);
              const info = t.levels ? plural(t.levels.length, 'nível', 'níveis') : trs.length ? plural(trs.length, 'trilha', 'trilhas') : 'Sem trilhas ainda';
              return (
                <li key={t.id} className={t.mine ? 'row' : undefined}>
                  <a className={t.mine ? 'st-row-main' : 'row'} href={`#/estudos/tema/${t.id}`} data-abre>
                    <div className="row-body">
                      <span className="row-title">{t.name}</span>
                      <span className="row-meta">
                        {info}
                        {done > 0 && ` · ${plural(done, 'tópico estudado', 'tópicos estudados')}`}
                        {t.mine && ' · seu'}
                      </span>
                    </div>
                    {active.has(t.id) && <span className="pill orange">Estudando</span>}
                    {!t.mine && <Icon name="right" size={18} />}
                  </a>
                  {t.mine && <RowActions name={t.name} onDelete={() => setDoomed({ kind: 'tema', id: t.id, name: t.name })} />}
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Nenhum tema ainda.</Empty>
        )}
      </section>
      <button type="button" className="btn soft" onClick={() => setNewTheme(true)}>
        <Icon name="plus" size={18} /> Novo tema em {area.name}
      </button>
      {newTheme && <AreasSheet areaId={area.id} onClose={() => setNewTheme(false)} />}
      {doomed && <DeleteDoomed item={doomed} onClose={() => setDoomed(null)} />}
    </>
  );
}

export function TemaPage({ id }: { id: string }) {
  const { lib } = useStudy();
  const [newTrack, setNewTrack] = useState(false);
  const theme = lib.theme(id);
  if (!theme) return <Missing what="Tema" />;
  const area = lib.area(theme.areaId)!;
  return (
    <>
      <Path items={[{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: area.name, to: `estudos/area/${area.id}` }, { label: theme.name }]} />
      <PageHeader title={theme.name} subtitle={theme.levels ? 'Níveis de referência. Comece por onde fizer sentido para você.' : 'Trilhas deste tema.'} />
      {theme.levels && (
        <section className="card">
          <ul className="list">
            {theme.levels.map((l) => (
              <li key={l.id}>
                <a className="row" href={`#/estudos/nivel/${theme.id}/${l.id}`} data-abre>
                  <span className="tile-icon st-level">{l.name}</span>
                  <div className="row-body">
                    <span className="row-title">{l.title}</span>
                    <span className="row-meta">{l.desc}</span>
                  </div>
                  <span className="muted small nowrap">{plural(l.tracks.length, 'trilha', 'trilhas')}</span>
                  <Icon name="right" size={18} />
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {(!theme.levels || theme.tracks.length > 0) && <TrackList tracks={theme.tracks} title={theme.levels ? 'Suas trilhas neste tema' : undefined} />}
      <button type="button" className="btn soft" onClick={() => setNewTrack(true)}>
        <Icon name="plus" size={18} /> Criar uma trilha sua aqui
      </button>
      {newTrack && <TrackSheet themeId={theme.id} onClose={() => setNewTrack(false)} />}
    </>
  );
}

export function NivelPage({ themeId, id }: { themeId: string; id: string }) {
  const { lib } = useStudy();
  const theme = lib.theme(themeId);
  const level = lib.level(themeId, id);
  if (!theme || !level) return <Missing what="Nível" />;
  const area = lib.area(theme.areaId)!;
  return (
    <>
      <Path
        items={[
          { label: 'Biblioteca', to: 'estudos/biblioteca' },
          { label: area.name, to: `estudos/area/${area.id}` },
          { label: theme.name, to: `estudos/tema/${theme.id}` },
          { label: level.name },
        ]}
      />
      <PageHeader title={`${level.name} · ${level.title}`} subtitle={level.desc} />
      <TrackList tracks={level.tracks} />
    </>
  );
}

function TrackList({ tracks, title, bare }: { tracks: TrackView[]; title?: string; bare?: boolean }) {
  const { study } = useStudy();
  const [doomed, setDoomed] = useState<Doomed | null>(null);
  if (!tracks.length)
    return (
      <section className="card">
        <Empty>Ainda não há trilhas aqui. Crie uma sua ou comece um notebook livre sobre o tema.</Empty>
      </section>
    );
  return (
    <section className="card">
      {title && (
        <div className="card-head">
          <h2>{title}</h2>
        </div>
      )}
      {!bare && (
        <p className="muted small" style={{ marginTop: 0 }}>
          Trilhas são roteiros de referência. Você escolhe só os tópicos que quiser para montar um ciclo.
        </p>
      )}
      <ul className="list">
        {tracks.map((t) => {
          const p = trackProgress(study.cycles, t);
          return (
            <li key={t.id} className={t.mine ? 'row' : undefined}>
              <a className={t.mine ? 'st-row-main' : 'row'} href={`#/estudos/trilha/${t.id}`} data-abre>
                <span className="tile-icon">
                  <Icon name="route" size={18} />
                </span>
                <div className="row-body">
                  <span className="row-title">{t.name}</span>
                  <span className="row-meta st-clamp2">
                    {shortDesc(t.desc) || plural(t.topics.length, 'tópico', 'tópicos')}
                    {t.mine && ' · sua'}
                  </span>
                </div>
                <span className="muted small tabular nowrap">{p.done ? `${p.done}/${p.total}` : p.total}</span>
                {!t.mine && <Icon name="right" size={18} />}
              </a>
              {t.mine && <RowActions name={t.name} onDelete={() => setDoomed({ kind: 'trilha', id: t.id, name: t.name })} />}
            </li>
          );
        })}
      </ul>
      {doomed && <DeleteDoomed item={doomed} onClose={() => setDoomed(null)} />}
    </section>
  );
}

export function TrilhaPage({ id }: { id: string }) {
  const { study, lib, set } = useStudy();
  const [sel, setSel] = useState<string[]>([]);
  const [build, setBuild] = useState(false);
  const [edit, setEdit] = useState(false);
  const [nb, setNb] = useState(false);
  const [toNb, setToNb] = useState(false);
  const tr = lib.track(id);
  if (!tr) return <Missing what="Trilha" />;
  const prog = trackProgress(study.cycles, tr);
  const missing = missingBefore(tr, sel, study.cycles);
  const toggle = (tid: string) => setSel((v) => (v.includes(tid) ? v.filter((x) => x !== tid) : [...v, tid]));
  const free = remainingTopics(tr, study.cycles);
  const notebooks = study.notebooks.filter((n) => n.trackId === tr.id);
  function saveSource(s: { title: string; url: string; kind: StudySource['kind'] }) {
    if (findSource(study, s)) return notify('Esse material já está guardado', 'Veja em Biblioteca › Materiais.');
    set((st) => ({ ...st, sources: [{ id: uid(), title: s.title, url: s.url, kind: s.kind, note: `Sugerida na trilha ${tr!.name}`, notebookIds: notebooks.map((n) => n.id), createdAt: nowISO(), watchedAt: null }, ...st.sources] }));
    notify('Material guardado', 'Está em Biblioteca › Materiais.');
  }
  return (
    <>
      <Path items={[...trackCrumbs(lib, tr), { label: tr.name }]} />
      <PageHeader title={tr.name} subtitle={shortDesc(tr.desc) || undefined} />
      <Cols apoio>
      <div className="info-box" data-apoio>
        <Icon name="info" size={18} />
        <span>
          <strong>Trilha de referência</strong>
          Marque os tópicos que te interessam. Depois, leve para um <b>notebook</b> (para anotar) ou monte um <b>ciclo</b> (para acompanhar o progresso). A trilha continua inteira e na mesma ordem.
        </span>
      </div>
      {prog.done > 0 && (
        <p className="muted small tabular" style={{ margin: 0 }} data-apoio>
          Você já estudou {prog.done} de {prog.total} tópicos desta trilha.
        </p>
      )}
      <section className="card st-topics">
        <div className="card-head">
          <h2>{plural(tr.topics.length, 'tópico', 'tópicos')}</h2>
          {free.length > 0 && (
            <button type="button" className="link" onClick={() => setSel(sel.length === free.length ? [] : free.map((t) => t.id))}>
              {sel.length === free.length ? 'Desmarcar' : 'Marcar os livres'}
            </button>
          )}
        </div>
        <ol className="st-topic-list">
          {tr.topics.map((tp, i) => {
            const on = sel.includes(tp.id);
            const st = topicState(study.cycles, tp.id);
            const warn = missing.find((m) => m.topicId === tp.id);
            const before = tp.before ? lib.topic(tp.before) : undefined;
            return (
              <li key={tp.id} className={`st-topic${on ? ' on' : ''}`}>
                <span className="st-num tabular">{i + 1}</span>
                <div className="st-topic-body">
                  <span className="st-topic-name">{tp.name}</span>
                  {st && (
                    <span className="st-tags">
                      <StatusPill status={st.status}>{st.status === 'feito' ? 'Estudado' : st.status === 'andando' ? 'Estudando' : 'No ciclo'}</StatusPill>
                      <a className="st-tag-link" href={`#/ciclos/${st.cycle.id}`}>
                        {st.cycle.name}
                      </a>
                    </span>
                  )}
                  {before && !on && !st && <span className="muted small">Recomendado antes: {before.name}</span>}
                  {warn && (
                    <span className="st-hint">
                      <Icon name="info" size={14} /> {warn.why || `Recomendado antes: ${before?.name}`}
                      <button type="button" onClick={() => setSel((v) => [...v, warn.beforeId])}>
                        Incluir {lib.topic(warn.beforeId)?.name}
                      </button>
                    </span>
                  )}
                </div>
                <button type="button" className={`check st-check${on ? ' on' : ''}`} onClick={() => toggle(tp.id)} aria-pressed={on} aria-label={`Escolher ${tp.name}`}>
                  {on && <Icon name="check" size={16} />}
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="cols-group" data-apoio>
      {tr.sources.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Materiais sugeridos</h2>
          </div>
          <div className="st-res-list">
            {tr.sources.map((s) => {
              const saved = !!findSource(study, s);
              return (
                <SourceCard
                  key={s.title}
                  s={s}
                  extra={
                    <button type="button" className={`btn small ${saved ? 'ghost' : 'soft'}`} disabled={saved} onClick={() => saveSource(s)}>
                      {saved ? 'Guardado' : 'Guardar'}
                    </button>
                  }
                />
              );
            })}
          </div>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Notebooks desta trilha</h2>
          <button type="button" className="link" onClick={() => setNb(true)}>
            Novo
          </button>
        </div>
        {notebooks.length ? (
          <ul className="list">
            {notebooks.map((n) => (
              <li key={n.id}>
                <a className="row" href={`#/estudos/notebook/${n.id}`} data-abre>
                  <span className="tile-icon st-blue">
                    <Icon name="notebook" size={18} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{n.name}</span>
                    <span className="row-meta">{plural(n.pages.length, 'página', 'páginas')}</span>
                  </div>
                  <Icon name="right" size={18} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Nenhum ainda. Um notebook guarda suas anotações; não é obrigatório.
          </p>
        )}
      </section>

      {tr.mine && (
        <button type="button" className="btn soft" onClick={() => setEdit(true)}>
          <Icon name="edit" size={18} /> Editar esta trilha
        </button>
      )}
      </div>
      </Cols>

      <div className="st-actionbar">
        <div className="st-actionbar-text">
          <b>{sel.length ? plural(sel.length, 'tópico escolhido', 'tópicos escolhidos') : 'Nenhum tópico escolhido'}</b>
          <span className="muted small">{sel.length ? tr.topics.filter((t) => sel.includes(t.id)).map((t) => t.name).join(', ') : 'Toque nos quadrados para escolher'}</span>
        </div>
        {sel.length > 0 && (
          <button type="button" className="icon-btn st-quiet" onClick={() => setSel([])} aria-label="Limpar a escolha" title="Limpar">
            <Icon name="x" size={18} />
          </button>
        )}
        <div className="st-actionbar-btns">
          <button type="button" className="btn soft" disabled={!sel.length} onClick={() => setToNb(true)}>
            <Icon name="notebook" size={16} /> Notebook
          </button>
          <button type="button" className="btn primary" disabled={!sel.length} onClick={() => setBuild(true)}>
            Montar ciclo
          </button>
        </div>
      </div>

      {toNb && <AddToNotebook track={tr} topicIds={tr.topics.filter((t) => sel.includes(t.id)).map((t) => t.id)} onClose={() => setToNb(false)} />}

      {build && <CycleBuilder track={tr} selected={tr.topics.filter((t) => sel.includes(t.id)).map((t) => t.id)} onClose={() => setBuild(false)} />}
      {edit && <TrackSheet trackId={tr.id} onClose={() => setEdit(false)} />}
      {nb && <NotebookSheet trackId={tr.id} onClose={() => setNb(false)} />}
    </>
  );
}

/** Levar os tópicos escolhidos para um notebook (existente ou novo). A Biblioteca não muda; a página guarda a origem. */
function AddToNotebook({ track, topicIds, onClose }: { track: TrackView; topicIds: string[]; onClose: () => void }) {
  const { study, lib, set } = useStudy();
  const recent = [...study.notebooks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const [choice, setChoice] = useState<string>(recent.find((n) => n.trackId === track.id)?.id ?? recent[0]?.id ?? 'novo');
  const path = trackPath(lib, track);
  const [name, setName] = useState(track.levelId ? `${path[1]} ${path[2]}` : path[1] ?? track.name);
  const topics = topicIds.map((id) => lib.topic(id)!).filter(Boolean);
  const target = study.notebooks.find((n) => n.id === choice);
  const already = target ? topics.filter((t) => target.pages.some((p) => p.topicId === t.id)).length : 0;
  function add() {
    const now = nowISO();
    if (choice === 'novo') {
      if (!name.trim()) return notify('Dê um nome ao notebook');
      const nb = newNotebook(name, track, topicIds, now);
      set((s) => ({ ...s, notebooks: [nb, ...s.notebooks] }));
      onClose();
      notify('Notebook criado', `${plural(topics.length, 'página nova', 'páginas novas')}, uma por tópico.`);
      go(`estudos/notebook/${nb.id}`);
      return;
    }
    const added = topics.length - already;
    if (added > 0) set((s) => ({ ...s, notebooks: s.notebooks.map((n) => (n.id === choice ? touch(addTopicsAsPages(n, topics, now), `${plural(added, 'tópico adicionado', 'tópicos adicionados')} de ${track.name}`, now) : n)) }));
    onClose();
    notify(added > 0 ? `${plural(added, 'página nova', 'páginas novas')} em ${target?.name}` : 'Esses tópicos já estavam no notebook');
    go(`estudos/notebook/${choice}`);
  }
  return (
    <Sheet
      title="Adicionar ao notebook"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={add}>
          {choice === 'novo' ? 'Criar notebook' : 'Adicionar'}
        </button>
      }
    >
      <div className="form">
        <p className="muted small" style={{ margin: 0 }}>
          Cada tópico vira uma página sua para anotar. Um notebook pode juntar tópicos de várias trilhas e áreas. Na Biblioteca, nada muda.
        </p>
        <div className="field">
          <span className="field-label">{plural(topics.length, 'tópico', 'tópicos')}</span>
          <span className="muted small">{topics.map((t) => t.name).join(' · ')}</span>
        </div>
        <Field label="Para qual notebook?">
          <select className="input" value={choice} onChange={(e) => setChoice(e.target.value)}>
            {recent.map((n) => (
              <option key={n.id} value={n.id}>
                {n.name}
              </option>
            ))}
            <option value="novo">Criar um notebook novo</option>
          </select>
        </Field>
        {choice === 'novo' && (
          <Field label="Nome do notebook">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
        {already > 0 && <span className="field-hint">{plural(already, 'tópico já está', 'tópicos já estão')} neste notebook e não será repetido.</span>}
      </div>
    </Sheet>
  );
}

/** Montar o ciclo: nome, ordem e (opcional) notebook. */
function CycleBuilder({ track, selected, onClose }: { track: TrackView; selected: string[]; onClose: () => void }) {
  const { study, lib, set } = useStudy();
  const [name, setName] = useState(() => defaultCycleName(study.cycles, track, lib));
  const [order, setOrder] = useState(selected);
  // Sugere o notebook que já tem páginas destes tópicos; senão, um da mesma trilha.
  const related = study.notebooks.find((n) => n.pages.some((p) => p.topicId && selected.includes(p.topicId))) ?? study.notebooks.find((n) => n.trackId === track.id);
  const [nbChoice, setNbChoice] = useState<string>(related?.id ?? 'nenhum');
  function create() {
    const now = nowISO();
    const topics = order.map((id) => lib.topic(id)!).filter(Boolean);
    let notebookId: string | null = null;
    let notebooks = study.notebooks;
    if (nbChoice === 'novo') {
      const path = trackPath(lib, track);
      const nb = newNotebook(track.levelId ? `${path[1]} ${path[2]}` : track.name, track, order, now);
      notebooks = [nb, ...notebooks];
      notebookId = nb.id;
    } else if (nbChoice !== 'nenhum') {
      notebookId = nbChoice;
      notebooks = notebooks.map((n) => (n.id === nbChoice ? touch(addTopicsAsPages(n, topics), `Ciclo "${name.trim()}" ligado`, now) : n));
    }
    const c = newCycle({ trackId: track.id, topicIds: order, name, notebookId, today: todayISO(), now });
    set((s) => ({ ...s, cycles: [c, ...s.cycles], notebooks }));
    onClose();
    notify('Ciclo criado', 'A trilha original continua igual.');
    go(`ciclos/${c.id}`);
  }
  return (
    <Sheet
      title="Montar ciclo"
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" onClick={create}>
          Criar ciclo
        </button>
      }
    >
      <div className="form">
        <Field label="Nome do ciclo">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <div className="field">
          <span className="field-label">Ordem de estudo</span>
          <ol className="st-order">
            {order.map((id, i) => (
              <li key={id}>
                <span className="st-num tabular">{i + 1}</span>
                <span className="st-order-name">{lib.topic(id)?.name}</span>
                <span className="st-order-btns">
                  <button type="button" className="icon-btn" disabled={i === 0} onClick={() => setOrder((o) => moveItem(o, i, -1))} aria-label="Subir">
                    <Icon name="up" size={16} />
                  </button>
                  <button type="button" className="icon-btn" disabled={i === order.length - 1} onClick={() => setOrder((o) => moveItem(o, i, 1))} aria-label="Descer">
                    <Icon name="down" size={16} />
                  </button>
                </span>
              </li>
            ))}
          </ol>
          <span className="field-hint">A ordem é sua. Na trilha, nada muda.</span>
        </div>
        <Field label="Notebook (opcional)" hint="Com notebook, cada tópico do ciclo vira uma página para anotar.">
          <select className="input" value={nbChoice} onChange={(e) => setNbChoice(e.target.value)}>
            <option value="nenhum">Sem notebook</option>
            <option value="novo">Criar um notebook para este ciclo</option>
            {study.notebooks.map((n) => (
              <option key={n.id} value={n.id}>
                Usar: {n.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </Sheet>
  );
}

export function Missing({ what }: { what: string }) {
  return (
    <section className="card">
      <Empty>{what} não encontrado(a). Pode ter sido excluído(a).</Empty>
      <a className="btn soft block" href="#/estudos">
        Voltar para Estudos
      </a>
    </section>
  );
}
