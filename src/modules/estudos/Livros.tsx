/**
 * M71c: aba Livros da Biblioteca. Estante com fichas Lendo · Quero ler · Lidos por cima e prateleiras por categoria
 * (recolhíveis). Anexar PDF ou EPUB e ler no app (Leitor.tsx), com marca de página e progresso.
 * O arquivo fica só neste aparelho (`livro:<id>`), fora do backup; o backup leva a ficha, o progresso e as marcas.
 */
import { useEffect, useRef, useState } from 'react';
import { dbDelete, dbKeys } from '../../db';
import { addCat, bookFileKey, bookKind, bookPct, bookShelves, bookWhere, moveCat, newBook, removeCat, renameCat, sizeLabel, statusChips, titleFromFile } from '../../livros';
import type { BookStatus, StudyBook } from '../../types';
import { Chips, Field, Icon, notify, Progress, Segmented, Sheet } from '../../ui';
import { uid } from '../../utils';
import { useStudy } from './shared';
import { Leitor, saveBookFile } from './Leitor';

const STATUS_OPTS: { value: BookStatus; label: string }[] = [
  { value: 'quero', label: 'Quero ler' },
  { value: 'lendo', label: 'Lendo' },
  { value: 'lido', label: 'Lido' },
];

/** Cor da capa a partir do título (sempre a mesma para o mesmo livro). */
function coverHue(title: string): number {
  let h = 0;
  for (const c of title) h = (h * 31 + c.charCodeAt(0)) % 360;
  return h;
}

/** Ids dos livros com arquivo neste aparelho (undefined enquanto confere). */
function useLocalBooks(): [Set<string> | undefined, () => void] {
  const [ids, setIds] = useState<Set<string>>();
  const load = () => void dbKeys('livro:').then((k) => setIds(new Set(k.map((x) => x.slice(6)))));
  useEffect(() => {
    load();
    window.addEventListener('livros-arquivos', load);
    return () => window.removeEventListener('livros-arquivos', load);
  }, []);
  return [ids, load];
}

