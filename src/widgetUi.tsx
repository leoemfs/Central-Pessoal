import type { MouseEvent, ReactNode } from 'react';
import { Cabe } from './Cabe';
import { go } from './router';

/**
 * E81: peças dos widgets novos do Início, no visual do jeito A (catálogo https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf):
 * rótulo pequeno em cima, número grande, linhas com botão e pílulas no pé (cheia = ação principal, contorno = secundária).
 * A cor vem do lugar da grade (cor do módulo); aqui só o desenho.
 */

/** Widget inteiro: tocar fora dos botões abre `to` (`#/<módulo>/...`). */
export function W({ to, label, size, className, children }: { to: string; label: string; size: 'P' | 'M' | 'G'; className?: string; children: ReactNode }) {
  const open = (e: MouseEvent) => {
    // Toques dentro das folhas abertas pelo widget (portal) também sobem até aqui: esses não abrem o módulo.
    if (!e.currentTarget.contains(e.target as Node)) return;
    if (!(e.target as Element).closest('button, a, input')) go(to);
  };
  return (
    <section className={`card wd wd-${size}${className ? ` ${className}` : ''}`} aria-label={label} onClick={open}>
      {children}
    </section>
  );
}

export function WHead({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="wd-head">
      <span>{children}</span>
      {right !== undefined && <span>{right}</span>}
    </div>
  );
}

/** `cabe`: valor em dinheiro, sempre numa linha; a letra só diminui quando não cabe. */
export function WBig({ children, tone, cabe }: { children: ReactNode; tone?: 'red'; cabe?: boolean }) {
  if (cabe) return <Cabe as="div" className={`wd-big cabe${tone ? ` ${tone}` : ''}`}>{children}</Cabe>;
  return <div className={`wd-big${tone ? ` ${tone}` : ''}`}>{children}</div>;
}

export function WMeta({ children }: { children: ReactNode }) {
  return <div className="wd-meta">{children}</div>;
}

/** Linha com texto, detalhe e (opcional) botão pequeno. */
export function WRow({ children, detail, alert, action }: { children: ReactNode; detail?: ReactNode; alert?: boolean; action?: ReactNode }) {
  return (
    <div className={`wd-row${alert ? ' wd-late' : ''}`}>
      <span className="wd-row-t">{children}</span>
      {detail !== undefined && <em>{detail}</em>}
      {action}
    </div>
  );
}

/** Botão pequeno da linha: cheio (ação principal) ou `ghost` (contorno, ação secundária). */
export function WSmallBtn({ label, onClick, children, ghost }: { label: string; onClick: () => void; children: ReactNode; ghost?: boolean }) {
  return (
    <button type="button" className={`wd-sbtn${ghost ? ' ghost' : ''}`} aria-label={label} onClick={onClick}>
      {children}
    </button>
  );
}

/** Pílulas no pé do widget: a primeira cheia, as outras com contorno. */
export interface WBtn {
  label: string;
  /** Nome completo para leitor de tela, quando o rótulo é curto. */
  aria?: string;
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
}

export function WBtns({ items }: { items: WBtn[] }) {
  return (
    <div className="wd-btns">
      {items.map((b, k) => (
        <button key={b.label} type="button" className={k === 0 ? 'on' : ''} aria-label={b.aria} onClick={b.onClick}>
          {b.label}
        </button>
      ))}
    </div>
  );
}
