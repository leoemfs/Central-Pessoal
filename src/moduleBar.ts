/**
 * Barra de baixo (navegação 2.0, item A1 da Central).
 * - E49 (05/12): botões separados flutuando: casa (Início) à esquerda, um retângulo com 3 espaços e o + à direita.
 * - No Início (e em telas sem barra própria), os 3 espaços são os 3 primeiros favoritos.
 * - Dentro de um módulo: a casa do módulo + as 2 ferramentas.
 *   Tocar de novo na casa do módulo mostra os favoritos, para trocar de módulo (o ⭐ saiu).
 *
 * Regra de navegação (vale para o app todo):
 * - Abas no topo: partes do mesmo conteúdo (Despesas · Receitas · Caixinhas).
 * - Barra de baixo: ferramentas que olham o módulo de outro jeito (planejar, analisar, atalho do dia).
 * - Botão +: tudo o que cria algo; por último, separado, "Categorias".
 * - Cada coisa aparece em um lugar só.
 */

export interface BarItem {
  id: string;
  label: string;
  /** Nome do ícone (IconName em ui.tsx). */
  icon: string;
  /** Endereço sem o "#/". */
  to: string;
  /** Tela que deixa este item marcado como ativo (sem tela = atalho, como "Hoje"). */
  section?: string;
}

export interface ModuleBar {
  id: string;
  /** Nome curto do módulo, usado no topo ("Finanças / Orçamento"). */
  name: string;
  /** Telas que pertencem a este módulo. */
  sections: string[];
  /** Ferramenta, casa do módulo (índice 1) e ferramenta. */
  items: [BarItem, BarItem, BarItem];
  /** E48: 3º atalho do módulo (uma parte de dentro, como Caixinhas); sem ele, a barra fica com 3 espaços. */
  extra?: BarItem;
}

