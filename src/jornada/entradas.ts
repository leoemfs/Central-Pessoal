/**
 * Entradas animadas da Jornada (N2.14 e N2.10c), as da prévia "Entrada na Jornada": cada região da campanha tem a
 * sua, com as cores do lugar; a Vila usa a padrão (portal). Aqui só se desenha um quadro; quem roda é `JornadaPortal`.
 */
import type { CampaignView, RegionId } from './campaign.ts';

/** Tela dividida em quadradinhos (`size` pixels cada). */
export interface Tela {
  W: number;
  H: number;
  size: number;
  cols: number;
  rows: number;
}
/** Divide a tela para a entrada (`dpr` = pixels reais por pixel). Tela larga ganha quadradinhos maiores, para não pesar. */
export function telaDe(e: Pick<Entrada, 'cell'>, width: number, height: number, dpr: number): Tela {
  const W = Math.round(width * dpr);
  const H = Math.round(height * dpr);
  const size = Math.round(e.cell * dpr * Math.max(1, width / 900));
  return { W, H, size, cols: Math.ceil(W / size), rows: Math.ceil(H / size) };
}
export type Pincel = Pick<CanvasRenderingContext2D, 'fillStyle' | 'strokeStyle' | 'lineWidth' | 'globalAlpha' | 'fillRect' | 'strokeRect'>;
export interface Entrada {
  ms: number;
  /** Lado do quadradinho, em pixels da tela. */
  cell: number;
  /** Momento (0 a 1) em que tudo está coberto: a partir daí a cena aparece por trás. */
  open: number;
  paint: (c: Pincel, t: Tela, k: number) => void;
}

