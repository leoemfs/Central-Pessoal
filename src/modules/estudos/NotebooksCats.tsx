/** M73 + E98: categorias de Meus notebooks. A janela e o menu são os do app (`src/Categorias.tsx`); aqui fica o que é dos notebooks. */
import { useState } from 'react';
import { CategoriesSheet, countLabel, useCatMenu, type CatGroup } from '../../Categorias';
import { addCat, moveCat } from '../../livros';
import { removeNbCat, renameNbCat, setNbItems } from '../../notebooks';
import { notify } from '../../ui';
import { ItemsSheet } from './Biblioteca';
import { useStudy } from './shared';

/** `open` abre a janela; `menu.open` abre o menu de uma prateleira; `node` vai na tela. */
export function useNbCats() {
  const { study, set } = useStudy();
  const [cats, setCats] = useState(false);
  const [items, setItems] = useState<string | null>(null);
  const inside = (c: string) => study.notebooks.filter((n) => n.cat === c);
  const pack = (c: string) => ({ id: c, name: c, open: true, items: inside(c).map((n) => n.id) });

  const group: CatGroup = {
    rows: study.nbCats.map((c) => ({ id: c, name: c, meta: countLabel(inside(c).length, 'notebook', 'notebooks') })),
    create: (name) => {
      set((s) => ({ ...s, nbCats: addCat(s.nbCats, name) }));
      // Já com os notebooks à mão, o próximo passo é escolher o que vai nela.
      if (study.notebooks.length) setItems(name);
    },
    rename: (from, to) => {
      set((s) => ({ ...s, ...renameNbCat(s, from, to) }));
      notify('Categoria renomeada');
    },
    move: (c, dir) => set((s) => ({ ...s, nbCats: moveCat(s.nbCats, c, dir) })),
    items: study.notebooks.length ? { label: 'Pôr ou tirar', run: setItems } : undefined,
    remove: (c) => {
      const n = inside(c).length;
      return {
        text: `Só a categoria some. ${n ? `${n} ${n === 1 ? 'notebook fica' : 'notebooks ficam'} em "Sem categoria", com todas as páginas.` : 'Ela está vazia.'}`,
        run: () => (set((s) => ({ ...s, ...removeNbCat(s, c) })), notify('Categoria excluída', n ? 'Os notebooks dela continuam aqui, sem categoria.' : undefined)),
      };
    },
  };
  const menu = useCatMenu(group);

  const node = (
    <>
      {cats && <CategoriesSheet title="Categorias dos notebooks" hint={study.nbCats.length ? undefined : 'Cada categoria vira uma prateleira em Meus notebooks, que abre e fecha com um toque.'} groups={[group]} onClose={() => setCats(false)} />}
      {items !== null && (
        <ItemsSheet
          col={pack(items)}
          items={study.notebooks.map((n) => ({ key: n.id, name: n.name, meta: `${n.pages.length} ${n.pages.length === 1 ? 'página' : 'páginas'}` }))}
          owner={(key) => {
            const c = study.notebooks.find((n) => n.id === key)?.cat;
            return c && study.nbCats.includes(c) ? pack(c) : undefined;
          }}
          onClose={() => setItems(null)}
          onSave={(ids) => {
            set((s) => ({ ...s, notebooks: setNbItems(s.notebooks, items, ids) }));
            notify('Categoria salva');
            setItems(null);
          }}
        />
      )}
      {menu.node}
    </>
  );
  return { open: () => setCats(true), menu, node };
}
