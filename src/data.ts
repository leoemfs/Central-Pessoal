import { PC_SOURCES } from './aparelho.ts';
import { BEFORE_NEWS, LATEST } from './novidades.ts';
import type { AccountTransfer, AppData, Category, DayPeriod, Expense, Habit, HabitKind, Income, PracticeSession, RitualAnswer } from './types.ts';
import { defaultWalkPrefs, normalizeWalkPrefs } from './walk.ts';
import { normalizeRoute } from './gps.ts';
import { DEFAULT_SIDE_CARDS, normalizeSideCards } from './cardLayout.ts';
import { DEFAULT_SIDE_SHORTCUTS, normalizeShortcuts } from './moduleBar.ts';
import { stableId, toISO, uid, todayISO } from './utils.ts';
import { normalizeAgendaView, normalizeModes } from './widgets.ts';
import { autoSpans, healthLinked, suggestAttributes } from './habits.ts';
import { emptyProfile, moveProfileGoals, normalizeProfile } from './profile.ts';
import { normalizeBox } from './boxes.ts';
import { normalizeDesafio } from './desafios.ts';
import { MOOD_TAGS, normalizeMoods } from './mood.ts';
import { normalizeVoucher } from './vouchers.ts';
import { normalizeAccount, normalizeTransfer } from './accounts.ts';
import { normalizeAccent } from './theme.ts';
import { DEFAULT_FAVORITES, normalizeFavorites, normalizeModuleTools } from './moduleBar.ts';
import { normalizeLayouts } from './cardLayout.ts';
import { normalizeGrid } from './widgetGrid.ts';
import { DEFAULT_WEATHER, normalizeWeather } from './tempo.ts';
import { rotinaIntoGrid, rotinaIntoLayout, sonoIntoGrid, tempoIntoGrid, tempoIntoLayout } from './homeCards.ts';
import { DEFAULT_LIST_CATEGORIES, linkMarketItems, normalizeListData } from './lists.ts';
import { emptyStudy, normalizeStudy } from './estudos.ts';
import { defaultJourneyState, normalizeJourney } from './jornada/rules.ts';
import { emptyCareer, normalizeCareer } from './carreira.ts';
import { emptyHealth, normalizeHealth } from './saude.ts';
import { defaultRotinas, normalizeRotinas } from './rotinas.ts';
import { freeOutOfLayout, normalizeFreeDay, normalizeFreeOn } from './diaLivre.ts';
import { DEFAULT_RHYTHM, MODULES, normalizeRhythm, SETUP_AREAS } from './setup.ts';
import { cleanNames, DEFAULT_NOTE_TAGS, fixTagNames, joinTags } from './noteTags.ts';
import { DEFAULT_CHALLENGES, normalizeChallenges } from './metaDesafios.ts';
import { normalizeMetamorfoses } from './metamorfose.ts';
import { eventoModelId, normalizeEventos, syncEventoModel } from './eventos.ts';
import { normalizeBigGoals, withMetaGoals } from './grandes.ts';
import { normalizePeople } from './pessoas.ts';
import { emptyCrescer, normalizeCrescer } from './crescer.ts';
import { normalizeSpecialDates } from './memorias.ts';
import { normalizePlans } from './fichas.ts';
import { defaultToques, normalizeToques } from './toques.ts';
import { defaultDestravar, normalizeDestravar } from './destravar.ts';
import { fixCard, fixCategory, fixEvent, fixEventSeries, fixExpense, fixExpenseSeries, fixIncome, fixIncomeSeries, fixJournal, fixNote, fixTask, sanitizeList } from './sanitize.ts';

export const COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#94a3b8', '#eab308', '#ec4899', '#06b6d4'];
/** As 6 cores do cartão, como na referência visual. */
export const CARD_COLORS = ['#22c55e', '#3b82f6', '#8b5cf6', '#f97316', '#ef4444', '#94a3b8'];

export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Contas de casa', icon: 'home', color: '#3b82f6' },
  { name: 'Alimentação', icon: 'utensils', color: '#f97316' },
  { name: 'Transporte', icon: 'car', color: '#06b6d4' },
  { name: 'Saúde', icon: 'heart', color: '#ef4444' },
  { name: 'Educação', icon: 'book', color: '#8b5cf6' },
  { name: 'Lazer', icon: 'smile', color: '#ec4899' },
  { name: 'Streaming', icon: 'play', color: '#eab308' },
  { name: 'Compras', icon: 'bag', color: '#22c55e' },
  { name: 'Outros', icon: 'tag', color: '#94a3b8' },
];

export const DEFAULT_INCOME_SOURCES: Omit<Category, 'id'>[] = [
  { name: 'Salário', icon: 'briefcase', color: '#22c55e' },
  { name: 'Freelance', icon: 'bolt', color: '#3b82f6' },
  { name: 'Bônus', icon: 'gift', color: '#eab308' },
  { name: 'Vale-alimentação', icon: 'utensils', color: '#f97316' },
  { name: 'Investimentos', icon: 'coins', color: '#8b5cf6' },
  { name: 'Outros', icon: 'tag', color: '#94a3b8' },
];

