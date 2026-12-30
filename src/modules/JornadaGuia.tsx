import { GuideSheet, type GuideStep } from './Guia';

/** N2.31: os 6 passos do guia "Como usar a Jornada". Abre pelo ⋮ de qualquer tela da Jornada e por Como usar o app. */
export const JORNADA_STEPS: GuideStep[] = [
  {
    icon: 'sword',
    title: 'O que você faz vira XP',
    text: [
      'A Jornada lê o que você **já registra no app**: hábitos, tarefas, contas pagas, Diário, estudos. Cada um dá **XP**, **ouro** e pontos em 6 atributos.',
      'Não precisa anotar nada duas vezes. Desmarcou no módulo, o XP dele sai junto; marcou de novo, volta.',
      'Para ver quanto cada coisa vale, abra a **Ficha** e procure **Como ganhar XP e ouro**.',
    ],
    to: 'Abrir a Ficha',
    go: 'jornada/ficha',
  },
  {
    icon: 'target',
    title: 'Missões de hoje e da semana',
    text: [
      'As **missões de hoje** são os seus hábitos, tarefas e contas do dia. Marcar ali é o mesmo que marcar no módulo.',
      'As **missões da semana** seguem o seu ritmo. Não cumpriu? A missão some no fim da semana, **sem perder nada**.',
      'O **presente do dia** espera você na tela principal, só por abrir o app.',
    ],
    to: 'Ver as missões',
    go: 'jornada',
  },
  {
    icon: 'gift',
    title: 'Baús, Arsenal e Loja',
    text: [
      'Os **Baús** trazem ouro, cristais e itens. O que sai vai para o **Arsenal**, onde você veste elmo, roupa, botas, arma e enfeites.',
      'Na **Loja**, o ouro compra itens e móveis. O que ainda não dá aparece apagado, com quanto falta.',
      'Toque na cena para ver o personagem em **tela cheia**: tocar num espaço troca o item, segurar abre o Arsenal.',
    ],
    to: 'Abrir os Baús',
    go: 'jornada/baus',
  },
  {
    icon: 'heart',
    title: 'Pet e casa',
    text: [
      'Em **Pet**, escolha o companheiro, o nome e a cor. Outros pets chegam com o nível, as conquistas e os chefes da Campanha.',
      'Em **Casa**, toque em **Entrar** para ver a sala: tocar num lugar troca o móvel, segurar abre a Loja.',
    ],
    to: 'Ver o pet',
    go: 'jornada/pet',
  },
  {
    icon: 'flag',
    title: 'Campanha e chefes',
    text: [
      'O mapa tem uma região para cada área da sua vida. Os objetivos são medidos pelo que você faz no app.',
      'Com os objetivos cumpridos, aparece o **chefe**: cada missão cumprida é um golpe. Se o prazo acabar, ele foge e volta depois, e **você não perde nada**.',
    ],
    to: 'Abrir o mapa',
    go: 'jornada/campanha',
  },
  {
    icon: 'play',
    title: 'Mini games, Codex e pausa',
    text: [
      'Os **Mini games** dão fichas nos primeiros **30 minutos** de cada dia; depois, dá para continuar só por diversão. Com as fichas, você compra petiscos e enfeites para o pet. Segure um cartão para mudar a ordem.',
      'O **Codex** mostra tudo o que existe e a dica do que falta. Em **Estudos**, cada área que você estuda ganha um selo, que sobe de comum para raro e épico.',
      'No **⋮** ficam Mudar aparência, a chuva e **Pausar a Jornada**: pausada, tudo fica guardado e o XP continua contando.',
    ],
    to: 'Abrir os Mini games',
    go: 'jornada/jogos',
  },
];

export function JornadaGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="jornada" label="a Jornada" steps={JORNADA_STEPS} onClose={onClose} />;
}
