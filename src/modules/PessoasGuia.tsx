import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 4 passos do guia "Como usar Pessoas" (N17.1). */
export const PESSOAS_STEPS: GuideStep[] = [
  {
    icon: 'people',
    title: 'Quem importa para você',
    text: [
      'Toque no **+** e anote o nome, **o que a pessoa é para você** (mãe, melhor amigo…) e o grupo: Família, Amigos, Trabalho ou Outros.',
      'Tocar na pessoa abre o **perfil**; **Editar** no topo muda os dados. Escreva **o que ela significa pra você**: ajuda a lembrar do que vale a pena.',
      '**Fotos juntos**: as fotos do **Diário** aparecem no perfil quando a pessoa é marcada em **Com quem foi o dia**.',
    ],
    to: 'Adicionar uma pessoa',
    go: 'pessoas/nova',
  },
  {
    icon: 'phone',
    title: 'Telefone e endereço',
    text: ['Com o telefone anotado, a ficha da pessoa ganha os botões **Ligar** e **Mensagem** (WhatsApp).', 'Com o **endereço** anotado (texto ou link do Google Maps), o cartão Contato ganha **Ver no mapa**.'],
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
      'Na barra de baixo, à direita da casa: toque em **Vi** ou **Falei** quando encontrar ou falar com alguém hoje.',
      'Na ficha da pessoa, escolha **de quanto em quanto tempo** quer ter contato. Passou do prazo, o sino lembra de leve (e o **Falei hoje** já resolve). Com visita ou compromisso marcado com a pessoa, ele espera.',
      'Marque uma **visita** na ficha: ela entra na Agenda. Existe vida fora do celular!',
      'De vez em quando o Início mostra uma frase leve; depois de um tempo seguido no app, o sino convida a mandar mensagem a alguém (liga e desliga em Configurações › Notificações). Na **Revisão da semana**, veja com quem você esteve.',
      'No Início, o widget **Faz tempo que não vê** mostra, com carinho, quem está há tempo sem contato (com **Vi hoje**). No **Diário**, marque **com quem foi o dia**: já conta como **Vi** naquele dia. No **Humor**, os nomes da sua lista aparecem no grupo Pessoas.',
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
