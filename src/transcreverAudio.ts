/**
 * M56.3: toca o áudio em silêncio para o reconhecimento de fala do navegador e devolve o texto.
 * Leva o tempo do áudio. O reconhecimento às vezes para no meio (pausa longa, limite dele): o áudio espera e segue do mesmo ponto.
 */
import { motor, type Fala } from './motorFala';
import { juntarTrechos, podeTranscrever, type Navegador } from './transcrever';

export const transcreveAqui = (): boolean => Boolean(motor()) && podeTranscrever((navigator as unknown as { userAgentData?: Navegador }).userAgentData);

const GERAL = 'Não deu para transcrever agora. Tente de novo daqui a pouco.';
const ERROS: Record<string, string> = {
  network: 'Não deu para falar com o serviço que transforma a fala em texto. Confira a internet e tente de novo.',
  'not-allowed': 'O navegador bloqueou o reconhecimento de fala. Libere o microfone para este site nas permissões do navegador e tente de novo.',
  'service-not-allowed': 'Este navegador não liberou o reconhecimento de fala. Tente no Chrome ou no Edge.',
  'language-not-supported': 'Este navegador não entende português.',
};
/** Sem sinal do navegador neste tempo, desiste. */
const ESPERA_INICIO = 12000;
const ESPERA_FIM = 5000;
/** Silêncio no fim, para a última palavra não ficar cortada. */
const RABO = 900;

interface Avisos {
  /** O texto até aqui (a última frase ainda pode mudar). */
  onTexto: (t: string) => void;
  onAvanco: (segundos: number) => void;
  onFim: () => void;
  onErro: (motivo: string) => void;
}

export function transcrever(blob: Blob, av: Avisos): { parar: () => void; cancelar: () => void } {
  const Motor = motor();
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  const ctx = new AudioContext();
  const saida = ctx.createMediaStreamDestination();
  ctx.createMediaElementSource(audio).connect(saida); // só para o reconhecimento: não sai nas caixas de som
  const track = saida.stream.getAudioTracks()[0];
  let rec: Fala | null = null;
  let base = '';
  let partes: string[] = [];
  let fim = false;
  let acabou = false;
  let ultimo = -1; // onde o áudio estava na última parada
  let paradas = 0; // paradas seguidas sem sair do lugar
  let espera = 0;

  const conta = (ms: number, fn: () => void) => {
    window.clearTimeout(espera);
    espera = window.setTimeout(fn, ms);
  };
  const solta = () => {
    fim = true;
    window.clearTimeout(espera);
    audio.pause();
    rec?.abort();
    track.stop();
    void ctx.close().catch(() => undefined);
    URL.revokeObjectURL(url);
  };
  const erro = (motivo: string) => {
    if (fim) return;
    solta();
    av.onErro(motivo);
  };
  const termina = () => {
    if (fim) return;
    solta();
    av.onFim();
  };
  /** Pede as últimas palavras. */
  const fecha = () => {
    acabou = true;
    if (fim) return;
    try {
      rec?.stop();
    } catch {
      /* já parado */
    }
    conta(ESPERA_FIM, termina); // o navegador às vezes não avisa que terminou
  };

  const ouve = () => {
    if (!Motor) return erro(GERAL);
    const r = (rec = new Motor());
    r.lang = 'pt-BR';
    r.continuous = true;
    r.interimResults = true;
    r.onstart = () => {
      if (fim || r !== rec) return;
      window.clearTimeout(espera);
      if (acabou) return fecha();
      void ctx.resume();
      audio.play().catch(() => erro('Este aparelho não conseguiu abrir o áudio.'));
    };
    r.onresult = (e) => {
      if (fim || r !== rec) return;
      partes = Array.from(e.results, (x) => x[0].transcript);
      av.onTexto(juntarTrechos([base, ...partes]));
    };
    r.onerror = (e) => {
      if (r !== rec || e.error === 'no-speech' || e.error === 'aborted') return;
      erro(ERROS[e.error] ?? GERAL);
    };
    r.onend = () => {
      if (fim || r !== rec) return;
      base = juntarTrechos([base, ...partes]);
      partes = [];
      if (acabou) return termina();
      audio.pause();
      paradas = audio.currentTime - ultimo < 0.5 ? paradas + 1 : 0;
      ultimo = audio.currentTime;
      if (paradas >= 3) return erro(GERAL);
      ouve();
    };
    conta(ESPERA_INICIO, () => erro(GERAL));
    try {
      r.start(track);
    } catch {
      erro(GERAL);
    }
  };

  audio.ontimeupdate = () => !fim && av.onAvanco(audio.currentTime);
  audio.onended = () => !fim && conta(RABO, fecha);
  audio.onerror = () => erro('Este aparelho não conseguiu abrir o áudio.');
  ouve();

  return {
    parar: () => {
      if (fim || acabou) return;
      audio.pause();
      fecha();
    },
    cancelar: () => !fim && solta(),
  };
}
