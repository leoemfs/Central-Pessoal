/**
 * A barra de baixo do celular (E49): o ícone (`TabLink`) e o retângulo do meio, com os 3 espaços (`BarraMeio`).
 * E102, só no modo Vidro: a escolhida é a mesma pílula das abas de cima (`src/pilula.ts`). Encostar nela e arrastar para o
 * lado leva a outro espaço, e o nome aparece rapidinho ao soltar; tocar só faz a pílula deslizar, sem nome.
 * Para cima continua abrindo o menu (`src/BarPull.tsx`): vale a primeira direção clara do dedo.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { barDrag } from './BarPull';
import { Cabe } from './Cabe';
import { ligarPilula, type Pilula } from './pilula';
import { Icon, type IconName } from './ui';
import { useVidro } from './vidro';

interface Aparencia {
  label: string;
  icon: string;
  mod?: string;
}

function Desenho({ label, icon, mod }: Aparencia) {
  return (
    <>
      <span className="tb-pill" data-flat={mod}>
        <Icon name={icon as IconName} size={26} />
      </span>
      <Cabe className="tb-label" min={0.75} aria-hidden="true">{label}</Cabe>
    </>
  );
}

/** Um ícone da barra de baixo. Só o ícone; segurar o dedo mostra o nome (`onTip`: quem mostra é o retângulo do meio). */
export function TabLink({ to, label, icon, active, center, onTap, mod, home, onTip }: Aparencia & { to: string; active: boolean; center?: boolean; onTap?: () => void; home?: boolean; onTip?: (on: boolean) => void }) {
  const [tip, setTip] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const show = onTip ?? setTip;
  // O toque pode trocar os ícones antes de o dedo levantar (casa do módulo → favoritos): o nome não pode aparecer depois.
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const start = () => {
    held.current = false;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (barDrag.active || barDrag.side) return; // está arrastando (para cima ou para o lado), não segurando o ícone
      held.current = true;
      show(true);
    }, 420);
  };
  const end = () => {
    window.clearTimeout(timer.current);
    if (held.current) window.setTimeout(() => show(false), 900);
  };
  return (
    <a
      href={`#/${to}`}
      data-nav="switch"
      draggable={false}
      className={`tb${active ? ' active' : ''}${center ? ' center' : ''}${home ? ' tb-home' : ''}`}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      onPointerDown={start}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => {
        // Segurou para ver o nome: não navega.
        if (held.current) {
          e.preventDefault();
          held.current = false;
          return;
        }
        if (onTap) {
          e.preventDefault();
          onTap();
        }
      }}
    >
      <Desenho label={label} icon={icon} mod={mod} />
      {tip && <span className="tb-tip">{label}</span>}
    </a>
  );
}

export interface EspacoDaBarra extends Aparencia {
  key: string;
  to: string;
  active: boolean;
  center?: boolean;
  /** O que o toque faz; sem isso, segue o link. */
  onTap?: () => void;
  /** Soltar a pílula aqui. */
  ir: () => void;
}

/** Quanto tempo o nome fica depois de soltar a pílula. */
const NOME_MS = 1000;

export function BarraMeio({ itens, dica }: { itens: EspacoDaBarra[]; dica?: string }) {
  const vidro = useVidro();
  const ref = useRef<HTMLDivElement>(null);
  const pilula = useRef<Pilula | null>(null);
  const agora = useRef(itens);
  agora.current = itens;
  const escolhido = itens.findIndex((i) => i.active);
  const desenho = itens.map((i) => `${i.key}:${i.label}:${i.icon}`).join('|');

  // O nome: segurando um ícone (no lugar dele) ou logo depois de soltar a pílula (em cima da nova escolhida).
  const [segura, setSegura] = useState<number | null>(null);
  const [soltou, setSoltou] = useState(false);
  const soltouEm = useRef(-Infinity);

  useLayoutEffect(() => {
    if (!vidro || !ref.current) return;
    const p = ligarPilula({
      barra: ref.current,
      indice: agora.current.findIndex((i) => i.active),
      escolher: (i) => {
        soltouEm.current = performance.now();
        agora.current[i].ir();
      },
      lado: (on) => {
        barDrag.side = on;
        if (on) setSegura(null);
      },
    });
    pilula.current = p;
    return () => {
      pilula.current = null;
      p.desligar();
    };
  }, [vidro]);
  useLayoutEffect(() => {
    pilula.current?.medir();
    setSegura(null);
  }, [desenho]);
  useLayoutEffect(() => pilula.current?.ir(escolhido), [escolhido]);
  // Só mostra o nome se o arraste trocou mesmo de tela (a troca pode chegar em dois passos: a tela e depois a aba dela).
  useEffect(() => {
    const veioDoArraste = performance.now() - soltouEm.current < 600;
    setSoltou(veioDoArraste);
    if (!veioDoArraste) return;
    const t = window.setTimeout(() => setSoltou(false), NOME_MS);
    return () => window.clearTimeout(t);
  }, [desenho, escolhido]);

  const icones = itens.map((it, i) => (
    <TabLink key={it.key} to={it.to} label={it.label} icon={it.icon} mod={it.mod} center={it.center} active={it.active} onTap={it.onTap} onTip={vidro ? (on) => setSegura((s) => (on ? i : s === i ? null : s)) : undefined} />
  ));
  const hint = dica && <span className="tb-hint">{dica}</span>;
  if (!vidro) {
    return (
      <div className="tb-mid" ref={ref}>
        {icones}
        {hint}
      </div>
    );
  }
  const nome = segura ?? (soltou && escolhido >= 0 ? escolhido : null);
  return (
    <div className="tb-mid solta" ref={ref}>
      <div className="seg-trilho">{icones}</div>
      <div className="seg-camada" aria-hidden="true">
        <div className="seg-pilula">
          <i />
          <div className="seg-lupa">
            {itens.map((it) => (
              <a key={it.key} className={`tb${it.active ? ' active' : ''}${it.center ? ' center' : ''}`}>
                <Desenho label={it.label} icon={it.icon} mod={it.mod} />
              </a>
            ))}
          </div>
        </div>
      </div>
      {nome !== null && itens[nome] && (
        <span key={`${nome}:${itens[nome].label}`} className={`tb-tip${segura === null ? ' soltou' : ''}`} style={{ left: `calc(5px + (100% - 10px) * ${(nome + 0.5) / itens.length})` }}>
          {itens[nome].label}
        </span>
      )}
      {hint}
    </div>
  );
}
