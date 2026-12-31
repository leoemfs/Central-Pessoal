/** C51: conta de quanto a letra diminui para o texto caber na largura. Regra pura (o componente é `Cabe.tsx`). */

/** Menor tamanho: abaixo disso, ninguém lê. */
export const CABE_MIN = 0.6;

/**
 * De 1 (tamanho normal) para baixo: mede com cada tamanho (`largura(k)`) até caber em `livre`.
 * Mede de novo porque nem tudo diminui junto com a letra (margens da tabela, por exemplo).
 */
export function escalaQueCabe(livre: number, largura: (k: number) => number, min = CABE_MIN): number {
  let k = 1;
  if (livre <= 0) return k;
  for (let i = 0; i < 6; i++) {
    const tem = largura(k);
    if (tem <= livre || k <= min) break;
    k = Math.max(min, Math.min(k - 0.01, Math.floor(k * (livre / tem) * 100) / 100));
  }
  return k;
}
