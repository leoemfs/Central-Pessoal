/**
 * Bichinho virtual (N2.18b), seguindo a prévia 2: cartão no Fliperama e tela cheia no estilo da tela
 * cheia do personagem. O quarto segue a moradia da Jornada (parede e piso de cada casa). Lugares:
 * Quarto, Banheiro, Lá fora e Loja. O ✕ volta para o Fliperama. Arte do padrão novo (N2.19).
 * Desde a N2.24 dá para brincar com o dedo, e o pet tem vontade própria: anda, pede o que quer num balão e aprende
 * truques com a amizade. Os gestos e os movimentos ficam em `bichinhoPalco.ts`; as contas, em `jornada/amizade.ts`.
 */
import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useStore } from '../store';
import { Fullscreen, notify } from '../ui';
import { PETS } from '../jornada/catalog';
import { art, artW, faceOf, FICHA_ICON, HEART_ICON, homeIcon, homeW, petIcon, petSleepIcon, petW, TREE_W, treeIcon, TUB_Y } from '../jornada/imagens';
import { befriend, friendship, knownTricks, nextTrick, TRICKS, trickPct, wishText, type Trick, type Wish } from '../jornada/amizade';
import { BATH_STEPS } from '../jornada/brincar';
import { fichas, GAME_ACHIEVEMENTS } from '../jornada/games';
import { fallsSideways, PAW_W, pawAt, PAWPRINT_ICON, petPawIcon, petSitIcon, sitDrop } from '../jornada/poses';
import type { JourneyState } from '../jornada/rules';
import { buyPetItem, PET_SHOP, SHOP_CATS, type ShopCat, moodNow, petAction, petWish, roomExtras, SNACK_PRICE, type PetAction } from '../jornada/bichinho';
import { starPositions } from '../jornada/sky';
import { createPlay, playHint, type Care, type DragAct, type Play, type PlayEls, type PlayEnv } from './bichinhoPalco';
import { landscape, Px, roomBg, Shadow, SkyArt, u } from './JornadaCena';

const pad = (n: number) => String(n).padStart(2, '0');

