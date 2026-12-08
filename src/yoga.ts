/**
 * M57: Yoga no Núcleo › Corpo. Posturas (com boneco de src/bonecos.ts) e aulas guiadas,
 * no nível iniciante, com apoio para quem está começando do zero.
 */
import { spoken } from './voz.ts';

export interface YogaPose {
  name: string;
  /** Boneco em FIGURES (src/bonecos.ts). */
  fig: string;
  how: string;
  breath: string;
  /** Apoio para iniciante (joelhos no chão, mão na parede…). */
  support: string;
  /** Faz um lado e depois o outro: na metade do tempo, "troque de lado". */
  sides?: boolean;
}

export const POSES: Record<string, YogaPose> = {
  montanha: { name: 'Montanha', fig: 'montanha', how: 'Em pé, pés na largura do quadril, braços soltos. Cresça pelo alto da cabeça.', breath: 'Respire pelo nariz, devagar.', support: 'Se o equilíbrio faltar, afaste mais os pés.' },
  saudacao: { name: 'Saudação para cima', fig: 'saudacao', how: 'Leve os braços para o alto, ombros longe das orelhas.', breath: 'Inspire ao subir os braços, expire ao soltar.', support: 'Pode subir os braços só até a altura dos ombros.' },
  inclinacao: { name: 'Inclinação à frente', fig: 'inclinacao-frente', how: 'Dobre o corpo à frente a partir do quadril e deixe a cabeça pesar.', breath: 'Expire ao descer. Em cada expiração, solte um pouco mais.', support: 'Dobre bem os joelhos e apoie as mãos nas coxas.' },
  cachorro: { name: 'Cachorro olhando para baixo', fig: 'cachorro', how: 'Mãos e pés no chão, quadril para cima, formando um V invertido.', breath: 'Respire fundo e alongue as costas a cada expiração.', support: 'Joelhos dobrados e calcanhares fora do chão estão ótimos.' },
  cobra: { name: 'Cobra', fig: 'cobra', how: 'De barriga para baixo, mãos ao lado do peito. Erga o peito devagar.', breath: 'Inspire ao subir, expire ao descer.', support: 'Fique na cobra baixa: cotovelos no chão, peito pouco erguido.' },
  crianca: { name: 'Criança', fig: 'crianca', how: 'Sente nos calcanhares e leve a testa ao chão, braços à frente.', breath: 'Sinta as costas se abrirem ao inspirar.', support: 'Afaste os joelhos ou ponha uma almofada embaixo da testa.' },
  'gato-vaca': { name: 'Gato e vaca', fig: 'gato-vaca', how: 'De quatro apoios, arredonde as costas e depois afunde, bem devagar.', breath: 'Inspire ao afundar as costas, expire ao arredondar.', support: 'Se o joelho doer, dobre um tapete ou toalha embaixo dele.' },
  guerreiro1: { name: 'Guerreiro 1', fig: 'guerreiro1', how: 'Um pé à frente com o joelho dobrado, o outro atrás. Braços para cima.', breath: 'Respire firme e constante.', support: 'Encurte o passo e deixe as mãos na cintura.', sides: true },
  guerreiro2: { name: 'Guerreiro 2', fig: 'guerreiro2', how: 'Pernas abertas, joelho da frente dobrado. Braços abertos na altura dos ombros.', breath: 'Respire fundo, olhar na mão da frente.', support: 'Dobre menos o joelho e encurte a abertura.', sides: true },
  triangulo: { name: 'Triângulo', fig: 'triangulo', how: 'Pernas abertas e esticadas. Incline o tronco para o lado, um braço para baixo e o outro para cima.', breath: 'Inspire para alongar, expire para inclinar.', support: 'Apoie a mão de baixo na canela ou numa cadeira.', sides: true },
  arvore: { name: 'Árvore', fig: 'arvore', how: 'Em um pé só, apoie a sola do outro pé na perna. Mãos juntas ou para o alto.', breath: 'Respire calmo, olhar fixo num ponto.', support: 'Pé no tornozelo, com a ponta no chão, e uma mão na parede.', sides: true },
  ponte: { name: 'Ponte', fig: 'ponte', how: 'Deitado(a), joelhos dobrados. Suba o quadril e desça devagar.', breath: 'Inspire ao subir, expire ao descer.', support: 'Suba só um pouco ou ponha uma almofada embaixo do quadril.' },
  borboleta: { name: 'Borboleta', fig: 'borboleta', how: 'Sentado(a), junte as solas dos pés e deixe os joelhos caírem para os lados.', breath: 'Respire devagar e deixe as pernas pesarem.', support: 'Sente numa almofada e afaste os pés do corpo.' },
  torcao: { name: 'Torção deitada', fig: 'torcao-deitado', how: 'Deitado(a), leve os joelhos para um lado e olhe para o outro.', breath: 'Solte o ar devagar e deixe as costas relaxarem.', support: 'Ponha uma almofada embaixo dos joelhos.', sides: true },
  relaxamento: { name: 'Relaxamento final', fig: 'relaxamento', how: 'Deite de costas, braços soltos, palmas para cima. Só descanse.', breath: 'Deixe a respiração acontecer sozinha.', support: 'Uma almofada embaixo dos joelhos ajuda as costas.' },
};

