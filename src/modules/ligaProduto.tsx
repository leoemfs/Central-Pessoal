import { autoLinked, chooseProduct, undoChoose } from '../lists';
import type { AppData, ListItem, Product } from '../types';
import { notify } from '../ui';

type Update = (fn: (d: AppData) => AppData) => void;

/** E79: o app ligou o item sozinho a um produto de Preços com outro nome ("Arroz" → Arroz branco): avisa, com Desfazer. */
export function notifyLinked(update: Update, after: AppData, listId: string, itemId: string) {
  const p = autoLinked(after, listId, itemId);
  if (!p) return;
  const it = after.lists.find((l) => l.id === listId)!.items.find((i) => i.id === itemId)!;
  notify(`${it.text}: preço de ${p.name}`, undefined, { action: { label: 'Desfazer', fn: () => update(chooseProduct(listId, itemId, null)) } });
}

/** E79: "Qual é?" embaixo do item sem preço que pode ser um produto de Preços. Um toque liga; Nenhum não pergunta de novo. */
export function WhichProduct({ data, update, listId, it, options }: { data: AppData; update: Update; listId: string; it: ListItem; options: Product[] }) {
  const pick = (p: Product | null) => {
    const old = data.products.find((x) => x.id === it.productId);
    update(chooseProduct(listId, it.id, p?.id ?? null));
    notify(p ? `${it.text}: preço de ${p.name}` : 'Certo, não pergunto de novo', undefined, { action: { label: 'Desfazer', fn: () => update(undoChoose(listId, it, old)) } });
  };
  const one = options.length === 1;
  return (
    <div className="which" role="group" aria-label={`Produto de ${it.text} em Preços`}>
      <span className="muted small">{one ? 'É este?' : 'Qual é?'}</span>
      {options.slice(0, 4).map((p) => (
        <button key={p.id} type="button" className="chip-btn" onClick={() => pick(p)}>
          {p.name}
        </button>
      ))}
      <button type="button" className="chip-btn which-no" onClick={() => pick(null)}>
        {one ? 'Não' : 'Nenhum'}
      </button>
    </div>
  );
}
