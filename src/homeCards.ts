/**
 * E64: cartões do Início, só nome e trava (sem o desenho), na MESMA ordem de `Dashboard.tsx`.
 * E81 (base): o Início virou uma grade de widgets (`settings.homeGrid`, ver `widgetGrid.ts`).
 * - Widgets: ficam na grade, com tamanho P · M · G e cor do módulo.
 * - Convites (`invite`): aparecem às vezes, em cima da grade, como antes; ligar e desligar segue em `settings.cards.inicio`.
 * O "Atalhos dos módulos" saiu (E81).
 */
import { hideCard, showCard, type CardLayout } from './cardLayout.ts';
import { homeCardOn, type NoticeModes } from './widgets.ts';
import { isListWidget } from './listWidgets.ts';
import { addWidget, inGrid, removeWidget, resolveGrid, slot, type WidgetInfo, type WSlot } from './widgetGrid.ts';

export const HOME_SCREEN = 'inicio';

export interface HomeCard extends WidgetInfo {
  /** Convite que aparece só às vezes: fica em cima da grade, fora dela. */
  invite?: boolean;
  /** Tem chave própria em Configurações › Início: não entra na lista de widgets. */
  ownSwitch?: boolean;
}

export const HOME_CARDS: HomeCard[] = [
  { id: 'livre', label: 'Dia livre', invite: true, ownSwitch: true },
  { id: 'metamorfose', label: 'Convite da Metamorfose', mod: 'eventos', invite: true },
  { id: 'montagem', label: 'Monte o app do seu jeito', invite: true },
  // E94: para quem começou só com o essencial, quando a Jornada pode ser liberada (some ao responder).
  { id: 'jornadaligar', label: 'Convite da Jornada', invite: true, ownSwitch: true },
  // E79: sugere os widgets Hábitos de hoje e Remédios a quem usa cada um (`widgetSugestao.ts`).
  { id: 'sugestao', label: 'Sugestão de widgets', mod: 'nucleo', invite: true },
  { id: 'ritmo', label: 'Convite do Diário', mod: 'diario', invite: true },
  { id: 'fora', label: 'Vida fora do celular', mod: 'pessoas', invite: true },
  { id: 'perfil', label: 'Complete seu perfil', invite: true },
  // E81 (2D): era cartão fixo no topo; virou widget e entra em primeiro (ver `rotinaIntoGrid`). Sem rotina no dia, some.
  { id: 'rotina', label: 'Rotina de agora' },
  // N16: o Tempo entra logo depois (a grade de quem já usava ganha ele no topo, ver `tempoIntoGrid`).
  // PE2: o Tempo virou atalho da gaveta (fora da lista de módulos): o widget fica em "Geral".
  { id: 'tempo', label: 'Tempo' },
  { id: 'humor', label: 'Humor do dia', mod: 'diario' },
  // E81 Saúde: o antigo "Saúde (água e sono)" virou Água (mesmo id); Sono entra ao lado; Remédios começa fora.
  { id: 'saude', label: 'Água', mod: 'nucleo' },
  { id: 'sono', label: 'Sono', mod: 'nucleo' },
  { id: 'remedios', label: 'Remédios', mod: 'nucleo', off: true },
  { id: 'dia', label: 'Seu dia' },
  { id: 'agenda', label: 'Semana · Mês', mod: 'agenda', size: 'G' },
  { id: 'jornada', label: 'Jornada', mod: 'jornada' },
  { id: 'orcamento', label: 'Orçamento', mod: 'financas' },
  { id: 'vale', label: 'Vale', mod: 'financas' },
  { id: 'guardar', label: 'Guardar hoje (caixinhas)', mod: 'financas' },
  { id: 'listas', label: 'Listas fixadas', mod: 'arquivo' },
  { id: 'objetivos', label: 'Objetivos', mod: 'objetivos' },
  { id: 'estudos', label: 'Estudos hoje', mod: 'estudos' },
  { id: 'paravoce', label: 'Para você', mod: 'objetivos' },
  { id: 'aniversario', label: 'Próximo aniversário', mod: 'pessoas' },
  { id: 'faztempo', label: 'Faz tempo que não vê', mod: 'pessoas' },
  { id: 'revisao', label: 'Hora da revisão', mod: 'objetivos' },
  { id: 'mes', label: 'Sobra do mês', mod: 'financas' },
  { id: 'contas', label: 'Contas a vencer', mod: 'financas' },
  { id: 'saldos', label: 'Saldos', mod: 'financas', off: true },
  { id: 'confirmar', label: 'Confirmações', mod: 'financas', off: true },
  { id: 'diario', label: 'Meu diário', mod: 'diario' },
  // E81 Diário: Anotar (uma linha, salva como Nota ou Ideia) começa fora da grade, como Saldos.
  { id: 'anotar', label: 'Anotar', mod: 'arquivo', off: true },
  // N20C: o texto do dia do Crescer; começa fora da grade, como os outros widgets novos.
  { id: 'crescer', label: 'Leitura do dia', mod: 'crescer', off: true },
  { id: 'compromissos', label: 'Próximo e hoje', mod: 'agenda' },
  { id: 'tarefas', label: 'Tarefas', mod: 'agenda' },
  // N18: começa fora da grade (entra pelo + Adicionar widget).
  { id: 'agora', label: 'Agora só isso', mod: 'destravar', off: true },
  // E81 (2D): começa fora da grade.
  { id: 'vagas', label: 'Vagas', mod: 'carreira', off: true },
  { id: 'nucleo', label: 'Hábitos de hoje', mod: 'nucleo' },
  { id: 'pratica', label: 'Práticas da semana', mod: 'nucleo' },
  { id: 'sequencia', label: 'Sequência', mod: 'nucleo', off: true },
];

