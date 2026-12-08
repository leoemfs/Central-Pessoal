import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from './App';
import { pathOf } from './navStack';
import { moduleOfRoute, recentScreens, screenShot } from './router';
import { Icon, useBackToClose, type IconName } from './ui';

/**
 * E63 (Multijanelas): com o Menu aberto, subir de novo mostra as telas recentes, uma por módulo,
 * do mais novo para o mais antigo, cada uma onde você parou (miniatura da tela no momento em que saiu dela).
 * - Tocar num cartão abre aquela tela.
 * - Abaixar devagar volta para o Menu; abaixar forte (jogada rápida) fecha tudo e fica na tela atual.
 * - Tocar fora dos cartões fecha tudo; o voltar do celular volta para o Menu.
 */
const FLING = 0.8; // px por ms para baixo = "abaixar forte"
const BACK_TO_MENU = 70; // px para baixo, devagar

const sectionOf = (path: string) => SECTIONS.find((s) => s.path === path);

export function Janelas({ progress, current, onMenu, onCloseAll, onPick }: { progress: number | null; current: string; onMenu: () => void; onCloseAll: () => void; onPick: (route: string) => void }) {
  const open = progress === null;
  const [down, setDown] = useState(0);
  const list = useRef(recentScreens()).current;
  const cur = moduleOfRoute(current);
  const strip = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('.jn-card.now');
    el?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, []);

  // Abaixar: acompanha o dedo; ao soltar, decide pela força (velocidade) e pela distância.
  const g = useRef<{ x: number; y: number; py: number; pt: number; v: number; axis: 'x' | 'y' | null } | null>(null);
  const onDown = (e: React.PointerEvent) => {
    if (!open) return;
    g.current = { x: e.clientX, y: e.clientY, py: e.clientY, pt: performance.now(), v: 0, axis: null };
  };
  const onMove = (e: React.PointerEvent) => {
    const s = g.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      s.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (s.axis === 'y') (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (s.axis !== 'y') return;
    const now = performance.now();
    if (now > s.pt) s.v = (e.clientY - s.py) / (now - s.pt);
    s.py = e.clientY;
    s.pt = now;
    setDown(Math.max(0, dy));
  };
  const onUp = (e: React.PointerEvent) => {
    const s = g.current;
    g.current = null;
    if (!s) return;
    const dy = e.clientY - s.y;
    if (!s.axis) {
      // Toque: num cartão abre a tela; fora dos cartões fecha tudo.
      const card = (e.target as Element).closest<HTMLElement>('[data-route]');
      if (card) onPick(card.dataset.route!);
      else onCloseAll();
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
    <div className={`jn-wins${open && down === 0 ? ' anim' : ''}`} style={style} role="dialog" aria-modal="true" aria-label="Telas recentes" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={() => ((g.current = null), setDown(0))}>
      {open && <BackCloser onClose={onMenu} />}
      <h2 className="jn-wins-title">{list.length > 1 ? `Recentes · ${list.length} módulos` : 'Recentes'}</h2>
      <div className="jn-strip" ref={strip} style={cards}>
        {list.map(({ key, route }) => {
          const mod = sectionOf(key);
          const screen = sectionOf(pathOf(route));
          const shot = screenShot(key);
          return (
            <div key={key} className={`jn-card${key === cur ? ' now' : ''}`} data-route={route}>
              <div className="jn-card-head">
                <span className="tile-icon ic-sz" data-mod={key}>
                  <Icon name={(mod?.icon ?? 'home') as IconName} size={15} />
                </span>
                <span className="jn-card-name">
                  {mod?.label ?? key}
                  {screen && screen.path !== key && <span className="muted"> / {screen.label}</span>}
                </span>
              </div>
              <div className="jn-mini" aria-hidden="true">
                {shot ? (
                  <div className="jn-shot main" inert dangerouslySetInnerHTML={{ __html: shot }} />
                ) : (
                  <div className="jn-empty">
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
      <p className="jn-wins-tip">
        <b>Abaixe devagar</b>: volta ao Menu · <b>abaixe forte</b>: fecha tudo
      </p>
    </div>
  );
}

function BackCloser({ onClose }: { onClose: () => void }) {
  useBackToClose(onClose);
  return null;
}
