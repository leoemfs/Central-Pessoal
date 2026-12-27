/**
 * Contas da Corrida do pet, sem nada de tela. O tempo anda em segundos (`dt`): antes era por quadro da tela, e em
 * celular de 120 Hz o jogo andava o dobro (27/12). Os números são os de sempre, numa tela de 60 Hz.
 */
export interface Run {
  t: number;
  /** Pixels andados (10 = 1 m). */
  dist: number;
  /** Altura do pet: 0 no chão, negativa no ar. */
  y: number;
  v: number;
}
export const RUN_SECONDS = 60;
const GRAVITY = 0.62;
const JUMP = -11.19;

export const newRun = (): Run => ({ t: 0, dist: 0, y: 0, v: 0 });
export const runSpeed = (t: number) => 4.2 + t * 0.09;
export const runMeters = (r: Run) => Math.floor(r.dist / 10);

/** Pula, se estiver no chão. */
export function runJump(r: Run) {
  if (r.y >= -0.5) r.v = JUMP;
}

/** Anda `dt` segundos. Devolve quantos pixels a pista andou. */
export function runStep(r: Run, dt: number): number {
  const k = dt * 60;
  r.t += dt;
  const move = runSpeed(r.t) * k;
  r.dist += move;
  r.y = Math.min(0, r.y + r.v * k + (GRAVITY * k * k) / 2);
  r.v = r.y >= 0 ? 0 : r.v + GRAVITY * k;
  return move;
}
