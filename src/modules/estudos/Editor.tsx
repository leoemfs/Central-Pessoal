import { useEffect, useRef, useState, type ReactNode } from 'react';
import { webUrl } from '../../links';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import { TextSelection } from '@tiptap/pm/state';
import StarterKit from '@tiptap/starter-kit';
import Highlight from '@tiptap/extension-highlight';
import { Color, TextStyle } from '@tiptap/extension-text-style';
import Image from '@tiptap/extension-image';
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { Placeholder } from '@tiptap/extensions';
import type { RichNode } from '../../types';
import { Field, notify, Sheet, Toggle } from '../../ui';
import { useStore } from '../../store';
import { appName, parseVideoLink, type VideoLink } from '../../videoLink';
import { useVideoTitle, VideoThumb } from '../../VideoCard';
import { addMusic } from '../../musicas';
import { uid } from '../../utils';
import { VideoCardNode } from './videoNode';
import { Btn, EditBar, setType, type EditAction, type EditVariant } from './EditBar';

/**
 * Editor de texto rico (N11.2; E82: o mesmo em Notas, Diário e Notebook).
 * - O conteúdo é sempre o mesmo documento (JSON), no computador e no celular.
 * - Barra única (`EditBar`): uma linha que rola + desfazer e ação fixos à direita.
 * - Salva sozinho, pouco depois de parar de digitar.
 */

const COLORS: { name: string; value: string | null }[] = [
  { name: 'Padrão', value: null },
  { name: 'Vermelho', value: '#ef4444' },
  { name: 'Laranja', value: '#f97316' },
  { name: 'Verde', value: '#22c55e' },
  { name: 'Azul', value: '#3b82f6' },
  { name: 'Roxo', value: '#a855f7' },
];

/** Sobe ou desce o bloco inteiro onde está o cursor (parágrafo, lista, alternante, imagem…). */
function moveBlock(e: Editor, dir: -1 | 1) {
  const { state, view } = e;
  const { $from } = state.selection;
  const index = $from.index(0);
  const target = index + dir;
  if (target < 0 || target >= state.doc.childCount) return;
  const node = state.doc.child(index);
  const other = state.doc.child(target);
  const start = $from.depth === 0 ? $from.pos : $from.before(1);
  const to = dir < 0 ? start - other.nodeSize : start + other.nodeSize;
  const tr = state.tr.delete(start, start + node.nodeSize).insert(to, node);
  tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(to + 1, tr.doc.content.size))));
  view.dispatch(tr.scrollIntoView());
  view.focus();
}

/**
 * Transforma o bloco atual em alternante: o texto do bloco vira o título e o cursor vai para dentro,
 * já aberto. (Em listas e outros blocos compostos, envolve o bloco inteiro.)
 */
function makeToggle(e: Editor) {
  const { $from } = e.state.selection;
  const node = $from.depth === 1 ? $from.parent : null;
  if (!node || !node.isTextblock || node.type.name === 'codeBlock') {
    e.chain().focus().setDetails().updateAttributes('details', { open: true }).run();
    return;
  }
  const start = $from.before(1);
  const summary = node.content.toJSON() as RichNode[] | null;
  e.chain()
    .focus()
    .insertContentAt(
      { from: start, to: start + node.nodeSize },
      { type: 'details', attrs: { open: true }, content: [{ type: 'detailsSummary', ...(summary ? { content: summary } : {}) }, { type: 'detailsContent', content: [{ type: 'paragraph' }] }] },
    )
    .setTextSelection(start + 2 + node.content.size + 3)
    .run();
}

/** Reduz a foto (lado maior até 1280px, JPEG) para não pesar no aparelho nem no backup. */
function shrinkImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('imagem'));
    };
    img.src = url;
  });
}

/**
 * E42: no celular, a faixa de formatação fica colada em cima do teclado. Se a linha do cursor ficar
 * atrás dela (ou do teclado), a página rola o suficiente para o cursor aparecer logo acima da faixa.
 */
