/**
 * M56.1: notas em áudio (Notas, Diário e páginas de notebook). O arquivo fica no aparelho e no Drive, como as fotos
 * (`files.ts`, `attachments.ts`); os dados só guardam a referência (`AudioRef`). Regras puras, com testes.
 */
import type { AudioRef } from './types.ts';

/** Tamanho máximo de um áudio, em segundos. */
export const MAX_SECS = 10 * 60;
/** Barrinhas da onda guardadas com o áudio. */
export const BARS = 40;
/** Fala em Opus: 10 minutos dão uns 2,4 MB. */
export const BITRATE = 32000;
export const RATES = [1, 1.5, 2];

/** "0:07", "1:24", "10:00". */
export function relogio(secs: number): string {
  const s = Number.isFinite(secs) ? Math.max(0, Math.floor(secs)) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const nextRate = (r: number): number => RATES[(RATES.indexOf(r) + 1) % RATES.length];
/** "1x", "1,5x", "2x". */
export const rateLabel = (r: number): string => `${String(r).replace('.', ',')}x`;

const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const two = (n: number) => String(n).padStart(2, '0');
/** Título sugerido: "Áudio de domingo, 27/12, 21:14". */
export const audioName = (d: Date): string => `Áudio de ${DAYS[d.getDay()]}, ${two(d.getDate())}/${two(d.getMonth() + 1)}, ${two(d.getHours())}:${two(d.getMinutes())}`;

/**
 * Resume os volumes ouvidos (0 a 1) em `n` barrinhas de 0 a 9, um algarismo cada.
 * O ponto mais alto da gravação vira 9: fala baixinha também desenha uma onda.
 */
export function peaksOf(levels: number[], n = BARS): string {
  if (!levels.length) return '0'.repeat(n);
  const bars = Array.from({ length: n }, (_, i) => {
    const from = Math.floor((i * levels.length) / n);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / n));
    return Math.max(...levels.slice(from, to));
  });
  const top = Math.max(...bars);
  return bars.map((x) => (top > 0 ? Math.min(9, Math.round((x / top) * 9)) : 0)).join('');
}

/** Formato em que este navegador grava: webm no Android e no Chrome, mp4 no iPhone. '' = o que ele escolher. */
export const pickMime = (ok: (type: string) => boolean): string => ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find(ok) ?? '';

/** Áudios vindos de dados antigos, backup ou nuvem. */
export function normalizeAudios(raw: unknown): AudioRef[] {
  const seen = new Set<string>();
  const out: AudioRef[] = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const r = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id || seen.has(r.id)) continue;
    seen.add(r.id);
    const pos = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);
    out.push({
      id: r.id,
      name: typeof r.name === 'string' && r.name.trim() ? r.name : 'Áudio',
      type: typeof r.type === 'string' && r.type.startsWith('audio/') ? r.type : 'audio/webm',
      size: pos(r.size),
      secs: pos(r.secs),
      peaks: typeof r.peaks === 'string' && /^\d{1,200}$/.test(r.peaks) ? r.peaks : '',
    });
  }
  return out;
}

/** Duração somada, para a etiqueta da lista ("1:24"). '' = sem áudio. */
export const audioTime = (list?: AudioRef[]): string => (list?.length ? relogio(list.reduce((s, a) => s + a.secs, 0)) : '');
