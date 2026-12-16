/**
 * M71c: leitor de livros em tela cheia. PDF (pdf.js, carregado só aqui) página a página;
 * EPUB capítulo a capítulo, com rolagem. Guarda onde parou, marca páginas e mostra o progresso.
 */
import { useEffect, useRef, useState, type TouchEvent } from 'react';
import { dbDelete, dbGet, dbSet } from '../../db';
import type { EpubBook } from '../../epub';
import { bookFileKey, bookKind, bookPct, hasMark, moveTo, toggleMark } from '../../livros';
import type { StudyBook } from '../../types';
import { Fullscreen, Icon, notify, Sheet } from '../../ui';
import { useStudy } from './shared';

type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage>; destroy: () => void };
type PdfPage = {
  getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown; canvas: HTMLCanvasElement }) => { promise: Promise<void>; cancel: () => void };
};

async function openPdf(blob: Blob): Promise<PdfDoc> {
  const pdfjs = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
  const doc = await task.promise;
  return { numPages: doc.numPages, getPage: (n) => doc.getPage(n) as unknown as Promise<PdfPage>, destroy: () => void task.destroy().catch(() => {}) };
}

/** Guarda o arquivo do livro no aparelho. Falha (sem espaço, sem IndexedDB) vira mensagem clara. */
export async function saveBookFile(id: string, file: Blob): Promise<boolean> {
  try {
    const r = await dbSet(bookFileKey(id), file);
    if (r === 'reserva') {
      await dbDelete(bookFileKey(id));
      throw new Error('reserva');
    }
    window.dispatchEvent(new Event('livros-arquivos'));
    return true;
  } catch {
    notify('Não deu para guardar o arquivo', 'Pode faltar espaço no aparelho. Libere espaço e tente de novo.');
    return false;
  }
}

const ZOOMS = [1, 1.5, 2];
const FONTS = [1, 1.15, 1.3, 0.9];