/** Desenho de cada objeto (as chaves são as da loja e das ações). */
const OBJ = {
  bed: 'o:cama', bed2: 'o:cama2', ball: 'o:bola', mouse: 'o:ratinho', yarn: 'o:novelo', bowl: 'o:tigela', bowlE: 'o:tigelaV',
  banner: 'o:estandarte', torch: 'o:tocha', snack: 'o:petisco', tub: 'o:banheira', towel: 'o:toalha', soap: 'o:sabonete', tooth: 'o:dentes', shower: 'o:chuveirinho',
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

const TOY_NAME: Record<string, string> = { ball: 'a bolinha', mouse: 'o ratinho', yarn: 'o novelo' };

type Place = 'quarto' | 'banheiro' | 'fora' | 'loja';
const PLACE_NAME: Record<Place, string> = { quarto: 'QUARTO', banheiro: 'BANHEIRO', fora: 'LÁ FORA', loja: 'LOJA' };

/** O pet com a roupinha dele. Cada pet tem o lugar certo do chapéu, do lacinho e do cachecol (`FACES`). */
function Dressed({ id, variant, wear, asleep, sit }: { id: string; variant?: string; wear: string | null; asleep?: boolean; sit?: boolean }) {
  const f = faceOf(id);
  const k = wear === 'scarf' && f.thin ? 'scarfThin' : wear;
  const w = k ? artW(OBJ[k as ObjKey]) : 0;
  const [x, y0] = wear === 'hat' ? f.hat : wear === 'bow' ? f.bow : f.scarf;
  const y = y0 + (sit ? sitDrop(id) : 0);
  return (
    <span className="jn-vp-body">
      <Px src={sit ? petSitIcon(id, variant) : asleep ? petSleepIcon(id, variant) : petIcon(id, variant)} w={petW(id)} />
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
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(t);
  }, []);
  const v = moodNow(s.vpet, now);
  const hour = now.getHours();
  const phase = hour >= 18 || hour < 6 ? 'noite' : hour >= 15 ? 'tarde' : 'manha';
  const night = phase === 'noite';

  const can = (a: PetAction): boolean => {
    const msg = petAction(s, a, new Date());
    if (typeof msg === 'string') notify('Não deu', msg);
    return typeof msg !== 'string';
  };
  /** Aplica o cuidado e diz o que ele rendeu de amizade, truque e conquista. */
  const apply = (step: (j: JourneyState) => { state: JourneyState; gain?: number; learned?: Trick | null }): Care => {
    const r = step(s);
    update((d) => ({ ...d, journey: step(d.journey).state }));
    return { gain: r.gain ?? 0, learned: r.learned ?? null, prizes: GAME_ACHIEVEMENTS.filter((a) => a.have(s) < a.need && a.have(r.state) >= a.need).map((a) => a.name) };
  };
  const closer = (j: JourneyState, wish: boolean) => {
    const { bond, gain, learned } = befriend(j.petBond, id, wish, new Date());
    return { state: { ...j, petBond: bond }, gain, learned };
  };
  const care = (wish: boolean) => apply((j) => closer(j, wish));
  const save = (a: PetAction, wish: boolean): Care | null => {
    if (!can(a)) return null;
    return apply((j) => {
      const r = petAction(j, a, new Date());
      if (typeof r === 'string') return { state: j };
      // Dormir já contou na amizade quando ele deitou.
      return a === 'dormir' ? { state: r } : closer(r, wish);
    });
  };

  // Gestos e movimentos (N2.24): `play.state` diz o que está acontecendo, e `paint` redesenha.
  const [, paint] = useReducer((n: number) => n + 1, 0);
  const els = useRef<PlayEls>({ stage: null, pet: null, flip: null, pose: null, ask: null, foams: null, shadow: null, ball: null, fx: null, hold: null, prog: null }).current;
  const env: PlayEnv = { id, name, u: unitOf(id), scene, toy: OBJ[pr.toy as ObjKey], mood: v, bond: s.petBond, canSnack: fichas(s) >= SNACK_PRICE, quietPlace: place === 'loja', save, care, can, notify, paint };
  const playRef = useRef<Play | null>(null);
  const play = (playRef.current ??= createPlay(els, env));
  play.setEnv(env);
  const { sleeping, inTub, step, mood, ask, pose } = play.state;
  const [tricks, setTricks] = useState(false);
  const bond = s.petBond;
  const known = knownTricks(bond, id);
  const coming = nextTrick(bond, id);
  /** Ação que espera a troca de lugar (petisco comprado na Loja). */
  const next = useRef<PetAction | null>(null);
  useEffect(() => play.start(), [play]);
  useLayoutEffect(() => {
    play.reset();
    paint();
  }, [play, place, pr.toy, id]);
  useEffect(() => {
    if (next.current) play.act(next.current);
    else if (place !== 'loja') play.startDemo();
    next.current = null;
  }, [play, place]);

  const go = (p: Place) => {
    if (p !== 'loja') setLastPlace(p);
    setPlace(p);
    setTricks(false);
  };
  /** Tocou no balão: faz o que ele pediu. O banho é no banheiro. */
  const answer = (w: Wish) => {
    setTricks(false);
    if (w !== 'banho' || place === 'banheiro') return play.act(w === 'brincar' && place === 'fora' ? 'bolinha' : w);
    next.current = 'banho';
    go('banheiro');
  };
  const WISH_ICON: Record<Wish, string> = { petisco: obj('snack'), brincar: obj(scene === 'fora' ? 'ball' : pr.toy), dormir: obj(pr.bed), banho: obj('soap'), carinho: HEART_ICON, passear: petIcon(id, s.petStyle[id]) };
  const TRICK_ICON: Record<Trick['id'], string> = { sentar: petSitIcon(id, s.petStyle[id]), girar: petIcon(id, s.petStyle[id]), patinha: PAWPRINT_ICON, morto: petSleepIcon(id, s.petStyle[id]) };
  const buy = (itemId: string) => {
    const it = PET_SHOP.find((x) => x.id === itemId)!;
    if (itemId === 'snack') {
      setLastPlace('quarto');
      setPlace('quarto');
      next.current = 'petisco';
      return;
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
  /** Meio da banheira, em % da largura. */
  const TUB_X = 62;

  const ACTS: Record<Exclude<Place, 'loja'>, { id: PetAction; label: string; icon: string; cost?: number; drag?: boolean; now?: boolean }[]> = {
    quarto: [
      { id: 'carinho', label: 'Carinho', icon: HEART_ICON },
      { id: 'petisco', label: 'Petisco', icon: obj('snack'), cost: SNACK_PRICE, drag: true },
      { id: 'brincar', label: 'Brincar', icon: obj(pr.toy), drag: true },
      { id: 'dormir', label: sleeping ? 'Acordar' : 'Dormir', icon: obj(pr.bed) },
    ],
    banheiro: [
      step === 2 ? { id: 'banho', label: 'Enxaguar', icon: obj('shower'), drag: true, now: true } : { id: 'banho', label: 'Banho', icon: obj('soap'), drag: true, now: step === 1 },
      { id: 'dentes', label: 'Dentes', icon: obj('tooth') },
      { id: 'secar', label: 'Secar', icon: obj('towel'), drag: true, now: step === 3 },
      { id: 'escovar', label: 'Escovar', icon: obj('brush') },
      { id: 'patinho', label: 'Patinho', icon: obj('duck') },
    ],
    fora: [
      { id: 'passear', label: 'Passear', icon: petIcon(id, s.petStyle[id]) },
      { id: 'bolinha', label: 'Bolinha', icon: obj('ball'), drag: true },
      // À noite, o mesmo descanso vira olhar as estrelas.
      night ? { id: 'sol', label: 'Ver as estrelas', icon: obj('moon') } : { id: 'sol', label: 'Tomar sol', icon: obj('sun') },
      { id: 'flores', label: 'Flores', icon: obj('flower') },
    ],
  };

  return (
    <Fullscreen label={`Bichinho virtual: ${name}`} className="jn-vp" onClose={onClose}>
      <div className="jn-vp-stage" ref={(e) => void (els.stage = e)} style={{ '--u': `${unitOf(id)}px`, ...(scene === 'fora' ? landscape(phase, { ground: 46, sky: 130 }) : roomBg(scene === 'banheiro' ? 'banheiro' : s.equipped.morada)) } as React.CSSProperties}>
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
          </>
        )}
        {scene === 'banheiro' && (
          <>
            <Obj k="towel" style={{ left: '7%', bottom: u(62) }} />
            <Obj k="tub" style={{ left: `calc(${TUB_X}% - ${u(34)})`, bottom: u(TUB_Y), zIndex: inTub ? 4 : 2 }} />
            {has('duck') && <Obj k="duck" style={{ left: `calc(${TUB_X}% + ${u(10)})`, bottom: u(TUB_Y + 25), zIndex: inTub ? 5 : 2 }} />}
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
          </>
        )}
        <div ref={(e) => void (els.shadow = e)} className="jn-vp-shadow" hidden={sleeping || inTub}>
          <Shadow w={Math.round(petW(id) * 0.7)} />
        </div>
        <button
          ref={(e) => void (els.pet = e)}
          type="button"
          className="jn-vp-pet"
          aria-label={`Fazer carinho em ${name}`}
          style={{ width: u(petW(id)) }}
          onPointerDown={(e) => play.petDown(e.nativeEvent)}
          onClick={play.petClick}
        >
          <span className={`jn-vp-move ${mood || 'calmo'}`}>
            <span className="jn-vp-flip" ref={(e) => void (els.flip = e)}>
              <span className="jn-vp-pose" ref={(e) => void (els.pose = e)}>
                <Dressed id={id} variant={s.petStyle[id]} wear={pr.wear} asleep={sleeping || mood === 'cabeca' || play.state.shut || pose === 'dead'} sit={pose === 'sit'} />
                <span className="jn-vp-foams" ref={(e) => void (els.foams = e)} />
                {play.state.paw && <Px className="jn-vp-paw" src={petPawIcon(id, s.petStyle[id])} w={PAW_W} style={{ left: u(pawAt(id)[0]), top: u(pawAt(id)[1]) }} />}
              </span>
            </span>
          </span>
        </button>
        {scene !== 'banheiro' && (
          <div ref={(e) => void (els.ball = e)} className="jn-vp-ball" aria-hidden="true" onPointerDown={(e) => play.ballDown(e.nativeEvent)}>
            <Px src={obj(scene === 'fora' ? 'ball' : pr.toy)} w={artW(OBJ[(scene === 'fora' ? 'ball' : pr.toy) as ObjKey])} />
          </div>
        )}
        <div ref={(e) => void (els.fx = e)} className="jn-vp-fxs" aria-hidden="true" />
        {ask && (
          <button ref={(e) => void (els.ask = e)} type="button" className="jn-vp-ask" aria-label={wishText(ask, name)} onClick={() => answer(ask)}>
            <img alt="" src={WISH_ICON[ask]} />
          </button>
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
          <span className="jn-fs-clock jn-px">
            {PLACE_NAME[place]} · {pad(now.getHours())}:{pad(now.getMinutes())}
          </span>
        </div>
        {step > 0 && (
          <ol className="jn-vp-steps" aria-label="Etapas do banho">
            {BATH_STEPS.map((n, i) => (
              <li key={n} className={step === i + 1 ? 'on' : step > i + 1 ? 'ok' : undefined} aria-current={step === i + 1 ? 'step' : undefined}>
                {step === i + 1 && <b ref={(e) => void (els.prog = e)} style={{ width: `${play.state.prog}%` }} />}
                {step > i + 1 && '✓ '}
                {n}
              </li>
            ))}
          </ol>
        )}
        <section className="jn-vp-plate">
          <strong className="jn-px">
            {name}
            {pet && pet.name !== name && ` · ${pet.name}`}
          </strong>
          <span className="jn-vp-pills">
            <span className="jn-fichas-pill">
              <img alt="" src={FICHA_ICON} />
              <b>{fichas(s)} fichas</b>
            </span>
            <button
              type="button"
              className="jn-fichas-pill jn-vp-love"
              aria-label={`Amizade: ${known.length} de ${TRICKS.length} truques`}
              onClick={() => notify(coming ? `Faltam ${coming.need - friendship(bond, id)} para ${coming.full}` : `${name} sabe os ${TRICKS.length} truques`, 'Cuidar vale 1 e atender um pedido vale 5, até 20 por dia. A amizade nunca desce.', { icon: HEART_ICON })}
            >
              <i style={{ width: `${trickPct(bond, id)}%` }} />
              <img alt="" src={HEART_ICON} />
              <b>
                <span>Amizade </span>
                {known.length} de {TRICKS.length}
              </b>
            </button>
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
            {!tricks && ACTS[place].map((a) => (
              <button
                key={a.id}
                type="button"
                data-vp-act={a.id}
                className={[a.cost && 'cost', a.drag && 'drag', a.now && 'now', play.state.out === a.id && 'out'].filter(Boolean).join(' ') || undefined}
                onPointerDown={a.drag ? (e) => play.actDown(a.id as DragAct, e.nativeEvent) : undefined}
                onClick={() => play.act(a.id)}
              >
                <span className="sq">
                  <img alt="" src={a.icon} />
                </span>
                {a.label}
                {a.cost ? <small>{a.cost} fichas</small> : null}
              </button>
            ))}
            {tricks &&
              TRICKS.map((t) => {
                const ok = known.includes(t);
                const miss = t.need - friendship(bond, id);
                return (
                  <button key={t.id} type="button" className={ok ? 'trick' : 'locked'} onClick={() => (ok ? play.trick(t.id) : notify(`${name} ainda não sabe`, `Faltam ${miss} de amizade para ${t.full}.`))}>
                    <span className="sq">
                      <img alt="" className={t.id === 'morto' ? (fallsSideways(id) ? 'side' : 'back') : undefined} src={TRICK_ICON[t.id]} />
                      {t.id === 'girar' && <i aria-hidden="true">↻</i>}
                    </span>
                    {t.label}
                    <small>{ok ? 'já sabe' : `faltam ${miss}`}</small>
                  </button>
                );
              })}
            {place !== 'banheiro' && (
              <button key="truques" type="button" aria-expanded={tricks} onClick={() => setTricks(!tricks)}>
                <span className="sq">{tricks ? <span aria-hidden="true">‹</span> : <img alt="" src={PAWPRINT_ICON} />}</span>
                {tricks ? 'Voltar' : 'Truques'}
                {!tricks && (
                  <small>
                    {known.length} de {TRICKS.length}
                  </small>
                )}
              </button>
            )}
          </div>
        )}
        {place === 'loja' ? (
          <span className="jn-fs-hint">O que você compra aparece no cenário · as fichas vêm dos mini games</span>
        ) : (
          <p className="jn-vp-hint">{playHint({ state: play.state, scene, name, toyName: TOY_NAME[pr.toy] ?? TOY_NAME.ball, tricks })}</p>
        )}
      </section>
      <div ref={(e) => void (els.hold = e)} className="jn-vp-hold" aria-hidden="true" />
    </Fullscreen>
  );
}
