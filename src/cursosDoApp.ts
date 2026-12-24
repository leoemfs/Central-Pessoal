/**
 * Cursos do app (M79): os que todos podem adicionar, no cartão do topo de Importar curso.
 * O curso em si fica em public/estudos/<id>.json e só é baixado ao tocar; aqui vai o mínimo para o cartão.
 * Cursos pessoais (Excel, Claude, GitHub, Central Pessoal) NUNCA entram nesta lista: eles vão só por link.
 * Parte nova de um curso: acrescente uma linha em `partes` (src/cursosDoApp.test.ts confere com docs/cursos).
 */
import { slug } from './studyPack.ts';
import type { StudyData } from './types.ts';

export interface ParteDoCurso {
  /** Até onde a parte leva: "A1", "A2"… */
  nivel: string;
  /** Nomes exatos das trilhas: é por eles que o app sabe se a pessoa já tem a parte. */
  trilhas: string[];
  topicos: number;
}

export interface CursoDoApp {
  id: string;
  nome: string;
  icon: 'globe';
  /** Partes prontas, em ordem. */
  partes: ParteDoCurso[];
  /** Quantas partes o curso terá no fim. */
  total: number;
}

export const CURSOS_DO_APP: CursoDoApp[] = [
  {
    id: 'ingles-completo',
    nome: 'Inglês Completo',
    icon: 'globe',
    total: 7,
    partes: [
      { nivel: 'Método e sons', trilhas: ['Como aprender inglês de verdade', 'Os sons do inglês para brasileiros'], topicos: 32 },
      { nivel: 'A1', trilhas: ['Gramática do A1 em uso', 'Vocabulário do A1 por situação', 'Ouvir e falar no A1', 'Ler e escrever no A1'], topicos: 41 },
      { nivel: 'A2', trilhas: ['Gramática do A2 em uso', 'Viagem, compras e saúde no A2', 'Ouvir e falar no A2', 'Ler e escrever no A2'], topicos: 43 },
      { nivel: 'B1', trilhas: ['Gramática do B1 em uso', 'Trabalho e entrevista no B1', 'Ouvir e falar no B1', 'Ler e escrever no B1'], topicos: 48 },
      { nivel: 'B2', trilhas: ['Gramática do B2 em uso', 'Reuniões e negociação no B2', 'Podcasts e palestras no B2', 'Relatórios e e-mails no B2'], topicos: 53 },
      { nivel: 'C1', trilhas: ['Gramática do C1 em uso', 'Expressões idiomáticas no C1', 'Apresentar sem roteiro no C1', 'Textos longos no C1', 'Exames de inglês no C1'], topicos: 62 },
    ],
  },
];

export interface SituacaoDoCurso {
  estado: 'novo' | 'parte-nova' | 'completo';
  /** Níveis das partes que a pessoa ainda não tem. */
  faltam: string[];
}

/** O que a pessoa já tem do curso. Basta uma trilha da parte: quem excluiu só uma trilha não vê "Parte nova". */
export function situacaoDoCurso(study: StudyData, curso: CursoDoApp): SituacaoDoCurso {
  const ids = new Set(study.tracks.map((t) => t.id));
  const tem = (p: ParteDoCurso) => p.trilhas.some((t) => ids.has(`pk-${slug(curso.id)}-tr-${slug(t)}`));
  const faltam = curso.partes.filter((p) => !tem(p)).map((p) => p.nivel);
  return { estado: faltam.length === 0 ? 'completo' : faltam.length === curso.partes.length ? 'novo' : 'parte-nova', faltam };
}
