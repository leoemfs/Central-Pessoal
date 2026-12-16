/**
 * E81 (base, parte 1): grade de widgets do Início, no estilo da tela de início do celular.
 * Cada lugar da grade guarda { tamanho, semCor, widgets, girar } — um widget sozinho é uma "pilha de 1".
 * Parte 2 (pilhas, como no iPhone): vários widgets do mesmo tamanho num lugar; deslizar troca; "Girar sozinha" pela hora do dia.
 * P = meia largura · M = largura toda, baixo · G = largura toda, alto.
 */
import { arrange, type CardInfo, type CardLayout } from './cardLayout.ts';

export type WSize = 'P' | 'M' | 'G';
export const SIZES: WSize[] = ['P', 'M', 'G'];

export interface WSlot {
  tamanho: WSize;
  /** Cartão padrão (preto), sem a cor do módulo. */
  semCor: boolean;
  /** Widgets do lugar (mais de 1 = pilha; o primeiro aparece primeiro). */
  widgets: string[];
  /** Pilha que gira sozinha com a hora do dia. */
  girar: boolean;
}

export interface WidgetInfo extends CardInfo {
  /** Módulo do widget: dá a cor e o grupo em "+ Adicionar widget". */
  mod?: string;
  /** Tamanho com que entra na grade. Padrão: M. */
  size?: WSize;
}

export const slot = (id: string, tamanho: WSize = 'M'): WSlot => ({ tamanho, semCor: false, widgets: [id], girar: false });

const sizeOf = (w: WidgetInfo | undefined): WSize => w?.size ?? 'M';

/** Lê do backup. Nada salvo (ou estragado) devolve nulo: a grade sai do layout antigo de cartões. */
export function normalizeGrid(raw: unknown): WSlot[] | null {
  if (!Array.isArray(raw)) return null;
  const seen = new Set<string>();
  const out: WSlot[] = [];
  for (const r of raw) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const widgets = (Array.isArray(o.widgets) ? o.widgets : []).filter((x): x is string => typeof x === 'string' && x.length > 0 && !seen.has(x));
    if (!widgets.length) continue;
    widgets.forEach((w) => seen.add(w));
    out.push({
      tamanho: SIZES.includes(o.tamanho as WSize) ? (o.tamanho as WSize) : 'M',
      semCor: o.semCor === true,
      widgets,
      girar: o.girar === true,
    });
  }
  return out;
}

/** Primeira grade de quem já usava o app: os cartões à mostra, na ordem que a pessoa tinha, no tamanho padrão. */
export function gridFromLayout(widgets: WidgetInfo[], layout: CardLayout | undefined): WSlot[] {
  // Antes não havia o que "começa oculto" no grid: quem está oculto no layout antigo fica fora.
  return arrange(widgets, layout).shown.map((w) => slot(w.id, sizeOf(w)));
}

/**
 * A grade que vale: a salva (sem widgets que não existem mais) ou a que sai do layout antigo.
 * `keep`: widgets que não estão no catálogo fixo e ficam assim mesmo (ex.: um widget por lista, `lista:<id>`).
 */
export function resolveGrid(widgets: WidgetInfo[], grid: WSlot[] | null | undefined, layout: CardLayout | undefined, keep?: (id: string) => boolean): WSlot[] {
  if (!grid) return gridFromLayout(widgets, layout);
  const ids = new Set(widgets.map((w) => w.id));
  return grid.flatMap((s) => {
    const ws = s.widgets.filter((id) => ids.has(id) || !!keep?.(id));
    return ws.length ? [{ ...s, widgets: ws }] : [];
  });
}

/** Muda um lugar de posição (de `from` para `to`); os outros abrem espaço. */
export function moveSlot(grid: WSlot[], from: number, to: number): WSlot[] {
  if (from === to || from < 0 || from >= grid.length) return grid;
  const next = [...grid];
  const [s] = next.splice(from, 1);
  next.splice(Math.max(0, Math.min(to, next.length)), 0, s);
  return next;
}

export function removeSlot(grid: WSlot[], i: number): WSlot[] {
  return grid.filter((_, j) => j !== i);
}