export function emptyData(): AppData {
  return {
    version: 2,
    tasks: [],
    events: [],
    eventSeries: [],
    habits: [],
    notes: [],
    journal: [],
    expenses: [],
    series: [],
    cards: [],
    vouchers: [],
    accounts: [],
    transfers: [],
    categories: [],
    incomes: [],
    incomeSeries: [],
    incomeSources: [],
    settings: { theme: 'dark', accent: null, favorites: [...DEFAULT_FAVORITES], cards: {}, homeGrid: null, sonoWidget: true, rotinaWidget: true, widgetHints: [], barLayout: 'fixo', tapToFavorites: true, moduleTools: {}, barMode: 'dinamica', barShape: 'redondo', barReturn: 'meio', hideOnScroll: true, hideBarLabels: false, drawerView: 'misto', multiWindows: false, guias: false, iconColors: 'mono', iconStyle: 'classico', sideCards: [...DEFAULT_SIDE_CARDS], sideShortcuts: [...DEFAULT_SIDE_SHORTCUTS], menuCollapsed: false, sideCollapsed: false, sideFold: 'nenhuma', midPanel: 'avisos', nbIndexOff: false, frostedGlass: false, glassMode: 'fosco', practiceSound: 'voz', walkPrefs: defaultWalkPrefs(), menuTipSeen: false, enxuto2: 'ok', evolucao: 'ok', tempoEventos: 'ok', listasNotas: 'ok', newsSeen: LATEST, guidesSeen: [], guidesOff: [], iconSize: 'm', seededCategories: false, seededIncomeSources: false, lastBackupAt: null, activeDays: [], visitDays: [], journeyUnlockedAt: null, journeyChoice: null, journeyCard: true, specialEvents: true, hiddenModules: [], setup: 'novo', startedAt: null, tutorialSeen: false, setupAreas: [], journeyWanted: null, journalRhythm: { ...DEFAULT_RHYTHM }, journalOrder: 'recentes', billsOrder: 'cedo', notesView: 'grade', practiceView: 'grade', asList: [], asGrid: [], journalMemoHiddenOn: '', freeDayOn: false, freeCardHiddenOn: '', freeUsedAt: 0, noteTags: [...DEFAULT_NOTE_TAGS], moodTags: [], moodPinned: [...MOOD_TAGS], googleCalendar: { on: false, events: true, bills: true, tasks: true, meds: true, calendarId: null, tasksList: null }, notices: { dismissed: {}, snoozed: {}, tipSeen: false, modes: {}, agendaView: 'semana', toques: defaultToques() }, weather: { ...DEFAULT_WEATHER }, lastQuickList: null },
    profile: emptyProfile('novo'),
    boxes: [],
    desafios: [],
    moods: {},
    budgets: {},
    listCategories: DEFAULT_LIST_CATEGORIES.map((c) => ({ ...c })),
    lists: [],
    products: [],
    variants: [],
    stores: [],
    prices: [],
    purchases: [],
    sessions: [],
    study: emptyStudy(),
    career: emptyCareer(),
    lastLoads: {},
    journey: defaultJourneyState(),
    health: emptyHealth(),
    rotinas: defaultRotinas([]),
    freeDay: null,
    metamorfoses: [],
    metaChallenges: DEFAULT_CHALLENGES.map((c) => ({ ...c })),
    eventos: [],
    bigGoals: [],
    crescer: emptyCrescer(),
    people: [],
    destravar: defaultDestravar(),
    specialDates: [],
    workoutPlans: [],
    workoutGoal: 3,
    exerciseVideos: {},
    deleted: {},
    stamps: {},
    legacy: {},
  };
}

/** Cria as categorias e fontes de receita padrão uma única vez (se o usuário apagar, não voltam). */
export function seedCategories(d: AppData): AppData {
  let next = d;
  if (!next.settings.seededCategories) {
    const existing = new Set(next.categories.map((c) => c.name.toLowerCase()));
    const added = DEFAULT_CATEGORIES.filter((c) => !existing.has(c.name.toLowerCase())).map((c) => ({ ...c, id: stableId('categoria', c.name) }));
    next = { ...next, categories: [...next.categories, ...added], settings: { ...next.settings, seededCategories: true } };
  }
  if (!next.settings.seededIncomeSources) {
    const existing = new Set(next.incomeSources.map((c) => c.name.toLowerCase()));
    const added = DEFAULT_INCOME_SOURCES.filter((c) => !existing.has(c.name.toLowerCase())).map((c) => ({ ...c, id: stableId('fonte', c.name) }));
    next = { ...next, incomeSources: [...next.incomeSources, ...added], settings: { ...next.settings, seededIncomeSources: true } };
  }
  return next;
}