export const MODULE_BARS: ModuleBar[] = [
  {
    id: 'financas',
    name: 'Finanças',
    // M59: Controle (Orçamento + Relatórios) · Finanças · Contas (Contas + Cartões).
    sections: ['financas', 'controle', 'contas'],
    items: [
      { id: 'controle', label: 'Controle', icon: 'gauge', to: 'controle', section: 'controle' },
      { id: 'financas', label: 'Finanças', icon: 'wallet', to: 'financas', section: 'financas' },
      { id: 'contas', label: 'Contas', icon: 'bank', to: 'contas', section: 'contas' },
    ],
    extra: { id: 'caixinhas', label: 'Caixinhas', icon: 'piggy', to: 'financas/caixinhas' },
  },
  {
    id: 'diario',
    name: 'Diário',
    // PE2 (15/12): a Revisão foi para Evolução; o 3º espaço é Memórias (em breve).
    sections: ['diario', 'humor', 'memorias'],
    items: [
      { id: 'humor', label: 'Humor', icon: 'smile', to: 'humor', section: 'humor' },
      { id: 'diario', label: 'Diário', icon: 'journal', to: 'diario', section: 'diario' },
      { id: 'memorias', label: 'Memórias', icon: 'image', to: 'memorias', section: 'memorias' },
    ],
    extra: { id: 'buscar', label: 'Buscar', icon: 'search', to: 'diario/buscar' },
  },
  {
    id: 'agenda',
    name: 'Agenda',
    sections: ['agenda', 'tarefas', 'proximos'],
    items: [
      { id: 'tarefas', label: 'Tarefas', icon: 'tasks', to: 'tarefas', section: 'tarefas' },
      { id: 'agenda', label: 'Agenda', icon: 'calendar', to: 'agenda', section: 'agenda' },
      { id: 'proximos', label: 'Próximos', icon: 'list', to: 'proximos', section: 'proximos' },
    ],
    extra: { id: 'hoje', label: 'Hoje', icon: 'sun', to: 'agenda/hoje' },
  },
  {
    id: 'nucleo',
    name: 'Corpo e mente',
    // PE2 (15/12): Núcleo + Saúde. Rotinas · Corpo e mente · Progresso (Progresso junta Progresso, Práticas e os Registros da Saúde).
    sections: ['nucleo', 'progresso', 'rotinas', 'saude', 'saudehoje', 'saudereg', 'saudedia', 'saudehist'],
    items: [
      { id: 'rotinas', label: 'Rotinas', icon: 'clock', to: 'rotinas', section: 'rotinas' },
      { id: 'nucleo', label: 'Corpo e mente', icon: 'sprout', to: 'nucleo', section: 'nucleo' },
      { id: 'progresso', label: 'Progresso', icon: 'bars', to: 'progresso', section: 'progresso' },
    ],
    extra: { id: 'mente', label: 'Mente', icon: 'spark', to: 'nucleo/mente' },
  },
  {
    id: 'estudos',
    name: 'Estudos',
    sections: ['estudos', 'ciclos', 'revisar'],
    items: [
      { id: 'ciclos', label: 'Ciclos', icon: 'repeat', to: 'ciclos', section: 'ciclos' },
      { id: 'estudos', label: 'Estudos', icon: 'cap', to: 'estudos', section: 'estudos' },
      // M72b: Revisar no lugar da Biblioteca (que fica guardada como extra e segue na casa de Estudos).
      { id: 'revisar', label: 'Revisar', icon: 'restore', to: 'revisar', section: 'revisar' },
    ],
    extra: { id: 'biblioteca', label: 'Biblioteca', icon: 'library', to: 'estudos/biblioteca' },
  },
  {
    id: 'carreira',
    name: 'Carreira',
    sections: ['carreira', 'vagas'],
    items: [
      // E5: as metas moram em Objetivos; a ferramenta abre Objetivos já filtrado em Carreira.
      { id: 'metas', label: 'Metas', icon: 'target', to: 'objetivos/area-carreira' },
      { id: 'carreira', label: 'Carreira', icon: 'briefcase', to: 'carreira', section: 'carreira' },
      { id: 'vagas', label: 'Vagas', icon: 'send', to: 'vagas', section: 'vagas' },
    ],
    extra: { id: 'curriculo', label: 'Currículo', icon: 'book', to: 'carreira/curriculo' },
  },
  {
    id: 'objetivos',
    name: 'Evolução',
    // PE2 (15/12): Objetivos + Você + Revisão. Abas Metas · Revisões · Perfil; Personagem e História também moram aqui.
    sections: ['objetivos', 'grandes', 'concluidos', 'revisao', 'voce', 'personagem', 'historia'],
    items: [
      { id: 'grandes', label: 'Grandes', icon: 'target', to: 'grandes', section: 'grandes' },
      { id: 'objetivos', label: 'Evolução', icon: 'trendUp', to: 'objetivos', section: 'objetivos' },
      { id: 'concluidos', label: 'Concluídas', icon: 'check', to: 'concluidos', section: 'concluidos' },
    ],
  },
  {
    id: 'arquivo',
    name: 'Notas',
    // E85 (PE2): Listas entrou em Notas (abas Listas · Compras · Preços); Arquivados foi para o ⋮ de Notas.
    sections: ['arquivo', 'ideias', 'notasarq', 'listas', 'compras', 'precos'],
    items: [
      { id: 'ideias', label: 'Ideias', icon: 'bulb', to: 'ideias', section: 'ideias' },
      { id: 'arquivo', label: 'Notas', icon: 'note', to: 'arquivo', section: 'arquivo' },
      { id: 'listas', label: 'Listas', icon: 'cart', to: 'listas', section: 'listas' },
    ],
  },
  {
    // N17: Aniversários · Pessoas · Visitas.
    id: 'pessoas',
    name: 'Pessoas',
    sections: ['pessoas', 'aniversarios', 'visitas'],
    items: [
      { id: 'aniversarios', label: 'Aniversários', icon: 'cake', to: 'aniversarios', section: 'aniversarios' },
      { id: 'pessoas', label: 'Pessoas', icon: 'people', to: 'pessoas', section: 'pessoas' },
      { id: 'visitas', label: 'Visitas', icon: 'check', to: 'visitas', section: 'visitas' },
    ],
  },
  {
    // PE2: Eventos virou módulo; barra Desafios · Eventos · Compromisso, sempre (os anteriores ficam na aba Anteriores).
    id: 'eventos',
    name: 'Eventos',
    sections: ['eventos', 'desafios', 'compromisso'],
    items: [
      { id: 'desafios', label: 'Desafios', icon: 'flag', to: 'desafios', section: 'desafios' },
      { id: 'eventos', label: 'Eventos', icon: 'star', to: 'eventos', section: 'eventos' },
      { id: 'compromisso', label: 'Compromisso', icon: 'notePen', to: 'compromisso', section: 'compromisso' },
    ],
  },
  {
    // N20A: Métodos · Crescer · Biblioteca (textos do app; a Biblioteca de Estudos é outra, por isso o endereço `leituras`).
    id: 'crescer',
    name: 'Crescer',
    sections: ['crescer', 'metodos', 'leituras'],
    items: [
      { id: 'metodos', label: 'Métodos', icon: 'steps', to: 'metodos', section: 'metodos' },
      { id: 'crescer', label: 'Crescer', icon: 'grow', to: 'crescer', section: 'crescer' },
      { id: 'leituras', label: 'Biblioteca', icon: 'book', to: 'leituras', section: 'leituras' },
    ],
  },
  {
    // N18: Despejar · Agora (casa) · Travas.
    id: 'destravar',
    name: 'Destravar',
    sections: ['destravar', 'despejar', 'travas'],
    items: [
      { id: 'despejar', label: 'Despejar', icon: 'list', to: 'despejar', section: 'despejar' },
      { id: 'destravar', label: 'Agora', icon: 'bolt', to: 'destravar', section: 'destravar' },
      { id: 'travas', label: 'Travas', icon: 'lock', to: 'travas', section: 'travas' },
    ],
  },
];