export function setSize(grid: WSlot[], i: number, tamanho: WSize): WSlot[] {
  return grid.map((s, j) => (j === i ? { ...s, tamanho } : s));
}

export function toggleColor(grid: WSlot[], i: number): WSlot[] {
  return grid.map((s, j) => (j === i ? { ...s, semCor: !s.semCor } : s));
}

/** Põe um widget na grade (em `at`, ou no fim). Já estando nela, só muda de lugar. */
export function addWidget(grid: WSlot[], id: string, tamanho: WSize, at?: number): WSlot[] {
  const i = grid.findIndex((s) => s.widgets.includes(id));
  if (i >= 0) return at === undefined ? grid : moveSlot(grid, i, at > i ? at - 1 : at);
  const next = [...grid];
  next.splice(at === undefined ? next.length : Math.max(0, Math.min(at, next.length)), 0, slot(id, tamanho));
  return next;
}

/** Tira um widget da grade (o lugar some se ficar vazio). */
export function removeWidget(grid: WSlot[], id: string): WSlot[] {
  return grid.flatMap((s) => {
    if (!s.widgets.includes(id)) return [s];
    const ws = s.widgets.filter((w) => w !== id);
    return ws.length ? [{ ...s, widgets: ws, girar: ws.length > 1 && s.girar }] : [];
  });
}

/**
 * Tamanho que vale na tela (15/12, Leonardo): cada tamanho tem desenho próprio (P resumido, M com ações, G com tudo).
 * Widget ainda sem a versão escolhida aparece no maior tamanho que ele tem (o cartão antigo é só G, inteiro).
 * A escolha da pessoa fica guardada: quando o módulo ganhar a versão, ela volta sozinha.
 */
export function shownSize(chosen: WSize, has: WSize[]): WSize {
  if (has.includes(chosen)) return chosen;
  return [...SIZES].reverse().find((z) => has.includes(z)) ?? 'G';
}

export const inGrid = (grid: WSlot[], id: string) => grid.some((s) => s.widgets.includes(id));

/** "+ Adicionar widget": os que não estão na grade, por módulo (os sem módulo em "Geral"), na ordem do catálogo. */
export function toAdd(widgets: WidgetInfo[], grid: WSlot[], moduleOrder: string[]): { mod: string; widgets: WidgetInfo[] }[] {
  const free = widgets.filter((w) => !inGrid(grid, w.id));
  const groups = new Map<string, WidgetInfo[]>();
  for (const w of free) {
    const m = w.mod ?? '';
    groups.set(m, [...(groups.get(m) ?? []), w]);
  }
  const rank = (m: string) => (m === '' ? -1 : moduleOrder.indexOf(m) < 0 ? moduleOrder.length : moduleOrder.indexOf(m));
  return [...groups.entries()].sort((a, b) => rank(a[0]) - rank(b[0])).map(([mod, ws]) => ({ mod, widgets: ws }));
}

/**
 * Cor do widget pelo tema dos ícones: Colorido e Flat seguem a cor do módulo; Monocromático usa tons da cor de destaque.
 * Devolve o módulo cuja cor vale, 'destaque', ou nulo (cartão padrão: "sem cor" ou widget sem módulo no Colorido).
 */
export function widgetTone(mod: string | undefined, semCor: boolean, iconColors: 'mono' | 'cores', iconStyle: 'classico' | 'flat'): string | null {
  if (semCor) return null;
  if (iconColors === 'mono' && iconStyle !== 'flat') return 'destaque';
  return mod ?? 'destaque';
}

/* ---------- Pilhas (E81, parte 2) ---------- */

export const isStack = (s: WSlot) => s.widgets.length > 1;

/**
 * Solta o lugar `from` em cima do `to`: vira uma pilha só, no lugar do de baixo (com o tamanho e a cor dele).
 * O widget solto fica em cima (é o que aparece). Os dois precisam ter o mesmo tamanho na tela (isso a tela confere).
 */
