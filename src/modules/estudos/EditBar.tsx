import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import type { Editor } from '@tiptap/react';
import { Icon, type IconName } from '../../ui';
import { NOTE_COLORS } from '../../noteColors';

/**
 * E82: a barra de edição única de Notas, Diário e Notebook (opção 4 da prévia).
 * Uma linha só: as ferramentas rolam para o lado; depois vêm o desfazer (fixo), a divisão e a ação do módulo
 * ("Transformar" em Notas, "Salvar" no Diário e no Notebook).
 * Arquivo leve (sem o editor em si), para Notas usar a barra também no modo caixinhas.
 */

export type EditVariant = 'notebook' | 'notas' | 'diario';
export interface EditAction {
  label: string;
  icon?: IconName;
  /** `at`: o próprio botão, para o menu pequeno abrir colado nele. */
  run: (at: HTMLElement) => void;
  /** Sempre à mostra (Notas). Sem isso, só aparece no celular enquanto digita (como o antigo "Pronto"). */
  always?: boolean;
}

export type BlockType = 'p' | 'h1' | 'h2' | 'h3' | 'ul' | 'ol' | 'task' | 'quote';
export const TYPES: { value: BlockType; label: string }[] = [
  { value: 'p', label: 'Texto' },
  { value: 'h1', label: 'Título 1' },
  { value: 'h2', label: 'Título 2' },
  { value: 'h3', label: 'Título 3' },
  { value: 'ul', label: 'Lista' },
  { value: 'ol', label: 'Lista numerada' },
  { value: 'task', label: 'Checklist' },
  { value: 'quote', label: 'Citação' },
];

export function currentType(e: Editor): BlockType {
  if (e.isActive('heading', { level: 1 })) return 'h1';
  if (e.isActive('heading', { level: 2 })) return 'h2';
  if (e.isActive('heading', { level: 3 })) return 'h3';
  if (e.isActive('taskList')) return 'task';
  if (e.isActive('bulletList')) return 'ul';
  if (e.isActive('orderedList')) return 'ol';
  if (e.isActive('blockquote')) return 'quote';
  return 'p';
}

/** Transforma o bloco onde está o cursor em outro tipo (sem apagar o texto). */
export function setType(e: Editor, t: BlockType) {
  const cur = currentType(e);
  if (cur === t) return;
  let c = e.chain().focus();
  // Sai da lista ou citação atual antes de virar outra coisa.
  if (cur === 'ul') c = c.toggleBulletList();
  else if (cur === 'ol') c = c.toggleOrderedList();
  else if (cur === 'task') c = c.toggleTaskList();
  else if (cur === 'quote') c = c.toggleBlockquote();
  if (t === 'p') c = c.setParagraph();
  else if (t === 'h1' || t === 'h2' || t === 'h3') c = c.setHeading({ level: Number(t[1]) as 1 | 2 | 3 });
  else if (t === 'ul') c = c.setParagraph().toggleBulletList();
  else if (t === 'ol') c = c.setParagraph().toggleOrderedList();
  else if (t === 'task') c = c.setParagraph().toggleTaskList();
  else if (t === 'quote') c = c.toggleBlockquote();
  c.run();
}

/** Botão da barra. onMouseDown: não tira o cursor do texto ao tocar (senão a barra some no celular). */
export function Btn({ icon, label, on, onClick, disabled, children, className = '' }: { icon?: IconName; label: string; on?: boolean; onClick: () => void; disabled?: boolean; children?: ReactNode; className?: string }) {
  return (
    <button type="button" className={`ed-btn${on ? ' on' : ''} ${className}`} aria-label={label} title={label} aria-pressed={on} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {icon ? <Icon name={icon} size={18} /> : children}
    </button>
  );
}

type Pop = 'style' | 'card' | null;

