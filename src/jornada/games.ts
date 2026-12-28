/**
 * Mini games da Jornada (N2.16; fichas e limite na N2.18a, decidido em 16/11).
 * Os jogos dão FICHAS, uma moeda só deles, que servem apenas para o bichinho virtual. O ouro dos
 * hábitos não muda (o ouro que os jogos deram antes continua na carteira). Só os primeiros 30 minutos
 * de jogo de cada dia dão fichas; depois dá para continuar jogando, sem fichas, até o dia seguinte.
 */
import { bestTricks, petsWithTrick } from './amizade.ts';
import type { Rarity } from './catalog.ts';
import { MAX_FICHAS, POINTS_PER_FICHA, topTile, type Board } from './g2048.ts';
import type { GamesState, JourneyState } from './rules.ts';
import { TRIO_MOVES } from './trio.ts';

export type GameId = 'corrida' | 'respira' | 'memoria' | 'pescaria' | 'sudoku' | 'pulo' | 'chuva' | 'ratinho' | 'g2048' | 'brilho' | 'trio' | 'piano';
/** Jogos de uma sentada só (o 2048 fica guardado e continua outro dia: `keep2048` e `end2048`). */
export type QuickGame = Exclude<GameId, 'g2048'>;
import { sudokuStreak } from './sudoku.ts';
/** Minutos de jogo por dia que dão fichas. */
export const DAILY_MINUTES = 30;

export const GAMES: { id: GameId; name: string; text: string; ready: boolean }[] = [
  { id: 'corrida', name: 'Corrida do pet', text: 'Seu pet corre sozinho; toque para pular troncos e pedras.', ready: true },
  { id: 'respira', name: 'Respira com o pet', text: 'Acompanhe o pet na respiração 4-7-8. Conta como prática de Mente.', ready: true },
  { id: 'memoria', name: 'Memória do Arsenal', text: 'Vire as cartas e ache os 8 pares de itens em 60 s.', ready: true },
  { id: 'pescaria', name: 'Pescaria', text: 'Toque quando o ponteiro estiver no verde para fisgar o peixe.', ready: true },
  { id: 'pulo', name: 'Pulo nas nuvens', text: 'O pet pula sozinho; segure as setas para ir de plataforma em plataforma.', ready: true },
  { id: 'sudoku', name: 'Sudoku', text: 'Um desafio 6×6 por dia. Resolver dá +2 de Inteligência.', ready: true },
  { id: 'chuva', name: 'Chuva de petiscos', text: 'Arraste o pet: pegue os petiscos e desvie das pedras. 45 s.', ready: true },
  { id: 'ratinho', name: 'Pega o ratinho', text: 'Toque nos ratinhos que saem das tocas, não no ouriço. 40 s.', ready: true },
  { id: 'g2048', name: '2048', text: 'Deslize e junte peças iguais até chegar na coroa.', ready: true },
  { id: 'brilho', name: 'Siga o brilho', text: 'Os cristais acendem em ordem: repita a sequência.', ready: true },
  { id: 'trio', name: 'Trio de cristais', text: `Troque pedras de lugar e junte 3 iguais. ${TRIO_MOVES} jogadas.`, ready: true },
  { id: 'piano', name: 'Piano do pet', text: 'Toque nas teclas que descem e faça a música.', ready: true },
];

/** Segundos jogados no dia (todas as partidas, com ou sem fichas). */
export const playedToday = (state: JourneyState, today: string) => state.games.plays.filter((p) => p.day === today).reduce((a, p) => a + p.seconds, 0);

/** Minutos que ainda dão fichas hoje (0 a 30). */
export const minutesLeft = (state: JourneyState, today: string) => Math.max(0, Math.ceil((DAILY_MINUTES * 60 - playedToday(state, today)) / 60));

/**
 * Fichas da partida (1 a 5): Corrida pela distância; Respira, 2 ao completar; Memória pelos pontos
 * (10 por par + segundos que sobraram); Pescaria pelos pontos (comum 1, raro 3, dourado 6); Chuva e Ratinho pelos pontos.
 * Siga o brilho, Trio (N2.25 parte 2) e Piano (N2.28): 1 a cada tantos pontos, sem a primeira de graça.
 */
