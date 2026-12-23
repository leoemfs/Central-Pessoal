/**
 * M19: guarda no aparelho os arquivos dos módulos que só carregam ao abrir (Estudos, Carreira e Jornada),
 * para abrirem sem internet mesmo antes do primeiro uso. A lista vem na própria página (`vite.config.ts`),
 * então é sempre a da versão aberta. Só baixa o que falta; sem internet, tenta de novo na próxima abertura.
 */
const CACHE = 'central-pessoal-v2'; // o mesmo de public/sw.js

export async function keepOffline(): Promise<void> {
  try {
    const files = JSON.parse(document.getElementById('offline-files')?.textContent ?? '[]') as string[];
    const cache = await caches.open(CACHE);
    await Promise.all(
      files.map(async (f) => {
        const url = new URL(f, document.baseURI).href;
        if (!(await cache.match(url, { ignoreVary: true }))) await cache.add(url).catch(() => undefined);
      }),
    );
  } catch {
    /* sem armazenamento: os módulos abrem pela internet */
  }
}
