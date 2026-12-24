/**
 * N16: módulo Tempo. Regras puras da previsão (Open-Meteo, grátis e sem chave), sem rede nem interface.
 * - A previsão vem pela localização do celular ou por uma cidade escolhida (Configurações › Ajustes dos módulos › Tempo).
 * - Aviso "Hoje vai chover" quando a chance de chuva passa de 60% no que resta do dia (uma vez por dia).
 * A busca na rede e o guardado no aparelho ficam em `tempoStore.ts`.
 */

export interface Place {
  name: string;
  /** Estado e país ("Pernambuco, Brasil"). */
  region: string;
  lat: number;
  lon: number;
}

export interface WeatherSettings {
  /** De onde vem a previsão: localização do celular, cidade escolhida ou ainda nada. */
  mode: 'local' | 'cidade' | null;
  city: Place | null;
}

export const DEFAULT_WEATHER: WeatherSettings = { mode: null, city: null };

export interface Hour {
  /** "2026-12-15T15:00" (hora do lugar). */
  t: string;
  temp: number;
  /** Chance de chuva (0–100). */
  pop: number;
  code: number;
}

export interface Day {
  date: string;
  max: number;
  min: number;
  code: number;
  pop: number;
}

export interface Forecast {
  /** Quando foi buscada (ISO). */
  at: string;
  lat: number;
  lon: number;
  temp: number;
  feels: number;
  code: number;
  isDay: boolean;
  hours: Hour[];
  days: Day[];
}

/** Chance de chuva a partir da qual o dia "vai chover". */
export const RAIN_PCT = 60;
/** De quanto em quanto tempo a previsão é buscada de novo. */
export const FRESH_MIN = 30;

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const round = (v: unknown) => Math.round(num(v));

export function normalizeWeather(raw: unknown): WeatherSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_WEATHER };
  const o = raw as Record<string, unknown>;
  const c = o.city as Record<string, unknown> | null | undefined;
  const city =
    c && typeof c === 'object' && typeof c.name === 'string' && typeof c.lat === 'number' && typeof c.lon === 'number'
      ? { name: c.name, region: typeof c.region === 'string' ? c.region : '', lat: c.lat, lon: c.lon }
      : null;
  const mode = o.mode === 'local' ? 'local' : o.mode === 'cidade' && city ? 'cidade' : null;
  return { mode, city };
}

/** Endereço da previsão (8 dias: hoje + 7). */
export function forecastUrl(lat: number, lon: number): string {
  const q = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    current: 'temperature_2m,apparent_temperature,weather_code,is_day',
    hourly: 'temperature_2m,precipitation_probability,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '8',
  });
  return `https://api.open-meteo.com/v1/forecast?${q}`;
}

export function geocodeUrl(name: string): string {
  const q = new URLSearchParams({ name: name.trim(), count: '8', language: 'pt', format: 'json' });
  return `https://geocoding-api.open-meteo.com/v1/search?${q}`;
}

/** Resposta da busca de cidades → lista de lugares. */
export function parsePlaces(json: unknown): Place[] {
  const res = (json as { results?: unknown[] } | null)?.results;
  if (!Array.isArray(res)) return [];
  return res.flatMap((r) => {
    const o = r as Record<string, unknown>;
    if (typeof o.name !== 'string' || typeof o.latitude !== 'number' || typeof o.longitude !== 'number') return [];
    const region = [o.admin1, o.country].filter((x): x is string => typeof x === 'string' && x.length > 0).join(', ');
    return [{ name: o.name, region, lat: o.latitude, lon: o.longitude }];
  });
}

/** Resposta da previsão → `Forecast`. Sem dados mínimos, nulo. */
export function parseForecast(json: unknown, at: string): Forecast | null {
  const j = json as Record<string, Record<string, unknown> | number> | null;
  if (!j || typeof j !== 'object') return null;
  const cur = j.current as Record<string, unknown> | undefined;
  const h = j.hourly as Record<string, unknown[]> | undefined;
  const d = j.daily as Record<string, unknown[]> | undefined;
  if (!cur || !h || !d || !Array.isArray(h.time) || !Array.isArray(d.time)) return null;
  const hours: Hour[] = h.time.map((t, i) => ({
    t: String(t),
    temp: round(h.temperature_2m?.[i]),
    pop: round(h.precipitation_probability?.[i]),
    code: num(h.weather_code?.[i]),
  }));
  const days: Day[] = d.time.map((t, i) => ({
    date: String(t),
    max: round(d.temperature_2m_max?.[i]),
    min: round(d.temperature_2m_min?.[i]),
    code: num(d.weather_code?.[i]),
    pop: round(d.precipitation_probability_max?.[i]),
  }));
  return {
    at,
    lat: num(j.latitude),
    lon: num(j.longitude),
    temp: round(cur.temperature_2m),
    feels: round(cur.apparent_temperature),
    code: num(cur.weather_code),
    isDay: cur.is_day !== 0,
    hours,
    days,
  };
}

