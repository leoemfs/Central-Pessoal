import { abrirEscrever, EscreverLinha } from './EscreverLinha';
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { ErrorBoundary } from './ErrorScreen';
import { useStore } from './store';
import type { Theme } from './types';
import { depoisDeTrocar, esqueceAlturas } from './abrirTela';
import { abaDaRota, atalhosNoMenu, definirBarraFixa } from './barraFixa';
import { backDirect, canGoBack, getTrail, go, goReplace, moduleOfRoute, navigate, useRoute, useSubAction, type Route } from './router';
import { sharedNow } from './compartilhado';
import type { Compartilhado } from './guardar';
import { GuardarSheet } from './Guardar';
import { buildCrumbs } from './crumbs';
import { buildMenu, MENU_EDIT, MENU_GUIDE, MENU_SEARCH } from './menuItems';
import { guideOf } from './guias';
import { GuiaDoModulo } from './modules/GuiaDoModulo';
import { PageMenuButton, useCurrentPageMenu } from './PageMenu';
import { NoticeBell } from './Notices';
import { createPortal } from 'react-dom';
import { useDesktop, useHeadSlot, useNoticeColumn, useWideScreen } from './wide';
import { avisarVidro } from './vidro';
import { useCurrentPageMonth, useCurrentPageCrumbs, useCurrentPageParent, useCurrentPageTitle, NivelDeCima } from './pageTitle';
import { Guias } from './TelasAbertas';
import { Confirms, Icon, NivelAcima, Sheet, Toasts, type IconName } from './ui';
import { formatLongDate, todayISO } from './utils';
import { NAV_GROUPS, SETTINGS_ITEM, type NavItem } from './nav';
import { SearchSheet } from './Search';
import { Dashboard } from './modules/Dashboard';
import { Financas } from './modules/financas/Financas';
import { Diario } from './modules/Diario';
import { Agenda } from './modules/Agenda';
import { AgendaFixa } from './modules/AgendaFixa';
import { Guardados, keptCount } from './modules/Mais';
import { Eventos } from './modules/Metamorfose';
import { MetaCompromisso } from './modules/MetaCompromisso';
import { MetaDesafiosPage } from './modules/MetaDesafios';
import { AjudaPage } from './modules/Ajuda';
import { Habitos } from './modules/Habitos';
import { ArquivadosPage, IdeiasPage, NotasPage } from './modules/Notas';
import { AniversariosPage, PessoasPage, VisitasPage } from './modules/Pessoas';
import { CrescerPage, LeiturasPage, MetodosPage } from './modules/Crescer';
import { DespejarPage, DestravarPage, TravasPage } from './modules/Destravar';
import { TempoPage } from './modules/Tempo';
import { Ajustes } from './modules/Ajustes';
import { BarTutorial, SetupHost } from './modules/Montagem';
import { isHidden, moduleOf, MODULES } from './setup';
import { ModuleLock, Trancado, useLocked } from './Cadeado';
import { FILTERED, gateOf, pinModuleOf } from './trancados';
import { GOOGLE_CLIENT_ID, useCloud } from './cloud';
import { FaixaSincronizar } from './FaixaSincronizar';
import { Controle } from './modules/financas/Orcamento';
import { Contas } from './modules/financas/Contas';
import { ComprasPage, Listas, PrecosPage } from './modules/Listas';
import { ProgressoPage } from './modules/Progresso';
import { RotinasPage } from './modules/Rotinas';
import { ProximosPage } from './modules/Proximos';
import { TarefasPage } from './modules/Tarefas';
import { HumorPage } from './modules/Humor';
import { FocusPill } from './modules/estudos/Foco';
import { SaudeDia, SaudeHistorico } from './modules/Saude';
import { ConcluidosPage, GrandesPage } from './modules/Objetivos';
import { Evolucao } from './modules/Evolucao';
import { MemoriasPage } from './modules/Memorias';
import { useCardEditor } from './Cards';
import { openMenu, PullToMais } from './BarPull';
import { BarraMeio, TabLink } from './BarraMeio';
import { settingsPage } from './settingsPages';
import { activeIndex, activeSlot, barFor, barItems, crumb, favoriteItems, toolsOffBar, type BarItem } from './moduleBar';
import { firstTab, useOpenTab } from './openTab';
import { GameBarItems } from './modules/JornadaBar';
import { SideCards } from './SideCards';
import { gameBarOn, journeyTab } from './jornada/tabs';
import { VozHost } from './VozMais';
import { TreinoHost } from './TreinoHost';
import { Atalhos } from './Atalhos';
import { welcomed } from './jornada/rules';

// M19: Estudos, Carreira e Jornada só são carregados ao abrir (os arquivos já ficam guardados para uso sem internet: `src/offline.ts`).
/** Falhou ao baixar (internet oscilando)? Tenta mais uma vez antes de mostrar o erro. */
function tela<M, K extends keyof M>(load: () => Promise<M>, name: K) {
  return lazy(async () => {
    const m = await load().catch(() => new Promise((r) => setTimeout(r, 800)).then(load));
    return { default: m[name] as ComponentType<ViewProps> };
  });
}
const Estudos = tela(() => import('./modules/estudos/Estudos'), 'Estudos');
const CiclosPage = tela(() => import('./modules/estudos/Ciclos'), 'CiclosPage');
const RevisarPage = tela(() => import('./modules/estudos/Revisar'), 'RevisarPage');
const CarreiraPage = tela(() => import('./modules/Carreira'), 'CarreiraPage');
const VagasPage = tela(() => import('./modules/Carreira'), 'VagasPage');
const Jornada = tela(() => import('./modules/Jornada'), 'Jornada');
const VocePersonagem = tela(() => import('./modules/VocePersonagem'), 'VocePersonagem');
const VoceHistoria = tela(() => import('./modules/VocePersonagem'), 'VoceHistoria');

export interface ViewProps {
  route: Route;
}

interface Section {
  path: string;
  label: string;
  icon: IconName;
  view: ComponentType<ViewProps>;
  /** Ação do botão "+" nesta tela. */
  fab?: string;
  /** Título na barra superior (padrão: label). */
  title?: string;
  /** Ação da lupa na barra superior (padrão: busca em tudo). */
  search?: string;
}

