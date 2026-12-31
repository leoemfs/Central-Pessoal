/**
 * E110: Guias no computador e no tablet deitado: uma por módulo, na ordem em que foram abertas, cada uma na tela onde a pessoa parou.
 * Só as regras; quem guarda é `router.ts` e quem desenha é `TelasAbertas.tsx`.
 */
import { ROOT } from './navStack.ts';

export interface Guia {
  /** Módulo (Contas → financas). */
  key: string;
  /** Tela onde parou. */
  route: string;
  /** Quanto maior, mais recente o uso. */
  uso: number;
}

export const MAX_GUIAS = 8;
const INICIO: Guia = { key: ROOT, route: ROOT, uso: 0 };

/** O que estava guardado no navegador: o Início sempre existe e é o primeiro. */
export function lerGuias(raw: unknown): Guia[] {
  const out = [INICIO];
  for (const g of Array.isArray(raw) ? raw : []) {
    if (!g || typeof g.key !== 'string' || typeof g.route !== 'string' || !g.key || out.some((x) => x.key === g.key)) continue;
    if (out.length < MAX_GUIAS) out.push({ key: g.key, route: g.route, uso: Number.isFinite(g.uso) ? g.uso : 0 });
  }
  return out;
}

/** Abriu uma tela: a guia do módulo passa a apontar para ela, ou nasce no fim. Passou do limite: `saiu` é a usada há mais tempo. */
export function abrirGuia(guias: Guia[], key: string, route: string): { guias: Guia[]; saiu: Guia | null } {
  const nova: Guia = { key, route, uso: Math.max(0, ...guias.map((g) => g.uso)) + 1 };
  if (guias.some((g) => g.key === key)) return { guias: guias.map((g) => (g.key === key ? nova : g)), saiu: null };
  if (guias.length < MAX_GUIAS) return { guias: [...guias, nova], saiu: null };
  const saiu = guias.filter((g) => g.key !== ROOT).reduce((a, b) => (b.uso < a.uso ? b : a));
  return { guias: [...guias.filter((g) => g !== saiu), nova], saiu };
}

/** × na guia (o Início não fecha). Era a que está à vista: `ir` é a usada antes dela. */
export function fecharGuia(guias: Guia[], key: string, atual: string): { guias: Guia[]; ir: Guia | null } {
  if (key === ROOT || !guias.some((g) => g.key === key)) return { guias, ir: null };
  const resto = guias.filter((g) => g.key !== key);
  return { guias: resto, ir: key === atual ? resto.reduce((a, b) => (b.uso > a.uso ? b : a)) : null };
}
