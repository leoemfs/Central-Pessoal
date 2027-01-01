/**
 * E97: no celular, uma tela com endereço próprio (uma lista, um notebook, um mapa…) abre crescendo do cartão tocado
 * e volta para ele ao sair, como a nota aberta (M91). A animação é a mesma peça: `abrirDoCartao()`.
 *
 * Para ligar numa tela nova, basta marcar o cartão, que é um link do app: `<a href="#/listas/abc" data-abre>`.
 * Só vale entre telas do mesmo módulo. O router avisa antes e depois de a tela trocar.
 *
 * Quem se mexe são cópias, embaixo das barras de cima e de baixo; a tela de verdade já está pronta por trás e responde ao toque.
 * Computador e "reduzir movimento": nada disto roda.
 */
import { abrirDoCartao, calmo } from './abrirDoCartao';
import { cardMove } from './navStack';
import { deskNow } from './wide';

const CARTAO = 'a[data-abre]';
/** Fileiras que rolam para o lado: a cópia fica no mesmo ponto. */
const FILAS = '.chips, .segmented.scroll, .seg-trilho';

interface Copia {
  caixa: HTMLElement;
  pagina: HTMLElement;
  /** O nome da tela, no lugar em que a barra de cima o mostra (invisível: é só para onde vai o título do cartão). */
  nome: HTMLElement | null;
}
type Troca = { como: 'abre'; antes: Copia; cartao: HTMLElement } | { como: 'fecha'; antes: Copia; rota: string; origem: boolean; y: number };

let tocado: HTMLAnchorElement | null = null;
let troca: Troca | null = null;
let desiste = 0;
let termina: () => void = () => {};
/** Rolagem da tela que está saindo, vista no voltar: na troca de endereço o navegador já pode ter mexido nela. */
let yVoltar: number | null = null;
/** Tela aberta por um cartão → de onde ela veio e a rolagem de lá. */
const origens = new Map<string, { de: string; y: number }>();

/** E114: onde cada aba e tela de dentro do módulo aberto parou. Sair do módulo ou trocar o mês esquece. */
const alturas = new Map<string, number>();
export const guardaAltura = (chave: string) => void alturas.set(chave, window.scrollY);
export const alturaGuardada = (chave: string) => alturas.get(chave);
export const esqueceAlturas = () => alturas.clear();