/** Módulos que podem ir para a barra de baixo (os 3 espaços do Início). */
export const FAVORITABLE: BarItem[] = [
  { id: 'financas', label: 'Finanças', icon: 'wallet', to: 'financas' },
  { id: 'diario', label: 'Diário', icon: 'journal', to: 'diario' },
  { id: 'agenda', label: 'Agenda', icon: 'calendar', to: 'agenda' },
  { id: 'nucleo', label: 'Corpo e mente', icon: 'sprout', to: 'nucleo' },
  { id: 'estudos', label: 'Estudos', icon: 'cap', to: 'estudos' },
  { id: 'carreira', label: 'Carreira', icon: 'briefcase', to: 'carreira' },
  { id: 'objetivos', label: 'Evolução', icon: 'trendUp', to: 'objetivos' },
  { id: 'arquivo', label: 'Notas', icon: 'note', to: 'arquivo' },
  { id: 'pessoas', label: 'Pessoas', icon: 'people', to: 'pessoas' },
  { id: 'crescer', label: 'Crescer', icon: 'grow', to: 'crescer' },
  { id: 'eventos', label: 'Eventos', icon: 'star', to: 'eventos' },
  { id: 'destravar', label: 'Destravar', icon: 'bolt', to: 'destravar' },
  { id: 'jornada', label: 'Jornada', icon: 'sword', to: 'jornada' },
];

/** E49 + E59: 3 espaços na barra de baixo do Início (o + ficou com o lugar do 4º). */
export const FAV_COUNT = 3;
export const DEFAULT_FAVORITES: string[] = ['financas', 'diario', 'agenda'];

const isFav = (id: unknown): id is string => typeof id === 'string' && FAVORITABLE.some((f) => f.id === id);
/** PE2 (15/12): módulos que entraram em outro (o favorito antigo vira o novo sozinho). */
export const MERGED: Record<string, string> = { saude: 'nucleo', listas: 'arquivo' };
const merged = (id: unknown) => (typeof id === 'string' ? MERGED[id] ?? id : id);

/** Sempre 3 favoritos válidos e diferentes; completa com os padrões se faltar (quem tinha 4 fica com os 3 primeiros). */
export function normalizeFavorites(raw: unknown): string[] {
  const out: string[] = [];
  for (const raw1 of Array.isArray(raw) ? raw : []) {
    const id = merged(raw1);
    if (isFav(id) && !out.includes(id)) out.push(id);
  }
  for (const id of DEFAULT_FAVORITES) if (out.length < FAV_COUNT && !out.includes(id)) out.push(id);
  for (const f of FAVORITABLE) if (out.length < FAV_COUNT && !out.includes(f.id)) out.push(f.id);
  return out.slice(0, FAV_COUNT);
}