export const GLOWS_PER_FICHA = 2;
export const TRIO_PER_FICHA = 600;
export const KEYS_PER_FICHA = 25;
const PER_FICHA: Partial<Record<QuickGame, number>> = { brilho: GLOWS_PER_FICHA, trio: TRIO_PER_FICHA, piano: KEYS_PER_FICHA };
export function fichasFor(game: QuickGame, score: number): number {
  if (score <= 0) return 0;
  if (game === 'respira') return 2;
  const each = PER_FICHA[game];
  if (each) return Math.min(5, Math.floor(score / each));
  const per = game === 'memoria' ? 25 : game === 'pescaria' ? 5 : game === 'sudoku' ? 10 : game === 'pulo' ? 100 : game === 'chuva' ? 12 : game === 'ratinho' ? 10 : 150;
  return Math.max(1, Math.min(5, 1 + Math.floor(score / per)));
}

/** Quantas partidas a lista guarda. */
const KEEP_PLAYS = 600;
export const sumFichas = (plays: GamesState['plays']) => plays.reduce((a, p) => a + p.fichas, 0);

/**
 * Troca a lista de partidas. As antigas que não cabem saem, mas fica o que elas valem: as fichas, em `fichasBefore`
 * (C38), e os segundos do dia mais jogado, no recorde `maratona` (C39).
 */
export function withPlays(g: GamesState, plays: GamesState['plays']): GamesState {
  const out = plays.slice(0, -KEEP_PLAYS);
  const days: Record<string, number> = {};
  for (const p of plays) days[p.day] = (days[p.day] ?? 0) + p.seconds;
  const best = Math.max(0, ...Object.values(days));
  const records = best > (g.records.maratona ?? 0) ? { ...g.records, maratona: best } : g.records;
  return { ...g, records, plays: plays.slice(-KEEP_PLAYS), fichasBefore: g.fichasBefore + sumFichas(out) };
}

/** Fichas na carteira: o que os jogos deram menos o que foi gasto no bichinho. */
export const fichas = (state: JourneyState) => Math.max(0, state.games.fichasBefore + sumFichas(state.games.plays) - state.games.fichasSpent);

/** Guarda a partida: tempo jogado, recorde e, se ainda estiver nos 30 minutos do dia, as fichas. */
export function finishGame(state: JourneyState, game: QuickGame, score: number, seconds: number, today: string, extra: Record<string, number> = {}): { state: JourneyState; fichas: number; record: boolean } {
  const prev = state.games.records[game] ?? 0;
  const record = score > prev;
  // Marcas extras da partida (ex.: pares achados, peixe dourado): guarda a melhor de cada.
  // Sudoku resolvido: guarda o dia (vale Inteligência) e a maior sequência de dias seguidos.
  const sudokuDays = game === 'sudoku' && score > 0 ? Array.from(new Set([...(state.games.sudokuDays ?? []), today])).sort().slice(-400) : (state.games.sudokuDays ?? []);
  if (game === 'sudoku' && score > 0) extra = { ...extra, sudoku_seq: sudokuStreak(sudokuDays, today) };
  const best = Object.fromEntries(Object.entries(extra).filter(([k, v]) => v > (state.games.records[k] ?? 0)));
  const secs = Math.max(1, Math.min(600, Math.round(seconds)));
  const won = playedToday(state, today) < DAILY_MINUTES * 60 ? fichasFor(game, score) : 0;
  return {
    state: {
      ...state,
      games: {
        ...withPlays({ ...state.games, records: { ...state.games.records, ...best, ...(record ? { [game]: score } : {}) } }, [...state.games.plays, { day: today, game, seconds: secs, fichas: won }]),
        sudokuDays,
      },
    },
    fichas: won,
    record,
  };
}

// ---------- 2048 (N2.27) ----------

/** Cada partida em `plays` guarda até 10 minutos. */
const PLAY_SECONDS = 600;

/**
 * Guarda a partida do 2048 no meio: o tabuleiro, o tempo jogado desde a última vez, a maior peça e as fichas.
 * Cada 1.000 pontos novos valem 1 ficha (até 5 por partida), só se ainda estiver nos 30 minutos do dia. Os milhares
 * já contados ficam em `mile`: desfazer e refazer não dá ficha de novo, nem voltar no dia seguinte.
 */
