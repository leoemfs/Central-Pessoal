// C49: o reconhecimento de fala do iPhone, que se comporta diferente do Chrome. Regras puras (sem tocar na tela).
import { juntarFala } from './falar.ts';
import { semAcento } from './textoLivre.ts';

interface Aparelho {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
}
/** iPhone ou iPad, em qualquer navegador: todos usam o motor do Safari. O iPad se apresenta como Mac, mas tem toque. */
export const ehIPhone = (n: Aparelho): boolean => /iP(hone|ad|od)/.test(n.userAgent) || (n.platform === 'MacIntel' && (n.maxTouchPoints ?? 0) > 1);
export const noIPhone = (): boolean => typeof navigator !== 'undefined' && ehIPhone(navigator);

/** Só depois de uma pausa destas o texto pode ter recomeçado; antes disso, é o iPhone corrigindo o que ouviu. */
export const PAUSA_MS = 1000;
const palavras = (t: string) => semAcento(t).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** Depois da pausa, o texto novo é outro pedaço da frase ("no mercado"), e não o mesmo corrigido? */
export function recomecou(antes: string, agora: string): boolean {
  const a = palavras(antes);
  const b = palavras(agora);
  if (!a.length || !b.length || a[0] === b[0]) return false;
  if (b.every((p, i) => p === a[a.length - b.length + i])) return false; // só tirou o começo
  return !b.some((p) => a.includes(p)) || b.length <= a.length / 2;
}

/**
 * Uma escuta no iPhone. Recebe a lista a cada aviso do navegador e devolve a mesma lista, com o que o iPhone jogou fora:
 * depois de uma pausa ele pode recomeçar o texto do zero, e no fim pode mandar um texto vazio.
 */
export function escutaIPhone(): (lista: string[], agora: number) => string[] {
  /** O que foi dito antes de cada recomeço, por posição da lista. */
  const antes: string[] = [];
  let ultima: string[] = [];
  let mudou = 0;
  return (lista, agora) => {
    const atual = lista.map((t, i) => (t.trim() ? t : (ultima[i] ?? '')));
    atual.forEach((t, i) => {
      const velho = ultima[i] ?? '';
      if (agora - mudou >= PAUSA_MS && recomecou(velho, t)) antes[i] = juntarFala([antes[i] ?? '', velho]);
      else if (antes[i] && palavras(t)[0] === palavras(antes[i])[0]) antes[i] = ''; // veio a frase inteira de novo
    });
    if (atual.join('\n') !== ultima.join('\n')) mudou = agora;
    ultima = atual;
    return atual.map((t, i) => juntarFala([antes[i] ?? '', t]));
  };
}
