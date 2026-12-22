import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os passos do guia "Como usar Crescer" (N20A). */
export const CRESCER_STEPS: GuideStep[] = [
  {
    icon: 'grow',
    title: 'Um cartão por dia',
    text: [
      'A casa do Crescer mostra **um texto curto por dia**, trocando de tema: Foco, Rotina, Mente, Autocuidado e Dinheiro. Amanhã muda sozinho.',
      'Toque em **Ler tudo** para abrir o texto. Ninguém cobra leitura: não leu hoje, ele continua na Biblioteca.',
    ],
  },
  {
    icon: 'bookmark',
    title: 'Salvar e marcar como lido',
    text: [
      '**Salvar** guarda o texto para achar rápido depois. No fim da leitura, **Marcar como lido** ajuda a saber o que falta.',
      'Tocou sem querer? Toque de novo e desfaz.',
    ],
  },
  {
    icon: 'book',
    title: 'Biblioteca',
    text: [
      'Na barra de baixo, à direita da casa: os **30 textos** juntos por tema. As fichas filtram e o botão **Salvos** mostra só os que você guardou.',
      'Os seus livros, cursos e materiais continuam na Biblioteca de **Estudos**.',
    ],
    to: 'Abrir a Biblioteca',
    go: 'leituras',
  },
  {
    icon: 'steps',
    title: 'Métodos',
    text: [
      'À esquerda da casa: **Kaizen, Hábitos atômicos, Modo Caverna, Pomodoro, Estoicismo e GTD**. Cada um traz o resumo, como aplicar passo a passo e o erro mais comum.',
      'Escolha **um só** para experimentar. Alguns têm um atalho para a parte do app que já ajuda, como o Foco de Estudos.',
    ],
    to: 'Ver os métodos',
    go: 'metodos',
  },
];

export function CrescerGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="crescer" label="Crescer" steps={CRESCER_STEPS} onClose={onClose} />;
}

export function CrescerGuideCard() {
  return <GuideCard id="crescer" label="Crescer" summary="Quatro passos: cartão do dia, salvar, Biblioteca e métodos." steps={CRESCER_STEPS} />;
}
