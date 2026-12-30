import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from './App';
import { pathOf } from './navStack';
import { forgetRecent, moduleOfRoute, recentScreens, screenShot } from './router';
import { Icon, useBackToClose, type IconName } from './ui';

/**
 * E63 (Multijanelas): com o Menu aberto, subir de novo mostra as telas recentes, uma por módulo,
 * do mais novo para o mais antigo, cada uma onde você parou (miniatura da tela no momento em que saiu dela).
 * - Tocar num cartão abre aquela tela.
 * - Abaixar devagar volta para o Menu; abaixar forte (jogada rápida) fecha tudo e fica na tela atual.
 * - Tocar fora dos cartões fecha tudo; o voltar do celular volta para o Menu.
 * - Empurrar um cartão para cima tira aquele módulo das Recentes (o último fechado volta ao Menu).
 */
const FLING = 0.8; // px por ms para baixo = "abaixar forte"
const BACK_TO_MENU = 70; // px para baixo, devagar
const LIFT_OUT = 140; // px para cima: o cartão sai
const LIFT_FLING = -0.7; // px por ms para cima: jogada que tira o cartão
const ZOOM_MS = 300; // E75: tempo do cartão crescendo até encher a tela

const sectionOf = (path: string) => SECTIONS.find((s) => s.path === path);

