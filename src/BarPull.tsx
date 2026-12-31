import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { holdDrag } from './holdDrag';
import { vozHold } from './vozHold';
import { createPortal } from 'react-dom';
import { MaisPanel } from './modules/Mais';
import { Janelas } from './Janelas';
import { navigate, snapshotScreen } from './router';
import { Icon, useBackToClose } from './ui';
import { useStore } from './store';

/**
 * E21.2: puxar a barra de baixo para cima abre o Mais como uma gaveta.
 * - Arrastar (sem precisar segurar) puxa a gaveta junto com o dedo; soltou depois de 1/4 do caminho
 *   ou com um puxão rápido, abre; antes disso, volta.
 * - Segurar sem mexer continua mostrando o nome do ícone (TabLink consulta `barDrag`).
 * - E102: arrastar a pílula para o lado (`side`, `src/BarraMeio.tsx`) é outro gesto; quem começou primeiro fica com o dedo.
 * - Fecha puxando a alcinha para baixo, tocando fora, no voltar do celular ou ao escolher algo.
 */
export const barDrag = { active: false, until: 0, side: false };

/** E2: abre a gaveta do menu sem arrastar (endereço antigo #/mais). */
const OPEN_EVENT = 'cp-open-menu';
export const openMenu = () => window.dispatchEvent(new Event(OPEN_EVENT));

const OPEN_SHARE = 0.25;
const FLICK = 0.6; // px por ms
const HINT_KEY = 'cp-puxar-dica';
/** E78: no Vidro, a gaveta fica solta, longe da borda de baixo: fechada, precisa descer essa folga também. */
const FOLGA = 'var(--gaveta-folga, 0px)';

/**
 * E22 + E57: a barra de baixo inteira se move com a gaveta (só visual; a barra continua a mesma).
 * - Puxando: acompanha o dedo subindo, sem ficar transparente (E57: parecia travada e "apagada").
 * - Abriu: impulso curto para baixo e é jogada para cima, sumindo.
 * - Fechou: volta aos poucos, do jeito escolhido em Configurações (`barReturn`):
 *   "meio" desce do meio da tela até o lugar; "centro" nasce no centro da barra e as peças se abrem para os lados.
 *   Soltou antes de abrir: só volta.
 * Com "menos movimento" no celular, só some e volta.
 */
const reduceMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** E57: quanto o dedo precisa subir na barra para virar "puxar o menu" (abaixo disso, é toque ou rolagem). */
const DRAG_START = 28;
type BarReturn = 'meio' | 'centro';
const pieces = (el: HTMLElement) =>
  [el.querySelector<HTMLElement>(':scope > a.tb-home'), el.querySelector<HTMLElement>('.tb-mid'), el.querySelector<HTMLElement>('.tb-plus')] as const;
