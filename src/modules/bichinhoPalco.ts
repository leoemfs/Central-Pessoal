/**
 * Brincar com o bichinho usando o dedo (N2.24 parte 1), igual à prévia aprovada em 27/12: carinho, petisco até a
 * boca, banho (ensaboar, enxaguar, secar) e a bolinha que ele busca. Aqui ficam os gestos e os movimentos, quadro a
 * quadro, direto nos elementos; a tela (`JornadaBichinho.tsx`) desenha o cenário e o painel. Contas em `jornada/brincar.ts`.
 * Tocar no botão faz a mesma coisa sozinho. Com menos movimento, tudo vale na hora, sem animação.
 * Parte 2: sem ninguém mexendo, ele anda, senta e brinca sozinho (`life`), pede o que quer num balão e faz os truques
 * que a amizade ensinou (`trick`). Tocar nele, num botão ou num objeto para o que ele estava fazendo (`quiet`).
 */
import { answers, knownTricks, pickWish, wishFits, wishHint, type Bond, type Trick, type TrickId, type Wish } from '../jornada/amizade';
import type { PetAction, VPet } from '../jornada/bichinho';
import { faceX, onFur, petSound, petZone, stepBall, throwSpeed, type Ball, type BathStep, type PetZone } from '../jornada/brincar';
import { art, artW, faceOf, FOAM_Y, petGrid, tubPetY } from '../jornada/imagens';
import { fallsSideways } from '../jornada/poses';

export const calmMotion = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export type Scene = 'quarto' | 'banheiro' | 'fora';
/** O que se arrasta de um botão do painel até o pet. */
export type DragAct = 'petisco' | 'banho' | 'secar' | 'brincar' | 'bolinha';
type Mood = '' | 'cabeca' | 'barriga' | 'costas' | 'morde' | 'sacode' | 'espera' | 'treme';
/** O que o cuidado rendeu de amizade. */
export interface Care {
  gain: number;
  learned: Trick | null;
  /** Conquistas do Codex que acabaram de chegar. */
  prizes: string[];
}

export interface PlayEnv {
  id: string;
  name: string;
  /** Quantos pixels da tela vale um pixel do desenho. */
  u: number;
  scene: Scene;
  /** Desenho do brinquedo em uso no quarto (`o:bola`, `o:ratinho`, `o:novelo`). */
  toy: string;
  /** O humor de agora, a amizade e se há fichas para um petisco: decidem o que ele pede e faz. */
  mood: VPet;
  bond: Bond;
  canSnack: boolean;
  /** Na Loja, ele passeia, mas não pede nada. */
  quietPlace: boolean;
  /** Grava o cuidado e a amizade (`wish` = era o que ele pedia); nulo (com aviso) quando não dá. */
  save: (a: PetAction, wish: boolean) => Care | null;
  /** Só a amizade: dormir vale ao deitar, e a energia, ao acordar. */
  care: (wish: boolean) => Care;
  /** Dá para fazer? Avisa o motivo quando não. */
  can: (a: PetAction) => boolean;
  notify: (title: string, text?: string) => void;
  /** Redesenha a tela depois de uma mudança em `state`. */
  paint: () => void;
}
export interface PlayEls {
  stage: HTMLElement | null;
  pet: HTMLElement | null;
  flip: HTMLElement | null;
  /** Dentro do `flip`: gira e cai nos truques. */
  pose: HTMLElement | null;
  /** Balão do pedido. */
  ask: HTMLElement | null;
  foams: HTMLElement | null;
  shadow: HTMLElement | null;
  ball: HTMLElement | null;
  /** Corações, bolhas, gotas e balões. */
  fx: HTMLElement | null;
  /** O que está na mão, por cima do painel também. */
  hold: HTMLElement | null;
  /** Barra da etapa atual do banho. */
  prog: HTMLElement | null;
}

const TUB_X = 0.62;
const DEMO_KEY = 'cp-bichinho-dica';
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Nome da região, no texto que explica a reação. */
const ZONE_TEXT = (id: string): Record<PetZone, string> => ({
  cabeca: `Na cabeça: fecha os olhos e ${id === 'gato' ? 'ronrona' : 'relaxa'}.`,
  barriga: 'Na barriga: sente cócegas!',
  costas: 'Nas costas: ele se espreguiça.',
});

interface Foam {
  el: HTMLElement;
  x: number;
  y: number;
  life: number;
}
interface Drag {
  kind: 'carinho' | 'bola' | DragAct;
  id: number;
  /** Ainda não andou o bastante para virar arrasto. */
  wait?: boolean;
  x0: number;
  y0: number;
  /** Caminho andado, para medir o carinho e a toalha. */
  d: number;
  since: number;
  last?: { x: number; y: number };
  zone?: PetZone;
  /** Quanto o objeto fica acima do dedo, para dar para ver. */
  lift: number;
  track: [number, number, number][];
  el?: HTMLImageElement;
  key?: string;
  p?: { x: number; y: number };
}

