/**
 * Jornada (N2.23): a sala da casa em tela cheia. O personagem e o pet ficam nela com os móveis; embaixo, os
 * 9 lugares (tocar troca pelo próximo móvel que é seu, ou deixa vazio; segurar abre a Loja) e Mudar de casa.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { useStore } from '../store';
import { Fullscreen, notify } from '../ui';
import { go } from '../router';
import { FURNITURE, furnitureById, HOMES, PETS, placeLabel, RARITY, ROOM_PLACES, type RoomPlace } from '../jornada/catalog';
import { HEROI_W } from '../jornada/heroi';
import { SALA_FLOOR } from '../jornada/cenario';
import { art, artW, avatarIcon, furnitureIcon, furnitureW, HEART_ICON, homeIcon, petIcon, petW } from '../jornada/imagens';
import { equip, nextInPlace, nextInSlot } from '../jornada/rules';
import { skyAt } from '../jornada/sky';
import { Px, roomBg, Shadow, u, useTapHold } from './JornadaCena';

const pad = (n: number) => String(n).padStart(2, '0');
/**
 * Onde cada lugar fica na sala, em pixels do desenho: `x` = de qual ponto da tela ele parte (0 = esquerda,
 * 50 = meio, 100 = direita), `dx` = distância até o centro do móvel e `y` = altura. `w` e `h`: a marca do lugar vazio.
 */
const SPOTS: Record<RoomPlace, { x: number; dx: number; y: number; w: number; h: number }> = {
  // A altura do teto vem do CSS (`--teto`): em tela baixa ele desce, para não ficar atrás da placa.
  teto: { x: 50, dx: 0, y: 208, w: 48, h: 30 },
  prateleira: { x: 0, dx: 35, y: 173, w: 46, h: 24 },
  parede: { x: 50, dx: 6, y: 162, w: 30, h: 26 },
  estante: { x: 0, dx: 34, y: 74, w: 50, h: 80 },
  lareira: { x: 50, dx: 6, y: 74, w: 60, h: 68 },
  canto: { x: 100, dx: -25, y: 72, w: 34, h: 80 },
  tapete: { x: 44, dx: 0, y: 16, w: 60, h: 14 },
  assento: { x: 0, dx: 34, y: 20, w: 48, h: 44 },
  mesa: { x: 100, dx: -23, y: 10, w: 36, h: 32 },
};
/** Do fundo para a frente; o personagem e o pet entram depois do assento, e a mesa, na frente de todos. */
const BACK: RoomPlace[] = ['teto', 'prateleira', 'parede', 'estante', 'lareira', 'canto', 'tapete', 'assento'];

