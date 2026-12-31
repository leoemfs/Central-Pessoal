/**
 * E40/E41: menu ⋮ da barra de cima.
 * Padrão da barra de cima em todas as telas (18/11): ‹ voltar · caminho (até dois níveis) · ⋮ com as ações extras,
 * "Personalizar cartões" primeiro e a busca sempre por último (no Início, "Buscar em tudo"). Sem lupa nem lápis soltos.
 * E103 (30/12): o ⋮ aparece em todas as telas, com no mínimo "Como usar <módulo>" e a busca. A tela só registra o que é dela.
 */
export interface MenuEntry {
  id: string;
  label: string;
  icon?: string;
  /** A opção de busca (fica por último, separada e na cor de destaque). */
  search?: boolean;
  /** Apaga algo (em vermelho, sempre por último). */
  danger?: boolean;
  /** E97 parte 2: pergunta antes, no próprio menu. `yes` = nome da ação no botão (padrão "Excluir"). */
  ask?: { title: string; text?: string; yes?: string };
}

export const MENU_EDIT = 'personalizar';
export const MENU_SEARCH = 'buscar';

/** O "Como usar" que o ⋮ ganha quando a tela não tem o dela. */
export const MENU_GUIDE = 'como-usar';

/** Ordem única do ⋮ (E103): jeito de ver · ações da tela · Como usar · Ajustes do módulo · o que apaga · busca. */
function rank(i: MenuEntry): number {
  if (i.search) return 6;
  if (i.danger) return 5;
  if (i.id === 'vista') return 0;
  if (i.id === MENU_GUIDE || i.id === 'guia') return 2;
  if (i.id === 'guia-card') return 3;
  if (i.id === 'ajustes-modulo') return 4;
  return 1;
}

/** `guide`: o "Como usar" da tela (só entra se ela não registrou um). */
export function buildMenu(page: MenuEntry[], o: { editable: boolean; editing: boolean; search: string | null; guide?: string | null }): MenuEntry[] {
  const own = page.filter((i) => i.id !== MENU_EDIT && i.id !== MENU_SEARCH);
  if (o.guide && !own.some((i) => i.id === 'guia')) own.push({ id: MENU_GUIDE, label: o.guide, icon: 'info' });
  const out: MenuEntry[] = [];
  if (o.editable) out.push({ id: MENU_EDIT, label: o.editing ? 'Terminar de personalizar' : 'Personalizar cartões', icon: 'edit' });
  out.push(...own.sort((a, b) => rank(a) - rank(b)));
  if (o.search) out.push({ id: MENU_SEARCH, label: o.search, icon: 'search', search: true });
  return out;
}

/**
 * E99: a lista de um campo do formulário abre embaixo dele; para cima, só quando não cabe embaixo e em cima cabe mais.
 * `room` = altura que sobra daquele lado (a lista rola por dentro quando passa disso).
 */
export function fieldMenuSide(field: { top: number; bottom: number }, screen: number, rows: number): { up: boolean; room: number } {
  const below = screen - field.bottom - 14;
  const above = field.top - 14;
  const up = rows * 48 + 18 > below && above > below;
  return { up, room: up ? above : below };
}

/**
 * E99: a largura da lista de um campo. Campo largo: a mesma dele. Campo estreito (Unidade, Dia, Duração): cresce até o texto
 * caber, para o lado que tem espaço.
 */
export function fieldMenuWidth(field: { left: number; right: number }, screen: number): { left?: number; right?: number; width: number | 'max-content'; minWidth?: number; maxWidth?: number } {
  const own = field.right - field.left;
  if (own >= 240) return { left: field.left, width: own };
  const max = Math.min(280, screen - 16);
  const side = field.left + max <= screen - 8 ? { left: field.left } : { right: Math.max(8, screen - field.right) };
  return { ...side, width: 'max-content', minWidth: own, maxWidth: max };
}
