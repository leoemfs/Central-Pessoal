import type { PageAction } from './PageMenu';
import { useStore } from './store';
import type { ListScreen } from './types';

/** E71: grade de 2 cartões por linha (padrão) ou lista, por tela; `action` é a troca no menu ⋮. */
export function useListView(screen: ListScreen): { cls: string; grid: boolean; action: PageAction } {
  const { data, update } = useStore();
  const grid = !data.settings.asList.includes(screen);
  return {
    grid,
    cls: grid ? 'list list-grid' : 'list',
    action: {
      id: 'vista',
      label: grid ? 'Ver em lista' : 'Ver em grade',
      icon: grid ? 'list' : 'grid',
      run: () => update((d) => ({ ...d, settings: { ...d.settings, asList: grid ? [...d.settings.asList.filter((x) => x !== screen), screen] : d.settings.asList.filter((x) => x !== screen) } })),
    },
  };
}
