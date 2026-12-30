/** O reconhecimento de fala do próprio navegador: usado no + segurado (M47) e no Transcrever das notas em áudio (M56.3). */
export interface Fala {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  /** O microfone abriu de fato (no iPhone, depois do `onstart`). */
  onaudiostart: (() => void) | null;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  /** Sem `track`, ouve o microfone. Com um áudio pronto, só no computador (ver `podeTranscrever`). */
  start: (track?: MediaStreamTrack) => void;
  stop: () => void;
  abort: () => void;
}
export const motor = (): (new () => Fala) | null => {
  const w = window as unknown as { SpeechRecognition?: new () => Fala; webkitSpeechRecognition?: new () => Fala };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
