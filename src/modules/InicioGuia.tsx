import { GuideSheet, type GuideStep } from './Guia';

/** E69: os passos do guia "Como usar o Início" (sino, avisos e widgets). */
export const INICIO_STEPS: GuideStep[] = [
  {
    icon: 'bell',
    title: 'O sino de avisos',
    text: [
      'No topo do Início, o **sino** mostra quantos avisos há: **vermelho** se algo venceu ou atrasou, **verde** se é só de hoje.',
      'Toque no sino ou **puxe-o para baixo** para abrir a central. Para fechar, empurre para cima ou toque fora.',
      'No **computador** e no **tablet deitado**, as Notificações ficam numa **coluna à direita**, sempre à vista. No computador, a **seta** de cada parte recolhe só ela. O **»** recolhe a coluna inteira; o sino da faixa abre de novo.',
    ],
  },
  {
    icon: 'edit',
    title: 'Escreva ou fale pelo +',
    text: [
      '**Toque no +** e em **Escreva qualquer coisa…**: "32 mercado", "dentista sexta 15h", "água 250". O app mostra o que entendeu enquanto você digita; depois, **Salvar**. No Android, **segurar o ícone do app** tem o atalho **Escrever**.',
      '**Segure o +**, fale e **solte**: "gastei 35 no mercado", "dentista sexta às 15h", "comprar leite e ovos". Vale em qualquer tela com o +. Para desistir, **deslize o dedo para o lado** e solte.',
      '**No iPhone**, quem ouve é o teclado: segure o +, solte e toque no **microfone do teclado**. Ele não aparece? Ligue em Ajustes › Geral › Teclado › **Ativar Ditado**.',
      '**A primeira palavra ajuda:** Compra, Entrada, Compromisso, Tarefa, Nota, Diário, Lista, Água, Remédio ou Marcar. Diga a conta ou o cartão pelo nome: "compra farmácia no débito conta Mercado Pago 27,50", "compra crédito PicPay roupas 3x de 47,50".',
      '**Marcar o que já existe:** "paguei a luz", "paguei a fatura do Nubank", "caiu o salário", "meta de água", "remédio 6:30", "tomei o remédio", "marcar leitura".',
      'Nas **Rotinas**: "pular o bloco de estudos", "terminei a leitura", "atrasar tudo 30 minutos". Nas **práticas**: "começar meditação", "fazer alongamento da lombar" (a prática abre direto).',
      'Sem internet, o app oferece gravar uma **nota em áudio**.',
      '**Para treinar sem salvar nada:** Como usar o app › **Falar com o app**. Lá fica também a lista de frases que ele entende.',
      'Falando, o app mostra **O que entendi** antes de salvar: **Salvar**, **Corrigir** ou **Cancelar**. **Trocar** muda o tipo (despesa, entrada, tarefa, compromisso, nota, diário, água ou lista).',
      'Só falar precisa de internet: quem transforma a fala em texto é o navegador (no Chrome, o serviço do Google). O app só ouve durante o gesto.',
    ],
  },
  {
    icon: 'check',
    title: 'Deslize os avisos',
    text: [
      'Para a **direita**: feito (paga a conta, conclui a tarefa, marca o hábito). Para a **esquerda**: dispensar (some até mudar).',
      'Sempre aparece **Desfazer**. Contas vencidas ficam até serem pagas.',
    ],
  },
  {
    icon: 'clock',
    title: 'Toque num aviso',
    text: [
      'Abre **Adiar** (1 hora, hoje à noite, amanhã, próxima semana), **Nova data** e **Editar** no módulo.',
      'Nos **Toques do dia**, **Tornar lembrete** escolhe texto, dias e horários, e o **Google Agenda** avisa no celular.',
      'Perguntas como "O salário caiu?" têm **Sim** e **Ainda não** (pergunta de novo amanhã).',
    ],
  },
  {
    icon: 'settings',
    title: 'Avisos e widgets',
    text: [
      'Em ⋮ › **Avisos e widgets** (ou no botão da central), escolha para contas, tarefas, compromissos, hábitos, orçamento e revisão: **Aviso** (no sino), **Widget** (no Início), **Os dois** (no Início e no sino) ou **Desligado**.',
      'Só aparece ali o que pode ser os dois.',
      'Usa hábitos ou remédios e ainda não os vê no Início? O cartão **Marcar com 1 toque** oferece **Pôr no Início**; **Agora não** fecha de vez.',
    ],
  },
  {
    icon: 'grid',
    title: 'Personalize segurando',
    text: [
      '**Segure** qualquer widget: tudo treme. **Arraste** para mudar o lugar; o **×** tira (com **Desfazer**).',
      'Embaixo de cada um: **P · M · G** troca o tamanho e o botão de cor deixa o widget **sem cor**. **+ Adicionar widget** traz de volta, por módulo. Também em ⋮ › **Personalizar**.',
    ],
  },
  {
    icon: 'calendar',
    title: 'Agenda e cores',
    text: [
      'O widget **Agenda** mostra a **Semana** (bolinhas nos dias com compromisso e os próximos 2) ou o **Mês**; a troca fica no próprio widget.',
      'As cores seguem a Aparência: no **Colorido** e no **Flat**, cada widget na cor do seu módulo; no **Monocromático**, tons da cor de destaque.',
    ],
  },
];

export function InicioGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="inicio" label="o Início" steps={INICIO_STEPS} onClose={onClose} />;
}