export type Sky = 'sol' | 'lua' | 'parcial' | 'nublado' | 'neblina' | 'garoa' | 'chuva' | 'tempestade' | 'neve';

/** Código do tempo (WMO) → nome e desenho. */
export function describe(code: number, isDay = true): { label: string; word: string; sky: Sky } {
  if (code === 0) return { label: isDay ? 'Céu limpo' : 'Noite limpa', word: isDay ? 'sol' : 'limpo', sky: isDay ? 'sol' : 'lua' };
  if (code === 1) return { label: 'Poucas nuvens', word: 'sol', sky: isDay ? 'parcial' : 'lua' };
  if (code === 2) return { label: 'Sol e nuvens', word: 'sol e nuvens', sky: 'parcial' };
  if (code === 3) return { label: 'Nublado', word: 'nublado', sky: 'nublado' };
  if (code === 45 || code === 48) return { label: 'Neblina', word: 'neblina', sky: 'neblina' };
  if (code >= 51 && code <= 57) return { label: 'Garoa', word: 'garoa', sky: 'garoa' };
  if (code === 61 || code === 80) return { label: 'Chuva fraca', word: 'chuva', sky: 'chuva' };
  if (code === 65 || code === 82) return { label: 'Chuva forte', word: 'chuva forte', sky: 'chuva' };
  if ((code >= 61 && code <= 67) || code === 81) return { label: 'Chuva', word: 'chuva', sky: 'chuva' };
  if (code >= 71 && code <= 77) return { label: 'Neve', word: 'neve', sky: 'neve' };
  if (code === 85 || code === 86) return { label: 'Neve', word: 'neve', sky: 'neve' };
  if (code >= 95) return { label: 'Tempestade', word: 'tempestade', sky: 'tempestade' };
  return { label: 'Sol e nuvens', word: 'sol e nuvens', sky: 'parcial' };
}

const pad = (n: number) => String(n).padStart(2, '0');
/** "2026-12-15T15" da hora cheia de agora (hora do aparelho). */
export const hourKey = (now: Date) => `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}`;
const hourOf = (t: string) => Number(t.slice(11, 13));
export const hourLabel = (t: string) => `${hourOf(t)}h`;

/** Precisa buscar de novo? (Sem previsão, de outro lugar ou com mais de 30 min.) */
export function isStale(fc: Forecast | null, now: Date, lat?: number, lon?: number): boolean {
  if (!fc) return true;
  if (lat !== undefined && lon !== undefined && (Math.abs(fc.lat - lat) > 0.05 || Math.abs(fc.lon - lon) > 0.05)) return true;
  return now.getTime() - new Date(fc.at).getTime() > FRESH_MIN * 60_000;
}

/** A hora de agora e as seguintes de hoje. */
function hoursLeftToday(fc: Forecast, now: Date): Hour[] {
  const k = hourKey(now);
  const day = k.slice(0, 10);
  return fc.hours.filter((h) => h.t.slice(0, 10) === day && h.t.slice(0, 13) >= k);
}

/** Hora de agora (ou a mais perto) para mostrar "Agora". */
export function hourNow(fc: Forecast, now: Date): Hour | null {
  const k = hourKey(now);
  return fc.hours.find((h) => h.t.slice(0, 13) === k) ?? null;
}

/** "Agora" e as próximas horas de 3 em 3 (como na prévia: Agora · 12h · 15h · 18h · 21h · 0h). */
export function nextHours(fc: Forecast, now: Date, n = 6, step = 3): { label: string; h: Hour }[] {
  const k = hourKey(now);
  const out: { label: string; h: Hour }[] = [];
  const first = hourNow(fc, now);
  if (first) out.push({ label: 'Agora', h: { ...first, temp: fc.temp } });
  for (const h of fc.hours) {
    if (out.length >= n) break;
    if (h.t.slice(0, 13) <= k || hourOf(h.t) % step !== 0) continue;
    out.push({ label: hourLabel(h.t), h });
  }
  return out;
}

/** As próximas 24 horas, de hora em hora (tela do Tempo). */
export function dayHours(fc: Forecast, now: Date, n = 24): Hour[] {
  const k = hourKey(now);
  return fc.hours.filter((h) => h.t.slice(0, 13) >= k).slice(0, n);
}

/** Hoje (máxima e mínima). */
export function today(fc: Forecast, todayISO: string): Day | null {
  return fc.days.find((d) => d.date === todayISO) ?? null;
}

