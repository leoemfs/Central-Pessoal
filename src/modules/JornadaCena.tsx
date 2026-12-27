/**
 * Peças da cena da Jornada no padrão novo (N2.19). Cada cena escolhe a sua medida em `--u` (quantos pixels da
 * tela vale um pixel do desenho) e tudo dentro dela usa a mesma, para os pixels terem todos o mesmo tamanho.
 */
import { useRef, type CSSProperties, type MouseEvent } from 'react';
import type { AvatarLook, Outfit, SkyPhase } from '../jornada/catalog';
import { LAND_W, landSrc, POT_W, potSrc, RAINBOW_W, rainbowSrc, ROOM_FLOOR, ROOM_W, floorSrc, shadowSrc, skySrc, skyTop, wallSrc } from '../jornada/cenario';
import { avatarIcon, HEROI_W } from '../jornada/heroi';
import { cloudIcon, cloudW, MOON_ICON, sunIcon } from '../jornada/imagens';

/** `n` pixels do desenho, na medida da cena. */
export const u = (n: number) => `calc(var(--u, 2px) * ${n})`;

/** Desenho do tamanho certo na cena: `w` = largura dele, em pixels do desenho. */
export function Px({ src, w, className, alt = '', style }: { src: string; w: number; className?: string; alt?: string; style?: CSSProperties }) {
  return <img className={className} alt={alt} src={src} style={{ width: u(w), ...style }} />;
}

/** Fundo da cena: céu, montanhas, mata e campo, com `ground` linhas de chão e `sky` linhas de céu. */
export function landscape(phase: SkyPhase, { ground = 28, sky = 96, x = 'center' }: { ground?: number; sky?: number; x?: string } = {}): CSSProperties {
  return {
    backgroundColor: skyTop(phase),
    backgroundImage: `url(${landSrc(phase, ground)}), url(${skySrc(phase, sky)})`,
    backgroundRepeat: 'repeat-x',
    backgroundPosition: `${x} bottom, left 0 bottom ${u(ground)}`,
    backgroundSize: `${u(LAND_W)} auto, ${u(4)} auto`,
  };
}

/** Fundo de dentro de casa: parede e piso da morada (ou o banheiro). */
export function roomBg(room: string, floor = ROOM_FLOOR): CSSProperties {
  return {
    backgroundImage: `url(${floorSrc(room, floor)}), url(${wallSrc(room)})`,
    backgroundRepeat: 'repeat-x, repeat',
    backgroundPosition: `center bottom, center bottom ${u(floor)}`,
    backgroundSize: `${u(ROOM_W)} auto, ${u(64)} auto`,
  };
}

/** Espaços das telas cheias: tocar faz uma coisa (trocar) e segurar, outra (abrir a tela do item). Uso: `<button {...hold(id)}>`. */
export function useTapHold<T>(onTap: (id: T) => void, onHold: (id: T) => void) {
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const end = () => window.clearTimeout(timer.current);
  return (id: T) => ({
    onPointerDown: () => {
      held.current = false;
      end();
      timer.current = window.setTimeout(() => {
        held.current = true;
        onHold(id);
      }, 550);
    },
    onPointerUp: end,
    onPointerLeave: end,
    onPointerCancel: end,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClick: () => {
      if (held.current) held.current = false;
      else onTap(id);
    },
  });
}

/** Sol ou lua e as nuvens (na chuva, só as nuvens). */
export function SkyArt({ phase }: { phase: SkyPhase }) {
  return (
    <>
      {phase === 'noite' ? <Px className="jn-sun moon" src={MOON_ICON} w={30} /> : phase !== 'chuva' && <Px className={`jn-sun ${phase}`} src={sunIcon(phase)} w={26} />}
      {([1, 2, 3] as const).map((n) => (
        <Px key={n} className={`jn-cloud c${n}`} src={cloudIcon(n, phase)} w={cloudW(n)} />
      ))}
    </>
  );
}
/** Pote da caixinha, com as moedas na altura da meta (`null` = sem caixinha). */
export const Pot = ({ pct, className }: { pct: number | null; className: string }) => pct === null ? null : <Px className={className} src={potSrc(pct)} w={POT_W} />;
export const Rainbow = () => <Px className="jn-rainbow" src={rainbowSrc()} w={RAINBOW_W} />;
export const Shadow = ({ w, className, style }: { w: number; className?: string; style?: CSSProperties }) => <Px className={`jn-shadow${className ? ` ${className}` : ''}`} src={shadowSrc(w)} w={w} style={style} />;

/** Só o personagem na paisagem (Você › Seu personagem). Sem `look`: a vitrine de quem ainda não criou o seu. */
export function HeroScene({ phase, look = { gender: 'm', skin: 'media', hair: 'castanho' }, outfit = { elmo: 'capuz', armadura: 'gibao', botas: 'couro', arma: 'madeira' }, alt = '', off }: { phase: SkyPhase; look?: AvatarLook; outfit?: Outfit; alt?: string; off?: boolean }) {
  return (
    <div className={`jn-pedestal small${off ? ' off' : ''}`} style={landscape(phase)}>
      <SkyArt phase={phase} />
      <Shadow w={34} />
      <Px className="jn-hero" alt={alt} src={avatarIcon(look, outfit)} w={HEROI_W} />
    </div>
  );
}
