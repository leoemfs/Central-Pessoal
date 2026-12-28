/**
 * Contas do Piano do pet (N2.28, 28/12), sem nada de tela: teclas descem em 4 colunas e cada toque certo é uma nota.
 * A altura é contada em teclas ("linhas"): nota comprida deixa linhas vazias depois dela, e é isso que dá o ritmo.
 * O tempo é em segundos, igual em qualquer aparelho. `rand` é o sorteio (0 a 1), trocado nos testes.
 */
import type { Rand } from './arcade.ts';
import { noteNumber } from './som.ts';

export const LANES = 4;
/** Erros que não acabam a partida. */
export const PIANO_CHANCES = 1;
/** Depois de um erro, os toques seguintes não contam por este tempo (o dedo ainda vinha no embalo). */
export const PIANO_LOCK = 0.7;

export interface Note {
  /** Notas que tocam juntas (a da melodia e, às vezes, uma grave). */
  notes: number[];
  /** Quantas linhas ela ocupa. */
  beats: number;
  /** Nota que sai sozinha meia linha antes da próxima tecla (os trechos rápidos da Ode). */
  tail: number | null;
}
export type SongId = 'brilha' | 'ode' | 'elise';
export interface Song {
  id: SongId;
  name: string;
  by: string;
  /** Linhas por segundo no começo. */
  speed: number;
  notes: Note[];
  /** Linha em que cada tecla começa, e o total de linhas da música. */
  rows: number[];
  length: number;
}

/** "C4+C3:2~D4" = dó com dó grave, 2 linhas, e um ré sozinho no fim. */
function song(id: SongId, name: string, by: string, speed: number, text: string): Song {
  const notes = text.trim().split(/\s+/).map((w): Note => {
    const [head, tail] = w.split('~');
    const [chord, beats] = head.split(':');
    return { notes: chord.split('+').map(noteNumber), beats: Number(beats ?? 1), tail: tail ? noteNumber(tail) : null };
  });
  let at = 0;
  const rows = notes.map((n) => (at += n.beats) - n.beats);
  return { id, name, by, speed, notes, rows, length: at };
}

const ODE = 'E4+C3 E4 F4+G3 G4 G4+C3 F4 E4+G3 D4 C4+C3 C4 D4+G3 E4';
const ELISE = 'E5 D#5 E5 B4 D5 C5 A4+A2 E3 A3 C4 E4 A4 B4+E2 E3 G#3 E4';
/** Domínio público. Na Für Elise, a mão esquerda entra nas teclas, como no piano. */
export const SONGS: Song[] = [
  song('brilha', 'Brilha, brilha, estrelinha', 'Canção popular', 2, `
    C4+C3 C4 G4+E3 G4 A4+F3 A4 G4+E3:2 F4+D3 F4 E4+C3 E4 D4+G3 D4 C4+C3:2
    G4+E3 G4 F4+D3 F4 E4+C3 E4 D4+G3:2 G4+E3 G4 F4+D3 F4 E4+C3 E4 D4+G3:2
    C4+C3 C4 G4+E3 G4 A4+F3 A4 G4+E3:2 F4+D3 F4 E4+C3 E4 D4+G3 D4 C4+C3:2`),
  song('ode', 'Ode à Alegria', 'Beethoven', 2.2, `
    ${ODE} E4+C3:2~D4 D4+G3:2 ${ODE} D4+G3:2~C4 C4+C3:2
    D4+G3 D4 E4+C3 C4 D4+G3 E4~F4 E4+C3 C4 D4+G3 E4~F4 E4 D4 C4+A2 D4+D3 G3+G2:2
    ${ODE} D4+G3:2~C4 C4+C3:2`),
  song('elise', 'Für Elise', 'Beethoven', 2.8, `
    E5 D#5 ${ELISE} G#4 B4 C5+A2 E3 A3 E4 ${ELISE.replace('E5 D#5', 'E5 D#5 E5 D#5')} C5 B4
    A4+A2 E3 A3 B4 C5 D5 E5+C3 G3 C4 G4 F5 E5 D5+G2 G3 B3 F4 E5 D5 C5+A2 E3 A3 E4 D5 C5
    B4+E2 E3 E4 D#5 E5 D#5 ${ELISE} C5 B4 A4+A2:3`),
];
export const songById = (id: SongId) => SONGS.find((s) => s.id === id)!;

