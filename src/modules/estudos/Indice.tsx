/**
 * M78: índice do Notebook, com as páginas, os títulos da página aberta e a marca de onde a pessoa está.
 * - Sobra largura ao lado do texto: painel fixo à esquerda (recolher fica guardado).
 * - Não sobra (tablet, ou menu e Notificações abertos): botão "Índice" flutuando; o painel abre por cima do texto.
 * - Celular: ⋮ › Índice, numa janela de baixo.
 * Fica fora do editor (o mesmo de Notas e Diário): lê os títulos do `doc` e pula pela posição deles na tela.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import type { Editor } from '@tiptap/react';
import { currentHeading, docHeadings, indexRows, type DocHeading } from '../../indice';
import { go } from '../../router';
import { useStore } from '../../store';
import type { StudyNotebook, StudyPage } from '../../types';
import { Icon, Sheet, useBackToClose } from '../../ui';

/** Tablet e computador (igual ao E88): no celular, mesmo deitado, o índice é uma janela. */
const bigMq = () => window.matchMedia('(min-width: 700px) and (min-height: 500px)');
const useBig = () =>
  useSyncExternalStore(
    (cb) => {
      const m = bigMq();
      m.addEventListener('change', cb);
      return () => m.removeEventListener('change', cb);
    },
    () => bigMq().matches,
    () => false,
  );

/** Largura mínima do meio da tela para o painel caber ao lado do texto (216 do painel + vão + leitura confortável). */
const FITS = 740;

/** Títulos à vista no editor, na mesma ordem (e com os mesmos cortes) de `docHeadings`. */
const domHeadings = () => [...document.querySelectorAll<HTMLElement>('.nbx .ed-content :is(h1, h2, h3)')].filter((el) => el.textContent?.trim());

/** Quanto do alto da tela está coberto pela barra de cima e pela barra do editor (só quando elas ficam presas). */
function covered(): number {
  const top = document.querySelector<HTMLElement>('.topbar');
  // No computador não há barra de cima: quem cobre é a linha do caminho (E109).
  const head = top && getComputedStyle(top).display !== 'none' ? top.offsetHeight : (document.querySelector<HTMLElement>('.desk-head')?.offsetHeight ?? 0);
  const bar = document.querySelector<HTMLElement>('.nbx .ed-bar');
  const cs = bar && getComputedStyle(bar);
  if (!bar || !cs || cs.display === 'none' || cs.position !== 'sticky') return head;
  return Math.max(parseFloat(cs.top) || 0, head) + bar.offsetHeight;
}

/**
 * Abre os alternantes fechados em volta do título nº `i` (fica salvo aberto, como no toque na setinha).
 * Pelo editor, e não com um clique na setinha: o clique põe o cursor no texto e abriria o teclado.
 */
function openAround(i: number) {
  const editor = (document.querySelector('.nbx .ed-content') as (Element & { editor?: Editor }) | null)?.editor;
  if (!editor) return;
  const { doc, tr } = editor.state;
  let k = -1;
  doc.descendants((node, pos) => {
    if (node.type.name !== 'heading' || !node.textContent.trim() || ++k !== i) return k < i;
    const $at = doc.resolve(pos);
    for (let d = $at.depth; d > 0; d--) if ($at.node(d).type.name === 'details' && !$at.node(d).attrs.open) tr.setNodeAttribute($at.before(d), 'open', true);
    return false;
  });
  if (tr.docChanged) editor.view.dispatch(tr.setMeta('addToHistory', false));
}

function scrollToHeading(i: number) {
  openAround(i);
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  // Um quadro depois: abrir um alternante muda a altura do texto.
  requestAnimationFrame(() => {
    const el = domHeadings()[i];
    if (el) window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - covered() - 14, behavior });
  });
}

