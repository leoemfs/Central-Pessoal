import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { go } from '../../router';
import { usePageMenu } from '../../PageMenu';
import { useListView } from '../../listView';
import { cycleCounts, docIsEmpty, movePage, newPage, pageTree, removePage, setPageParent, setTopicStatus, topicState, touch, trackPath } from '../../estudos';
import { courseView, listCourses, markCourseTopic } from '../../curso';
import type { RichNode, StudyNotebook, StudyPage } from '../../types';
import { Chips, Empty, Field, Icon, MultiChips, notify, PageHeader, Sheet, type IconName } from '../../ui';
import { countNodes } from '../../mapas';
import { coverOf, nbChips, nbShelves } from '../../notebooks';
import { formatDateTime, todayISO } from '../../utils';
import { Missing } from './Biblioteca';
import { ConcluirSheet } from './Concluir';
import { ClaudeCard, ClaudeSheet } from './EstudarClaude';
import { addAsk, addEasy, addQuestions, saveExplain, saveFix, type AskKind } from '../../estudarClaude';
import { activateQuestions, concludePage, isActive } from '../../revisar';
import { useNotebookIndex } from './Indice';
import { MapThumb } from './Mapas';
import { NbCatSheets, type NbCatSheet } from './NotebooksCats';
import { AnexosCard } from '../Anexos';
import { AudiosCard } from '../Audio';
import { Cols } from '../../Cols';
import { DualProgress, NbTile, NewMapSheet, NotebookSheet, nowISO, Path, SourceCard, SourceSheet, StatusPill, trackCrumbs, useStudy } from './shared';

