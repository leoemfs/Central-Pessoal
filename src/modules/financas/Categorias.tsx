import { useState } from 'react';
import { useStore } from '../../store';
import { remove } from '../../actions';
import type { Category } from '../../types';
import { CategoriesSheet, countLabel, type CatGroup } from '../../Categorias';
import { moveById } from '../../categoriasRegras';
import { notify } from '../../ui';
import { CategorySheet } from './CategorySheet';

type Kind = 'categories' | 'incomeSources';

/** Categorias de despesa e fontes de receita, dentro de Finanças. Em uso, não se exclui (os lançamentos ficariam sem ela). */
export function FinanceCategoriesSheet({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const [form, setForm] = useState<{ collection: Kind; item?: Category } | null>(null);

  const group = (collection: Kind, title: string, word: string, count: (id: string) => number, one: string, many: string): CatGroup => ({
    title,
    word,
    rows: data[collection].map((c) => ({ id: c.id, name: c.name, icon: c.icon, color: c.color, meta: count(c.id) ? countLabel(count(c.id), one, many) : `Sem ${many}` })),
    edit: (id) => setForm({ collection, item: data[collection].find((c) => c.id === id) }),
    move: (id, dir) => update((d) => ({ ...d, [collection]: moveById(d[collection], id, dir) })),
    remove: (id) => {
      const n = count(id);
      if (n) return { block: `Está em ${countLabel(n, one, many)}. Troque a ${word} ${n === 1 ? 'dele' : 'deles'} antes de excluir.` };
      return { text: `Nenhum ${one} usa esta ${word}.`, run: () => (update(remove(collection, id)), notify(collection === 'categories' ? 'Categoria excluída' : 'Fonte excluída')) };
    },
  });

  return (
    <>
      <CategoriesSheet
        title="Categorias"
        onClose={onClose}
        groups={[
          group('categories', 'Categorias de despesa', 'categoria', (id) => data.expenses.filter((e) => e.categoryId === id).length + data.series.filter((s) => s.categoryId === id).length, 'lançamento', 'lançamentos'),
          group('incomeSources', 'Fontes de entrada', 'fonte', (id) => data.incomes.filter((i) => i.sourceId === id).length + data.incomeSeries.filter((s) => s.sourceId === id).length, 'lançamento', 'lançamentos'),
        ]}
      />
      {form && <CategorySheet collection={form.collection} initial={form.item} onClose={() => setForm(null)} />}
    </>
  );
}
