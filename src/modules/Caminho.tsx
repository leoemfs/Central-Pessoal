import { useEffect, useRef, useState } from 'react';
import { addFix, drawRoute, GAP_MS, holdTrack, MAX_ACC, newTrack, startTrack, type Track, type WalkRoute } from '../gps';

export type GpsSignal = 'procurando' | 'bom' | 'fraco' | 'negado';

/** GPS da caminhada (M35.2): liga com `on`; só soma entre `start` e `hold`. */
export function useGps(on: boolean) {
  const [track, setTrack] = useState<Track>(newTrack);
  const now = useRef(track);
  const [last, setLast] = useState<{ acc: number; at: number } | null>(null);
  const [denied, setDenied] = useState(false);
  const put = (t: Track) => {
    now.current = t;
    setTrack(t);
  };
  useEffect(() => {
    if (!on) return;
    setDenied(false);
    setLast(null);
    if (!('geolocation' in navigator)) return setDenied(true);
    let id = 0;
    const watch = () => {
      navigator.geolocation.clearWatch(id);
      id = navigator.geolocation.watchPosition(
        ({ coords, timestamp }) => {
          setDenied(false);
          setLast({ acc: coords.accuracy, at: Date.now() });
          put(addFix(now.current, { lat: coords.latitude, lon: coords.longitude, acc: coords.accuracy, t: Math.min(timestamp, Date.now()) }));
        },
        (e) => e.code === e.PERMISSION_DENIED && setDenied(true),
        { enableHighAccuracy: true, maximumAge: 0 },
      );
    };
    /** Alguns celulares desligam o GPS ao apagar a tela: ao voltar, pede de novo. */
    const back = () => document.visibilityState === 'visible' && watch();
    watch();
    document.addEventListener('visibilitychange', back);
    return () => {
      navigator.geolocation.clearWatch(id);
      document.removeEventListener('visibilitychange', back);
    };
  }, [on]);
  const signal: GpsSignal = denied ? 'negado' : !last || Date.now() - last.at > GAP_MS ? 'procurando' : last.acc > MAX_ACC ? 'fraco' : 'bom';
  return {
    track,
    signal,
    start: () => put(startTrack(now.current, Date.now())),
    hold: () => put(holdTrack(now.current, Date.now())),
  };
}
export type Gps = ReturnType<typeof useGps>;

/** Desenho do caminho, sem mapa de fundo. Tracejado = sem sinal ou em pausa. */
export function RouteMap({ route }: { route: WalkRoute }) {
  const d = drawRoute(route, 300, 150);
  if (!d) return null;
  return (
    <div className="walk-route">
      <svg viewBox="0 0 300 150" role="img" aria-label="Desenho do caminho">
        {d.gaps.map((p, i) => (
          <polyline key={`g${i}`} className="gap" points={p} />
        ))}
        {d.lines.map((p, i) => (
          <polyline key={i} points={p} />
        ))}
        <circle className="start" cx={d.start[0]} cy={d.start[1]} r="5" />
        <circle className="end" cx={d.end[0]} cy={d.end[1]} r="5" />
      </svg>
      <p className="muted small">
        <i className="start" /> Início <i className="end" /> Fim{d.gaps.length > 0 && ' · Tracejado: sem sinal ou em pausa'}
      </p>
    </div>
  );
}
