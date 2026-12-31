import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { SECTIONS } from './App';
import { guiaDaTecla } from './teclas';
import { fecharGuiaDe, guiasAbertas, irParaGuia, ouvirGuias, ultimaQueSaiu } from './router';
import { Icon, notify } from './ui';
import { MAX_GUIAS } from './telasAbertas';

const secao = (key: string) => SECTIONS.find((s) => s.path === key);

/** E110: as telas abertas em guias, na linha presa do topo (no lugar do caminho). `atual` = módulo à vista. */
export function Guias({ atual }: { atual: string }) {
  const guias = useSyncExternalStore(ouvirGuias, guiasAbertas).filter((g) => secao(g.key));
  const fila = useRef<HTMLDivElement>(null);
  const lista = useRef(guias);
  lista.current = guias;

  // Passou do limite: a guia que saiu sozinha é avisada (a de antes de esta fileira aparecer, não).
  const saiu = useSyncExternalStore(ouvirGuias, ultimaQueSaiu);
  const [vista] = useState(() => ({ saiu }));
  useEffect(() => {
    if (!saiu || saiu === vista.saiu) return;
    vista.saiu = saiu;
    const nome = secao(saiu.key)?.label;
    if (nome) notify(`${nome} fechou sozinha`, `O limite é de ${MAX_GUIAS} guias: sai a usada há mais tempo.`);
  }, [saiu, vista]);

  // A guia à vista nunca fica escondida na ponta.
  useEffect(() => {
    const f = fila.current;
    const el = f?.querySelector<HTMLElement>('.guia.on');
    if (!f || !el) return;
    const a = f.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    if (b.left < a.left) f.scrollLeft -= a.left - b.left + 24;
    else if (b.right > a.right) f.scrollLeft += b.right - a.right + 24;
  }, [atual, guias.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const i = guiaDaTecla(e);
      const g = i === null ? undefined : lista.current[i];
      if (!g) return;
      e.preventDefault();
      if (!e.repeat) irParaGuia(g.key);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const fechar = (key: string) => {
    const dentro = fila.current?.contains(document.activeElement);
    fecharGuiaDe(key);
    // O foco estava no × que sumiu: vai para a guia à vista.
    if (dentro) window.setTimeout(() => fila.current?.querySelector<HTMLElement>('.guia.on .guia-ir')?.focus({ preventScroll: true }), 60);
  };

  return (
    <nav className="guias" aria-label="Guias abertas">
      <div className="guias-fila" ref={fila}>
        {guias.map((g, i) => {
          const s = secao(g.key)!;
          const on = g.key === atual;
          const fixa = g.key === 'inicio';
          return (
            <div
              key={g.key}
              className={`guia${on ? ' on' : ''}${fixa ? ' fixa' : ''}`}
              onMouseDown={(e) => e.button === 1 && e.preventDefault()}
              onAuxClick={(e) => {
                if (e.button !== 1 || fixa) return;
                e.preventDefault();
                fechar(g.key);
              }}
            >
              <button type="button" className="guia-ir" aria-current={on ? 'page' : undefined} title={`${s.label} (Alt + ${i + 1})`} onClick={() => irParaGuia(g.key)}>
                <Icon name={s.icon} size={18} />
                <span>{s.label}</span>
              </button>
              {!fixa && (
                <button type="button" className="guia-x" aria-label={`Fechar ${s.label}`} title="Fechar" onClick={() => fechar(g.key)}>
                  <Icon name="x" size={14} />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}
