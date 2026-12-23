import { useState } from 'react';
import { destacar, lerTexto, type TextoLivre } from './textoLivre';
import { Field } from './ui';
import { todayISO } from './utils';

/** M27: "Escreva do seu jeito", no topo do compromisso novo e da tarefa nova. A cada letra, preenche os campos de baixo. */
export function EscrevaRapido({ exemplo, local, onRead }: { exemplo: string; local?: boolean; onRead: (r: TextoLivre) => void }) {
  const [frase, setFrase] = useState('');
  const spans = frase ? lerTexto(frase, todayISO(), { local, repete: local }).spans : [];
  return (
    <Field label="Escreva do seu jeito">
      <input
        className="input"
        value={frase}
        autoFocus
        placeholder={`Ex.: ${exemplo}`}
        onChange={(e) => {
          setFrase(e.target.value);
          onRead(lerTexto(e.target.value, todayISO(), { local, repete: local }));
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