export function createPlay(els: PlayEls, first: PlayEnv) {
  let env = first;
  /** O que a tela lê para desenhar. */
  const state = { step: 0 as BathStep, prog: 0, sleeping: false, inTub: false, shut: false, mood: '' as Mood, busy: false, hint: '', out: '' as DragAct | '', ask: '' as Wish | '', pose: '' as '' | 'sit' | 'dead', paw: false };
  const pet = { x: 0, y: 0, dir: 1, bob: 0, trot: 0 };
  /** Vontade própria: aonde vai, há quanto tempo está parado e quando pede de novo. */
  const own = { goal: null as null | { x: number; v: number; then?: () => void }, idle: 0, next: 2, askIn: 10, askLeft: 0, last: '' as Wish | '', turn: 0 };
  /** Truque novo, para mostrar assim que ele estiver livre. */
  let learned: Trick | null = null;
  let prizes: string[] = [];
  let highFive: (() => void) | null = null;
  /** Até quando a falinha está no ar (o balão do pedido espera). */
  let sayUntil = 0;
  /** Até quando fica o agradecimento por ter atendido o pedido. */
  let thanksUntil = 0;
  let ball: Ball = { x: 0, y: 0, vx: 0, vy: 0, rot: 0, t: 0 };
  let ballMode: 'rest' | 'hand' | 'fly' | 'mouth' | 'drop' = 'rest';
  let W = 390;
  let H = 500;
  /** Muda ao trocar de lugar ou fechar: o que estava no meio para ali. */
  let epoch = 0;
  let drag: Drag | null = null;
  let foams: Foam[] = [];
  let foamMax = 1;
  let wet = false;
  let skip = false;
  /** Quando acabou o último carinho com o dedo. */
  let petted = -1000;
  let raf = 0;
  let lastT = 0;
  let dropT = 0;
  let hintT = 0;
  let sayEl: HTMLElement | null = null;
  const demo = { seen: new Set<string>(), timer: 0, el: null as HTMLElement | null };
  try {
    for (const x of JSON.parse(localStorage.getItem(DEMO_KEY) ?? '[]')) demo.seen.add(String(x));
  } catch {
    /* sem memória do aparelho: a demonstração aparece de novo */
  }

  // ---------- medidas ----------
  const grid = () => petGrid(env.id);
  const pw = () => grid()[0].length;
  const ph = () => grid().length;
  const toyKey = () => (env.scene === 'fora' ? 'o:bola' : env.toy);
  const ballR = () => (artW(toyKey()) * env.u) / 2;
  const ballHome = (): [number, number] => (env.scene === 'fora' ? [W * 0.2, 3 * env.u] : [W * 0.84, 6 * env.u]);
  const homeX = () => (env.scene === 'banheiro' ? W * (state.inTub ? TUB_X : 0.27) : W / 2);
  const homeY = () => (state.inTub ? tubPetY(env.id) : 7) * env.u;
  /** Andando para a direita, o pet olha para a direita; voltando, para a esquerda (o dragão é desenhado ao contrário). */
  const flipped = () => pet.dir < 0 !== !!faceOf(env.id).left;
  /** O lado para onde o desenho olha. */
  const front = () => (faceOf(env.id).left ? -1 : 1);
  const side = (x: number) => (flipped() ? pw() - x : x);
  const mouth = () => {
    const [mx, my] = faceOf(env.id).mouth;
    return { x: pet.x + (side(mx) - pw() / 2) * env.u, y: pet.y + (ph() - my) * env.u };
  };
  /** Ponto da cena (x, altura) no desenho do pet. */
  const onPet = (p: { x: number; y: number }) => ({ x: side((p.x - pet.x) / env.u + pw() / 2), y: ph() - (p.y - pet.y) / env.u });
  const overPet = (p: { x: number; y: number }, m = 14) => {
    const w = pw() * env.u;
    const low = state.inTub ? FOAM_Y * env.u - 10 : pet.y;
    return p.x > pet.x - w / 2 - m && p.x < pet.x + w / 2 + m && p.y > low && p.y < pet.y + ph() * env.u + m;
  };
  const at = (e: PointerEvent) => {
    const r = els.stage!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: r.bottom - e.clientY };
  };

  // ---------- tempo ----------
  /** Espera; se a tela mudou no meio, o resto não acontece. */
  const wait = (ms: number) => {
    const ep = epoch;
    return new Promise<void>((ok) => window.setTimeout(() => ep === epoch && ok(), calmMotion() ? 0 : ms));
  };
  /** Espera de verdade, mesmo com menos movimento: a pose fica na tela. */
  const hold = (ms: number) => {
    const ep = epoch;
    return new Promise<void>((ok) => window.setTimeout(() => ep === epoch && ok(), ms));
  };
  const tween = (ms: number, step: (p: number) => void) => {
    if (calmMotion()) {
      step(1);
      return Promise.resolve();
    }
    const ep = epoch;
    return new Promise<void>((ok) => {
      const t0 = performance.now();
      const go = (t: number) => {
        if (ep !== epoch) return;
        const p = lim((t - t0) / ms, 0, 1);
        step(p);
        if (p < 1) requestAnimationFrame(go);
        else ok();
      };
      requestAnimationFrame(go);
    });
  };
  const hop = () => tween(420, (p) => void (pet.bob = p < 1 ? Math.sin(p * Math.PI) * 26 : 0));
  const jumpTo = (x: number, y: number) => {
    const [x0, y0] = [pet.x, pet.y];
    return tween(420, (p) => {
      pet.x = x0 + (x - x0) * p;
      pet.y = y0 + (y - y0) * p;
      pet.bob = p < 1 ? Math.sin(p * Math.PI) * 70 : 0;
    });
  };

  // ---------- reações ----------
  const look = (m: Mood = '') => {
    if (state.mood === m) return;
    state.mood = m;
    env.paint();
  };
  const hint = (text = '') => {
    if (!text && performance.now() < thanksUntil) return;
    thanksUntil = 0;
    window.clearTimeout(hintT);
    if (state.hint === text) return;
    state.hint = text;
    env.paint();
  };
  const sprite = (key: string, w: number) => {
    const e = document.createElement('img');
    e.alt = '';
    e.src = art(key);
    e.style.width = `${w}px`;
    return e;
  };
  /** Um desenho que sobe e some. */
  const rise = (key: string, x: number, y: number) => {
    if (calmMotion() || !els.fx) return;
    const bubble = key === 'bolha';
    const w = bubble ? 18 : artW(key) * env.u * 0.75;
    const e = bubble ? document.createElement('span') : sprite(key, w);
    e.className = `jn-vp-fx${bubble ? ' bubble' : ''}`;
    e.style.left = `${x - w / 2}px`;
    e.style.bottom = `${y}px`;
    els.fx.append(e);
    window.setTimeout(() => e.remove(), 1150);
  };
  const burst = (key: string, n: number) => {
    for (let i = 0; i < n; i++) void wait(i * 90).then(() => rise(key, pet.x + (Math.random() - 0.5) * pw() * env.u * 0.8, pet.y + ph() * env.u * (0.6 + Math.random() * 0.4)));
  };
  const say = (text: string) => {
    if (calmMotion() || !els.fx) return;
    sayUntil = performance.now() + 900;
    sayEl?.remove();
    const e = document.createElement('div');
    sayEl = e;
    e.className = 'jn-vp-say jn-px';
    e.textContent = text;
    e.style.left = `${lim(pet.x + (side(faceX(env.id)) - pw() / 2) * env.u, 60, W - 60)}px`;
    e.style.top = `${Math.max(H - (pet.y + ph() * env.u) - 10, 40)}px`;
    els.fx.append(e);
    window.setTimeout(() => e.remove(), 900);
  };
  /** Migalhas ou gotas espirrando. */
  const splash = (kind: 'migalha' | 'gota', n: number, x: number, y: number, spread: number) => {
    if (calmMotion() || !els.fx) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i');
      e.className = `jn-vp-bit ${kind}`;
      e.style.left = `${x}px`;
      e.style.bottom = `${y}px`;
      els.fx.append(e);
      const dx = (Math.random() - 0.5) * spread * 2;
      const dy = 20 + Math.random() * spread;
      e.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${-dy}px)`, offset: 0.4 }, { transform: `translate(${dx * 1.4}px, 40px)`, opacity: 0 }], { duration: 650 + Math.random() * 250, easing: 'ease-out' }).onfinish = () => e.remove();
    }
  };
  const busy = (on: boolean) => {
    state.busy = on;
  };
  const sound = () => petSound(env.id);

  // ---------- amizade ----------
  const noAsk = () => {
    if (!state.ask) return;
    state.ask = '';
    env.paint();
  };
  /** Todo cuidado aumenta a amizade; atender o pedido aumenta mais. */
  const cared = (c: Care, wish: boolean) => {
    if (wish) {
      state.ask = '';
      burst('s:coracao', 4);
      hint(`Era isso que ${env.name} queria!`);
      thanksUntil = performance.now() + 2000;
      hintT = window.setTimeout(() => hint(), 2100);
    }
    if (c.gain && els.fx && !calmMotion()) {
      const e = document.createElement('b');
      e.className = 'jn-vp-fx plus jn-px';
      e.textContent = `+${c.gain} ♥`;
      e.style.left = `${lim(pet.x + pw() * env.u * 0.28, 0, W - 60)}px`;
      e.style.bottom = `${pet.y + ph() * env.u * 0.8}px`;
      els.fx.append(e);
      window.setTimeout(() => e.remove(), 1150);
    }
    learned = c.learned ?? learned;
    prizes.push(...c.prizes);
    if (!learned && prizes.length) {
      env.notify(`Conquista: ${prizes.join(' e ')}`, 'Está no Codex, em Jogos.');
      prizes = [];
    }
    own.idle = 0;
  };
  const save = (a: PetAction): boolean => {
    const wish = answers(a, state.ask);
    const c = env.save(a, wish);
    if (c) cared(c, wish);
    return !!c;
  };
  const pose = (p: typeof state.pose = '') => {
    if (state.pose === p) return;
    state.pose = p;
    env.paint();
  };
  /** Alguém mexeu com ele: para o que estava fazendo sozinho. */
  const quiet = () => {
    if (state.busy) return;
    own.goal = null;
    own.idle = 0;
    own.turn++;
    pet.bob = 0;
    pose();
    look();
  };

  // ---------- petisco ----------
  const eat = async () => {
    hint();
    if (!save('petisco')) return;
    busy(true);
    look('morde');
    say('nhac!');
    if (!calmMotion() && els.fx) {
      const w = artW('o:petisco') * env.u * 0.7;
      const e = sprite('o:petisco', w);
      e.className = 'jn-vp-bite';
      els.fx.append(e);
      for (let i = 0; i < 3; i++) {
        const m = mouth();
        e.style.left = `${m.x - w / 2}px`;
        e.style.bottom = `${m.y - w * 0.75}px`;
        e.style.clipPath = `inset(${i * 30}% 0 0 0)`;
        splash('migalha', 4, m.x, m.y - 10, 34);
        await wait(240);
      }
      e.remove();
    }
    look();
    burst('s:coracao', 2);
    await hop();
    busy(false);
    hint();
  };

  // ---------- banho ----------
  const setProg = (p: number) => {
    state.prog = lim(p, 0, 100);
    if (els.prog) els.prog.style.width = `${state.prog}%`;
  };
  const step = (n: BathStep) => {
    state.step = n;
    state.prog = 0;
    state.hint = '';
    env.paint();
  };
  const clearFoam = () => {
    foams.forEach((f) => f.el.remove());
    foams = [];
  };
  const addFoam = (x: number, y: number) => {
    if (!els.foams || !onFur(env.id, x, y) || foams.length > 34 || foams.some((f) => Math.hypot(f.x - x, f.y - y) < 4)) return;
    const key = `o:espuma${[1, 1, 2, 2, 3][Math.floor(Math.random() * 5)]}`;
    const e = sprite(key, artW(key) * env.u);
    e.style.left = `${Math.round(x - artW(key) / 2) * env.u}px`;
    e.style.top = `${Math.round(y - 3) * env.u}px`;
    els.foams.append(e);
    foams.push({ el: e, x, y, life: 1 });
    foamMax = foams.length;
  };
  const enterTub = async () => {
    if (state.inTub) return;
    busy(true);
    state.inTub = true;
    pet.dir = front();
    env.paint();
    clearFoam();
    await jumpTo(homeX(), homeY());
    splash('gota', 10, pet.x, FOAM_Y * env.u, 60);
    busy(false);
  };
  /** Sem espuma: a limpeza já vale, ele pula para fora e se sacode. */
  const rinsed = async () => {
    clearFoam();
    release(true);
    state.shut = false;
    save('banho');
    wet = true;
    busy(true);
    state.inTub = false;
    step(3);
    await jumpTo(homeX(), homeY());
    look('sacode');
    splash('gota', 18, pet.x, pet.y + ph() * env.u * 0.6, 90);
    say('brrr!');
    await wait(700);
    look();
    busy(false);
  };
  const dried = async () => {
    wet = false;
    release(true);
    look();
    step(0);
    save('secar');
    burst('s:estrela', 4);
    say(sound());
    env.notify('Cheirosinho!', 'Limpeza no máximo.');
    await hop();
  };
  const autoDry = async () => {
    busy(true);
    look('barriga');
    await wait(700);
    look();
    busy(false);
    if (state.step === 3) return dried();
    if (save('secar')) void hop();
  };
  /** Tocar em Banho: o banho inteiro acontece sozinho, de onde estiver. */
  const autoBath = async () => {
    if (state.step === 3) return autoDry();
    if (state.step < 2) {
      if (!state.step) step(1);
      await enterTub();
      busy(true);
      look('cabeca');
      for (let i = 0; i < 14; i++) {
        addFoam(6 + Math.random() * (pw() - 12), 4 + Math.random() * ph() * 0.55);
        setProg(i * 8);
        await wait(60);
      }
      look();
      step(2);
    }
    busy(true);
    for (const f of [...foams]) {
      f.el.remove();
      splash('gota', 1, pet.x, pet.y + ph() * env.u, 40);
      await wait(35);
    }
    await rinsed();
    await autoDry();
  };

  // ---------- bolinha e brinquedo ----------
  const restBall = () => {
    const [x, y] = ballHome();
    ball = { x, y, vx: 0, vy: 0, rot: 0, t: 0 };
    ballMode = 'rest';
  };
  const played = () => {
    save(env.scene === 'fora' ? 'bolinha' : 'brincar');
    say(sound());
    burst('s:coracao', 3);
  };
  const launch = (vx: number, vy: number) => {
    if (calmMotion()) {
      restBall();
      return played();
    }
    ball = { ...ball, vx, vy, t: 0 };
    ballMode = 'fly';
    busy(true);
    hint(`${env.name} foi buscar!`);
  };
  const caught = async (air: boolean) => {
    ballMode = 'mouth';
    pet.bob = 0;
    if (air) {
      say('no ar!');
      burst('s:estrela', 3);
    } else {
      look('morde');
      await wait(260);
      look();
    }
    // Volta para o meio com o brinquedo na boca e solta no chão.
    pet.dir = W / 2 > pet.x ? 1 : -1;
    const x0 = pet.x;
    const far = Math.abs(W / 2 - x0);
    await tween(Math.max((far / 230) * 1000, 80), (p) => {
      pet.x = x0 + (W / 2 - x0) * p;
      pet.bob = Math.abs(Math.sin((p * far) / 26)) * 9;
    });
    pet.bob = 0;
    ballMode = 'drop';
    const y0 = ball.y;
    const [hx, hy] = ballHome();
    await tween(260, (p) => void (ball.y = y0 + (hy - y0) * p * p));
    played();
    void hop();
    const bx = ball.x;
    await tween(500, (p) => {
      ball.x = bx + (hx - bx) * p;
      ball.rot = (hx - bx) * p * 2;
    });
    restBall();
    busy(false);
    hint();
  };
  const chase = (dt: number) => {
    const u = env.u;
    const floor = 3 * u;
    ball = stepBall(ball, dt, { r: ballR(), floor, width: W });
    if (ball.t <= 0.22) return;
    const off = Math.abs(faceOf(env.id).mouth[0] - pw() / 2) * u;
    const d = ball.x - pet.x;
    if (Math.abs(d) > off * 0.7 || Math.abs(d) < 4) pet.dir = d > 0 ? 1 : -1;
    const dx = ball.x - pet.dir * off - pet.x;
    pet.x += lim(dx, -330 * dt, 330 * dt);
    if (Math.abs(dx) > 3) {
      pet.trot += dt * 13;
      pet.bob = Math.abs(Math.sin(pet.trot)) * 10;
    } else pet.bob = 0;
    if (Math.abs(dx) < 14 && ball.y < mouth().y + 6 && ball.t > 0.45) void caught(ball.y > floor + 26);
  };

  // ---------- passear ----------
  const stroll = async () => {
    if (calmMotion()) return;
    busy(true);
    for (const to of [0.8, 0.2, 0.5]) {
      const x0 = pet.x;
      const far = Math.abs(W * to - x0);
      pet.dir = W * to > x0 ? 1 : -1;
      await tween((far / 110) * 1000, (p) => {
        pet.x = x0 + (W * to - x0) * p;
        pet.bob = Math.abs(Math.sin((p * far) / 16)) * 6;
      });
    }
    pet.bob = 0;
    busy(false);
    void hop();
  };

  // ---------- demonstração: na primeira visita, o objeto faz o caminho sozinho ----------
  const stopDemo = () => {
    window.clearTimeout(demo.timer);
    demo.el?.remove();
    demo.el = null;
  };
  const startDemo = () => {
    stopDemo();
    const scene = env.scene;
    if (calmMotion() || demo.seen.has(scene)) return;
    demo.timer = window.setTimeout(() => {
      const from = scene === 'fora' ? els.ball : document.querySelector<HTMLElement>(`[data-vp-act="${scene === 'quarto' ? 'petisco' : 'banho'}"]`);
      if (!from || !els.hold || !els.stage || state.busy || drag) return;
      demo.seen.add(scene);
      try {
        localStorage.setItem(DEMO_KEY, JSON.stringify([...demo.seen]));
      } catch {
        /* sem memória do aparelho */
      }
      const key = scene === 'quarto' ? 'o:petisco' : scene === 'banheiro' ? 'o:sabonete' : 'o:bola';
      const w = artW(key) * env.u;
      const a = els.hold.getBoundingClientRect();
      const s = els.stage.getBoundingClientRect();
      const r = from.getBoundingClientRect();
      const m = mouth();
      const x0 = r.left - a.left + r.width / 2 - w / 2;
      const y0 = r.top - a.top;
      const [x1, y1] = scene === 'fora' ? [x0 + 150, y0 - 170] : [s.left - a.left + m.x - w / 2, s.bottom - a.top - m.y - w / 2];
      const e = sprite(key, w);
      demo.el = e;
      els.hold.append(e);
      const [p0, p1] = [`translate(${x0}px, ${y0}px)`, `translate(${x1}px, ${y1}px)`];
      e.animate([{ transform: p0, opacity: 0 }, { transform: p0, opacity: 0.75, offset: 0.15 }, { transform: p1, opacity: 0.75, offset: 0.75 }, { transform: p1, opacity: 0 }], { duration: 1700, iterations: 2, easing: 'ease-in-out' }).onfinish = stopDemo;
    }, 900);
  };

  // ---------- arrastar ----------
  const blocked = () => {
    if (!state.sleeping) return state.busy;
    env.notify(`Shh, ${env.name} está dormindo`, 'Toque em Acordar para brincar de novo.');
    return true;
  };
  const newDrag = (kind: Drag['kind'], e: PointerEvent): Drag => ({ kind, id: e.pointerId, x0: e.clientX, y0: e.clientY, d: 0, since: 0, lift: 0, track: [] });
  const keyOf = (kind: Drag['kind']) => (kind === 'petisco' ? 'o:petisco' : kind === 'secar' ? 'o:toalha' : state.step === 2 ? 'o:chuveirinho' : 'o:sabonete');
  const setOut = (k: DragAct | '') => {
    state.out = k;
    env.paint();
  };
  /** Pega o objeto do botão: ele fica um pouco acima do dedo. */
  const pick = (kind: DragAct, e: PointerEvent) => {
    const key = keyOf(kind);
    const el = sprite(key, artW(key) * env.u);
    els.hold?.append(el);
    drag = { ...newDrag(kind, e), el, key, lift: e.pointerType === 'mouse' ? 0 : 42 };
    setOut(kind);
  };
  const grabBall = (e: PointerEvent) => {
    drag = { ...newDrag('bola', e), lift: e.pointerType === 'mouse' ? 0 : 26 };
    ballMode = 'hand';
    const p = at(e);
    ball = { x: p.x, y: p.y + drag.lift - ballR(), vx: 0, vy: 0, rot: 0, t: 0 };
    look('espera');
  };
  /** Solta o objeto: some (usado) ou volta para o botão. */
  const release = (used: boolean) => {
    const d = drag;
    if (!d?.el) return;
    drag = null;
    const el = d.el;
    const b = document.querySelector(`[data-vp-act="${d.kind}"]`);
    if (used || !b || !els.hold || calmMotion()) {
      el.remove();
      return setOut('');
    }
    const r = b.getBoundingClientRect();
    const a = els.hold.getBoundingClientRect();
    el.animate([{ transform: el.style.transform }, { transform: `translate(${r.left - a.left + r.width / 2 - el.offsetWidth / 2}px, ${r.top - a.top}px) scale(0.6)` }], { duration: 220, easing: 'ease-in' }).onfinish = () => {
      el.remove();
      if (!drag) setOut('');
    };
  };
  const petDown = (e: PointerEvent) => {
    if (highFive) return highFive();
    if (drag || state.busy || state.sleeping) return;
    stopDemo();
    quiet();
    drag = { ...newDrag('carinho', e), last: at(e) };
  };
  /** Teclado e leitor de tela: o clique vem sem o dedo. */
  const petClick = () => {
    if (highFive) return highFive();
    if (performance.now() - petted > 500) act('carinho');
  };
  const ballDown = (e: PointerEvent) => {
    if (drag || blocked()) return;
    stopDemo();
    quiet();
    grabBall(e);
  };
  const actDown = (kind: DragAct, e: PointerEvent) => {
    if (!drag) drag = { ...newDrag(kind, e), wait: true };
  };

  const stroke = (d: Drag, p: { x: number; y: number }) => {
    const walked = Math.hypot(p.x - d.last!.x, p.y - d.last!.y);
    d.last = p;
    d.d += walked;
    if (d.d < 12) return;
    if (!overPet(p, 20)) return look();
    const q = onPet(p);
    const z = petZone(env.id, q.x, q.y);
    if (z !== d.zone) {
      d.zone = z;
      d.since = 0;
      look(z);
      hint(ZONE_TEXT(env.id)[z]);
      say(z === 'barriga' ? 'hihi!' : sound());
    }
    d.since += walked;
    if (d.since > 46) {
      d.since = 0;
      rise(z === 'barriga' ? 's:estrela' : 's:coracao', p.x, p.y + 26);
    }
  };
  /** O objeto na mão passa por cima do pet: petisco na boca, sabonete e toalha esfregando. */
  const carry = (d: Drag, e: PointerEvent) => {
    const old = d.p;
    const a = els.hold!.getBoundingClientRect();
    const s = els.stage!.getBoundingClientRect();
    const y = e.clientY - d.lift;
    d.el!.style.transform = `translate(${e.clientX - a.left - d.el!.offsetWidth / 2}px, ${y - a.top - d.el!.offsetHeight / 2}px)`;
    const q = { x: e.clientX - s.left, y: s.bottom - y };
    d.p = q;
    const walked = old ? Math.min(Math.hypot(q.x - old.x, q.y - old.y), 40) : 0;
    if (d.kind === 'petisco') {
      const m = mouth();
      if (Math.hypot(q.x - m.x, q.y - m.y) < 30) {
        release(true);
        void eat();
      }
      return;
    }
    if (state.busy || !overPet(q, 20)) return;
    // Com espuma, a toalha espera a vez dela.
    if (d.key === 'o:toalha' && (state.step === 1 || state.step === 2)) return;
    if (d.key === 'o:sabonete') {
      look('cabeca');
      if (walked > 2) {
        const f = onPet(q);
        addFoam(lim(f.x + (Math.random() - 0.5) * 8, 3, pw() - 3), lim(f.y + (Math.random() - 0.5) * 8, 1, ph()));
        setProg(state.prog + walked / 9);
      }
      if (state.prog >= 100 && foams.length) {
        state.shut = true;
        release(true);
        look();
        step(2);
        say('atchim!');
      }
    } else if (d.key === 'o:toalha') {
      look('barriga');
      if (state.step === 3) {
        setProg(state.prog + walked / 7);
        if (state.prog >= 100) void dried();
        return;
      }
      d.d += walked;
      if (d.d > 420) {
        release(true);
        look();
        if (!save('secar')) return;
        burst('s:coracao', 2);
        void hop();
      }
    }
  };
  const onMove = (e: PointerEvent) => {
    const d = drag;
    if (!d || e.pointerId !== d.id || !els.stage) return;
    if (d.wait) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 9) return;
      skip = true;
      drag = null;
      stopDemo();
      if (blocked()) return;
      quiet();
      if (d.kind === 'brincar' || d.kind === 'bolinha') return grabBall(e);
      if (d.kind === 'petisco' && !env.can('petisco')) return;
      pick(d.kind as DragAct, e);
      if (d.kind === 'petisco') look('espera');
      // Sabonete com o pet já fora da banheira: começa outro banho.
      if (d.kind === 'banho' && (state.step === 0 || state.step === 3)) {
        wet = false;
        step(1);
        void enterTub();
      }
      return carry(drag!, e);
    }
    if (d.kind === 'carinho') return stroke(d, at(e));
    if (d.kind === 'bola') {
      const p = at(e);
      ball.x = lim(p.x, ballR(), W - ballR());
      ball.y = lim(p.y + d.lift - ballR(), 2 * env.u, H - 60);
      d.track.push([performance.now(), e.clientX, e.clientY]);
      if (d.track.length > 8) d.track.shift();
      if (Math.abs(ball.x - pet.x) > 30) pet.dir = ball.x > pet.x ? 1 : -1;
      return;
    }
    carry(d, e);
  };
  const onUp = (e: PointerEvent) => {
    // O clique que vem junto com o fim do arrasto não conta como toque no botão.
    if (skip) window.setTimeout(() => (skip = false), 60);
    const d = drag;
    if (!d || e.pointerId !== d.id) return;
    if (d.wait) {
      drag = null;
      return;
    }
    if (d.kind === 'carinho') {
      drag = null;
      petted = performance.now();
      look();
      // O navegador cancelou o toque (não foi carinho): nada muda.
      if (e.type === 'pointercancel' && d.d < 12) return;
      save('carinho');
      burst('s:coracao', 3);
      if (d.d < 12) void hop();
      else {
        window.clearTimeout(hintT);
        hintT = window.setTimeout(() => hint(), 1200);
      }
      return;
    }
    if (d.kind === 'bola') {
      drag = null;
      look();
      const { vx, vy } = throwSpeed(d.track, performance.now());
      return launch(vx, vy);
    }
    look();
    if (d.kind === 'petisco' && d.p) {
      const m = mouth();
      if (Math.hypot(d.p.x - m.x, d.p.y - m.y) < 56) {
        release(true);
        return void eat();
      }
      hint(`Solte na boca de ${env.name}. Nenhuma ficha foi gasta.`);
    }
    release(false);
  };
  const onDown = () => {
    skip = false;
  };

  // ---------- botões ----------
  /** Tocar no botão: faz sozinho, sem arrastar. */
  const act = (a: PetAction) => {
    if (skip) {
      skip = false;
      return;
    }
    stopDemo();
    quiet();
    if (a === 'dormir') {
      if (state.busy) return;
      if (state.sleeping && !env.save('dormir', false)) return;
      state.sleeping = !state.sleeping;
      if (state.sleeping) {
        const wish = answers('dormir', state.ask);
        cared(env.care(wish), wish);
        pet.dir = front();
        pet.x = W * 0.03 + 22 * env.u;
        pet.y = 35 * env.u;
      } else home();
      window.clearTimeout(hintT);
      state.hint = '';
      return env.paint();
    }
    if (blocked()) return;
    if (a === 'petisco') return void eat();
    if (a === 'banho') return void autoBath();
    if (a === 'secar') return void (state.step === 1 || state.step === 2 ? autoBath() : autoDry());
    if (a === 'brincar') return launch(-420, 760);
    if (a === 'bolinha') return launch(520, 760);
    if (!save(a)) return;
    if (a === 'passear') return void stroll();
    if (a === 'carinho') burst('s:coracao', 3);
    if (a === 'escovar' || a === 'dentes') burst('bolha', 4);
    if (a === 'sol') {
      const h = new Date().getHours();
      if (h >= 18 || h < 6) burst('s:estrela', 3);
      else burst('e:sol', 1);
    }
    void hop();
  };

  // ---------- truques ----------
  const trick = async (id: TrickId) => {
    busy(true);
    own.goal = null;
    pet.bob = 0;
    const flat = els.pose!;
    if (id === 'sentar') {
      await hop();
      pose('sit');
      say(sound());
      hint(`${env.name} sentou.`);
      await hold(1700);
      pose();
    }
    if (id === 'girar') {
      hint(`${env.name} girou!`);
      await tween(1300, (p) => {
        const k = Math.round(Math.cos(p * Math.PI * 4) * 3) / 3;
        flat.style.transform = p < 1 ? `scaleX(${k || 0.12})` : '';
        pet.bob = p < 1 ? Math.abs(Math.sin(p * Math.PI * 2)) * 22 : 0;
      });
      burst('s:estrela', 4);
      await hold(300);
    }
    if (id === 'patinha') {
      state.paw = true;
      pose('sit');
      hint(`Toque em ${env.name} para bater na patinha!`);
      let hit = false;
      await Promise.race([
        hold(3200),
        new Promise<void>((ok) => {
          highFive = () => {
            hit = true;
            ok();
          };
        }),
      ]);
      highFive = null;
      if (hit) {
        say('toca aqui!');
        burst('s:estrela', 5);
        await hold(800);
      } else burst('s:coracao', 2);
      state.paw = false;
      pose();
    }
    if (id === 'morto') {
      say('ai!');
      hint(`${env.name} fingiu de morto.`);
      look('treme');
      await wait(420);
      look();
      const w = pw();
      const fall = fallsSideways(env.id) ? (p: number) => `translateY(${((ph() - w) / 2) * env.u * p}px) rotate(${90 * p}deg)` : (p: number) => `rotate(${Math.round(p * 6) * 30}deg)`;
      await tween(460, (p) => {
        flat.style.transform = fall(p);
        pet.bob = p < 1 ? Math.sin(p * Math.PI) * 34 : 0;
        if (p > 0.5) pose('dead');
      });
      await tween(200, (p) => void (pet.bob = p < 1 ? Math.sin(p * Math.PI) * 8 : 0));
      await hold(1700);
      flat.style.transform = '';
      pose();
      say('te peguei!');
      burst('s:estrela', 3);
    }
    void hop();
    busy(false);
    hint();
    own.idle = 0;
    own.next = 2.5;
  };
  /** Tocou no botão de um truque que ele já sabe. */
  const askTrick = (id: TrickId) => {
    if (blocked()) return;
    stopDemo();
    quiet();
    void trick(id);
  };
  const learn = async () => {
    const t = learned!;
    learned = null;
    quiet();
    noAsk();
    busy(true);
    env.notify(`${env.name} aprendeu um truque: ${t.full}!`, prizes.length ? `Conquista no Codex: ${prizes.join(' e ')}.` : 'Está em Truques, embaixo.');
    prizes = [];
    burst('s:estrela', 6);
    await hop();
    void trick(t.id);
  };

  // ---------- vontade própria ----------
  /** Até onde ele anda sem sair da cena. */
  const range = (): [number, number] => {
    const m = (pw() * env.u) / 2 + 4;
    return [Math.max(m, W * 0.18), Math.min(W - m, W * 0.82)];
  };
  const walk = (x: number, then?: () => void, v = 62) => {
    if (calmMotion()) return then?.();
    const [a, b] = range();
    own.goal = { x: lim(x, a, b), v, then };
    pet.dir = own.goal.x > pet.x ? 1 : -1;
  };
  /** Vai até perto do que quer (tigela, caminha, brinquedo) e pede. */
  const askNow = () => {
    const w = (own.last = pickWish(env.scene, env.mood, env.canSnack, own.last));
    const by = ballHome()[0];
    const near: Partial<Record<Wish, number>> = { petisco: W * 0.72, dormir: W * 0.3, brincar: by + (by > W / 2 ? -1 : 1) * pw() * env.u * 0.7 };
    walk(
      near[w] ?? pet.x,
      () => {
        pet.dir = front();
        state.ask = w;
        own.askLeft = 22;
        env.paint();
        void hop();
      },
      120,
    );
  };
  const sniff = async () => {
    look('morde');
    const x0 = ball.x;
    await tween(420, (p) => {
      if (ballMode !== 'rest') return;
      ball.x = x0 + (p < 1 ? Math.sin(p * Math.PI) * 14 : 0);
      ball.rot = p < 1 ? Math.sin(p * Math.PI) * 50 : 0;
    });
    if (state.mood === 'morde' && !state.busy) look();
  };
  /** Faz algo por conta própria: andar, sentar, mexer no brinquedo, se espreguiçar ou mostrar um truque. */
  const wander = () => {
    const [a, b] = range();
    const r = Math.random();
    const known = knownTricks(env.bond, env.id);
    // A patinha espera a sua mão: essa ele só faz quando você pede.
    const show = known.filter((t) => t.id === 'girar' || t.id === 'morto');
    const turn = own.turn;
    if (r > 0.5 && r < 0.62 && known.length) {
      pose('sit');
      own.next = 3.4;
      void hold(2800).then(() => turn === own.turn && !state.busy && pose());
    } else if (r > 0.62 && r < 0.74 && env.scene !== 'banheiro') {
      const [bx] = ballHome();
      walk(bx + (bx > W / 2 ? -1 : 1) * Math.abs(faceOf(env.id).mouth[0] - pw() / 2) * env.u, () => void sniff());
    } else if (r > 0.74 && r < 0.84) {
      look('costas');
      void hold(1300).then(() => turn === own.turn && !state.busy && look());
    } else if (r > 0.84 && r < 0.92) {
      say(sound());
      void hop();
    } else if (r > 0.94 && show.length) void trick(show[Math.floor(Math.random() * show.length)].id);
    else walk(a + Math.random() * (b - a));
  };
  const life = (dt: number) => {
    if (state.busy || drag || state.sleeping || state.step || wet || demo.el || ballMode !== 'rest') {
      own.idle = 0;
      return;
    }
    if (learned) return void learn();
    const g = own.goal;
    if (g) {
      const dx = g.x - pet.x;
      if (Math.abs(dx) <= g.v * dt) {
        pet.x = g.x;
        pet.bob = 0;
        own.goal = null;
        own.idle = 0;
        own.next = 1.2 + Math.random() * 2.4;
        g.then?.();
      } else {
        pet.x += Math.sign(dx) * g.v * dt;
        pet.trot += dt * (g.v > 100 ? 13 : 9);
        pet.bob = Math.abs(Math.sin(pet.trot)) * env.u * 1.5;
      }
      return;
    }
    own.idle += dt;
    if (state.ask) {
      own.askLeft -= dt;
      // Ninguém atendeu: tudo bem, ele volta a passear.
      if (own.askLeft < 0) noAsk();
      else if (own.idle > 2.6) {
        own.idle = 0;
        void hop();
      }
      return;
    }
    own.askIn -= dt;
    if (own.idle < own.next) return;
    own.idle = 0;
    own.next = 1.6 + Math.random() * 3;
    if (own.askIn < 0 && !env.quietPlace) {
      own.askIn = 40 + Math.random() * 25;
      return askNow();
    }
    if (!calmMotion()) wander();
  };

  // ---------- lugar e quadro a quadro ----------
  const home = () => {
    pet.x = homeX();
    pet.y = homeY();
    pet.dir = front();
    pet.bob = 0;
    own.goal = null;
    restBall();
  };
  /** Mudou de lugar (ou de brinquedo, ou de pet): para tudo e volta ao começo. O banho no meio não perde nada. */
  const reset = () => {
    epoch++;
    stopDemo();
    window.clearTimeout(hintT);
    drag?.el?.remove();
    drag = null;
    clearFoam();
    els.fx?.replaceChildren();
    wet = false;
    highFive = null;
    if (els.pose) els.pose.style.transform = '';
    // O pedido vai junto quando dá para atender no lugar novo (o banho, por exemplo).
    const ask = state.ask && !env.quietPlace && wishFits(state.ask, env.scene) ? state.ask : '';
    Object.assign(own, { idle: 0, next: 2, askIn: Math.max(own.askIn, 6) });
    own.turn++;
    Object.assign(state, { step: 0, prog: 0, sleeping: false, inTub: false, shut: false, mood: '', busy: false, hint: '', out: '', ask, pose: '', paw: false });
    home();
  };
  const draw = () => {
    if (!els.pet) return;
    els.pet.style.transform = `translate(${Math.round(pet.x - (pw() * env.u) / 2)}px, ${-Math.round(pet.y + pet.bob)}px)`;
    if (els.flip) els.flip.style.transform = flipped() ? 'scaleX(-1)' : '';
    if (els.shadow) els.shadow.style.left = `${pet.x}px`;
    if (els.ball) els.ball.style.transform = `translate(${Math.round(ball.x - ballR())}px, ${-Math.round(ball.y)}px) rotate(${ball.rot}deg)`;
    if (els.ask) {
      const x = lim(pet.x + (side(faceX(env.id)) - pw() / 2) * env.u, 40, W - 40);
      els.ask.style.transform = `translate(${Math.round(x - 31)}px, ${Math.round(Math.max(H - (pet.y + ph() * env.u + pet.bob) - 76, 64))}px)`;
      els.ask.style.visibility = state.busy || drag || state.sleeping || state.step || performance.now() < sayUntil ? 'hidden' : '';
    }
  };
  /** O chuveirinho lava onde passa, mesmo com o dedo parado. */
  const rinse = (dt: number) => {
    const p = drag!.p!;
    dropT += dt;
    if (dropT > 0.03 && !calmMotion() && els.fx) {
      dropT = 0;
      const e = document.createElement('i');
      e.className = 'jn-vp-bit gota';
      e.style.left = `${p.x - 5 * env.u + (Math.random() - 0.5) * 12 * env.u}px`;
      e.style.bottom = `${p.y - drag!.el!.offsetHeight / 2}px`;
      els.fx.append(e);
      e.animate([{ transform: 'none' }, { transform: `translateY(${lim(p.y - FOAM_Y * env.u, 30, 150)}px)` }], { duration: 330, easing: 'ease-in' }).onfinish = () => e.remove();
    }
    let gone = false;
    for (const f of foams) {
      const x = pet.x + (f.x - pw() / 2) * env.u;
      const y = pet.y + (ph() - f.y) * env.u;
      if (Math.abs(x - (p.x - 4 * env.u)) >= 11 * env.u || y >= p.y + 20) continue;
      f.life -= dt * 2.6;
      f.el.style.opacity = String(lim(f.life, 0, 1));
      if (f.life <= 0) {
        f.el.remove();
        gone = true;
      }
    }
    if (!gone) return;
    foams = foams.filter((f) => f.life > 0);
    setProg(100 - (foams.length / foamMax) * 100);
    if (!foams.length) void rinsed();
  };
  const frame = (t: number) => {
    const dt = Math.min((t - lastT) / 1000, 0.034);
    lastT = t;
    if (ballMode === 'fly') chase(dt);
    life(dt);
    if (ballMode === 'mouth') {
      const m = mouth();
      ball = { ...ball, x: m.x + pet.dir * 4, y: m.y - ballR() + pet.bob, rot: 0 };
    }
    if (drag?.key === 'o:chuveirinho' && drag.p && !state.busy) rinse(dt);
    if (wet && !state.busy && Math.random() < dt * 5) splash('gota', 1, pet.x + (Math.random() - 0.5) * pw() * env.u * 0.7, pet.y + ph() * env.u * 0.4, 8);
    draw();
    raf = requestAnimationFrame(frame);
  };
  /** Liga os gestos; devolve como desligar. */
  const start = () => {
    const measure = () => {
      const s = els.stage;
      if (!s || (s.clientWidth === W && s.clientHeight === H)) return;
      const wide = s.clientWidth !== W;
      W = s.clientWidth;
      H = s.clientHeight;
      if (wide && !state.busy && !state.sleeping && !drag) home();
    };
    measure();
    home();
    draw();
    const ro = new ResizeObserver(measure);
    if (els.stage) ro.observe(els.stage);
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
    return () => {
      reset();
      ro.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  };

  return { state, start, reset, startDemo, trick: askTrick, petDown, petClick, ballDown, actDown, act, setEnv: (e: PlayEnv) => void (env = e) };
}
export type Play = ReturnType<typeof createPlay>;

/** Frase embaixo dos botões: o que dá para fazer com o dedo agora. */
export function playHint({ state: s, scene, name, toyName, tricks }: { state: Play['state']; scene: Scene; name: string; toyName: string; tricks: boolean }): string {
  if (s.sleeping) return `${name} está dormindo. Toque em Acordar para brincar.`;
  if (s.hint) return s.hint;
  if (tricks) return `Toque num truque que ${name} já sabe. Os outros chegam com a amizade.`;
  if (s.ask && !s.step) return wishHint(s.ask, name);
  if (calmMotion()) return `Toque numa ação, ou toque em ${name} para fazer carinho.`;
  if (scene === 'quarto') return `Passe o dedo em ${name}, arraste o petisco até a boca ou jogue ${toyName}.`;
  if (scene === 'fora') return `Segure a bolinha, puxe e solte: ${name} vai buscar.`;
  return [`Arraste o sabonete e esfregue ${name}.`, `Continue esfregando ${name} com o sabonete.`, 'Agora arraste o chuveirinho e tire a espuma.', `Agora arraste a toalha e esfregue ${name} até secar.`][s.step];
}
