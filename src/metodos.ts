/**
 * N20A: os métodos do Crescer, para ler. Explicados com palavras próprias (sem copiar livro).
 * Todos têm a mesma forma: resumo, como aplicar (passos), erro comum e as peças
 * do "Virar desafio" (N20B; regras em `metodoDesafio.ts`).
 */
import type { MetodoId } from './crescerTextos.ts';

export type GrupoId = 'foco' | 'habitos' | 'mente' | 'aprender';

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
  { id: 'aprender', label: 'Aprender' },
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
  // ---------- Segunda leva (27/12) ----------
  {
    id: 'eisenhower',
    nome: 'Matriz de Eisenhower',
    frase: 'Separar o urgente do importante',
    grupo: 'foco',
    icone: 'grid',
    resumo: [
      'O nome vem de Dwight Eisenhower, general e presidente dos Estados Unidos, que gostava de separar os problemas em urgentes e importantes. Urgente é o que grita agora. Importante é o que faz falta daqui a um ano.',
      'Com duas perguntas, cada tarefa cai em um de quatro quadros: faça, agende, passe adiante ou corte.',
    ],
    passos: [
      { titulo: 'Urgente e importante: faça', texto: 'Hoje, e antes do resto. A conta que vence, o filho com febre.' },
      { titulo: 'Importante, sem pressa: agende', texto: 'Saúde, estudo, família. Sem dia marcado, não acontece.' },
      { titulo: 'Urgente, sem importância: passe adiante', texto: 'Peça ajuda, combine outro prazo ou resolva em bloco.' },
      { titulo: 'Nem um nem outro: corte', texto: 'Risque sem culpa. Riscar também é decidir.' },
      { titulo: 'Olhe o quadro uma vez por semana', texto: 'O que está agendado tem de caber de verdade.' },
    ],
    erro: 'Passar o dia só no urgente. Se o quadro do importante sem pressa vive vazio, ele volta mais tarde como emergência.',
    pecas: [
      { desafio: 'desafio-eisen-separe', marcada: true },
      { desafio: 'desafio-eisen-importante', marcada: true },
      { desafio: 'desafio-eisen-corte', marcada: false },
    ],
    atalhos: [{ label: 'Abrir as Tarefas', to: 'tarefas' }],
  },
  {
    id: 'sapo',
    nome: 'Coma o sapo',
    frase: 'A tarefa mais difícil primeiro',
    grupo: 'foco',
    icone: 'frog',
    resumo: [
      'O sapo é aquela tarefa que você olha e desvia. A ideia, popularizada pelo escritor Brian Tracy, é resolver o sapo logo no começo do dia, antes que ele estrague as outras horas.',
      'Funciona porque a tarefa adiada pesa mesmo parada. Feita cedo, o resto do dia parece descida.',
    ],
    passos: [
      { titulo: 'Escolha o sapo na véspera', texto: 'Um só. De manhã, a decisão já está tomada.' },
      { titulo: 'Deixe tudo pronto', texto: 'O arquivo aberto, o papel na mesa, o telefone anotado.' },
      { titulo: 'Comece antes das mensagens', texto: 'Abriu o celular, o dia já é dos outros.' },
      { titulo: 'Se for grande, coma um pedaço', texto: 'Trinta minutos no sapo já contam.' },
    ],
    erro: 'Escolher três sapos. Também não precisa ser de manhã: se a sua cabeça funciona melhor à tarde, ponha o sapo na sua hora boa.',
    pecas: [
      { desafio: 'desafio-adia', marcada: true },
      { desafio: 'desafio-sapo-vespera', marcada: true },
      { desafio: 'desafio-sapo-mensagens', marcada: false },
    ],
    atalhos: [
      { label: 'Abrir o Destravar', to: 'destravar' },
      { label: 'Abrir as Tarefas', to: 'tarefas' },
    ],
  },
  {
    id: 'tres-tres-tres',
    nome: 'Método 3/3/3',
    frase: 'Um dia com tamanho certo',
    grupo: 'foco',
    icone: 'layers',
    resumo: [
      'Vem do jornalista inglês Oliver Burkeman, que escreve sobre tempo sem prometer milagre. O dia ganha três partes: até 3 horas no projeto mais importante, 3 tarefas curtas e 3 de manutenção.',
      'A graça está no limite. Em vez de uma lista sem fim, você sabe quando o dia já foi bom.',
    ],
    passos: [
      { titulo: 'Até 3 horas no que importa', texto: 'Um projeto só. Se hoje cabe uma hora, é uma hora.' },
      { titulo: '3 tarefas curtas', texto: 'Aquela ligação, a resposta que falta, a reunião.' },
      { titulo: '3 de manutenção', texto: 'O que mantém a vida andando: louça, conta, remédio, caminhada.' },
      { titulo: 'Fez? Acabou', texto: 'O que sobrou fica para amanhã. O descanso é parte do método.' },
    ],
    erro: 'Levar os números a sério demais. Em dia de trabalho cheio, 1 hora, 2 curtas e 2 de manutenção já está ótimo.',
    pecas: [
      { desafio: 'desafio-tres-projeto', marcada: true },
      { desafio: 'desafio-tres-dia', marcada: true },
      { desafio: 'desafio-tres-manutencao', marcada: false },
    ],
    atalhos: [{ label: 'Abrir as Tarefas', to: 'tarefas' }],
  },
  {
    id: 'blocos',
    nome: 'Blocos de tempo',
    frase: 'Dar hora marcada ao que importa',
    grupo: 'foco',
    icone: 'calendar',
    resumo: [
      'Em vez de uma lista solta, cada coisa ganha um pedaço do dia: das 9h às 11h, foco; das 11h às 11h30, mensagens. Muita gente conhece como "time blocking".',
      'Ajuda porque a lista não mostra que o dia tem fim, e o relógio mostra. Também junta coisas parecidas, e a cabeça troca menos de assunto.',
    ],
    passos: [
      { titulo: 'Comece pelo que já é fixo', texto: 'Trabalho, escola, refeições, sono.' },
      { titulo: 'Ponha um bloco de foco', texto: 'De 1 a 2 horas, na sua hora boa.' },
      { titulo: 'Junte o que é parecido', texto: 'Mensagens, contas e recados num bloco só.' },
      { titulo: 'Deixe espaço vazio', texto: 'Meia hora entre blocos salva o dia do imprevisto.' },
      { titulo: 'Mudou? Redesenhe', texto: 'O plano serve a você, e não o contrário.' },
    ],
    erro: 'Preencher cada minuto. Um atraso de 15 minutos derruba tudo, e aí a culpa parece sua, quando era do plano.',
    pecas: [
      { desafio: 'desafio-blocos-modelo', marcada: true },
      { desafio: 'desafio-blocos-foco', marcada: true },
      { desafio: 'desafio-blocos-mensagens', marcada: false },
    ],
    atalhos: [
      { label: 'Abrir as Rotinas', to: 'rotinas' },
      { label: 'Abrir a Agenda', to: 'agenda' },
    ],
  },
  {
    id: 'decisao',
    nome: 'Tomada de decisão',
    frase: 'Escolher melhor, com menos arrependimento',
    grupo: 'mente',
    icone: 'route',
    resumo: [
      'Decidir bem se aprende. Os irmãos Chip e Dan Heath, no livro "Decisive", mostram que a gente erra quase sempre do mesmo jeito: vê só duas saídas, procura o que confirma a vontade e decide no calor da hora.',
      'O método é um freio curto para as escolhas que importam. Para escolher o almoço, não precisa.',
    ],
    passos: [
      { titulo: 'Ache uma terceira saída', texto: '"Faço ou não faço?" é pouco. E se nenhuma das duas fosse possível?' },
      { titulo: 'Teste antes', texto: 'Um dia, uma semana, uma conversa com quem já passou por isso.' },
      { titulo: 'Tome distância', texto: 'Durma uma noite. O que você diria a um amigo no seu lugar?' },
      { titulo: 'Prepare-se para errar', texto: 'Se der errado, qual é o sinal? E o que você faz?' },
      { titulo: 'Anote a decisão e o motivo', texto: 'Daqui a meses, dá para aprender com ela.' },
    ],
    erro: 'Julgar a decisão só pelo resultado. Escolha boa às vezes dá azar, e escolha ruim às vezes dá sorte. Olhe também para como você decidiu.',
    pecas: [
      { desafio: 'desafio-decisao-saidas', marcada: true },
      { desafio: 'desafio-decisao-anote', marcada: true },
      { desafio: 'desafio-decisao-prazo', marcada: false },
    ],
    atalhos: [{ label: 'Abrir as Notas', to: 'arquivo' }],
  },
  {
    id: 'metacognicao',
    nome: 'Metacognição',
    frase: 'Perceber como você aprende',
    grupo: 'aprender',
    icone: 'bulb',
    resumo: [
      'O nome é difícil, a ideia não: é pensar sobre o próprio pensamento. Nos estudos, é notar a diferença entre "li e pareceu fácil" e "consigo explicar sem olhar".',
      'Reler dá sensação de saber. Tentar lembrar mostra o que você sabe de verdade. Para ir mais fundo no hábito de rever o que se pensa, há o livro "Pense de novo", de Adam Grant.',
    ],
    passos: [
      { titulo: 'Antes: o que eu já sei?', texto: 'E o que quero saber no fim? Uma linha para cada.' },
      { titulo: 'Durante: estou entendendo?', texto: 'Pare a cada parte e diga com as suas palavras.' },
      { titulo: 'Depois: explique sem olhar', texto: 'Onde travar, é ali que falta estudar.' },
      { titulo: 'Ajuste o jeito', texto: 'Não funcionou? Mude o método antes de culpar a cabeça.' },
    ],
    erro: 'Confundir reconhecer com saber. O texto parece conhecido porque você acabou de ver, e não porque aprendeu.',
    pecas: [
      { desafio: 'desafio-metacog-explique', marcada: true },
      { desafio: 'desafio-metacog-compare', marcada: true },
      { desafio: 'desafio-metacog-duvida', marcada: false },
    ],
    atalhos: [
      { label: 'Abrir o Revisar', to: 'revisar' },
      { label: 'Meus notebooks', to: 'estudos/notebooks' },
    ],
  },
  {
    id: 'para',
    nome: 'P.A.R.A.',
    frase: 'Um lugar para cada ideia',
    grupo: 'aprender',
    icone: 'folder',
    resumo: [
      'Criado por Tiago Forte, organiza tudo o que você guarda em quatro lugares: Projetos, Áreas, Recursos e Arquivo. A pergunta não é "sobre o que é isto?", e sim "onde vou usar isto?".',
      'Serve para notas, arquivos e pastas. O objetivo é achar na hora em que precisa, e não ter a coleção mais bonita.',
    ],
    passos: [
      { titulo: 'Projetos: têm fim', texto: 'Uma viagem, uma mudança, uma prova. São os que você está tocando agora.' },
      { titulo: 'Áreas: não acabam', texto: 'Saúde, casa, dinheiro, família. Pedem cuidado sempre.' },
      { titulo: 'Recursos: assuntos de interesse', texto: 'Receitas, geopolítica, fotografia. Guarde com uma frase sua.' },
      { titulo: 'Arquivo: o que parou', texto: 'Projeto terminado e assunto esfriado saem da frente, sem apagar.' },
      { titulo: 'Olhe uma vez por semana', texto: 'O que mudou de lugar? Dez minutos bastam.' },
    ],
    erro: 'Passar a tarde criando pastas. Comece pelos projetos de agora e deixe o resto se organizar conforme você usa.',
    pecas: [
      { desafio: 'desafio-para-projetos', marcada: true },
      { desafio: 'desafio-para-frase', marcada: true },
      { desafio: 'desafio-para-arquive', marcada: false },
    ],
    atalhos: [
      { label: 'Abrir as Notas', to: 'arquivo' },
      { label: 'Meus notebooks', to: 'estudos/notebooks' },
    ],
  },
];

export const metodoById = (id: string): Metodo | null => METODOS.find((m) => m.id === id) ?? null;
