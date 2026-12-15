/**
 * E69 (parte 2): o que vai para o sino (aviso) e o que fica no Início (widget). Regra pura, sem interface.
 * Só o que PODE ser os dois entra na lista "Avisos e widgets" (Aviso · Widget · Os dois · Desligado).
 * E80 (15/12): "Os dois" deixa o cartão no Início e manda o aviso para o sino.
 * O que só pode ser aviso (confirmações, backup, sincronização) fica sempre no sino;
 * o que só pode ser widget sai e volta pelo Personalizar cartões (ou deslizando para a esquerda).
 */
import type { CalendarEvent } from './types.ts';
import type { NoticeKind } from './notices.ts';
import { addDays, daysInMonth, fromISO } from './utils.ts';

export type NoticeMode = 'aviso' | 'widget' | 'ambos' | 'off';
export type NoticeModes = Record<string, NoticeMode>;

export interface DualItem {
  id: string;
  label: string;
  /** O que mostra, numa linha. */
  hint: string;
  /** Tipos de aviso que esta escolha liga ou desliga no sino. */
  kinds: NoticeKind[];
  /** Cartões do Início que esta escolha liga ou desliga. */
  cards: string[];
  /** Módulo de que depende (guardado o módulo, some da lista). */
  mod: string;
  /** Escolha de fábrica (sem ela, Aviso). */
  def?: NoticeMode;
}

/** O que pode ser aviso ou widget. Todos começam como aviso (decisão de 08/12). */
export const DUAL: DualItem[] = [
  { id: 'contas', label: 'Contas a vencer', hint: 'Contas e faturas dos próximos 7 dias', kinds: ['conta'], cards: ['contas'], mod: 'financas' },
  { id: 'habitos', label: 'Hábitos de hoje', hint: 'Rituais e hábitos por fazer hoje', kinds: ['habito'], cards: ['nucleo'], mod: 'nucleo' },
  { id: 'tarefas', label: 'Tarefas', hint: 'Atrasadas, de hoje e dos próximos dias', kinds: ['tarefa'], cards: ['tarefas'], mod: 'agenda' },
  { id: 'compromissos', label: 'Compromissos', hint: 'De hoje e dos próximos dias', kinds: ['compromisso'], cards: ['compromissos'], mod: 'agenda' },
  { id: 'orcamento', label: 'Orçamento e vale', hint: 'Orçamento quase no fim e vale com saldo baixo', kinds: ['orcamento', 'vale'], cards: ['orcamento', 'vale'], mod: 'financas' },
  { id: 'aniversarios', label: 'Aniversários', hint: 'No dia e 3 dias antes; o widget mostra o próximo', kinds: ['aniversario'], cards: ['aniversario'], mod: 'pessoas', def: 'ambos' },
  { id: 'contatos', label: 'Faz tempo que não vê', hint: 'Quem passou do prazo de ver ou falar; o widget tem Vi hoje', kinds: ['contato'], cards: ['faztempo'], mod: 'pessoas', def: 'ambos' },
  { id: 'chuva', label: 'Hoje vai chover', hint: 'Aviso de chuva com o horário; o widget é o Tempo', kinds: ['tempo'], cards: ['tempo'], mod: 'tempo', def: 'ambos' },
  { id: 'revisao', label: 'Hora da revisão', hint: 'Domingo e segunda, a revisão da semana', kinds: ['revisao'], cards: ['revisao'], mod: 'objetivos' },
];

export const MODES: { value: NoticeMode; label: string }[] = [
  { value: 'aviso', label: 'Aviso' },
  { value: 'widget', label: 'Widget' },
  { value: 'ambos', label: 'Os dois' },
  { value: 'off', label: 'Desligado' },
];

/** Cartões antigos que agora só existem como aviso: saem do Início. */
export const NOTICE_ONLY_CARDS = ['backup', 'nuvem'];

export function modeOf(modes: NoticeModes | undefined, id: string): NoticeMode {
  return modes?.[id] ?? DUAL.find((x) => x.id === id)?.def ?? 'aviso';
}

/** O tipo de aviso vai para o sino? (Fora da lista: sempre.) */
export function noticeKindOn(modes: NoticeModes | undefined, kind: NoticeKind): boolean {
  const item = DUAL.find((x) => x.kinds.includes(kind));
  const m = item && modeOf(modes, item.id);
  return !item || m === 'aviso' || m === 'ambos';
}

/** O cartão pode aparecer no Início? (Os da lista, só como widget; os só-aviso, nunca.) */
export function homeCardOn(modes: NoticeModes | undefined, cardId: string): boolean {
  if (NOTICE_ONLY_CARDS.includes(cardId)) return false;
  const item = DUAL.find((x) => x.cards.includes(cardId));
  const m = item && modeOf(modes, item.id);
  return !item || m === 'widget' || m === 'ambos';
}

/** A lista "Avisos e widgets": só de módulos à vista. */
export function dualList(hiddenModules: string[]): DualItem[] {
  return DUAL.filter((x) => !hiddenModules.includes(x.mod));
}

/** Guarda a escolha (a de fábrica não precisa ficar guardada). */
export function setMode(modes: NoticeModes | undefined, id: string, mode: NoticeMode): NoticeModes {
  const next = { ...(modes ?? {}) };
  if (mode === (DUAL.find((x) => x.id === id)?.def ?? 'aviso')) delete next[id];
  else next[id] = mode;
  return next;
}

/** Lê do backup: só ids conhecidos e valores válidos. */
export function normalizeModes(raw: unknown): NoticeModes {
  const out: NoticeModes = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const item = DUAL.find((x) => x.id === k);
    if (item && (v === 'aviso' || v === 'widget' || v === 'ambos' || v === 'off') && v !== (item.def ?? 'aviso')) out[k] = v;
  }
  return out;
}

// ---------- Widget Agenda (Semana · Mês) ----------

export type AgendaView = 'semana' | 'mes';

export interface AgendaDay {
  date: string;
  /** Número de compromissos no dia. */
  count: number;
}

const countByDay = (events: CalendarEvent[]) => {
  const m = new Map<string, number>();
  for (const e of events) m.set(e.date, (m.get(e.date) ?? 0) + 1);
  return m;
};

/** Semana: 7 dias de domingo a sábado (como o calendário da Agenda), com o número de compromissos. */
export function agendaWeek(events: CalendarEvent[], today: string): AgendaDay[] {
  const by = countByDay(events);
  const sunday = addDays(today, -fromISO(today).getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(sunday, i);
    return { date, count: by.get(date) ?? 0 };
  });
}

/** Mês: semanas completas (domingo a sábado) do mês; dias de fora com `out`. */
export function agendaMonth(events: CalendarEvent[], month: string): (AgendaDay & { out: boolean })[] {
  const by = countByDay(events);
  const first = `${month}-01`;
  const offset = fromISO(first).getDay();
  const total = Math.ceil((offset + daysInMonth(month)) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const date = addDays(first, i - offset);
    return { date, count: by.get(date) ?? 0, out: date.slice(0, 7) !== month };
  });
}

/** Os próximos compromissos (de hoje em diante; os de hoje que já passaram ficam de fora). */
export function nextEvents(events: CalendarEvent[], today: string, hm: string, n = 2): CalendarEvent[] {
  return events
    .filter((e) => e.date > today || (e.date === today && (!e.time || e.time >= hm)))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '00:00').localeCompare(b.time || '00:00'))
    .slice(0, n);
}

/** Lê a escolha do widget Agenda (padrão: semana). */
export function normalizeAgendaView(raw: unknown): AgendaView {
  return raw === 'mes' ? 'mes' : 'semana';
}
