import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 6 passos do guia "Como usar Notas" (id interno `arquivo`). */
export const NOTAS_STEPS: GuideStep[] = [
  {
    icon: 'note',
    title: 'Notas, Ideias e Listas',
    text: [
      'Aqui moram três coisas. Na barra de baixo: **Ideias** à esquerda, **Notas** no meio e **Listas** (mercado, receitas, compras) à direita.',
      'As fichas do topo mostram só as notas com aquela **etiqueta**. Em grade ou em lista? Troque no **⋮**.',
    ],
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: [
      'O + cria uma **nota** ou uma **ideia**. Ela é salva sozinha enquanto você escreve.',
      '**Nota em áudio** grava até 10 minutos. Você ouve antes de salvar, e o player fica no topo da nota.',
      'No **computador** (Chrome ou Edge), **Transcrever**, embaixo do áudio, transforma a fala em texto. Leva o tempo do áudio; você corrige e toca em **Colocar na nota**.',
      'Por último, separado, ficam as **Etiquetas**, as mesmas para notas e ideias: crie, mude o nome ou apague.',
    ],
    to: 'Criar uma nota',
    go: 'arquivo/nova',
  },
  {
    icon: 'edit',
    title: 'Etiquetas, cor e caixinhas',
    text: [
      'O **ícone da etiqueta**, no topo da nota, abre a lista: toque para marcar ou desmarcar, quantas quiser. **Nova etiqueta** cria ali mesmo.',
      'Digitando, aparece a barra com a **cor do cartão**, negrito, itálico, realce e lista. Ela rola para o lado, e o **desfazer** fica sempre à mostra. No celular, sem digitar, a cor e as caixinhas ficam no **⋮** da nota.',
      '**Caixinhas** transforma cada linha num item para marcar. Toque de novo e volta a ser texto.',
    ],
  },
  {
    icon: 'bell',
    title: 'Fixar, lembrar e arquivar',
    text: [
      '**Segure uma nota** na lista para marcar: o topo mostra fixar, lembrar, cor, etiquetas, arquivar e excluir. **Segure e arraste** para mudar o lugar dela.',
      'Dentro da nota, o **alfinete** deixa ela em primeiro, e a **caixa** arquiva. As arquivadas ficam no **⋮ › Arquivados** e podem voltar.',
      'No ⋮ da nota: **Lembrar mais tarde** (o aviso entra na Agenda), copiar o texto, virar ideia e excluir.',
    ],
    to: 'Ver os arquivados',
    go: 'notasarq',
  },
  {
    icon: 'send',
    title: 'Transformar e virar tarefa',
    text: [
      '**Transformar**, na barra de ferramentas ou no **⋮** da nota, faz dela uma tarefa, um compromisso, um notebook, uma lista ou uma meta. O texto vai junto, e a nota vai para Arquivados.',
      'Quer manter a nota aqui? No fim do mesmo menu, use **Virar tarefa** ou **Pôr na Agenda**.',
    ],
  },
  {
    icon: 'bulb',
    title: 'Banco de ideias',
    text: [
      'Em **Ideias**, escreva na linha do topo e toque em **Anotar**: a ideia fica guardada na hora.',
      'Abra a ideia para dizer se ela é **Nova**, está em **Pensando** ou ficou **Guardada**. A lista se organiza por essa situação.',
    ],
    to: 'Abrir as Ideias',
    go: 'ideias',
  },
];

export function NotasGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="arquivo" label="Notas" steps={NOTAS_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez em Notas (arquivado em `settings.guidesOff`). */
export function NotasGuideCard() {
  return <GuideCard id="arquivo" label="Notas" summary="Seis passos rápidos: Notas, Ideias e Listas, botão +, etiquetas, lembrar, transformar e banco de ideias." steps={NOTAS_STEPS} />;
}
