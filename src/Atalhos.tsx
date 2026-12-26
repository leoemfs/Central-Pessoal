import { useEffect, useRef, useState } from 'react';
import { ATALHOS } from './atalhos';
import { lerAtalho, prenderTab, salvarJanela } from './teclas';
import { Sheet } from './ui';

let abrir: (() => void) | null = null;
/** Mostra a lista de atalhos (a mesma do "?"). */
export const openAtalhos = () => abrir?.();

/** E93 parte 2: escuta o teclado no app todo (uma vez só, no App). ← e → ficam em `MonthNav` e `WeekNav`. */
export function Atalhos({ novo, busca }: { novo: () => void; busca: () => void }) {
  const [open, setOpen] = useState(false);
  const fns = useRef({ novo, busca });
  fns.current = { novo, busca };
  useEffect(() => {
    abrir = () => setOpen(true);
    const onKey = (e: KeyboardEvent) => {
      prenderTab(e);
      const a = lerAtalho(e);
      if (a !== 'novo' && a !== 'busca' && a !== 'ajuda') return;
      // Senão a letra cairia no campo que a janela já abre com o cursor.
      e.preventDefault();
      if (e.repeat) return;
      if (a === 'novo') fns.current.novo();
      else if (a === 'busca') fns.current.busca();
      else setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keydown', salvarJanela, true);
    return () => {
      abrir = null;
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keydown', salvarJanela, true);
    };
  }, []);
  if (!open) return null;
  return (
    <Sheet title="Atalhos do teclado" onClose={() => setOpen(false)}>
      <ul className="atalhos">
        {ATALHOS.map((a) => (
          <li key={a.faz}>
            <span>{a.faz}</span>
            <span className="atalho-teclas">
              {a.teclas.map((t) => (
                <kbd key={t}>{t}</kbd>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="muted small">As letras não valem enquanto você escreve num campo.</p>
    </Sheet>
  );
}
