/**
 * E100: a pílula das abas (`Segmented`) e, desde o E102, da barra de baixo (`BarraMeio`), só no modo Vidro. Encostar na aba escolhida e arrastar: a pílula vira vidro,
 * segue o dedo e, ao soltar, encaixa na aba mais perto. Tocar em outra aba faz a pílula deslizar até ela.
 * As contas ficam em cima (com testes); embaixo, o que mexe na tela. Medidas em docs/futuro/texturas-avancadas.md.
 */

/** Meio e largura de uma aba, dentro do trilho (sem contar o quanto ele rolou). */
export interface Aba {
  c: number;
  w: number;
}

/** A aba cujo meio está mais perto deste ponto. */
export function abaMaisPerto(abas: Aba[], c: number): number {
  return abas.reduce((m, a, i) => (Math.abs(a.c - c) < Math.abs(abas[m].c - c) ? i : m), 0);
}

/** Entre duas abas de larguras diferentes, a pílula muda de largura aos poucos. */
export function larguraEm(abas: Aba[], c: number): number {
  const i = abas.findIndex((a) => a.c > c);
  if (i === 0) return abas[0].w;
  if (i < 0) return abas[abas.length - 1].w;
  const a = abas[i - 1];
  const b = abas[i];
  return a.w + ((b.w - a.w) * (c - a.c)) / (b.c - a.c);
}

/** Na ponta, a pílula resiste: passa só um pouquinho (até 6 px). */
export function naBarra(abas: Aba[], c: number): number {
  const a = abas[0].c;
  const b = abas[abas.length - 1].c;
  if (c < a) return a - Math.min(6, (a - c) * 0.12);
  if (c > b) return b + Math.min(6, (c - b) * 0.12);
  return c;
}

const PONTA = 44;
/** Barra que rola: com o dedo perto da ponta, quantos px por quadro ela rola junto (negativo = para o começo). */
export function rolaNaPonta(x: number, esq: number, dir: number): number {
  if (x - esq < PONTA) return -(PONTA - (x - esq)) * 0.16;
  if (dir - x < PONTA) return (PONTA - (dir - x)) * 0.16;
  return 0;
}

/** Barra de baixo (E102): a primeira direção clara do dedo decide. Para cima é do menu; para o lado, da pílula. `sobe` = quanto o dedo subiu. */
export function direcao(dx: number, sobe: number): 'lado' | 'cima' | null {
  if (Math.hypot(dx, sobe) < 6) return null;
  if (sobe > Math.abs(dx)) return 'cima';
  return Math.abs(dx) > 4 ? 'lado' : null;
}

/** Um passo de mola: devolve a posição e a velocidade novas. */
export function mola(s: number, v: number, alvo: number, dt: number, forca: number, freio: number): [number, number] {
  const nv = v + ((alvo - s) * forca - v * freio) * dt;
  return [s + nv * dt, nv];
}

/** c: meio; w: largura; k: 0 parada, 1 na mão; e: quanto estica com a velocidade; v*: velocidades. */
interface Estado {
  c: number;
  w: number;
  k: number;
  e: number;
  vc: number;
  vw: number;
  vk: number;
}

/** Trocar de aba pode trocar a tela inteira (Listas, Evolução): a barra nova continua o movimento da que saiu. */
const saiu = new Map<string, { quando: number; total: number; rol: number; p: Estado }>();
const HERDA_MS = 500;

const parado = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export interface Pilula {
  /** A aba escolhida mudou. */
  ir: (i: number) => void;
  /** Os nomes mudaram. */
  medir: () => void;
  desligar: () => void;
}

