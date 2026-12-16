/**
 * M71c: abre um EPUB sem biblioteca (ZIP com o descompactador do navegador + DOMParser).
 * Devolve título, autor, capítulos (ordem de leitura) e o HTML limpo de cada capítulo,
 * com as imagens do próprio arquivo e sem scripts.
 */
import { resolvePath } from './livros';

type Entry = { method: number; start: number; size: number };

function readZipIndex(buf: ArrayBuffer): Map<string, Entry> {
  const v = new DataView(buf);
  let eocd = -1;
  for (let i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 66000); i--) {
    if (v.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Este arquivo não é um EPUB válido.');
  const count = v.getUint16(eocd + 10, true);
  let p = v.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const out = new Map<string, Entry>();
  for (let n = 0; n < count; n++) {
    if (v.getUint32(p, true) !== 0x02014b50) break;
    const method = v.getUint16(p + 10, true);
    const size = v.getUint32(p + 20, true);
    const nameLen = v.getUint16(p + 28, true);
    const extraLen = v.getUint16(p + 30, true);
    const commentLen = v.getUint16(p + 32, true);
    const local = v.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(buf, p + 46, nameLen));
    p += 46 + nameLen + extraLen + commentLen;
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    out.set(name, { method, start, size });
  }
  return out;
}

export interface EpubBook {
  title: string;
  author: string;
  /** Capítulos na ordem de leitura, com o nome do sumário quando há. */
  chapters: { path: string; label: string }[];
  /** HTML limpo do capítulo `i`. Links internos viram `data-go="<capítulo>"`. */
  chapter: (i: number) => Promise<string>;
  /** Solta as imagens carregadas. */
  close: () => void;
}

const DROP = 'script,style,link,meta,iframe,object,embed,form,input,button,textarea,select,audio,video,svg script,base';

export async function openEpub(blob: Blob): Promise<EpubBook> {
  const buf = await blob.arrayBuffer();
  const index = readZipIndex(buf);
  const bytes = async (name: string): Promise<Uint8Array | null> => {
    const e = index.get(name);
    if (!e) return null;
    const raw = new Uint8Array(buf, e.start, e.size);
    if (e.method === 0) return raw;
    if (e.method === 8) return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    return null;
  };
  const text = async (name: string) => {
    const b = await bytes(name);
    return b ? new TextDecoder().decode(b) : null;
  };
  const xml = (s: string) => new DOMParser().parseFromString(s, 'application/xml');

  const container = await text('META-INF/container.xml');
  const opfPath = container ? xml(container).querySelector('rootfile')?.getAttribute('full-path') : null;
  const opfText = opfPath ? await text(opfPath) : null;
  if (!opfPath || !opfText) throw new Error('Este arquivo não é um EPUB válido.');
  const opf = xml(opfText);
  const meta = (tag: string) => opf.getElementsByTagNameNS('*', tag)[0]?.textContent?.trim() ?? '';
  const manifest = new Map<string, { href: string; type: string; props: string }>();
  for (const it of Array.from(opf.getElementsByTagNameNS('*', 'item'))) {
    manifest.set(it.getAttribute('id') ?? '', { href: resolvePath(opfPath, it.getAttribute('href') ?? ''), type: it.getAttribute('media-type') ?? '', props: it.getAttribute('properties') ?? '' });
  }
  const spine = Array.from(opf.getElementsByTagNameNS('*', 'itemref'))
    .filter((r) => r.getAttribute('linear') !== 'no')
    .map((r) => manifest.get(r.getAttribute('idref') ?? '')?.href)
    .filter((h): h is string => !!h && index.has(h));
  if (!spine.length) throw new Error('Não achei os capítulos deste EPUB.');

  // Sumário: EPUB 3 (nav) ou EPUB 2 (NCX). Só para dar nome aos capítulos.
  const labels = new Map<string, string>();
  try {
    const navItem = [...manifest.values()].find((m) => m.props.split(' ').includes('nav'));
    const ncxItem = [...manifest.values()].find((m) => m.type === 'application/x-dtbncx+xml');
    if (navItem) {
      const doc = new DOMParser().parseFromString((await text(navItem.href)) ?? '', 'application/xhtml+xml');
      for (const a of Array.from(doc.querySelectorAll('nav a[href]'))) {
        const p = resolvePath(navItem.href, a.getAttribute('href') ?? '');
        if (!labels.has(p) && a.textContent?.trim()) labels.set(p, a.textContent.trim());
      }
    } else if (ncxItem) {
      const doc = xml((await text(ncxItem.href)) ?? '');
      for (const np of Array.from(doc.getElementsByTagNameNS('*', 'navPoint'))) {
        const src = np.getElementsByTagNameNS('*', 'content')[0]?.getAttribute('src');
        const lab = np.getElementsByTagNameNS('*', 'text')[0]?.textContent?.trim();
        if (src && lab) {
          const p = resolvePath(ncxItem.href, src);
          if (!labels.has(p)) labels.set(p, lab);
        }
      }
    }
  } catch {
    /* sem sumário: fica "Parte n" */
  }

  const urls: string[] = [];
  const chapter = async (i: number) => {
    const path = spine[i];
    const src = (await text(path)) ?? '';
    let doc = new DOMParser().parseFromString(src, 'application/xhtml+xml');
    if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(src, 'text/html');
    const body = doc.body ?? doc.getElementsByTagName('body')[0];
    if (!body) return '';
    body.querySelectorAll(DROP).forEach((el) => el.remove());
    for (const el of Array.from(body.querySelectorAll('*'))) {
      for (const at of Array.from(el.attributes)) {
        const n = at.name.toLowerCase();
        if (n.startsWith('on') || n === 'style' || n === 'class' || n === 'srcset') el.removeAttribute(at.name);
      }
      const tag = el.localName.toLowerCase();
      if (tag === 'img' || tag === 'image') {
        const ref = el.getAttribute('src') ?? el.getAttribute('href') ?? el.getAttribute('xlink:href') ?? '';
        const p = resolvePath(path, ref);
        const b = await bytes(p);
        if (b) {
          const type = [...manifest.values()].find((m) => m.href === p)?.type || 'image/*';
          const u = URL.createObjectURL(new Blob([b.slice()], { type }));
          urls.push(u);
          el.setAttribute(tag === 'img' ? 'src' : 'href', u);
          if (tag === 'image') el.setAttribute('xlink:href', u);
        } else el.remove();
      } else if (tag === 'a') {
        const href = el.getAttribute('href') ?? '';
        if (/^https?:/i.test(href)) {
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener noreferrer');
        } else {
          el.removeAttribute('href');
          const j = href ? spine.indexOf(resolvePath(path, href)) : -1;
          if (j >= 0) el.setAttribute('data-go', String(j));
        }
      }
    }
    return body.innerHTML;
  };

  return {
    title: meta('title'),
    author: meta('creator'),
    chapters: spine.map((p, i) => ({ path: p, label: labels.get(p) ?? `Parte ${i + 1}` })),
    chapter,
    close: () => urls.splice(0).forEach((u) => URL.revokeObjectURL(u)),
  };
}