function hash(i: number, j: number, s: number) {
  let h = (i * 374761393 + j * 668265263 + s * 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
/** Passa por todos os quadradinhos: posição a partir do centro e a distância dele. */
function each(t: Tela, f: (i: number, j: number, dx: number, dy: number, d: number) => void) {
  for (let j = 0; j < t.rows; j++)
    for (let i = 0; i < t.cols; i++) {
      const dx = i + 0.5 - t.cols / 2;
      const dy = j + 0.5 - t.rows / 2;
      f(i, j, dx, dy, Math.hypot(dx, dy));
    }
}
const reach = (t: Tela) => Math.hypot(t.cols / 2, t.rows / 2);

// B: um quadrado escuro com estrelas nasce no centro e cresce aos saltos, com borda dourada e roxa; no fim, um clarão.
const STEPS = [1, 2, 4, 7, 11, 16, 23, 32, 44, 60];
const portal: Entrada = {
  ms: 1300,
  cell: 10,
  open: 0.62,
  paint(c, t, k) {
    const { size, cols, rows, W, H } = t;
    if (k < 0.62) {
      const idx = Math.min(STEPS.length - 1, Math.floor((k / 0.62) * STEPS.length));
      const half = STEPS[idx];
      const x0 = (Math.floor(cols / 2) - half) * size;
      const y0 = (Math.floor(rows / 2) - Math.round(half * 1.15)) * size;
      const w = half * 2 * size;
      const h = Math.round(half * 2.3) * size;
      c.fillStyle = '#0b1020';
      c.fillRect(x0, y0, w, h);
      for (let s = 0; s < 18; s++) {
        c.fillStyle = hash(s, idx, 3) > 0.5 ? '#fde047' : '#e2e8f0';
        c.fillRect(x0 + Math.floor((hash(s, idx, 4) * w) / size) * size, y0 + Math.floor((hash(s, idx, 5) * h) / size) * size, size, size);
      }
      c.lineWidth = size;
      c.strokeStyle = '#facc15';
      c.strokeRect(x0 - size / 2, y0 - size / 2, w + size, h + size);
      c.strokeStyle = '#7c3aed';
      c.strokeRect(x0 - size * 1.5, y0 - size * 1.5, w + size * 3, h + size * 3);
      return;
    }
    const f = (k - 0.62) / 0.38;
    c.fillStyle = `rgba(255,255,240,${Math.max(0, 0.9 - f * 1.6).toFixed(2)})`;
    c.fillRect(0, 0, W, H);
    if (f <= 0.05) return;
    each(t, (i, j) => {
      if (hash(i, j, 7) > 1 - f * 1.3 || hash(i, j, 9) >= 0.08) return;
      c.fillStyle = hash(i, j, 8) > 0.5 ? `rgba(250,204,21,${(1 - f).toFixed(2)})` : `rgba(124,58,237,${(1 - f).toFixed(2)})`;
      c.fillRect(i * size, j * size, size, size);
    });
  },
};

// A: anéis de quadradinhos que acendem do centro para as bordas e se desfazem na mesma ordem.
const aneis = (colors: string[]): Entrada => ({
  ms: 1250,
  cell: 12,
  open: 0.52,
  paint(c, t, k) {
    const far = reach(t) + 3;
    const grow = Math.min(1, k / 0.5) * far;
    const fade = k < 0.55 ? -1 : ((k - 0.55) / 0.45) * far;
    each(t, (i, j, _x, _y, dist) => {
      const d = dist + hash(i, j, 1) * 1.4;
      if (d > grow || d < fade) return;
      c.fillStyle = colors[(Math.floor(d / 2.2) + (hash(i, j, 2) < 0.18 ? 2 : 0)) % colors.length];
      const gap = k < 0.5 && d > grow - 1.5 ? Math.round(t.size * 0.3) : 0;
      c.fillRect(i * t.size + gap, j * t.size + gap, t.size - gap * 2, t.size - gap * 2);
    });
  },
});

// C: poeira de cristal saindo do centro em ondas irregulares; a cena aparece por trás conforme ela some.
const poeira = (colors: string[], rim: [string, string]): Entrada => ({
  ms: 1350,
  cell: 8,
  open: 0.52,
  paint(c, t, k) {
    const far = reach(t);
    const on = k * 1.9 * far * 1.35;
    const off = (k - 0.5) * 2 * far * 1.35;
    each(t, (i, j, dx, dy, dist) => {
      const d = dist + (Math.sin(Math.atan2(dy, dx) * 5 + k * 6) * 0.08 + hash(i, j, 11) * 0.22) * far;
      if (d > on || d < off) return;
      const edge = on - d < 3 || (k > 0.5 && d - off < 3);
      c.fillStyle = edge ? rim[hash(i, j, 12) > 0.5 ? 0 : 1] : colors[Math.floor(hash(i, j, 13) * colors.length) % colors.length];
      const s = edge && k !== 0.5 ? Math.round(t.size * 0.6) : t.size;
      c.fillRect(i * t.size + (t.size - s) / 2, j * t.size + (t.size - s) / 2, s, s);
    });
  },
});

// D: espiral de 3 braços, com estrelinhas piscando, que cobre girando e se desfaz do centro para fora.
interface Espiral {
  arms: [string, string, string];
  light: [string, string, string];
  rim: [string, string];
  stars: [string, string];
}
const espiral = ({ arms, light, rim, stars }: Espiral): Entrada => ({
  ms: 1400,
  cell: 10,
  open: 0.55,
  paint(c, t, k) {
    const far = reach(t);
    const on = (k / 0.55) * (4 / 3);
    const off = ((k - 0.55) / 0.45) * (4 / 3);
    each(t, (i, j, dx, dy, d) => {
      const a = (Math.atan2(dy, dx) / (Math.PI * 2) + 1) % 1;
      const p = d / far + a / 3;
      if (p > on || p < off) return;
      const arm = Math.floor((((a * 3 + d / 5 - k * 5) % 3) + 3) % 3);
      const edge = on - p < 0.04 || (k > 0.55 && p - off < 0.04);
      const star = !edge && hash(i, j, 21) > 0.985 - 0.01 * Math.sin(k * 20 + i);
      c.fillStyle = edge ? rim[hash(i, j, 22) > 0.6 ? 0 : 1] : star ? stars[hash(i, j, 23) > 0.5 ? 0 : 1] : Math.floor(d) % 3 === 0 ? light[arm] : arms[arm];
      c.fillRect(i * t.size, j * t.size, t.size, t.size);
    });
  },
});

// E: uma estrela nasce no centro, gira e cresce até cobrir tudo; depois abre um buraco em forma de estrela.
interface Estrela {
  gold: string;
  shine: string;
  shade: string;
  halo: string;
}
/** Distância até a borda da estrela de 5 pontas (negativa = dentro). */
function toStar(x: number, y: number, d: number, r: number, rot: number) {
  const seg = Math.PI / 5;
  const a = (((Math.atan2(y, x) - rot) % (2 * seg)) + 2 * seg) % (2 * seg);
  const p = Math.abs(a - seg) / seg;
  return d - r * (0.42 + 0.58 * p * p);
}
const estrela = ({ gold, shine, shade, halo }: Estrela): Entrada => ({
  ms: 1400,
  cell: 9,
  open: 0.55,
  paint(c, t, k) {
    const { size, W, H } = t;
    const far = reach(t);
    const hold = 0.38 * far;
    const grow = k < 0.55;
    const f = grow ? k / 0.55 : (k - 0.55) / 0.45;
    let r = grow ? (f < 0.45 ? (f / 0.45) * hold + 2 : f < 0.7 ? hold + Math.sin(((f - 0.45) / 0.25) * Math.PI) * 1.5 : hold + ((f - 0.7) / 0.3) ** 2 * far * 2.6) : f ** 1.4 * far * 2.8;
    const rot = -Math.PI / 2 + (grow ? Math.min(f, 0.7) : 0.7) * 0.6;
    if (grow && f < 0.85) {
      c.fillStyle = `rgba(11,10,32,${(Math.min(1, f / 0.3) * 0.72).toFixed(2)})`;
      c.fillRect(0, 0, W, H);
      // Brilhos em cruz girando em volta.
      for (let q = 0; q < 14; q++) {
        if ((q + Math.floor(f * 20)) % 3 === 0) continue;
        const ang = (q / 14) * Math.PI * 2 + f * 2;
        const rad = hold * (1.25 + 0.25 * Math.sin(q * 2.3 + f * 9));
        const x = Math.round(t.cols / 2 + Math.cos(ang) * rad);
        const y = Math.round(t.rows / 2 + Math.sin(ang) * rad);
        c.fillStyle = q % 2 ? '#ffffff' : '#fde047';
        c.fillRect((x - 1) * size, y * size, size * 3, size);
        c.fillRect(x * size, (y - 1) * size, size, size * 3);
      }
    }
    const step = Math.max(1, Math.round(r / 4));
    r = Math.round(r / step) * step;
    if (!grow && f > 0.7) c.globalAlpha = Math.max(0, (1 - f) / 0.3);
    each(t, (i, j, dx, dy, d) => {
      const far2 = toStar(dx, dy, d, r, rot);
      // Por dentro ou, quando ela se abre, por fora: é a mesma borda, ao contrário.
      const e = grow ? far2 : -far2;
      if (e >= 1.2) return;
      c.fillStyle = e >= 0 ? halo : e >= -1.1 ? '#1e1b4b' : e >= -2.2 ? '#ffffff' : grow && e > -4 ? shade : (i * 3 + j) % 11 === 0 ? shine : gold;
      c.fillRect(i * size, j * size, size, size);
    });
    c.globalAlpha = 1;
  },
});

export const ENTRADAS: Record<RegionId, Entrada> = {
  vila: portal,
  floresta: aneis(['#14532d', '#22c55e', '#166534', '#4ade80', '#15803d', '#bef264']),
  arena: estrela({ gold: '#facc15', shine: '#fff7a8', shade: '#f59e0b', halo: '#dc2626' }),
  torre: espiral({ arms: ['#0b1030', '#1e1b4b', '#312e81'], light: ['#172554', '#3b0764', '#4c1d95'], rim: ['#fde68a', '#c7d2fe'], stars: ['#ffffff', '#fde047'] }),
  mercado: estrela({ gold: '#fbbf24', shine: '#ffffff', shade: '#d97706', halo: '#7c3aed' }),
  pantano: poeira(['#3f6212', '#4d7c0f', '#65a30d', '#14532d', '#6b21a8', '#365314', '#a3e635'], ['#d9f99d', '#c084fc']),
  jardim: poeira(['#7dd3fc', '#bae6fd', '#67e8f9', '#c4b5fd', '#f0abfc', '#fde68a', '#ffffff'], ['#ffffff', '#fde047']),
  montanha: espiral({ arms: ['#0f172a', '#1e293b', '#334155'], light: ['#1e3a5f', '#475569', '#64748b'], rim: ['#ffffff', '#bae6fd'], stars: ['#ffffff', '#e0f2fe'] }),
  castelo: espiral({ arms: ['#12061f', '#2a0a3a', '#3b0a2a'], light: ['#3b0764', '#581c87', '#7f1d1d'], rim: ['#f87171', '#c084fc'], stars: ['#fca5a5', '#e9d5ff'] }),
};

/** A entrada da região em que a pessoa está; com a campanha concluída, a padrão. */
export const entradaDe = (v: Pick<CampaignView, 'chapters' | 'current' | 'done'>): Entrada => (v.done ? portal : (ENTRADAS[v.chapters[v.current]?.id] ?? portal));