/** `lado` (barra de baixo): o dedo também pode ser do menu; avisa quando o arraste para o lado começa e termina. */
export function ligarPilula({ barra, indice, escolher, memoria, lado }: { barra: HTMLElement; indice: number; escolher: (i: number) => void; memoria?: string; lado?: (arrastando: boolean) => void }): Pilula {
  const trilho = barra.querySelector<HTMLElement>('.seg-trilho')!;
  const camada = barra.querySelector<HTMLElement>('.seg-camada')!;
  const pilula = camada.querySelector<HTMLElement>('.seg-pilula')!;
  const lupa = camada.querySelector<HTMLElement>('.seg-lupa')!;
  const p: Estado = { c: 0, w: 0, k: 0, e: 0, vc: 0, vw: 0, vk: 0 };
  let alvo = indice;
  /** A última escolha que o app confirmou; se ele não aceitar a nova, a pílula volta. */
  let certa = indice;
  let abas: Aba[] = [];
  let alt = 0;
  let altAba = 0;
  let dedo: { id: number; x: number; x0: number; y0: number; pega: number; andou: boolean } | null = null;
  let quadro = 0;
  let ultimo = 0;
  let volta = 0;
  let ignoraClique = false;

  function desenha() {
    camada.hidden = !abas[alvo];
    if (camada.hidden) {
      trilho.style.setProperty('--a', '0px');
      trilho.style.setProperty('--b', '0px');
      return;
    }
    const cresce = parado() ? 0 : p.k;
    const w = (p.w + cresce * 14) * (1 + p.e);
    const h = (altAba + cresce * 14) * (1 - p.e * 0.45);
    const x = p.c - trilho.scrollLeft - w / 2;
    pilula.style.width = `${w}px`;
    pilula.style.height = `${h}px`;
    pilula.style.transform = `translate(${x}px, ${(alt - h) / 2}px)`;
    pilula.style.setProperty('--k', Math.min(1, Math.max(0, p.k)).toFixed(3));
    // A lente: os mesmos nomes, um pouco maiores, no lugar certo por baixo da pílula.
    lupa.style.transform = `translate(${w / 2}px, ${h / 2}px) scale(${1 + cresce * 0.13}) translate(${-p.c}px, ${-alt / 2}px)`;
    trilho.style.setProperty('--a', `${x}px`);
    trilho.style.setProperty('--b', `${x + w}px`);
    barra.toggleAttribute('data-mao', p.k > 0.01);
  }

  function medir() {
    const botoes = [...trilho.children] as HTMLElement[];
    if (!trilho.clientWidth || !botoes.length) return;
    alt = trilho.offsetHeight;
    altAba = botoes[0].offsetHeight;
    abas = botoes.map((b) => ({ c: b.offsetLeft - trilho.offsetLeft + b.offsetWidth / 2, w: b.offsetWidth }));
    const cs = getComputedStyle(botoes[0]);
    lupa.style.font = cs.font;
    lupa.style.letterSpacing = cs.letterSpacing;
    [...lupa.children].forEach((s, i) => {
      if (abas[i]) (s as HTMLElement).style.cssText = `left:${abas[i].c - abas[i].w / 2}px;width:${abas[i].w}px;height:${alt}px`;
    });
    if (!dedo && !quadro && abas[alvo]) Object.assign(p, abas[alvo]);
    desenha();
  }

  function segue(passos: number): number {
    const r = trilho.getBoundingClientRect();
    if (dedo!.andou && trilho.scrollWidth > trilho.clientWidth + 2) trilho.scrollLeft += rolaNaPonta(dedo!.x, r.left, r.right) * passos;
    return naBarra(abas, dedo!.x - dedo!.pega - r.left + trilho.scrollLeft);
  }

  function passo(t: number) {
    const dt = Math.min(0.032, (t - ultimo) / 1000 || 0.016);
    ultimo = t;
    const fim = abas[alvo];
    if (!fim) {
      quadro = 0;
      return desenha();
    }
    const era = p.c;
    if (dedo) {
      p.c = segue(dt * 60);
      p.w = larguraEm(abas, p.c);
      p.vc = p.vw = 0;
    }
    for (let i = 0; i < 4; i++) {
      if (!dedo) {
        [p.c, p.vc] = mola(p.c, p.vc, fim.c, dt / 4, 420, 35);
        [p.w, p.vw] = mola(p.w, p.vw, fim.w, dt / 4, 420, 38);
      }
      [p.k, p.vk] = mola(p.k, p.vk, dedo ? 1 : 0, dt / 4, 520, 38);
    }
    p.e += ((dedo ? Math.min(0.1, Math.abs(p.c - era) / dt / 9000) : 0) - p.e) * 0.22;
    if (!dedo && Math.abs(p.c - fim.c) < 0.2 && Math.abs(p.vc) < 4 && Math.abs(p.k) < 0.005 && p.e < 0.002) {
      Object.assign(p, fim, { k: 0, e: 0, vc: 0, vw: 0, vk: 0 });
      quadro = 0;
      return desenha();
    }
    desenha();
    quadro = requestAnimationFrame(passo);
  }

  function anda() {
    if (!abas[alvo]) return desenha();
    if (parado()) {
      // Reduzir movimento: a pílula segue o dedo, mas nada anima.
      cancelAnimationFrame(quadro);
      quadro = 0;
      const c = dedo ? segue(1) : abas[alvo].c;
      Object.assign(p, { c, w: dedo ? larguraEm(abas, c) : abas[alvo].w, k: dedo ? 1 : 0, e: 0, vc: 0, vw: 0, vk: 0 });
      return desenha();
    }
    if (quadro) return;
    ultimo = performance.now();
    quadro = requestAnimationFrame(passo);
  }

  /** Aba escondida na barra que rola: traz para o meio. */
  function mostra(i: number) {
    if (!abas[i] || trilho.scrollWidth <= trilho.clientWidth + 2) return;
    trilho.scrollTo({ left: Math.max(0, abas[i].c - trilho.clientWidth / 2), behavior: parado() ? 'auto' : 'smooth' });
  }

  function onDown(e: PointerEvent) {
    ignoraClique = false;
    const b = (e.target as Element).closest('button, a');
    if (dedo || e.button || !b || !abas[alvo] || [...trilho.children].indexOf(b) !== alvo) return;
    const r = trilho.getBoundingClientRect();
    dedo = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, pega: e.clientX - (r.left + abas[alvo].c - trilho.scrollLeft), andou: false };
    b.setPointerCapture(e.pointerId);
    anda();
  }
  function onMove(e: PointerEvent) {
    if (!dedo || e.pointerId !== dedo.id) return;
    dedo.x = e.clientX;
    if (!dedo.andou) {
      const d = lado ? direcao(dedo.x - dedo.x0, dedo.y0 - e.clientY) : Math.abs(dedo.x - dedo.x0) > 4 ? 'lado' : null;
      if (d === 'cima') {
        dedo = null;
        return anda();
      }
      if (d) {
        dedo.andou = true;
        lado?.(true);
      }
    }
    if (parado()) anda();
  }
  function solta(e: PointerEvent) {
    if (!dedo || e.pointerId !== dedo.id) return;
    const { andou } = dedo;
    const c = segue(0);
    dedo = null;
    if (andou) lado?.(false);
    // O clique que vem depois de soltar cai na aba de onde a pílula saiu: não conta.
    ignoraClique = andou;
    const i = abaMaisPerto(abas, c);
    if (e.type === 'pointerup' && andou && i !== alvo) {
      alvo = i;
      mostra(i);
      clearTimeout(volta);
      volta = window.setTimeout(() => ir(certa), 400);
      escolher(i);
    } else mostra(alvo);
    anda();
  }
  function onClick(e: MouseEvent) {
    if (!ignoraClique) return;
    ignoraClique = false;
    e.preventDefault();
    e.stopPropagation();
  }
  const onScroll = () => {
    if (!quadro) desenha();
  };

  function ir(i: number) {
    certa = i;
    if (i === alvo) return;
    // Estava escondida (nenhuma escolhida, como no Início): aparece no lugar, sem atravessar a barra.
    const nasce = !abas[alvo];
    alvo = i;
    if (nasce && abas[i]) Object.assign(p, abas[i]);
    mostra(i);
    anda();
  }

  trilho.addEventListener('pointerdown', onDown);
  trilho.addEventListener('pointermove', onMove);
  trilho.addEventListener('pointerup', solta);
  trilho.addEventListener('pointercancel', solta);
  trilho.addEventListener('click', onClick, true);
  trilho.addEventListener('scroll', onScroll, { passive: true });
  const olha = new ResizeObserver(medir);
  olha.observe(trilho);
  medir();
  const antes = memoria ? saiu.get(memoria) : undefined;
  if (antes && Date.now() - antes.quando < HERDA_MS && antes.total === abas.length) {
    Object.assign(p, antes.p);
    trilho.scrollLeft = antes.rol;
    desenha();
    mostra(alvo);
    anda();
  }

  return {
    ir,
    medir,
    desligar() {
      if (memoria && abas.length) saiu.set(memoria, { quando: Date.now(), total: abas.length, rol: trilho.scrollLeft, p: { ...p } });
      cancelAnimationFrame(quadro);
      if (dedo?.andou) lado?.(false);
      clearTimeout(volta);
      olha.disconnect();
      trilho.removeEventListener('pointerdown', onDown);
      trilho.removeEventListener('pointermove', onMove);
      trilho.removeEventListener('pointerup', solta);
      trilho.removeEventListener('pointercancel', solta);
      trilho.removeEventListener('click', onClick, true);
      trilho.removeEventListener('scroll', onScroll);
      trilho.removeAttribute('style');
      barra.removeAttribute('data-mao');
    },
  };
}
