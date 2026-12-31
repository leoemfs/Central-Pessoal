import { GuideSheet, type GuideStep } from './Guia';

/** E43 + E103: os 5 passos do guia "Como usar Eventos". Abre pelo ⋮ de qualquer tela de Eventos e por Como usar o app. */
export const EVENTOS_STEPS: GuideStep[] = [
  {
    icon: 'star',
    title: 'Um evento do seu jeito',
    text: [
      'Um evento junta **desafios por um tempo**. Ex.: "Modo Caverna · 30 dias". Toque no **+** para criar.',
      'Em **Em andamento** ficam os de agora; em **Anteriores**, as Metamorfoses dos outros anos.',
    ],
    to: 'Eventos',
    go: 'eventos',
  },
  {
    icon: 'flag',
    title: 'Desafios são as peças',
    text: [
      'No cartão do evento, ponha **desafios do banco**. Tocar numa peça troca ou tira.',
      '**Todo dia** e **Parar de** viram hábito em Corpo e mente; **Uma vez** vira tarefa. Em **Desafios**, mude os textos e crie os seus.',
    ],
    to: 'Desafios',
    go: 'desafios',
  },
  {
    icon: 'pause',
    title: 'Pausar sem perder nada',
    text: [
      'A **chave** do cartão pausa o evento. Os hábitos e a rotina dele pausam junto e voltam quando você ligar de novo.',
    ],
  },
  {
    icon: 'gauge',
    title: 'Carga: até 10 pontos',
    text: [
      'Cada hábito, rotina, desafio aberto e evento ativo vale **1 ponto**. Sono e água não contam.',
      'Passou de **10**, o app pede para **pausar algo antes** de pôr mais. Toque no medidor para ver o que ocupa.',
    ],
  },
  {
    icon: 'notePen',
    title: 'Metamorfose, uma vez por ano',
    text: [
      'De **1º de dezembro a 31 de janeiro**, o convite para planejar o ano aparece no Início e no sino. É opcional.',
      'O texto que você assina fica em **Compromisso**, e dá para rever quando quiser.',
    ],
    to: 'Compromisso',
    go: 'compromisso',
  },
];

export function EventosGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="eventos" label="Eventos" steps={EVENTOS_STEPS} onClose={onClose} />;
}
