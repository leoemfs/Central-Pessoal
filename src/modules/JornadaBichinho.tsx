/**
 * Bichinho virtual (N2.18b), seguindo a prévia 2: cartão no Fliperama e tela cheia no estilo da tela
 * cheia do personagem. O quarto segue a moradia da Jornada (parede e piso de cada casa). Lugares:
 * Quarto, Banheiro, Lá fora e Loja. O ✕ volta para o Fliperama. Arte do padrão novo (N2.19).
 */
import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, notify } from '../ui';
import { PETS } from '../jornada/catalog';
import { art, artW, faceOf, FICHA_ICON, HEART_ICON, homeIcon, homeW, petIcon, petSleepIcon, petW, TREE_W, treeIcon, TUB_Y, tubPetY } from '../jornada/imagens';
import { fichas } from '../jornada/games';
import { buyPetItem, PET_SHOP, SHOP_CATS, type ShopCat, moodNow, petAction, petWish, roomExtras, SNACK_PRICE, type PetAction } from '../jornada/bichinho';
import { starPositions } from '../jornada/sky';
import { landscape, Px, roomBg, Shadow, SkyArt, u } from './JornadaCena';

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => String(n).padStart(2, '0');

/** Desenho de cada objeto (as chaves são as da loja e das ações). */
const OBJ = {
  bed: 'o:cama', bed2: 'o:cama2', ball: 'o:bola', mouse: 'o:ratinho', yarn: 'o:novelo', bowl: 'o:tigela', bowlE: 'o:tigelaV',
  banner: 'o:estandarte', torch: 'o:tocha', snack: 'o:petisco', tub: 'o:banheira', towel: 'o:toalha', soap: 'o:sabonete', tooth: 'o:dentes',
  duck: 'o:patinho', flower: 'o:flor', rug: 'o:tapete', frame: 'o:quadro', bow: 'o:laco', hat: 'o:chapeu', scarf: 'o:cachecol', scarfThin: 'o:cachecolP',
  doghouse: 'o:casinhaPet', brush: 'o:escova', sun: 'e:sol', moon: 'e:lua',
} as const;
type ObjKey = keyof typeof OBJ;
const obj = (k: string) => art(OBJ[k as ObjKey]);
function Obj({ k, className, style }: { k: string; className?: string; style?: React.CSSProperties }) {
  const id = OBJ[k as ObjKey];
  return <Px className={`jn-vp-obj${className ? ` ${className}` : ''}`} src={art(id)} w={artW(id)} style={style} />;
}
/** Pets grandes (cavalo, dragão…) usam pixels menores, para caberem no quarto junto com os móveis. */
const unitOf = (id: string) => (petW(id) > 50 ? 3 : 4);

function Bars({ v }: { v: { joy: number; full: number; rest: number; clean: number } }) {
  const rows: [string, number, string][] = [
    ['Alegria', v.joy, '#f472b6'],
    ['Barriga', v.full, '#f59e0b'],
    ['Energia', v.rest, '#a78bfa'],
    ['Limpeza', v.clean, '#38bdf8'],
  ];
  return (
    <div className="jn-vp-moods">
      {rows.map(([n, val, c]) => (
        <span key={n}>
          {n}
          <i role="progressbar" aria-label={n} aria-valuenow={Math.round(val)} aria-valuemin={0} aria-valuemax={100}>
            <b style={{ width: `${val}%`, background: c }} />
          </i>
        </span>
      ))}
    </div>
  );
}

/** Cartão grande no topo do Fliperama. */
export function BichinhoCard({ onOpen }: { onOpen: () => void }) {
  const { data } = useStore();
  const s = data.journey;
  const id = s.equipped.pet ?? 'gato';
  const pet = PETS.find((p) => p.id === id);
  const name = s.petNames[id]?.trim() || pet?.name || 'Seu pet';
  const v = moodNow(s.vpet, new Date());
  return (
    <button type="button" className="jn-vp-card" onClick={onOpen}>
      <span className="jn-vp-thumb" style={{ '--u': unitOf(id) === 3 ? '1.5px' : '2px' } as React.CSSProperties}>
        <span className="jn-vp-room" style={roomBg(s.equipped.morada)} />
        <Obj k={v.full > 60 ? 'bowl' : 'bowlE'} style={{ right: '7%', bottom: u(12) }} />
        <Obj k={s.petRoom.bed} style={{ left: '5%', bottom: u(14) }} />
        <Shadow w={Math.round(petW(id) * 0.7)} />
        <Dressed id={id} variant={s.petStyle[id]} wear={s.petRoom.wear} />
      </span>
      <strong>Bichinho virtual</strong>
      <span className="muted small">
        {petWish(v, name)} · <b style={{ color: '#f472b6' }}>toque para entrar</b>
      </span>
    </button>
  );
}

