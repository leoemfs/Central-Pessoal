// E56: puxar a janela de baixo (Sheet) para baixo fecha. Regras puras, testadas em sheetDrag.test.ts.

/** O gesto vira "puxar a janela" quando desce mais do que anda para o lado. */
export function dragStarts(dx: number, dy: number): 'drag' | 'cancel' | 'wait' {
  if (dy < -4 || Math.abs(dx) > Math.max(8, dy)) return 'cancel';
  if (dy > 8) return 'drag';
  return 'wait';
}

/** Fecha ao passar de 1/4 da altura ou com um puxão rápido (px/ms). */
export function shouldClose(dy: number, height: number, velocity: number): boolean {
  if (dy <= 0) return false;
  return dy > height * 0.25 || (velocity > 0.5 && dy > 30);
}