type Rec = Record<string, unknown>;
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((i): i is string => typeof i === 'string') : []);
const isRec = (x: unknown): x is Rec => typeof x === 'object' && x !== null && !Array.isArray(x);
/** Mapa de texto → texto (ex.: exclusões e datas de alteração); ignora o que não for texto. */
const strMap = (x: unknown): Record<string, string> =>
  isRec(x) ? Object.fromEntries(Object.entries(x).filter((e): e is [string, string] => typeof e[1] === 'string')) : {};
/** N9.5: padrão desligado; com tudo marcado para quando ligar. */
/** E69: avisos dispensados e adiados (só textos). */
function normalizeNotices(x: unknown): AppData['settings']['notices'] {
  const r = isRec(x) ? x : {};
  const strMap = (v: unknown) => {
    const o: Record<string, string> = {};
    if (isRec(v)) for (const [k, s] of Object.entries(v)) if (typeof s === 'string') o[k] = s;
    return o;
  };
  return { dismissed: strMap(r.dismissed), snoozed: strMap(r.snoozed), tipSeen: r.tipSeen === true, modes: normalizeModes(r.modes), agendaView: normalizeAgendaView(r.agendaView), toques: normalizeToques(r.toques) };
}

function normalizeGoogleCalendar(x: unknown): AppData['settings']['googleCalendar'] {
  const r = isRec(x) ? x : {};
  return { on: r.on === true, events: r.events !== false, bills: r.bills !== false, tasks: r.tasks !== false, meds: r.meds !== false, calendarId: typeof r.calendarId === 'string' && r.calendarId ? r.calendarId : null, tasksList: typeof r.tasksList === 'string' && r.tasksList ? r.tasksList : null };
}
function list<T>(x: unknown): T[] {
  return Array.isArray(x) ? (x.filter((i) => isRec(i) && typeof i.id === 'string') as T[]) : [];
}

/** Junta os registros separados agora com os que já estavam guardados (até 200 por coleção). */
function mergeDiscarded(prev: unknown, now: Record<string, unknown[]>): Record<string, unknown[]> {
  const out: Record<string, unknown[]> = isRec(prev) ? Object.fromEntries(Object.entries(prev).filter((e): e is [string, unknown[]] => Array.isArray(e[1]))) : {};
  for (const [k, items] of Object.entries(now)) out[k] = [...(out[k] ?? []), ...items].slice(-200);
  return out;
}

/** Quantos registros com defeito estão guardados à parte (para avisar em Configurações). */
export function discardedCount(d: AppData): number {
  const x = d.legacy.descartados;
  return isRec(x) ? Object.values(x).reduce<number>((n, v) => n + (Array.isArray(v) ? v.length : 0), 0) : 0;
}

/** Aceita dados da versão 1 (protótipo) ou 2, de armazenamento ou de backup. */
/** PE2: Saúde entrou em Corpo e mente (`nucleo`). Na migração, se a Saúde estava à vista, Corpo e mente fica à vista. */
/** PE2 Evolução: Você entrou em Evolução (`objetivos`). Na migração, se o Você estava à vista, Evolução fica à vista. */
/** E85: Listas entrou em Notas (`arquivo`). Na migração, se Listas estava à vista, Notas fica à vista. */
export function mergeHidden(hidden: string[], migrating: boolean, migratingEvo = false, eventsOff = false, migratingListas = false): string[] {
  let out = hidden.filter((id) => id !== 'saude' && id !== 'voce' && id !== 'tempo' && id !== 'listas');
  if (migratingListas && out.includes('arquivo') && !hidden.includes('listas')) out = out.filter((id) => id !== 'arquivo');
  // PE2 Tempo e Eventos: quem tinha "Eventos especiais" desligado fica com o módulo Eventos guardado.
  if (eventsOff && !out.includes('eventos')) out = [...out, 'eventos'];
  if (migrating && out.includes('nucleo') && !hidden.includes('saude')) out = out.filter((id) => id !== 'nucleo');
  if (migratingEvo && out.includes('objetivos') && !hidden.includes('voce')) out = out.filter((id) => id !== 'objetivos');
  return out;
}

/** E81 Saúde: o Sono entra ao lado da Água uma vez só (`sonoWidget` marca que já entrou). */
const sonoOnce = (g: ReturnType<typeof normalizeGrid>, done: boolean) => (done ? g : sonoIntoGrid(g));

const fixHints = (x: unknown) => strings(x).filter((i) => i === 'nucleo' || i === 'remedios');
const fixAsList = (x: unknown) => (['metas', 'pessoas', 'notebooks'] as const).filter((i) => strings(x).includes(i));
const fixAsGrid = (x: unknown) => (['contas', 'cartoes', 'caixinhas', 'listas', 'grandes', 'ciclos', 'vagas'] as const).filter((i) => strings(x).includes(i));

