import { useState } from 'react';
import { destacar, lerTexto, type TextoLivre } from './textoLivre';
import { Field } from './ui';
import { todayISO } from './utils';

/**
 * M27: "Escreva do seu jeito", no topo do compromisso novo e da tarefa nova (e, desde o E79, nas folhas curtas dos
 * widgets da Agenda). A cada letra, preenche os campos de baixo. `onEnter`: salvar com o Enter do teclado.
 */
export function EscrevaRapido({ exemplo, local, repete = local, onRead, onEnter }: { exemplo: string; local?: boolean; repete?: boolean; onRead: (r: TextoLivre) => void; onEnter?: () => void }) {
  const [frase, setFrase] = useState('');
  const spans = frase ? lerTexto(frase, todayISO(), { local, repete }).spans : [];
  return (
    <Field label="Escreva do seu jeito">
      <input
        className="input"
        value={frase}
        autoFocus
        placeholder={`Ex.: ${exemplo}`}
        onKeyDown={(e) => e.key === 'Enter' && onEnter?.()}
        onChange={(e) => {
          setFrase(e.target.value);
          onRead(lerTexto(e.target.value, todayISO(), { local, repete }));
        }}
      />
      {spans.length > 0 && (
        <span className="er-read">
          Entendi: {destacar(frase, spans).map((p, i) => (p.on ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
        </span>
      )}
    </Field>
  );
}