export const SECTIONS: Section[] = [
  { path: 'inicio', label: 'Início', icon: 'home', view: Dashboard, fab: 'rapido' },
  { path: 'financas', label: 'Finanças', icon: 'wallet', view: Financas, fab: 'financas/menu' },
  { path: 'diario', label: 'Diário', icon: 'journal', view: Diario, fab: 'diario/menu', title: 'Meu diário', search: 'diario/buscar' },
  { path: 'agenda', label: 'Agenda', icon: 'calendar', view: Agenda, fab: 'agenda/novo' },
  { path: 'guardados', label: 'Guardados', icon: 'archive', view: Guardados },
  { path: 'ajuda', label: 'Como usar o app', icon: 'info', view: AjudaPage },
  // PE2 (15/12): Núcleo + Saúde = Corpo e mente (id interno `nucleo`); #/saude e #/saudehoje abrem as abas Saúde e Hoje.
  { path: 'nucleo', label: 'Corpo e mente', icon: 'sprout', view: Habitos, fab: 'nucleo/menu' },
  { path: 'arquivo', label: 'Notas', icon: 'note', view: NotasPage, fab: 'arquivo/menu' },
  { path: 'ideias', label: 'Ideias', icon: 'bulb', view: IdeiasPage, fab: 'ideias/menu' },
  { path: 'notasarq', label: 'Arquivados', icon: 'archive', view: ArquivadosPage, fab: 'notasarq/menu' },
  { path: 'ajustes', label: 'Configurações', icon: 'settings', view: Ajustes },
  // PE2 (15/12): Objetivos + Você + Revisão = Evolução (id interno `objetivos`); #/revisao e #/voce abrem as abas Revisões e Perfil.
  { path: 'revisao', label: 'Evolução', icon: 'trendUp', view: Evolucao, fab: 'objetivos/menu' },
  { path: 'jornada', label: 'Jornada', icon: 'sword', view: Jornada },
  { path: 'voce', label: 'Evolução', icon: 'trendUp', view: Evolucao, fab: 'objetivos/menu' },
  // PE2: Eventos virou módulo (abas Em andamento · Anteriores; barra Desafios · Eventos · Compromisso).
  { path: 'eventos', label: 'Eventos', icon: 'star', view: Eventos, fab: 'eventos/novo' },
  { path: 'desafios', label: 'Desafios', icon: 'flag', view: MetaDesafiosPage, fab: 'desafios/novo' },
  // Endereço antigo: o Histórico virou a aba Anteriores.
  { path: 'metahist', label: 'Eventos', icon: 'star', view: Eventos },
  { path: 'compromisso', label: 'Compromisso', icon: 'notePen', view: MetaCompromisso },
  // M63: atalhos do Você na barra (Seu personagem · Você · Sua história).
  { path: 'personagem', label: 'Seu personagem', icon: 'sword', view: VocePersonagem },
  { path: 'historia', label: 'Sua história', icon: 'book', view: VoceHistoria },
  { path: 'controle', label: 'Controle', icon: 'gauge', view: Controle },
  { path: 'contas', label: 'Contas', icon: 'bank', view: Contas, fab: 'contas/menu' },
  // E85: Listas mora em Notas (abas Listas · Compras · Preços; o 3º espaço da barra de Notas).
  { path: 'listas', label: 'Listas', icon: 'listChecks', view: Listas, fab: 'listas/menu' },
  { path: 'compras', label: 'Compras', icon: 'receipt', view: ComprasPage, fab: 'listas/menu' },
  { path: 'precos', label: 'Preços', icon: 'store', view: PrecosPage, fab: 'listas/menu' },
  { path: 'progresso', label: 'Progresso', icon: 'bars', view: ProgressoPage, fab: 'nucleo/menu' },
  { path: 'rotinas', label: 'Rotinas', icon: 'clock', view: RotinasPage, fab: 'rotinas/novo' },
  { path: 'tarefas', label: 'Tarefas', icon: 'tasks', view: TarefasPage, fab: 'tarefas/nova' },
  { path: 'proximos', label: 'Próximos', icon: 'list', view: ProximosPage },
  { path: 'humor', label: 'Humor', icon: 'smile', view: HumorPage },
  { path: 'memorias', label: 'Memórias', icon: 'image', view: MemoriasPage, fab: 'memorias/menu' },
  // O + de Estudos fica dentro do próprio módulo (muda conforme a tela: notebook, mapa…).
  { path: 'estudos', label: 'Estudos', icon: 'cap', view: Estudos },
  { path: 'ciclos', label: 'Ciclos', icon: 'repeat', view: CiclosPage },
  // M72b: Revisar (lembrar sem olhar + revisão espaçada), na barra de Estudos.
  { path: 'revisar', label: 'Revisar', icon: 'restore', view: RevisarPage },
  { path: 'carreira', label: 'Carreira', icon: 'briefcase', view: CarreiraPage, fab: 'carreira/menu' },
  { path: 'vagas', label: 'Vagas', icon: 'send', view: VagasPage, fab: 'vagas/nova' },
  { path: 'objetivos', label: 'Evolução', icon: 'trendUp', view: Evolucao, fab: 'objetivos/menu' },
  { path: 'grandes', label: 'Grandes', icon: 'target', view: GrandesPage, fab: 'objetivos/menu' },
  { path: 'concluidos', label: 'Concluídas', icon: 'check', view: ConcluidosPage, fab: 'objetivos/menu' },
  { path: 'saude', label: 'Corpo e mente', icon: 'heartPulse', view: Habitos, fab: 'saude/menu' },
  // N17: Pessoas (Aniversários · Pessoas · Visitas); o + cria uma pessoa.
  { path: 'pessoas', label: 'Pessoas', icon: 'people', view: PessoasPage, fab: 'pessoas/nova' },
  // N20A: Crescer (Métodos · Crescer · Biblioteca). A casa não cria nada: o + abre o do Início.
  { path: 'crescer', label: 'Crescer', icon: 'grow', view: CrescerPage },
  { path: 'metodos', label: 'Métodos', icon: 'steps', view: MetodosPage },
  { path: 'leituras', label: 'Biblioteca', icon: 'book', view: LeiturasPage },
  // N18: Destravar (Despejar · Agora · Travas).
  { path: 'destravar', label: 'Destravar', icon: 'bolt', view: DestravarPage, fab: 'destravar/menu' },
  { path: 'despejar', label: 'Despejar', icon: 'list', view: DespejarPage, fab: 'despejar/menu' },
  { path: 'travas', label: 'Travas', icon: 'lock', view: TravasPage, fab: 'travas/menu' },
  // N16: Tempo (uma tela só, sem barra de módulo; o + abre o do Início). PE2: atalho da gaveta, fora da lista de módulos.
  { path: 'tempo', label: 'Tempo', icon: 'weather', view: TempoPage },
  { path: 'aniversarios', label: 'Aniversários', icon: 'cake', view: AniversariosPage, fab: 'pessoas/nova' },
  { path: 'visitas', label: 'Visitas', icon: 'check', view: VisitasPage, fab: 'pessoas/nova' },
  { path: 'saudehoje', label: 'Corpo e mente', icon: 'sun', view: Habitos, fab: 'saudehoje/menu' },
  // PE2: Registros entrou no Progresso (parte Saúde).
  { path: 'saudereg', label: 'Progresso', icon: 'bars', view: ProgressoPage, fab: 'nucleo/menu' },
  // Endereços antigos (M66): o Dia entrou no Hoje; o Histórico virou Registros.
  { path: 'saudedia', label: 'Hoje', icon: 'sun', view: SaudeDia },
  { path: 'saudehist', label: 'Registros', icon: 'clock', view: SaudeHistorico },
];