/** A janela tem uma entrada no histórico: só depois de ela sair (e o navegador repor a rolagem) dá para pular. */
function afterBack(run: () => void) {
  let done = false;
  const once = () => {
    if (done) return;
    done = true;
    window.removeEventListener('popstate', once);
    requestAnimationFrame(() => requestAnimationFrame(run));
  };
  window.addEventListener('popstate', once);
  window.setTimeout(once, 400);
}

/** Onde estou no texto. Depois de um pulo, a marca fica no título escolhido até a pessoa rolar (o fim da página pode não alcançar). */
function useSpy(on: boolean, key: string): [number, (i: number) => void] {
  const [at, setAt] = useState(-1);
  const pinned = useRef(false);
  useEffect(() => {
    pinned.current = false;
    if (!on) return;
    let raf = 0;
    const measure = () => {
      raf = 0;
      if (pinned.current) return;
      setAt(currentHeading(domHeadings().map((el) => (el.getClientRects().length ? el.getBoundingClientRect().top : null)), covered() + 24));
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const free = () => {
      pinned.current = false;
    };
    const moves = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const;
    ask();
    window.addEventListener('scroll', ask, { passive: true });
    moves.forEach((m) => window.addEventListener(m, free, { passive: true, capture: true }));
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      moves.forEach((m) => window.removeEventListener(m, free, { capture: true }));
    };
  }, [on, key]);
  const pin = useCallback((i: number) => {
    pinned.current = true;
    setAt(i);
  }, []);
  return [at, pin];
}

type ListProps = { nb: StudyNotebook; page: StudyPage; heads: DocHeading[]; at: number; onPage: (id: string) => void; onHead: (i: number) => void; onNew: () => void };

