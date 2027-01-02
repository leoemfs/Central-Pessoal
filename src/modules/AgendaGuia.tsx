import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 6 passos do guia "Como usar Agenda". */
export const AGENDA_STEPS: GuideStep[] = [
  {
    icon: 'calendar',
    title: 'O calendário',
    text: [
      'A casa da Agenda mostra o mês. Use as setas ou toque no nome do mês para escolher outro.',
      'Os pontinhos mostram o que há no dia: **compromisso**, **tarefa** e **conta a pagar** (de Finanças).',
    ],
  },
  {
    icon: 'calendarCheck',
    title: 'Toque num dia para ver o dia',
    text: [
      'Tocando no dia, você vê tudo dele junto e pode criar um compromisso ou uma tarefa já naquela data.',
      'Para ver hoje, é só tocar no dia de hoje (ele vem marcado).',
    ],
    to: 'Ver o dia de hoje',
    go: 'agenda/hoje',
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: [
      'Na Agenda, o + marca um **compromisso** (data e hora). Em Tarefas, cria uma **tarefa**.',
      'Pelo + do Início também dá para escolher Tarefa ou Compromisso.',
      'Em **Escreva do seu jeito**, no topo, escreva "dentista sexta 15h" e o app preenche título, data, hora e local. Vale também nos widgets do Início. Ou **segure o +** e fale.',
      'Em **Repetir**, o compromisso volta toda semana, todo mês ou todo ano. Ao mudar ou excluir, você escolhe **só este dia** ou **este e os próximos**; os dias antes ficam como estão.',
      'No compromisso, o botão **Pessoas** marca quem vai estar com você, e **Ver no mapa** abre o local (texto ou link do Google Maps) no mapa.',
    ],
    to: 'Marcar um compromisso',
    go: 'agenda/novo-compromisso',
  },
  {
    icon: 'tasks',
    title: 'Tarefas',
    text: [
      'Na barra de baixo, ao lado da Agenda. Na barra **Fixa**, é uma aba no topo, e mostra as do **mês** escolhido: as atrasadas e as sem prazo aparecem no mês atual.',
      'Filtre por **Pendentes**, **Hoje e atrasadas** ou **Concluídas**. Toque no círculo para concluir.',
      'Em **Repetir**, a tarefa volta toda semana, todo mês ou todo ano: ao concluir uma, a **próxima** aparece sozinha, com a data contada do **prazo**. Para o que é de todo dia, use **Hábitos** ou **Rotinas**.',
      'Ao mudar o prazo ou excluir uma que se repete, você escolhe **só desta vez** ou **esta e as próximas**. Mudar o resto (título, etiqueta) passa para as próximas, sem perguntar.',
      'Reabriu uma concluída? A próxima sai, se você ainda não mexeu nela. Excluir no **Google Tarefas** faz a tarefa parar de repetir.',
    ],
    to: 'Abrir as tarefas',
    go: 'tarefas',
  },
  {
    icon: 'bell',
    title: '🔔 Me lembrar',
    text: [
      'Tarefas, compromissos e reuniões têm o interruptor **Me lembrar**. Ligado, o aviso vai para o **Google Agenda**, que avisa no celular.',
      'Compromisso: 30 min antes (sem hora, às 9h). Tarefa: às 9h do prazo. Contas avisam pelas Configurações do Google Agenda.',
    ],
  },
  {
    icon: 'list',
    title: 'Próximos',
    text: [
      'Na barra de baixo, ao lado da Agenda. Na barra **Fixa**, é uma aba no topo.',
      'Junta compromissos, tarefas e contas dos **próximos 30 dias** (na barra Fixa, do **mês** escolhido), em ordem. O que tem aviso aparece com 🔔.',
    ],
    to: 'Abrir os Próximos',
    go: 'proximos',
  },
];

export function AgendaGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="agenda" label="Agenda" steps={AGENDA_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez na Agenda (arquivado em `settings.guidesOff`). */
export function AgendaGuideCard() {
  return <GuideCard id="agenda" label="Agenda" summary="Seis passos rápidos: calendário, dia, botão +, tarefas, Me lembrar e Próximos." steps={AGENDA_STEPS} />;
}