/** E111: os ajustes do computador. O que falta fica faltando de propósito: `separar` (aparelho.ts) completa com o que está valendo. */
function normalizePc(s: Record<string, unknown>): Partial<AppData['settings']> {
  const out: Partial<AppData['settings']> = {};
  if (s.pcTheme !== undefined) out.pcTheme = s.pcTheme === 'light' || s.pcTheme === 'system' ? s.pcTheme : 'dark';
  if (s.pcFrostedGlass !== undefined) out.pcFrostedGlass = s.pcFrostedGlass === true;
  if (s.pcGlassMode !== undefined) out.pcGlassMode = s.pcGlassMode === 'vidro' ? 'vidro' : 'fosco';
  if (s.pcAsList !== undefined) out.pcAsList = fixAsList(s.pcAsList);
  if (s.pcAsGrid !== undefined) out.pcAsGrid = fixAsGrid(s.pcAsGrid);
  if (s.pcNotesView !== undefined) out.pcNotesView = s.pcNotesView === 'lista' ? 'lista' : 'grade';
  if (s.pcPracticeView !== undefined) out.pcPracticeView = s.pcPracticeView === 'lista' ? 'lista' : 'grade';
  if (s.pcPracticeSound !== undefined) out.pcPracticeSound = s.pcPracticeSound === 'sino' || s.pcPracticeSound === 'silencio' ? s.pcPracticeSound : 'voz';
  if (s.pcHomeGrid !== undefined) out.pcHomeGrid = normalizeGrid(s.pcHomeGrid);
  if (s.pcWidgetHints !== undefined) out.pcWidgetHints = fixHints(s.pcWidgetHints);
  if (s.pcInicio !== undefined) out.pcInicio = normalizeLayouts({ inicio: s.pcInicio }).inicio ?? { order: [], hidden: [] };
  return out;
}

/** Um aparelho na versão antiga tira os campos do computador, mas deixa as datas: sem o campo, a data dele não vale. */
function pcStamps(stamps: Record<string, string>, s: Record<string, unknown>): Record<string, string> {
  for (const [pc] of PC_SOURCES) if (s[pc] === undefined) delete stamps[`@settings.${pc}`];
  return stamps;
}

