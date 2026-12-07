import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 6 passos do guia "Como usar Núcleo". */
export const NUCLEO_STEPS: GuideStep[] = [
  {
    icon: 'sprout',
    title: 'As três abas',
    text: [
      '**Hábitos** (rituais, a construir ou abandonar), **Mente** e **Corpo**.',
      'Deslize para o lado ou toque na aba para trocar.',
    ],
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: [
      'O + cria um **ritual** ou um **hábito**: dias da semana, período, horário e o gatilho "depois de…".',
      'Hábito a construir tem meta de dias (padrão 66) até virar ritual.',
    ],
    to: 'Criar um ritual ou hábito',
    go: 'nucleo/novo',
  },
  {
    icon: 'checkCircle',
    title: 'Marque o dia',
    text: [
      'Toque no círculo para marcar. A sequência só conta os dias da rotina, e o app avisa para **não falhar duas vezes**.',
      'Tocar no nome abre os detalhes: **pausar**, **arquivar** ou editar.',
    ],
  },
  {
    icon: 'heartPulse',
    title: 'Mente e Corpo',
    text: [
      '**Mente**: meditação, respiração e "Três coisas boas". **Corpo**: treino em casa, fichas, alongamentos e caminhada.',
      'Hábito ligado a uma prática ganha o botão **Iniciar** e é marcado sozinho ao concluir.',
      'Durante a prática, a **voz** fala os passos. O botão de som, no topo, troca entre Sino e voz, Só sino e Silêncio.',
    ],
    to: 'Ver as práticas de Mente',
    go: 'nucleo/mente',
  },
  {
    icon: 'bars',
    title: 'Progresso',
    text: [
      'Na barra de baixo, à direita da casa do Núcleo.',
      'Mostra constância, sequências, os atributos e o histórico das práticas (meditações, treinos, km).',
    ],
    to: 'Abrir o Progresso',
    go: 'progresso',
  },
  {
    icon: 'clock',
    title: 'Rotinas',
    text: [
      'Na barra de baixo, à esquerda da casa do Núcleo.',
      '**Modelos de dia** (estudos, relaxar…) com **blocos de horário**; na aba **Semana**, o modelo de cada dia. Dá para **trocar o de hoje** ou **pular hoje** sem adiar nada.',
      'O modelo pode ter **2 ou mais noites** (longa e curta): por volta das 21:30 o Início pergunta **"Como vai ser a noite?"**. No fim do dia, o resumo **"Hoje: 5 de 7 blocos"**, sem culpa; blocos feitos entram nas **Missões** da Jornada e na **Revisão semanal**.',
      'O cartão da rotina na casa do Núcleo começa oculto: ligue em ⋮ › Personalizar cartões.',
    ],
    to: 'Abrir as Rotinas',
    go: 'rotinas',
  },
];

export function NucleoGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="nucleo" label="Núcleo" steps={NUCLEO_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez no Núcleo (arquivado em `settings.guidesOff`). */
export function NucleoGuideCard() {
  return <GuideCard id="nucleo" label="Núcleo" summary="Seis passos rápidos: abas, botão +, marcar o dia, Mente e Corpo, Progresso e Rotinas." steps={NUCLEO_STEPS} />;
}
