/**
 * GPS da caminhada (M35.2): soma a distância, ignora pontos ruins, conta o tempo sem sinal e desenha o caminho.
 * Regras puras, sem tela. Tempos em milissegundos, distâncias em metros.
 */
export type LatLon = [number, number];
/** Caminho em pedaços: entre um pedaço e outro não houve sinal (ou a caminhada estava em pausa). */
export type WalkRoute = LatLon[][];
export interface Fix {
  lat: number;
  lon: number;
  /** Precisão em metros (quanto menor, melhor). */
  acc: number;
  t: number;
}
export interface Track {
  meters: number;
  pieces: WalkRoute;
  /** Tempo sem sinal, fora das pausas. */
  lost: number;
  /** Houve trecho medido em linha reta (o sinal sumiu num lugar e voltou em outro). */
  estimated: boolean;
  /** Último ponto que contou; null = o próximo ponto bom começa um pedaço novo. */
  last: LatLon | null;
  /** Último sinal bom (ou quando começou a contar). */
  seen: number;
  running: boolean;
}

/** Precisão pior que isto não conta. */
export const MAX_ACC = 30;
/** Mais rápido que isto (m/s, uns 29 km/h) é salto do GPS, não passo. */
const MAX_SPEED = 8;
/** Sem ponto bom por mais tempo que isto = trecho sem sinal. */
export const GAP_MS = 30_000;

export const newTrack = (): Track => ({ meters: 0, pieces: [], lost: 0, estimated: false, last: null, seen: 0, running: false });

/** Distância em metros entre dois pontos (Haversine). */
export function metersBetween(a: LatLon, b: LatLon): number {
  const r = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.min(1, Math.sqrt(h)));
}

const gapUntil = (tr: Track, t: number) => (t - tr.seen > GAP_MS ? t - tr.seen : 0);

/** Começa a contar (ou volta da pausa). O que andou em pausa não conta. */
export const startTrack = (tr: Track, t: number): Track => (tr.running ? tr : { ...tr, running: true, seen: t, last: null });

/** Pausa ou fim: fecha a conta do tempo sem sinal. */
export const holdTrack = (tr: Track, t: number): Track => (tr.running ? { ...tr, running: false, lost: tr.lost + gapUntil(tr, t), last: null } : tr);

export function addFix(tr: Track, f: Fix): Track {
  if (!tr.running || !(f.acc <= MAX_ACC) || f.t <= tr.seen) return tr;
  const p: LatLon = [f.lat, f.lon];
  const gap = gapUntil(tr, f.t);
  const lost = tr.lost + gap;
  if (!tr.last) return { ...tr, last: p, seen: f.t, lost, pieces: [...tr.pieces, [p]] };
  const d = metersBetween(tr.last, p);
  /** Parado, o GPS "treme" alguns metros: só conta quando passa disso. */
  const min = Math.max(5, f.acc / 2);
  if (d > 2 * min + (MAX_SPEED * (f.t - tr.seen)) / 1000) return tr;
  if (d < min) return { ...tr, seen: f.t, lost };
  const pieces = gap ? [...tr.pieces, [p]] : [...tr.pieces.slice(0, -1), [...tr.pieces[tr.pieces.length - 1], p]];
  return { ...tr, meters: tr.meters + d, pieces, last: p, seen: f.t, lost, estimated: tr.estimated || gap > 0 };
}

/** km com 2 casas; menos de 50 metros = sem distância. */
export const trackKm = (tr: Track): number | null => (tr.meters >= 50 ? Math.round(tr.meters / 10) / 100 : null);

// ---------- Guardar ----------

/** Tira os pontos que não mudam o desenho (Douglas-Peucker), com folga em metros. */
function thin(points: LatLon[], tol: number): LatLon[] {
  if (points.length < 3) return points;
  const k = Math.cos((points[0][0] * Math.PI) / 180);
  const xy = points.map(([la, lo]) => [lo * k * 111_195, la * 111_195]);
  const keep = new Set([0, points.length - 1]);
  const todo: [number, number][] = [[0, points.length - 1]];
  while (todo.length) {
    const [a, b] = todo.pop()!;
    const [ax, ay] = xy[a];
    const dx = xy[b][0] - ax;
    const dy = xy[b][1] - ay;
    const len = dx * dx + dy * dy;
    let far = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const u = len ? Math.max(0, Math.min(1, ((xy[i][0] - ax) * dx + (xy[i][1] - ay) * dy) / len)) : 0;
      const d = Math.hypot(xy[i][0] - ax - u * dx, xy[i][1] - ay - u * dy);
      if (d > far) [far, at] = [d, i];
    }
    if (far > tol) {
      keep.add(at);
      todo.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep.has(i));
}

/** Caminho leve para guardar: até uns 400 pontos, com precisão de 1 metro. */
export function slimRoute(route: WalkRoute): WalkRoute {
  let out = route;
  for (let tol = 4; tol <= 64; tol *= 2) {
    out = route.map((p) => thin(p, tol));
    if (out.reduce((n, p) => n + p.length, 0) <= 400) break;
  }
  const r5 = (n: number) => Math.round(n * 1e5) / 1e5;
  return out.map((p) => p.map(([la, lo]): LatLon => [r5(la), r5(lo)]));
}

/** Caminho vindo do backup: só pontos válidos; sem desenho possível → null. */
export function normalizeRoute(x: unknown): WalkRoute | null {
  if (!Array.isArray(x)) return null;
  const ok = (p: unknown): p is LatLon => Array.isArray(p) && p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180;
  const route = x.map((piece) => (Array.isArray(piece) ? piece.filter(ok) : [])).filter((p) => p.length);
  return route.reduce((n, p) => n + p.length, 0) > 1 ? route : null;
}

// ---------- Desenhar ----------

export interface RouteDrawing {
  lines: string[];
  gaps: string[];
  start: [number, number];
  end: [number, number];
}

/** O caminho dentro de um quadro de w × h, sem deformar (norte para cima). */
export function drawRoute(route: WalkRoute, w: number, h: number, pad = 14): RouteDrawing | null {
  const all = route.flat();
  if (all.length < 2) return null;
  const lat = all.map((p) => p[0]);
  const lon = all.map((p) => p[1]);
  const mid = [(Math.min(...lat) + Math.max(...lat)) / 2, (Math.min(...lon) + Math.max(...lon)) / 2];
  const k = Math.cos((mid[0] * Math.PI) / 180);
  /** Pelo menos uns 50 m no quadro, para um passeio curto não virar um rabisco enorme. */
  const spanX = Math.max((Math.max(...lon) - Math.min(...lon)) * k, 0.00045);
  const spanY = Math.max(Math.max(...lat) - Math.min(...lat), 0.00045);
  const s = Math.min((w - 2 * pad) / spanX, (h - 2 * pad) / spanY);
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const at = ([la, lo]: LatLon): [number, number] => [r1(w / 2 + (lo - mid[1]) * k * s), r1(h / 2 - (la - mid[0]) * s)];
  const text = (points: LatLon[]) => points.map((p) => at(p).join(',')).join(' ');
  return {
    lines: route.filter((p) => p.length > 1).map(text),
    gaps: route.slice(1).map((p, i) => text([route[i][route[i].length - 1], p[0]])),
    start: at(all[0]),
    end: at(all[all.length - 1]),
  };
}