export function normalize(raw: unknown): AppData {
  const r = isRec(raw) ? raw : {};
  const base = emptyData();
  const settings = isRec(r.settings) ? r.settings : {};
  // C3: cada registro é conferido; o que não tem conserto vai para `legacy.descartados` (não some).
  const now = new Date().toISOString();
  const discarded: Record<string, unknown[]> = {};
  const check = <T,>(key: string, fix: (x: Rec, now: string) => T | null): T[] => {
    const { ok, bad } = sanitizeList(list(r[key]), fix, now);
    if (bad.length) discarded[key] = bad;
    return ok;
  };
  const legacy = isRec(r.legacy) ? { ...r.legacy } : {};
  let d: AppData = {
    ...base,
    tasks: check('tasks', fixTask),
    events: check('events', fixEvent),
    eventSeries: check('eventSeries', fixEventSeries),
    habits: list<Record<string, unknown>>(r.habits).map(normalizeHabit),
    notes: check('notes', fixNote),
    journal: check('journal', fixJournal),
    expenses: check('expenses', fixExpense),
    series: check('series', fixExpenseSeries),
    cards: check('cards', fixCard),
    vouchers: list<Record<string, unknown>>(r.vouchers).map(normalizeVoucher),
    accounts: list<Record<string, unknown>>(r.accounts).filter((a) => typeof a.id === 'string').map(normalizeAccount),
    transfers: list<Record<string, unknown>>(r.transfers).map(normalizeTransfer).filter((t): t is AccountTransfer => t !== null),
    categories: check('categories', fixCategory),
    incomes: check('incomes', fixIncome),
    incomeSeries: check('incomeSeries', fixIncomeSeries),
    incomeSources: check('incomeSources', fixCategory),
    settings: {
      // Só a versão 2 tem tema escolhido pelo usuário; o protótipo começa no escuro.
      theme: r.version === 2 && (settings.theme === 'light' || settings.theme === 'system') ? settings.theme : 'dark',
      accent: normalizeAccent(settings.accent),
      favorites: normalizeFavorites(settings.favorites),
      // E64: o antigo "Mostrar no Início" da Jornada virou o cartão desligado no Início (um lugar só).
      // E81 (2D): a Rotina de agora deixou de ser fixa e entra em primeiro, uma vez.
      cards: rotinaIntoLayout(tempoIntoLayout(journeyCardOff(freeOutOfLayout(normalizeLayouts(settings.cards)), settings.journeyCard === false), settings.weather === undefined && !Array.isArray(settings.homeGrid)), settings.rotinaWidget === true),
      // N16: quem já usava o app ganha o widget Tempo no topo, uma vez (antes de existir o ajuste do Tempo).
      // E81 Saúde: o Sono entra logo depois da Água (o antigo cartão de Saúde), uma vez.
      homeGrid: rotinaIntoGrid(sonoOnce(settings.weather === undefined ? tempoIntoGrid(normalizeGrid(settings.homeGrid)) : normalizeGrid(settings.homeGrid), settings.sonoWidget === true), settings.rotinaWidget === true),
      ...normalizePc(settings),
      sonoWidget: true,
      rotinaWidget: true,
      widgetHints: fixHints(settings.widgetHints),
      barLayout: settings.barLayout === 'lado' || settings.barLayout === 'centro' ? settings.barLayout : 'fixo',
      tapToFavorites: settings.tapToFavorites !== false,
      moduleTools: normalizeModuleTools(settings.moduleTools),
      barMode: settings.barMode === 'fixa' ? 'fixa' : 'dinamica',
      barShape: settings.barShape === 'quase' ? 'quase' : 'redondo',
      barReturn: settings.barReturn === 'centro' ? 'centro' : 'meio',
      hideOnScroll: settings.hideOnScroll !== false,
      // O antigo "barLabels" (v0.60.1, desligado por padrão) é ignorado: agora o nome aparece para todos.
      hideBarLabels: settings.hideBarLabels === true,
      drawerView: settings.drawerView === 'grade' || settings.drawerView === 'lista' ? settings.drawerView : 'misto',
      multiWindows: settings.multiWindows === true,
      guias: settings.guias === true,
      // E33: o antigo "flat" (v0.75–0.77) vira Flat colorido.
      iconColors: settings.iconColors === 'cores' || settings.iconColors === 'flat' ? 'cores' : 'mono',
      iconStyle: settings.iconStyle === 'flat' || settings.iconColors === 'flat' ? 'flat' : 'classico',
      sideCards: normalizeSideCards(settings.sideCards),
      sideShortcuts: normalizeShortcuts(settings.sideShortcuts),
      menuCollapsed: settings.menuCollapsed === true,
      sideCollapsed: settings.sideCollapsed === true,
      // E106: o antigo "Expandir as Notificações" (noticesTall, E91) vira Sempre à vista recolhida.
      sideFold: settings.sideFold === 'nenhuma' || settings.sideFold === 'avisos' || settings.sideFold === 'cartoes' ? settings.sideFold : settings.noticesTall === true ? 'cartoes' : 'nenhuma',
      midPanel: settings.midPanel === 'menu' || settings.midPanel === 'nenhum' ? settings.midPanel : 'avisos',
      nbIndexOff: settings.nbIndexOff === true,
      frostedGlass: settings.frostedGlass === true,
      glassMode: settings.glassMode === 'vidro' ? 'vidro' : 'fosco',
      practiceSound: settings.practiceSound === 'sino' || settings.practiceSound === 'silencio' ? settings.practiceSound : 'voz',
      walkPrefs: normalizeWalkPrefs(settings.walkPrefs),
      menuTipSeen: settings.menuTipSeen === true,
      // PE2: quem já usava (dados sem o campo) vê o aviso único de Corpo e mente.
      enxuto2: settings.enxuto2 === 'ok' || (settings.enxuto2 !== 'aviso' && Object.keys(r).length === 0) ? 'ok' : 'aviso',
      // PE2 Evolução: quem já usava vê o aviso único de Evolução.
      evolucao: settings.evolucao === 'ok' || (settings.evolucao !== 'aviso' && Object.keys(r).length === 0) ? 'ok' : 'aviso',
      tempoEventos: settings.tempoEventos === 'ok' || (settings.tempoEventos !== 'aviso' && Object.keys(r).length === 0) ? 'ok' : 'aviso',
      // E85: quem já usava vê o aviso único de Listas em Notas.
      listasNotas: settings.listasNotas === 'ok' || (settings.listasNotas !== 'aviso' && Object.keys(r).length === 0) ? 'ok' : 'aviso',
      // Novidades: instalação nova já começa em dia; quem já usava vê o que mudou desde a v0.259.1.
      newsSeen: typeof settings.newsSeen === 'string' && settings.newsSeen ? settings.newsSeen : Object.keys(r).length === 0 ? LATEST : BEFORE_NEWS,
      guidesSeen: Array.isArray(settings.guidesSeen) ? settings.guidesSeen.filter((x: unknown): x is string => typeof x === 'string') : [],
      guidesOff: Array.isArray(settings.guidesOff) ? settings.guidesOff.filter((x: unknown): x is string => typeof x === 'string') : [],
      iconSize: settings.iconSize === 'p' || settings.iconSize === 'g' ? settings.iconSize : 'm',
      seededCategories: settings.seededCategories === true,
      seededIncomeSources: settings.seededIncomeSources === true,
      lastBackupAt: typeof settings.lastBackupAt === 'string' ? settings.lastBackupAt : null,
      activeDays: strings(settings.activeDays),
      visitDays: strings(settings.visitDays),
      journeyUnlockedAt: typeof settings.journeyUnlockedAt === 'string' ? settings.journeyUnlockedAt : null,
      journeyChoice: settings.journeyChoice === 'quero' || settings.journeyChoice === 'depois' ? settings.journeyChoice : null,
      journeyCard: true,
      // PE2: a chave virou o liga/desliga do módulo Eventos (`hiddenModules`); na migração ela volta a ligada.
      specialEvents: settings.specialEvents !== false || settings.tempoEventos === undefined,
      hiddenModules: mergeHidden(strings(settings.hiddenModules), settings.enxuto2 === undefined, settings.evolucao === undefined, settings.tempoEventos === undefined && settings.specialEvents === false, settings.listasNotas === undefined).filter((id, i, a) => MODULES.some((m) => m.id === id) && a.indexOf(id) === i).slice(0, MODULES.length - 3),
      // Quem já tinha dados recebe o convite no Início; instalação nova abre a montagem sozinha.
      setup: settings.setup === 'novo' || settings.setup === 'convite' || settings.setup === 'feito' ? settings.setup : Object.keys(r).length > 0 ? 'convite' : 'novo',
      tutorialSeen: settings.tutorialSeen === true,
      startedAt: typeof settings.startedAt === 'string' ? settings.startedAt : null,
      setupAreas: strings(settings.setupAreas).filter((id) => SETUP_AREAS.some((a) => a.id === id)),
      journeyWanted: typeof settings.journeyWanted === 'boolean' ? settings.journeyWanted : null,
      journalRhythm: normalizeRhythm(settings.journalRhythm),
      journalOrder: settings.journalOrder === 'antigos' ? 'antigos' : 'recentes',
      billsOrder: settings.billsOrder === 'tarde' ? 'tarde' : 'cedo',
      notesView: settings.notesView === 'lista' ? 'lista' : 'grade',
      practiceView: settings.practiceView === 'lista' ? 'lista' : 'grade',
      asList: fixAsList(settings.asList),
      asGrid: fixAsGrid(settings.asGrid),
      journalMemoHiddenOn: typeof settings.journalMemoHiddenOn === 'string' ? settings.journalMemoHiddenOn : '',
      freeDayOn: normalizeFreeOn(settings.freeDayOn, normalizeLayouts(settings.cards), Object.keys(r).length === 0),
      freeCardHiddenOn: typeof settings.freeCardHiddenOn === 'string' ? settings.freeCardHiddenOn : '',
      freeUsedAt: typeof settings.freeUsedAt === 'number' && settings.freeUsedAt > 0 ? settings.freeUsedAt : 0,
      noteTags: fixTagNames(settings),
      moodTags: cleanNames(settings.moodTags, []),
      moodPinned: cleanNames(settings.moodPinned, MOOD_TAGS),
      googleCalendar: normalizeGoogleCalendar(settings.googleCalendar),
      notices: normalizeNotices(settings.notices),
      weather: normalizeWeather(settings.weather),
      lastQuickList: typeof settings.lastQuickList === 'string' && settings.lastQuickList ? settings.lastQuickList : null,
    },
    // Quem já tinha dados (atualização ou backup) não vê a entrevista de surpresa.
    profile: normalizeProfile(r.profile, Object.keys(r).length > 0),
    boxes: list<Record<string, unknown>>(r.boxes).map(normalizeBox),
    desafios: list<Record<string, unknown>>(r.desafios).filter((x) => typeof x.id === 'string' && typeof x.boxId === 'string').map(normalizeDesafio),
    moods: normalizeMoods(r.moods),
    budgets: isRec(r.budgets) ? Object.fromEntries(Object.entries(r.budgets).filter((e): e is [string, number] => typeof e[1] === 'number' && e[1] > 0)) : {},
    ...normalizeListData(r),
    sessions: list<PracticeSession>(r.sessions).filter((x) => typeof x.date === 'string' && typeof x.type === 'string' && typeof x.minutes === 'number').map((x) => (x.route ? { ...x, route: normalizeRoute(x.route) } : x)),
    purchases: list<Record<string, unknown>>(r.purchases)
      .filter((p) => typeof p.id === 'string' && typeof p.date === 'string' && typeof p.total === 'number')
      .map((p) => ({ id: p.id as string, date: p.date as string, listId: String(p.listId ?? ''), listName: String(p.listName ?? ''), store: String(p.store ?? ''), total: p.total as number, items: typeof p.items === 'number' ? p.items : 0,
        lines: Array.isArray(p.lines) ? (p.lines as Record<string, unknown>[]).filter((x) => isRec(x) && typeof x.price === 'number').map((x) => ({ productId: typeof x.productId === 'string' ? x.productId : null, text: String(x.text ?? ''), price: x.price as number })) : [],
        expenseIds: Array.isArray(p.expenseIds) ? p.expenseIds.filter((x): x is string => typeof x === 'string') : [] })),
    study: normalizeStudy(r.study),
    career: normalizeCareer(r.career),
    journey: normalizeJourney(r.journey),
    health: normalizeHealth(r.health),
    rotinas: { models: [], week: [], overrides: {}, skipped: [], marks: {}, nights: {}, moves: {}, light: { since: '', anchors: [], off: false }, tips: [], made: {}, auto: {}, filled: {} },
    freeDay: normalizeFreeDay(r.freeDay),
    metamorfoses: normalizeMetamorfoses(r.metamorfoses),
    metaChallenges: normalizeChallenges(r.metaChallenges),
    eventos: normalizeEventos(r.eventos),
    bigGoals: normalizeBigGoals(r.bigGoals),
    crescer: normalizeCrescer(r.crescer),
    people: normalizePeople(r.people),
    destravar: normalizeDestravar(r.destravar),
    specialDates: normalizeSpecialDates(r.specialDates),
    lastLoads: isRec(r.lastLoads) ? Object.fromEntries(Object.entries(r.lastLoads).filter((e): e is [string, number] => typeof e[1] === 'number')) : {},
    workoutPlans: normalizePlans(r.workoutPlans),
    workoutGoal: typeof r.workoutGoal === 'number' && Number.isFinite(r.workoutGoal) ? Math.min(7, Math.max(1, Math.round(r.workoutGoal))) : 3,
    exerciseVideos: isRec(r.exerciseVideos) ? Object.fromEntries(Object.entries(r.exerciseVideos).filter((e): e is [string, string] => typeof e[1] === 'string' && e[1] !== '')) : {},
    deleted: strMap(r.deleted),
    stamps: pcStamps(strMap(r.stamps), settings),
    legacy: Object.keys(discarded).length ? { ...legacy, descartados: mergeDiscarded(legacy.descartados, discarded) } : legacy,
  };
  // M92: toda etiqueta usada está na lista (uma nota de outro aparelho pode trazer uma nova).
  const tags = joinTags(d.settings.noteTags, d.notes);
  d = { ...d, notes: tags.notes, settings: { ...d.settings, noteTags: tags.names } };
  // M76: os ligados à Água ou aos Remédios são marcados pela Saúde; não entram no automático.
  d = { ...d, habits: d.habits.map((h) => (h.auto.some((p) => p.to === null) && healthLinked(d, h.id) ? { ...h, auto: autoSpans(h.auto, false, todayISO()) } : h)) };
  // M54: rituais com horário viram blocos de "Todos os dias" na primeira vez (precisa dos hábitos já conferidos).
  d = { ...d, rotinas: normalizeRotinas(r.rotinas, d.habits) };
  // N21B.2: eventos de antes ganham o modelo de rotina das peças (só os que ainda não têm).
  for (const ev of d.eventos) if (!d.rotinas.models.some((m) => m.id === eventoModelId(ev.id))) d = syncEventoModel(d, ev.id);
  d = moveProfileGoals(linkMarketItems(seedCategories(d)));
  // N13 (2c): objetivos da proposta aceita da Metamorfose viram objetivos grandes (uma vez só).
  d = withMetaGoals(d);
  if (r.version !== 2 && Array.isArray(r.transactions)) d = migrateV1Transactions(d, r.transactions);
  return migrateLegacyIncomes(d);
}

