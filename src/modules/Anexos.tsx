/**
 * N9.3b: anexos em PDF e imagem (Estudos, reuniões e vagas). O arquivo fica no aparelho e no Drive,
 * como as fotos do Diário (`files.ts`); os dados só guardam a referência (`FileRef`).
 */
import { useEffect, useRef, useState } from 'react';
import { attachKind, jpegName, MAX_FILE_BYTES } from '../attachments';
import { loadFile, saveFile, shrinkImage, useFileUrl } from '../files';
import { sizeLabel } from '../livros';
import { openPdf, type PdfDoc } from '../pdf';
import type { FileRef } from '../types';
import { ask, Fullscreen, Icon, notify } from '../ui';
import { uid } from '../utils';

/** Recebe a mudança como função (vale sobre os dados atuais) e o texto para o histórico. */
type Change = (fn: (files: FileRef[]) => FileRef[], log: string) => void;

/** Confere, reduz (imagem) e guarda um arquivo. Devolve a referência ou o motivo de não dar. */
async function store(file: File): Promise<FileRef | string> {
  const kind = attachKind(file.name, file.type);
  if (!kind) return 'Escolha um PDF ou uma imagem. Slides do PowerPoint: salve em PDF antes.';
  if (file.size > MAX_FILE_BYTES) return `Tem ${sizeLabel(file.size)}; o limite é 20 MB.`;
  let blob: Blob;
  try {
    if (kind === 'pdf') {
      if (!(await file.slice(0, 1024).text()).includes('%PDF-')) return 'Este arquivo não é um PDF válido.';
      blob = new Blob([await file.arrayBuffer()], { type: 'application/pdf' });
    } else blob = (await shrinkImage(file)).blob;
  } catch {
    return 'Não deu para ler este arquivo.';
  }
  const ref: FileRef = { id: uid(), name: kind === 'pdf' ? file.name : jpegName(file.name), type: blob.type, size: blob.size };
  try {
    await saveFile(ref.id, blob);
  } catch {
    return 'Pode faltar espaço no aparelho. Libere espaço e tente de novo.';
  }
  return ref;
}

function useAnexos(onChange: Change) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function add(list: File[]) {
    if (!list.length) return;
    setBusy(true);
    const added: FileRef[] = [];
    let problem: { name: string; why: string } | null = null;
    for (const f of list) {
      const r = await store(f);
      if (typeof r === 'string') problem = { name: f.name, why: r };
      else added.push(r);
    }
    setBusy(false);
    if (added.length) onChange((files) => [...files, ...added], added.length === 1 ? `Arquivo anexado: ${added[0].name}` : `${added.length} arquivos anexados`);
    if (problem) notify(`Não anexado: ${problem.name}`, problem.why);
    else notify(added.length === 1 ? 'Arquivo anexado' : `${added.length} arquivos anexados`);
  }
  const picker = (
    <input
      ref={input}
      type="file"
      accept="application/pdf,.pdf,image/*"
      multiple
      hidden
      onChange={(e) => {
        const list = [...(e.target.files ?? [])];
        e.target.value = '';
        void add(list);
      }}
    />
  );
  return { picker, busy, pick: () => input.current?.click() };
}

function Thumb({ file }: { file: FileRef }) {
  const url = useFileUrl(file.id);
  if (file.type === 'application/pdf') return <span className="anexo-thumb pdf">PDF</span>;
  return <span className="anexo-thumb">{url ? <img src={url} alt="" /> : <Icon name="image" size={18} />}</span>;
}

