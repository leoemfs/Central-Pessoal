/** Abre PDFs com o pdf.js (baixado só quando um PDF é aberto): leitor de livros (M71c) e anexos (N9.3b). */
export type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPage>; destroy: () => void };
export type PdfPage = {
  getViewport: (o: { scale: number }) => { width: number; height: number };
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown; canvas: HTMLCanvasElement }) => { promise: Promise<void>; cancel: () => void };
};

export async function openPdf(blob: Blob): Promise<PdfDoc> {
  const pdfjs = await import('pdfjs-dist');
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const task = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
  const doc = await task.promise;
  return { numPages: doc.numPages, getPage: (n) => doc.getPage(n) as unknown as Promise<PdfPage>, destroy: () => void task.destroy().catch(() => {}) };
}