/** Protótipo v1: despesas viram despesas avulsas já pagas; receitas ficam guardadas para quando houver tela. */
function migrateV1Transactions(d: AppData, txs: unknown[]): AppData {
  const categories = [...d.categories];
  const expenses: Expense[] = [];
  const receitas: unknown[] = [];
  for (const t of txs) {
    if (!isRec(t) || typeof t.amount !== 'number' || typeof t.date !== 'string') continue;
    if (t.type !== 'despesa') {
      receitas.push(t);
      continue;
    }
    const name = typeof t.category === 'string' && t.category.trim() ? t.category.trim() : 'Outros';
    let cat = categories.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (!cat) {
      cat = { id: uid(), name, icon: 'tag', color: '#94a3b8' };
      categories.push(cat);
    }
    const stamp = new Date().toISOString();
    expenses.push({
      id: typeof t.id === 'string' ? t.id : uid(),
      kind: 'avulsa',
      seriesId: null,
      installment: null,
      installments: null,
      description: typeof t.description === 'string' && t.description ? t.description : name,
      categoryId: cat.id,
      amount: t.amount,
      method: 'pix',
      cardId: null,
      dueDate: t.date,
      purchaseDate: null,
      invoiceMonth: null,
      paidAt: t.date,
      createdAt: stamp,
      updatedAt: stamp,
    });
  }
  return {
    ...d,
    categories,
    expenses: [...d.expenses, ...expenses],
    legacy: receitas.length ? { ...d.legacy, receitas } : d.legacy,
  };
}

