/**
 * E64: cartões do Início, só nome e trava (sem o desenho), na MESMA ordem de `Dashboard.tsx`.
 * Usado em Configurações › Início para ligar e desligar cartões; a posição continua no lápis
 * (⋮ › Personalizar cartões), que grava no mesmo lugar (`settings.cards.inicio`).
 */
import { arrange, hideCard, showCard, type CardInfo, type CardLayout } from './cardLayout.ts';

export const HOME_SCREEN = 'inicio';

export interface HomeCard extends CardInfo {
  /** Módulo de que o cartão depende: guardado o módulo, o cartão não aparece na lista. */
  mod?: string;
}

export const HOME_CARDS: HomeCard[] = [
  { id: 'humor', label: 'Humor do dia', lock: 'top' },
  { id: 'rotina', label: 'Rotina de agora', lock: 'top' },
  { id: 'montagem', label: 'Monte o app do seu jeito' },
  { id: 'ritmo', label: 'Convite do Diário', mod: 'diario' },
  { id: 'perfil', label: 'Complete seu perfil' },
  { id: 'dia', label: 'Seu dia', lock: 'keep' },
  { id: 'jornada', label: 'Jornada', mod: 'jornada' },
  { id: 'orcamento', label: 'Aviso de orçamento', lock: 'keep' },
  { id: 'vale', label: 'Aviso de vale', lock: 'keep' },
  { id: 'guardar', label: 'Guardar hoje (caixinhas)', mod: 'financas' },
  { id: 'listas', label: 'Listas fixadas', mod: 'listas' },
  { id: 'objetivos', label: 'Objetivos', mod: 'objetivos' },
  { id: 'estudos', label: 'Estudando agora', mod: 'estudos' },
  { id: 'paravoce', label: 'Para você' },
  { id: 'revisao', label: 'Hora da revisão' },
  { id: 'backup', label: 'Aviso de backup', lock: 'keep' },
  { id: 'nuvem', label: 'Aviso da sincronização', lock: 'keep' },
  { id: 'mes', label: 'Resumo do mês', mod: 'financas' },
  { id: 'contas', label: 'Contas a vencer', lock: 'keep' },
  { id: 'diario', label: 'Meu diário', mod: 'diario' },
  { id: 'compromissos', label: 'Compromissos', mod: 'agenda' },
  { id: 'tarefas', label: 'Tarefas', mod: 'agenda' },
  { id: 'nucleo', label: 'Núcleo de hoje', mod: 'nucleo' },
  { id: 'pratica', label: 'Práticas da semana', mod: 'nucleo' },
];

/** Cartões que dá para ligar e desligar (sem trava e de módulos à vista), na ordem em que aparecem. */
export function homeToggles(layout: CardLayout | undefined, hiddenModules: string[]): { id: string; label: string; on: boolean }[] {
  const { order, hidden } = arrange(HOME_CARDS, layout);
  const off = new Set(hidden.map((c) => c.id));
  return order
    .filter((c) => !c.lock && !(c.mod && hiddenModules.includes(c.mod)))
    .map((c) => ({ id: c.id, label: c.label, on: !off.has(c.id) }));
}

/** Liga ou desliga um cartão do Início, guardando a posição de cada um. */
export function setHomeCard(layout: CardLayout | undefined, id: string, on: boolean): CardLayout {
  return on ? showCard(HOME_CARDS, layout, id) : hideCard(HOME_CARDS, layout, id);
}