export function stackSlots(grid: WSlot[], from: number, to: number): WSlot[] {
  if (from === to || !grid[from] || !grid[to]) return grid;
  const a = grid[from];
  const b = grid[to];
  const merged: WSlot = { ...b, widgets: [...a.widgets, ...b.widgets.filter((w) => !a.widgets.includes(w))] };
  return grid.flatMap((s, j) => (j === from ? [] : j === to ? [merged] : [s]));
}

/** Nova ordem dos widgets de uma pilha (só os que já estão nela). */
export function orderStack(grid: WSlot[], i: number, widgets: string[]): WSlot[] {
  return grid.map((s, j) => {
    if (j !== i) return s;
    const ws = widgets.filter((w) => s.widgets.includes(w));
    return ws.length === s.widgets.length ? { ...s, widgets: ws } : s;
  });
}

/**
 * Tira um widget da pilha: ele volta ao Início sozinho, logo depois da pilha, do tamanho e da cor dela.
 * Ficou só um: a pilha se desfaz (e "Girar sozinha" desliga). Lugar que não é pilha fica como está.
 */
export function unstack(grid: WSlot[], i: number, id: string): WSlot[] {
  return grid.flatMap((s, j) => {
    if (j !== i || !isStack(s) || !s.widgets.includes(id)) return [s];
    const ws = s.widgets.filter((w) => w !== id);
    const alone: WSlot = { tamanho: s.tamanho, semCor: s.semCor, widgets: [id], girar: false };
    return [{ ...s, widgets: ws, girar: ws.length > 1 && s.girar }, alone];
  });
}

/** "+ Adicionar" dentro da pilha: entra no fim dela (se já estava em outro lugar do Início, sai de lá). */
export function addToStack(grid: WSlot[], i: number, id: string): WSlot[] {
  const target = grid[i];
  if (!target || target.widgets.includes(id)) return grid;
  const next = grid.map((s, j) => (j === i ? { ...s, widgets: [...s.widgets, id] } : s));
  return removeWidgetExcept(next, id, i);
}

function removeWidgetExcept(grid: WSlot[], id: string, keep: number): WSlot[] {
  return grid.flatMap((s, j) => {
    if (j === keep || !s.widgets.includes(id)) return [s];
    const ws = s.widgets.filter((w) => w !== id);
    return ws.length ? [{ ...s, widgets: ws, girar: ws.length > 1 && s.girar }] : [];
  });
}

export function setGirar(grid: WSlot[], i: number, on: boolean): WSlot[] {
  return grid.map((s, j) => (j === i ? { ...s, girar: on && isStack(s) } : s));
}

export type DayPart = 'manha' | 'tarde' | 'noite';

/** Manhã das 5h às 11h59, tarde das 12h às 17h59, noite no resto. */
export const dayPart = (hour: number): DayPart => (hour >= 5 && hour < 12 ? 'manha' : hour >= 12 && hour < 18 ? 'tarde' : 'noite');

/** "Girar sozinha" (15/12, Leonardo): manhã Tempo e Água · tarde Agenda e Finanças · noite Diário. */
export const DAY_PART_MODS: Record<DayPart, string[]> = {
  manha: ['tempo', 'saude'],
  tarde: ['agenda', 'financas'],
  noite: ['diario'],
};

/** Widgets que giram como "Saúde" (manhã), embora morem em Corpo e mente: Água (id `saude`) e Sono. */
const ROTATE_AS: Record<string, string> = { saude: 'saude', sono: 'saude' };

/** A chave de "Girar sozinha" de um widget: a própria (Água e Sono = saude) ou o módulo dele. */
export const rotateKey = (id: string, mod: string | undefined): string | undefined => ROTATE_AS[id] ?? mod;

/**
 * Qual widget da pilha aparece quando ela gira sozinha: o primeiro (na ordem da pilha) do módulo da hora do dia.
 * Nenhum combina: o primeiro da pilha.
 */
export function rotateIndex(mods: (string | undefined)[], hour: number): number {
  const want = DAY_PART_MODS[dayPart(hour)];
  for (const m of want) {
    const k = mods.indexOf(m);
    if (k >= 0) return k;
  }
  return 0;
}
