/**
 * E94: começo leve para quem é novo. Regras puras, usadas só na primeira abertura (e no convite da Jornada depois).
 * - Módulos: os 6 essenciais (`ESSENCIAIS` em setup.ts) à vista; os outros em Guardados.
 * - Início: 6 widgets; os outros entram pelo "+ Adicionar widget".
 * - `startedAt`: quando este começo foi montado. Na sincronização, o começo mais antigo vale (ver `mergeData`),
 *   para o aparelho novo de quem já usa não esconder os módulos da conta.
 * Quem já usa o app não passa por aqui.
 */
import type { AppData } from './types.ts';
import { HOME_WIDGETS } from './homeCards.ts';
import { ESSENCIAIS, hiddenFrom, visibleFrom } from './setup.ts';
import { slot, type WSlot } from './widgetGrid.ts';
import { setMode } from './widgets.ts';

/** Widgets do Início de quem é novo, na ordem (Hábitos de hoje é o `nucleo`; Semana · Mês é o `agenda`). */
export const START_WIDGETS = ['dia', 'humor', 'agenda', 'nucleo', 'contas', 'tarefas'];
/** Destes, os que de fábrica são só aviso: entram como "Os dois" (Início e sino). */
const START_BOTH = ['habitos', 'contas', 'tarefas'];

/** Só entram os widgets de módulos à vista (quem desligou Finanças na entrevista não recebe Contas a vencer). */
const startGrid = (visible: string[]): WSlot[] =>
  START_WIDGETS.flatMap((id) => {
    const w = HOME_WIDGETS.find((x) => x.id === id);
    return w && (!w.mod || visible.includes(w.mod)) ? [slot(id, w.size ?? 'M')] : [];
  });

/** Monta o começo leve: módulos à vista (de fábrica, os essenciais) e o Início com poucos widgets. */
export function lightStart(d: AppData, visible: string[] = ESSENCIAIS, now: string = new Date().toISOString()): AppData {
  const s = d.settings;
  // Quem apagou tudo e recomeçou continua sendo a mesma conta: o começo não ganha data nova.
  const again = Boolean(d.stamps['@settings.setup']);
  return {
    ...d,
    settings: {
      ...s,
      hiddenModules: hiddenFrom(visible),
      homeGrid: startGrid(visible),
      notices: { ...s.notices, modes: START_BOTH.reduce((m, id) => setMode(m, id, 'ambos'), s.notices.modes) },
      startedAt: again ? s.startedAt : now,
      setup: 'feito',
    },
  };
}

/** Convite da Jornada no Início: já dá para liberar, está em Guardados e a pessoa ainda não respondeu. */
export function journeyInviteOn(s: AppData['settings']): boolean {
  return s.journeyUnlockedAt !== null && s.journeyChoice === null && s.journeyWanted === null && s.hiddenModules.includes('jornada');
}

/** Liga a Jornada: volta à vista e, já liberada, começa ligada. */
export function turnOnJourney(d: AppData): AppData {
  const s = d.settings;
  return {
    ...d,
    settings: { ...s, hiddenModules: hiddenFrom([...visibleFrom(s.hiddenModules), 'jornada']), journeyWanted: true, journeyChoice: s.journeyUnlockedAt ? 'quero' : s.journeyChoice },
  };
}
