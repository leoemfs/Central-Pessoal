/**
 * E98 parte 1 + E97 parte 4: **categorias, uma janela só** para o app todo (Finanças, Listas, Notas, Músicas, Notebooks,
 * Cursos e Livros). Cada módulo descreve as suas categorias num `CatGroup`; daqui saem três peças:
 * - `CategoriesSheet`: a janela, com a lista e o campo (ou botão) de criar;
 * - `useCatMenu`: o menu pequeno de uma categoria (⋮ da janela e ⋯ das prateleiras), com a pergunta de excluir dentro;
 * - `CatPick`: o campo Categoria dos formulários, com "+ Nova" ali mesmo.
 */
import { useState, type FormEvent } from 'react';
import { countLabel, nameOwner } from './categoriasRegras';
import { MenuForm, MenuList, useMenuList, type MenuRow } from './PageMenu';
import { afterClose, CategoryBadge, Icon, notify, Sheet, type IconName } from './ui';

export { countLabel };

export type CatRow = { id: string; name: string; /** Linha de baixo: quantos itens tem. */ meta: string; /** Com cor, vira o selo colorido. */ icon?: string; color?: string };

/** O que acontece ao excluir: não pode (`block`), pede para onde vai o que está dentro (`to`) ou só confirma. */
export type CatDrop = { block: string } | { text: string; to?: CatRow[]; run: (to?: string) => void };

export type CatGroup = {
  /** Título do bloco que abre e fecha, quando a janela tem mais de um. */
  title?: string;
  /** Como se chama: "categoria" (padrão), "etiqueta" ou "fonte". Todas femininas. */
  word?: string;
  rows: CatRow[];
  /** Só o nome: cria no campo embaixo da lista e renomeia no próprio menu. */
  create?: (name: string) => void;
  rename?: (id: string, name: string) => void;
  /** Com cor e ícone: abre a ficha (`null` = nova). */
  edit?: (id: string | null) => void;
  move: (id: string, dir: -1 | 1) => void;
  /** "Pôr ou tirar": escolher o que fica nela. */
  items?: { label: string; run: (id: string) => void };
  remove: (id: string) => CatDrop;
  maxLength?: number;
};

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** O menu pequeno de uma categoria. `node` vai na tela; `open` recebe o botão tocado. */
export function useCatMenu(g: CatGroup) {
  const pop = useMenuList<'mais' | 'nome' | 'excluir'>();
  const [id, setId] = useState('');
  const word = g.word ?? 'categoria';
  const i = g.rows.findIndex((r) => r.id === id);
  const row = g.rows[i];

  /** Fecha o menu e só então abre a janela seguinte (o voltar do celular fecha uma de cada vez). */
  const act = (fn: () => void) => {
    pop.close();
    afterClose(fn);
  };
  const back = { icon: 'x' as IconName, label: 'Cancelar', run: () => pop.swap('mais') };

  function rows(view: 'mais' | 'nome' | 'excluir'): MenuRow[] {
    if (view === 'nome') {
      const save = (name: string) => {
        if (nameOwner(g.rows, name, id)) return notify(`Essa ${word} já existe`);
        pop.close();
        if (name !== row.name) g.rename?.(id, name);
      };
      return [{ back: 'Renomear', run: () => pop.swap('mais') }, { key: 'nome', node: <MenuForm label={`Nome da ${word}`} button="Salvar nome" value={row.name} maxLength={g.maxLength} onSave={save} /> }];
    }
    if (view === 'excluir') {
      const drop = g.remove(id);
      if ('block' in drop) return [{ title: `${cap(word)} em uso` }, { text: drop.block }, { icon: 'check', label: 'Entendi', run: pop.close }];
      const go = (to?: string) => {
        pop.close();
        drop.run(to);
      };
      return [
        { title: `Excluir "${row.name}"?` },
        { text: drop.text },
        ...(drop.to ? drop.to.map((t): MenuRow => ({ icon: (t.icon ?? 'folder') as IconName, label: t.name, run: () => go(t.id) })) : [{ icon: 'trash' as IconName, label: 'Excluir', danger: true, run: () => go() }]),
        back,
      ];
    }
    return [
      g.edit ? { icon: 'edit', label: 'Editar', run: () => act(() => g.edit!(id)) } : { icon: 'edit', label: 'Renomear', run: () => pop.swap('nome') },
      ...(g.items ? [{ icon: 'list' as IconName, label: g.items.label, run: () => act(() => g.items!.run(id)) }] : []),
      // Ficam sempre no menu (apagados na ponta), que não fecha nem sai do lugar: dá para tocar várias vezes seguidas.
      ...(g.rows.length > 1 ? [{ icon: 'up' as IconName, label: 'Subir', off: i === 0, run: () => g.move(id, -1) }, { icon: 'down' as IconName, label: 'Descer', off: i === g.rows.length - 1, run: () => g.move(id, 1) }] : []),
      { icon: 'trash', label: 'Excluir', danger: true, run: () => pop.swap('excluir') },
    ];
  }

  return {
    open(at: HTMLElement, rowId: string) {
      setId(rowId);
      pop.open(at, 'mais');
    },
    node: pop.menu && row ? <MenuList anchor={pop.menu.at} view={pop.menu.view} rows={rows(pop.menu.view)} label={`Opções de ${row.name}`} onClose={pop.dismiss} /> : null,
  };
}