export interface Piano {
  song: Song;
  /** Coluna de cada tecla já sorteada. */
  lanes: number[];
  /** Próxima tecla (é também quantas já foram tocadas: os pontos). */
  at: number;
  /** Quantas linhas o piano já desceu. */
  pos: number;
  /** Parado à espera do toque: no começo e depois de um erro. */
  wait: boolean;
  lock: number;
  misses: number;
  /** Erros na volta atual da música, e quantas voltas saíram sem nenhum. */
  lapMisses: number;
  clean: number;
}

export const newPiano = (id: SongId): Piano => ({ song: songById(id), lanes: [], at: 0, pos: -1, wait: true, lock: 0, misses: 0, lapMisses: 0, clean: 0 });

/** Coluna da tecla `n` (a mesma nunca vem 3 vezes seguidas). */
export function pianoLane(s: Piano, n: number, rand: Rand = Math.random): number {
  while (s.lanes.length <= n) {
    const k = s.lanes.length;
    const stop = k > 1 && s.lanes[k - 1] === s.lanes[k - 2] ? s.lanes[k - 1] : -1;
    const free = Array.from({ length: LANES }, (_, i) => i).filter((i) => i !== stop);
    s.lanes.push(free[Math.min(free.length - 1, Math.floor(rand() * free.length))]);
  }
  return s.lanes[n];
}
export const pianoNote = (s: Piano, n: number) => s.song.notes[n % s.song.notes.length];
/** Linha da tecla `n`, contando as voltas da música. */
export const pianoRow = (s: Piano, n: number) => Math.floor(n / s.song.notes.length) * s.song.length + s.song.rows[n % s.song.notes.length];

/** Linhas por segundo: acelera um pouco a cada tecla e mais um tanto a cada volta da música. */
export function pianoSpeed(s: Piano, n = s.at) {
  return Math.min(7, s.song.speed + n * 0.012 + Math.floor(n / s.song.notes.length) * 0.3);
}

export type PianoTap = 'certo' | 'musica' | 'errou' | 'fim' | null;

function miss(s: Piano): PianoTap {
  s.lapMisses++;
  s.wait = true;
  s.lock = PIANO_LOCK;
  return ++s.misses > PIANO_CHANCES ? 'fim' : 'errou';
}

/** Passa o tempo. Tecla que sai por baixo sem toque é erro; parado, o piano volta para a tecla da vez aparecer. */
export function pianoStep(s: Piano, dt: number): PianoTap {
  s.lock = Math.max(0, s.lock - dt);
  if (s.wait) {
    const goal = pianoRow(s, s.at) - 1;
    if (s.pos > goal) s.pos = goal + (s.pos - goal) * Math.exp(-14 * dt);
    return null;
  }
  s.pos += pianoSpeed(s) * dt;
  return s.pos > pianoRow(s, s.at) + 1 ? miss(s) : null;
}

/** Toque numa coluna; `view` = quantas linhas aparecem na tela. `musica` = foi a última nota da volta. */
export function pianoTap(s: Piano, lane: number, view = Infinity): PianoTap {
  if (s.lock > 0 || pianoRow(s, s.at) - s.pos >= view) return null;
  if (pianoLane(s, s.at) !== lane) return miss(s);
  s.wait = false;
  if (++s.at % s.song.notes.length) return 'certo';
  if (!s.lapMisses) s.clean++;
  s.lapMisses = 0;
  return 'musica';
}
