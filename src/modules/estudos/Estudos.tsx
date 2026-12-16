import { useEffect, useState } from 'react';
import { CardScreen, type CardDef } from '../../Cards';
import type { ViewProps } from '../../App';
import { cycleCounts, isHidden, trackPath } from '../../estudos';
import { Icon, PageHeader, type IconName } from '../../ui';
import { formatDateTime, todayISO } from '../../utils';
import { focusMinutes } from '../../foco';
import { formatMinutes } from '../../cronograma';
import { AreaPage, BibliotecaPage, CursoPage, NivelPage, TemaPage, TrilhaPage } from './Biblioteca';
import { NotebookPage, NotebooksPage } from './Notebooks';
import { FontesPage } from './Fontes';
import { FocoPage } from './Foco';
import { MapaPage, MapasPage } from './Mapas';
import { CreateMenu, DualProgress, PackSheet, useCreate, useStudy } from './shared';
import { CourseCta, ImportCoursePage } from './Cursos';
import { ExportPage } from './Exportar';
import { TutorialCard, TutorialSheet } from './Tutorial';
import { usePageMenu } from '../../PageMenu';
import { cleanAddress } from '../../router';

/** Trilhas sugeridas para começar (uma de cada área). */
const START = ['en-a1-contatos', 'ia-prompts', 'prod-semana', 'car-cv', 'dev-logica'];

/**
 * Estudos. Endereços:
 * #/estudos · /biblioteca · /curso/:id · /area/:id · /tema/:id · /nivel/:tema/:id · /trilha/:id
 * /notebooks · /notebook/:id[/:assunto] · /fontes · /mapas · /mapa/:id · /foco (M16)
 * Ciclos tem tela própria (#/ciclos), na barra de baixo. Roadmaps saiu (M72a): #/roadmaps leva à Biblioteca.
 */
export function Estudos({ route }: ViewProps) {
  const [menu, setMenu] = useState(false);
  const create = useCreate();
  const [extra, setExtra] = useState<{ label: string; hint: string; icon: IconName; run: () => void }[] | undefined>();
  const [kind, a = '', b = ''] = route.sub.split('/');
  const k = route.sub;
  let page;
  let fab = true;
  switch (kind) {
    case 'biblioteca':
      page = <BibliotecaPage />;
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
      page = <NotebooksPage />;
      break;
    case 'notebook':
      page = <NotebookPage key={a} id={a} pageId={b} setExtra={setExtra} />;
      break;
    case 'fontes':
      page = <FontesPage />;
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
    case 'importar-curso':
      page = <ImportCoursePage />;
      fab = false;
      break;
    case 'cursos':
      // A antiga tela "Meus cursos" (M36) virou ícones na própria Biblioteca (M38).
      page = <BibliotecaPage />;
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
      {menu && <CreateMenu onClose={() => setMenu(false)} onPick={create.pick} extra={kind === 'notebook' ? extra : undefined} />}
      {create.sheet}
    </>
  );
}

