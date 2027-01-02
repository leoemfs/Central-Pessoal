/**
 * Voltar que sobe um nível (E20).
 * O app guarda só a "trilha" que interessa (ex.: Início › Mais › Finanças › Orçamento), não todo o histórico.
 * - Voltar tira a última tela da trilha; no Início, sai do app.
 * - Abrir uma tela que já está na trilha volta até ela (nunca cria ciclo).
 * - Barra de baixo e gaveta ("switch"): a tela fica logo acima do Início (Mais → Início; módulo → Início).
 * - Links dentro das telas ("open"): a tela entra em cima da atual (módulo aberto pelo Mais → Mais → Início).
 * - Ferramenta de um módulo (Orçamento, Humor…): fica sempre logo acima da casa do módulo.
 */
export type NavKind = 'open' | 'switch';

export const ROOT = 'inicio';
const MAX = 8;
/** N20A: ferramentas com telas de dentro (um texto, um método; E97: uma lista): elas entram em cima da tela atual, e o voltar leva para onde a pessoa estava. */
const DEEP = new Set(['metodos', 'leituras', 'listas']);
/** E97: endereços que só abrem uma janela em Listas (não são telas): ficam no lugar da tela atual. */
const JUST_OPENS = new Set(['nova', 'menu', 'categorias', 'filme', 'compartilhado', 'precos'].map((x) => `listas/${x}`));
/** M53.0: telas de dentro com um nível próprio acima: o voltar passa por ele (Evolução › Perfil › O que o app sabe, Seu retrato). */
const PARENT: Record<string, string> = { 'voce/conte': 'voce', 'voce/sabe': 'voce', 'voce/retrato': 'voce' };