/** Os próximos dias, a partir de amanhã. */
export function nextDays(fc: Forecast, todayISO: string, n = 4): Day[] {
  return fc.days.filter((d) => d.date > todayISO).slice(0, n);
}

export type Period = 'manhã' | 'tarde' | 'noite';
export const periodOf = (hour: number): Period => (hour >= 5 && hour < 12 ? 'manhã' : hour >= 12 && hour < 18 ? 'tarde' : 'noite');
const PERIOD_TEXT: Record<Period, string> = { manhã: 'de manhã', tarde: 'à tarde', noite: 'à noite' };

export interface Rain {
  /** Primeira e última hora com chuva (a última é a hora em que acaba). */
  from: number;
  to: number;
  pct: number;
  periods: Period[];
  /** Já está chovendo (ou deve chover nesta hora). */
  now: boolean;
}

/** Vai chover no que resta de hoje? (Chance de 60% ou mais em alguma hora.) */
export function rainToday(fc: Forecast | null, now: Date): Rain | null {
  if (!fc) return null;
  const left = hoursLeftToday(fc, now);
  const wet = left.filter((h) => h.pop >= RAIN_PCT);
  if (!wet.length) return null;
  const order: Period[] = ['manhã', 'tarde', 'noite'];
  const periods = order.filter((p) => wet.some((h) => periodOf(hourOf(h.t)) === p));
  return {
    from: hourOf(wet[0].t),
    to: hourOf(wet[wet.length - 1].t) + 1,
    pct: Math.max(...wet.map((h) => h.pop)),
    periods,
    now: wet[0].t.slice(0, 13) === hourKey(now),
  };
}

/** "à tarde", "de manhã e à tarde", "o dia todo". */
export function periodText(r: Rain): string {
  if (r.periods.length === 3) return 'o dia todo';
  return r.periods.map((p) => PERIOD_TEXT[p]).join(' e ');
}

/** Linha curta (widget P): "Chuva às 15h" ou "Chuva agora". */
export function rainShort(r: Rain): string {
  return r.now ? 'Chuva agora' : `Chuva às ${r.from}h`;
}

/** Linha do widget M: "Hoje vai chover à tarde". */
export function rainLine(r: Rain): string {
  return `Hoje vai chover ${periodText(r)}`;
}

/**
 * 4E: compromissos de hoje, com hora e que ainda não passaram, no mesmo período da chuva (manhã, tarde ou noite), por hora.
 * A madrugada também é "noite", mas não é a mesma noite: a das 2h não cita a chuva das 20h, nem o contrário.
 */
export function eventsInRain<E extends { date: string; time: string }>(events: E[], r: Rain, todayISO: string, now: Date): E[] {
  const hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  return events
    .filter((e) => {
      if (e.date !== todayISO || !e.time || e.time < hm) return false;
      const h = Number(e.time.slice(0, 2));
      return r.periods.includes(periodOf(h)) && (h < 5 ? r.from < 5 : r.to > 5);
    })
    .sort((a, b) => a.time.localeCompare(b.time));
}

/**
 * Texto do aviso: "Chuva das 15h às 19h (80%). Leve guarda-chuva."
 * Com compromisso no período (4E): "… (80%). Você tem Dentista às 16:30: leve guarda-chuva."
 */
export function rainDetail(r: Rain, events: { title: string; time: string }[] = []): string {
  const end = r.to % 24;
  const span = r.to - r.from <= 1 ? `Chuva por volta das ${r.from}h` : r.now ? `Chuva agora, até as ${end}h` : `Chuva das ${r.from}h às ${end}h`;
  const [e, ...rest] = events;
  const more = rest.length ? ` e mais ${rest.length}` : '';
  return `${span} (${r.pct}%). ${e ? `Você tem ${e.title} às ${e.time}${more}: leve guarda-chuva.` : 'Leve guarda-chuva.'}`;
}

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
/** "Qua" do dia "2026-12-16". */
export function weekdayShort(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return WEEK[new Date(y, m - 1, d).getDay()];
}
/** Hora de dia (6h às 17h) ou de noite, para o desenho e o fundo do widget. */
export const hourIsDay = (t: string) => hourOf(t) >= 6 && hourOf(t) < 18;
/** Nome curto do dia no widget: "Hoje" ou "Qui". */
export const dayShort = (iso: string, todayISO: string) => (iso === todayISO ? 'Hoje' : weekdayShort(iso));
/** "16/12". */
export const dm = (iso: string) => `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;

/** Nome do lugar: a cidade escolhida ou "Sua localização". */
export function placeName(ws: WeatherSettings): string {
  return ws.mode === 'cidade' && ws.city ? ws.city.name : 'Sua localização';
}
