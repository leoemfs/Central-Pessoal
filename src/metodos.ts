/**
 * N20A: os métodos do Crescer, para ler. Explicados com palavras próprias (sem copiar livro).
 * Todos têm a mesma forma: resumo, como aplicar (passos), erro comum e as peças
 * do "Virar desafio" (N20B; regras em `metodoDesafio.ts`).
 */
import type { MetodoId } from './crescerTextos.ts';

export type GrupoId = 'foco' | 'habitos' | 'mente';

export interface Metodo {
  id: MetodoId;
  nome: string;
  frase: string;
  grupo: GrupoId;
  /** Nome do ícone (IconName em ui.tsx). */
  icone: string;
  resumo: string[];
  passos: { titulo: string; texto: string }[];
  erro: string;
  /** Peças prontas do "Virar desafio": id no banco de desafios e se vem marcada. */
  pecas: { desafio: string; marcada: boolean }[];
  /** Ferramentas do app que já ajudam a aplicar. */
  atalhos?: { label: string; to: string }[];
}

export const GRUPOS: { id: GrupoId; label: string }[] = [
  { id: 'foco', label: 'Foco' },
  { id: 'habitos', label: 'Hábitos' },
  { id: 'mente', label: 'Mente' },
];

export const METODOS: Metodo[] = [
  {
    id: 'kaizen',
    nome: 'Kaizen',
    frase: 'Melhorar um pouco, todo dia',
    grupo: 'habitos',
    icone: 'kaizen',
    resumo: [
      'Kaizen é uma ideia japonesa de melhoria contínua. Em vez de uma grande virada, um passo tão pequeno que dá para fazer até no pior dia.',
      'Ficou conhecido nas fábricas do Japão, onde qualquer pessoa podia sugerir um pequeno conserto no trabalho. Serve bem para quem já cansou de começar tudo na segunda-feira.',
    ],
    passos: [
      { titulo: 'Escolha uma área só', texto: 'Casa, corpo, dinheiro ou estudo.' },
      { titulo: 'Ache o menor passo', texto: 'Se parece fácil demais, está certo.' },
      { titulo: 'Repita todo dia', texto: 'No mesmo horário, sem aumentar na 1ª semana.' },
      { titulo: 'Aumente um pouco', texto: 'Uma vez por semana, só se estiver firme.' },
    ],
    erro: 'Mudar cinco coisas de uma vez. Uma área por vez rende mais.',
    pecas: [
      { desafio: 'desafio-kaizen-passo', marcada: true },
      { desafio: 'desafio-kaizen-area', marcada: true },
      { desafio: 'desafio-kaizen-anote', marcada: false },
    ],
  },
  {
    id: 'habitos-atomicos',
    nome: 'Hábitos atômicos',
    frase: 'Hábitos pequenos que duram',
    grupo: 'habitos',
    icone: 'target',
    resumo: [
      'A ideia, popularizada pelo escritor James Clear, é que o resultado vem menos da força de vontade e mais do jeito que o seu dia está montado. Mude o ambiente e o hábito fica fácil.',
      'Outro ponto importante: pense em quem você quer ser. "Sou uma pessoa que lê" sustenta mais do que "quero ler vinte livros".',
    ],
    passos: [
      { titulo: 'Deixe à vista', texto: 'Livro no travesseiro, garrafa na mesa, tênis perto da porta.' },
      { titulo: 'Junte com algo bom', texto: 'O podcast preferido só na caminhada, por exemplo.' },
      { titulo: 'Torne fácil', texto: 'Comece com uma versão de dois minutos.' },
      { titulo: 'Sinta que fez', texto: 'Marque o dia. Ver a sequência crescer dá vontade de continuar.' },
      { titulo: 'Para largar um hábito, faça o contrário', texto: 'Esconda, dificulte e ponha passos no caminho.' },
    ],
    erro: 'Olhar só para a meta. Meta diz aonde ir; o que leva até lá é o que você repete numa terça comum.',
    pecas: [
      { desafio: 'desafio-atomico-dois', marcada: true },
      { desafio: 'desafio-atomico-vista', marcada: true },
      { desafio: 'desafio-atomico-largar', marcada: false },
    ],
    atalhos: [{ label: 'Abrir os Hábitos', to: 'nucleo' }],
  },
  {
    id: 'modo-caverna',
    nome: 'Modo Caverna',
    frase: 'Um período só para o que importa',
    grupo: 'foco',
    icone: 'cave',
    resumo: [
      'É um período combinado, com começo e fim, em que você diminui distrações e compromissos para avançar em uma ou duas coisas importantes. O nome vem da internet, e a ideia é antiga: recolher-se por um tempo para depois voltar melhor.',
      'Não é sumir do mundo. É escolher, por algumas semanas, o que entra e o que espera.',
    ],
    passos: [
      { titulo: 'Escolha até dois objetivos', texto: 'Coisas que dá para ver prontas no fim.' },
      { titulo: 'Marque o começo e o fim', texto: 'Sete dias para experimentar; 21 ou 30 depois.' },
      { titulo: 'Diga o que sai', texto: 'Redes, séries, saídas? Escreva duas ou três regras claras.' },
      { titulo: 'Avise quem importa', texto: 'Para ninguém achar que você sumiu.' },
      { titulo: 'Guarde o básico', texto: 'Sono, comida, movimento e um contato por dia não saem da lista.' },
    ],
    erro: 'Virar castigo ou isolamento. Se você está dormindo menos ou se sentindo pior, afrouxe as regras ou pare. A caverna tem porta.',
    pecas: [
      { desafio: 'desafio-caverna-regras', marcada: true },
      { desafio: 'desafio-caverna-hora', marcada: true },
      { desafio: 'desafio-caverna-redes', marcada: false },
      { desafio: 'desafio-caverna-contato', marcada: false },
    ],
  },
  {
    id: 'pomodoro',
    nome: 'Pomodoro',
    frase: 'Blocos de 25 minutos de foco',
    grupo: 'foco',
    icone: 'timer',
    resumo: [
      'O italiano Francesco Cirillo criou o método quando era estudante, com um cronômetro de cozinha em forma de tomate (pomodoro, em italiano). Você trabalha 25 minutos numa tarefa só, para 5 e repete.',
      'Funciona porque 25 minutos não assustam, e porque a pausa já está garantida.',
    ],
    passos: [
      { titulo: 'Escolha uma tarefa', texto: 'Se for grande, só um pedaço dela.' },
      { titulo: 'Ligue 25 minutos', texto: 'Celular longe e uma folha ao lado para anotar o que aparecer.' },
      { titulo: 'Pare 5 minutos', texto: 'De pé e sem tela. Mesmo que esteja indo bem.' },
      { titulo: 'Depois de 4 blocos, pare mais', texto: 'De 15 a 30 minutos.' },
    ],
    erro: 'Pular as pausas, ou tratar 25 como número sagrado. Se 15 cabe melhor para começar, use 15.',
    pecas: [
      { desafio: 'desafio-pomodoro-blocos', marcada: true },
      { desafio: 'desafio-pomodoro-lugar', marcada: true },
      { desafio: 'desafio-amanha', marcada: false },
    ],
    atalhos: [{ label: 'Abrir o Foco de Estudos', to: 'estudos/foco' }],
  },
  {
    id: 'estoicismo',
    nome: 'Estoicismo',
    frase: 'Cuidar do que depende de você',
    grupo: 'mente',
    icone: 'pillars',
    resumo: [
      'Filosofia nascida na Grécia há mais de dois mil anos e vivida em Roma por gente muito diferente: Epicteto, que foi escravizado; Sêneca, um conselheiro rico; e Marco Aurélio, um imperador.',
      'A ideia central: você não escolhe o que acontece, mas pode escolher como responde. A paz vem de cuidar bem da sua parte.',
    ],
    passos: [
      { titulo: 'De manhã, separe', texto: 'O que hoje depende de mim? O que não depende?' },
      { titulo: 'Imagine o que pode dar errado', texto: 'Sem drama, só para se preparar e dar valor ao que tem.' },
      { titulo: 'Antes de reagir, respire', texto: 'Entre o que aconteceu e a sua resposta cabe uma escolha.' },
      { titulo: 'À noite, reveja o dia', texto: 'O que fiz bem? O que faria diferente? Sem se castigar.' },
    ],
    erro: 'Achar que é engolir o choro. Os estoicos falavam em não ser arrastado pelo que se sente, e não em deixar de sentir.',
    pecas: [
      { desafio: 'desafio-estoico-separe', marcada: true },
      { desafio: 'desafio-estoico-reveja', marcada: true },
      { desafio: 'desafio-silencio', marcada: false },
    ],
  },
  {
    id: 'gtd',
    nome: 'GTD',
    frase: 'Tirar tudo da cabeça e decidir o próximo passo',
    grupo: 'foco',
    icone: 'inbox',
    resumo: [
      'A sigla vem de "Getting Things Done" (fazer as coisas acontecerem), método do consultor David Allen. O princípio: a cabeça é boa para ter ideias e ruim para guardar lembretes.',
      'Quando tudo está anotado num lugar em que você confia, sobra espaço para pensar no que está fazendo.',
    ],
    passos: [
      { titulo: 'Anote tudo', texto: 'Pendências, ideias, promessas. Num lugar só, sem organizar ainda.' },
      { titulo: 'Decida o que é', texto: 'Pede ação? Se não, apague ou guarde.' },
      { titulo: 'Leva dois minutos? Faça já', texto: 'Se não, marque um dia ou passe para alguém.' },
      { titulo: 'Escreva o próximo passo', texto: 'Não "festa da Ana", e sim "ligar para o salão".' },
      { titulo: 'Reveja uma vez por semana', texto: 'É o que mantém a lista confiável.' },
    ],
    erro: 'Passar mais tempo arrumando a lista do que fazendo. Uma lista simples que você olha vence um sistema lindo que você abandona.',
    pecas: [
      { desafio: 'desafio-gtd-anote', marcada: true },
      { desafio: 'desafio-gtd-passo', marcada: true },
      { desafio: 'desafio-gtd-dois', marcada: false },
    ],
    atalhos: [
      { label: 'Abrir as Tarefas', to: 'tarefas' },
      { label: 'Despejar a cabeça', to: 'despejar' },
    ],
  },
];

export const metodoById = (id: string): Metodo | null => METODOS.find((m) => m.id === id) ?? null;