/**
 * E59: põe um módulo num espaço da barra (0, 1 ou 2), trocando só aquele espaço.
 * Se o módulo já está em outro espaço, os dois trocam de lugar (`swappedFrom` diz de onde ele veio).
 */
export function placeFavorite(favs: string[], slot: number, id: string): { favorites: string[]; replaced: string | null; swappedFrom: number | null } {
  const now = normalizeFavorites(favs);
  if (!isFav(id) || slot < 0 || slot >= FAV_COUNT || now[slot] === id) return { favorites: now, replaced: null, swappedFrom: null };
  const out = [...now];
  const from = out.indexOf(id);
  const replaced = out[slot];
  if (from >= 0) out[from] = replaced;
  out[slot] = id;
  return { favorites: out, replaced, swappedFrom: from >= 0 ? from : null };
}

/** E65: os módulos do Menu (gaveta do celular): os 3 favoritos da barra ficam de fora. */
export function menuModules<T extends { id: string }>(modules: T[], favs: string[]): T[] {
  return modules.filter((m) => !favs.includes(m.id));
}

/**
 * E65: troca um favorito e põe o que saiu da barra no começo da ordem do Menu (`order` = ordem salva no lápis).
 * Sem troca (mesmo módulo, espaço inválido), devolve tudo como estava.
 */
export function swapIntoBar(favs: string[], slot: number, id: string, order: string[]): { favorites: string[]; order: string[]; replaced: string | null } {
  const r = placeFavorite(favs, slot, id);
  if (!r.replaced || r.swappedFrom !== null) return { favorites: r.favorites, order, replaced: r.replaced };
  return { favorites: r.favorites, order: [r.replaced, ...order.filter((x) => x !== r.replaced)], replaced: r.replaced };
}

export function favoriteItems(favs: string[]): BarItem[] {
  return favs.map((id) => FAVORITABLE.find((f) => f.id === id)!).filter(Boolean);
}

export function barFor(section: string): ModuleBar | null {
  return MODULE_BARS.find((b) => b.sections.includes(section)) ?? null;
}

/** Qual dos 3 itens do módulo está ativo (0, 1 ou 2); null = nenhum. Cada item corresponde a uma tela. */
/** PE2: telas antigas que agora são abas de outra (a barra marca a tela nova). */
const SAME_AS: Record<string, string> = { saude: 'nucleo', saudehoje: 'nucleo', saudedia: 'nucleo', saudereg: 'progresso', saudehist: 'progresso', compras: 'listas', precos: 'listas', notasarq: 'arquivo' };

export function activeIndex(bar: ModuleBar, section: string): number | null {
  const sec = SAME_AS[section] ?? section;
  const i = bar.items.findIndex((it) => it.section === sec);
  return i < 0 ? null : i;
}

/** Jeito antigo de arrumar a barra (ficou só por compatibilidade com dados salvos). */
export type BarLayout = 'fixo' | 'lado' | 'centro';

/**
 * E48: os espaços ao lado da casa (Início) dentro de um módulo: a casa do módulo primeiro (`home` = 0),
 * depois as ferramentas e o atalho extra.
 */
export function barItems(bar: ModuleBar, _favorites?: string[], _layout?: BarLayout): { items: BarItem[]; home: number } {
  // E49: o + entrou na barra, então ficam 3 espaços: ferramenta · casa do módulo (no meio) · ferramenta
  // (o `extra` fica para o futuro).
  return { items: [bar.items[0], bar.items[1], bar.items[2]], home: 1 };
}

/** Texto do topo: "Finanças" na casa do módulo; "Finanças / Orçamento" nas outras abas. */
export function crumb(bar: ModuleBar, index: number | null): { module: string; page: string | null } {
  return { module: bar.name, page: index === null || index === 1 ? null : bar.items[index].label };
}

/** E35.2: atalhos da coluna "Sempre à vista" (3 por linha). Somem junto com a coluna; não vão para o Início. */
export const DEFAULT_SIDE_SHORTCUTS = ['financas', 'diario', 'agenda', 'arquivo', 'estudos', 'jornada'];

export function normalizeShortcuts(raw: unknown): string[] {
  if (!Array.isArray(raw)) return DEFAULT_SIDE_SHORTCUTS.filter(isFav);
  return [...new Set(raw.map(merged).filter(isFav))];
}