export interface YogaClass {
  title: string;
  minutes: number;
  sub: string;
  /** Aviso curto ao lado do nome (ex.: "melhor depois de 2 semanas"). */
  hint?: string;
  /** [postura, segundos] */
  moves: [string, number][];
}

export const YOGA: Record<string, YogaClass> = {
  comecar: { title: 'Yoga para começar', minutes: 10, sub: 'O básico, no seu ritmo, com apoio quando precisar.', moves: [['montanha', 60], ['saudacao', 45], ['inclinacao', 45], ['gato-vaca', 60], ['cachorro', 45], ['crianca', 60], ['cobra', 45], ['ponte', 45], ['torcao', 60], ['relaxamento', 120]] },
  bomdia: { title: 'Bom dia', minutes: 8, sub: 'Acordar o corpo com calma.', moves: [['montanha', 60], ['saudacao', 75], ['inclinacao', 60], ['gato-vaca', 75], ['cachorro', 60], ['cobra', 60], ['crianca', 90]] },
  costas: { title: 'Costas leves', minutes: 10, sub: 'Soltar a lombar e os ombros.', moves: [['gato-vaca', 90], ['crianca', 75], ['cobra', 60], ['cachorro', 60], ['ponte', 75], ['torcao', 90], ['borboleta', 60], ['relaxamento', 90]] },
  dormir: { title: 'Antes de dormir', minutes: 10, sub: 'Posturas lentas para desacelerar.', moves: [['inclinacao', 60], ['borboleta', 90], ['crianca', 90], ['gato-vaca', 75], ['ponte', 60], ['torcao', 105], ['relaxamento', 120]] },
  forca: { title: 'Força e equilíbrio', minutes: 15, sub: 'Guerreiros, triângulo e árvore.', hint: 'melhor depois de 2 semanas', moves: [['montanha', 60], ['saudacao', 60], ['guerreiro1', 120], ['guerreiro2', 120], ['triangulo', 120], ['arvore', 120], ['cachorro', 60], ['cobra', 60], ['crianca', 60], ['relaxamento', 120]] },
};

/** A aula em destaque para quem começa do zero. */
export const FIRST_CLASS = 'comecar';

export const classSeconds = (c: YogaClass) => c.moves.reduce((a, m) => a + m[1], 0);

/** Voz ao começar a postura: nome, como fazer e respiração. */
export const yogaCue = (p: YogaPose) => spoken(`${p.name}. ${p.how} ${p.breath}`);

/** Postura de dois lados: "troque de lado" na metade do tempo. */
export const switchSide = (p: YogaPose, total: number, left: number) => !!p.sides && left === Math.floor(total / 2);
export const SWITCH_SIDE = 'Troque de lado.';

/** Chave do link de vídeo guardado (mesma lista do Treino em casa). */
export const poseVideoKey = (id: string) => `yoga:${id}`;
export const poseSearch = (p: YogaPose) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${p.name} yoga iniciante postura`)}`;
