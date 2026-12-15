/**
 * N16: busca a previsão no Open-Meteo e guarda a última no aparelho (localStorage), para funcionar sem internet.
 * Uma busca só por vez; widget, tela e sino usam a mesma previsão (`useWeather`).
 * A localização do celular fica só neste aparelho (não vai para o backup nem para a nuvem).
 */
import { useEffect, useSyncExternalStore } from 'react';
import { forecastUrl, geocodeUrl, isStale, parseForecast, parsePlaces, type Forecast, type Place, type WeatherSettings } from './tempo';

const KEY = 'cp-tempo';
const HERE = 'cp-tempo-aqui';

export interface WeatherState {
  fc: Forecast | null;
  loading: boolean;
  /** 'sem-local' = sem permissão de localização; 'rede' = não deu para buscar. */
  error: 'sem-local' | 'rede' | null;
}

function load<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* sem espaço: segue sem guardar */
  }
}

let state: WeatherState = { fc: load<Forecast>(KEY), loading: false, error: null };
const subs = new Set<() => void>();
const set = (next: Partial<WeatherState>) => {
  state = { ...state, ...next };
  subs.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => subs.delete(f);
};

/** Localização do celular (guardada por 30 min para não pedir toda hora). */
function here(fresh: boolean): Promise<{ lat: number; lon: number } | null> {
  const last = load<{ lat: number; lon: number; at: number }>(HERE);
  if (!fresh && last && Date.now() - last.at < 30 * 60_000) return Promise.resolve(last);
  if (!('geolocation' in navigator)) return Promise.resolve(last);
  return new Promise((ok) => {
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const v = { lat: p.coords.latitude, lon: p.coords.longitude, at: Date.now() };
        save(HERE, v);
        ok(v);
      },
      () => ok(null),
      { timeout: 10_000, maximumAge: 30 * 60_000 },
    );
  });
}

let busy: Promise<void> | null = null;

/** Busca a previsão se precisar (ou sempre, com `force`). */
export function refreshWeather(ws: WeatherSettings, force = false): Promise<void> {
  if (!ws.mode) return Promise.resolve();
  if (busy) return busy;
  busy = (async () => {
    try {
      const at = ws.mode === 'cidade' && ws.city ? { lat: ws.city.lat, lon: ws.city.lon } : await here(force);
      if (!at) {
        set({ error: 'sem-local' });
        return;
      }
      if (!force && !isStale(state.fc, new Date(), at.lat, at.lon)) return;
      set({ loading: true });
      const res = await fetch(forecastUrl(at.lat, at.lon));
      const fc = res.ok ? parseForecast(await res.json(), new Date().toISOString()) : null;
      if (!fc) throw new Error('previsão');
      save(KEY, fc);
      set({ fc, loading: false, error: null });
    } catch {
      set({ loading: false, error: 'rede' });
    } finally {
      busy = null;
    }
  })();
  return busy;
}

/** Previsão guardada e situação da busca; busca de novo quando passa de 30 min (e ao voltar para o app). */
export function useWeather(ws: WeatherSettings): WeatherState {
  const s = useSyncExternalStore(subscribe, () => state);
  const key = ws.mode === 'cidade' ? `${ws.city?.lat},${ws.city?.lon}` : ws.mode ?? '';
  useEffect(() => {
    if (!ws.mode) return;
    void refreshWeather(ws);
    const again = () => document.visibilityState === 'visible' && void refreshWeather(ws);
    const t = window.setInterval(again, 5 * 60_000);
    document.addEventListener('visibilitychange', again);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', again);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ws.mode ? s : { fc: null, loading: false, error: null };
}

/** Trocou de cidade (ou de modo): esquece a previsão do lugar antigo. */
export function forgetWeather() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada */
  }
  set({ fc: null, error: null });
}

/** Busca de cidades pelo nome. */
export async function searchPlaces(name: string): Promise<Place[]> {
  if (name.trim().length < 2) return [];
  const res = await fetch(geocodeUrl(name));
  if (!res.ok) throw new Error('busca');
  return parsePlaces(await res.json());
}

/** Pede a localização agora (ao escolher "Usar minha localização"). */
export async function askLocation(): Promise<boolean> {
  return (await here(true)) !== null;
}