function keepCaretVisible(e: Editor) {
  requestAnimationFrame(() => {
    // Saiu da tela logo depois de digitar: o editor já foi fechado e não há mais cursor para mostrar.
    if (e.isDestroyed) return;
    const bar = e.view.dom.closest('.ed')?.querySelector('.ed-bar') as HTMLElement | null;
    if (!bar || getComputedStyle(bar).position !== 'fixed') return;
    let caret: { top: number; bottom: number };
    try {
      caret = e.view.coordsAtPos(e.state.selection.head);
    } catch {
      return;
    }
    const limit = bar.getBoundingClientRect().top - 16;
    // No Diário em tela cheia (E97), quem rola é a própria tela, não a página.
    const rola = e.view.dom.closest('.dia-rola') ?? window;
    if (caret.bottom > limit) rola.scrollBy({ top: caret.bottom - limit, behavior: 'auto' });
    else if (caret.top < 70) rola.scrollBy({ top: caret.top - 70, behavior: 'auto' });
  });
}

export default function RichEditor({
  doc,
  onChange,
  placeholder = 'Escreva aqui o que aprendeu…',
  variant = 'notebook',
  card,
  after,
  onUndo,
  canUndo,
  action,
  label = 'Conteúdo da página',
  autoFocus = false,
}: {
  doc: RichNode;
  onChange: (doc: RichNode) => void;
  placeholder?: string;
  /** E82: o mesmo editor em Notas, Diário e Notebook; muda só o que a barra mostra. */
  variant?: EditVariant;
  card?: { value: string; onPick: (id: string) => void };
  after?: ReactNode;
  onUndo?: () => void;
  canUndo?: boolean;
  action?: EditAction;
  label?: string;
  autoFocus?: boolean;
}) {
  // E42: no celular, a barra de formatação aparece editando, colada em cima do teclado.
  const [focused, setFocused] = useState(false);
  const [pop, setPop] = useState(false);
  const [colors, setColors] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  // M70: link do YouTube colado: pergunta se vira card.
  const [pasted, setPasted] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef(onChange);
  latest.current = onChange;
  const pending = useRef<Editor | null>(null);
  const flush = () => {
    window.clearTimeout(timer.current);
    if (pending.current) latest.current(pending.current.getJSON() as RichNode);
    pending.current = null;
  };
  const notebook = variant === 'notebook';

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] }, link: { openOnClick: false, isAllowedUri: (u) => !!webUrl(u), autolink: true, HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' } } }),
      Highlight,
      TextStyle,
      Color,
      TaskList,
      TaskItem.configure({ nested: true, a11y: { checkboxLabel: (n, on) => `${n.firstChild?.textContent || 'Item vazio'}: ${on ? 'feito' : 'a fazer'}` } }),
      Image.configure({ allowBase64: true }),
      VideoCardNode,
      Details.configure({ persist: true, HTMLAttributes: { class: 'ed-details' } }),
      DetailsSummary,
      DetailsContent,
      Placeholder.configure({ placeholder: ({ node }) => (node.type.name === 'detailsSummary' ? 'Título do alternante' : node.type.name === 'heading' ? 'Título' : placeholder), includeChildren: true }),
    ],
    content: doc,
    autofocus: autoFocus ? 'end' : false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: { class: 'ed-content', 'aria-label': label, role: 'textbox', 'aria-multiline': 'true' },
      handlePaste: (_view, event) => {
        const text = event.clipboardData?.getData('text/plain')?.trim() ?? '';
        if (!parseVideoLink(text)) return false;
        setPasted(text);
        return true;
      },
    },
    onUpdate: ({ editor: e }) => {
      pending.current = e;
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(flush, 500);
    },
    onFocus: ({ editor: e }) => {
      setFocused(true);
      // O teclado leva um instante para abrir: confere de novo depois.
      window.setTimeout(() => keepCaretVisible(e), 350);
    },
    onSelectionUpdate: ({ editor: e }) => keepCaretVisible(e),
    onBlur: () => {
      flush();
      setFocused(false);
    },
  });

  // Ao sair da página (ou fechar o app), salva o que ainda estava esperando.
  useEffect(() => {
    const onHide = () => flush();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onHide);
    return () => {
      flush();
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onHide);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!editor) return null;
  const e = editor;
  const inDetails = e.isActive('details');
  const index = e.state.selection.$from.index(0);

  async function addImage(f: File | undefined) {
    if (!f) return;
    try {
      const src = await shrinkImage(f);
      if (src.length > 900_000) notify('Imagem grande', 'Ela foi guardada, mas muitas imagens grandes deixam o backup pesado.');
      e.chain().focus().setImage({ src, alt: f.name }).run();
    } catch {
      notify('Não foi possível usar esta imagem');
    }
  }

  // Ferramentas a mais do Notebook, no fim da linha que rola.
  const extras = notebook ? (
    <>
      <Btn icon="tasks" label="Checklist" on={e.isActive('taskList')} onClick={() => setType(e, e.isActive('taskList') ? 'p' : 'task')} />
      <Btn label="Sublinhado" on={e.isActive('underline')} onClick={() => e.chain().focus().toggleUnderline().run()}>
        <u>S</u>
      </Btn>
      <Btn label="Lista numerada" on={e.isActive('orderedList')} onClick={() => setType(e, e.isActive('orderedList') ? 'p' : 'ol')}>
        <span className="ed-txt">1.</span>
      </Btn>
      <Btn label="Citação" on={e.isActive('blockquote')} onClick={() => setType(e, e.isActive('blockquote') ? 'p' : 'quote')}>
        <span className="ed-txt">“”</span>
      </Btn>
      <Btn label={inDetails ? 'Desfazer o alternante' : 'Alternante (recolher e expandir)'} on={inDetails} onClick={() => (inDetails ? e.chain().focus().unsetDetails().run() : makeToggle(e))}>
        <span className="ed-txt">▸</span>
      </Btn>
      <Btn label="Divisor" onClick={() => e.chain().focus().setHorizontalRule().run()}>
        <span className="ed-txt">—</span>
      </Btn>
      <Btn icon="link" label="Link" on={e.isActive('link')} onClick={() => setLink((e.getAttributes('link').href as string | undefined) ?? '')} />
      <Btn icon="palette" label="Cor do texto" on={colors} onClick={() => setColors((v) => !v)} />
      <Btn icon="image" label="Imagem" onClick={() => file.current?.click()} />
      <Btn icon="up" label="Subir o bloco" disabled={index === 0} onClick={() => moveBlock(e, -1)} />
      <Btn icon="down" label="Descer o bloco" disabled={index >= e.state.doc.childCount - 1} onClick={() => moveBlock(e, 1)} />
    </>
  ) : undefined;

  // "Salvar" do Notebook: guarda na hora e fecha o teclado (era o "Pronto").
  const act: EditAction | undefined =
    action ??
    (notebook
      ? {
          label: 'Salvar',
          icon: 'check',
          run: () => {
            setColors(false);
            flush();
            e.commands.blur();
            (document.activeElement as HTMLElement | null)?.blur();
          },
        }
      : undefined);

  return (
    <div className={`ed v-${variant}${focused || colors || pop || link !== null ? ' editing' : ''}`}>
      {/* Barra e cores juntas num bloco preso: as cores acompanham a barra ao rolar. */}
      <div className="ed-bar">
        <EditBar
          editor={e}
          variant={variant}
          card={card}
          after={after}
          extras={extras}
          onUndo={onUndo}
          canUndo={canUndo}
          onPop={setPop}
          action={
            act && {
              ...act,
              run: (at) => {
                flush();
                act.run(at);
              },
            }
          }
        />
        {colors && (
          <div className="ed-colors" role="group" aria-label="Cor do texto">
            {COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                className="ed-swatch"
                aria-label={c.name}
                title={c.name}
                style={c.value ? { background: c.value } : undefined}
                onMouseDown={(ev) => ev.preventDefault()}
                onClick={() => {
                  if (c.value) e.chain().focus().setColor(c.value).run();
                  else e.chain().focus().unsetColor().run();
                  setColors(false);
                }}
              >
                {!c.value && 'A'}
              </button>
            ))}
          </div>
        )}
      </div>
      <EditorContent editor={e} />
      <input ref={file} type="file" accept="image/*" hidden onChange={(ev) => (addImage(ev.target.files?.[0]), (ev.target.value = ''))} />
      {pasted !== null && (
        <PastedLinkSheet
          initial={pasted}
          onClose={() => setPasted(null)}
          // Um parágrafo logo depois, para o cursor não ficar em cima do card (digitar apagaria o card).
          onCard={(v, title) => e.chain().focus().insertContent([{ type: 'videoCard', attrs: { url: v.url, title } }, { type: 'paragraph' }]).run()}
          onLink={(href) => e.chain().focus().insertContent([{ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }, { type: 'text', text: ' ' }]).run()}
        />
      )}
      {link !== null && (
        <LinkSheet
          href={link}
          onClose={() => setLink(null)}
          onSave={(href) => {
            if (!href) e.chain().focus().extendMarkRange('link').unsetLink().run();
            else if (e.state.selection.empty && !e.isActive('link')) e.chain().focus().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
            else e.chain().focus().extendMarkRange('link').setLink({ href }).run();
          }}
        />
      )}
    </div>
  );
}