export function keep2048(state: JourneyState, board: Board, seconds: number, today: string): { state: JourneyState; fichas: number } {
  const g = state.games;
  const { mile, paid } = g.g2048 ?? { mile: 0, paid: 0 };
  const reached = Math.max(mile, Math.floor(board.score / POINTS_PER_FICHA));
  const won = playedToday(state, today) < DAILY_MINUTES * 60 ? Math.min(MAX_FICHAS - paid, reached - mile) : 0;
  let left = Math.max(0, Math.round(seconds));
  const plays = [...g.plays];
  // A mesma sentada continua na última linha enquanto cabe, para não encher a lista de partidas.
  const last = plays.at(-1);
  if (last?.game === 'g2048' && last.day === today && last.seconds < PLAY_SECONDS) {
    const more = Math.min(left, PLAY_SECONDS - last.seconds);
    plays[plays.length - 1] = { ...last, seconds: last.seconds + more, fichas: last.fichas + won };
    left -= more;
    if (left) plays.push({ day: today, game: 'g2048', seconds: Math.min(PLAY_SECONDS, left), fichas: 0 });
  } else if (left || won) plays.push({ day: today, game: 'g2048', seconds: Math.min(PLAY_SECONDS, left), fichas: won });
  const records = { ...g.records, g2048_peca: Math.max(g.records.g2048_peca ?? 0, topTile(board.cells)) };
  return { state: { ...state, games: { ...withPlays({ ...g, records }, plays), g2048: { ...board, mile: reached, paid: paid + won } } }, fichas: won };
}

/** Fim da partida: conta o que faltava, vale o recorde e tira a partida guardada. `fichas` = as da partida inteira. */
export function end2048(state: JourneyState, board: Board, seconds: number, today: string): { state: JourneyState; fichas: number; record: boolean } {
  const kept = keep2048(state, board, seconds, today).state;
  const prev = kept.games.records.g2048 ?? 0;
  const record = board.score > prev;
  return { state: { ...kept, games: { ...kept.games, records: { ...kept.games.records, g2048: Math.max(prev, board.score) }, g2048: null } }, fichas: kept.games.g2048!.paid, record };
}

// ---------- Conquistas dos jogos (aparecem no Codex) ----------