export function Leitor({ id, onClose }: { id: string; onClose: () => void }) {
  const { study, set } = useStudy();
  const book = study.books.find((b) => b.id === id);
  const [state, setState] = useState<'abrindo' | 'sem-arquivo' | 'erro' | 'pronto'>('abrindo');
  const [pdf, setPdf] = useState<PdfDoc | null>(null);
  const [epub, setEpub] = useState<EpubBook | null>(null);
  const [html, setHtml] = useState('');
  const [pos, setPos] = useState(book?.pos ?? 0);
  const [zoom, setZoom] = useState(0);
  const [list, setList] = useState(false);
  const [tries, setTries] = useState(0);
  const total = pdf?.numPages ?? epub?.chapters.length ?? book?.total ?? 0;
  const view = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const fracTimer = useRef<number>(0);
  const restore = useRef(book?.frac ?? 0);
  const input = useRef<HTMLInputElement>(null);

  const save = (fn: (b: StudyBook) => StudyBook) => set((s) => ({ ...s, books: s.books.map((b) => (b.id === id ? fn(b) : b)) }));
  const remember = (p: number, n: number, frac = 0) => {
    let done = false;
    save((b) => {
      const r = moveTo(b, p, n, frac);
      done = r.finished;
      return r.book;
    });
    if (done) notify('Livro lido!', 'Ele foi para "Lidos". Parabéns!');
  };

  // Abre o arquivo guardado no aparelho.
  useEffect(() => {
    if (!book) return;
    let alive = true;
    let opened: { destroy?: () => void } = {};
    void (async () => {
      const blob = await dbGet<Blob>(bookFileKey(id)).catch(() => undefined);
      if (!alive) return;
      if (!(blob instanceof Blob)) return setState('sem-arquivo');
      try {
        if (book.kind === 'pdf') {
          const d = await openPdf(blob);
          if (!alive) return d.destroy();
          opened = { destroy: d.destroy };
          setPdf(d);
        } else {
          const { openEpub } = await import('../../epub');
          const e = await openEpub(blob);
          if (!alive) return e.close();
          opened = { destroy: e.close };
          setEpub(e);
        }
        setState('pronto');
      } catch {
        if (alive) setState('erro');
      }
    })();
    return () => {
      alive = false;
      opened.destroy?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tries]);

  // PDF: desenha a página na largura da tela (vezes o zoom).
  useEffect(() => {
    if (!pdf || !canvas.current || !view.current) return;
    let task: { cancel: () => void } | null = null;
    let alive = true;
    void pdf.getPage(pos + 1).then((page) => {
      if (!alive || !canvas.current || !view.current) return;
      const base = page.getViewport({ scale: 1 });
      const width = (view.current.clientWidth - 16) * ZOOMS[zoom];
      const scale = width / base.width;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const vp = page.getViewport({ scale: scale * dpr });
      const c = canvas.current;
      c.width = Math.floor(vp.width);
      c.height = Math.floor(vp.height);
      c.style.width = `${Math.floor(vp.width / dpr)}px`;
      c.style.height = `${Math.floor(vp.height / dpr)}px`;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      const t = page.render({ canvasContext: ctx, viewport: vp, canvas: c });
      task = t;
      t.promise.catch(() => {});
    });
    view.current.scrollTo({ top: 0 });
    return () => {
      alive = false;
      task?.cancel();
    };
  }, [pdf, pos, zoom]);

  // EPUB: carrega o capítulo e volta para onde parou.
  useEffect(() => {
    if (!epub) return;
    let alive = true;
    void epub.chapter(pos).then((h) => {
      if (!alive) return;
      setHtml(h);
      requestAnimationFrame(() => {
        const v = view.current;
        if (!v) return;
        v.scrollTop = restore.current * Math.max(0, v.scrollHeight - v.clientHeight);
        restore.current = 0;
      });
    });
    return () => {
      alive = false;
    };
  }, [epub, pos]);

  // Ao abrir: guarda o total de páginas ou capítulos (e confere onde parou).
  useEffect(() => {
    if (state === 'pronto' && total) remember(pos, total, epub ? book?.frac ?? 0 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, state]);

  useEffect(() => () => window.clearTimeout(fracTimer.current), []);

  const go = (p: number) => {
    if (!total) return;
    const n = Math.min(total - 1, Math.max(0, p));
    if (n === pos) return;
    window.clearTimeout(fracTimer.current);
    restore.current = 0;
    setPos(n);
    remember(n, total, 0);
  };
  const goRef = useRef(go);
  goRef.current = go;
  const posRef = useRef(pos);
  posRef.current = pos;

  // No computador, as setas do teclado trocam de página.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.sheet-backdrop') || (e.target as HTMLElement)?.closest?.('input, textarea')) return;
      if (e.key === 'ArrowRight') goRef.current(posRef.current + 1);
      if (e.key === 'ArrowLeft') goRef.current(posRef.current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Deslizar para o lado troca de página (no PDF sem zoom e no EPUB).
  const touch = useRef<{ x: number; y: number } | null>(null);

  if (!book) return null;

  const onScroll = () => {
    if (!epub) return;
    window.clearTimeout(fracTimer.current);
    fracTimer.current = window.setTimeout(() => {
      const v = view.current;
      if (!v) return;
      const max = v.scrollHeight - v.clientHeight;
      remember(pos, total, max > 0 ? v.scrollTop / max : 1);
    }, 700);
  };

  const onTouchStart = (e: TouchEvent) => {
    touch.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  };
  const onTouchEnd = (e: TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t || (pdf && zoom > 0)) return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(pos + (dx < 0 ? 1 : -1));
  };

  const marked = hasMark(book, pos);
  const unit = book.kind === 'pdf' ? 'Página' : 'Capítulo';
  const chapterName = epub?.chapters[pos]?.label;
  const markLabel = (p: number) => (epub ? epub.chapters[p]?.label ?? `Capítulo ${p + 1}` : `Página ${p + 1}`);

  const reattach = async (f: File | undefined) => {
    if (!f) return;
    if (bookKind(f.name, f.type) !== book.kind) return notify(`Escolha o arquivo ${book.kind === 'pdf' ? 'PDF' : 'EPUB'} deste livro`);
    if (await saveBookFile(id, f)) {
      setState('abrindo');
      setTries((n) => n + 1);
    }
  };

  return (
    <Fullscreen label={`Lendo ${book.title}`} className="bk-reader" onClose={onClose}>
      <div className="bk-top">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar o livro">
          <Icon name="x" />
        </button>
        <div className="bk-top-title">
          <strong>{book.title}</strong>
          <small className="muted">{state === 'pronto' && total ? `${chapterName && epub ? `${chapterName} · ` : ''}${bookPct(book)}% lido` : book.author || ' '}</small>
        </div>
        {state === 'pronto' && (
          <>
            <button type="button" className="icon-btn" onClick={() => setZoom((z) => (z + 1) % (pdf ? ZOOMS.length : FONTS.length))} aria-label={pdf ? 'Aumentar a página' : 'Tamanho da letra'} title={pdf ? 'Zoom' : 'Tamanho da letra'}>
              <Icon name="zoomIn" />
            </button>
            <button type="button" className={`icon-btn${marked ? ' bk-marked' : ''}`} aria-pressed={marked} onClick={() => (save((b) => toggleMark(b, pos, markLabel(pos))), notify(marked ? 'Marca tirada' : `Marca na ${unit.toLowerCase()} ${pos + 1}`))} aria-label={marked ? 'Tirar a marca desta página' : 'Marcar esta página'}>
              <Icon name="bookmark" />
            </button>
            <button type="button" className="icon-btn" onClick={() => setList(true)} aria-label={epub ? 'Capítulos e marcas' : 'Marcas'}>
              <Icon name="list" />
            </button>
          </>
        )}
      </div>

      <div ref={view} className={`bk-view${epub ? ' epub' : ''}`} onScroll={onScroll} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        {state === 'abrindo' && <p className="muted bk-msg">Abrindo o livro…</p>}
        {state === 'erro' && <p className="muted bk-msg">Não deu para abrir este arquivo. Ele pode estar danificado ou protegido.</p>}
        {state === 'sem-arquivo' && (
          <div className="bk-msg">
            <Icon name="book" size={28} />
            <b>O arquivo deste livro não está neste aparelho</b>
            <p className="muted small">Os livros ficam só no aparelho onde foram anexados. Anexe o mesmo arquivo aqui: o app continua de onde você parou.</p>
            <input ref={input} type="file" accept={book.kind === 'pdf' ? '.pdf,application/pdf' : '.epub,application/epub+zip'} hidden onChange={(e) => void reattach(e.target.files?.[0])} />
            <button type="button" className="btn primary" onClick={() => input.current?.click()}>
              <Icon name="upload" size={18} /> Anexar o arquivo
            </button>
          </div>
        )}
        {pdf && state === 'pronto' && <canvas ref={canvas} className="bk-page" />}
        {epub && state === 'pronto' && (
          <article
            className="bk-text"
            style={{ fontSize: `${FONTS[zoom % FONTS.length]}rem` }}
            onClick={(e) => {
              const a = (e.target as HTMLElement).closest('[data-go]');
              if (a) go(Number(a.getAttribute('data-go')));
            }}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
        {epub && state === 'pronto' && pos < total - 1 && (
          <button type="button" className="btn soft block bk-next" onClick={() => go(pos + 1)}>
            Próximo capítulo <Icon name="right" size={18} />
          </button>
        )}
      </div>

      {state === 'pronto' && total > 0 && (
        <div className="bk-bottom">
          <button type="button" className="icon-btn" disabled={pos === 0} onClick={() => go(pos - 1)} aria-label={`${unit} anterior`}>
            <Icon name="left" />
          </button>
          <input type="range" className="bk-range" min={1} max={total} value={pos + 1} onChange={(e) => go(Number(e.target.value) - 1)} aria-label={`Ir para ${unit.toLowerCase()}`} />
          <span className="bk-where tabular">
            {pos + 1} / {total}
          </span>
          <button type="button" className="icon-btn" disabled={pos >= total - 1} onClick={() => go(pos + 1)} aria-label={`Próxima ${unit.toLowerCase()}`}>
            <Icon name="right" />
          </button>
        </div>
      )}

      {list && (
        <Sheet title={epub ? 'Capítulos e marcas' : 'Marcas'} onClose={() => setList(false)}>
          <h3 className="bk-h">Marcas</h3>
          {book.marks.length === 0 ? (
            <p className="muted small">Nenhuma marca ainda. Toque no marcador no topo para marcar a {unit.toLowerCase()} atual.</p>
          ) : (
            <ul className="list">
              {book.marks.map((m) => (
                <li key={m.pos} className="row">
                  <button type="button" className="st-row-main" onClick={() => (go(m.pos), setList(false))}>
                    <span className="tile-icon st-green">
                      <Icon name="bookmark" size={18} />
                    </span>
                    <span className="row-body">
                      <span className="row-title">{m.label || markLabel(m.pos)}</span>
                      <span className="row-meta">
                        {unit} {m.pos + 1}
                      </span>
                    </span>
                  </button>
                  <button type="button" className="icon-btn st-quiet" onClick={() => save((b) => toggleMark(b, m.pos))} aria-label={`Tirar a marca da ${unit.toLowerCase()} ${m.pos + 1}`}>
                    <Icon name="trash" size={18} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {epub && (
            <>
              <h3 className="bk-h">Capítulos</h3>
              <ul className="list">
                {epub.chapters.map((c, i) => (
                  <li key={c.path} className="row">
                    <button type="button" className={`st-row-main${i === pos ? ' bk-here' : ''}`} onClick={() => (go(i), setList(false))}>
                      <span className="row-body">
                        <span className="row-title">{c.label}</span>
                        {i === pos && <span className="row-meta">Você está aqui</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Sheet>
      )}
    </Fullscreen>
  );
}