/** M70: "Link colado" (link do YouTube ou YT Music): inserir como card, só o link, e também guardar em Músicas de estudo. */
function PastedLinkSheet({ initial, onClose, onCard, onLink }: { initial: string; onClose: () => void; onCard: (v: VideoLink, title: string) => void; onLink: (href: string) => void }) {
  const { update } = useStore();
  const [url, setUrl] = useState(initial);
  const [title, setTitle] = useState('');
  const [music, setMusic] = useState(false);
  const v = parseVideoLink(url);
  const auto = useVideoTitle(v);
  const link = v?.url ?? webUrl(url);
  const name = title.trim() || auto || (v?.kind === 'playlist' ? 'Playlist' : 'Vídeo');
  function finish(run: () => void) {
    run();
    if (music && v) {
      update((d) => ({ ...d, study: addMusic(d.study, { id: uid(), title: name, url: v.url, cat: null, createdAt: new Date().toISOString() }) }));
      notify('Guardado em Músicas de estudo');
    }
    onClose();
  }
  return (
    <Sheet
      title="Link colado"
      onClose={onClose}
      footer={
        <div className="btn-row">
          <button type="button" className="btn ghost" disabled={!link} onClick={() => finish(() => link && onLink(link))}>
            Só o link
          </button>
          <button type="button" className="btn primary" disabled={!v} onClick={() => v && finish(() => onCard(v, name))}>
            Inserir como card
          </button>
        </div>
      }
    >
      <div className="form">
        <Field label="Endereço">
          <input className="input" value={url} onChange={(ev) => setUrl(ev.target.value)} inputMode="url" />
        </Field>
        {v ? (
          <div className="mu-found">
            <VideoThumb v={v} />
            <span className="vc-text">
              <span className="ok">Encontrado</span>
              <b>{name}</b>
              <small>
                {appName(v)} · {v.kind === 'playlist' ? 'Playlist' : 'Vídeo'}
              </small>
            </span>
          </div>
        ) : (
          <p className="muted small">Este endereço não é do YouTube: entra como link comum.</p>
        )}
        <Field label="Título" hint={auto ? 'Veio do YouTube; dá para trocar.' : 'Se o título não vier sozinho, escreva aqui.'}>
          <input className="input" value={title} onChange={(ev) => setTitle(ev.target.value)} placeholder={auto || 'Ex.: PROCV em 10 minutos'} />
        </Field>
        {v && (
          <div className="toggle-row">
            <span>Também salvar em Músicas de estudo</span>
            <Toggle label="Também salvar em Músicas de estudo" checked={music} onChange={setMusic} />
          </div>
        )}
      </div>
    </Sheet>
  );
}

function LinkSheet({ href, onClose, onSave }: { href: string; onClose: () => void; onSave: (href: string) => void }) {
  const [url, setUrl] = useState(href);
  const done = (v: string) => {
    const link = webUrl(v);
    if (v.trim() && !link) return notify('Link não reconhecido', 'Use o endereço de um site (ex.: https://site.com).');
    onSave(link ?? '');
    onClose();
  };
  return (
    <Sheet
      title="Link"
      onClose={onClose}
      footer={
        <div className="btn-row">
          {href && (
            <button type="button" className="btn danger" onClick={() => done('')}>
              Tirar o link
            </button>
          )}
          <button type="button" className="btn primary" onClick={() => done(url)}>
            Salvar
          </button>
        </div>
      }
    >
      <Field label="Endereço" hint="Selecione um texto antes para transformá-lo em link. Sem seleção, o próprio endereço entra no texto.">
        <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" inputMode="url" autoFocus />
      </Field>
    </Sheet>
  );
}