function Home() {
  const { study, lib, set } = useStudy();
  const [tutorial, setTutorial] = useState(false);
  // E41: o passo a passo (e trazer o cartão de volta) fica no menu ⋮ da barra de cima.
  usePageMenu([
    { id: 'tutorial', label: 'Como usar Estudos', icon: 'info', run: () => setTutorial(true) },
    study.tutorialOff && { id: 'tutorial-card', label: 'Mostrar o cartão "Como usar"', icon: 'info', run: () => set((s) => ({ ...s, tutorialOff: false })) },
  ]);
  const visibleAreas = lib.areas.filter((x) => !study.archived.includes(x.id));
  const trackCount = lib.tracks.filter((t) => !isHidden(study.archived, t.areaId, t.id)).length;
  const active = study.cycles.filter((c) => !c.finishedAt);
  const lastNb = [...study.notebooks].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0];
  const todayFocus = focusMinutes(study.focus, todayISO());
  const firstTime = study.cycles.length === 0 && study.notebooks.length === 0;
  const cards: CardDef[] = [
    { id: 'principal', label: 'Biblioteca, notebooks, fontes e mapas', lock: 'top', node: (
      <div className="st-main-block">
        <div className="st-hero-pair">
          <a className="st-hero" href="#/estudos/biblioteca">
            <span className="st-hero-icon green">
              <Icon name="library" size={24} />
            </span>
            <strong>Biblioteca</strong>
            <span className="muted">Áreas, trilhas e tópicos recomendados para explorar.</span>
            <span className="st-hero-meta tabular">
              {visibleAreas.length} áreas · {trackCount} trilhas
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
          <a className="st-shortcut wide" href="#/estudos/foco">
            <Icon name="timer" size={22} />
            <span>
              <strong>Foco</strong>
              <small>{todayFocus ? `${formatMinutes(todayFocus)} hoje` : 'Pomodoro e cronômetro'}</small>
            </span>
          </a>
          <a className="st-shortcut" href="#/estudos/fontes">
            <Icon name="link" size={22} />
            <span>
              <strong>Fontes</strong>
              <small>{study.sources.length ? `${study.sources.length} ${study.sources.length === 1 ? 'referência' : 'referências'}` : 'Sites, vídeos, livros'}</small>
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
    { id: 'tutorial', label: 'Como usar Estudos', node: <TutorialCard /> },
    { id: 'agora', label: 'Estudando agora', node: (
      <section className="card">
        <div className="card-head">
          <h2>Estudando agora</h2>
          <a className="link" href="#/ciclos">
            Ciclos
          </a>
        </div>
        {active.length ? (
          <ul className="list">
            {active.map((c) => {
              const n = cycleCounts(c);
              const tr = lib.track(c.trackId);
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
                    <span className="row-meta">{tr ? `${trackPath(lib, tr).join(' › ')} · ${tr.name}` : 'Trilha removida'}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="st-empty">
            <p className="muted">Nenhum ciclo em andamento. Um ciclo é um punhado de tópicos que você escolhe estudar agora, no seu ritmo.</p>
            <a className="btn soft" href="#/estudos/biblioteca">
              Escolher tópicos na Biblioteca
            </a>
          </div>
        )}
      </section>
    ) },
    { id: 'continuar', label: 'Continuar o último notebook', node: lastNb && (
        <a className="tile" href={`#/estudos/notebook/${lastNb.id}`}>
          <span className="tile-icon st-blue">
            <Icon name="notebook" />
          </span>
          <span className="tile-text">
            <strong>Continuar: {lastNb.name}</strong>
            <span className="muted">Editado em {formatDateTime(lastNb.updatedAt)}</span>
          </span>
          <Icon name="right" size={18} />
        </a>
    ) },
    { id: 'importar', label: 'Importar um curso', node: <CourseCta /> },
    { id: 'sugestoes', label: 'Sugestões para começar', node: firstTime && (
          <section className="card">
            <div className="card-head">
              <h2>Sugestões para começar</h2>
            </div>
            <ul className="list">
              {START.map((id) => lib.track(id))
                .filter((t): t is NonNullable<typeof t> => !!t && !isHidden(study.archived, t.areaId, t.id))
                .map((t) => (
                  <li key={t.id}>
                    <a className="row" href={`#/estudos/trilha/${t.id}`}>
                      <span className="tile-icon">
                        <Icon name={(lib.area(t.areaId)?.icon ?? 'folder') as IconName} size={18} />
                      </span>
                      <div className="row-body">
                        <span className="row-title">{t.name}</span>
                        <span className="row-meta">{trackPath(lib, t).join(' › ')}</span>
                      </div>
                      <Icon name="right" size={18} />
                    </a>
                  </li>
                ))}
            </ul>
          </section>
    ) },
  ];
  return (
    <>
      <PageHeader title="Estudos" />
      <CardScreen screen="estudos" cards={cards} />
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
