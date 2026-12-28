/**
 * Músicas de fundo dos mini games (N2.29 parte 2, 28/12), compostas para o app: curtas, baixinhas e que se repetem.
 * Escrita: "C5" = uma colcheia, "C5:2" = duas, "C3+E3:2" = notas juntas, "-" = silêncio; `|` separa os compassos.
 * A cada volta completa, a última passada vem só com o acompanhamento, para não cansar.
 */
import type { GameId } from './games.ts';
import { noteNumber, type Step, type Tune, type Voice } from './som.ts';

/** Siga o brilho e Piano já são a própria música; o Respira tem o som da respiração (`breathe`). */
export type TuneId = Exclude<GameId, 'brilho' | 'piano' | 'respira'>;
type Part = [voice: Voice, level: number, text: string];

function read([voice, level, text]: Part, bar: number): { steps: Step[]; length: number } {
  const steps: Step[] = [];
  let at = 0;
  for (const part of text.split('|')) {
    const from = at;
    for (const word of part.trim().split(/\s+/)) {
      const [notes, beats] = word.split(':');
      if (notes !== '-') steps.push({ at, notes: notes.split('+').map(noteNumber), voice, level });
      at += Number(beats ?? 1);
    }
    if (at - from !== bar) throw new Error(`Compasso com ${at - from} em vez de ${bar}: ${part.trim()}`);
  }
  return { steps, length: at };
}

/** `bpm` = semínimas por minuto; `bar` = colcheias por compasso; `passes` = passadas por volta (a última sem a melodia). */
function tune(bpm: number, bar: number, passes: number, melody: Part, ...back: Part[]): Tune {
  const lead = read(melody, bar);
  const steps: Step[] = [];
  for (const b of back) if (read(b, bar).length !== lead.length) throw new Error('Acompanhamento de outro tamanho');
  for (let p = 0; p < passes; p++) for (const { steps: s } of [...back.map((b) => read(b, bar)), ...(p < passes - 1 ? [lead] : [])]) steps.push(...s.map((x) => ({ ...x, at: x.at + p * lead.length })));
  return { beat: 30 / bpm, length: lead.length * passes, steps: steps.sort((a, b) => a.at - b.at) };
}

