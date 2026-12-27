import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os passos do guia "Como usar Crescer" (N20A). */
export const CRESCER_STEPS: GuideStep[] = [
  {
    icon: 'grow',
    title: 'Um cartão por dia',
    text: [
      'A casa do Crescer mostra **um texto curto por dia**, trocando de tema: Foco, Rotina, Mente, Autocuidado e Dinheiro. Amanhã muda sozinho.',
      'Toque em **Ler tudo** para abrir o texto. Ninguém cobra leitura: não leu hoje, ele continua na Biblioteca.',
      'Quer ver no Início? Em **+ Adicionar widget**, escolha **Leitura do dia**. Prefere um lembrete? Ligue **Ler o texto do dia** em Configurações › Notificações.',
    ],
  },
  {
    icon: 'bookmark',
    title: 'Salvar e marcar como lido',
    text: [
      '**Salvar** guarda o texto para achar rápido depois. No fim da leitura, **Marcar como lido** ajuda a saber o que falta.',
      'Com a **Jornada** ligada, ler o texto do dia dá **+1 de Sabedoria**, uma vez por dia.',
      'Em **Para fazer hoje**, **Fazer agora** leva a ideia para o **Destravar**, pronta para começar em 2 minutos.',
      'Tocou sem querer? Toque de novo e desfaz.',
    ],
  },
  {
    icon: 'book',
    title: 'Biblioteca',
    text: [
      'Na barra de baixo, à direita da casa: os **textos** juntos por tema. As fichas filtram e o botão **Salvos** mostra só os que você guardou.',
      'Os seus livros, cursos e materiais continuam na Biblioteca de **Estudos**.',
    ],
    to: 'Abrir a Biblioteca',
    go: 'leituras',
  },
  {
    icon: 'steps',
    title: 'Métodos',
    text: [
      'À esquerda da casa, em quatro tipos: **Foco** (como Pomodoro e Coma o sapo), **Hábitos** (como Kaizen), **Mente** (como Tomada de decisão) e **Aprender** (como P.A.R.A.). Cada um traz o resumo, como aplicar passo a passo e o erro mais comum.',
      'Escolha **um só** para experimentar. Alguns têm um atalho para a parte do app que já ajuda, como o Foco de Estudos.',
    ],
    to: 'Ver os métodos',
    go: 'metodos',
  },
  {
    icon: 'target',
    title: 'Virar desafio',
    text: [
      'Dentro do método, **Virar desafio** já traz peças prontas. Marque as que quer, escolha **7, 21, 30 dias ou sem fim** e toque em **Aceitar desafio**: nasce um evento, com os hábitos e as tarefas.',
      'A janela mostra a sua **carga** antes e depois. Passou de 10, o app pede para pausar algo antes. O método em uso aparece em **Aplicando agora**.',
    ],
    to: 'Ver os eventos',
    go: 'eventos',
  },
];

export function CrescerGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="crescer" label="Crescer" steps={CRESCER_STEPS} onClose={onClose} />;
}

export function CrescerGuideCard() {
  return <GuideCard id="crescer" label="Crescer" summary="Cinco passos: cartão do dia, salvar, Biblioteca, métodos e desafios." steps={CRESCER_STEPS} />;
}
