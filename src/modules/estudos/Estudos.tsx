import { useEffect, useMemo, useState } from 'react';
import { CardScreen, type CardDef } from '../../Cards';
import type { ViewProps } from '../../App';
import { setTopicStatus } from '../../estudos';
import { studyTodayNext } from '../../estudosWidgets';
import { listCourses } from '../../curso';
import { reviewsToday } from '../../revisar';
import { go } from '../../router';
import { Icon, notify, PageHeader, Progress, type IconName } from '../../ui';
import { formatDateTime, todayISO } from '../../utils';
import { focusMinutes } from '../../foco';
import { formatMinutes } from '../../cronograma';
import { AreaPage, BibliotecaPage, CursoPage, NivelPage, TemaPage, TrilhaPage } from './Biblioteca';
import { NotebookPage, NotebooksPage } from './Notebooks';
import { FocoPage, focusOn } from './Foco';
import { MapaPage, MapasPage } from './Mapas';
import { CreateMenu, NbTile, PackSheet, useCreate, useStudy } from './shared';
import { CourseCta, ImportCoursePage } from './Cursos';
import { ExportPage } from './Exportar';
import { ArquivoPage } from './Arquivo';
import { MusicasPage } from './Musicas';
import { TutorialCard, TutorialSheet } from './Tutorial';
import { moduleSettingsAction, usePageMenu } from '../../PageMenu';
import { cleanAddress } from '../../router';
import { Cols } from '../../Cols';

/** Trilhas sugeridas para começar (uma de cada área). */

/**
 * Estudos. Endereços:
 * #/estudos · /biblioteca · /curso/:id · /area/:id · /tema/:id · /nivel/:tema/:id · /trilha/:id
 * /notebooks · /notebook/:id[/:assunto] · /biblioteca/livros (M71c) · /biblioteca/materiais (antes /fontes) · /biblioteca/aprender[/:tema] (M83) · /mapas · /mapa/:id · /arquivo (N11.4) · /foco (M16) · /musicas (M70)
 * Ciclos tem tela própria (#/ciclos), na barra de baixo. Roadmaps saiu (M72a): #/roadmaps leva à Biblioteca.
 */
export function Estudos({ route }: ViewProps) {
  const [menu, setMenu] = useState(false);
  const create = useCreate();
  const [extra, setExtra] = useState<{ label: string; hint: string; icon: IconName; run: () => void; cats?: boolean }[] | undefined>();
  const [kind, a = '', b = ''] = route.sub.split('/');
  const k = route.sub;
  let page;
  let fab = true;
  switch (kind) {
    case 'biblioteca':
      page = <BibliotecaPage key={k} start={a === 'materiais' || a === 'livros' || a === 'aprender' ? a : 'cursos'} ask={a === 'aprender' ? b : ''} askN={route.n} setExtra={setExtra} />;
      break;
    case 'area':
      page = <AreaPage key={k} id={a} />;
      break;
    case 'tema':
      page = <TemaPage key={k} id={a} />;
      break;
    case 'curso':
      page = <CursoPage key={k} id={a} />;
      break;
    case 'nivel':
      page = <NivelPage key={k} themeId={a} id={b} />;
      break;
    case 'trilha':
      page = <TrilhaPage key={a} id={a} />;
      fab = false;
      break;
    case 'notebooks':
      page = <NotebooksPage setExtra={setExtra} />;
      break;
    case 'notebook':
      page = <NotebookPage key={a} id={a} pageId={b} setExtra={setExtra} />;
      break;
    case 'fontes':
      // M71b: Fontes virou a aba Materiais da Biblioteca; o endereço antigo abre lá.
      page = <BibliotecaPage start="materiais" setExtra={setExtra} />;
      break;
    case 'musicas':
      // M70: Músicas de estudo.
      page = <MusicasPage setExtra={setExtra} />;
      break;
    case 'foco':
      page = <FocoPage />;
      fab = false;
      break;
    case 'mapas':
      page = <MapasPage />;
      break;
    case 'mapa':
      page = <MapaPage key={a} id={a} />;
      // O mapa tem os próprios botões de criar ideias, logo abaixo do desenho.
      fab = false;
      break;
    case 'exportar':
      page = <ExportPage key={a} id={a} />;
      fab = false;
      break;
    case 'arquivo':
      // N11.4: levar e trazer só Estudos num arquivo.
      page = <ArquivoPage />;
      fab = false;
      break;
    case 'importar-curso':
      page = <ImportCoursePage key={k} wishId={a.startsWith('tema-') ? a.slice(5) : ''} />;
      fab = false;
      break;
    case 'cursos':
      // A antiga tela "Meus cursos" (M36) virou ícones na própria Biblioteca (M38).
      page = <BibliotecaPage setExtra={setExtra} />;
      break;
    case 'importar':
      // Link direto para um pacote publicado com o app: #/estudos/importar/<nome>.
      page = (
        <>
          <Home />
          <PackFromLink key={a} name={a} />
        </>
      );
      break;
    default:
      page = <Home />;
  }
  return (
    <>
      {page}
      {fab && (
        <button type="button" className="fab" onClick={() => setMenu(true)} aria-label="Criar em Estudos">
          <Icon name="plus" size={26} />
        </button>
      )}
      {menu && <CreateMenu onClose={() => setMenu(false)} onPick={create.pick} extra={['notebook', 'notebooks', 'musicas', 'biblioteca', 'fontes', 'cursos'].includes(kind) ? extra : undefined} />}
      {create.sheet}
    </>
  );
}

