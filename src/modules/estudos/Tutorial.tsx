import { GuideCard, GuideSheet, type GuideStep } from '../Guia';
import { useStudy } from './shared';

/** Os passos do tutorial de Estudos (M72e): o caminho único Escolher → Estudar → Explicar → Lembrar → Praticar. */
export const STUDY_STEPS: GuideStep[] = [
  {
    icon: 'library',
    title: 'Escolher',
    text: [
      'Tudo começa por um **curso**. Em **Importar curso**, o app monta um pedido para você colar numa IA; ela devolve um arquivo e o app cria o curso inteiro: trilhas, tópicos, textos, perguntas e projeto.',
      'Para começar já, toque em **Adicionar** no **Curso do app: Inglês Completo**, no topo da mesma tela: do zero ao C2, com perguntas, provas e um projeto de 30 dias no fim. Se faltar alguma parte na sua Biblioteca, o cartão avisa.',
      'Ainda sem curso? Guarde o tema em **Biblioteca › Quero aprender**, com o motivo: **Curiosidade**, **Profissional**, **Pessoal** ou um seu. Quando quiser, abra o tema e comece por um **curso**, um **notebook** ou um **horário na Semana**. Até lá, ele não gera aviso.',
      'Os cursos ficam na **Biblioteca**. Abra um e toque em **Começar**: o app cria o ciclo com os tópicos na ordem do curso.',
    ],
    to: 'Importar um curso',
    go: 'estudos/importar-curso',
  },
  {
    icon: 'timer',
    title: 'Estudar',
    text: [
      'Toque em **Estudar agora**, no cartão **Hoje** ou na página do curso: o app abre o texto do próximo tópico e liga o **Foco** em Pomodoro (25 min de foco e 5 de pausa).',
      'Prefere outros tempos? **⋮ › Ajustes de Estudos** › **Tempos do Pomodoro**.',
      'Anote no próprio texto, como num caderno. O tempo de foco conta na **meta da Semana**, na Revisão e dá Inteligência na Jornada.',
      'Texto comprido? O **Índice** mostra as páginas e os títulos, com a marca de onde você está; toque para pular. No celular, fica em **⋮ › Índice**. Os títulos vêm do menu **Estilo**, na barra do texto.',
      'Em **Ciclos › Semana**, toque num horário para marcar, mudar o dia ou pular. **Marcar como estudado** também conclui o tópico no ciclo.',
      'Com **10 minutos** de Foco, o horário da Semana e o bloco **Estudos** da rotina ficam feitos sozinhos. Tem um hábito de estudar? Edite e escolha **Estudos** em Ligado a uma prática.',
    ],
    to: 'Abrir a Biblioteca',
    go: 'estudos/biblioteca',
  },
  {
    icon: 'edit',
    title: 'Explicar',
    text: [
      'Terminou o tópico? Toque em **Concluí este tópico**, embaixo do texto.',
      'Escreva com **suas palavras** o que aprendeu e deixe até 6 perguntas com resposta curta. Explicar é o que mais fixa. Se o curso tem questionário, ele aparece aqui.',
      'Travou? No cartão **Estudar com o Claude**, embaixo do texto, escolha **Explicar mais fácil**, **Criar perguntas** ou **Corrigir minha explicação**. O app monta o pedido, você copia, cola no Claude e traz a resposta de volta. Nada sai do app sem você ver.',
    ],
  },
  {
    icon: 'restore',
    title: 'Lembrar',
    text: [
      'As perguntas voltam em **Revisar** (na barra de baixo) depois de 1, 3, 7, 21 e 60 dias. Tente lembrar **sem olhar**, depois veja a resposta.',
      '**Lembrei** espaça mais, **Não lembrei** volta amanhã. No máximo 20 por dia; o sino avisa quando há revisões.',
    ],
    to: 'Abrir o Revisar',
    go: 'revisar',
  },
  {
    icon: 'target',
    title: 'Praticar',
    text: [
      'No fim da página do curso fica o **Projeto**: marque as entregas conforme faz. Cada trilha pode ter uma **Prova**.',
      'Projeto concluído pode ir para o currículo, em **Carreira**. Notebooks livres, Materiais (na Biblioteca) e Mapas mentais continuam à mão para o que for seu.',
      'Em **Meus notebooks**, organize por **categorias** (no **+**) e dê uma **capa** a cada notebook: cor e ícone, em **⋮ › Editar notebook**.',
      'Para levar para fora do app: na capa do notebook, **⋮ › Exportar (PDF ou Word)**. O do Word dá para mudar depois.',
      'Para levar **tudo de Estudos** a outro aparelho num arquivo: **⋮ › Exportar e importar Estudos**. Ele junta com o que já está lá. Com a conta Google ligada, isso já acontece sozinho.',
      'Em **Biblioteca › Livros**, anexe livros em **PDF ou EPUB** e leia no app: ele guarda a página onde você parou, as **marcas** e o progresso. Os livros ficam em prateleiras por **categoria** (no **+**). O arquivo fica só no aparelho; o backup guarda onde você parou.',
      'Apostila, exercício ou imagem de um assunto: anexe em **Arquivos desta página**, no notebook. Com a conta Google ligada, aparecem nos outros aparelhos.',
    ],
    to: 'Abrir a Biblioteca',
    go: 'estudos/biblioteca',
  },
];

/** Passo a passo de Estudos (guia comum, E43). */
export function TutorialSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="estudos" label="Estudos" steps={STUDY_STEPS} onClose={onClose} />;
}

/** Cartão "Como usar Estudos" (depois do cartão Hoje), com Arquivar (guardado em `study.tutorialOff`). */
export function TutorialCard() {
  const { study, set } = useStudy();
  return (
    <GuideCard
      id="estudos"
      label="Estudos"
      summary="Cinco passos: escolher, estudar, explicar, lembrar e praticar."
      steps={STUDY_STEPS}
      off={study.tutorialOff}
      onArchive={() => set((s) => ({ ...s, tutorialOff: true }))}
    />
  );
}