// O editor é pesado: só é baixado quando uma página é aberta.
const RichEditor = lazy(() => import('./Editor'));

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** #/estudos/notebooks. M73: prateleiras por categoria, fichas de filtro, grade ou lista e a capa de cada notebook. */
export function NotebooksPage({ setExtra }: { setExtra: (x: Extra | undefined) => void }) {
  const { study, set } = useStudy();
  const [nb, setNb] = useState(false);
  const [filter, setFilter] = useState('todos');
  const [sheet, setSheet] = useState<NbCatSheet | null>(null);
  const view = useListView('notebooks');
  usePageMenu([study.notebooks.length > 0 && view.action]);
  // As categorias desta tela ficam por último no +.
  useEffect(() => {
    setExtra([{ label: 'Categorias dos notebooks', hint: 'As prateleiras desta tela', icon: 'tag', run: () => setSheet({ kind: 'cats' }), cats: true }]);
    return () => setExtra(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const all = nbShelves(study.notebooks, study.nbCats, study.nbShut);
  const chips = nbChips(all);
  const cur = chips.some((c) => c.value === filter) ? filter : 'todos';
  const shelves = cur === 'todos' ? all : nbShelves(study.notebooks, study.nbCats, study.nbShut, cur);
  const toggle = (id: string) => set((s) => ({ ...s, nbShut: s.nbShut.includes(id) ? s.nbShut.filter((x) => x !== id) : [...s.nbShut, id] }));
  const meta = (n: StudyNotebook) => `${plural(n.pages.length, 'página', 'páginas')}${n.desc ? ` · ${n.desc}` : ''}`;
  const content = (items: StudyNotebook[]) =>
    view.grid ? (
      <div className="st-lib-grid">
        {items.map((n) => {
          const { hex, icon } = coverOf(n);
          return (
            <a key={n.id} className="card nb-card" href={`#/estudos/notebook/${n.id}`} data-abre>
              <span className={`nb-cover${hex ? '' : ' plain'}`} style={hex ? { ['--nb' as string]: hex } : undefined}>
                <Icon name={icon as IconName} size={30} />
              </span>
              <span className="nb-card-text">
                <b>{n.name}</b>
                <small>{meta(n)}</small>
              </span>
            </a>
          );
        })}
      </div>
    ) : (
      <section className="card">
        <ul className="list">
          {items.map((n) => (
            <li key={n.id}>
              <a className="row" href={`#/estudos/notebook/${n.id}`} data-abre>
                <NbTile nb={n} />
                <div className="row-body">
                  <span className="row-title">{n.name}</span>
                  <span className="row-meta">{meta(n)}</span>
                </div>
                <Icon name="right" size={18} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    );
  // Sem categorias e sem o que separar: só os cartões, sem prateleira.
  const bare = study.nbCats.length === 0 && all.length === 1;
  return (
    <>
      <Path items={[{ label: 'Estudos', to: 'estudos' }, { label: 'Meus notebooks' }]} />
      <PageHeader title="Meus notebooks" tabs={chips.length > 0 ? <Chips<string> filter label="Categoria" value={cur} onChange={setFilter} options={chips} /> : undefined} />
      {study.notebooks.length === 0 ? (
        <section className="card">
          <div className="st-empty">
            <p className="muted">
              Um notebook é o seu caderno: páginas e subpáginas com anotações, materiais e mapas. Comece do zero ou leve tópicos da Biblioteca para ele.
            </p>
            <button type="button" className="btn primary" onClick={() => setNb(true)}>
              Criar o primeiro notebook
            </button>
          </div>
        </section>
      ) : bare ? (
        content(all[0].items)
      ) : (
        shelves.map((s) => (
          <section key={s.id} className={`st-shelf${s.open ? ' open' : ''}`}>
            <div className="st-col-head">
              <button type="button" className="st-col-toggle" disabled={cur !== 'todos'} aria-expanded={s.open} onClick={() => toggle(s.id)}>
                {cur === 'todos' && (
                  <span className="st-col-chev">
                    <Icon name="right" size={18} />
                  </span>
                )}
                <span className="st-col-title">
                  <b>{s.name}</b>
                  {!s.open && <small>{s.items.map((n) => n.name).join(' · ') || 'Vazia'}</small>}
                </span>
                <span className="pill">{s.items.length}</span>
              </button>
              {s.cat !== null && (
                <button type="button" className="icon-btn st-quiet" onClick={() => setSheet({ kind: 'menu', name: s.cat! })} aria-label={`Opções de ${s.name}`}>
                  <Icon name="more" size={20} />
                </button>
              )}
            </div>
            {s.open && (s.items.length ? content(s.items) : <p className="muted small nb-shelf-empty">Categoria vazia. Toque em ⋯ › Pôr ou tirar notebooks.</p>)}
          </section>
        ))
      )}
      {nb && <NotebookSheet onClose={() => setNb(false)} />}
      {sheet && <NbCatSheets sheet={sheet} setSheet={setSheet} />}
    </>
  );
}

type Extra = { label: string; hint: string; icon: IconName; run: () => void; cats?: boolean }[];
type Edit = { kind: 'concluir'; editing: boolean } | { kind: 'claude'; ask: AskKind } | { kind: 'sources' } | { kind: 'page'; page: StudyPage | null; parentId: string | null } | { kind: 'notebook' } | { kind: 'source' } | { kind: 'map'; pageId?: string; center?: string };

/** #/estudos/notebook/:id (capa: páginas, fontes, mapas…) e #/estudos/notebook/:id/:pagina (uma página). */
export function NotebookPage({ id, pageId, setExtra }: { id: string; pageId: string; setExtra: (x: Extra | undefined) => void }) {
  const { study, lib, set } = useStudy();
  const [edit, setEdit] = useState<Edit | null>(null);
  const [sorting, setSorting] = useState(false);
  const logged = useRef('');
  const nb = study.notebooks.find((n) => n.id === id);
  const page = nb?.pages.find((p) => p.id === pageId);
  useEffect(() => {
    const extra: Extra = [{ label: 'Nova página neste notebook', hint: 'Um espaço novo para anotar', icon: 'plus', run: () => setEdit({ kind: 'page', page: null, parentId: null }) }];
    if (page) extra.push({ label: 'Mapa mental desta página', hint: 'Ideias ligadas sobre este assunto', icon: 'mindmap', run: () => setEdit({ kind: 'map', pageId: page.id, center: page.name }) });
    if (page && !page.parentId) extra.push({ label: 'Subpágina aqui', hint: 'Uma parte menor desta página', icon: 'note', run: () => setEdit({ kind: 'page', page: null, parentId: page.id }) });
    setExtra(extra);
    return () => setExtra(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page?.id]);
  const [showLog, setShowLog] = useState(false);
  // M82: o editor guarda o próprio texto; quando o app muda o texto por fora, ele abre de novo.
  const [docRev, setDocRev] = useState(0);
  // E41: na capa do notebook, as ações secundárias ficam no menu ⋮ da barra de cima.
  const cover = !!nb && !page;
  // M78: páginas e títulos ao lado do texto; no celular, uma janela em ⋮ › Índice.
  const index = useNotebookIndex(nb, page, () => setEdit({ kind: 'page', page: null, parentId: null }));
  usePageMenu([
    !!page && !!index.openMenu && { id: 'indice', label: 'Índice', icon: 'list', run: index.openMenu },
    cover && { id: 'exportar', label: 'Exportar (PDF ou Word)', icon: 'download', run: () => go(`estudos/exportar/${id}`) },
    cover && { id: 'biblioteca', label: 'Adicionar da Biblioteca', icon: 'library', run: () => go('estudos/biblioteca') },
    cover && (nb?.pages.length ?? 0) > 1 && { id: 'organizar', label: 'Organizar páginas', icon: 'list', run: () => setSorting(true) },
    cover && { id: 'editar', label: 'Editar notebook', icon: 'edit', run: () => setEdit({ kind: 'notebook' }) },
    cover && (nb?.log.length ?? 0) > 0 && { id: 'historico', label: 'Histórico', icon: 'clock', run: () => setShowLog(true) },
  ]);
  if (!nb) return <Missing what="Notebook" />;

  const tree = pageTree(nb);
  const save = (fn: (n: StudyNotebook) => StudyNotebook) => set((s) => ({ ...s, notebooks: s.notebooks.map((n) => (n.id === nb.id ? fn(n) : n)) }));
  const savePage = (pid: string, fn: (p: StudyPage) => StudyPage, log: string) => {
    const now = nowISO();
    save((n) => touch({ ...n, pages: n.pages.map((p) => (p.id === pid ? { ...fn(p), updatedAt: now } : p)) }, log, now));
  };
  // Digitar salva sem encher o histórico: uma linha por página a cada visita.
  const saveDoc = (pid: string, name: string, doc: RichNode) => {
    const now = nowISO();
    const first = logged.current !== pid;
    logged.current = pid;
    save((n) => {
      const next = { ...n, updatedAt: now, pages: n.pages.map((p) => (p.id === pid ? { ...p, doc, updatedAt: now } : p)) };
      return first ? touch(next, `Anotações em ${name}`, now) : next;
    });
  };
  const href = (pid?: string) => `#/estudos/notebook/${nb.id}${pid ? `/${pid}` : ''}`;

  const courseId = /^pk-(.+)-nb$/.exec(nb.id)?.[1];
  const courseOf = courseId ? listCourses(study).find((c) => c.id === courseId && c.tracks > 0) : undefined;

  const topicDone = !!page?.topicId && topicState(study.cycles, page.topicId)?.status === 'feito';

  const sheets = (
    <>
      {edit?.kind === 'notebook' && <NotebookSheet notebook={nb} onClose={() => setEdit(null)} />}
      {edit?.kind === 'source' && <SourceSheet notebookId={nb.id} onClose={() => setEdit(null)} />}
      {edit?.kind === 'map' && <NewMapSheet notebookId={nb.id} pageId={edit.pageId} center={edit.center} onClose={() => setEdit(null)} />}
      {edit?.kind === 'page' && (
        <PageSheet
          notebook={nb}
          page={edit.page}
          parentId={edit.parentId}
          onClose={() => setEdit(null)}
          onSave={(name, parentId) => {
            const now = nowISO();
            if (edit.page) {
              const pid = edit.page.id;
              save((n) => touch(setPageParent({ ...n, pages: n.pages.map((p) => (p.id === pid ? { ...p, name, updatedAt: now } : p)) }, pid, parentId), `Página editada: ${name}`, now));
            } else {
              const p = newPage(name, null, parentId, now);
              save((n) => touch({ ...n, pages: [...n.pages, p] }, `${parentId ? 'Nova subpágina' : 'Nova página'}: ${p.name}`, now));
              go(`estudos/notebook/${nb.id}/${p.id}`);
            }
          }}
          onDelete={
            edit.page
              ? () => {
                  const gone = edit.page!;
                  save((n) => touch(removePage(n, gone.id), `Página excluída: ${gone.name}`, nowISO()));
                  if (page && (page.id === gone.id || page.parentId === gone.id)) go(`estudos/notebook/${nb.id}${gone.parentId ? `/${gone.parentId}` : ''}`);
                }
              : undefined
          }
        />
      )}
      {edit?.kind === 'concluir' && page && (
        <ConcluirSheet
          page={page}
          editing={edit.editing}
          onClose={() => setEdit(null)}
          onSave={(explain, rows, quizDone) => {
            // M72d: questionário respondido até o fim conta na Jornada (no 1º dia em que foi feito).
            if (quizDone && !page.quizDone) savePage(page.id, (x) => ({ ...x, quizDone: x.quizDone ?? todayISO() }), `Questionário de ${page.name}`);
            if (explain !== null) savePage(page.id, (x) => concludePage(x, explain, rows, todayISO(), nowISO()), `Explicação e perguntas de ${page.name}`);
            // M72c: "Pular" também leva ao Revisar as perguntas que vieram do curso.
            else if (page.questions.some((x) => !isActive(x))) savePage(page.id, (x) => activateQuestions(x, todayISO()), `Perguntas do curso de ${page.name}`);
            const st = page.topicId ? topicState(study.cycles, page.topicId) : null;
            if (!edit.editing && page.topicId && (st || courseOf)) {
              const tid = page.topicId;
              if (courseOf) set((s) => markCourseTopic(s, courseOf.id, tid, 'feito', todayISO(), nowISO()));
              else set((s) => ({ ...s, cycles: s.cycles.map((c) => (c.id === st!.cycle.id ? setTopicStatus(c, tid, 'feito', todayISO()) : c)) }));
              notify('Tópico concluído', explain?.trim() || rows.some((r) => r.q.trim()) || page.questions.length ? 'As perguntas voltam no Revisar.' : 'Bom trabalho!');
            }
          }}
        />
      )}
      {edit?.kind === 'claude' && page && (
        <ClaudeSheet
          kind={edit.ask}
          page={page}
          course={courseOf?.name ?? nb.name}
          done={topicDone}
          onClose={() => setEdit(null)}
          onExplain={(text) => savePage(page.id, (x) => saveExplain(x, text, topicDone, todayISO(), nowISO()), `Explicação de ${page.name}`)}
          onSave={(r) => {
            const today = todayISO();
            if (r.kind === 'explicar') {
              const before = page.doc;
              const after = addEasy(page, r.doc).doc;
              const put = (doc: RichNode, log: string) => {
                savePage(page.id, (x) => ({ ...x, doc }), log);
                setDocRev((n) => n + 1);
              };
              put(after, `Explicação mais fácil em ${page.name}`);
              notify('Explicação no fim do texto', undefined, { action: { label: 'Desfazer', fn: () => put(before, `Explicação mais fácil desfeita em ${page.name}`) } });
            } else if (r.kind === 'perguntas') {
              savePage(page.id, (x) => addQuestions(x, r.rows, topicDone, today), `Perguntas do Claude em ${page.name}`);
              notify(r.rows.length === 1 ? 'Pergunta guardada' : `${r.rows.length} perguntas guardadas`, topicDone ? 'Voltam amanhã no Revisar.' : 'Entram no Revisar quando você tocar em Concluí.');
            } else {
              savePage(page.id, (x) => saveFix(x, r.fix), `Correção da explicação de ${page.name}`);
              notify('Correção guardada', 'Está na folha Concluí e no Revisar.');
            }
            set((s) => addAsk(s, today));
          }}
        />
      )}
      {edit?.kind === 'sources' && page && (
        <PageSources notebookId={nb.id} value={page.sourceIds} onClose={() => setEdit(null)} onSave={(ids) => savePage(page.id, (x) => ({ ...x, sourceIds: ids }), `Materiais de ${page.name}`)} />
      )}
    </>
  );

  // ---------- Uma página ----------
  if (page) {
    const parent = page.parentId ? nb.pages.find((p) => p.id === page.parentId) : undefined;
    const children = nb.pages.filter((p) => p.parentId === page.id);
    const topic = page.topicId ? lib.topic(page.topicId) : undefined;
    const origin = topic ? lib.track(topic.trackId) : undefined;
    const state = page.topicId ? topicState(study.cycles, page.topicId) : null;
    const i = tree.findIndex((x) => x.page.id === page.id);
    const prev = tree[i - 1]?.page;
    const next = tree[i + 1]?.page;
    const pageMaps = study.maps.filter((x) => x.notebookId === nb.id && x.pageId === page.id);
    const pageSources = page.sourceIds.map((sid) => study.sources.find((x) => x.id === sid)).filter((x): x is NonNullable<typeof x> => !!x);
    // M72a: o notebook de um curso abre por dentro da página do curso (o caminho sobe para o curso).
    const course = courseOf;
    const upcoming = course && state ? courseView(study, course.id).next : null;
    const setStatus = (to: 'andando') => {
      if (!state || !page.topicId) return;
      const tid = page.topicId;
      set((s) => ({ ...s, cycles: s.cycles.map((c) => (c.id === state.cycle.id ? setTopicStatus(c, tid, to, todayISO()) : c)) }));
    };
    return (
      <>
        <Path
          items={
            course
              ? [{ label: 'Biblioteca', to: 'estudos/biblioteca' }, { label: course.name, to: `estudos/curso/${course.id}` }, { label: page.name }]
              : [{ label: 'Meus notebooks', to: 'estudos/notebooks' }, { label: nb.name, to: `estudos/notebook/${nb.id}` }, ...(parent ? [{ label: parent.name, to: `estudos/notebook/${nb.id}/${parent.id}` }] : []), { label: page.name }]
          }
        />
        <PageHeader title={page.name} />
        {/* E93: com o índice recolhido, sobra largura e o apoio da página vai para o lado do texto. */}
        {index.wrap(
          <Cols apoio min={index.beside ? Infinity : 800}>
        {origin && topic && (
          <div className="st-origin" data-full>
            <Icon name="library" size={16} />
            <span>
              Da Biblioteca:{' '}
              <a className="link" href={`#/estudos/trilha/${origin.id}`}>
                {[...trackCrumbs(lib, origin).slice(1).map((c) => c.label), origin.name].join(' › ')}
              </a>
            </span>
            {state && <StatusPill status={state.status} />}
          </div>
        )}
        <section className="card st-page">
          <div className="card-head">
            <h2>{page.name}</h2>
            <button type="button" className="icon-btn" onClick={() => setEdit({ kind: 'page', page, parentId: page.parentId })} aria-label="Editar página">
              <Icon name="edit" size={16} />
            </button>
          </div>
          <Suspense fallback={<p className="muted small">Abrindo o editor…</p>}>
            <RichEditor key={`${page.id}-${docRev}`} doc={page.doc} onChange={(doc) => saveDoc(page.id, page.name, doc)} />
          </Suspense>
        </section>

        <div className="cols-group" data-apoio>
        {(state || (course && topic)) && (
          <section className="card st-course-cta">
            {state?.status === 'feito' ? (
              <>
                <span className="st-ok">
                  <Icon name="check" size={16} /> Tópico concluído
                </span>
                {upcoming && upcoming.id !== page.topicId && (
                  <a className="btn soft block" href={upcoming.pageId ? href(upcoming.pageId) : `#/estudos/curso/${course!.id}`}>
                    Próximo: {upcoming.name} ›
                  </a>
                )}
                <button type="button" className="link" onClick={() => setEdit({ kind: 'concluir', editing: true })}>
                  {page.questions.some(isActive) ? `Explicação e perguntas (${page.questions.filter(isActive).length} para revisar)` : 'Explicar e criar perguntas'}
                </button>
                <button type="button" className="link" onClick={() => setStatus('andando')}>
                  Desfazer
                </button>
              </>
            ) : (
              <button type="button" className="btn primary block" onClick={() => setEdit({ kind: 'concluir', editing: false })}>
                <Icon name="check" size={18} /> Concluí este tópico
              </button>
            )}
          </section>
        )}
        {(state || (course && topic)) && <ClaudeCard study={study} page={page} onOpen={(ask) => setEdit({ kind: 'claude', ask })} />}

        <section className="card">
          <div className="card-head">
            <h2>Materiais desta página</h2>
            <button type="button" className="link" onClick={() => setEdit({ kind: 'sources' })}>
              Escolher
            </button>
          </div>
          {pageSources.length ? (
            <div className="st-res-list">
              {pageSources.map((x) => (
                <SourceCard key={x.id} s={x} big />
              ))}
            </div>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Ligue aqui os sites, vídeos e livros que você usou nesta página.
            </p>
          )}
        </section>

        <AnexosCard
          key={page.id}
          title="Arquivos desta página"
          empty="Anexe aqui apostilas, exercícios e imagens. PDF ou imagem, até 20 MB cada."
          files={page.files ?? []}
          onChange={(fn, log) => savePage(page.id, (p) => ({ ...p, files: fn(p.files ?? []) }), `${log} em ${page.name}`)}
        />
        {/* M56.1 */}
        <AudiosCard key={`au-${page.id}`} audios={page.audios ?? []} onChange={(fn, log) => savePage(page.id, (p) => ({ ...p, audios: fn(p.audios ?? []) }), `${log} em ${page.name}`)} />

        <section className="card">
          <div className="card-head">
            <h2>Mapas desta página</h2>
            <button type="button" className="link" onClick={() => setEdit({ kind: 'map', pageId: page.id, center: page.name })}>
              Novo
            </button>
          </div>
          {pageMaps.length ? (
            <div className="st-map-grid">
              {pageMaps.map((x) => (
                <a key={x.id} className="st-map-card" href={`#/estudos/mapa/${x.id}`} data-abre>
                  <MapThumb root={x.root} name={x.name} />
                  <span className="st-map-card-text">
                    <strong>{x.name}</strong>
                    <small className="muted">{plural(countNodes(x.root) - 1, 'ideia', 'ideias')}</small>
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <p className="muted small" style={{ margin: 0 }}>
              Organize este assunto num mapa: uma ideia no centro e os ramos em volta.
            </p>
          )}
        </section>

        {!page.parentId && !index.beside && (
          <section className="card">
            <div className="card-head">
              <h2>Subpáginas</h2>
              <button type="button" className="link" onClick={() => setEdit({ kind: 'page', page: null, parentId: page.id })}>
                Nova
              </button>
            </div>
            {children.length ? (
              <ul className="list">
                {children.map((c) => (
                  <li key={c.id}>
                    <a className="row" href={href(c.id)}>
                      <span className="tile-icon small">
                        <Icon name="note" size={16} />
                      </span>
                      <div className="row-body">
                        <span className="row-title">{c.name}</span>
                      </div>
                      <Icon name="right" size={18} />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small" style={{ margin: 0 }}>
                Divida esta página em partes menores, como exemplos, exercícios ou um projeto.
              </p>
            )}
          </section>
        )}

        </div>

        {(prev || next) && (
          <div className="st-pager">
            {prev ? (
              <a className="btn soft small" href={href(prev.id)}>
                ‹ {prev.name}
              </a>
            ) : (
              <span />
            )}
            {next ? (
              <a className="btn soft small" href={href(next.id)}>
                {next.name} ›
              </a>
            ) : (
              <span />
            )}
          </div>
        )}
          </Cols>,
        )}
        {sheets}
      </>
    );
  }

  // ---------- Capa do notebook ----------
  const cycles = study.cycles.filter((c) => c.notebookId === nb.id);
  const maps = study.maps.filter((m) => m.notebookId === nb.id);
  const sources = study.sources.filter((s) => s.notebookIds.includes(nb.id));
  const tr = nb.trackId ? lib.track(nb.trackId) : undefined;
  const look = coverOf(nb);
  const areas = [...new Set(nb.pages.map((p) => (p.topicId ? lib.topic(p.topicId) : undefined)).map((t) => (t ? lib.area(lib.track(t.trackId)?.areaId ?? '')?.name : undefined)).filter((x): x is string => !!x))];
  return (
    <>
      <Path items={[{ label: 'Meus notebooks', to: 'estudos/notebooks' }, { label: nb.name }]} />
      <PageHeader title={nb.name} subtitle={nb.desc || undefined} />
      <div className={`nb-hero${look.hex ? '' : ' plain'}`} style={look.hex ? { ['--nb' as string]: look.hex } : undefined}>
        <Icon name={look.icon as IconName} size={34} />
        <span>
          {areas.length ? (
            <>Reúne tópicos de {areas.join(', ')}.</>
          ) : tr ? (
            <>
              Referência:{' '}
              <a className="link" href={`#/estudos/trilha/${tr.id}`}>
                {[...trackPath(lib, tr), tr.name].join(' › ')}
              </a>
            </>
          ) : (
            <>Notebook livre, sem tópicos da Biblioteca.</>
          )}
        </span>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Páginas</h2>
          <span className="st-head-actions">
            {sorting && (
              <button type="button" className="btn primary small" onClick={() => setSorting(false)}>
                Pronto
              </button>
            )}
            <button type="button" className="btn soft small" onClick={() => setEdit({ kind: 'page', page: null, parentId: null })}>
              <Icon name="plus" size={15} /> Página
            </button>
          </span>
        </div>
        {tree.length ? (
          <ul className="list">
            {tree.map(({ page: p, depth }) => {
              const sibs = nb.pages.filter((x) => x.parentId === p.parentId);
              const k = sibs.indexOf(p);
              const st = p.topicId ? topicState(study.cycles, p.topicId) : null;
              const filled = !docIsEmpty(p.doc) || p.sourceIds.length > 0;
              const body = (
                <>
                  <span className={`tile-icon small${depth ? '' : ' st-blue'}`}>
                    <Icon name="note" size={16} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{p.name}</span>
                    {(p.topicId || !filled) && (
                      <span className="row-meta">
                        {p.topicId && 'Da Biblioteca'}
                        {p.topicId && !filled && ' · '}
                        {!filled && 'sem anotações'}
                      </span>
                    )}
                  </div>
                </>
              );
              return (
                <li key={p.id} className={depth ? 'st-subpage' : undefined}>
                  {sorting ? (
                    <div className="row">
                      {body}
                      <span className="st-order-btns">
                        <button type="button" className="icon-btn" disabled={k === 0} onClick={() => save((n) => movePage(n, p.id, -1))} aria-label={`Subir ${p.name}`}>
                          <Icon name="up" size={16} />
                        </button>
                        <button type="button" className="icon-btn" disabled={k === sibs.length - 1} onClick={() => save((n) => movePage(n, p.id, 1))} aria-label={`Descer ${p.name}`}>
                          <Icon name="down" size={16} />
                        </button>
                        <button type="button" className="icon-btn" onClick={() => setEdit({ kind: 'page', page: p, parentId: p.parentId })} aria-label={`Editar ${p.name}`}>
                          <Icon name="edit" size={16} />
                        </button>
                      </span>
                    </div>
                  ) : (
                    <a className="row" href={href(p.id)}>
                      {body}
                      {st && <StatusPill status={st.status} />}
                      <Icon name="right" size={18} />
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty>Sem páginas. Crie a primeira ou traga tópicos da Biblioteca.</Empty>
        )}
      </section>

      {cycles.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Ciclos ligados</h2>
          </div>
          <ul className="list">
            {cycles.map((c) => {
              const n = cycleCounts(c);
              return (
                <li key={c.id}>
                  <a className="row st-cycle-row" href={`#/ciclos/${c.id}`}>
                    <span className="st-cycle-top">
                      <span className="row-title">{c.name}</span>
                      <span className="muted small tabular">
                        {n.done}/{n.total}
                      </span>
                    </span>
                    <DualProgress done={n.done} doing={n.doing} total={n.total} />
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="card">
        <div className="card-head">
          <h2>Materiais deste notebook</h2>
          <button type="button" className="link" onClick={() => setEdit({ kind: 'source' })}>
            Novo
          </button>
        </div>
        {sources.length ? (
          <div className="st-res-list">
            {sources.map((s) => (
              <SourceCard key={s.id} s={s} />
            ))}
          </div>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Links, vídeos, livros e PDFs que você usa aqui. O mesmo material pode servir a outros notebooks.
          </p>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Mapas mentais</h2>
          <button type="button" className="link" onClick={() => setEdit({ kind: 'map' })}>
            Novo
          </button>
        </div>
        {maps.length ? (
          <ul className="list">
            {maps.map((m) => (
              <li key={m.id}>
                <a className="row" href={`#/estudos/mapa/${m.id}`} data-abre>
                  <span className="tile-icon st-green">
                    <Icon name="mindmap" size={18} />
                  </span>
                  <div className="row-body">
                    <span className="row-title">{m.name}</span>
                    <span className="row-meta">
                      {plural(countNodes(m.root) - 1, 'ideia', 'ideias')}
                      {m.pageId && nb.pages.some((p) => p.id === m.pageId) && ` · ${nb.pages.find((p) => p.id === m.pageId)!.name}`}
                    </span>
                  </div>
                  <Icon name="right" size={18} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Desenhe como os assuntos se ligam.
          </p>
        )}
      </section>

      {showLog && (
        <Sheet title="Histórico" onClose={() => setShowLog(false)}>
          <ul className="st-log">
          {nb.log.slice(0, 30).map((l, k) => (
            <li key={k}>
              <time>{formatDateTime(l.at)}</time>
              <span>{l.text}</span>
            </li>
          ))}
        </ul>
        </Sheet>
      )}
      {sheets}
    </>
  );
}

/** Criar ou editar uma página: nome, onde fica (principal ou dentro de outra) e excluir. */
function PageSheet({ notebook, page, parentId, onClose, onSave, onDelete }: { notebook: StudyNotebook; page: StudyPage | null; parentId: string | null; onClose: () => void; onSave: (name: string, parentId: string | null) => void; onDelete?: () => void }) {
  const [name, setName] = useState(page?.name ?? '');
  const [parent, setParent] = useState(parentId ?? '');
  const [confirm, setConfirm] = useState(false);
  const kids = page ? notebook.pages.filter((p) => p.parentId === page.id).length : 0;
  const tops = notebook.pages.filter((p) => !p.parentId && p.id !== page?.id);
  return (
    <Sheet
      title={page ? 'Editar página' : parentId ? 'Nova subpágina' : 'Nova página'}
      onClose={onClose}
      footer={
        <div className="btn-row">
          {onDelete && (
            <button
              type="button"
              className="btn danger"
              onClick={() => {
                if (!confirm) return setConfirm(true);
                onDelete();
                onClose();
              }}
            >
              {confirm ? (kids ? `Excluir com ${plural(kids, 'subpágina', 'subpáginas')}` : 'Confirmar exclusão') : 'Excluir'}
            </button>
          )}
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              if (!name.trim()) return notify('Dê um nome à página');
              onSave(name.trim(), parent || null);
              onClose();
            }}
          >
            Salvar
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="Nome da página">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Verbos irregulares, Projeto prático…" autoFocus />
        </Field>
        {tops.length > 0 && (
          <Field label="Onde fica" hint={kids ? 'Esta página tem subpáginas, por isso fica como página principal.' : 'Uma subpágina fica dentro de uma página principal.'}>
            <select className="input" value={parent} disabled={kids > 0} onChange={(e) => setParent(e.target.value)}>
              <option value="">Página principal</option>
              {tops.map((p) => (
                <option key={p.id} value={p.id}>
                  Dentro de: {p.name}
                </option>
              ))}
            </select>
          </Field>
        )}
      </div>
    </Sheet>
  );
}

/** Escolher os materiais ligados à página (e criar um novo sem sair: ele já volta marcado). */
function PageSources({ notebookId, value, onClose, onSave }: { notebookId: string; value: string[]; onClose: () => void; onSave: (ids: string[]) => void }) {
  const { study } = useStudy();
  const [ids, setIds] = useState(value);
  const [newSource, setNewSource] = useState(false);
  return (
    <Sheet
      title="Materiais desta página"
      onClose={onClose}
      footer={
        <button
          type="button"
          className="btn primary block"
          onClick={() => {
            onSave(ids.filter((i) => study.sources.some((s) => s.id === i)));
            onClose();
          }}
        >
          Salvar
        </button>
      }
    >
      <div className="form">
        {study.sources.length ? (
          <MultiChips options={study.sources.map((s) => [s.id, s.title])} value={ids} onToggle={(id) => setIds((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]))} label="Materiais" />
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Você ainda não tem materiais guardados.
          </p>
        )}
        <button type="button" className="btn soft small" onClick={() => setNewSource(true)}>
          <Icon name="plus" size={15} /> Novo material
        </button>
      </div>
      {newSource && <SourceSheet notebookId={notebookId} onSaved={(id) => setIds((v) => [...v, id])} onClose={() => setNewSource(false)} />}
    </Sheet>
  );
}