/** Ficha de novo livro e de editar livro. `name`: título já escrito (livro indicado de um tema, M81). */
export function BookSheet({ book, name, onClose, onSaved }: { book?: StudyBook; name?: string; onClose: () => void; onSaved?: (id: string) => void }) {
  const { study, set } = useStudy();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState(book?.title ?? name ?? '');
  const [author, setAuthor] = useState(book?.author ?? '');
  const [cat, setCat] = useState(book?.cat ?? '');
  const [newCat, setNewCat] = useState('');
  const [status, setStatus] = useState<BookStatus>(book?.status ?? 'quero');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const kind = file ? bookKind(file.name, file.type) : null;

  const pick = async (f: File | undefined) => {
    if (!f) return;
    if (!bookKind(f.name, f.type)) return notify('Escolha um arquivo PDF ou EPUB');
    setFile(f);
    if (!title.trim()) setTitle(titleFromFile(f.name));
    if (bookKind(f.name, f.type) === 'epub') {
      try {
        const { openEpub } = await import('../../epub');
        const e = await openEpub(f);
        if (e.title) setTitle((t) => (!t.trim() || t === titleFromFile(f.name) ? e.title : t));
        if (e.author) setAuthor((a) => a || e.author);
        e.close();
      } catch {
        /* o leitor avisa ao abrir */
      }
    }
  };

  const save = async () => {
    const c = cat === '+' ? newCat.trim() : cat;
    if (book) {
      set((s) => ({ ...s, bookCats: addCat(s.bookCats, c), books: s.books.map((b) => (b.id === book.id ? { ...b, title: title.trim() || b.title, author: author.trim(), cat: c, status } : b)) }));
      notify('Livro salvo');
      return onClose();
    }
    if (!file || !kind) return notify('Escolha o arquivo do livro');
    setBusy(true);
    const id = uid();
    if (!(await saveBookFile(id, file))) return setBusy(false);
    const b = newBook({ id, title: title.trim() || titleFromFile(file.name), author, kind, cat: c, status, fileName: file.name, size: file.size });
    set((s) => ({ ...s, bookCats: addCat(s.bookCats, c), books: [...s.books, b] }));
    notify('Livro na estante', 'O arquivo fica só neste aparelho. O backup guarda onde você parou.');
    onSaved?.(id);
    onClose();
  };

  return (
    <Sheet
      title={book ? 'Editar livro' : 'Novo livro'}
      onClose={onClose}
      footer={
        <button type="button" className="btn primary block" disabled={busy || (!book && !file)} onClick={() => void save()}>
          {busy ? 'Guardando…' : book ? 'Salvar' : 'Pôr na estante'}
        </button>
      }
    >
      <div className="form">
        {!book && (
          <Field label="Arquivo" hint="PDF ou EPUB. Fica guardado só neste aparelho.">
            <input ref={input} type="file" accept=".pdf,.epub,application/pdf,application/epub+zip" hidden onChange={(e) => void pick(e.target.files?.[0])} />
            <button type="button" className="btn soft block bk-file" onClick={() => input.current?.click()}>
              <Icon name={file ? 'check' : 'upload'} size={18} />
              {file ? `${file.name} · ${sizeLabel(file.size)}` : 'Escolher PDF ou EPUB'}
            </button>
          </Field>
        )}
        <Field label="Título">
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nome do livro" />
        </Field>
        <Field label="Autor (opcional)">
          <input className="input" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Quem escreveu" />
        </Field>
        <Field label="Categoria">
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Sem categoria</option>
            {study.bookCats.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="+">Nova categoria…</option>
          </select>
        </Field>
        {cat === '+' && (
          <Field label="Nome da categoria">
            <input className="input" autoFocus value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Ex.: Ficção, Trabalho, Idiomas" />
          </Field>
        )}
        <Field label="Situação">
          <Segmented label="Situação" value={status} onChange={setStatus} options={STATUS_OPTS} />
        </Field>
      </div>
    </Sheet>
  );
}

/** Nome de categoria (nova ou renomear). */
function CatNameSheet({ from, onClose }: { from: string | null; onClose: () => void }) {
  const { set } = useStudy();
  const [name, setName] = useState(from ?? '');
  const save = () => {
    const n = name.trim();
    if (!n) return;
    set((s) => (from ? { ...s, ...renameCat(s, from, n) } : { ...s, bookCats: addCat(s.bookCats, n) }));
    notify(from ? 'Categoria renomeada' : 'Categoria criada', from ? undefined : 'Ao pôr ou editar um livro, escolha esta categoria.');
    onClose();
  };
  return (
    <Sheet title={from ? 'Renomear categoria' : 'Nova categoria de livros'} onClose={onClose} footer={<button type="button" className="btn primary block" disabled={!name.trim()} onClick={save}>Salvar</button>}>
      <Field label="Nome">
        <input className="input" autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} placeholder="Ex.: Ficção, Trabalho, Idiomas" />
      </Field>
    </Sheet>
  );
}

type LivrosSheet = { kind: 'novo' } | { kind: 'editar'; id: string } | { kind: 'menu'; id: string } | { kind: 'excluir'; id: string } | { kind: 'cat'; from: string | null } | { kind: 'catmenu'; name: string } | { kind: 'catdel'; name: string };

