/**
 * Barra de baixo (navegação 2.0, item A1 da Central).
 * - E49 (05/12): botões separados flutuando: casa (Início) à esquerda, um retângulo com 3 espaços e o + à direita.
 * - No Início (e em telas sem barra própria), os 3 espaços são os 3 primeiros favoritos.
 * - Dentro de um módulo: a casa do módulo + as 2 ferramentas (E62: dá para escolher quais em Configurações).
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
  /** E62: parte de dentro de uma tela (aba): as telas onde a aba existe e o valor dela. */
  on?: string[];
  tab?: string;
  /** E62: parte de dentro com endereço próprio (ex.: estudos/biblioteca). */
  sub?: string;
}

export interface ModuleBar {
  id: string;
  /** Nome curto do módulo, usado no topo ("Finanças / Orçamento"). */
  name: string;
  /** Telas que pertencem a este módulo. */
  sections: string[];
  /** Ferramenta, casa do módulo (índice 1) e ferramenta. */
  items: [BarItem, BarItem, BarItem];
  /** E62: o que mais dá para pôr nos lados, além das 2 ferramentas do padrão (Configurações › Barra do módulo). */
  more?: BarItem[];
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
    more: [
      { id: 'caixinhas', label: 'Caixinhas', icon: 'piggy', to: 'financas/caixinhas', on: ['financas'], tab: 'caixinhas' },
      { id: 'cartoes', label: 'Cartões', icon: 'card', to: 'contas/cartoes', on: ['contas'], tab: 'cartoes' },
      { id: 'relatorios', label: 'Relatórios', icon: 'bars', to: 'controle/relatorios', on: ['controle'], tab: 'relatorios' },
    ],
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
    more: [
      { id: 'buscar', label: 'Buscar', icon: 'search', to: 'diario/buscar' },
    ],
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
    more: [
      { id: 'hoje', label: 'Hoje', icon: 'sun', to: 'agenda/hoje' },
    ],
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
    more: [
      { id: 'mente', label: 'Mente', icon: 'spark', to: 'nucleo/mente', on: ['nucleo', 'saude', 'saudehoje'], tab: 'mente' },
    ],
  },
  {
    id: 'estudos',
    name: 'Estudos',
    sections: ['estudos', 'ciclos', 'revisar'],
    items: [
      { id: 'ciclos', label: 'Ciclos', icon: 'repeat', to: 'ciclos', section: 'ciclos' },
      { id: 'estudos', label: 'Estudos', icon: 'cap', to: 'estudos', section: 'estudos' },
      // M72b: Revisar no lugar da Biblioteca (que segue na casa de Estudos e pode voltar para a barra, E62).
      { id: 'revisar', label: 'Revisar', icon: 'restore', to: 'revisar', section: 'revisar' },
    ],
    more: [
      { id: 'biblioteca', label: 'Biblioteca', icon: 'library', to: 'estudos/biblioteca', on: ['estudos'], sub: 'biblioteca' },
    ],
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
    more: [
      { id: 'curriculo', label: 'Currículo', icon: 'book', to: 'carreira/curriculo', on: ['carreira'], tab: 'curriculo' },
    ],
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
    more: [
      { id: 'revisoes', label: 'Revisões', icon: 'restore', to: 'objetivos/revisoes', on: ['objetivos', 'revisao', 'voce'], tab: 'revisoes' },
      { id: 'perfil', label: 'Perfil', icon: 'user', to: 'objetivos/perfil', on: ['objetivos', 'revisao', 'voce'], tab: 'perfil' },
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
      { id: 'listas', label: 'Listas', icon: 'listChecks', to: 'listas', section: 'listas' },
    ],
    more: [
      { id: 'compras', label: 'Compras', icon: 'receipt', to: 'compras', section: 'compras' },
      { id: 'precos', label: 'Preços', icon: 'store', to: 'precos', section: 'precos' },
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

/** E62: ferramentas escolhidas por módulo [esquerda, direita]; módulo sem escolha = padrão. */
export type ModuleTools = Record<string, [string, string]>;

/** E62: tudo o que pode ir para a esquerda ou a direita da casa do módulo. */
export function toolOptions(bar: ModuleBar): BarItem[] {
  return [bar.items[0], bar.items[2], ...(bar.more ?? [])];
}

/** E62: [esquerda, direita] do módulo; escolha que não existe mais (ou repetida) volta ao padrão. */
export function toolsOf(bar: ModuleBar, chosen?: ModuleTools): [string, string] {
  const std: [string, string] = [bar.items[0].id, bar.items[2].id];
  const pair: unknown = chosen?.[bar.id];
  if (!Array.isArray(pair) || pair.length !== 2 || pair[0] === pair[1]) return std;
  const ids = toolOptions(bar).map((o) => o.id);
  return ids.includes(pair[0]) && ids.includes(pair[1]) ? [pair[0], pair[1]] : std;
}

/** Só guarda o que é válido e diferente do padrão. */
export function normalizeModuleTools(raw: unknown): ModuleTools {
  const out: ModuleTools = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const bar of MODULE_BARS) {
    const [l, r] = toolsOf(bar, raw as ModuleTools);
    if (l !== bar.items[0].id || r !== bar.items[2].id) out[bar.id] = [l, r];
  }
  return out;
}

/** E62: põe uma ferramenta num lado (0 = esquerda, 1 = direita); a que já está do outro lado troca com a daqui. */
export function placeTool(chosen: ModuleTools, barId: string, side: 0 | 1, id: string): { tools: ModuleTools; swapped: boolean } {
  const bar = MODULE_BARS.find((b) => b.id === barId);
  if (!bar || !toolOptions(bar).some((o) => o.id === id)) return { tools: chosen, swapped: false };
  const now = toolsOf(bar, chosen);
  if (now[side] === id) return { tools: chosen, swapped: false };
  const swapped = now[side ? 0 : 1] === id;
  const next: [string, string] = swapped ? [now[1], now[0]] : side ? [now[0], id] : [id, now[1]];
  return { tools: normalizeModuleTools({ ...chosen, [barId]: next }), swapped };
}

/** Jeito antigo de arrumar a barra (ficou só por compatibilidade com dados salvos). */
export type BarLayout = 'fixo' | 'lado' | 'centro';

/** E49 + E62: os 3 espaços dentro de um módulo: ferramenta · casa do módulo (no meio) · ferramenta. */
export function barItems(bar: ModuleBar, chosen?: ModuleTools): { items: BarItem[]; home: number } {
  const [l, r] = toolsOf(bar, chosen).map((id) => toolOptions(bar).find((o) => o.id === id)!);
  return { items: [l, bar.items[1], r], home: 1 };
}

/** E62: ferramentas do padrão que saíram da barra (vão para o ⋮ do módulo no celular, para nenhuma tela ficar sem caminho). */
export function toolsOffBar(bar: ModuleBar, chosen?: ModuleTools): BarItem[] {
  const now = toolsOf(bar, chosen);
  return [bar.items[0], bar.items[2]].filter((t) => !now.includes(t.id));
}

/**
 * E62: qual espaço da barra fica marcado: a parte aberta (aba ou endereço de dentro) ganha da tela inteira;
 * com só a tela na barra, ela fica marcada em qualquer aba. null = nenhum.
 */
export function activeSlot(items: BarItem[], section: string, sub: string, tab: string | null): number | null {
  const part = items.findIndex((it) => !!it.on?.includes(section) && (it.tab ? it.tab === tab : !!it.sub && sub.split('/')[0] === it.sub));
  if (part >= 0) return part;
  const exact = items.findIndex((it) => it.section === section);
  if (exact >= 0) return exact;
  const i = items.findIndex((it) => !!it.section && it.section === SAME_AS[section]);
  return i < 0 ? null : i;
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
