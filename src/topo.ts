/** E114: abas do módulo e, em algumas, telas de dentro (um nível só). Contas puras do topo (`Topo.tsx`). */
export interface TelaDoTopo {
  value: string;
  label: string;
}
export interface AbaDoTopo extends TelaDoTopo {
  /** De 2 a 4 telas de dentro; a primeira abre sozinha. */
  dentro?: TelaDoTopo[];
}
export interface Parada {
  aba: string;
  tela: string | null;
}

/** Todas as telas do módulo, na ordem em que o dedo passa por elas. */
export const paradas = (abas: AbaDoTopo[]): Parada[] => abas.flatMap((a): Parada[] => (a.dentro?.length ? a.dentro.map((t) => ({ aba: a.value, tela: t.value })) : [{ aba: a.value, tela: null }]));

/** Deslizar: a tela do lado (telas de dentro primeiro, depois a aba seguinte). Nas pontas do módulo, null. */
export function vizinha(abas: AbaDoTopo[], aba: string, tela: string | null, lado: 1 | -1): Parada | null {
  const todas = paradas(abas);
  const i = todas.findIndex((p) => p.aba === aba && (p.tela === null || p.tela === tela));
  return i < 0 ? null : (todas[i + lado] ?? null);
}

/**
 * Para onde a lista rola ao trocar de tela. `guardada`: onde ela tinha parado; `some`: a altura do que o topo esconde.
 * Com o topo recolhido, a primeira visita começa no alto da lista sem reabrir o topo.
 */
export const alturaAoTrocar = (guardada: number | undefined, recolhido: boolean, some: number): number => Math.max(guardada ?? 0, recolhido ? some : 0);