function Home() {
  const { study, set } = useStudy();
  const [tutorial, setTutorial] = useState(false);
  // E41: o passo a passo (e trazer o cartão de volta) fica no menu ⋮ da barra de cima.
  usePageMenu([
    { id: 'musicas', label: 'Músicas de estudo', icon: 'music', run: () => go('estudos/musicas') },
    { id: 'arquivo', label: 'Exportar e importar Estudos', icon: 'swap', run: () => go('estudos/arquivo') },
    { id: 'tutorial', label: 'Como usar Estudos', icon: 'info', run: () => setTutorial(true) },
    study.tutorialOff && { id: 'tutorial-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => set((s) => ({ ...s, tutorialOff: false })) },
    moduleSettingsAction('estudos'),
  ]);
  const courses = useMemo(() => listCourses(study).length, [study]);
  const today = todayISO();
  const next = useMemo(() => studyTodayNext(study), [study]);
  const revs = useMemo(() => reviewsToday(study, today), [study, today]);
  const lastNb = [...study.notebooks].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0];
  const todayFocus = focusMinutes(study.focus, todayISO());
  const wishes = study.wishes.filter((w) => !w.doneAt).length;
  /** "Estudar agora" (M72e): como na página do curso: marca Estudando, liga o Foco e abre o texto do tópico. */
  function studyNow() {
    if (!next?.topicId || !next.topic) return;
    const { cycle, topicId, topic } = next;
    if (cycle.topics.find((t) => t.id === topicId)?.status === 'afazer') set((s) => ({ ...s, cycles: s.cycles.map((c) => (c.id === cycle.id ? setTopicStatus(c, topicId, 'andando', todayISO()) : c)) }));
    const fresh = focusOn(topicId, topic, study.focusPrefs);
    notify(fresh ? 'Foco ligado' : 'Foco neste tópico', `Pomodoro em ${topic}.`);
    go(next.notebookId && next.pageId ? `estudos/notebook/${next.notebookId}/${next.pageId}` : `ciclos/${cycle.id}`);
  }
  const cards: CardDef[] = [
    { id: 'principal', label: 'Biblioteca, notebooks, materiais e mapas', lock: 'top', node: (
      <div className="st-main-block">
        <div className="st-hero-pair">
          <a className="st-hero" href="#/estudos/biblioteca">
            <span className="st-hero-icon green">
              <Icon name="library" size={24} />
            </span>
            <strong>Biblioteca</strong>
            <span className="muted">Cursos, livros e materiais.</span>
            <span className="st-hero-meta tabular">
              {courses || study.books.length ? [courses ? `${courses} ${courses === 1 ? 'curso' : 'cursos'}` : '', study.books.length ? `${study.books.length} ${study.books.length === 1 ? 'livro' : 'livros'}` : ''].filter(Boolean).join(' · ') : 'Nenhum curso ainda'}
            </span>
          </a>
          <a className="st-hero" href="#/estudos/notebooks">
            <span className="st-hero-icon blue">
              <Icon name="notebook" size={24} />
            </span>
            <strong>Meus notebooks</strong>
            <span className="muted">Suas anotações, materiais e projetos.</span>
            <span className="st-hero-meta tabular">
              {study.notebooks.length ? `${study.notebooks.length} ${study.notebooks.length === 1 ? 'notebook' : 'notebooks'}` : 'Nenhum ainda'}
            </span>
          </a>
        </div>
        <div className="st-shortcuts">
          <a className="st-shortcut" href="#/estudos/foco">
            <Icon name="timer" size={22} />
            <span>
              <strong>Foco</strong>
              <small>{todayFocus ? `${formatMinutes(todayFocus)} hoje` : 'Pomodoro e cronômetro'}</small>
            </span>
          </a>
          <a className="st-shortcut" href="#/estudos/biblioteca/aprender">
            <Icon name="bulb" size={22} />
            <span>
              <strong>Quero aprender</strong>
              <small>{wishes ? `${wishes} ${wishes === 1 ? 'tema' : 'temas'}` : 'Temas para depois'}</small>
            </span>
          </a>
          <a className="st-shortcut" href="#/estudos/biblioteca/materiais">
            <Icon name="link" size={22} />
            <span>
              <strong>Materiais</strong>
              <small>{study.sources.length ? `${study.sources.length} ${study.sources.length === 1 ? 'material' : 'materiais'}` : 'Sites, vídeos, PDFs'}</small>
            </span>
          </a>
          <a className="st-shortcut" href="#/estudos/mapas">
            <Icon name="mindmap" size={22} />
            <span>
              <strong>Mapas mentais</strong>
              <small>{study.maps.length ? `${study.maps.length} ${study.maps.length === 1 ? 'mapa' : 'mapas'}` : 'Ideias ligadas'}</small>
            </span>
          </a>
        </div>
      </div>
    ) },
    { id: 'agora', label: 'Hoje', node: (
      <section className="card">
        <div className="card-head">
          <h2>Hoje</h2>
          <a className="link" href="#/ciclos">
            Ciclos
          </a>
        </div>
        {next ? (
          <div className="st-today">
            <span className="row-title">{next.topic ? `Próximo tópico: ${next.topic}` : `${next.cycle.name}: tudo estudado`}</span>
            <span className="row-meta tabular">
              {next.cycle.name} · {next.done} de {next.total}
            </span>
            <Progress pct={next.pct} />
            {next.topic && (
              <button type="button" className="btn primary block" onClick={studyNow}>
                <Icon name="timer" size={18} /> <span>Estudar agora</span>
              </button>
            )}
          </div>
        ) : (
          <div className="st-empty">
            <p className="muted">Nenhum curso em andamento. Escolha um curso na Biblioteca e toque em Começar.</p>
            <a className="btn soft" href="#/estudos/biblioteca">
              Abrir a Biblioteca
            </a>
          </div>
        )}
        {revs > 0 && (
          <a className="btn soft block st-today-rev" href="#/revisar">
            <Icon name="restore" size={18} /> {revs} {revs === 1 ? 'revisão' : 'revisões'} para hoje
          </a>
        )}
      </section>
    ) },
    { id: 'tutorial', label: 'Como usar Estudos', node: <TutorialCard /> },
    { id: 'importar', label: 'Importar um curso', node: <CourseCta /> },
    { id: 'continuar', label: 'Continuar o último notebook', node: lastNb && (
        <a className="tile" href={`#/estudos/notebook/${lastNb.id}`} data-abre>
          <NbTile nb={lastNb} size={22} />
          <span className="tile-text">
            <strong>Continuar: {lastNb.name}</strong>
            <span className="muted">Editado em {formatDateTime(lastNb.updatedAt)}</span>
          </span>
          <Icon name="right" size={18} />
        </a>
    ) },
  ];
  return (
    <>
      <PageHeader title="Estudos" />
      <Cols>
      <CardScreen screen="estudos" cards={cards} />
      </Cols>
      {tutorial && <TutorialSheet onClose={() => setTutorial(false)} />}
    </>
  );
}

/** Abre a importação de um pacote publicado com o app e limpa o endereço (o voltar não reabre a janela). */
function PackFromLink({ name }: { name: string }) {
  const [open, setOpen] = useState(true);
  useEffect(() => cleanAddress('estudos'), []);
  if (!open || !/^[a-z0-9-]+$/.test(name)) return null;
  return <PackSheet url={new URL(`estudos/${name}.json`, document.baseURI).href} onClose={() => setOpen(false)} />;
}