const KINDS: HabitKind[] = ['ritual', 'construir', 'abandonar'];
const PERIODS: DayPeriod[] = ['manha', 'tarde', 'noite', 'livre'];

/** Completa hábitos antigos (só nome, cor e dias marcados) com os campos novos. */
export function normalizeHabit(h: Record<string, unknown>): Habit {
  const createdAt = typeof h.createdAt === 'string' ? h.createdAt : new Date().toISOString();
  const days = Array.isArray(h.days) ? h.days.filter((d): d is number => Number.isInteger(d) && d >= 0 && d <= 6) : [];
  return {
    id: h.id as string,
    name: typeof h.name === 'string' ? h.name : 'Sem nome',
    color: typeof h.color === 'string' ? h.color : '#22c55e',
    kind: KINDS.includes(h.kind as HabitKind) ? (h.kind as HabitKind) : 'construir',
    checks: strings(h.checks),
    days: Array.isArray(h.days) ? days : [0, 1, 2, 3, 4, 5, 6],
    period: PERIODS.includes(h.period as DayPeriod) ? (h.period as DayPeriod) : 'livre',
    time: typeof h.time === 'string' ? h.time : '',
    cue: typeof h.cue === 'string' ? h.cue : '',
    target: typeof h.target === 'number' && h.target > 0 ? h.target : 66,
    slips: strings(h.slips),
    startDate: typeof h.startDate === 'string' ? h.startDate : toISO(new Date(createdAt)),
    goal: typeof h.goal === 'number' && h.goal > 0 ? h.goal : null,
    unit: typeof h.unit === 'string' ? h.unit : '',
    step: typeof h.step === 'number' && h.step > 0 ? h.step : 1,
    amounts: isRec(h.amounts) ? Object.fromEntries(Object.entries(h.amounts).filter((e): e is [string, number] => typeof e[1] === 'number')) : {},
    // Hábitos de antes desta versão ganham os atributos sugeridos pelo nome.
    attrs: Array.isArray(h.attrs) ? strings(h.attrs) : suggestAttributes(typeof h.name === 'string' ? h.name : ''),
    link: typeof h.link === 'string' ? h.link : '',
    createdAt,
    pauses: Array.isArray(h.pauses)
      ? h.pauses
          .filter((x): x is Rec => isRec(x) && typeof x.from === 'string')
          .map((x) => ({ from: x.from as string, to: typeof x.to === 'string' ? x.to : null }))
      : [],
    archivedAt: typeof h.archivedAt === 'string' ? h.archivedAt : null,
    // M76: ritual de antes desta versão entra no automático a partir de hoje.
    auto: Array.isArray(h.auto)
      ? h.auto.filter((x): x is Rec => isRec(x) && typeof x.from === 'string').map((x) => ({ from: x.from as string, to: typeof x.to === 'string' ? x.to : null }))
      : h.kind === 'ritual' ? [{ from: todayISO(), to: null }] : [],
    autoChecks: Array.isArray(h.autoChecks)
      ? h.autoChecks
          .filter((x): x is Rec => isRec(x) && typeof x.week === 'string' && ['firme', 'falhei', 'perdi'].includes(x.answer as string))
          .map((x) => ({ week: x.week as string, answer: x.answer as RitualAnswer, at: typeof x.at === 'string' ? x.at : (x.week as string) }))
      : [],
    ...(isRec(h.daysFrom) && Object.keys(h.daysFrom).length
      ? { daysFrom: Object.fromEntries(Object.entries(h.daysFrom).filter((e): e is [string, string] => /^[0-6]$/.test(e[0]) && typeof e[1] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e[1]))) }
      : {}),
  };
}

