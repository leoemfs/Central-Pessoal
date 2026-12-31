import { type Ref, type TextareaHTMLAttributes, useLayoutEffect, useRef } from 'react';

/** iPhone antigo não sabe crescer sozinho (`field-sizing`): a altura vai por conta. */
const CRESCE = typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');

/**
 * C51: campo curto (título, item da lista, resumo) que **quebra linha** em vez de sumir pela direita.
 * O texto continua sendo uma linha só: Enter não entra nele (`onEnter`) e colar com quebra vira espaço.
 */
export function CampoQuebra({ value, onTexto, onEnter, onKeyDown, className = '', campo, ...props }: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'onChange'> & {
  value: string;
  onTexto: (texto: string) => void;
  onEnter?: () => void;
  campo?: Ref<HTMLTextAreaElement>;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const altura = () => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  useLayoutEffect(() => {
    if (!CRESCE) altura();
  }, [value]);
  useLayoutEffect(() => {
    const el = ref.current;
    if (CRESCE || !el) return;
    let largura = el.clientWidth;
    const olho = new ResizeObserver(() => {
      if (el.clientWidth === largura) return;
      largura = el.clientWidth;
      altura();
    });
    olho.observe(el);
    return () => olho.disconnect();
  }, []);
  return (
    <textarea
      {...props}
      ref={(el) => {
        ref.current = el;
        if (typeof campo === 'function') campo(el);
        else if (campo) campo.current = el;
      }}
      rows={1}
      className={`campo-quebra ${className}`.trim()}
      value={value}
      onChange={(e) => {
        // Teclado que manda a quebra direto, sem a tecla Enter.
        if ((e.nativeEvent as InputEvent).inputType === 'insertLineBreak') return onEnter?.();
        onTexto(e.target.value.replace(/\s*\n\s*/g, ' '));
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
          e.preventDefault();
          onEnter?.();
          return;
        }
        onKeyDown?.(e);
      }}
    />
  );
}
