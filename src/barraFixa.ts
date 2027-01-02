/**
 * E112: barra de baixo Fixa (os mesmos 3 favoritos em todas as telas) ou Dinâmica (a de sempre).
 * E114: na Fixa, cada módulo convertido tem até 4 abas no topo; aqui fica a lista delas. Uma aba é um endereço do app:
 * os endereços de antes (#/tarefas, #/proximos…) continuam valendo e abrem a aba certa.
 * Na Dinâmica nada disto vale: as telas seguem separadas, como sempre.
 */
import type { BarItem, ModuleBar } from './moduleBar.ts';

export interface AbaDoModulo {
  id: string;
  label: string;
  /** Endereço sem o "#/". */
  to: string;
}

/** Módulos já convertidos. Os outros, na Fixa, mostram os atalhos no ⋮ (`atalhosNoMenu`). */
export const ABAS: Record<string, AbaDoModulo[]> = {
  agenda: [
    { id: 'agenda', label: 'Calendário', to: 'agenda' },
    { id: 'tarefas', label: 'Tarefas', to: 'tarefas' },
    { id: 'proximos', label: 'Próximos', to: 'proximos' },
  ],
};

/** De que aba é este endereço? O que vem depois dela (ex.: tarefas/nova) é uma ação da própria aba. */
export function abaDaRota(rota: string): { modulo: string; aba: AbaDoModulo } | null {
  const r = rota.replace(/^#?\/?/, '');
  for (const [modulo, abas] of Object.entries(ABAS)) {
    const aba = abas.filter((a) => r === a.to || r.startsWith(`${a.to}/`)).sort((a, b) => b.to.length - a.to.length)[0];
    if (aba) return { modulo, aba };
  }
  return null;
}

/** Fixa, módulo ainda não convertido: as ferramentas dele (as do padrão e as escolhidas) vão para o ⋮. */
export function atalhosNoMenu(bar: ModuleBar, escolhidas: BarItem[], tela: string): BarItem[] {
  const todas = [bar.items[0], bar.items[2], ...escolhidas.filter((t) => t.id !== bar.items[1].id)];
  return todas.filter((t, i) => todas.findIndex((x) => x.id === t.id) === i && t.section !== tela);
}

// A navegação (router.ts) começa antes de os dados abrirem: a escolha fica também copiada no aparelho.
const KEY = 'central-pessoal:barra';
let fixa = false;
try {
  fixa = localStorage.getItem(KEY) === 'fixa';
} catch {
  /* sem armazenamento: Dinâmica até os dados abrirem */
}
export const barraFixa = (): boolean => fixa;
export function definirBarraFixa(on: boolean) {
  fixa = on;
  try {
    if (on) localStorage.setItem(KEY, 'fixa');
    else localStorage.removeItem(KEY);
  } catch {
    /* ignora */
  }
}
/** Módulo da aba deste endereço, só na Fixa (para a trilha do voltar). */
export const moduloDaAba = (rota: string): string | null => (fixa ? (abaDaRota(rota)?.modulo ?? null) : null);