export const TUNES: Record<TuneId, Tune> = {
  // Animada, no passo da corrida.
  corrida: tune(132, 8, 3,
    ['leve', 0.42, 'E5 G5 - G5 A5 G5 E5 C5 | D5 F5 - F5 A5 G5:2 F5 | E5 G5 - C6 B5 A5 G5 E5 | D5 E5 F5 D5 C5:2 -:2 | A4 C5 - C5 E5 D5 C5 A4 | G4 C5 - E5 G5 E5:2 - | F5 E5 D5 C5 D5 E5 F5 A5 | G5:2 B4 D5 C5:2 -:2'],
    ['baixo', 0.4, 'C3:2 G3:2 C3:2 G3:2 | D3:2 A3:2 F3:2 A3:2 | C3:2 G3:2 A2:2 E3:2 | G2:2 G3:2 C3:2 G3:2 | A2:2 E3:2 A2:2 E3:2 | C3:2 G3:2 C3:2 G3:2 | D3:2 A3:2 D3:2 A3:2 | G2:2 G3:2 C3:2 C3:2'],
    ['ping', 0.16, '- E4 - E4 - E4 - E4 | - F4 - F4 - F4 - F4 | - E4 - E4 - C4 - C4 | - F4 - F4 - E4 - E4 | - C4 - C4 - C4 - C4 | - E4 - E4 - E4 - E4 | - F4 - F4 - F4 - F4 | - F4 - F4 - E4 -:2']),
  // Leve e saltitante, em três tempos.
  pulo: tune(138, 6, 3,
    ['ping', 0.5, 'A4:2 C5:2 F5:2 | E5:2 C5:2 -:2 | D5:2 F5:2 A#5:2 | G5:4 -:2 | A#5 A5 F5:2 D5:2 | C5:2 F5:2 A5:2 | G5:2 E5:2 C5:2 | F5:4 -:2'],
    ['baixo', 0.36, 'F3:2 -:4 | C3:2 -:4 | A#2:2 -:4 | C3:2 -:4 | A#2:2 -:4 | F3:2 -:4 | C3:2 -:4 | F3:2 -:4'],
    ['ping', 0.17, '-:2 A3+C4:2 A3+C4:2 | -:2 G3+E4:2 G3+E4:2 | -:2 A#3+D4:2 A#3+D4:2 | -:2 G3+E4:2 G3+E4:2 | -:2 A#3+D4:2 A#3+D4:2 | -:2 A3+C4:2 A3+C4:2 | -:2 G3+E4:2 G3+E4:2 | -:2 A3+C4:2 A3+C4:2']),
  // Alegre; acelera com o jogo (o ritmo vem da tela).
  chuva: tune(116, 8, 3,
    ['leve', 0.42, 'D5 B4 D5 G5:2 F#5 E5 D5 | E5 C5 E5 G5:2 E5 D5 C5 | B4 D5 G5 B5 A5 G5 F#5 E5 | D5:2 F#5:2 A5:2 -:2 | G5 F#5 E5 D5 C5 E5 G5:2 | F#5 E5 D5 B4 D5 F#5 B5:2 | C5 E5 A5 G5 F#5 E5 D5 C5 | B4:2 A4 F#4 G4:2 -:2'],
    ['baixo', 0.36, 'G2:2 D3:2 B2:2 D3:2 | C3:2 G3:2 E3:2 G3:2 | G2:2 D3:2 E3:2 B2:2 | D3:2 A3:2 F#3:2 A3:2 | C3:2 G3:2 E3:2 G3:2 | B2:2 F#3:2 D3:2 F#3:2 | A2:2 E3:2 D3:2 A3:2 | D3:2 D3:2 G2:4'],
    ['ping', 0.15, '-:2 G4:2 -:2 G4:2 | -:2 G4:2 -:2 G4:2 | -:2 G4:2 -:2 G4:2 | -:2 A4:2 -:2 A4:2 | -:2 G4:2 -:2 G4:2 | -:2 F#4:2 -:2 F#4:2 | -:2 A4:2 -:2 A4:2 | -:2 F#4:2 G4:4']),
  // Travessa, na ponta dos pés.
  ratinho: tune(120, 8, 3,
    ['ping', 0.5, 'A4 - C5 - E5 - D#5 E5 | C5 - A4 - -:2 E4 G#4 | A4 - C5 - E5 - F5 E5 | D#5 - E5 - -:4 | D5 - F5 - A5 - G#5 A5 | F5 - D5 - -:2 A4 C5 | B4 - D5 - F5 E5 D5 B4 | A4 - E4 - A4 -:3'],
    ['baixo', 0.38, 'A2:2 E3:2 A2:2 E3:2 | A2:2 E3:2 E2:2 E3:2 | A2:2 E3:2 A2:2 E3:2 | B2:2 E3:2 E2:4 | D3:2 A3:2 D3:2 A3:2 | D3:2 A3:2 F3:2 A3:2 | E3:2 B2:2 G#2:2 E2:2 | A2:2 E2:2 A2:4']),
  // Misteriosa e calma.
  memoria: tune(84, 8, 3,
    ['sino', 0.4, 'B5:4 G5:4 | E5:6 F#5:2 | G5:4 E5:4 | D#5:8 | B5:4 C6:4 | G5:6 E5:2 | C6:4 A5:4 | F#5:4 B5:4'],
    ['piano', 0.2, 'E3 B3 E4 G4 B4 G4 E4 B3 | C3 G3 C4 E4 G4 E4 C4 G3 | A2 E3 A3 C4 E4 C4 A3 E3 | B2 F#3 B3 D#4 F#4 D#4 B3 F#3 | E3 B3 E4 G4 A4 G4 E4 B3 | C3 G3 C4 E4 G4 E4 C4 G3 | A2 E3 A3 C4 E4 C4 A3 E3 | B2 F#3 B3 D#4 F#4 D#4 B3 F#3']),
  // Tranquila, de fim de tarde.
  pescaria: tune(76, 8, 3,
    ['leve', 0.42, 'F#5:3 E5 D5:4 | B4:3 D5 G5:4 | G5:3 F#5 E5:4 | E5:6 -:2 | A5:3 F#5 D5:4 | B4:3 D5 G5:4 | E5:3 F#5 G5:2 E5:2 | A4:6 -:2'],
    ['piano', 0.2, 'D3 A3 D4 F#4 A4 F#4 D4 A3 | G2 D3 G3 B3 D4 B3 G3 D3 | E3 B3 E4 G4 B4 G4 E4 B3 | A2 E3 A3 C#4 E4 C#4 A3 E3 | D3 A3 D4 F#4 A4 F#4 D4 A3 | G2 D3 G3 B3 D4 B3 G3 D3 | E3 B3 E4 G4 B4 G4 E4 B3 | A2 E3 A3 C#4 E4 C#4 A3 E3']),
  // Bem calma, para pensar.
  sudoku: tune(66, 8, 2,
    ['piano', 0.26, '-:2 G4:2 C5:2 E5:2 | E5:4 C5:4 | -:2 A4:2 C5:2 F5:2 | D5:4 B4:4 | -:2 E5:2 G5:2 E5:2 | C5:6 A4:2 | A4:2 C5:2 F5:2 A5:2 | G5:8'],
    ['piano', 0.2, 'C3:2 G3:2 E4:4 | A2:2 E3:2 C4:4 | F2:2 C3:2 A3:4 | G2:2 D3:2 B3:4 | C3:2 G3:2 E4:4 | A2:2 E3:2 C4:4 | F2:2 C3:2 A3:4 | G2:2 D3:2 B3:4']),
  // Calma, de caixinha de música.
  g2048: tune(96, 6, 2,
    ['sino', 0.36, 'D5 G5 B5 G5 D5 G5 | C5 E5 G5 E5 C5 E5 | B4 D5 G5 D5 B4 D5 | A4 D5 F#5 D5 A4:2 | B5:2 A5 G5 D5:2 | G5:2 E5:4 | D5:2 E5 F#5 A5:2 | G5:4 -:2'],
    ['piano', 0.2, 'G2:2 D3+B3:4 | C3:2 G3+E4:4 | G2:2 D3+B3:4 | D3:2 F#3+A3:4 | G2:2 D3+B3:4 | C3:2 G3+E4:4 | D3:2 F#3+A3:4 | G2:2 D3+B3:4']),
  // Brilhante, com sininhos.
  trio: tune(108, 8, 2,
    ['sino', 0.38, 'A5 - F#5 - D5 - E5 F#5 | G5:2 B5:2 A5:4 | E5 - C#5 - A4 - D5 E5 | F#5:6 -:2 | B5 - F#5 - D5 - A5 B5 | D6:2 B5:2 A5:4 | G5 F#5 E5 G5 E5 C#5 A4 C#5 | D5:6 -:2'],
    ['piano', 0.2, 'D3:2 A3:2 F#3:2 A3:2 | G2:2 D3:2 D3:2 F#3:2 | A2:2 E3:2 C#3:2 E3:2 | D3:2 A3:2 F#3:2 A3:2 | B2:2 F#3:2 D3:2 F#3:2 | G2:2 D3:2 D3:2 F#3:2 | E3:2 B3:2 A2:2 E3:2 | D3:2 A3:2 D3:4']),
};
/** Quanto a música da Chuva de petiscos acelera até o fim. */
export const RAIN_RATE = 0.3;
