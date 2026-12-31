/** E108: no computador, com mouse, os textos falam em clicar, não em tocar. */
export const MOUSE =
  typeof window !== 'undefined' && !!window.matchMedia?.('(min-width: 900px) and (hover: hover) and (pointer: fine)').matches;

/** "Toque no +" vira "Clique no +". Só o verbo: "1 toque" e "Toques" ficam como estão. */
export const semDedo = (text: string): string =>
  text.replace(/toque(?= (?:em|no|na|num|numa|nos|nas|para|de novo|fora|e) )/gi, (w: string, at: number) =>
    /(?:\d|\bum|\bcada|\bo) $/i.test(text.slice(0, at)) ? w : w[0] === 'T' ? 'Clique' : 'clique',
  );

/** O texto pronto para este aparelho; o que não for texto passa direto. */
export function paraMouse<T>(x: T, on: boolean = MOUSE): T {
  if (!on) return x;
  if (typeof x === 'string') return semDedo(x) as T;
  if (Array.isArray(x)) return x.map((i) => paraMouse(i, on)) as T;
  return x;
}