const tela = () => document.querySelector<HTMLElement>('main.main');
const rotaDe = (a: Element) => (a.getAttribute('href') ?? '').replace(/^#\//, '');

/** O título do cartão (o que vira o nome da tela). */
const titulo = (cartao: HTMLElement) => cartao.querySelector<HTMLElement>('.row-title, strong, b') ?? cartao;

/** O nome da tela na barra de cima: o último texto dela (antes vem o caminho cinza). */
function nomeNoTopo(): { texto: string; r: DOMRect; letra: string } | null {
  const h = document.querySelector<HTMLElement>('.topbar-title');
  if (!h) return null;
  const textos = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
  let ultimo: Node | null = null;
  while (textos.nextNode()) if (textos.currentNode.nodeValue?.trim()) ultimo = textos.currentNode;
  if (!ultimo) return null;
  const trecho = document.createRange();
  trecho.selectNodeContents(ultimo);
  const r = trecho.getClientRects()[0];
  return r ? { texto: ultimo.nodeValue!.trim(), r, letra: getComputedStyle(h).fontSize } : null;
}

/** Cópia da tela à vista, no mesmo lugar e na mesma rolagem, embaixo das barras. */
function copiar(main: HTMLElement, y: number): Copia {
  const caixa = document.createElement('div');
  caixa.className = `tela-copia${document.querySelector('.shell.bars-hidden') ? ' bars-hidden' : ''}`;
  caixa.inert = true;
  const pagina = document.createElement('div');
  pagina.className = 'tela-pagina';
  const dentro = document.createElement('div');
  dentro.className = main.className;
  // A barra de cima ocupa o começo da página: a cópia guarda o espaço dela.
  dentro.style.marginTop = `${main.getBoundingClientRect().top + window.scrollY}px`;
  dentro.append(...main.cloneNode(true).childNodes);
  dentro.querySelectorAll('.fab').forEach((el) => el.remove());
  pagina.appendChild(dentro);
  const topo = nomeNoTopo();
  let nome: HTMLElement | null = null;
  if (topo) {
    nome = document.createElement('span');
    nome.className = 'tela-nome';
    nome.textContent = topo.texto;
    nome.style.cssText = `left:${topo.r.left}px;top:${topo.r.top + y}px;font-size:${topo.letra};line-height:${topo.r.height}px`;
    pagina.appendChild(nome);
  }
  caixa.appendChild(pagina);
  document.body.appendChild(caixa);
  const filas = main.querySelectorAll(FILAS);
  dentro.querySelectorAll(FILAS).forEach((el, i) => (el.scrollLeft = filas[i]?.scrollLeft ?? 0));
  pagina.scrollTop = y;
  return { caixa, pagina, nome };
}

/** Um link do app foi tocado (chamado pelo router, antes de navegar). */
export function tocarCartao(a: HTMLAnchorElement) {
  tocado = a.matches(CARTAO) ? a : null;
}

/** O navegador voltou uma entrada: guarda onde a tela que está saindo estava rolada. */
export function vaiVoltar() {
  yVoltar = window.scrollY;
}

function solta() {
  window.clearTimeout(desiste);
  troca?.antes.caixa.remove();
  troca = null;
}

/** A tela vai trocar (o conteúdo na página ainda é o de antes). `antes` e `depois` são a trilha do voltar. */
export function antesDeTrocar(antes: string[], depois: string[]) {
  termina();
  solta();
  const a = tocado;
  const y = yVoltar ?? window.scrollY;
  tocado = null;
  yVoltar = null;
  const main = tela();
  const como = cardMove(antes, depois, a && rotaDe(a));
  if (!como || !main || deskNow() || calmo()) return;
  const de = antes[antes.length - 1];
  const para = depois[depois.length - 1];
  if (como === 'abre') {
    const i = [...main.querySelectorAll(CARTAO)].indexOf(a!);
    if (i < 0) return;
    origens.set(para, { de, y: window.scrollY });
    const copia = copiar(main, window.scrollY);
    copia.caixa.classList.add('tela-fundo');
    troca = { como, antes: copia, cartao: copia.pagina.querySelectorAll<HTMLElement>(CARTAO)[i] };
  } else {
    const o = origens.get(de);
    origens.delete(de);
    const origem = o?.de === para;
    troca = { como, antes: copiar(main, y), rota: de, origem, y: origem ? o!.y : 0 };
  }
  // Se a tela nova não aparecer, a cópia não fica na frente.
  desiste = window.setTimeout(solta, 1000);
}

/** A tela nova já está na página (chamado pelo App antes de ela aparecer). */
export function depoisDeTrocar() {
  const t = troca;
  if (!t) return;
  if (t.como === 'fecha') return voltar(t);
  // Dois quadros depois: o nome na barra de cima, as colunas e o desenho dos mapas (medido na tela) já estão no lugar.
  // Até lá, a cópia segura a tela anterior.
  requestAnimationFrame(() => requestAnimationFrame(() => abrir(t)));
}

function abrir(t: Extract<Troca, { como: 'abre' }>) {
  if (troca !== t) return;
  const main = tela();
  // A tela ainda está carregando: aparece sem crescer.
  if (!main || main.querySelector('.view-wait')) return solta();
  window.clearTimeout(desiste);
  troca = null;
  const { caixa, pagina, nome } = copiar(main, window.scrollY);
  anima({ janela: caixa, pagina, de: t.cartao, par: nome && [titulo(t.cartao), nome], abre: true }, [caixa, t.antes.caixa]);
}

function voltar(t: Extract<Troca, { como: 'fecha' }>) {
  window.clearTimeout(desiste);
  troca = null;
  const { caixa, pagina, nome } = t.antes;
  const cartao = [...(tela()?.querySelectorAll<HTMLElement>(CARTAO) ?? [])].find((a) => rotaDe(a) === t.rota);
  // Saiu para outra tela, sem o cartão dela: troca direto.
  if (!cartao && !t.origem) return caixa.remove();
  if (t.y) {
    // A barra de cima não some: não foi o dedo que rolou.
    document.body.dataset.jump = '1';
    window.scrollTo(0, t.y);
  }
  const r = cartao?.getBoundingClientRect();
  const aVista = !!r && r.width > 0 && r.bottom > 70 && r.top < window.innerHeight - 20;
  anima({ janela: caixa, pagina, de: aVista ? cartao! : null, par: aVista && nome ? [titulo(cartao!), nome] : null, abre: false }, [caixa]);
}

function anima(o: Omit<Parameters<typeof abrirDoCartao>[0], 'pronto'>, some: HTMLElement[]) {
  document.body.classList.add('tela-cresce');
  termina = abrirDoCartao({
    ...o,
    pronto: () => {
      some.forEach((el) => el.remove());
      document.body.classList.remove('tela-cresce');
    },
  });
}
