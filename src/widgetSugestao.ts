/**
 * E79, sessão 3: sugerir os widgets **Hábitos de hoje** e **Remédios** a quem já usa cada um e ainda não os vê no Início.
 * Um cartão só (convite `sugestao`), cada widget sugerido uma vez: aceito ou "Agora não" fica em `settings.widgetHints`.
 */
import { addDays } from './utils.ts';
import { isArchived, isAuto } from './habits.ts';
import { hasMeds } from './saudeWidgets.ts';
import { homeGrid, HOME_SCREEN } from './homeCards.ts';
import { addWidget, inGrid, type WSlot } from './widgetGrid.ts';
import { modeOf, setMode } from './widgets.ts';
import type { AppData } from './types.ts';

/** Ids dos widgets em `HOME_CARDS` (Hábitos de hoje é o `nucleo`). */
export type HintId = 'nucleo' | 'remedios';

/** Vizinhos de Corpo e mente: o widget novo entra logo depois do último deles. */
const NEAR = ['rotina', 'saude', 'sono'];

/** Marcou algum hábito (fora do automático) nos últimos 7 dias, hoje incluído? */
export function usesHabits(d: AppData, today: string): boolean {
  const from = addDays(today, -6);
  return d.habits.some((h) => h.kind !== 'abandonar' && !isArchived(h, today) && !isAuto(h, today) && h.checks.some((c) => c >= from && c <= today));
}

/** O que sugerir agora, na ordem do cartão. */
export function widgetHints(d: AppData, today: string): HintId[] {
  const s = d.settings;
  const out: HintId[] = [];
  // Hábitos: só para quem está no "Aviso" de fábrica. Quem desligou, ou já pôs como widget, escolheu.
  if (modeOf(s.notices.modes, 'habitos') === 'aviso' && usesHabits(d, today)) out.push('nucleo');
  const hasMedsWidget = s.sideCards.includes('remedios') || inGrid(homeGrid(s.homeGrid, s.cards[HOME_SCREEN]), 'remedios');
  if (!hasMedsWidget && hasMeds(d, today)) out.push('remedios');
  return out.filter((id) => !s.widgetHints.includes(id));
}

const answered = (list: string[], ids: string[]) => [...new Set([...list, ...ids])];

/** "Agora não": estes não são sugeridos de novo. */
export function skipHints(d: AppData, ids: HintId[]): AppData {
  return { ...d, settings: { ...d.settings, widgetHints: answered(d.settings.widgetHints, ids) } };
}

function place(grid: WSlot[], id: HintId): WSlot[] {
  const own = grid.find((s) => s.widgets.includes(id));
  // Numa pilha com outros widgets, fica onde a pessoa montou.
  if (own && own.widgets.length > 1) return grid;
  const at = grid.reduce((last, s, i) => (s.widgets.some((w) => NEAR.includes(w)) ? i + 1 : last), 0);
  return addWidget(grid, id, 'M', at);
}

/** "Pôr no Início": entra perto dos outros de Corpo e mente; os hábitos seguem também no sino ("Os dois"). */
export function acceptHint(d: AppData, id: HintId): AppData {
  const s = d.settings;
  return skipHints(
    {
      ...d,
      settings: {
        ...s,
        homeGrid: place(homeGrid(s.homeGrid, s.cards[HOME_SCREEN]), id),
        notices: id === 'nucleo' ? { ...s.notices, modes: setMode(s.notices.modes, 'habitos', 'ambos') } : s.notices,
      },
    },
    [id],
  );
}

/** Desfazer: volta a grade, a escolha do sino e a sugestão ao que eram em `before`. */
export function undoHint(d: AppData, before: AppData['settings']): AppData {
  return {
    ...d,
    settings: { ...d.settings, homeGrid: before.homeGrid, widgetHints: before.widgetHints, notices: { ...d.settings.notices, modes: before.notices.modes } },
  };
}
