/**
 * E111: ajustes por aparelho, em dois grupos: **Celular e tablet** (dedo) e **Computador** (mouse).
 *
 * - Os campos de sempre (`theme`, `homeGrid`…) são os do celular e tablet: um aparelho ainda na versão antiga continua lendo e gravando neles.
 * - Os do computador ficam ao lado, em `settings.pc…`, cada um com a sua data na sincronização.
 * - As telas não sabem disso: a loja entrega os dados já "vistos" pelo grupo (`verNoGrupo`) e guarda de volta no lugar certo (`guardarDoGrupo`).
 *
 * Campo `pc…` que falta (backup antigo, ou aparelho na versão antiga, que não conhece o campo e o tira da nuvem) = ainda não separado:
 * `separar` copia o valor que está valendo, sem data: a cópia nunca vence uma escolha feita de verdade em outro computador.
 */
import type { AppData, Settings } from './types.ts';
import type { CardLayout } from './cardLayout.ts';
import { HOME_SCREEN, homeGrid } from './homeCards.ts';
import { homeCardOn } from './widgets.ts';
import { removeWidget } from './widgetGrid.ts';

/** Ajuste de sempre → o do computador. */
export const PC_FIELDS = {
  theme: 'pcTheme',
  frostedGlass: 'pcFrostedGlass',
  glassMode: 'pcGlassMode',
  asList: 'pcAsList',
  asGrid: 'pcAsGrid',
  notesView: 'pcNotesView',
  practiceView: 'pcPracticeView',
  practiceSound: 'pcPracticeSound',
  homeGrid: 'pcHomeGrid',
  widgetHints: 'pcWidgetHints',
} as const satisfies Partial<Record<keyof Settings, keyof Settings>>;
type Base = keyof typeof PC_FIELDS;
const PAIRS = Object.entries(PC_FIELDS) as [Base, (typeof PC_FIELDS)[Base]][];

/** Todos os campos do computador, com o de onde cada um sai (`pcInicio` = os convites e a ordem antiga do Início, em `cards.inicio`). */
export const PC_SOURCES: [string, string][] = [...PAIRS.map(([base, pc]): [string, string] => [pc, base]), ['pcInicio', 'cards']];

type Rec = Record<string, unknown>;
const EMPTY: CardLayout = { order: [], hidden: [] };
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/** Põe (ou tira) os cartões do Início sem mudar a ordem das outras telas. */
function withInicio(cards: Settings['cards'], inicio: CardLayout | undefined): Settings['cards'] {
  const next = { ...cards };
  if (inicio) next[HOME_SCREEN] = inicio;
  else delete next[HOME_SCREEN];
  return next;
}

/** Completa o que ainda não foi separado: o computador começa igual ao que está valendo. Nada a fazer: devolve o mesmo `d`. */
export function separar(d: AppData): AppData {
  const s = d.settings as unknown as Rec;
  const missing = PC_SOURCES.filter(([pc]) => s[pc] === undefined);
  if (!missing.length) return d;
  const settings: Rec = { ...s };
  const stamps = { ...d.stamps };
  for (const [pc, base] of missing) {
    settings[pc] = pc === 'pcInicio' ? d.settings.cards[HOME_SCREEN] ?? EMPTY : s[base];
    delete stamps[`@settings.${pc}`];
  }
  return { ...d, settings: settings as unknown as Settings, stamps };
}

const seenSettings = new WeakMap<Settings, Settings>();
const seenData = new WeakMap<AppData, AppData>();

/** Os dados como este grupo os vê. Os mesmos dados dão sempre o mesmo objeto (as telas não redesenham à toa). */
export function verNoGrupo(d: AppData, pc: boolean): AppData {
  if (!pc) return d;
  const ready = seenData.get(d);
  if (ready) return ready;
  let settings = seenSettings.get(d.settings);
  if (!settings) {
    const s = d.settings as unknown as Rec;
    const out: Rec = { ...s };
    for (const [base, k] of PAIRS) if (s[k] !== undefined) out[base] = s[k];
    if (d.settings.pcInicio) out.cards = withInicio(d.settings.cards, d.settings.pcInicio);
    settings = out as unknown as Settings;
    seenSettings.set(d.settings, settings);
  }
  const view = { ...d, settings };
  seenData.set(d, view);
  return view;
}

/**
 * Guarda no lugar certo o que uma tela mudou. `raw`: os dados inteiros; `next`: o que saiu de `verNoGrupo(raw, pc)` depois da mudança.
 * `both`: vale para os dois grupos (a montagem do app na primeira vez).
 */
export function guardarDoGrupo(raw: AppData, next: AppData, pc: boolean, both = false): AppData {
  const view = verNoGrupo(raw, pc);
  if (next === view) return raw;
  if (next.settings === view.settings) return next.settings === raw.settings ? next : { ...next, settings: raw.settings };
  const was = raw.settings as unknown as Rec;
  const seen = view.settings as unknown as Rec;
  const now = next.settings as unknown as Rec;
  const out: Rec = { ...now };
  for (const [base, k] of PAIRS) {
    const changed = !same(seen[base], now[base]);
    if (pc) {
      out[k] = now[base];
      out[base] = changed && both ? now[base] : was[base];
    } else if (changed && both) out[k] = now[base];
  }
  const inicio = next.settings.cards[HOME_SCREEN];
  const changed = !same(view.settings.cards[HOME_SCREEN], inicio);
  if (pc) {
    out.pcInicio = inicio ?? EMPTY;
    if (!(changed && both)) out.cards = next.settings.cards === view.settings.cards ? raw.settings.cards : withInicio(next.settings.cards, raw.settings.cards[HOME_SCREEN]);
  } else if (changed && both) out.pcInicio = inicio ?? EMPTY;
  const settings = out as unknown as Settings;
  if (!both) keepOtherHome(raw.settings, settings, pc);
  return { ...next, settings };
}

/**
 * Aceitar um widget num grupo também liga o tipo dele em "Avisos e widgets", que vale para todos.
 * Se ele estava na grade do outro grupo, escondido por essa escolha, sai de lá: senão apareceria sem ninguém pedir.
 */
function keepOtherHome(was: Settings, now: Settings, pc: boolean): void {
  const mine = pc ? 'pcHomeGrid' : 'homeGrid';
  if (same(was[mine], now[mine]) || same(was.notices.modes, now.notices.modes)) return;
  const other = homeGrid(pc ? now.homeGrid : now.pcHomeGrid, pc ? now.cards[HOME_SCREEN] : now.pcInicio);
  const woke = other.flatMap((s) => s.widgets).filter((id) => !homeCardOn(was.notices.modes, id) && homeCardOn(now.notices.modes, id));
  if (woke.length) now[pc ? 'homeGrid' : 'pcHomeGrid'] = woke.reduce(removeWidget, other);
}