/** A janela de categorias. Com mais de um grupo (Finanças), cada um abre e fecha. */
export function CategoriesSheet({ title, hint, groups, onClose }: { title: string; hint?: string; groups: CatGroup[]; onClose: () => void }) {
  const one = groups.length === 1 ? groups[0] : null;
  return (
    <Sheet
      title={title}
      onClose={onClose}
      footer={
        one?.edit && (
          <button type="button" className="btn primary block" onClick={() => one.edit!(null)}>
            <Icon name="plus" size={18} /> Nova {one.word ?? 'categoria'}
          </button>
        )
      }
    >
      {hint && <p className="muted small" style={{ margin: '0 0 10px' }}>{hint}</p>}
      {one ? <CatList g={one} /> : groups.map((g, i) => <CatBlock key={g.title} g={g} start={i === 0} />)}
    </Sheet>
  );
}

/** Um grupo que abre e fecha, para não empurrar o resto. */
function CatBlock({ g, start }: { g: CatGroup; start: boolean }) {
  const [open, setOpen] = useState(start);
  return (
    <section className="card">
      <button type="button" className="collapse-head" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <h2>{g.title}</h2>
        <span className="muted small">{g.rows.length}</span>
        <Icon name={open ? 'up' : 'down'} size={18} />
      </button>
      {open && (
        <>
          <CatList g={g} />
          {g.edit && (
            <button type="button" className="btn soft small block" style={{ marginTop: 8 }} onClick={() => g.edit!(null)}>
              <Icon name="plus" size={16} /> Nova
            </button>
          )}
        </>
      )}
    </section>
  );
}

function CatList({ g }: { g: CatGroup }) {
  const menu = useCatMenu(g);
  const word = g.word ?? 'categoria';
  const [name, setName] = useState('');
  function add(e: FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    if (nameOwner(g.rows, n)) return notify(`Essa ${word} já existe`);
    setName('');
    g.create?.(n);
  }
  return (
    <>
      {g.rows.length > 0 && (
        <ul className="list cat-list">
          {g.rows.map((c) => (
            // A linha inteira abre o menu, colado no ⋮ (que é o botão de verdade, para o teclado e o leitor de tela).
            <li key={c.id} className="row" onClick={(e) => menu.open(e.currentTarget.querySelector('button')!, c.id)}>
              {c.color ? <CategoryBadge icon={c.icon ?? 'tag'} color={c.color} size={36} /> : <Icon name={(c.icon ?? 'folder') as IconName} size={20} />}
              <div className="row-body">
                <span className="row-title">{c.name}</span>
                <span className="row-meta">{c.meta}</span>
              </div>
              <button type="button" className="icon-btn" aria-label={`Opções de ${c.name}`} aria-haspopup="menu">
                <Icon name="moreV" size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {g.create && (
        <form className="cat-add" onSubmit={add}>
          <input className="input" value={name} maxLength={g.maxLength ?? 40} onChange={(e) => setName(e.target.value)} placeholder={`Nova ${word}`} aria-label={`Nova ${word}`} autoComplete="off" enterKeyHint="done" />
          <button type="submit" className="btn soft small" disabled={!name.trim()}>
            <Icon name="plus" size={16} /> Criar
          </button>
        </form>
      )}
      {menu.node}
    </>
  );
}

/**
 * Campo Categoria de um formulário: fichas todas à mostra (E76) e "+ Nova", que abre um campo colado na ficha.
 * `kinds` (Listas): pergunta antes como a categoria funciona. Nome que já existe só fica marcado.
 */
export function CatPick({ value, options, kinds, onChange, onCreate }: { value: string; options: { value: string; label: string; icon?: string }[]; kinds?: { id: string; label: string; icon: string }[]; onChange: (v: string) => void; onCreate: (name: string, kind: string) => void }) {
  const pop = useMenuList<'tipo' | 'nome'>();
  const [kind, setKind] = useState('');
  function save(name: string) {
    pop.close();
    const same = nameOwner(options.map((o) => ({ id: o.value, name: o.label })), name);
    if (!same) return onCreate(name, kind);
    onChange(same.id);
    notify('Essa categoria já existe', 'Ela ficou marcada.');
  }
  const rows = (view: 'tipo' | 'nome'): MenuRow[] =>
    view === 'tipo'
      ? [{ title: 'Como funciona' }, ...(kinds ?? []).map((k): MenuRow => ({ icon: k.icon as IconName, label: k.label, run: () => (setKind(k.id), pop.swap('nome')) }))]
      : [
          kinds ? { back: `Nova: ${kinds.find((k) => k.id === kind)?.label ?? ''}`, run: () => pop.swap('tipo') } : { title: 'Nova categoria' },
          { key: 'nova', node: <MenuForm label="Nome da categoria" button="Criar categoria" onSave={save} /> },
        ];
  return (
    <>
      <div className="chips wrap" role="radiogroup" aria-label="Categoria">
        {options.map((o) => (
          <button key={o.value || '-'} type="button" role="radio" aria-checked={value === o.value} className={`chip-btn${value === o.value ? ' on' : ''}`} onClick={() => onChange(o.value)}>
            {o.icon && <Icon name={o.icon as IconName} size={15} />} {o.label}
          </button>
        ))}
        <button type="button" className="chip-btn chip-add" aria-haspopup="menu" onClick={(e) => pop.open(e.currentTarget, kinds ? 'tipo' : 'nome')}>
          <Icon name="plus" size={14} /> Nova
        </button>
      </div>
      {pop.menu && <MenuList anchor={pop.menu.at} view={pop.menu.view} rows={rows(pop.menu.view)} label="Nova categoria" onClose={pop.dismiss} />}
    </>
  );
}