/** Receitas do protótipo (guardadas em `legacy.receitas`) viram receitas recebidas na data. */
export function migrateLegacyIncomes(d: AppData): AppData {
  const old = d.legacy.receitas;
  if (!Array.isArray(old) || old.length === 0) return d;
  const sources = [...d.incomeSources];
  const incomes: Income[] = [];
  for (const t of old) {
    if (!isRec(t) || typeof t.amount !== 'number' || typeof t.date !== 'string') continue;
    const name = typeof t.category === 'string' && t.category.trim() ? t.category.trim() : 'Outros';
    let src = sources.find((c) => c.name.toLowerCase() === name.toLowerCase());
    if (!src) {
      src = { id: uid(), name, icon: 'tag', color: '#94a3b8' };
      sources.push(src);
    }
    const stamp = new Date().toISOString();
    incomes.push({
      id: typeof t.id === 'string' ? t.id : uid(),
      seriesId: null,
      installment: null,
      description: typeof t.description === 'string' && t.description ? t.description : name,
      sourceId: src.id,
      amount: t.amount,
      date: t.date,
      receivedAt: t.date,
      createdAt: stamp,
      updatedAt: stamp,
    });
  }
  const legacy = { ...d.legacy };
  delete legacy.receitas;
  return { ...d, incomeSources: sources, incomes: [...d.incomes, ...incomes], legacy };
}

/** E64: quem tinha desligado "Mostrar no Início" da Jornada fica com o cartão desligado no Início. */
function journeyCardOff(cards: ReturnType<typeof normalizeLayouts>, off: boolean): ReturnType<typeof normalizeLayouts> {
  if (!off) return cards;
  const home = cards.inicio ?? { order: [], hidden: [] };
  if (home.hidden.includes('jornada')) return cards;
  return { ...cards, inicio: { order: home.order, hidden: [...home.hidden, 'jornada'] } };
}
