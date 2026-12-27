/**
 * M56.1: regras das notas em áudio (Notas, Diário e páginas de notebook).
 * O arquivo fica à parte, como as fotos (`attachments.ts` e `files.ts`); os dados só têm a referência (`AudioRef`).
 * A referência mora sempre numa **lista**: é assim que `sync.ts` percebe o que foi excluído e apaga o arquivo nos dois lugares.
 */
import type { AudioRef } from './types.ts';

/** Limite de cada áudio (10 minutos), para não pesar no aparelho e no Drive. */
export const MAX_SECS = 600;
/** Quantos risquinhos o desenho da voz tem. */
export const WAVE = 40;
/** Voz fica clara com pouco: 10 minutos dão uns 2,5 MB. */
export const AUDIO_BITS = 32000;

/** "0:42", "10:00". */
export function clock(secs: number): string {
  const s = Number.isFinite(secs) && secs > 0 ? Math.floor(secs) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

const two = (n: number) => String(n).padStart(2, '0');
/** Título sugerido: "Áudio de 27/12, 14:32". */
export const audioTitle = (d: Date): string => `Áudio de ${two(d.getDate())}/${two(d.getMonth() + 1)}, ${two(d.getHours())}:${two(d.getMinutes())}`;

/** Volume medido durante a gravação (0 a 1) → desenho com `n` risquinhos de 0 a 100, o mais alto sempre 100. */
export function summarizeWave(levels: number[], n = WAVE): number[] {
  if (!levels.length) return [];
  const out = Array.from({ length: n }, (_, i) => {
    const from = Math.floor((i * levels.length) / n);
    const to = Math.max(from + 1, Math.floor(((i + 1) * levels.length) / n));
    return Math.max(...levels.slice(from, to));
  });
  const top = Math.max(...out);
  return top > 0 ? out.map((x) => Math.round((x / top) * 100)) : out.map(() => 0);
}

/** Formatos de gravação, na ordem de preferência (Chrome e Android; depois iPhone). */
const MIMES = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
export const pickMime = (ok: (m: string) => boolean): string => MIMES.find(ok) ?? '';
/** Sem o "codecs=": é assim que o arquivo é guardado e vai para o Drive. */
export const baseType = (m: string): string => (m.startsWith('audio/') ? m.split(';')[0].trim() : 'audio/webm');

export const SPEEDS = [1, 1.5, 2];
export const nextSpeed = (v: number): number => SPEEDS[(SPEEDS.indexOf(v) + 1) % SPEEDS.length];
export const speedLabel = (v: number): string => `${String(v).replace('.', ',')}x`;

/** Áudios vindos de dados antigos, backup ou nuvem. */
export function normalizeAudios(raw: unknown): AudioRef[] {
  const seen = new Set<string>();
  const out: AudioRef[] = [];
  for (const x of Array.isArray(raw) ? raw : []) {
    const r = (typeof x === 'object' && x !== null ? x : {}) as Record<string, unknown>;
    if (typeof r.id !== 'string' || !r.id || seen.has(r.id)) continue;
    seen.add(r.id);
    const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : 0);
    out.push({
      id: r.id,
      name: typeof r.name === 'string' ? r.name : '',
      type: baseType(typeof r.type === 'string' ? r.type : ''),
      size: num(r.size),
      secs: num(r.secs),
      wave: Array.isArray(r.wave) ? r.wave.slice(0, WAVE).map((v) => Math.min(100, Math.round(num(v)))) : [],
    });
  }
  return out;
}
