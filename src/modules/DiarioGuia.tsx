import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os passos do guia "Como usar Diário". */
export const DIARIO_STEPS: GuideStep[] = [
  {
    icon: 'journal',
    title: 'Seu feed',
    text: [
      'O registro mais novo fica no topo, aberto; os anteriores ficam recolhidos. Toque em **Expandir registro** para ler.',
      'O mês fica abaixo do título: toque nele para escolher outro, com quantos registros cada mês tem.',
    ],
  },
  {
    icon: 'moon',
    title: 'Fechar o dia',
    text: [
      'No **+ › Fechar o dia**, no aviso das 21:30 ou, das 20h às 4h, no widget **Humor do dia**. O rosto e **Fechar o dia** já bastam: dois toques.',
      'Se quiser, escreva uma linha ou **Três coisas boas**. Sem texto, só o humor é guardado. Até as 4h, ainda fecha o dia anterior.',
      '**Seu dia** junta sozinho hábitos, tarefas, treino, sono, água e gastos, e aparece no registro mais recente de cada dia.',
    ],
    to: 'Fechar o dia',
    go: 'diario/fechar',
  },
  {
    icon: 'plus',
    title: 'Escreva pelo botão +',
    text: [
      'No **+ › Atualização no diário**.',
      'Data e hora entram sozinhas. A **pergunta do dia** ajuda a começar e pode virar o título.',
      'No celular, a tela é só o texto: a **etiqueta** fica no alto, e fotos, **áudio** de até 10 minutos, pessoas, resumo e cor ficam no **⋮**. **Sair já guarda**.',
      'Ao editar no celular, toque na **data**, no alto, para mudar o dia e a hora.',
    ],
    to: 'Escrever agora',
    go: 'diario/nova',
  },
  {
    icon: 'tag',
    title: 'Etiquetas, busca e ordem',
    text: [
      'As **fichas** no topo (Pessoal, Trabalho…) mostram só os registros daquela etiqueta.',
      'No **⋮** ficam a ordem (mais antigos ou mais recentes primeiro) e, por último, a busca em todos os registros.',
    ],
  },
  {
    icon: 'calendarCheck',
    title: 'Esta semana',
    text: [
      '**Esta semana** mostra os dias em que você escreveu, os dias seguidos e o seu ritmo.',
    ],
  },
  {
    icon: 'image',
    title: 'Memórias',
    text: [
      'Na barra de baixo, à direita da casa do Diário.',
      '**Marco**: 1 mês ou 1 ano de Diário, 100 registros… com o seu primeiro registro. Aparece por 30 dias.',
      '**Neste dia** traz o que você escreveu há 1 mês, 6 meses e 1 ano, quando houver.',
      '**Uma lembrança boa** sorteia um registro de um dia marcado como Ótimo no Humor; toque em Outra para trocar.',
      '**Aniversários chegando** junta os aniversários de Pessoas e as suas **datas especiais** (crie no + ou no ⋮), nos próximos 30 dias, com quantos anos faz.',
      '**Conquistas guardadas**: metas concluídas, seu recorde de dias seguidos escrevendo, ciclos de estudo terminados e dias ótimos do mês.',
    ],
    to: 'Abrir Memórias',
    go: 'memorias',
  },
  {
    icon: 'smile',
    title: 'Humor',
    text: [
      'Na barra de baixo, à esquerda da casa do Diário. Marque como foi o dia, de 😞 a 😄.',
      'A anotação do humor vira um registro no Diário.',
      '**Exercício** e **Sono** são marcados pelo app: treino ou caminhada do dia, e noite com menos de 7h, mais de 9h ou em que você acordou cansado. Toque para tirar.',
    ],
    to: 'Abrir o Humor',
    go: 'humor',
  },
  {
    icon: 'calendarCheck',
    title: 'Revisão da semana',
    text: [
      'Agora mora em Evolução › Revisões.',
      'Junta a semana: rotina, gastos, agenda, estudos e diário, com uma reflexão que fica salva aqui no Diário.',
    ],
    to: 'Abrir a Revisão',
    go: 'objetivos/revisoes',
  },
];

export function DiarioGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="diario" label="Diário" steps={DIARIO_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez no Diário (arquivado em `settings.guidesOff`). */
export function DiarioGuideCard() {
  return <GuideCard id="diario" label="Diário" summary="Oito passos rápidos: feed, Fechar o dia, botão +, etiquetas, semana, memórias, humor e revisão." steps={DIARIO_STEPS} />;
}
