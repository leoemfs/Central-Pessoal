/** M73: folhas das categorias de Meus notebooks (lista, opções, nome, pôr ou tirar e excluir). */
import { useState } from 'react';
import { addCat, moveCat } from '../../livros';
import { removeNbCat, renameNbCat, setNbItems } from '../../notebooks';
import { Field, Icon, notify, Sheet, type IconName } from '../../ui';
import { ItemsSheet } from './Biblioteca';
import { useStudy } from './shared';

export type NbCatSheet = { kind: 'cats' } | { kind: 'menu' | 'rename' | 'items' | 'delete'; name: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function NbCatSheets({ sheet, setSheet }: { sheet: NbCatSheet; setSheet: (s: NbCatSheet | null) => void }) {
  const { study, set } = useStudy();
  const cats = study.nbCats;
  const close = () => setSheet(null);
  const count = (c: string) => study.notebooks.filter((n) => n.cat === c).length;

  if (sheet.kind === 'cats') return <CatsSheet cats={cats} count={count} onOpen={(name) => setSheet({ kind: 'menu', name })} onClose={close} onCreate={(name) => {
    set((s) => ({ ...s, nbCats: addCat(s.nbCats, name) }));
    // Já com os notebooks à mão, o próximo passo é escolher o que vai nela.
    setSheet(study.notebooks.length ? { kind: 'items', name } : { kind: 'cats' });
  }} />;
  const { name } = sheet;
  if (sheet.kind === 'menu') {
    const i = cats.indexOf(name);
    const opt = (icon: IconName, label: string, run: () => void, extra = '') => (
      <button type="button" className={`row st-menu-row ${extra}`} onClick={run}>
        <Icon name={icon} size={20} />
        <span className="row-title">{label}</span>
      </button>
    );
    return (
      <Sheet title={name} onClose={close}>
        <div className="list">
          {opt('edit', 'Renomear', () => setSheet({ kind: 'rename', name }))}
          {study.notebooks.length > 0 && opt('list', 'Pôr ou tirar notebooks', () => setSheet({ kind: 'items', name }))}
          {i > 0 && opt('up', 'Subir a categoria', () => (set((s) => ({ ...s, nbCats: moveCat(s.nbCats, name, -1) })), close()))}
          {i < cats.length - 1 && opt('down', 'Descer a categoria', () => (set((s) => ({ ...s, nbCats: moveCat(s.nbCats, name, 1) })), close()))}
          {opt('trash', 'Excluir categoria', () => setSheet({ kind: 'delete', name }), 'st-danger')}
        </div>
      </Sheet>
    );
  }
  if (sheet.kind === 'rename') return <RenameSheet from={name} onClose={close} onSave={(to) => {
    if (cats.some((c) => c !== name && c.toLowerCase() === to.toLowerCase())) return notify('Essa categoria já existe');
    set((s) => ({ ...s, ...renameNbCat(s, name, to) }));
    notify('Categoria renomeada');
    close();
  }} />;
  if (sheet.kind === 'items') {
    const pack = (c: string) => ({ id: c, name: c, open: true, items: study.notebooks.filter((n) => n.cat === c).map((n) => n.id) });
    return (
      <ItemsSheet
        col={pack(name)}
        items={study.notebooks.map((n) => ({ key: n.id, name: n.name, meta: plural(n.pages.length, 'página', 'páginas') }))}
        owner={(key) => {
          const c = study.notebooks.find((n) => n.id === key)?.cat;
          return c && cats.includes(c) ? pack(c) : undefined;
        }}
        onClose={close}
        onSave={(ids) => {
          set((s) => ({ ...s, notebooks: setNbItems(s.notebooks, name, ids) }));
          notify('Categoria salva');
          close();
        }}
      />
    );
  }
  const n = count(name);
  return (
    <Sheet
      title={`Excluir "${name}"?`}
      onClose={close}
      footer={
        <div className="btn-row">
          <button type="button" className="btn soft" onClick={close}>
            Cancelar
          </button>
          <button
            type="button"
            className="btn danger"
            onClick={() => {
              set((s) => ({ ...s, ...removeNbCat(s, name) }));
              notify('Categoria excluída', n ? 'Os notebooks dela continuam aqui, sem categoria.' : undefined);
              close();
            }}
          >
            Excluir categoria
          </button>
        </div>
      }
    >
      <p className="muted" style={{ marginTop: 0 }}>
        Só a categoria some. {n ? `${plural(n, 'notebook fica', 'notebooks ficam')} sem categoria, com todas as páginas.` : 'Ela está vazia.'}
      </p>
    </Sheet>
  );
}

function CatsSheet({ cats, count, onOpen, onCreate, onClose }: { cats: string[]; count: (c: string) => number; onOpen: (c: string) => void; onCreate: (c: string) => void; onClose: () => void }) {
  const [name, setName] = useState('');
  const add = () => {
    const n = name.trim();
    if (!n) return notify('Dê um nome à categoria');
    if (cats.some((c) => c.toLowerCase() === n.toLowerCase())) return notify('Essa categoria já existe');
    setName('');
    onCreate(n);
  };
  return (
    <Sheet title="Categorias dos notebooks" onClose={onClose}>
      <div className="form">
        {cats.length > 0 ? (
          <ul className="list">
            {cats.map((c) => (
              <li key={c}>
                <button type="button" className="row" onClick={() => onOpen(c)}>
                  <Icon name="folder" size={20} />
                  <span className="row-body row-title">{c}</span>
                  <span className="muted small">{count(c)}</span>
                  <Icon name="right" size={18} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted small" style={{ margin: 0 }}>
            Cada categoria vira uma prateleira em Meus notebooks, que abre e fecha com um toque.
          </p>
        )}
        <Field label="Nova categoria">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Ex.: Idiomas, Trabalho, Ideias" />
        </Field>
        <button type="button" className="btn soft" onClick={add}>
          Criar categoria
        </button>
      </div>
    </Sheet>
  );
}

function RenameSheet({ from, onSave, onClose }: { from: string; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(from);
  const save = () => (name.trim() ? onSave(name.trim()) : notify('Dê um nome à categoria'));
  return (
    <Sheet title="Renomear categoria" onClose={onClose} footer={<button type="button" className="btn primary block" onClick={save}>Salvar</button>}>
      <Field label="Nome">
        <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} />
      </Field>
    </Sheet>
  );
}
