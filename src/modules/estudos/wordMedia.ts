/** M37b: prepara as imagens do texto e os desenhos dos mapas para o arquivo do Word (`src/word.ts`). */
import type { ExportDoc } from '../../exportar';
import { imageSources, type WordImage, type WordMedia } from '../../word';

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('imagem'));
    img.src = src;
  });

/** Desenha num PNG de `w` × `h`, com `scale` vezes mais pontos para sair nítido no papel. */
async function toPng(img: CanvasImageSource, w: number, h: number, scale = 1): Promise<WordImage> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/png'));
  if (!blob) throw new Error('imagem');
  return { type: 'png', data: new Uint8Array(await blob.arrayBuffer()), w, h };
}

const KINDS: Record<string, WordImage['type']> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };

/** Imagem do texto: JPEG, PNG e GIF vão como estão; os outros tipos, que o Word não abre, viram PNG. */
async function fetchImage(src: string): Promise<WordImage> {
  const blob = await (await fetch(src)).blob();
  const url = URL.createObjectURL(blob);
  try {
    const img = await load(url);
    const [w, h] = [img.naturalWidth, img.naturalHeight];
    if (!w || !h) throw new Error('imagem');
    const type = KINDS[blob.type];
    return type ? { type, data: new Uint8Array(await blob.arrayBuffer()), w, h } : await toPng(img, w, h);
  } finally {
    URL.revokeObjectURL(url);
  }
}

const PAINT = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'font-size', 'font-weight', 'font-family'];

/** O mapa da prévia (SVG na tela) em PNG: as cores vêm do CSS, então vão escritas em cada peça da cópia. */
async function drawMap(svg: SVGSVGElement): Promise<WordImage> {
  const { width: w, height: h } = svg.viewBox.baseVal;
  const copy = svg.cloneNode(true) as SVGSVGElement;
  const to = copy.querySelectorAll<SVGElement>('path, rect, text, circle');
  svg.querySelectorAll('path, rect, text, circle').forEach((el, i) => {
    const css = getComputedStyle(el);
    to[i].setAttribute('style', PAINT.map((p) => `${p}:${css.getPropertyValue(p)}`).join(';'));
  });
  copy.setAttribute('width', `${w}`);
  copy.setAttribute('height', `${h}`);
  const xml = new XMLSerializer().serializeToString(copy);
  return toPng(await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`), w, h, 2.5);
}

/** `paper`: a prévia na tela, onde os mapas já estão desenhados. O que não abrir fica de fora (o arquivo avisa no lugar). */
async function wordMedia(doc: ExportDoc, paper: HTMLElement): Promise<WordMedia> {
  const pack = async <T>(items: T[], key: (x: T) => string, get: (x: T) => Promise<WordImage>) => {
    const out = new Map<string, WordImage>();
    await Promise.all(items.map((x) => get(x).then((img) => void out.set(key(x), img), () => undefined)));
    return out;
  };
  const svgs = [...paper.querySelectorAll<SVGSVGElement>('svg[data-map]')];
  return { maps: await pack(svgs, (x) => x.dataset.map!, drawMap), images: await pack(imageSources(doc), (x) => x, fetchImage) };
}

/** O arquivo .docx, montado em segundo plano (`word.worker.ts`). */
export async function wordFile(doc: ExportDoc, paper: HTMLElement): Promise<Blob> {
  const media = await wordMedia(doc, paper);
  const worker = new Worker(new URL('./word.worker.ts', import.meta.url), { type: 'module' });
  try {
    return await new Promise<Blob>((resolve, reject) => {
      worker.onmessage = (e: MessageEvent<Blob | null>) => (e.data ? resolve(e.data) : reject(new Error('word')));
      worker.onerror = () => reject(new Error('word'));
      worker.postMessage({ doc, media });
    });
  } finally {
    worker.terminate();
  }
}