/** Aba Livros: devolve as fichas (bloco preso do topo), a estante e as ações do ⋮. */
export function useLivros() {
  const { study, set } = useStudy();
  const [filter, setFilter] = useState<'todos' | BookStatus>('todos');
  const [sheet, setSheet] = useState<LivrosSheet | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [local, reload] = useLocalBooks();
  const books = study.books;
  const chips = statusChips(books);
  const cur = filter === 'todos' || chips.some((c) => c.value === filter && c.count) ? filter : 'todos';
  const shelves = bookShelves(books, study.bookCats, cur, study.bookShut);
  const close = () => setSheet(null);
  const toggle = (cat: string) => set((s) => ({ ...s, bookShut: s.bookShut.includes(cat) ? s.bookShut.filter((c) => c !== cat) : [...s.bookShut, cat] }));

  const card = (b: StudyBook) => {
    const pct = bookPct(b);
    const missing = local !== undefined && !local.has(b.id);
    return (
      <div key={b.id} className="bk-card">
        <button type="button" className="bk-open" onClick={() => setReading(b.id)} aria-label={`Ler ${b.title}`}>
          <span className="bk-cover" style={{ ['--h' as string]: coverHue(b.title) }}>
            <span className="bk-cover-title">{b.title}</span>
            {b.author && <span className="bk-cover-author">{b.author}</span>}
            <span className="bk-kind">{b.kind === 'pdf' ? 'PDF' : 'EPUB'}</span>
            {b.status === 'lido' && (
              <span className="bk-done" aria-label="Lido">
                <Icon name="check" size={14} />
              </span>
            )}
          </span>
          <span className="bk-meta">
            <b>{b.title}</b>
            <small>{missing ? 'Sem o arquivo neste aparelho' : bookWhere(b)}</small>
          </span>
          {b.status !== 'quero' && <Progress pct={pct} />}
        </button>
        <button type="button" className="icon-btn st-quiet bk-more" onClick={() => setSheet({ kind: 'menu', id: b.id })} aria-label={`Opções de ${b.title}`}>
          <Icon name="moreV" size={18} />
        </button>
      </div>
    );
  };

  const chipsNode =
    books.length > 0 ? (
      <Chips<'todos' | BookStatus> filter label="Situação" value={cur} onChange={setFilter} options={chips.filter((c) => c.value === 'todos' || c.count).map((c) => ({ value: c.value, label: c.label, count: c.count }))} />
    ) : null;

  const body = (
    <>
      {books.length === 0 && (
        <section className="card bk-empty">
          <span className="tile-icon st-green">
            <Icon name="book" size={22} />
          </span>
          <b>Sua estante está vazia</b>
          <p className="muted small">Anexe um livro em PDF ou EPUB e leia aqui mesmo. O app guarda a página onde você parou e as suas marcas.</p>
          <button type="button" className="btn primary" onClick={() => setSheet({ kind: 'novo' })}>
            <Icon name="plus" size={18} /> Anexar livro
          </button>
        </section>
      )}
      {shelves.map((s) => {
        const named = s.cat !== '' || study.bookCats.length > 0;
        const open = s.open || cur !== 'todos';
        const grid = s.items.length ? <div className="bk-grid">{s.items.map(card)}</div> : <p className="muted small">Nenhum livro nesta categoria ainda.</p>;
        if (!named) return <div key="livros">{grid}</div>;
        return (
          <section key={s.cat || 'sem'} className={`st-shelf${open ? ' open' : ''}`}>
            <div className="st-col-head">
              <button type="button" className="st-col-toggle" disabled={cur !== 'todos'} aria-expanded={open} onClick={() => toggle(s.cat)}>
                {cur === 'todos' && (
                  <span className="st-col-chev">
                    <Icon name="right" size={18} />
                  </span>
                )}
                <span className="st-col-title">
                  <b>{s.name}</b>
                  {!open && <small>{s.items.map((x) => x.title).join(' · ') || 'Vazia'}</small>}
                </span>
                <span className="pill">{s.items.length}</span>
              </button>
              {s.cat && (
                <button type="button" className="icon-btn st-quiet" onClick={() => setSheet({ kind: 'catmenu', name: s.cat })} aria-label={`Opções de ${s.name}`}>
                  <Icon name="more" size={20} />
                </button>
              )}
            </div>
            {open && grid}
          </section>
        );
      })}
      {books.length > 0 && <p className="muted small bk-note">Os arquivos dos livros ficam só neste aparelho. O backup guarda a estante, onde você parou e as marcas.</p>}
    </>
  );

  const menuBook = sheet && 'id' in sheet ? books.find((b) => b.id === sheet.id) : undefined;
  const opt = (icon: Parameters<typeof Icon>[0]['name'], label: string, run: () => void, extra = '') => (
    <button type="button" className={`row st-menu-row ${extra}`} onClick={run}>
      <Icon name={icon} size={20} />
      <span className="row-title">{label}</span>
    </button>
  );
  const sheets = (
    <>
      {sheet?.kind === 'novo' && <BookSheet onClose={close} onSaved={() => reload()} />}
      {sheet?.kind === 'editar' && menuBook && <BookSheet book={menuBook} onClose={close} />}
      {sheet?.kind === 'menu' && menuBook && (
        <Sheet title={menuBook.title} onClose={close}>
          <div className="list">
            {opt('book', 'Ler', () => (close(), setReading(menuBook.id)))}
            {opt('edit', 'Editar (título, categoria, situação)', () => setSheet({ kind: 'editar', id: menuBook.id }))}
            {opt('trash', 'Excluir livro', () => setSheet({ kind: 'excluir', id: menuBook.id }), 'st-danger')}
          </div>
        </Sheet>
      )}
      {sheet?.kind === 'excluir' && menuBook && (
        <Sheet
          title={`Excluir "${menuBook.title}"?`}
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
                  set((s) => ({ ...s, books: s.books.filter((b) => b.id !== menuBook.id) }));
                  void dbDelete(bookFileKey(menuBook.id)).then(reload);
                  notify('Livro excluído');
                  close();
                }}
              >
                Excluir
              </button>
            </div>
          }
        >
          <p className="muted" style={{ marginTop: 0 }}>
            Sai da estante com o progresso e as marcas, e o arquivo é apagado deste aparelho.
          </p>
        </Sheet>
      )}
      {sheet?.kind === 'cat' && <CatNameSheet from={sheet.from} onClose={close} />}
      {sheet?.kind === 'catmenu' && (
        <Sheet title={sheet.name} onClose={close}>
          <div className="list">
            {opt('edit', 'Renomear', () => setSheet({ kind: 'cat', from: sheet.name }))}
            {study.bookCats.indexOf(sheet.name) > 0 && opt('up', 'Subir a categoria', () => (set((s) => ({ ...s, bookCats: moveCat(s.bookCats, sheet.name, -1) })), close()))}
            {study.bookCats.indexOf(sheet.name) < study.bookCats.length - 1 && opt('down', 'Descer a categoria', () => (set((s) => ({ ...s, bookCats: moveCat(s.bookCats, sheet.name, 1) })), close()))}
            {opt('trash', 'Excluir categoria', () => setSheet({ kind: 'catdel', name: sheet.name }), 'st-danger')}
          </div>
        </Sheet>
      )}
      {sheet?.kind === 'catdel' && (
        <Sheet
          title={`Excluir "${sheet.name}"?`}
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
                  set((s) => ({ ...s, ...removeCat(s, sheet.name) }));
                  notify('Categoria excluída', 'Os livros continuam na estante, em "Sem categoria".');
                  close();
                }}
              >
                Excluir categoria
              </button>
            </div>
          }
        >
          <p className="muted" style={{ marginTop: 0 }}>
            Só a categoria some. Os livros dela vão para "Sem categoria", com o progresso.
          </p>
        </Sheet>
      )}
      {reading && <Leitor id={reading} onClose={() => (setReading(null), reload())} />}
    </>
  );

  const menu = [
    { id: 'livro', label: 'Novo livro', icon: 'plus' as const, run: () => setSheet({ kind: 'novo' }) },
    { id: 'catlivro', label: 'Nova categoria', icon: 'folder' as const, run: () => setSheet({ kind: 'cat', from: null }) },
  ];
  return { chips: chipsNode, body, sheets, menu };
}