export const clean = (to: string): string => to.replace(/^#?\/?/, '') || ROOT;
export const pathOf = (route: string): string => route.split('/')[0] || ROOT;

/** Trilha longa demais: guarda o Início e as últimas telas. */
function cap(s: string[]): string[] {
  return s.length <= MAX ? s : [s[0], ...s.slice(s.length - (MAX - 1))];
}

/** Nova trilha ao ir para `to`. `homeOf(seção)` diz a casa do módulo daquela seção (ou null). */
export function nextStack(stack: string[], to: string, kind: NavKind, homeOf: (path: string) => string | null, abaDe?: (route: string) => string | null): string[] {
  const t = clean(to);
  if (t === ROOT) return [ROOT];
  // E114: na barra Fixa, as abas do módulo não são níveis: uma fica no lugar da outra (`abaDe` diz o módulo da aba).
  const modulo = abaDe?.(t);
  if (modulo) {
    if (kind === 'switch') return [ROOT, t];
    const aqui = stack.findIndex((s) => abaDe!(s) === modulo);
    return cap([...(aqui >= 0 ? stack.slice(0, aqui) : stack), t]);
  }
  const i = stack.indexOf(t);
  if (i >= 0) return stack.slice(0, i + 1);
  const p = pathOf(t);
  const home = homeOf(p);
  const toolOf = home && home !== p ? home : null;
  if (toolOf) {
    const j = stack.lastIndexOf(toolOf);
    if (PARENT[t]) return cap([...(j >= 0 ? stack.slice(0, j + 1) : kind === 'switch' ? [ROOT, toolOf] : [...stack, toolOf]), PARENT[t], t]);
    if (j >= 0 && kind === 'open' && DEEP.has(p) && t !== p && !JUST_OPENS.has(t)) return cap([...stack, t]);
    if (j >= 0) return cap([...stack.slice(0, j + 1), t]);
    return kind === 'switch' ? [ROOT, toolOf, t] : cap([...stack, toolOf, t]);
  }
  if (kind === 'switch') return [ROOT, t];
  return cap([...stack, t]);
}

/** Troca a tela de cima no lugar (ex.: o endereço "financas/nova" vira "financas" depois de abrir o formulário). */
export function replaceTop(stack: string[], to: string): string[] {
  const t = clean(to);
  if (t === ROOT) return [ROOT];
  const s = stack.length <= 1 ? [ROOT, t] : [...stack.slice(0, -1), t];
  // Não deixa a mesma tela duas vezes seguidas (o voltar pareceria não fazer nada).
  return s.length > 2 && s[s.length - 2] === t ? s.slice(0, -1) : s;
}

/**
 * E97: a troca de tela abriu um cartão tocado ('abre'), subiu de uma tela de dentro ('fecha') ou é outra coisa (null)?
 * Só entre telas do mesmo módulo; `tapped` é o endereço do cartão tocado.
 */
export function cardMove(before: string[], after: string[], tapped: string | null): 'abre' | 'fecha' | null {
  const from = before[before.length - 1] ?? ROOT;
  const to = after[after.length - 1] ?? ROOT;
  if (from === to || pathOf(from) !== pathOf(to)) return null;
  if (tapped === to) return 'abre';
  return after.length < before.length && from !== pathOf(from) ? 'fecha' : null;
}

/** Trilha depois do voltar. */
export function backStack(stack: string[]): string[] {
  return stack.length <= 1 ? [ROOT] : stack.slice(0, -1);
}

/**
 * E39: cada nível da trilha é uma entrada de verdade no histórico do navegador (criada no toque do usuário).
 * Ao trocar de trilha: quantas entradas voltar (janelas abertas + níveis a menos) e quantas criar (níveis a mais).
 */
export function historyMoves(fromLen: number, toLen: number, overlays = 0): { back: number; push: number } {
  const from = Math.max(1, fromLen);
  const to = Math.max(1, toLen);
  return { back: overlays + Math.max(0, from - to), push: Math.max(0, to - from) };
}

/**
 * E50: o voltar do celular na casa de um módulo (trilha Início › módulo) pede confirmação antes de ir ao Início.
 * `d` = nível da entrada para onde o navegador voltou.
 */
export function asksBeforeHome(stack: string[], d: number, homeOf: (path: string) => string | null, abaDe?: (route: string) => string | null): boolean {
  if (d !== 0 || stack.length !== 2) return false;
  const t = stack[1];
  if (abaDe?.(t)) return true; // E114: em qualquer aba do módulo
  return pathOf(t) === t && homeOf(t) === t;
}

// ---------- E63: cada módulo lembra a última tela ----------

/** Módulo de uma tela: a casa do módulo (Contas → Finanças) ou o próprio caminho (Início, Configurações…). */
export function moduleKey(route: string, homeOf: (path: string) => string | null): string {
  const p = pathOf(clean(route));
  return homeOf(p) ?? p;
}

/** Guarda `route` como a última tela do módulo dela e põe o módulo no começo dos recentes. */
export function noteScreen(last: Record<string, string>, recent: string[], route: string, homeOf: (path: string) => string | null, max = 8) {
  const r = clean(route);
  const k = moduleKey(r, homeOf);
  return { last: { ...last, [k]: r }, recent: [k, ...recent.filter((x) => x !== k)].slice(0, max) };
}

/** E63: tirar um módulo das Recentes (cartão empurrado para cima): sai da lista e esquece onde parou. */
export function forgetScreen(last: Record<string, string>, recent: string[], key: string) {
  const { [key]: _gone, ...rest } = last;
  return { last: rest, recent: recent.filter((x) => x !== key) };
}

/**
 * Tocar num módulo (favorito, Menu, Início) abre onde parou. Só quando `to` é a casa de um módulo
 * e a tela atual é de outro módulo: dentro do próprio módulo, a casa continua levando à casa.
 */
export function resumeRoute(to: string, current: string, last: Record<string, string>, homeOf: (path: string) => string | null): string {
  const t = clean(to);
  if (t === ROOT || pathOf(t) !== t) return t;
  const k = moduleKey(t, homeOf);
  if (k !== t || moduleKey(current, homeOf) === k) return t;
  return last[k] ?? t;
}