/** E114: módulos já convertidos para a barra Fixa: um componente só para todas as abas (`ABAS` em barraFixa.ts). */
const MODULOS_FIXOS: Record<string, ComponentType<ViewProps>> = { agenda: AgendaFixa };

const QUICK: { to: string; label: string; icon: IconName; hint: string }[] = [
  { to: 'financas/nova', label: 'Despesa', icon: 'wallet', hint: 'Conta, compra ou parcela' },
  { to: 'financas/nova-receita', label: 'Entrada', icon: 'coins', hint: 'Salário, freelance, bônus…' },
  { to: 'diario/nova', label: 'Atualização no diário', icon: 'journal', hint: 'Acontecimento ou pensamento' },
  { to: 'tarefas/nova', label: 'Tarefa', icon: 'tasks', hint: 'Algo para fazer' },
  { to: 'agenda/novo-compromisso', label: 'Compromisso', icon: 'calendar', hint: 'Evento com data e hora' },
  { to: 'arquivo/nova', label: 'Nota', icon: 'note', hint: 'Guardar uma informação' },
];

/** Menu agrupado: barra lateral do computador. No celular, o mesmo conteúdo fica na gaveta (puxar a barra). */
function NavMenu({ current, onNavigate }: { current: string; onNavigate?: () => void }) {
  const { data } = useStore();
  // Módulos guardados (desligados na montagem) não aparecem no menu; ficam em Guardados.
  const kept = keptCount(data);
  const locked = useLocked();
  const groups = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((it) => !it.to || (it.to === 'guardados' ? kept > 0 : !isHidden(data, it.to))) })).filter((g) => g.items.some((it) => it.to));
  const item = (it: NavItem) =>
    it.to ? (
      <a
        href={`#/${it.to}`}
        data-nav="switch"
        title={it.label}
        className={it.section === current ? 'active' : ''}
        aria-current={it.section === current ? 'page' : undefined}
        onClick={(e) => {
          if (!onNavigate) return;
          // Navega antes de fechar o menu, para o "voltar" não desfazer a navegação.
          e.preventDefault();
          navigate(it.to!, 'switch');
          onNavigate();
        }}
      >
        <span className="nav-ic" data-mod={navMod(it.to)}>
          <Icon name={it.icon} size={18} />
        </span>
        <span>{it.label}</span>
        {locked.includes(pinModuleOf(it.to) ?? '') && <Icon name="lock" size={14} />}
      </a>
    ) : (
      <span className="soon" aria-disabled="true">
        <span className="nav-ic">
          <Icon name={it.icon} size={18} />
        </span>
        <span>{it.label}</span>
        <em>em breve</em>
      </span>
    );
  return (
    <div className="nav-menu">
      {groups.map((g) => (
        <div key={g.title} className="nav-section">
          <p className="nav-group">{g.title}</p>
          <ul>
            {g.items.map((it) => (
              <li key={it.label}>{item(it)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** E27: caminho do computador na primeira linha da tela ("Início › Finanças › Orçamento"), cada nível clicável. */
function Crumbs({ fixa }: { fixa: boolean }) {
  const title = useCurrentPageTitle();
  const items = useCurrentPageCrumbs();
  const crumbs = buildCrumbs(getTrail(), (p) => (fixa && abaDaRota(p) ? barFor(p)!.name : (SECTIONS.find((s) => s.path === p)?.label ?? null)), { items, title });
  if (crumbs.length < 2) return null;
  return (
    <nav className="crumbs desk-only" aria-label="Caminho">
      {crumbs.map((c, i) => (
        <span key={i} className="crumb-item">
          {i > 0 && <span className="crumb-sep" aria-hidden="true">›</span>}
          {c.to ? <a href={`#/${c.to}`}>{c.label}</a> : <b aria-current="page">{c.label}</b>}
        </span>
      ))}
    </nav>
  );
}

/** E109: a linha do caminho, presa no topo do computador. O fundo só aparece depois de rolar. */
function DeskHead({ children }: { children: ReactNode }) {
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const check = () => setStuck(window.scrollY > 24);
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, []);
  return <div className={`desk-head desk-only${stuck ? ' stuck' : ''}`}>{children}</div>;
}

/** Módulo de um item do menu (para a cor do ícone no Colorido e no Flat). */
const navMod = (to?: string) => (to ? (moduleOf(to) ?? to.split('/')[0]) : undefined);

/** E35.1: pé do menu do computador, sempre à vista: atalho da conta e Configurações. */
function SideFoot({ current }: { current: string }) {
  const { data } = useStore();
  const cloud = useCloud();
  const email = cloud?.email ?? null;
  const name = data.profile?.name?.trim();
  return (
    <div className="side-foot">
      {GOOGLE_CLIENT_ID ? (
        <a className="side-account" href="#/ajustes/conta" title={email ?? 'Entrar com Google'}>
          <span className="side-avatar">{email ? (name || email)[0].toUpperCase() : <Icon name="cloud" size={16} />}</span>
          <span className="side-who">
            <strong>{name || (email ? 'Conta Google' : 'Entrar com Google')}</strong>
            <small>{email ?? 'Sincronizar entre aparelhos'}</small>
          </span>
        </a>
      ) : (
        <span className="side-account" />
      )}
      <a className={`side-gear${current === SETTINGS_ITEM.section ? ' active' : ''}`} href={`#/${SETTINGS_ITEM.to}`} aria-label="Configurações" title="Configurações" aria-current={current === SETTINGS_ITEM.section ? 'page' : undefined}>
        <Icon name="settings" size={20} />
      </a>
    </div>
  );
}


/**
 * E24: enquanto a tela rola (qualquer direção), o botão + fica transparente e um pouco menor,
 * para dar para ler o que está por trás; parou de rolar, em meio segundo volta inteiro.
 */
function useScrollingClass() {
  useEffect(() => {
    let idle: number | undefined;
    const onScroll = () => {
      document.body.classList.add('scrolling');
      window.clearTimeout(idle);
      idle = window.setTimeout(() => document.body.classList.remove('scrolling'), 500);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(idle);
      document.body.classList.remove('scrolling');
    };
  }, []);
}

/** Barra superior que some ao rolar para baixo e volta ao rolar para cima. */
function useHideOnScroll(resetKey: string): boolean {
  const [hidden, setHidden] = useState(false);
  useEffect(() => setHidden(false), [resetKey]);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      // M85: fechou a nota e a lista voltou ao ponto em que estava: não foi o dedo que rolou.
      if (document.body.dataset.jump) {
        delete document.body.dataset.jump;
        last = y;
        return;
      }
      const delta = y - last;
      if (y < 64) setHidden(false);
      else if (delta > 8) setHidden(true);
      else if (delta < -8) setHidden(false);
      if (Math.abs(delta) > 8) last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden;
}

const THEME_COLOR = { dark: '#000000', light: '#f4f5f7' };

/** Aplica o tema e a cor de destaque escolhidos em Configurações (e guarda uma cópia para abrir já com eles). */
function useTheme(theme: Theme, accent: string | null) {
  useEffect(() => {
    const root = document.documentElement;
    if (accent) root.dataset.accent = accent;
    else delete root.dataset.accent;
    try {
      if (accent) localStorage.setItem('central-pessoal:accent', accent);
      else localStorage.removeItem('central-pessoal:accent');
    } catch {
      /* ignora */
    }
  }, [accent]);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    try {
      localStorage.setItem('central-pessoal:theme', theme);
    } catch {
      /* ignora */
    }
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const paint = () => {
      const effective = theme === 'system' ? (media.matches ? 'light' : 'dark') : theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[effective]);
    };
    paint();
    media.addEventListener('change', paint);
    return () => media.removeEventListener('change', paint);
  }, [theme]);
}

export function App() {
  const { data, saveError, update } = useStore();
  useTheme(data.settings.theme, data.settings.accent);
  const route = useRoute();
  useLayoutEffect(depoisDeTrocar, [route.n]); // E97: a tela cresce do cartão tocado
  const section = SECTIONS.find((s) => s.path === route.path) ?? SECTIONS[0];
  // E2: a tela Mais saiu. O endereço antigo #/mais abre o Início com a gaveta do menu aberta.
  useEffect(() => {
    if (route.path === 'metas') return goReplace('objetivos/area-carreira'); // E5: Carreira › Metas mora em Objetivos
    if (route.path === 'historico') return goReplace('progresso'); // M54.1: Práticas agora mora no Progresso
    if (route.path === 'orcamento') return goReplace('controle'); // M59: Orçamento e Relatórios viraram o Controle
    if (route.path === 'relatorios') return goReplace('controle/relatorios');
    if (route.path === 'roadmaps') return goReplace('estudos/biblioteca'); // M72a: Roadmaps saiu; o progresso está nos cursos da Biblioteca
    if (route.path === 'metahist') return goReplace('eventos/anteriores'); // PE2: o Histórico virou a aba Anteriores
    if (route.path === 'financas' && route.sub === 'cartoes') return goReplace('contas/cartoes'); // M59: os cartões moram em Contas
    if (route.path !== 'mais') return;
    goReplace('inicio');
    window.setTimeout(openMenu, 60);
  }, [route.path, route.n]);
  // E112 + E114: barra Fixa. Em módulo já convertido, as telas são abas e o topo mostra só o nome do módulo.
  const fixa = data.settings.barMode === 'fixa';
  useLayoutEffect(() => definirBarraFixa(fixa), [fixa]);
  const aba = fixa ? abaDaRota(section.path) : null;
  const View = aba ? MODULOS_FIXOS[aba.modulo] : section.view;
  const moduloAberto = moduleOfRoute(section.path);
  useLayoutEffect(() => esqueceAlturas, [moduloAberto, fixa]);
  // C33 parte 2: tela de módulo trancado. Se ela já estava aberta quando trancou, continua montada embaixo do PIN
  // (o que estava sendo escrito não se perde); senão, nem é montada.
  const locked = useLocked();
  const gate = gateOf(locked, section.path, route.sub);
  const area = gate === 'backup' ? 'ajustes/backup' : section.path;
  const openArea = useRef<string | null>(null);
  const showView = !gate || openArea.current === area;
  useEffect(() => {
    if (!gate) openArea.current = area;
    else if (openArea.current !== area) openArea.current = null;
  }, [gate, area]);
  const [quickOpen, setQuickOpen] = useState(false);
  // M81: #/inicio/escrever (atalho do ícone do app) e #/inicio/guardar (Compartilhar do celular).
  const [shared, setShared] = useState<Compartilhado | null>(null);
  useSubAction(section.path === 'inicio' ? route : { ...route, sub: '' }, 'inicio', { escrever: abrirEscrever, guardar: () => setShared(sharedNow()) });
  const [search, setSearch] = useState(false);
  const scrollHidden = useHideOnScroll(aba ? `${aba.modulo}:${aba.aba.id}` : `${section.path}:${route.n}`);
  const gameBar = section.path === 'jornada' && gameBarOn(data.settings, welcomed(data.journey));
  // Na Jornada (imersão à parte), a faixa e a barra do jogo sempre encolhem ao rolar, sem depender
  // da opção "esconder ao rolar" do sistema (que vale só fora dela).
  const barHidden = (gameBar || data.settings.hideOnScroll) && scrollHidden;
  const bar = barFor(section.path);
  const barIndex = bar ? activeIndex(bar, section.path) : null;
  useScrollingClass();
  // E26: nome embaixo dos ícones da barra (opcional).
  const deskIcons = useDesktop();
  useEffect(() => {
    document.body.classList.toggle('bar-labels', !data.settings.hideBarLabels);
  }, [data.settings.hideBarLabels]);
  // E29: ícones dos módulos coloridos (cada um com a sua cor).
  useEffect(() => {
    document.body.classList.toggle('icons-color', data.settings.iconColors === 'cores');
    document.body.classList.toggle('icons-mono', data.settings.iconColors === 'mono');
    // E37 + E78: Texturas avançadas. Desligada = tudo sólido; ligada = Vidro fosco (o de sempre) ou Vidro (`glass-vidro`).
    document.body.classList.toggle('no-glass', !data.settings.frostedGlass);
    const vidro = data.settings.frostedGlass && data.settings.glassMode === 'vidro';
    document.body.classList.toggle('glass-vidro', vidro);
    avisarVidro(vidro);
    document.body.classList.toggle('icons-flat', data.settings.iconStyle === 'flat');
    // E30: o Flat vale também para a barra de baixo.
    document.body.classList.toggle('bar-flat', data.settings.iconStyle === 'flat');
    // E31: tamanho dos ícones. Desde o E49 (05/12), só no computador; no celular fica sempre o Médio.
    document.body.classList.toggle('icons-p', deskIcons && data.settings.iconSize === 'p');
    document.body.classList.toggle('icons-g', deskIcons && data.settings.iconSize === 'g');
  }, [data.settings.iconColors, data.settings.iconStyle, data.settings.iconSize, data.settings.frostedGlass, data.settings.glassMode, deskIcons]);
  const editor = useCardEditor();
  const where = bar ? crumb(bar, aba ? null : barIndex) : null;
  const nome = aba ? bar!.name : (section.title ?? section.label);
  const mesAberto = useCurrentPageMonth();
  const settingsSub = section.path === 'ajustes' ? settingsPage(route.sub) : null;
  // E25: telas de dentro (ex.: Estudos › um notebook) mostram "Nível de cima / Tela" no topo, nunca mais de dois níveis.
  const pageTitle = useCurrentPageTitle();
  const pageParent = useCurrentPageParent();
  const nearLevel = where?.page ?? where?.module ?? nome;
  const innerTitle = route.sub && pageTitle && pageTitle !== nearLevel && pageTitle !== section.label ? pageTitle : null;
  /** E62: Barras e navegação › Barra do módulo é um nível abaixo do tema. */
  const settingsUp = settingsSub?.id === 'barras' && route.sub === 'barras/modulo' ? settingsSub : null;
  const innerParent = settingsUp ? 'Barras' : settingsSub ? section.label : (pageParent ?? nearLevel);
  // E46: no celular, tocar no nível de cima do caminho ("Estudos / Ciclos") leva até ele.
  const pageCrumbs = useCurrentPageCrumbs();
  const innerParentTo = settingsUp ? `ajustes/${settingsUp.id}` : settingsSub ? 'ajustes' : pageParent ? (pageCrumbs?.[pageCrumbs.length - 2]?.to ?? null) : section.path;
  const moduleHomeTo = bar?.items[1]?.to ?? null;
  const up = (label: string, to: string | null) => (
    <span className="crumb">
      {to ? (
        <a className="crumb-up" href={`#/${to}`} aria-label={`Ir para ${label}`}>
          {label}
        </a>
      ) : (
        <span className="crumb-name">{label}</span>
      )}
      <span className="crumb-sep"> /</span>
    </span>
  );
  /** E78: a tela atual numa peça própria, para o título virar pílula no Vidro ("‹ | Finanças | Despesa"). */
  const now = (label: ReactNode) => <span className="topbar-now">{label}</span>;
  const [weekday, dayMonth] = formatLongDate(todayISO()).split('-feira');
  // E40/E41: em todas as telas (Início e Jornada também), ações extras no menu ⋮, com a busca por último.
  const ownActions = useCurrentPageMenu();
  const wide = useDesktop();
  // E62: no celular, a ferramenta que saiu da barra fica no ⋮ das telas do módulo (no computador, ela está no menu lateral).
  // E112: na Fixa, o módulo ainda não convertido mostra ali todas as ferramentas dele.
  const offBar = !bar || wide || aba ? [] : fixa ? atalhosNoMenu(bar, barItems(bar, data.settings.moduleTools).items, section.path) : toolsOffBar(bar, data.settings.moduleTools).filter((t) => t.section !== section.path);
  const pageActions = [...ownActions, ...offBar.map((t) => ({ id: `barra-${t.id}`, label: t.label, icon: t.icon, run: () => navigate(t.to, 'switch') }))];
  // A Jornada não tem o que buscar dentro dela: ali a busca é em tudo (N2.30).
  const searchScope = section.path === 'jornada' ? null : pinModuleOf(section.path);
  const searchLabel = section.search ? 'Buscar no diário' : searchScope ? `Buscar em ${where?.module ?? section.label}` : 'Buscar em tudo';
  // E103: ⋮ em todas as telas. Sem "Como usar" próprio, entra o do módulo; em tela sem módulo, o do app.
  const [guide, setGuide] = useState<string | null>(null);
  const guideInfo = guideOf(section.path);
  const guideLabel = guideInfo ? `Como usar ${guideInfo.label}` : section.path === 'ajuda' ? null : 'Como usar o app';
  const menu = buildMenu(pageActions, { editable: !!editor.screen, editing: editor.editing, search: searchLabel, guide: guideLabel });
  const pickMenu = (id: string) => {
    if (id === MENU_EDIT) editor.toggle();
    else if (id === MENU_GUIDE) guideInfo ? setGuide(guideInfo.id) : go('ajuda');
    else if (id === MENU_SEARCH) {
      if (section.search) goReplace(section.search);
      else setSearch(true);
    } else pageActions.find((a) => a.id === id)?.run();
  };
  const menuTip = !data.settings.menuTipSeen;
  const tipSeen = () => update((d) => ({ ...d, settings: { ...d.settings, menuTipSeen: true } }));
  // E22: dentro de um tema das Configurações, o título mostra "Configurações / Aparência".
  // Tocar de novo no módulo em que você já está mostra os favoritos, para trocar de módulo sem passar pelo Início.
  const [showFavs, setShowFavs] = useState(false);
  useEffect(() => setShowFavs(false), [route.path, route.n]);
  const placed = bar && !fixa && !showFavs ? barItems(bar, data.settings.moduleTools) : null;
  const openTab = useOpenTab();
  const slot = placed ? activeSlot(placed.items, section.path, route.sub, openTab) : null;
  // E49: 3 espaços no retângulo do meio (o + entrou na barra).
  const middle: BarItem[] = placed ? placed.items : favoriteItems(data.settings.favorites).slice(0, 3);
  const tabbarRef = useRef<HTMLElement>(null);
  // E112: na Fixa, os outros módulos só aparecem puxando a barra: a dica aparece uma vez em cada aparelho.
  const [dicaPuxe, setDicaPuxe] = useState(false);
  const podeDica = fixa && !deskIcons && !gameBar && data.settings.setup === 'feito';
  useEffect(() => {
    if (!podeDica) return;
    try {
      if (localStorage.getItem('cp-dica-fixa')) return;
      localStorage.setItem('cp-dica-fixa', '1');
    } catch {
      return;
    }
    setDicaPuxe(true);
    const t = window.setTimeout(() => setDicaPuxe(false), 9000);
    return () => {
      window.clearTimeout(t);
      setDicaPuxe(false);
    };
  }, [podeDica]);
  // N2.11: dentro da Jornada (em uso), a barra de baixo vira a barra do jogo.
  // N2.15: a barra do jogo tem duas fileiras; o conteúdo da tela abre espaço para ela.
  useEffect(() => {
    document.body.classList.toggle('jn-tall', gameBar);
    return () => document.body.classList.remove('jn-tall');
  }, [gameBar]);

  /**
   * O que cada ícone faz ao ser tocado. O "voltar" sobe um nível (E20, navStack.ts): ferramenta → casa do módulo → Início.
   * Tocar de novo na casa mostra os favoritos (para trocar de módulo sem passar pelo Início).
   */
  function tapFor(it: BarItem, i: number): (() => void) | undefined {
    if (placed && bar) {
      const atHome = section.path === bar.items[1].section;
      if (i === placed.home) {
        if (atHome && slot === i) return () => setShowFavs(true); // E48: sem o ⭐, é assim que se troca de módulo
        if (atHome && placed.items[slot ?? i].tab) return firstTab; // E62: numa aba que está na barra (ex.: Caixinhas), volta à 1ª aba
        return () => navigate(it.to, 'switch'); // volta para a casa do módulo (sai da ferramenta)
      }
      if (it.sub) return () => navigate(it.to); // parte com endereço próprio: entra em cima da casa
      if (it.tab && !it.on?.includes(bar.items[1].section!)) return () => navigate(it.to, 'switch'); // aba de uma ferramenta (ex.: Cartões)
      if (!it.section) return () => goReplace(it.to); // atalho (ex.: Hoje) ou aba da casa do módulo
      if (it.section === section.path && slot !== i) return firstTab; // a outra aba também está na barra (Cartões e Contas)
      return () => navigate(it.to, 'switch'); // ferramenta: fica logo acima da casa do módulo
    }
    if (fixa && bar && it.id === bar.id) {
      // Tocar no módulo que já está aberto: a 1ª aba; nela, o alto da tela.
      return () => {
        if (section.path !== it.to || route.sub) return navigate(it.to, 'switch');
        firstTab();
        if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' });
      };
    }
    if (showFavs && bar) {
      if (it.to === section.path) return () => setShowFavs(false);
      return () => navigate(it.to, 'switch');
    }
    return undefined;
  }

  useEffect(() => {
    document.title = section.path === 'inicio' ? 'MyKhaos' : `${nome} · MyKhaos`;
  }, [section, nome]);

  /**
   * E49: o + da barra. Se a tela tem um + próprio (Estudos, Semana…), usa o dela; se o módulo tem ação, usa a do módulo;
   * senão, abre o + universal do Início (despesa, receita, tarefa…).
   */
  function barPlus() {
    // E49: marca que a próxima janela veio do + (menu compacto em cima dele) e onde a barra começa.
    const top = tabbarRef.current?.getBoundingClientRect().top;
    if (top) document.documentElement.style.setProperty('--pop-bottom', `${Math.round(window.innerHeight - top + 14)}px`);
    document.body.dataset.plusPop = String(performance.now());
    const own = document.querySelector<HTMLButtonElement>('.main .fab');
    if (own) own.click();
    else if (section.fab) fab();
    else setQuickOpen(true);
  }

  // E93: no computador e no tablet, o menu do + também abre compacto, colado no + (o da tela ou o do app).
  useEffect(() => {
    const mark = (e: MouseEvent) => {
      const plus = (e.target as Element | null)?.closest?.('.fab');
      if (!plus || !wide) return;
      const r = plus.getBoundingClientRect();
      const root = document.documentElement;
      // Medido pelo corpo da tela: ele não conta o espaço reservado para a barra de rolagem.
      root.style.setProperty('--pop-right', `${Math.round(document.body.getBoundingClientRect().right - r.right)}px`);
      root.style.setProperty('--pop-bottom', `${Math.round(window.innerHeight - r.top + 12)}px`);
      document.body.dataset.plusPop = String(performance.now());
    };
    document.addEventListener('click', mark, true);
    return () => {
      document.removeEventListener('click', mark, true);
      document.documentElement.style.removeProperty('--pop-right');
    };
  }, [wide]);

  function fab() {
    // M34: no computador, o + também usa o da tela, quando ela tem um.
    const own = document.querySelector<HTMLButtonElement>('.main .fab');
    if (own) own.click();
    else if (section.fab === 'rapido') setQuickOpen(true);
    else if (section.fab) goReplace(section.fab);
  }

  /** E93: a tecla N. O mesmo + da tela; se ela não tem um, abre o do Início (como na barra do celular). */
  function plusKey() {
    if (gameBar) return; // na Jornada não há +
    if (!wide) return barPlus();
    const plus = document.querySelector<HTMLButtonElement>('.main .fab') ?? document.querySelector<HTMLButtonElement>('.fab');
    if (plus) plus.click();
    else setQuickOpen(true);
  }

  // E72: no Início do computador, sino e ⋮ vão para a linha do "Bom dia" (sem a faixa vazia de cima).
  const headSlot = useHeadSlot();
  // E87: com a coluna de Notificações (ou a faixa dela), o sino não aparece também no topo.
  const noticeCol = useNoticeColumn();
  const tablet = !useWideScreen() && noticeCol;
  const deskActions = (
    <>
      {wide && !noticeCol && <Trancado><NoticeBell /></Trancado>}
      <PageMenuButton items={menu} onPick={pickMenu} tip={menuTip && wide} onTipSeen={tipSeen} />
    </>
  );
  // E110: com as Guias ligadas, a linha presa do topo existe também no Início, e o ⋮ fica nela.
  const comGuias = noticeCol && data.settings.guias;
  const inHero = wide && !!headSlot && section.path === 'inicio' && !comGuias;
  // O caminho some: o nível de cima (o mesmo do topo do celular) vai para o título da tela.
  const [nivelLabel, nivelTo] = !comGuias || section.path === 'inicio' ? [null, null] : innerTitle ? [innerParent, innerParentTo] : where?.page ? [where.module, moduleHomeTo] : settingsSub ? [section.label, 'ajustes'] : [null, null];
  const nivel = useMemo(() => (nivelLabel ? { label: nivelLabel, to: nivelTo } : null), [nivelLabel, nivelTo]);
  // E74: « » recolhe o menu numa faixa fina só com ícones (escolha guardada).
  // E87: no tablet deitado, abrir o menu recolhe a coluna de Notificações, e vice-versa.
  const menuMini = tablet ? data.settings.midPanel !== 'menu' : data.settings.menuCollapsed;
  const toggleMenu = () =>
    update((d) => ({ ...d, settings: tablet ? { ...d.settings, midPanel: d.settings.midPanel === 'menu' ? 'nenhum' : 'menu' } : { ...d.settings, menuCollapsed: !d.settings.menuCollapsed } }));

  return (
    <div className={`shell${barHidden ? ' bars-hidden' : ''}${menuMini ? ' menu-mini' : ''}${data.settings.sideCollapsed ? ' side-mini' : ''}${tablet && data.settings.midPanel !== 'avisos' ? ' mid-rail' : ''}${section.path === 'inicio' ? ' at-home' : ''}`}>
      {/* E78: no Vidro, o conteúdo desfoca aos poucos na largura toda, atrás das peças soltas do topo. */}
      <div className="topo-borra" aria-hidden="true" />
      <header className={`topbar${barHidden ? ' hidden' : ''}`}>
        {/* E25: sem menu ☰ (o menu inteiro fica na gaveta, puxando a barra). Fora do Início, a seta ‹ sobe um nível. */}
        {canGoBack() && section.path !== 'inicio' ? (
          <button type="button" className="icon-btn topbar-back" onClick={backDirect} aria-label="Voltar">
            <Icon name="left" />
          </button>
        ) : (
          <span className="topbar-spacer" aria-hidden="true" />
        )}
        <h1 className="topbar-title">
          {section.path === 'inicio' ? (
            now(dayMonth ? <>{weekday}<span className="feira">-feira</span>{dayMonth}</> : weekday)
          ) : innerTitle ? (
            <>
              {up(innerParent, innerParentTo)} {now(innerTitle)}
            </>
          ) : where?.page ? (
            <>
              {up(where.module, moduleHomeTo)} {now(where.page)}
            </>
          ) : settingsSub ? (
            <>
              {up(section.label, 'ajustes')} {now(settingsSub.label)}
            </>
          ) : (
            now(mesAberto && barHidden ? `${nome} · ${mesAberto}` : nome)
          )}
        </h1>
        {/* E69 + E70: sino dos avisos em todas as telas, ao lado do ⋮ (exceção pedida à regra "nada solto no topo"). */}
        {!wide && <Trancado><NoticeBell /></Trancado>}
        {/* Padrão de todas as telas (18/11): ‹ voltar · caminho (até dois níveis) · ⋮, que desde o E103 está em todas. */}
        <PageMenuButton items={menu} onPick={pickMenu} tip={menuTip && !wide} onTipSeen={tipSeen} />
      </header>

      <nav className="sidebar" aria-label="Seções">
        <div className="side-top">
          <div className="brand-row">
            <a className="brand" href="#/inicio" title="MyKhaos">
              <img src="./icon.svg" alt="" width={30} height={30} />
              <span>MyKhaos</span>
            </a>
            <button type="button" className="rail-toggle" onClick={toggleMenu} aria-label={menuMini ? 'Abrir o menu' : 'Recolher o menu'} title={menuMini ? 'Abrir o menu' : 'Recolher o menu'}>
              <Icon name={menuMini ? 'dright' : 'dleft'} size={18} />
            </button>
          </div>
          <button type="button" className="search sidebar-search" onClick={() => setSearch(true)} title="Buscar em tudo (/)">
            <Icon name="search" size={18} /> <span>Buscar em tudo</span>
            <kbd aria-hidden="true">/</kbd>
          </button>
        </div>
        <div className="side-scroll">
          <NavMenu current={section.path} />
        </div>
        <SideFoot current={section.path} />
      </nav>

      {search && <Trancado><SearchSheet onClose={() => setSearch(false)} scope={searchScope} /></Trancado>}

      <main className="main">
        {section.path === 'inicio' && <FaixaSincronizar />}
        {saveError && (
          <div className="alert red" role="alert">
            {saveError === 'reserva'
              ? 'Não deu para salvar no lugar de sempre. Suas mudanças estão numa cópia de reserva neste aparelho. Por garantia, exporte um backup em Configurações.'
              : 'Não foi possível salvar neste aparelho. Exporte um backup em Configurações agora.'}
          </div>
        )}
        <DeskHead>
          {comGuias ? <Guias atual={moduleOfRoute(section.path)} /> : <Crumbs fixa={fixa} />}
          {/* No computador a barra de cima não aparece: o ⋮ fica na linha do caminho (no Início, na do "Bom dia"). */}
          {!inHero && deskActions}
        </DeskHead>
        {inHero && createPortal(deskActions, headSlot)}
        {/* Tela sem cabeçalho próprio (uma lista, um texto): o nível de cima fica numa linha solta (o CSS esconde nas outras). */}
        {nivel && <p className="nivel-solto"><NivelAcima {...nivel} /></p>}
        <NivelDeCima.Provider value={nivel}>
        <ErrorBoundary scope="tela" resetKey={`${section.path}:${route.n}`}>
          <Suspense fallback={<div className="view-wait" aria-busy="true" />}>
            {showView && <Trancado on={FILTERED.has(section.path)}><View key={aba ? aba.modulo : section.path} route={route} /></Trancado>}
          </Suspense>
        </ErrorBoundary>
        </NivelDeCima.Provider>
      </main>

      <Trancado><SideCards /></Trancado>
      {gate && (
        <ModuleLock
          key={gate}
          title={gate === 'backup' ? 'Backup' : (MODULES.find((m) => m.id === gate)?.label ?? section.label)}
          leaveLabel={gate === 'backup' ? 'Voltar às Configurações' : 'Voltar ao Início'}
          onLeave={() => navigate(gate === 'backup' ? 'ajustes' : 'inicio', gate === 'backup' ? 'open' : 'switch')}
        />
      )}

      {section.fab && (
        <button type="button" className="fab" onClick={fab} aria-label="Adicionar" title={wide ? 'Adicionar (N)' : undefined}>
          <Icon name="plus" size={26} />
        </button>
      )}

      <nav ref={tabbarRef} className={`tabbar${gameBar ? '' : ` split shape-${data.settings.barShape}`}${barHidden && !gameBar ? ' hidden' : ''}${gameBar ? ` jn-gamebar${barHidden ? ' jn-compact' : ''}` : ''}`} aria-label={gameBar ? 'Barra da Jornada (puxe para cima para abrir o menu)' : 'Atalhos (puxe para cima para abrir o menu)'}>
        {gameBar ? (
          <GameBarItems current={journeyTab(route.sub)} />
        ) : (
        <>
        {/* E49: botões separados flutuando: casa (Início) · retângulo com 3 espaços · +. */}
        <TabLink to="inicio" label="Início" icon="home" active={section.path === 'inicio'} home />
        <BarraMeio
          dica={showFavs ? 'Escolha o módulo' : dicaPuxe ? 'Puxe para cima para ver todos os módulos' : undefined}
          itens={middle.map((it, i) => {
            const onTap = tapFor(it, i);
            return {
              key: `${placed ? bar!.id : 'fav'}-${it.id}`,
              to: it.to,
              label: it.label,
              icon: it.icon,
              mod: placed ? bar!.id : it.id,
              center: !!placed && i === placed.home,
              active: placed ? i === slot : section.path === it.id || (!!bar && bar.id === it.id),
              onTap,
              ir: onTap ?? (() => navigate(it.to, 'switch')),
            };
          })}
        />
        <button type="button" className="tb-plus" onClick={barPlus} aria-label="Adicionar">
          <Icon name="plus" size={28} />
        </button>
        </>
        )}
      </nav>

      <PullToMais bar={tabbarRef} resetKey={`${route.path}:${route.n}`} />
      <SetupHost />
      <BarTutorial path={section.path} nav={`${section.path}:${route.n}:${location.hash}`} showFavs={showFavs} />
      <FocusPill screen={section.path === 'estudos' && route.sub === 'foco' ? 'foco' : section.path} />
      <TreinoHost />
      <VozHost home={section.path === 'inicio'} screen={`${section.path}:${route.n}`} />
      <Toasts />
      <Confirms />
      <Atalhos novo={plusKey} busca={() => setSearch(true)} />

      {guide && <GuiaDoModulo id={guide} onClose={() => setGuide(null)} />}
      {shared && <GuardarSheet item={shared} onClose={() => setShared(null)} />}

      {quickOpen && (
        <Sheet title="Registrar" onClose={() => setQuickOpen(false)}>
          <div className="quick-list">
            <EscreverLinha onOpen={() => setQuickOpen(false)} />
            {QUICK.map((q) => (
              <button
                key={q.to}
                type="button"
                className="tile"
                onClick={() => {
                  setQuickOpen(false);
                  go(q.to);
                }}
              >
                <span className="tile-icon">
                  <Icon name={q.icon} />
                </span>
                <span className="tile-text">
                  <strong>{q.label}</strong>
                  <span className="muted">{q.hint}</span>
                </span>
                <Icon name="right" size={18} />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
