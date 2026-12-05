/**
 * E45: deslizar para o lado troca o mês. Decide o resultado do gesto:
 * 1 = próximo mês (arrastou para a esquerda), -1 = mês anterior (para a direita), 0 = nada.
 * Só conta quando o movimento é mais de lado que de cima para baixo (rolar a tela não troca o mês).
 */
export function swipeDirection(dx: number, dy: number, min = 60): -1 | 0 | 1 {
  if (Math.abs(dx) < min || Math.abs(dx) < Math.abs(dy) * 1.2) return 0;
  return dx < 0 ? 1 : -1;
}

/** Já dá para saber se o gesto é de lado (true), de cima para baixo (false) ou ainda não (null). */
export function swipeAxis(dx: number, dy: number, slop = 8): boolean | null {
  if (Math.hypot(dx, dy) < slop) return null;
  return Math.abs(dx) > Math.abs(dy);
}
