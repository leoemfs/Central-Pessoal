import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 4 passos do guia "Como usar Pessoas" (N17.1). */
export const PESSOAS_STEPS: GuideStep[] = [
  {
    icon: 'people',
    title: 'Quem importa para você',
    text: [
      'Toque no **+** e anote o nome, **o que a pessoa é para você** (mãe, melhor amigo…) e o grupo: Família, Amigos, Trabalho ou Outros.',
      'Uma frase de **por que ela importa** ajuda a lembrar do que vale a pena.',
    ],
    to: 'Adicionar uma pessoa',
    go: 'pessoas/nova',
  },
  {
    icon: 'phone',
    title: 'Ligar e mandar mensagem',
    text: ['Com o telefone anotado, a ficha da pessoa ganha os botões **Ligar** e **Mensagem** (WhatsApp).'],
  },
  {
    icon: 'cake',
    title: 'Aniversários',
    text: ['Na barra de baixo, à esquerda da casa de Pessoas: os aniversários do mais perto para o mais longe, com a idade quando o ano está anotado.'],
    to: 'Ver os aniversários',
    go: 'aniversarios',
  },
  {
    icon: 'check',
    title: 'Visitas',
    text: [
      'Na barra de baixo, à direita da casa: marque **Vi hoje** quando encontrar ou falar com alguém.',
      'Quem está há mais tempo sem encontro aparece primeiro. Existe vida fora do celular!',
    ],
    to: 'Abrir as visitas',
    go: 'visitas',
  },
];

export function PessoasGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="pessoas" label="Pessoas" steps={PESSOAS_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez em Pessoas (arquivado em `settings.guidesOff`). */
export function PessoasGuideCard() {
  return <GuideCard id="pessoas" label="Pessoas" summary="Quatro passos: quem importa, contato, aniversários e visitas." steps={PESSOAS_STEPS} />;
}
