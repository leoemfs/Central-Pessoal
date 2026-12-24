import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 6 passos do guia "Como usar Carreira". */
export const CARREIRA_STEPS: GuideStep[] = [
  {
    icon: 'briefcase',
    title: 'Trabalho e Currículo',
    text: [
      'A casa da Carreira tem duas abas: **Trabalho** (cargo, reuniões e projetos) e **Currículo**.',
      'Em **Trabalho atual**, registre cargo, empresa e salário. O salário fica escondido até você tocar.',
    ],
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: ['O + cria reunião, projeto, vaga, mudança de cargo ou salário e item do currículo.'],
    to: 'Abrir o menu do +',
    go: 'carreira/menu',
  },
  {
    icon: 'calendar',
    title: 'Reuniões e combinados',
    text: [
      'Guarde pauta, anotações, arquivos e os **combinados**. Ela entra sozinha na **Agenda**. Se **repete**, a próxima aparece quando o dia passa, com os combinados em aberto.',
      'No **⋮** de um combinado: **Virar tarefa** ou **Pôr na Agenda**. Concluir a tarefa marca o combinado também.',
    ],
    to: 'Criar uma reunião',
    go: 'carreira/reuniao',
  },
  {
    icon: 'tasks',
    title: 'Projetos do trabalho',
    text: ['Cada projeto tem prazo e **entregas** para marcar.', 'As datas aparecem sozinhas na **Agenda**, e as entregas também em **Tarefas**.'],
    to: 'Criar um projeto',
    go: 'carreira/projeto',
  },
  {
    icon: 'send',
    title: 'Vagas',
    text: [
      'Na barra de baixo, à direita da casa da Carreira. Cada vaga anda por etapas: **Interesse, Enviei, Entrevista e Proposta**.',
      'Marque o **próximo passo** com data e ele vai para a Agenda. Ao **avançar a etapa**, o passo que já passou sai sozinho.',
      'Encerrou como **Contratado**? O app abre o **Novo emprego** já preenchido.',
    ],
    to: 'Abrir as vagas',
    go: 'vagas',
  },
  {
    icon: 'book',
    title: 'Currículo e metas',
    text: [
      'Na aba **Currículo**, junte experiências, cursos e conquistas. No **⋮** dela: **Exportar em PDF** e **Trazer do LinkedIn**.',
      'As **Metas** de carreira ficam na barra, à esquerda, e moram em Evolução.',
    ],
    to: 'Abrir o currículo',
    go: 'carreira/curriculo',
  },
];

export function CarreiraGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="carreira" label="Carreira" steps={CARREIRA_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez na Carreira (arquivado em `settings.guidesOff`). */
export function CarreiraGuideCard() {
  return <GuideCard id="carreira" label="Carreira" summary="Seis passos rápidos: trabalho, botão +, reuniões, projetos, vagas e currículo." steps={CARREIRA_STEPS} />;
}
