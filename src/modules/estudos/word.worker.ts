/** M37b: monta o arquivo do Word em segundo plano. Num curso inteiro, a conta das páginas do sumário leva alguns segundos e travaria a tela. */
import type { ExportDoc } from '../../exportar';
import { wordBlob, type WordMedia } from '../../word';

self.onmessage = (e: MessageEvent<{ doc: ExportDoc; media: WordMedia }>) => {
  wordBlob(e.data.doc, e.data.media).then(
    (blob) => self.postMessage(blob),
    () => self.postMessage(null),
  );
};