export const HOME_WIDGETS = HOME_CARDS.filter((c) => !c.invite);
export const HOME_INVITES = HOME_CARDS.filter((c) => c.invite);
const INVITE_IDS = new Set(HOME_INVITES.map((c) => c.id));
export const isInvite = (id: string) => INVITE_IDS.has(id);

/** O cartão é de um módulo guardado? (Some do Início e da coluna; volta sozinho quando o módulo volta.) */
export function cardOfHidden(hiddenModules: string[], id: string): boolean {
  const mod = isListWidget(id) ? 'arquivo' : HOME_CARDS.find((c) => c.id === id)?.mod;
  return !!mod && hiddenModules.includes(mod);
}

/** A grade do Início que vale agora (a salva ou, sem nada salvo, a que sai do layout antigo de cartões). */
export function homeGrid(grid: WSlot[] | null | undefined, layout: CardLayout | undefined): WSlot[] {
  // Widgets de lista (`lista:<id>`, um por lista) não estão no catálogo fixo: ficam; lista apagada só não aparece.
  return resolveGrid(HOME_WIDGETS, grid, layout, isListWidget);
}

/**
 * Configurações › Início: o que dá para ligar e desligar (sem trava e de módulos à vista), na ordem do catálogo.
 * Widget ligado = está na grade. E69: o que está como aviso ou desligado em "Avisos e widgets" não entra.
 */
export function homeToggles(
  grid: WSlot[] | null | undefined,
  layout: CardLayout | undefined,
  hiddenModules: string[],
  modes: NoticeModes = {},
): { id: string; label: string; on: boolean }[] {
  const g = homeGrid(grid, layout);
  const hidden = new Set(layout?.hidden ?? []);
  return HOME_CARDS.filter((c) => !c.lock && !c.ownSwitch && !(c.mod && hiddenModules.includes(c.mod)) && homeCardOn(modes, c.id)).map((c) => ({
    id: c.id,
    label: c.label,
    on: c.invite ? !hidden.has(c.id) : inGrid(g, c.id),
  }));
}

/** Liga ou desliga um cartão do Início: widget entra no fim da grade (ou sai); convite usa o layout antigo. */
export function setHomeCard(
  grid: WSlot[] | null | undefined,
  layout: CardLayout | undefined,
  id: string,
  on: boolean,
): { grid: WSlot[]; layout: CardLayout } {
  const c = HOME_CARDS.find((x) => x.id === id);
  // A grade é gravada já aqui: o layout antigo (de onde ela sai quando não há nada salvo) passa a guardar só os convites.
  const g = homeGrid(grid, layout);
  if (c?.invite) return { grid: g, layout: on ? showCard(HOME_INVITES, layout, id) : hideCard(HOME_INVITES, layout, id) };
  return { grid: on ? addWidget(g, id, c?.size ?? 'M') : removeWidget(g, id), layout: layout ?? { order: [], hidden: [] } };
}

/** N16: põe o widget Tempo no topo de uma grade já salva (se ainda não estiver nela). */
export function tempoIntoGrid(grid: WSlot[] | null): WSlot[] | null {
  if (!grid || grid.some((s) => s.widgets.includes('tempo'))) return grid;
  return [slot('tempo', 'M'), ...grid];
}

/**
 * E81 Saúde: o cartão "Saúde (água e sono)" virou o widget Água (mesmo id `saude`, mesmo lugar)
 * e o Sono entra logo depois dele, uma vez (`settings.sonoWidget`), para quem já tinha a grade salva com a Saúde.
 */
export function sonoIntoGrid(grid: WSlot[] | null): WSlot[] | null {
  if (!grid || grid.some((s) => s.widgets.includes('sono'))) return grid;
  const i = grid.findIndex((s) => s.widgets.includes('saude'));
  if (i < 0) return grid;
  return [...grid.slice(0, i + 1), slot('sono', 'M'), ...grid.slice(i + 1)];
}

/** E81 (2D): a Rotina de agora (antes cartão fixo) entra no topo da grade salva, uma vez (`settings.rotinaWidget`). */
export function rotinaIntoGrid(grid: WSlot[] | null, done: boolean): WSlot[] | null {
  if (done || !grid || grid.some((s) => s.widgets.includes('rotina'))) return grid;
  return [slot('rotina', 'M'), ...grid];
}

/** E81 (2D): sem grade salva, a ordem antiga do Início também ganha a Rotina em primeiro. */
export function rotinaIntoLayout(cards: Record<string, CardLayout>, done: boolean): Record<string, CardLayout> {
  const l = cards[HOME_SCREEN];
  if (done || !l || !l.order.length || l.order.includes('rotina')) return cards;
  return { ...cards, [HOME_SCREEN]: { ...l, order: ['rotina', ...l.order] } };
}

/** N16: sem grade salva, a ordem antiga do Início ganha o Tempo em primeiro (a grade sai dela). */
export function tempoIntoLayout(cards: Record<string, CardLayout>, on: boolean): Record<string, CardLayout> {
  const l = cards[HOME_SCREEN];
  if (!on || !l || !l.order.length || l.order.includes('tempo')) return cards;
  return { ...cards, [HOME_SCREEN]: { ...l, order: ['tempo', ...l.order] } };
}
