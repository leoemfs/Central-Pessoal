/**
 * C33 parte 2: módulos trancados com o PIN. Regra pura, sem interface.
 * O Início, a Busca, o sino, a Agenda e o Próximos leem uma cópia dos dados sem o que é dos módulos trancados.
 * A cópia é só para mostrar: gravar continua sendo `update((d) => …)`, que recebe sempre os dados inteiros.
 */
import { emptyData } from './data.ts';
import { HOME_CARDS } from './homeCards.ts';
import { isListWidget } from './listWidgets.ts';
import { moduleOf } from './setup.ts';
import type { AppData } from './types.ts';

/** O que é de cada módulo (o que não está aqui, como categorias e lojas, não mostra nada pessoal sozinho). */
const OWNED: Record<string, (keyof AppData)[]> = {
  financas: ['expenses', 'series', 'cards', 'vouchers', 'accounts', 'transfers', 'incomes', 'incomeSeries', 'boxes', 'desafios', 'budgets'],
  diario: ['journal', 'moods', 'specialDates'],
  agenda: ['events', 'eventSeries', 'tasks'],
  nucleo: ['habits', 'sessions', 'workoutPlans', 'health', 'rotinas', 'lastLoads'],
  estudos: ['study'],
  carreira: ['career'],
  objetivos: ['bigGoals'],
  arquivo: ['notes', 'lists', 'products', 'variants', 'prices', 'purchases'],
  pessoas: ['people'],
  crescer: ['crescer'],
  eventos: ['metamorfoses', 'eventos'],
  destravar: ['destravar'],
};

/** Telas em que a cópia sem os trancados vale (as outras são do próprio módulo, que pede o PIN para abrir). */
export const FILTERED = new Set(['inicio', 'agenda', 'proximos', 'tarefas']);

/** Módulo de um endereço para o PIN. Tarefas é da Agenda. */
export const pinModuleOf = (path: string): string | null => (path.split('/')[0] === 'tarefas' ? 'agenda' : moduleOf(path));

/**
 * O endereço pede o PIN? Devolve o módulo trancado, ou 'backup': o arquivo de backup leva tudo,
 * então também espera o PIN enquanto houver módulo trancado.
 */
export function gateOf(locked: string[], path: string, sub: string): string | null {
  if (!locked.length) return null;
  if (path === 'ajustes') return sub.split('/')[0] === 'backup' ? 'backup' : null;
  const m = pinModuleOf(path);
  return m && locked.includes(m) ? m : null;
}

/** E90: ficam no Início mesmo trancados, porque o próprio widget esconde o que já foi registrado (Humor do dia: só os rostos). */
const STAYS = new Set(['humor']);

/** O cartão do Início some, por ser de um módulo trancado? */
export function cardLocked(locked: string[], id: string): boolean {
  if (!locked.length || STAYS.has(id)) return false;
  const mod = isListWidget(id) ? 'arquivo' : HOME_CARDS.find((c) => c.id === id)?.mod;
  return !!mod && locked.includes(mod);
}

/** Cópia dos dados sem o conteúdo dos módulos trancados (nem as cópias dele na Agenda). */
export function hideLocked(d: AppData, locked: string[]): AppData {
  if (!locked.length) return d;
  const empty = emptyData();
  const out: AppData = { ...d, settings: { ...d.settings, hiddenModules: [...new Set([...d.settings.hiddenModules, ...locked])] } };
  const clear = <K extends keyof AppData>(k: K) => void (out[k] = empty[k]);
  for (const m of locked) OWNED[m]?.forEach(clear);
  // Reunião (Carreira), consulta (Corpo e mente), aniversário (Pessoas)…: o compromisso some junto com o módulo de origem.
  const mine = (x: { origin?: string }) => {
    const m = x.origin ? pinModuleOf(x.origin) : null;
    return !m || !locked.includes(m);
  };
  out.events = out.events.filter(mine);
  out.tasks = out.tasks.filter(mine);
  // "Agora só isso" guarda o texto da tarefa: sem a tarefa à vista, sai também.
  const now = out.destravar.now;
  if (now?.taskId && !out.tasks.some((t) => t.id === now.taskId)) out.destravar = { ...out.destravar, now: null };
  return out;
}
