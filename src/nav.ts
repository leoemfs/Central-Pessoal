import type { IconName } from './ui';

export interface NavItem {
  label: string;
  icon: IconName;
  /** Endereço (#/...). Sem endereço = em breve. */
  to?: string;
  /** Seção que deixa o item marcado como ativo. */
  section?: string;
}

/** Menu completo: barra lateral no computador; no celular, o mesmo conteúdo fica na gaveta (puxar a barra). */
export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Geral',
    items: [
      { label: 'Página inicial', icon: 'home', to: 'inicio', section: 'inicio' },
      // E2: a tela Mais saiu. Guardados aparece aqui (computador) só quando há módulo desligado; no celular fica nos atalhos da gaveta.
      { label: 'Guardados', icon: 'archive', to: 'guardados', section: 'guardados' },
      { label: 'Você', icon: 'user', to: 'objetivos/perfil' },
      { label: 'Tempo', icon: 'weather', to: 'tempo', section: 'tempo' },
      { label: 'Calendário', icon: 'calendar', to: 'agenda', section: 'agenda' },
      { label: 'Tarefas', icon: 'tasks', to: 'tarefas', section: 'tarefas' },
      { label: 'Próximos', icon: 'list', to: 'proximos', section: 'proximos' },
    ],
  },
  {
    title: 'Organização pessoal',
    items: [
      { label: 'Diário', icon: 'journal', to: 'diario', section: 'diario' },
      { label: 'Humor', icon: 'smile', to: 'humor', section: 'humor' },
      { label: 'Memórias', icon: 'image', to: 'memorias', section: 'memorias' },
      { label: 'Notas', icon: 'note', to: 'arquivo', section: 'arquivo' },
      { label: 'Banco de ideias', icon: 'bulb', to: 'ideias', section: 'ideias' },
      { label: 'Listas', icon: 'listChecks', to: 'listas', section: 'listas' },
      { label: 'Compras', icon: 'receipt', to: 'compras', section: 'compras' },
      { label: 'Preços', icon: 'store', to: 'precos', section: 'precos' },
    ],
  },
  {
    title: 'Financeiro',
    items: [
      { label: 'Visão geral', icon: 'wallet', to: 'financas', section: 'financas' },
      { label: 'Controle', icon: 'gauge', to: 'controle', section: 'controle' },
      { label: 'Contas e cartões', icon: 'bank', to: 'contas', section: 'contas' },
      { label: 'Categorias', icon: 'tag', to: 'financas/categorias' },
    ],
  },
  {
    title: 'Bem-estar',
    items: [
      { label: 'Corpo e mente', icon: 'sprout', to: 'nucleo', section: 'nucleo' },
      { label: 'Meditar e respirar', icon: 'heart', to: 'nucleo/mente' },
      { label: 'Treinos e alongamentos', icon: 'dumbbell', to: 'nucleo/corpo' },
      { label: 'Saúde', icon: 'heartPulse', to: 'nucleo/saude' },
      { label: 'Progresso', icon: 'bars', to: 'progresso', section: 'progresso' },
      { label: 'Rotinas', icon: 'clock', to: 'rotinas', section: 'rotinas' },
    ],
  },
  {
    title: 'Estudos',
    items: [
      { label: 'Estudos', icon: 'cap', to: 'estudos', section: 'estudos' },
      { label: 'Ciclos', icon: 'repeat', to: 'ciclos', section: 'ciclos' },
      { label: 'Revisar', icon: 'restore', to: 'revisar', section: 'revisar' },
      { label: 'Biblioteca', icon: 'library', to: 'estudos/biblioteca' },
      { label: 'Meus notebooks', icon: 'notebook', to: 'estudos/notebooks' },
      { label: 'Livros', icon: 'book', to: 'estudos/biblioteca/livros' },
      { label: 'Materiais', icon: 'link', to: 'estudos/biblioteca/materiais' },
      { label: 'Mapas mentais', icon: 'mindmap', to: 'estudos/mapas' },
    ],
  },
  {
    title: 'Carreira',
    items: [
      { label: 'Carreira', icon: 'briefcase', to: 'carreira', section: 'carreira' },
      { label: 'Vagas', icon: 'send', to: 'vagas', section: 'vagas' },
      { label: 'Metas de carreira', icon: 'target', to: 'objetivos/area-carreira' },
    ],
  },
  {
    title: 'Pessoas',
    items: [
      { label: 'Pessoas', icon: 'people', to: 'pessoas', section: 'pessoas' },
      { label: 'Aniversários', icon: 'cake', to: 'aniversarios', section: 'aniversarios' },
      { label: 'Visitas', icon: 'check', to: 'visitas', section: 'visitas' },
    ],
  },
  {
    title: 'Crescer',
    items: [
      { label: 'Crescer', icon: 'grow', to: 'crescer', section: 'crescer' },
      { label: 'Métodos', icon: 'steps', to: 'metodos', section: 'metodos' },
      { label: 'Textos', icon: 'book', to: 'leituras', section: 'leituras' },
    ],
  },
  {
    title: 'Planejamento',
    items: [
      { label: 'Destravar', icon: 'bolt', to: 'destravar', section: 'destravar' },
      { label: 'Despejar', icon: 'list', to: 'despejar', section: 'despejar' },
      { label: 'Evolução', icon: 'trendUp', to: 'objetivos', section: 'objetivos' },
      { label: 'Revisão semanal', icon: 'calendarCheck', to: 'objetivos/revisoes' },
      { label: 'Eventos', icon: 'star', to: 'eventos', section: 'eventos' },
      { label: 'Desafios', icon: 'flag', to: 'desafios', section: 'desafios' },
      { label: 'Jornada', icon: 'sword', to: 'jornada', section: 'jornada' },
    ],
  },
];

export const SETTINGS_ITEM: NavItem = { label: 'Configurações', icon: 'settings', to: 'ajustes', section: 'ajustes' };