export const GAME_ACHIEVEMENTS: { id: string; name: string; rule: string; need: number; rarity?: Rarity; have: (s: JourneyState) => number }[] = [
  { id: 'corrida500', name: 'Corredor de bairro', rule: 'Correr 500 m na Corrida do pet', need: 500, have: (s) => s.games.records.corrida ?? 0 },
  { id: 'corrida1000', name: 'Maratonista', rule: 'Correr 1.000 m na Corrida do pet', need: 1000, have: (s) => s.games.records.corrida ?? 0 },
  { id: 'memoria8', name: 'Memória de elefante', rule: 'Achar os 8 pares na Memória do Arsenal', need: 8, have: (s) => s.games.records.memoria_pares ?? 0 },
  { id: 'memoria30', name: 'Relâmpago', rule: 'Terminar a Memória com 30 s sobrando', need: 30, have: (s) => s.games.records.memoria_sobra ?? 0 },
  { id: 'pesca10', name: 'Pescador de primeira', rule: 'Fazer 10 pontos numa Pescaria', need: 10, have: (s) => s.games.records.pescaria ?? 0 },
  { id: 'dourado', name: 'Peixe dourado', rule: 'Pescar um peixe dourado', need: 1, have: (s) => s.games.records.pescaria_dourado ?? 0 },
  { id: 'pulo100', name: 'Pé de mola', rule: 'Subir 100 m no Pulo nas nuvens', need: 100, have: (s) => s.games.records.pulo ?? 0 },
  { id: 'pulo500', name: 'Acima das nuvens', rule: 'Subir 500 m no Pulo nas nuvens', need: 500, have: (s) => s.games.records.pulo ?? 0 },
  { id: 'pulo10', name: 'Cofrinho voador', rule: 'Pegar 10 moedinhas numa partida do Pulo nas nuvens', need: 10, have: (s) => s.games.records.pulo_moedas ?? 0 },
  { id: 'sudoku1', name: 'Primeiro Sudoku', rule: 'Resolver um Sudoku', need: 1, have: (s) => Math.min(1, (s.games.sudokuDays ?? []).length) },
  { id: 'sudoku7', name: 'Mente afiada', rule: 'Resolver o Sudoku 7 dias seguidos', need: 7, have: (s) => s.games.records.sudoku_seq ?? 0 },
  { id: 'sudokuLimpo', name: 'Sem rasura', rule: 'Resolver um Sudoku difícil sem nenhum erro', need: 1, have: (s) => s.games.records.sudoku_limpo ?? 0 },
  { id: 'chuva40', name: 'Boca cheia', rule: 'Fazer 40 pontos na Chuva de petiscos', need: 40, have: (s) => s.games.records.chuva ?? 0 },
  { id: 'chuvaLimpa', name: 'Nem um arranhão', rule: 'Fazer 20 pontos na Chuva de petiscos sem levar pedrada', need: 20, have: (s) => s.games.records.chuva_limpa ?? 0 },
  { id: 'ratinho30', name: 'Patinha rápida', rule: 'Pegar 30 ratinhos numa partida do Pega o ratinho', need: 30, have: (s) => s.games.records.ratinho_pegos ?? 0 },
  { id: 'ouricoAmigo', name: 'Amigo do ouriço', rule: 'Pegar 20 ratinhos numa partida sem tocar no ouriço', need: 20, have: (s) => s.games.records.ratinho_limpo ?? 0 },
  { id: 'soma512', name: 'Mestre das somas', rule: 'Chegar na peça 512 do 2048', need: 512, have: (s) => s.games.records.g2048_peca ?? 0 },
  { id: 'coroa2048', name: 'Coroa do 2048', rule: 'Chegar na peça 2048 do 2048', need: 2048, have: (s) => s.games.records.g2048_peca ?? 0 },
  { id: 'brilho8', name: 'Olho de cristal', rule: 'Repetir uma sequência de 8 cristais no Siga o brilho', need: 8, have: (s) => s.games.records.brilho ?? 0 },
  { id: 'brilhoLimpo', name: 'Sem piscar', rule: 'Chegar a 10 cristais no Siga o brilho sem errar', need: 10, have: (s) => s.games.records.brilho_limpo ?? 0 },
  { id: 'trio3000', name: 'Joalheiro', rule: 'Fazer 3.000 pontos no Trio de cristais', need: 3000, have: (s) => s.games.records.trio ?? 0 },
  { id: 'trioCadeia', name: 'Reação em cadeia', rule: 'Fazer uma cadeia de 5 no Trio de cristais', need: 5, have: (s) => s.games.records.trio_cadeia ?? 0 },
  { id: 'piano100', name: 'Dedos leves', rule: 'Tocar 100 teclas numa partida do Piano do pet', need: 100, have: (s) => s.games.records.piano ?? 0 },
  { id: 'pianoRecital', name: 'Recital', rule: 'Tocar uma música inteira sem errar no Piano do pet', need: 1, have: (s) => Math.min(1, s.games.records.piano_limpo ?? 0) },
  { id: 'respira7', name: 'Fôlego de monge', rule: 'Respirar com o pet 7 vezes', need: 7, have: (s) => s.games.records.respira ?? 0 },
  {
    id: 'maratona',
    name: 'Dia de fliperama',
    rule: `Jogar os ${DAILY_MINUTES} minutos de fichas num dia`,
    need: DAILY_MINUTES,
    have: (s) => Math.floor((s.games.records.maratona ?? 0) / 60),
  },
  // N2.24: amizade com o bichinho virtual.
  { id: 'truque1', name: 'Primeiro truque', rule: 'Ensinar um truque a um pet no Bichinho virtual', need: 1, have: (s) => Math.min(1, bestTricks(s)) },
  { id: 'truque4', name: 'Adestrador', rule: 'Ensinar os 4 truques ao mesmo pet', need: 4, rarity: 'raro', have: bestTricks },
  { id: 'pedidos20', name: 'Bom ouvinte', rule: 'Atender 20 pedidos do bichinho', need: 20, have: (s) => s.petBond.wishes },
  { id: 'amigos3', name: 'Casa cheia de amigos', rule: 'Ter 3 pets que já sabem algum truque', need: 3, rarity: 'raro', have: petsWithTrick },
];