function IndexList({ nb, page, heads, at, onPage, onHead, onNew }: ListProps) {
  const rows = useMemo(() => indexRows(nb, page.id), [nb, page.id]);
  const box = useRef<HTMLDivElement>(null);
  // O lugar atual fica sempre à vista, rolando só a lista (nunca a página).
  useEffect(() => {
    const b = box.current;
    const el = b?.querySelector<HTMLElement>('[aria-current="location"]') ?? b?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!b || !el) return;
    const br = b.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.top < br.top + 8) b.scrollTop += r.top - br.top - 40;
    else if (r.bottom > br.bottom - 8) b.scrollTop += r.bottom - br.bottom + 40;
  }, [at, page.id]);
  return (
    <>
      <div className="nbx-list" ref={box}>
        <ul>
          {rows.map(({ page: p, depth, hidden }) => {
            const on = p.id === page.id;
            return (
              <li key={p.id}>
                <button type="button" className={`nbx-page${depth ? ' sub' : ''}${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined} title={p.name} onClick={() => onPage(p.id)}>
                  <span>{p.name}</span>
                  {hidden > 0 && <small aria-label={`${hidden} subpáginas`}>{hidden}</small>}
                </button>
                {on && heads.length > 0 && (
                  <ul className={`nbx-heads${depth ? ' sub' : ''}`}>
                    {heads.map((h, i) => (
                      <li key={i}>
                        <button type="button" className={`nbx-head d${h.depth}${at === i ? ' on' : ''}`} aria-current={at === i ? 'location' : undefined} title={h.text} onClick={() => onHead(i)}>
                          <span>{h.text}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <button type="button" className="nbx-new" onClick={onNew}>
        <Icon name="plus" size={16} /> Nova página
      </button>
    </>
  );
}

/** Painel que abre por cima do texto, em cima do botão. Tocar fora, Esc ou o voltar fecham. */
function Pop({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useBackToClose(onClose);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      <div className="nbx-scrim" onClick={onClose} aria-hidden="true" />
      <nav className="nbx-panel nbx-pop" aria-label="Índice do notebook">
        {children}
      </nav>
    </>
  );
}

/** Painel fixo: a altura acompanha o que sobra na tela (no alto da página ele começa mais embaixo; no fim, acaba mais em cima), e "Nova página" fica sempre à vista. */
function Side({ children }: { children: ReactNode }) {
  const el = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    let raf = 0;
    const measure = () => {
      raf = 0;
      const side = el.current;
      const body = side?.parentElement?.querySelector<HTMLElement>(':scope > .nbx-body');
      if (!side || !body) return;
      const r = body.getBoundingClientRect();
      side.style.setProperty('--nbx-y', `${Math.max(parseFloat(getComputedStyle(side).top) || 0, Math.round(r.top))}px`);
      // No fim de uma página comprida, o painel encolhe junto com o texto (senão o alto dele sairia da tela).
      side.style.setProperty('--nbx-end', `${r.height > window.innerHeight ? Math.max(0, Math.round(window.innerHeight - r.bottom)) : 0}px`);
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', ask);
      window.removeEventListener('resize', ask);
    };
  }, []);
  return (
    <nav ref={el} className="nbx-panel nbx-side" aria-label="Índice do notebook">
      {children}
    </nav>
  );
}

/**
 * Índice da página aberta. `wrap` põe o painel ao lado do conteúdo; `beside` diz se ele está fixo ao lado
 * (aí o cartão Subpáginas repetiria a lista); `openMenu` só existe no celular (item do ⋮).
 */
export function useNotebookIndex(nb: StudyNotebook | undefined, page: StudyPage | undefined, onNew: () => void) {
  const { data, update } = useStore();
  const big = useBig();
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (!box) return;
    const measure = () => setWidth(box.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [box]);
  const off = data.settings.nbIndexOff;
  const fits = big && width >= FITS;
  const beside = fits && !off;
  const heads = useMemo(() => docHeadings(page?.doc), [page?.doc]);
  const [at, pin] = useSpy(!!page && (beside || open), `${page?.id}:${heads.length}`);
  // Mudou de página, ou o painel passou a caber ao lado: o que estava aberto por cima fecha.
  useEffect(() => setOpen(false), [page?.id, beside]);
  const setOff = (nbIndexOff: boolean) => update((d) => ({ ...d, settings: { ...d.settings, nbIndexOff } }));

  const list = (over: boolean) => {
    const leave = (run: () => void) => {
      if (!over) return run();
      setOpen(false);
      afterBack(run);
    };
    return (
      nb &&
      page && (
        <IndexList
          nb={nb}
          page={page}
          heads={heads}
          at={at}
          onPage={(id) => {
            if (id === page.id) return leave(() => (pin(-1), window.scrollTo({ top: 0, behavior: 'smooth' })));
            if (over) setOpen(false);
            go(`estudos/notebook/${nb.id}/${id}`);
          }}
          onHead={(i) => leave(() => (pin(i), scrollToHeading(i)))}
          onNew={() => leave(onNew)}
        />
      )
    );
  };

  const wrap = (children: ReactNode) => (
    <div ref={setBox} className={`nbx${beside ? ' beside' : ''}`}>
      {beside && (
        <Side>
          <div className="nbx-top">
            <b>Índice</b>
            <button type="button" className="icon-btn" onClick={() => setOff(true)} aria-label="Recolher o índice" title="Recolher o índice">
              <Icon name="dleft" size={18} />
            </button>
          </div>
          {list(false)}
        </Side>
      )}
      <div className="nbx-body">{children}</div>
      {big && width > 0 && !beside && (
        <div className={`nbx-float${open ? ' open' : ''}`}>
          {open && <Pop onClose={() => setOpen(false)}>{list(true)}</Pop>}
          <button type="button" className="nbx-btn" aria-expanded={open} onClick={() => (fits ? setOff(false) : setOpen((v) => !v))}>
            <Icon name="list" size={18} /> Índice
          </button>
        </div>
      )}
      {!big && open && (
        <Sheet title="Índice" onClose={() => setOpen(false)}>
          <div className="nbx-sheet">{list(true)}</div>
        </Sheet>
      )}
    </div>
  );
  return { wrap, beside, openMenu: big ? null : () => setOpen(true) };
}
