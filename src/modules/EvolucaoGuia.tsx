import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 6 passos do guia "Como usar Evolução" (id interno `objetivos`). */
export const EVOLUCAO_STEPS: GuideStep[] = [
  {
    icon: 'trendUp',
    title: 'Metas, Revisões e Perfil',
    text: ['A casa da Evolução tem três abas: **Metas**, **Revisões** e **Perfil**.', 'Toque na aba ou deslize para o lado para trocar.'],
  },
  {
    icon: 'target',
    title: 'Todas as suas metas juntas',
    text: [
      'Caixinhas, hábitos, estudos, orçamento e metas próprias aparecem na mesma lista. Cada uma continua morando no módulo dela.',
      'Use as fichas para ver uma área, ou toque em **Andando** e **Atrasadas** para filtrar.',
    ],
    to: 'Ver as metas',
    go: 'objetivos/area-todas',
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: ['O + cria meta de carreira, meta pessoal, caixinha, hábito e outras, e também abre a revisão da semana.'],
    to: 'Abrir o menu do +',
    go: 'objetivos/menu',
  },
  {
    icon: 'flag',
    title: 'Grandes e Concluídas',
    text: [
      '**Grandes**, à esquerda na barra, junta várias metas num objetivo só, e o anel mostra a média delas.',
      'Uma **tarefa** também pode fazer parte de um objetivo grande: na tarefa, escolha em **Faz parte de**. Ela aparece no objetivo, sem mudar o anel.',
      '**Concluídas**, à direita, guarda o que você já alcançou, por ano.',
    ],
    to: 'Abrir os objetivos grandes',
    go: 'grandes',
  },
  {
    icon: 'calendarCheck',
    title: 'Revisão da semana',
    text: ['Mostra como foi a semana em cada módulo que você usa e guarda o que você quer ajustar.', 'Os **rituais** também são conferidos ali, a partir do domingo.'],
    to: 'Fazer a revisão',
    go: 'objetivos/revisoes',
  },
  {
    icon: 'user',
    title: 'Perfil',
    text: ['Em **Conte sobre você**, suas respostas viram sugestões de hábitos, práticas e compromissos.', 'Em **O que o app sabe sobre você**, veja o que o app percebeu e o que você contou, e corrija ou exclua no ⋮.', '**Seu retrato** mostra, em frases, os seus padrões: seus melhores dias, o que virou costume e o que parou, como você alcança suas metas e o que você quis comparado com o que fez. O cartão aparece quando há registro suficiente.', 'O atalho **Você**, no menu, abre esta aba direto.'],
    to: 'Abrir o Perfil',
    go: 'objetivos/perfil',
  },
];

export function EvolucaoGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="objetivos" label="Evolução" steps={EVOLUCAO_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez na Evolução, na aba Metas (arquivado em `settings.guidesOff`). */
export function EvolucaoGuideCard() {
  return <GuideCard id="objetivos" label="Evolução" summary="Seis passos rápidos: abas, metas, botão +, Grandes, revisão e perfil." steps={EVOLUCAO_STEPS} />;
}
