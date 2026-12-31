import { barFor } from './moduleBar.ts';
import { moduleOf } from './setup.ts';

/**
 * E43: central de ajuda "Como usar o app". Cada módulo pode ter um guia (passo a passo).
 * A lista cresce um módulo por vez; o guia de Estudos foi o primeiro (N11.5).
 */
export interface GuideInfo {
  /** Módulo (igual ao endereço da casa do módulo). */
  id: string;
  label: string;
  steps: number;
}

export const GUIDES: GuideInfo[] = [
  { id: 'inicio', label: 'Início', steps: 7 },
  { id: 'financas', label: 'Finanças', steps: 5 },
  { id: 'diario', label: 'Diário', steps: 8 },
  { id: 'agenda', label: 'Agenda', steps: 6 },
  { id: 'arquivo', label: 'Notas', steps: 6 },
  { id: 'listas', label: 'Listas', steps: 7 },
  { id: 'nucleo', label: 'Corpo e mente', steps: 6 },
  { id: 'estudos', label: 'Estudos', steps: 5 },
  { id: 'carreira', label: 'Carreira', steps: 6 },
  { id: 'objetivos', label: 'Evolução', steps: 6 },
  { id: 'pessoas', label: 'Pessoas', steps: 4 },
  { id: 'crescer', label: 'Crescer', steps: 5 },
  { id: 'destravar', label: 'Destravar', steps: 4 },
  { id: 'eventos', label: 'Eventos', steps: 5 },
  { id: 'jornada', label: 'Jornada', steps: 6 },
  { id: 'tempo', label: 'Tempo', steps: 3 },
];

/** Listas mora em Notas (E85), mas tem o guia dela. */
const LISTAS = ['listas', 'compras', 'precos'];

/** E103: o guia da tela (pelo módulo dela), para o ⋮ ter sempre "Como usar". Sem módulo (Guardados, Configurações): null. */
export function guideOf(section: string): GuideInfo | null {
  const id = LISTAS.includes(section) ? 'listas' : (barFor(section)?.id ?? moduleOf(section) ?? section);
  return GUIDES.find((g) => g.id === id) ?? null;
}

/** Guias que aparecem: só dos módulos à vista, na ordem da lista. */
export function visibleGuides(hidden: (module: string) => boolean): GuideInfo[] {
  return GUIDES.filter((g) => !hidden(g.id));
}

/** Marca o guia como visto (sem repetir). */
export function markSeen(seen: string[], id: string): string[] {
  return seen.includes(id) ? seen : [...seen, id];
}

/** Arquiva o cartão "Como usar" da 1ª vez de um módulo (sem repetir). */
export function archiveGuide(off: string[], id: string): string[] {
  return off.includes(id) ? off : [...off, id];
}

/** O cartão da 1ª vez aparece enquanto o guia não foi aberto nem arquivado. */
export function showGuideCard(seen: string[], off: string[], id: string): boolean {
  return !seen.includes(id) && !off.includes(id);
}
