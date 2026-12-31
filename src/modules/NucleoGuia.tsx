import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43 + PE2: os 6 passos do guia "Como usar Corpo e mente". */
export const NUCLEO_STEPS: GuideStep[] = [
  {
    icon: 'sprout',
    title: 'As cinco abas',
    text: [
      '**Hoje** (rotina de agora, água, sono, remédios, dieta e consultas), **Hábitos** (rituais, a construir ou abandonar), **Mente**, **Treino** e **Saúde** (dieta, remédios, consultas e medidas).',
      'Deslize para o lado ou toque na aba para trocar. Núcleo e Saúde viraram este módulo; nada se perdeu.',
    ],
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: [
      'O + primeiro **registra** (água, sono, cochilo) e depois **cria**: hábito, rotina, remédio, plano de dieta, consulta.',
      'Ritual ou hábito: dias da semana, período, horário e o gatilho "depois de…".',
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
      '**Marcar uma vez só**: hábito, água e sono já concluem o bloco ligado a eles na **rotina**, e **Feito** no bloco marca o hábito. Desfazer vale nos dois.',
      '**Saúde em 1 toque** (aba **Hoje**): **Segui tudo hoje** na dieta (depois mude só as exceções), **Tomei os das 08:00** nos remédios da mesma hora (também na **rotina**), **Foi assim** no sono e **Bati a meta** na água.',
      '**Remédio com pausa e estoque**: no cadastro, **Com pausa** serve para a cartela de 21 dias com 7 de descanso, e **Quantos ainda tem** desconta a cada **Tomei** e avisa no sino antes de faltar.',
      '**Meta e plano de sono**: a noite e os cochilos enchem a mesma barra. Em **+ › Plano de sono**, programe horários por alguns dias; o sino lembra, e no fim aparece o planejado e o registrado (depois, em **Progresso › Saúde**).',
      '**Hora da refeição**: com um plano em **Saúde › Dieta**, ligue **Refeições** em **Configurações › Notificações**.',
      '**Hábitos que se marcam sozinhos**: ligue o da **dieta** em **Saúde › Dieta** e o de **dormir no horário** no fim da aba **Hoje**.',
      '**Ritual no automático**: hábito que virou ritual não precisa mais ser marcado; conta como feito e a **Revisão semanal** pergunta se ainda está firme. Para voltar a marcar, ligue **Marcar todo dia** nos detalhes.',
    ],
  },
  {
    icon: 'heartPulse',
    title: 'Mente e Treino',
    text: [
      '**Mente**: meditação, respiração e "Três coisas boas". **Treino**: treino em casa, fichas, alongamentos, yoga e caminhada. No **⋮**, **Ver em lista** ou **Ver em grade** muda o jeito das práticas nas duas abas.',
      '**Caminhada com GPS**: na tela **Preparar**, ligue **Medir com GPS** para ver km e ritmo. Só mede com a **tela acesa**; na esteira, deixe desligado e anote os km no fim.',
      '**⋮ › Ajustes de Corpo e mente**: som das práticas, peso e medidas, GPS e aquecimento da caminhada, tudo num lugar só.',
      'Hábito ligado a uma prática ganha o botão **Iniciar** e é marcado sozinho ao concluir.',
      '**Suas fichas de treino**: crie no **+ › Ficha de treino**, em branco ou copiando uma pronta. No **⋮** da ficha dá para editar, duplicar ou excluir. Na ficha aberta, **Fiz tudo** marca todas as séries.',
      '**Meta da semana**: em **Treino em casa**, toque no número (ex.: 1/3) para escolher quantos dias. Conta qualquer treino, em casa ou das suas fichas.',
      '**Já treinei hoje**: treinou sem abrir a ficha? Um toque conta na semana e marca o hábito e o bloco ligados a **Treino**.',
    ],
    to: 'Ver as práticas de Mente',
    go: 'nucleo/mente',
  },
  {
    icon: 'bars',
    title: 'Progresso',
    text: [
      'Na barra de baixo, à direita da casa de Corpo e mente.',
      'Duas partes: **Hábitos** (constância, sequências, atributos e o histórico das práticas) e **Saúde** (água, sono, remédios e dieta, uma semana por vez).',
    ],
    to: 'Abrir o Progresso',
    go: 'progresso',
  },
  {
    icon: 'clock',
    title: 'Rotinas',
    text: [
      'Na barra de baixo, à esquerda da casa de Corpo e mente.',
      '**Modelos de dia** (estudos, relaxar…) com **blocos de horário**; na aba **Semana**, o modelo de cada dia. Dá para **trocar o de hoje** ou **pular hoje** sem adiar nada.',
      'O modelo pode ter **2 ou mais noites** (longa e curta): por volta das 21:30 o Início pergunta **"Como vai ser a noite?"**. No fim do dia, o resumo **"Hoje: 5 de 7 blocos"**, sem culpa; blocos feitos entram nas **Missões** da Jornada e na **Revisão semanal**.',
      'A rotina de agora aparece na aba **Hoje**.',
    ],
    to: 'Abrir as Rotinas',
    go: 'rotinas',
  },
];

export function NucleoGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="nucleo" label="Corpo e mente" steps={NUCLEO_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez no Núcleo (arquivado em `settings.guidesOff`). */
export function NucleoGuideCard() {
  return <GuideCard id="nucleo" label="Corpo e mente" summary="Seis passos rápidos: abas, botão +, marcar o dia, Mente e Treino, Progresso e Rotinas." steps={NUCLEO_STEPS} />;
}
