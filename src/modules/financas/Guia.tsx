import { GuideCard, GuideSheet, type GuideStep } from '../Guia';

/** E43: os 5 passos do guia "Como usar Finanças". */
export const FIN_STEPS: GuideStep[] = [
  {
    icon: 'wallet',
    title: 'As três abas',
    text: [
      'No topo ficam **Despesas**, **Entradas** e **Caixinhas**. Toque ou arraste para o lado para trocar.',
      'O mês fica logo abaixo das abas: use as setas ou toque no mês para escolher outro.',
      'Em **Contas por vencimento**, a **flecha** no canto do título troca a ordem da data: **↑** mais cedo primeiro, **↓** mais tarde primeiro.',
    ],
  },
  {
    icon: 'plus',
    title: 'Lance pelo botão +',
    text: [
      'O **+** lança uma despesa (conta, compra ou parcela), uma entrada, uma caixinha, uma conta ou um cartão.',
      'Na despesa, a **categoria do último gasto** já vem marcada e a descrição é opcional: basta o valor.',
      'Por último, separado, fica **Categorias**, para criar e arrumar as suas.',
    ],
    to: 'Abrir o +',
    go: 'financas/menu',
  },
  {
    icon: 'gauge',
    title: 'Controle',
    text: [
      'Na barra de baixo, à esquerda da casa de Finanças, com duas abas.',
      '**Orçamento**: um limite por categoria; o app avisa quando o gasto passa de **80%**. **Relatórios**: para onde foi o dinheiro no mês e nos últimos 6 meses; em **Ano**, o ano inteiro (saldo, entradas e despesas mês a mês, categorias e comparação com o ano anterior; tocar num mês abre ele), e o **Balanço das contas** (começo do mês, agora, quanto entrou e quanto saiu).',
    ],
    to: 'Abrir o Controle',
    go: 'controle',
  },
  {
    icon: 'bank',
    title: 'Contas e cartões',
    text: [
      'Na barra de baixo, à direita da casa de Finanças. Em **Contas**, cadastre o banco, o PicPay, o Mercado Pago e a carteira com o saldo de hoje. Despesa no **débito, Pix, boleto ou dinheiro** pergunta de qual conta saiu e desconta na hora; entrada soma na conta em que caiu.',
      'Em **Cartões** ficam o crédito (a compra entra sozinha na **fatura do mês certo**; ao **pagar a fatura**, escolha de qual conta saiu) e os vales, como VR e VA.',
    ],
    to: 'Ver as contas',
    go: 'contas',
  },
  {
    icon: 'piggy',
    title: 'Caixinhas',
    text: [
      'Guarde dinheiro para um objetivo, como uma viagem ou uma reserva.',
      'Cada caixinha tem **depósitos** e **retiradas**, e mostra quanto falta para a meta.',
      'Diga em **qual banco** ela fica: guardar tira do saldo dessa conta, e tirar devolve.',
    ],
    to: 'Ver as caixinhas',
    go: 'financas/caixinhas',
  },
];

export function FinGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="financas" label="Finanças" steps={FIN_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez em Finanças (arquivado em `settings.guidesOff`). */
export function FinGuideCard() {
  return <GuideCard id="financas" label="Finanças" summary="Cinco passos rápidos: abas, botão +, controle, contas e cartões, e caixinhas." steps={FIN_STEPS} />;
}