export function Sala({ onClose, onLeave }: { onClose: () => void; /** Vai para outra tela da Jornada: fecha o que estiver aberto por baixo. */ onLeave?: () => void }) {
  const { data, update } = useStore();
  const state = data.journey;
  const look = state.avatar!;
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const [hearts, setHearts] = useState(0);
  const [jump, setJump] = useState(0);
  const home = HOMES.find((h) => h.id === state.equipped.morada) ?? HOMES[0];
  const pet = state.equipped.pet ? PETS.find((p) => p.id === state.equipped.pet) : null;
  const petName = pet ? state.petNames[pet.id] || pet.name : '';
  const { phase } = skyAt(now, data.settings.activeDays, state.weather);
  const used = ROOM_PLACES.filter((p) => state.room[p.id]).length;
  // Em casa ele guarda a arma; o resto da roupa continua.
  const outfit = { elmo: state.equipped.elmo, armadura: state.equipped.armadura, botas: state.equipped.botas, arma: null, colar: state.equipped.colar };

  const leave = (to: string) => {
    onClose();
    onLeave?.();
    go(to);
  };
  const cycle = (place: RoomPlace) => {
    if (!FURNITURE.some((f) => f.place === place && state.owned.includes(f.id)))
      return notify(`${placeLabel(place)}: nenhum móvel ainda`, 'Os móveis se compram com ouro.', { action: { label: 'Ver na Loja', fn: () => leave('jornada/loja') } });
    update((d) => ({ ...d, journey: { ...d.journey, room: { ...d.journey.room, [place]: nextInPlace(d.journey, place) } } }));
  };
  const move = () => {
    if (nextInSlot(state, 'morada') === home.id) return notify('Só esta casa por enquanto', 'Novas casas chegam por nível ou se compram na Loja.');
    update((d) => {
      const r = equip(d.journey, 'morada', nextInSlot(d.journey, 'morada'), 1);
      return typeof r === 'string' ? d : { ...d, journey: r };
    });
  };
  const hold = useTapHold<RoomPlace | 'mudar'>((id) => (id === 'mudar' ? move() : cycle(id)), (id) => leave(id === 'mudar' ? 'jornada/casa' : 'jornada/loja'));

  /** O móvel do lugar (ou a marca com +). Os botões de verdade são os do painel; aqui é o mesmo toque, direto na cena. */
  const spot = (place: RoomPlace) => {
    const s = SPOTS[place];
    const id = state.room[place];
    const w = id ? furnitureW(id) : s.w;
    // Móvel largo (a cama) encosta na parede em vez de sair da tela.
    const left = s.x === 0 ? Math.max(3, s.dx - w / 2) : s.dx - w / 2;
    const at: CSSProperties = { left: `calc(${s.x}% + ${u(Math.round(left))})`, bottom: place === 'teto' ? 'var(--teto)' : u(s.y) };
    return (
      <button key={place} type="button" tabIndex={-1} aria-hidden="true" className={`jn-sala-spot ${place}${id ? '' : ' vazio'}`} style={id ? at : { ...at, width: u(s.w), height: u(s.h) }} {...hold(place)}>
        {id ? <Px src={furnitureIcon(id)} w={w} /> : <b>+</b>}
      </button>
    );
  };

  return (
    <Fullscreen label={`Dentro de casa: ${home.name}`} className="jn-fs" onClose={onClose}>
      <div className={`jn-fs-stage jn-sala ${phase}`} style={roomBg(home.id, SALA_FLOOR)}>
        <div className="jn-sala-luz" />
        {state.room.lareira && <div className="jn-sala-fogo" style={{ bottom: u(SPOTS.lareira.y - 40) }} />}
        <Px className="jn-sala-janela" src={art(`o:janela:${phase}`)} w={artW('o:janela:manha')} />
        {state.room.teto && <i className="jn-sala-corda" />}
        {BACK.map(spot)}
        <Shadow w={34} className="heroi" />
        <button type="button" key={`h${jump}`} className={`jn-fs-hero${jump ? ' jump' : ''}`} aria-label={`${look.name || 'Personagem'}: tocar para pular`} onClick={() => setJump((j) => j + 1)}>
          <Px src={avatarIcon(look, outfit)} w={HEROI_W} />
        </button>
        {pet && (
          <>
            <Shadow w={Math.round(petW(pet.id) * 0.7)} className="pet" />
            <button type="button" className="jn-fs-pet" style={{ left: `calc(43.5% - ${u(Math.round(petW(pet.id) / 2))})` }} aria-label={`Fazer carinho em ${petName}`} onClick={() => setHearts((h) => h + 1)}>
              <Px src={petIcon(pet.id, state.petStyle[pet.id])} w={petW(pet.id)} />
              {hearts > 0 && <Px key={hearts} className="jn-fs-heart" src={HEART_ICON} w={artW('s:coracao')} />}
            </button>
          </>
        )}
        {spot('mesa')}

        <div className="jn-fs-top">
          <button type="button" className="jn-fs-close" aria-label="Sair da casa" onClick={onClose}>
            ✕
          </button>
          <span className="jn-fs-clock">
            EM CASA · {pad(now.getHours())}:{pad(now.getMinutes())}
          </span>
        </div>
        <section className="jn-fs-plate">
          <strong>{home.name}</strong>
          <span className="jn-fs-class">
            {used} de {ROOM_PLACES.length} lugares com móveis
          </span>
        </section>
      </div>

      <section className="jn-fs-panel">
        <div className="jn-fs-slots" role="group" aria-label="Lugares da sala">
          {ROOM_PLACES.map((p) => {
            const f = state.room[p.id] ? furnitureById(state.room[p.id]!) : null;
            return (
              <button key={p.id} type="button" aria-label={`${p.label}: ${f?.name ?? 'vazio'}. Toque para trocar; segure para ver móveis na Loja`} {...hold(p.id)}>
                <span className="jn-fs-slot" style={{ borderColor: f ? RARITY[f.rarity].color : '#3f3f46' }}>
                  {f ? <img src={furnitureIcon(f.id)} alt="" /> : <b aria-hidden="true">+</b>}
                </span>
                <small>{p.label}</small>
              </button>
            );
          })}
          <button type="button" aria-label={`Mudar de casa: ${home.name}. Toque para trocar; segure para ver as casas`} {...hold('mudar')}>
            <span className="jn-fs-slot" style={{ borderColor: RARITY[home.rarity].color }}>
              <img src={homeIcon(home.id, 'manha')} alt="" />
            </span>
            <small>Mudar</small>
          </button>
        </div>
        <span className="jn-fs-hint">Toque num lugar para trocar · segure para ver móveis na Loja</span>
      </section>
    </Fullscreen>
  );
}