type Place = 'quarto' | 'banheiro' | 'fora' | 'loja';
const PLACE_NAME: Record<Place, string> = { quarto: 'QUARTO', banheiro: 'BANHEIRO', fora: 'LÁ FORA', loja: 'LOJA' };

/** O pet com a roupinha dele. Cada pet tem o lugar certo do chapéu, do lacinho e do cachecol (`FACES`). */
function Dressed({ id, variant, wear, asleep }: { id: string; variant?: string; wear: string | null; asleep?: boolean }) {
  const f = faceOf(id);
  const k = wear === 'scarf' && f.thin ? 'scarfThin' : wear;
  const w = k ? artW(OBJ[k as ObjKey]) : 0;
  const [x, y] = wear === 'hat' ? f.hat : wear === 'bow' ? f.bow : f.scarf;
  return (
    <span className="jn-vp-body">
      <Px src={asleep ? petSleepIcon(id, variant) : petIcon(id, variant)} w={petW(id)} />
      {k && <Obj k={k} style={{ left: u(x - Math.round(w / 2)), ...(wear === 'scarf' ? { top: u(y) } : wear === 'bow' ? { top: u(y - 5) } : { top: u(y - 19) }) }} />}
    </span>
  );
}

export function BichinhoTelaCheia({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const s = data.journey;
  const id = s.equipped.pet ?? 'gato';
  const pet = PETS.find((p) => p.id === id);
  const name = s.petNames[id]?.trim() || pet?.name || 'Seu pet';
  const extras = roomExtras(s.equipped.morada);
  const [place, setPlace] = useState<Place>('quarto');
  const [lastPlace, setLastPlace] = useState<Exclude<Place, 'loja'>>('quarto');
  const [shopCat, setShopCat] = useState<ShopCat>('brinquedos');
  const scene = place === 'loja' ? lastPlace : place;
  const pr = s.petRoom;
  const has = (i: string) => pr.owned.includes(i);
  const [walk, setWalk] = useState<{ x: number; flip: boolean } | null>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const v = moodNow(s.vpet, now);
  const [sleeping, setSleeping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [bathing, setBathing] = useState(false);
  const [hop, setHop] = useState(0);
  const [fx, setFx] = useState<{ id: number; kind: 'heart' | 'bubble' | 'sun' | 'star'; x: number }[]>([]);
  const [toyKick, setToyKick] = useState(0);
  const seq = useRef(0);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => (reduced() ? fn() : timers.current.push(window.setTimeout(fn, ms)));
  const hour = now.getHours();
  const phase = hour >= 18 || hour < 6 ? 'noite' : hour >= 15 ? 'tarde' : 'manha';
  const night = phase === 'noite';

  /** `from`: onde começam os corações e as bolhas (no banheiro, o pet fica à esquerda da banheira). */
  const burst = (kind: 'heart' | 'bubble' | 'sun' | 'star', n: number, from = scene === 'banheiro' ? 17 : 40) => {
    if (reduced()) return;
    const items = Array.from({ length: n }, (_, i) => ({ id: ++seq.current, kind, x: from + i * 5 }));
    setFx((f) => [...f, ...items]);
    window.setTimeout(() => setFx((f) => f.filter((x) => !items.some((y) => y.id === x.id))), 1400);
  };
  const save = (a: PetAction): boolean => {
    const msg = petAction(s, a, new Date());
    if (typeof msg === 'string') {
      notify('Não deu', msg);
      return false;
    }
    update((d) => {
      const r = petAction(d.journey, a, new Date());
      return typeof r === 'string' ? d : { ...d, journey: r };
    });
    return true;
  };
  const act = (a: PetAction) => {
    if (busy) return;
    if (sleeping && a !== 'dormir') return notify(`Shh, ${name} está dormindo`, 'Toque em Acordar para brincar de novo.');
    if (a === 'dormir' && !sleeping) {
      setSleeping(true);
      return;
    }
    if (!save(a)) return;
    if (a === 'dormir') setSleeping(false);
    if (a === 'carinho') burst('heart', 3);
    if (a === 'petisco') burst('heart', 1);
    if (a === 'escovar' || a === 'dentes') burst('bubble', 4);
    if (a === 'brincar') setToyKick((k) => k + 1);
    if (a === 'sol') burst(night ? 'star' : 'sun', night ? 3 : 1);
    if (a === 'banho') {
      // No banho ele pula para dentro da banheira e fecha os olhos, com bolhas.
      setBusy(true);
      setBathing(true);
      burst('bubble', 8, 42);
      later(() => {
        setBathing(false);
        setBusy(false);
        notify('Cheirosinho!', 'Limpeza no máximo.');
      }, 1600);
      return;
    }
    if (a === 'passear' || a === 'bolinha') {
      // De lado: vai até a ponta do quintal e volta.
      setBusy(true);
      if (a === 'bolinha') setToyKick((k) => k + 1);
      setWalk({ x: 50, flip: false });
      later(() => setWalk({ x: 78, flip: false }), 30);
      later(() => setWalk({ x: 78, flip: true }), 1700);
      later(() => setWalk({ x: 50, flip: true }), 1750);
      later(() => {
        setWalk(null);
        setBusy(false);
        setHop((h) => h + 1);
      }, 3500);
      return;
    }
    if (a !== 'dormir') setHop((h) => h + 1);
  };
  const go = (p: Place) => {
    if (busy) return;
    if (p !== 'loja') setLastPlace(p);
    setPlace(p);
    setSleeping(false);
  };
  const buy = (itemId: string) => {
    const it = PET_SHOP.find((x) => x.id === itemId)!;
    if (itemId === 'snack') {
      setLastPlace('quarto');
      setPlace('quarto');
      return act('petisco');
    }
    const r = buyPetItem(s, itemId);
    if (typeof r === 'string') return notify('Não deu', r);
    const was = has(itemId);
    update((d) => {
      const x = buyPetItem(d.journey, itemId);
      return typeof x === 'string' ? d : { ...d, journey: x };
    });
    setLastPlace(it.place);
    notify(was ? 'Pronto' : `Comprado: ${it.name}`, it.place === 'fora' ? 'Veja lá fora, no quintal.' : it.place === 'banheiro' ? 'Já está no banheiro.' : 'Já está no quarto.', { icon: obj(itemId) });
  };
  // Andando para a direita, o pet olha para a direita; voltando, para a esquerda (o dragão é desenhado ao contrário).
  const flip = walk ? walk.flip !== !!faceOf(id).left : false;
  /** No banheiro, o pet fica na frente da banheira, à esquerda; só no banho vai para dentro dela. */
  const TUB_X = 62;
  const petX = walk ? walk.x : scene === 'banheiro' ? (bathing ? TUB_X : 27) : 50;

  const ACTS: Record<Exclude<Place, 'loja'>, { id: PetAction; label: string; icon: string; cost?: number }[]> = {
    quarto: [
      { id: 'carinho', label: 'Carinho', icon: HEART_ICON },
      { id: 'petisco', label: 'Petisco', icon: obj('snack'), cost: SNACK_PRICE },
      { id: 'brincar', label: 'Brincar', icon: obj(pr.toy) },
      { id: 'dormir', label: sleeping ? 'Acordar' : 'Dormir', icon: obj(pr.bed) },
      { id: 'escovar', label: 'Escovar', icon: obj('brush') },
    ],
    banheiro: [
      { id: 'banho', label: 'Banho', icon: obj('soap') },
      { id: 'dentes', label: 'Dentes', icon: obj('tooth') },
      { id: 'secar', label: 'Secar', icon: obj('towel') },
      { id: 'patinho', label: 'Patinho', icon: obj('duck') },
    ],
    fora: [
      { id: 'passear', label: 'Passear', icon: petIcon(id, s.petStyle[id]) },
      { id: 'bolinha', label: 'Bolinha', icon: obj('ball') },
      // À noite, o mesmo descanso vira olhar as estrelas.
      night ? { id: 'sol', label: 'Ver as estrelas', icon: obj('moon') } : { id: 'sol', label: 'Tomar sol', icon: obj('sun') },
      { id: 'flores', label: 'Flores', icon: obj('flower') },
    ],
  };

  return (
    <Fullscreen label={`Bichinho virtual: ${name}`} className="jn-vp" onClose={onClose}>
      <div className="jn-vp-stage" style={{ '--u': `${unitOf(id)}px`, ...(scene === 'fora' ? landscape(phase, { ground: 46, sky: 130 }) : roomBg(scene === 'banheiro' ? 'banheiro' : s.equipped.morada)) } as React.CSSProperties}>
        {scene === 'quarto' && (
          <>
            <Px className="jn-vp-obj" src={art(`o:janela:${phase}`)} w={artW('o:janela:manha')} style={{ left: '5%', bottom: u(68) }} />
            {has('frame') && <Obj k="frame" style={{ left: '41%', bottom: u(74) }} />}
            {extras.includes('banner') && <Obj k="banner" style={{ left: '74%', bottom: u(68) }} />}
            {extras.includes('torch') && (
              <>
                <Obj k="torch" className="jn-vp-torch" style={{ left: '43%', bottom: u(42) }} />
                <Obj k="torch" className="jn-vp-torch" style={{ left: '88%', bottom: u(42) }} />
              </>
            )}
            {has('rug') && <Obj k="rug" style={{ left: `calc(50% - ${u(32)})`, bottom: u(3) }} />}
            <Obj k={pr.bed} style={{ left: '3%', bottom: u(27) }} />
            <Obj k={v.full > 60 ? 'bowl' : 'bowlE'} style={{ left: '74%', bottom: u(28) }} />
            <Obj key={`toy${toyKick}`} k={pr.toy} className={toyKick ? 'jn-vp-roll' : ''} style={{ left: '78%', bottom: u(6) }} />
          </>
        )}
        {scene === 'banheiro' && (
          <>
            <Obj k="towel" style={{ left: '7%', bottom: u(62) }} />
            <Obj k="tub" style={{ left: `calc(${TUB_X}% - ${u(34)})`, bottom: u(TUB_Y), zIndex: bathing ? 4 : 2 }} />
            {has('duck') && <Obj k="duck" style={{ left: `calc(${TUB_X}% + ${u(10)})`, bottom: u(TUB_Y + 25), zIndex: bathing ? 5 : 2 }} />}
          </>
        )}
        {scene === 'fora' && (
          <>
            {night && starPositions(24).map((st, i) => <span key={i} className={`jn-star${st.big ? ' big' : ''}`} style={{ left: `${st.x}%`, top: `${st.y * 0.7}%`, animationDelay: `${st.delay}s` }} />)}
            <SkyArt phase={phase} />
            <Px className="jn-vp-obj" src={homeIcon(s.equipped.morada, phase)} w={homeW(s.equipped.morada)} style={{ left: u(2), bottom: u(39) }} />
            <Px className="jn-vp-obj" src={treeIcon(phase)} w={TREE_W} style={{ right: u(-14), bottom: u(40) }} />
            {has('doghouse') && <Obj k="doghouse" style={{ left: u(2), bottom: u(14) }} />}
            {has('flower') && (
              <>
                <Obj k="flower" style={{ right: u(18), bottom: u(12) }} />
                <Obj k="flower" style={{ right: u(2), bottom: u(4) }} />
              </>
            )}
            <Obj key={`ball${toyKick}`} k="ball" className={toyKick ? 'jn-vp-throw' : ''} style={{ left: '20%', bottom: u(3) }} />
          </>
        )}
        {!(sleeping && scene === 'quarto') && !bathing && <Shadow w={Math.round(petW(id) * 0.7)} style={{ left: `${petX}%`, ...(scene === 'banheiro' ? { zIndex: 2 } : {}) }} />}
        <button
          key={`pet${hop}`}
          type="button"
          className={`jn-vp-pet ${scene}${hop ? ' hop' : ''}${flip ? ' flip' : ''}${sleeping ? ' asleep' : ''}`}
          aria-label={`Fazer carinho em ${name}`}
          style={{ width: u(petW(id)), left: petX === 50 ? undefined : `${petX}%`, bottom: bathing ? u(tubPetY(id)) : undefined }}
          onClick={() => act('carinho')}
        >
          <Dressed id={id} variant={s.petStyle[id]} wear={pr.wear} asleep={sleeping || bathing} />
        </button>
        {fx.map((f) =>
          f.kind === 'bubble' ? (
            <span key={f.id} className="jn-vp-fx bubble" style={{ left: `${f.x}%` }} aria-hidden="true" />
          ) : (
            <Px key={f.id} className="jn-vp-fx" src={art(f.kind === 'sun' ? 'e:sol' : f.kind === 'star' ? 's:estrela' : 's:coracao')} w={artW(f.kind === 'sun' ? 'e:sol' : f.kind === 'star' ? 's:estrela' : 's:coracao')} style={{ left: `${f.x}%` }} />
          ),
        )}
        {sleeping && (
          <>
            <div className="jn-vp-dark" />
            <span className="jn-vp-zz jn-px" aria-hidden="true">
              z z z
            </span>
          </>
        )}
        <div className="jn-vp-top">
          <button type="button" className="jn-fs-close" aria-label="Fechar e voltar aos mini games" onClick={onClose}>
            ✕
          </button>
          <span className="jn-fs-clock">
            {PLACE_NAME[place]} · {pad(now.getHours())}:{pad(now.getMinutes())}
          </span>
        </div>
        <section className="jn-vp-plate">
          <strong>
            {name}
            {pet && pet.name !== name && ` · ${pet.name}`}
          </strong>
          <span className="jn-fichas-pill">
            <img alt="" src={FICHA_ICON} />
            <b>{fichas(s)} fichas</b>
          </span>
          <Bars v={v} />
        </section>
      </div>
      <section className="jn-vp-panel">
        <div className="jn-vp-places" role="group" aria-label="Lugar">
          {(['quarto', 'banheiro', 'fora', 'loja'] as const).map((p) => (
            <button key={p} type="button" aria-pressed={place === p} onClick={() => go(p)}>
              {p === 'quarto' ? 'Quarto' : p === 'banheiro' ? 'Banheiro' : p === 'fora' ? 'Lá fora' : 'Loja'}
            </button>
          ))}
        </div>
        {place === 'loja' ? (
          <>
            <div className="jn-chipset jn-vp-shopcats" role="group" aria-label="Categoria da loja">
              {SHOP_CATS.map((c) => (
                <button key={c.id} type="button" aria-pressed={shopCat === c.id} onClick={() => setShopCat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
            <div className="jn-vp-shoprow">
              {PET_SHOP.filter((it) => it.cat === shopCat).map((it) => {
                const own = has(it.id);
                const using = own && (pr.toy === it.id || pr.bed === it.id || pr.wear === it.id);
                return (
                  <button key={it.id} type="button" className={`${own ? 'own' : ''}${!own && fichas(s) < it.price ? ' poor' : ''}`} onClick={() => buy(it.id)}>
                    <span className="sq">
                      <img alt="" src={obj(it.id)} />
                    </span>
                    {it.name}
                    <small>{own ? (using ? 'Usando' : 'Seu') : `${it.price} fichas`}</small>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="jn-vp-acts">
            {ACTS[place].map((a) => (
              <button key={a.id} type="button" className={a.cost ? 'cost' : undefined} onClick={() => act(a.id)}>
                <span className="sq">
                  <img alt="" src={a.icon} />
                </span>
                {a.label}
                {a.cost ? <small>{a.cost} fichas</small> : null}
              </button>
            ))}
          </div>
        )}
        <span className="jn-fs-hint">{place === 'loja' ? 'O que você compra aparece no cenário · as fichas vêm dos mini games' : `Toque numa ação · toque em ${name} para fazer carinho`}</span>
      </section>
    </Fullscreen>
  );
}
