import { Icon } from './ui';

/** M81: quem escuta é o `VozHost` (a mesma folha da voz, só que escrevendo). */
export const ESCREVER = 'cp-escrever';
export const abrirEscrever = () => window.dispatchEvent(new Event(ESCREVER));

/** M81: "Escreva qualquer coisa…", a primeira linha de todo menu do + (`quick-list`). `onOpen` fecha o menu. */
export function EscreverLinha({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      className="esc-open"
      onClick={() => {
        onOpen();
        abrirEscrever();
      }}
    >
      <Icon name="edit" size={19} />
      Escreva qualquer coisa…
    </button>
  );
}