function List({ files, onChange }: { files: FileRef[]; onChange: Change }) {
  const [open, setOpen] = useState<FileRef | null>(null);
  async function remove(f: FileRef) {
    if (await ask(`Tirar "${f.name}"?`, { text: 'O arquivo é apagado deste aparelho e do seu Google Drive.', yes: 'Tirar' })) onChange((list) => list.filter((x) => x.id !== f.id), `Arquivo tirado: ${f.name}`);
  }
  return (
    <>
      {files.length > 0 && (
        <ul className="anexos">
          {files.map((f) => (
            <li key={f.id}>
              <button type="button" className="anexo-open" onClick={() => setOpen(f)} aria-label={`Abrir ${f.name}`}>
                <Thumb file={f} />
                <span className="anexo-text">
                  <b>{f.name}</b>
                  <small className="muted">
                    {f.type === 'application/pdf' ? 'PDF' : 'Imagem'}
                    {f.size ? ` · ${sizeLabel(f.size)}` : ''}
                  </small>
                </span>
              </button>
              <button type="button" className="icon-btn" onClick={() => remove(f)} aria-label={`Tirar ${f.name}`}>
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && <Visualizador file={open} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Dentro de uma ficha (reunião, vaga): lista e botão "Anexar arquivo". */
export function Anexos({ label, files, onChange }: { label: string; files: FileRef[]; onChange: Change }) {
  const { picker, busy, pick } = useAnexos(onChange);
  return (
    <div className="field" role="group" aria-label={label}>
      <span className="field-label">{label}</span>
      <List files={files} onChange={onChange} />
      {picker}
      <button type="button" className="btn soft" onClick={pick} disabled={busy}>
        <Icon name="clip" size={16} /> {busy ? 'Guardando…' : 'Anexar arquivo'}
      </button>
      <span className="field-hint">PDF ou imagem, até 20 MB cada.</span>
    </div>
  );
}

/** Cartão na página do notebook, igual aos de Fontes e Mapas. */
export function AnexosCard({ title, empty, files, onChange }: { title: string; empty: string; files: FileRef[]; onChange: Change }) {
  const { picker, busy, pick } = useAnexos(onChange);
  return (
    <section className="card">
      <div className="card-head">
        <h2>{title}</h2>
        <button type="button" className="link" onClick={pick} disabled={busy}>
          {busy ? 'Guardando…' : 'Anexar'}
        </button>
      </div>
      {picker}
      <List files={files} onChange={onChange} />
      {!files.length && (
        <p className="muted small" style={{ margin: 0 }}>
          {empty}
        </p>
      )}
    </section>
  );
}

const ZOOMS = [1, 1.5, 2];

/** O arquivo em tela cheia: PDF com as páginas em sequência, ou a imagem. */
function Visualizador({ file, onClose }: { file: FileRef; onClose: () => void }) {
  const url = useFileUrl(file.id);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [pdf, setPdf] = useState<{ doc: PdfDoc; ratio: number } | null>(null);
  const [error, setError] = useState(false);
  const [zoom, setZoom] = useState(0);
  const [width, setWidth] = useState(0);
  const view = useRef<HTMLDivElement>(null);
  const isPdf = file.type === 'application/pdf';

  useEffect(() => {
    if (!url) return;
    let alive = true;
    void loadFile(file.id).then((b) => alive && setBlob(b));
    return () => {
      alive = false;
    };
  }, [url, file.id]);

  useEffect(() => {
    if (!blob || !isPdf) return;
    let alive = true;
    let doc: PdfDoc | null = null;
    void (async () => {
      try {
        doc = await openPdf(blob);
        const vp = (await doc.getPage(1)).getViewport({ scale: 1 });
        if (alive) setPdf({ doc, ratio: vp.height / vp.width });
        else doc.destroy();
      } catch {
        if (alive) setError(true);
      }
    })();
    return () => {
      alive = false;
      doc?.destroy();
    };
  }, [blob, isPdf]);

  // Largura da tela (muda ao virar o celular).
  useEffect(() => {
    const measure = () => view.current && setWidth(view.current.clientWidth - 16);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Esc fecha só o arquivo, não a ficha que está embaixo.
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      close.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  async function share() {
    if (!blob) return;
    const f = new File([blob], file.name, { type: file.type });
    if (navigator.canShare?.({ files: [f] })) {
      try {
        await navigator.share({ files: [f] });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
    }
    const a = document.createElement('a');
    a.href = url ?? '';
    a.download = file.name;
    a.click();
  }

  const w = Math.floor(width * ZOOMS[zoom]);
  return (
    <Fullscreen label={file.name} className="bk-reader" onClose={onClose}>
      <div className="bk-top">
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Fechar o arquivo">
          <Icon name="x" />
        </button>
        <div className="bk-top-title">
          <strong>{file.name}</strong>
          {pdf && <small className="muted">{pdf.doc.numPages === 1 ? '1 página' : `${pdf.doc.numPages} páginas`}</small>}
        </div>
        {blob && !error && (
          <button type="button" className="icon-btn" onClick={() => setZoom((z) => (z + 1) % ZOOMS.length)} aria-label="Aumentar">
            <Icon name="zoomIn" />
          </button>
        )}
        {blob && (
          <button type="button" className="icon-btn" onClick={() => void share()} aria-label="Compartilhar ou baixar">
            <Icon name="share" />
          </button>
        )}
      </div>
      <div ref={view} className="bk-view anexo-view">
        {url === null ? (
          <div className="bk-msg">
            <b>O arquivo não está neste aparelho</b>
            <p className="muted small">Com a conta Google ligada, ele chega sozinho na sincronização.</p>
          </div>
        ) : error ? (
          <p className="muted bk-msg">Não deu para mostrar este PDF aqui. Ele pode ter senha ou estar danificado; tente pelo botão de compartilhar.</p>
        ) : isPdf ? (
          pdf && width > 0 ? (
            Array.from({ length: pdf.doc.numPages }, (_, i) => <PdfPagina key={i} doc={pdf.doc} n={i + 1} width={w} ratio={pdf.ratio} />)
          ) : (
            <p className="muted bk-msg">Abrindo…</p>
          )
        ) : (
          url && width > 0 && <img src={url} alt={file.name} style={{ width: w }} />
        )}
      </div>
    </Fullscreen>
  );
}

/** Uma página do PDF: só desenha perto da tela e solta a memória ao se afastar. */
function PdfPagina({ doc, n, width, ratio: first }: { doc: PdfDoc; n: number; width: number; ratio: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [ratio, setRatio] = useState(first);
  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const io = new IntersectionObserver((es) => setNear(es[es.length - 1].isIntersecting), { root: c.parentElement, rootMargin: '100% 0px' });
    io.observe(c);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const c = canvas.current;
    if (!near || !c) return;
    let alive = true;
    let task: { cancel: () => void } | null = null;
    void doc
      .getPage(n)
      .then((page) => {
        if (!alive) return;
        const base = page.getViewport({ scale: 1 });
        setRatio(base.height / base.width);
        const vp = page.getViewport({ scale: (width / base.width) * Math.min(window.devicePixelRatio || 1, 2) });
        c.width = Math.floor(vp.width);
        c.height = Math.floor(vp.height);
        const ctx = c.getContext('2d');
        if (!ctx) return;
        const t = page.render({ canvasContext: ctx, viewport: vp, canvas: c });
        task = t;
        return t.promise;
      })
      .catch(() => undefined);
    return () => {
      alive = false;
      task?.cancel();
      c.width = 0;
      c.height = 0;
    };
  }, [near, doc, n, width]);
  return <canvas ref={canvas} className="bk-page" role="img" aria-label={`Página ${n}`} style={{ width, height: Math.floor(width * ratio) }} />;
}