export function EditBar({
  editor: e,
  variant,
  card,
  after,
  extras,
  onUndo,
  canUndo,
  action,
  onPop,
}: {
  editor: Editor | null;
  variant: EditVariant;
  /** Cor do cartão (Notas e Diário). */
  card?: { value: string; onPick: (id: string) => void };
  /** Logo depois da lista (ex.: caixinhas em Notas). */
  after?: ReactNode;
  /** Ferramentas a mais no fim da linha (Notebook). */
  extras?: ReactNode;
  /** Desfazer próprio (sem isso, desfaz no editor). */
  onUndo?: () => void;
  canUndo?: boolean;
  action?: EditAction;
  /** Avisa quando um menu da barra abre ou fecha (para a barra não sumir no celular). */
  onPop?: (open: boolean) => void;
}) {
  const [pop, setPopState] = useState<Pop>(null);
  const box = useRef<HTMLDivElement>(null);
  const setPop = (p: Pop) => {
    setPopState(p);
    onPop?.(p !== null);
  };
  // Tocar fora fecha o menu.
  useEffect(() => {
    if (!pop) return;
    const close = (ev: PointerEvent) => {
      if (!box.current?.contains(ev.target as Node)) setPop(null);
    };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pop]);

  // C52: o menu Estilo abre para baixo e nunca passa do pé da tela; o que não couber rola dentro dele.
  const encaixar = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    const sobra = window.innerHeight - el.getBoundingClientRect().top - 22;
    if (el.scrollHeight > sobra && el.closest('.ed-menu')!.getBoundingClientRect().top >= box.current!.getBoundingClientRect().bottom) el.style.maxHeight = `${Math.max(140, sobra)}px`;
  }, []);

  const type = e ? currentType(e) : 'p';
  const undo = onUndo ?? (() => e?.chain().focus().undo().run());
  const undoOff = onUndo ? canUndo === false : !e?.can().undo();
  const always = action?.always ? ' always' : '';

  return (
    <div className="ed-bar-in" ref={box}>
      {pop === 'style' && e && (
        <div className="ed-menu" role="menu" aria-label="Estilo">
          <div className="ed-menu-scroll" ref={encaixar}>
          {TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              role="menuitemradio"
              aria-checked={type === t.value}
              className={`ed-menu-item${type === t.value ? ' on' : ''}`}
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={() => {
                setType(e, t.value);
                setPop(null);
              }}
            >
              <span className={`ed-look ed-look-${t.value}`}>
                {t.value === 'ul' ? '• ' : t.value === 'ol' ? '1. ' : t.value === 'task' ? '☐ ' : ''}
                {t.label}
              </span>
              {type === t.value && <Icon name="check" size={16} />}
            </button>
          ))}
          </div>
        </div>
      )}
      {pop === 'card' && card && (
        <div className="ed-menu ed-cards" role="radiogroup" aria-label="Cor do cartão">
          {[{ id: '', name: 'Sem cor' }, ...NOTE_COLORS].map((c) => (
            <button
              key={c.id || '_none'}
              type="button"
              role="radio"
              aria-checked={card.value === c.id}
              aria-label={c.name}
              title={c.name}
              className={`color-dot${c.id ? ` nc-${c.id}` : ' none'}${card.value === c.id ? ' on' : ''}`}
              onMouseDown={(ev) => ev.preventDefault()}
              onClick={() => {
                card.onPick(c.id);
                setPop(null);
              }}
            >
              {!c.id && <Icon name="x" size={18} />}
              {card.value === c.id && c.id && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      )}
      <div className="ed-toolbar" role="toolbar" aria-label="Formatação">
        <div className="ed-scroll">
          {variant === 'notebook' && e && (
            <button type="button" className={`ed-style${pop === 'style' ? ' on' : ''}`} aria-haspopup="menu" aria-expanded={pop === 'style'} onMouseDown={(ev) => ev.preventDefault()} onClick={() => setPop(pop === 'style' ? null : 'style')}>
              Estilo <Icon name="down" size={14} />
            </button>
          )}
          {card && <Btn icon="palette" label="Cor do cartão" on={pop === 'card'} onClick={() => setPop(pop === 'card' ? null : 'card')} />}
          {e && (
            <>
              <Btn label="Negrito" on={e.isActive('bold')} onClick={() => e.chain().focus().toggleBold().run()}>
                <b>N</b>
              </Btn>
              <Btn label="Itálico" on={e.isActive('italic')} onClick={() => e.chain().focus().toggleItalic().run()}>
                <i>I</i>
              </Btn>
              <Btn label="Realce" on={e.isActive('highlight')} onClick={() => e.chain().focus().toggleHighlight().run()}>
                <span className="ed-hl">A</span>
              </Btn>
              <Btn icon="list" label="Lista" on={e.isActive('bulletList')} onClick={() => setType(e, e.isActive('bulletList') ? 'p' : 'ul')} />
            </>
          )}
          {after}
          {e && extras}
        </div>
        <Btn icon="undo" label="Desfazer" className="ed-undo" disabled={undoOff} onClick={undo} />
        {action && (
          <>
            <span className={`ed-sep${always}`} aria-hidden="true" />
            <button type="button" className={`ed-act${always}`} onMouseDown={(ev) => ev.preventDefault()} onClick={(ev) => action.run(ev.currentTarget)}>
              {action.icon && <Icon name={action.icon} size={16} />} {action.label}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