function cancelAll(el: HTMLElement) {
  el.getAnimations().forEach((a) => a.cancel());
  pieces(el).forEach((p) => p?.getAnimations().forEach((a) => a.cancel()));
}
/** E64: a barra sobe colada na borda da gaveta, como se fosse empurrada, e some até ~40% do caminho. */
const FADE_AT = 0.4;
function barFollow(el: HTMLElement, dy: number, h: number) {
  cancelAll(el);
  el.style.transition = 'none';
  el.style.zIndex = '112';
  el.style.pointerEvents = 'none';
  el.style.transform = `translateY(${-dy}px)`;
  el.style.opacity = String(Math.max(0, 1 - dy / Math.max(1, h) / FADE_AT));
}
function barClear(el: HTMLElement) {
  cancelAll(el);
  for (const k of ['transition', 'zIndex', 'pointerEvents', 'transform', 'opacity'] as const) el.style[k] = '';
}
function barLaunch(el: HTMLElement) {
  const from = { transform: el.style.transform || 'none', opacity: Number(el.style.opacity || 1) };
  cancelAll(el);
  el.style.transition = 'none';
  el.style.zIndex = '112';
  el.style.pointerEvents = 'none';
  el.style.opacity = '0';
  if (reduceMotion()) return;
  el.animate(
    [
      from,
      { transform: 'translateY(8px) scale(0.97)', opacity: from.opacity, offset: 0.2 }, // impulso
      { transform: 'translateY(-420px) scale(0.8)', opacity: 0 }, // jogada para cima, sumindo
    ],
    { duration: 520, easing: 'cubic-bezier(0.3, 0.7, 0.3, 1)', fill: 'forwards' },
  );
}
function barFall(el: HTMLElement, mode: BarReturn) {
  cancelAll(el);
  el.style.transition = 'none';
  el.style.zIndex = '112';
  el.style.pointerEvents = '';
  el.style.transform = '';
  el.style.opacity = '';
  if (reduceMotion()) return barClear(el);
  const [home, mid, plus] = pieces(el);
  if (mode === 'centro' && home && mid && plus) {
    // Nasce no centro da barra: a casa e o + saem do meio para as pontas e o retângulo se estica.
    const w = Math.max(0, el.clientWidth / 2 - home.offsetWidth / 2);
    const ease = { duration: 560, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' };
    mid.animate([{ transform: 'scaleX(0.15)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...ease, duration: 520 });
    home.animate([{ transform: `translateX(${w}px) scale(0.6)`, opacity: 0 }, { transform: 'none', opacity: 1 }], ease);
    const a = plus.animate([{ transform: `translateX(${-w}px) scale(0.7)`, opacity: 0 }, { transform: 'none', opacity: 1 }], ease);
    a.onfinish = () => barClear(el);
    return;
  }
  // Do meio da tela: aparece pequena e apagada e desce aos poucos até o lugar.
  const mid0 = -Math.round(window.innerHeight * 0.4);
  const a = el.animate(
    [
      { transform: `translateY(${mid0}px) scale(0.82)`, opacity: 0 },
      { transform: `translateY(${Math.round(mid0 / 2)}px) scale(0.9)`, opacity: 0.45, offset: 0.45 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 650, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' },
  );
  a.onfinish = () => barClear(el);
}
function barSettle(el: HTMLElement) {
  const from = { transform: el.style.transform || 'none', opacity: Number(el.style.opacity || 1) };
  el.style.transform = '';
  el.style.opacity = '';
  if (reduceMotion()) return barClear(el);
  const a = el.animate([from, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'ease-out' });
  a.onfinish = () => barClear(el);
}

function BackCloser({ onClose }: { onClose: () => void }) {
  useBackToClose(onClose);
  return null;
}

export function PullToMais({ bar, resetKey }: { bar: RefObject<HTMLElement | null>; resetKey: string }) {
  const [shown, setShown] = useState(0); // quanto da gaveta aparece (px) durante o arrasto
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [closing, setClosing] = useState(false);
  const [editing, setEditing] = useState(false);
  // E63 (Multijanelas): `lift` = quanto o dedo subiu com o Menu aberto; `win` = telas recentes abertas.
  const [lift, setLift] = useState(0);
  const [win, setWin] = useState(false);
  const { data } = useStore();
  const multi = data.settings.multiWindows;
  const panel = useRef<HTMLElement>(null);
  const height = () => panel.current?.offsetHeight ?? window.innerHeight * 0.8;

  const openRef = useRef(false);
  openRef.current = open;
  const returnRef = useRef<BarReturn>('meio');
  returnRef.current = data.settings.barReturn;
  const close = () => {
    setEditing(false);
    setLift(0);
    setWin(false);
    if (bar.current) {
      if (openRef.current) barFall(bar.current, returnRef.current);
      else barSettle(bar.current);
    }
    setDragging(false);
    setOpen(false);
    setShown(0);
    setClosing(true);
    window.setTimeout(() => setClosing(false), 280);
  };
  useEffect(() => {
    const onOpen = () => {
      if (bar.current && !openRef.current) barLaunch(bar.current); // a barra some também aqui: o verde do + vazaria no vidro
      setClosing(false);
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, [bar]);
  // Trocou de tela (escolheu um módulo na gaveta, voltou etc.): fecha.
  useEffect(() => {
    if (openRef.current && bar.current) barFall(bar.current, returnRef.current);
    setLift(0);
    setWin(false);
    setOpen(false);
    setShown(0);
    setDragging(false);
  }, [resetKey]); // eslint-disable-line react-hooks/exhaustive-deps

  // A alcinha pisca nas 3 primeiras vezes que o app abre.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let n = 0;
    try {
      n = Number(localStorage.getItem(HINT_KEY) ?? '0');
      localStorage.setItem(HINT_KEY, String(n + 1));
    } catch {
      /* sem armazenamento: só não pisca */
    }
    if (n >= 3) return;
    el.classList.add('pull-hint');
    const t = window.setTimeout(() => el.classList.remove('pull-hint'), 3200);
    return () => window.clearTimeout(t);
  }, [bar]);

  // Arrastar a barra para cima.
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    let g: { x: number; y: number; t: number; id: number; drag: boolean; target: HTMLElement | null; touch: boolean } | null = null;
    let synthAt = -Infinity; // nenhum toque ainda (com 0, todo toque nos primeiros 0,7 s depois de abrir o app era ignorado)
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = (e.target as Element).closest('a, button') as HTMLElement | null;
      g = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId, drag: false, target, touch: e.pointerType !== 'mouse' };
    };
    const move = (e: PointerEvent) => {
      if (!g || vozHold.active) return; // M47: segurando o + para falar, a barra não sobe
      if (!g.drag && barDrag.side) {
        g = null;
        return;
      }
      const dy = g.y - e.clientY;
      if (!g.drag && dy > DRAG_START) {
        g.drag = true;
        barDrag.active = true;
        try {
          el.setPointerCapture(g.id);
        } catch {
          /* ignora */
        }
        setClosing(false);
        setDragging(true);
      }
      if (g.drag) {
        setShown(Math.max(0, dy));
        barFollow(el, Math.min(height(), Math.max(0, dy)), height());
      }
    };
    const up = (e: PointerEvent) => {
      if (!g) return;
      const was = g;
      g = null;
      barDrag.active = false;
      if (performance.now() < vozHold.until) return; // M47: soltou depois de falar: não é toque no +
      if (!was.drag) {
        // C14: depois de um gesto (abrir/fechar o Mais), o celular às vezes não gera o clique do toque seguinte
        // na barra. Toque curto, sem arrastar, no mesmo ícone: a barra mesma faz o clique.
        const same = was.target && (e.target as Element).closest('a, button') === was.target;
        if (was.touch && same && Math.hypot(e.clientX - was.x, e.clientY - was.y) <= 10 && performance.now() - was.t <= 600) {
          synthAt = performance.now();
          was.target!.click();
        }
        return;
      }
      barDrag.until = performance.now() + 400; // o "soltar" não vale como toque num ícone
      const dy = was.y - e.clientY;
      const v = dy / Math.max(1, performance.now() - was.t);
      setDragging(false);
      if (dy > height() * OPEN_SHARE || v > FLICK) {
        barLaunch(el);
        setOpen(true);
      } else close();
    };
    const click = (e: MouseEvent) => {
      // Bloqueia só cliques "de verdade": o "soltar" do arrasto e o clique repetido depois do toque já tratado.
      if (e.isTrusted && (performance.now() < barDrag.until || performance.now() - synthAt < 700)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    // E49: no documento todo. O + abre um menu por cima do dedo, e o clique do navegador que vem depois
    // cairia num item desse menu (ex.: abria "Nota" sozinho).
    document.addEventListener('click', click, true);
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      document.removeEventListener('click', click, true);
    };
  }, [bar]); // eslint-disable-line react-hooks/exhaustive-deps

  // C14: logo depois do gesto de puxar, o celular às vezes não gera o "clique" do primeiro toque
  // (o dedo encosta e solta no módulo, mas nada acontece). Na gaveta, o toque é reconhecido aqui:
  // encostou e soltou no mesmo item, sem arrastar → abre; o clique do navegador que vier depois é ignorado.
  const tap = useRef<{ x: number; y: number; t: number; target: HTMLElement } | null>(null);
  const tapAt = useRef(-Infinity);
  const bodyDown = (e: React.PointerEvent) => {
    const target = (e.target as Element).closest('a, button') as HTMLElement | null;
    tap.current = target && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY, t: performance.now(), target } : null;
  };
  const bodyUp = (e: React.PointerEvent) => {
    const t = tap.current;
    tap.current = null;
    if (!t || holdDrag.active || performance.now() < holdDrag.until) return; // E84: segurou para arrastar
    const same = (e.target as Element).closest('a, button') === t.target;
    if (!same || Math.hypot(e.clientX - t.x, e.clientY - t.y) > 10 || performance.now() - t.t > 600) return;
    tapAt.current = performance.now();
    t.target.click(); // abre o módulo (ou o atalho) pelo mesmo caminho do clique normal
  };
  const bodyClickCapture = (e: React.MouseEvent) => {
    // O clique "de verdade" que às vezes chega depois do toque já tratado: não abre duas vezes.
    if (e.nativeEvent.isTrusted && performance.now() - tapAt.current < 700) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  // E63: com Multijanelas ligado, subir de novo com o Menu aberto mostra as telas recentes.
  // Soltou depois de LIFT_OPEN px (ou com uma jogada rápida para cima): abre; antes disso, volta ao Menu.
  const LIFT_OPEN = 70;
  const startLift = () => {
    if (lift === 0) snapshotScreen(); // a miniatura da tela atual fica em dia
  };
  const endLift = (up: number, ms: number) => {
    if (up > LIFT_OPEN || up / Math.max(1, ms) > FLICK) {
      setEditing(false);
      setWin(true);
    }
    setLift(0);
  };
  const closeAll = () => {
    barDrag.until = performance.now() + 400;
    setWin(false);
    setHidden(true);
    // Espera o voltar das Janelas terminar antes de fechar o Menu (cada um tira a sua entrada do histórico).
    window.setTimeout(() => {
      setHidden(false);
      close();
    }, 220);
  };
  const [hidden, setHidden] = useState(false);

  // E28: rolou até o começo da lista e continuou puxando para baixo: a gaveta desce junto e fecha (como no celular).
  // E63: no fim da lista, continuar puxando para cima abre as telas recentes (com Multijanelas).
  const body = useRef<HTMLDivElement>(null);
  const atBottom = () => {
    const b = body.current;
    return !b || b.scrollTop + b.clientHeight >= b.scrollHeight - 2;
  };
  const pullDown = useRef<{ y: number; armed: boolean; up: boolean; t: number } | null>(null);
  const bodyTouchStart = (e: React.TouchEvent) => {
    pullDown.current = { y: e.touches[0].clientY, armed: (body.current?.scrollTop ?? 0) <= 0, up: multi && !editing && atBottom(), t: performance.now() };
  };
  const bodyTouchMove = (e: React.TouchEvent) => {
    const g = pullDown.current;
    if (!g) return;
    if (holdDrag.active) return void (pullDown.current = null); // E84: arrastando um item, a gaveta fica parada
    const dy = e.touches[0].clientY - g.y;
    if (g.up && dy < -6) {
      startLift();
      setLift(-dy);
      return;
    }
    if (!g.armed) {
      // começou rolando no meio da lista: só "arma" quando chegar ao topo, contando dali
      if ((body.current?.scrollTop ?? 0) <= 0) pullDown.current = { ...g, y: e.touches[0].clientY, armed: true };
      return;
    }
    if (dy > 6) {
      setDragging(true);
      setShown(height() - dy);
    }
  };
  const bodyTouchEnd = (e: React.TouchEvent) => {
    const g = pullDown.current;
    pullDown.current = null;
    if (!g) return;
    const dy = (e.changedTouches[0]?.clientY ?? g.y) - g.y;
    if (g.up && dy < -6) return endLift(-dy, performance.now() - g.t);
    if (!g.armed || dy <= 6) return;
    setDragging(false);
    if (dy > height() * OPEN_SHARE) close();
    else setOpen(true);
  };

  // Puxar a alcinha da gaveta para baixo fecha; para cima (com Multijanelas), abre as telas recentes.
  const head = useRef<{ y: number; t: number } | null>(null);
  const headDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest('button')) return; // botões do cabeçalho (lápis) não puxam a gaveta
    head.current = { y: e.clientY, t: performance.now() };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const headMove = (e: React.PointerEvent) => {
    if (!head.current) return;
    const dy = e.clientY - head.current.y;
    if (dy < -4 && multi) {
      startLift();
      setLift(-dy);
      return;
    }
    if (dy > 4) {
      setLift(0);
      setDragging(true);
      setShown(height() - dy);
    }
  };
  const headUp = (e: React.PointerEvent) => {
    if (!head.current) return;
    const dy = e.clientY - head.current.y;
    const ms = performance.now() - head.current.t;
    head.current = null;
    if (dy < -4 && multi) return endLift(-dy, ms);
    setDragging(false);
    if (dy > height() * OPEN_SHARE || Math.abs(dy) < 4) close();
    else setOpen(true);
  };

  // E96: o Menu cabe inteiro na tela. Não coube no tamanho normal: aperta os cartões (passo 1, depois 2; ver `data-fit` no CSS).
  const visible = open || dragging || closing;
  useLayoutEffect(() => {
    if (!visible) return;
    const fit = () => {
      const b = body.current;
      if (!b) return;
      for (let step = 0; step <= 2; step++) {
        b.dataset.fit = String(step);
        if (b.scrollHeight <= b.clientHeight + 1) break;
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [visible, editing, multi, data.settings]);

  if (!visible) return null;
  const h = typeof window === 'undefined' ? 600 : window.innerHeight * 0.8;
  const p = Math.min(1, lift / 170);
  const away = win || hidden;
  const transform = dragging
    ? `translateY(max(0px, calc(100% + ${FOLGA} - ${Math.round(shown)}px)))`
    : away
      ? 'translateY(-8%)'
      : lift > 0
        ? `translateY(${-lift * 0.6}px)`
        : open
          ? 'translateY(0)'
          : `translateY(calc(100% + ${FOLGA}))`;
  const shade = dragging ? Math.min(1, shown / h) * 0.55 : open ? 0.55 : 0;
  return createPortal(
    <>
      <div className={`pull-shade${dragging ? '' : ' anim'}`} style={{ opacity: shade }} onPointerUp={() => openRef.current && close()} onClick={() => openRef.current && close()} />
      <section
        ref={panel}
        className={`pull-drawer${dragging || lift > 0 ? '' : ' anim'}`}
        style={{ transform, opacity: away ? 0 : lift > 0 ? 1 - p * 0.8 : undefined, pointerEvents: away ? 'none' : undefined }}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        aria-hidden={away || undefined}
      >
        <div className="pull-head" onPointerDown={headDown} onPointerMove={headMove} onPointerUp={headUp}>
          <span className="pull-grab" aria-hidden="true" />
          <div className="pull-title">
            <strong>Menu</strong>
            <button type="button" className={`icon-btn${editing ? ' on' : ''}`} aria-pressed={editing} aria-label={editing ? 'Terminar de mudar o Menu' : 'Mudar a ordem e os favoritos'} onClick={() => setEditing((x) => !x)}>
              <Icon name="edit" size={18} />
            </button>
          </div>
        </div>
        <div
          className="pull-body"
          ref={body}
          onTouchStart={bodyTouchStart}
          onTouchMove={bodyTouchMove}
          onTouchEnd={bodyTouchEnd}
          onPointerDown={bodyDown}
          onPointerUp={bodyUp}
          onPointerCancel={() => (tap.current = null)}
          onClickCapture={bodyClickCapture}
          onClick={(e) => !editing && !e.defaultPrevented && (e.target as Element).closest('button') && close()}
        >
          <MaisPanel editing={editing} />
          {multi && !editing && (
            <p className="pull-up-tip">
              <Icon name="up" size={14} /> Suba de novo para as janelas
            </p>
          )}
        </div>
        {open && <BackCloser onClose={close} />}
        <i className="vd-sob" aria-hidden="true" />
      </section>
      {(win || lift > 0) && (
        <Janelas
          progress={win ? null : p}
          current={location.hash}
          onMenu={() => setWin(false)}
          onCloseAll={closeAll}
          onPick={(route) => {
            barDrag.until = performance.now() + 500;
            navigate(route, 'switch');
          }}
        />
      )}
    </>,
    document.body,
  );
}