export function Janelas({ progress, current, onMenu, onCloseAll, onPick }: { progress: number | null; current: string; onMenu: () => void; onCloseAll: () => void; onPick: (route: string) => void }) {
  const open = progress === null;
  const [down, setDown] = useState(0);
  const [list, setList] = useState(recentScreens);
  // Cartão sendo empurrado para cima: qual e quanto (negativo); `out` = saindo (animação).
  const [lift, setLift] = useState<{ key: string; dy: number; out?: boolean } | null>(null);
  // E75: cartão tocado cresce do lugar onde está até encher a tela; depois a tela de verdade entra.
  const [zoom, setZoom] = useState<{ key: string; r: DOMRect; round: number; gap: number; go: boolean } | null>(null);
  const cur = moduleOfRoute(current);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('.mj-card.now');
    el?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  // Abaixar: acompanha o dedo; ao soltar, decide pela força (velocidade) e pela distância.
  const g = useRef<{ x: number; y: number; py: number; pt: number; v: number; axis: 'x' | 'y' | 'up' | null; card: string | null } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (!open || lift?.out || zoom) return;
    const card = (e.target as Element).closest<HTMLElement>('[data-key]')?.dataset.key ?? null;
    g.current = { x: e.clientX, y: e.clientY, py: e.clientY, pt: performance.now(), v: 0, axis: null, card };
  };
  const close = (key: string) => {
    setLift({ key, dy: -window.innerHeight, out: true });
    window.setTimeout(() => {
      forgetRecent(key);
      const rest = recentScreens();
      setList(rest);
      setLift(null);
      if (!rest.length) onMenu();
    }, 220);
  };
  const pick = (card: HTMLElement) => {
    const route = card.dataset.route!;
    const mini = card.querySelector<HTMLElement>('.mj-mini');
    if (!mini || !card.querySelector('.mj-shot') || matchMedia('(prefers-reduced-motion: reduce)').matches) return onPick(route);
    const main = document.querySelector('main.main');
    const gap = Math.max(0, main ? main.getBoundingClientRect().top + window.scrollY : 0);
    setZoom({ key: card.dataset.key!, r: mini.getBoundingClientRect(), round: parseFloat(getComputedStyle(mini).borderTopLeftRadius) || 0, gap, go: false });
    requestAnimationFrame(() => requestAnimationFrame(() => setZoom((z) => z && { ...z, go: true })));
    window.setTimeout(() => onPick(route), ZOOM_MS);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = g.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : dy < 0 && s.card ? 'up' : 'y';
      if (s.axis !== 'x') (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (s.axis === 'x') return;
    const now = performance.now();
    if (now > s.pt) s.v = (e.clientY - s.py) / (now - s.pt);
    s.py = e.clientY;
    s.pt = now;
    if (s.axis === 'up') setLift({ key: s.card!, dy: Math.min(0, dy) });
    else setDown(Math.max(0, dy));
  };
  const onUp = (e: React.PointerEvent) => {
    const s = g.current;
    g.current = null;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      // Toque: num cartão abre a tela; fora dos cartões fecha tudo.
      const card = (e.target as Element).closest<HTMLElement>('[data-route]');
      if (card) pick(card);
      else onCloseAll();
      return;
    }
    if (s.axis === 'up') {
      if (dy < -LIFT_OUT || (s.v < LIFT_FLING && dy < -40)) close(s.card!);
      else setLift(null);
      return;
    }
    if (s.axis !== 'y') return;
    if (s.v > FLING && dy > 40) onCloseAll();
    else if (dy > BACK_TO_MENU) onMenu();
    else setDown(0);
  };

  const p = open ? 1 : progress;
  const style = { opacity: open ? Math.max(0.35, 1 - down / 500) : p };
  const cards = { transform: open ? `translateY(${down * 0.8}px) scale(${Math.max(0.8, 1 - down / 1200)})` : `translateY(${(1 - p) * 60}px) scale(${0.9 + 0.1 * p})` };
  return (
    <div className={`mj-wins${open && down === 0 ? ' anim' : ''}${zoom ? ' zooming' : ''}`} style={style} role="dialog" aria-modal="true" aria-label="Telas recentes" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => ((g.current = null), setDown(0), setLift((l) => (l?.out ? l : null)))}>
      {open && <BackCloser onClose={onMenu} />}
      <h2 className="mj-wins-title">{list.length > 1 ? `Recentes · ${list.length} módulos` : 'Recentes'}</h2>
      <div className="mj-strip" ref={strip} style={cards}>
        {list.map(({ key, route }) => {
          const mod = sectionOf(key);
          const screen = sectionOf(pathOf(route));
          const shot = screenShot(key);
          const up = lift?.key === key ? lift : null;
          const cardStyle = up ? { transform: `translateY(${up.dy}px)`, opacity: Math.max(0, 1 + up.dy / 500), transition: up.out ? 'transform 0.22s ease-in, opacity 0.22s' : 'none' } : undefined;
          return (
            <div key={key} className={`mj-card${key === cur ? ' now' : ''}`} data-route={route} data-key={key} style={cardStyle}>
              <div className="mj-card-head">
                <span className="tile-icon ic-sz" data-mod={key}>
                  <Icon name={(mod?.icon ?? 'home') as IconName} size={15} />
                </span>
                <span className="mj-card-name">
                  {mod?.label ?? key}
                  {screen && screen.path !== key && <span className="muted"> / {screen.label}</span>}
                </span>
              </div>
              <div className="mj-mini" aria-hidden="true">
                {shot ? (
                  <div className="mj-shot main" inert dangerouslySetInnerHTML={{ __html: shot }} />
                ) : (
                  <div className="mj-empty">
                    <span className="tile-icon ic-sz" data-mod={key}>
                      <Icon name={(mod?.icon ?? 'home') as IconName} size={30} />
                    </span>
                    <span>{screen?.label ?? mod?.label}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {zoom && (
        <div
          className="mj-zoom"
          aria-hidden="true"
          style={zoomStyle(zoom)}
        >
          <div className="mj-shot main" inert style={{ transform: zoom.go ? `translateY(${zoom.gap}px)` : 'none' }} dangerouslySetInnerHTML={{ __html: screenShot(zoom.key) ?? '' }} />
        </div>
      )}
      <p className="mj-wins-tip">
        <b>Suba</b>: fecha o cartão · <b>abaixe devagar</b>: Menu · <b>forte</b>: fecha tudo
      </p>
    </div>
  );
}

/**
 * E75: o cartão cresce como uma foto esticando (só transform e recorte, sem redesenhar a página a cada passo).
 * A camada já tem o tamanho da tela; começa encolhida em cima da miniatura e recortada na altura dela.
 */
function zoomStyle({ r, round, go }: { r: DOMRect; round: number; go: boolean }): React.CSSProperties {
  if (go) return { transform: 'none', clipPath: 'inset(0px 0px 0px 0px round 0px)' };
  const k = r.width / window.innerWidth;
  const cut = Math.max(0, window.innerHeight - r.height / k);
  return { transform: `translate(${r.left}px, ${r.top}px) scale(${k})`, clipPath: `inset(0px 0px ${cut}px 0px round ${round / k}px)` };
}

function BackCloser({ onClose }: { onClose: () => void }) {
  useBackToClose(onClose);
  return null;
}
