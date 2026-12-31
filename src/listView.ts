import type { PageAction } from './PageMenu';
import { useStore } from './store';
import type { GridScreen, ListScreen, Settings } from './types';

const START_AS_GRID: readonly string[] = ['metas', 'pessoas', 'notebooks'] satisfies ListScreen[];

/** Liga ou tira a tela da lista de escolhas, sem repetir. */
const flip = <T extends string>(list: T[], x: T): T[] => (list.includes(x) ? list.filter((i) => i !== x) : [...list, x]);

/**
 * E71 + E103: grade de 2 cartões por linha ou lista, por tela; `action` é a troca no menu ⋮ (id `vista`).
 * Metas, Pessoas e Notebooks começam em grade; as telas do E103 (Contas, Cartões, Caixinhas, Listas, Grandes, Ciclos e Vagas), em lista.
 * Em grade, o cartão mostra só o principal; o resto fica ao abrir.
 */
export function useListView(screen: ListScreen | GridScreen): { cls: string; grid: boolean; action: PageAction } {
  const { data, update } = useStore();
  const { asList, asGrid } = data.settings;
  const old = START_AS_GRID.includes(screen);
  const grid = old ? !asList.includes(screen as ListScreen) : asGrid.includes(screen as GridScreen);
  const next = (s: Settings): Settings => (old ? { ...s, asList: flip(s.asList, screen as ListScreen) } : { ...s, asGrid: flip(s.asGrid, screen as GridScreen) });
  return {
    grid,
    cls: grid ? 'list list-grid' : 'list',
    action: {
      id: 'vista',
      label: grid ? 'Ver em lista' : 'Ver em grade',
      icon: grid ? 'list' : 'grid',
      run: () => update((d) => ({ ...d, settings: next(d.settings) })),
    },
  };
}
