/**
 * Jornada (N2.14 e N2.10c): animação ao entrar, vindo de outra tela. Cada região da campanha tem a sua
 * (`src/jornada/entradas.ts`); a padrão é a opção B da prévia "Entrada na Jornada", o portal em degraus.
 * O componente monta uma vez por entrada. Com "menos movimento", não aparece.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from '../store';
import { campaign } from '../jornada/campaign';
import { entradaDe, telaDe } from '../jornada/entradas';

export function JornadaPortal() {
  const { data } = useStore();
  const ref = useRef<HTMLCanvasElement>(null);
  const [entry, setEntry] = useState(() => (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? null : entradaDe(campaign(data, data.journey))));
  useEffect(() => {
    if (!entry) return;
    const cv = ref.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return setEntry(null);
    const screen = telaDe(entry, window.innerWidth, window.innerHeight, Math.min(2, window.devicePixelRatio || 1));
    const { W, H } = screen;
    cv.width = W;
    cv.height = H;
    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - t0) / entry.ms));
      ctx.clearRect(0, 0, W, H);
      if (k < entry.open) {
        // Fundo escuro até cobrir tudo: a cena só aparece quando a animação se abre.
        ctx.fillStyle = '#050506';
        ctx.fillRect(0, 0, W, H);
      }
      entry.paint(ctx, screen, k);
      if (k < 1) raf = requestAnimationFrame(frame);
      else setEntry(null);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [entry]);
  if (!entry) return null;
  return createPortal(<canvas ref={ref} className="jn-portal" aria-hidden="true" />, document.body);
}
