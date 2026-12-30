import { GuideCard, GuideSheet, type GuideStep } from './Guia';

/** E43: os 7 passos do guia "Como usar Listas". */
export const LISTAS_STEPS: GuideStep[] = [
  {
    icon: 'listChecks',
    title: 'Listas por categoria',
    text: [
      'As fichas no topo separam as categorias: **Mercado**, **Cozinha**, **Roupas**, **Casa**, **Viagem**, **Filmes e séries** e as que você criar.',
      'Cada categoria tem o seu jeito (mercado, compras, receita ou checklist). Lista fixada aparece no Início.',
    ],
  },
  {
    icon: 'plus',
    title: 'Crie pelo botão +',
    text: [
      'O + cria uma **lista nova**, uma **receita** ou guarda um **filme ou série**.',
      'Por último, separado, ficam as **Categorias**: crie, mude o nome, a cor e a ordem, ou exclua.',
    ],
    to: 'Criar uma lista',
    go: 'listas/nova',
  },
  {
    icon: 'bag',
    title: 'Lista de mercado',
    text: [
      'Escreva na caixa **Adicionar** (ex.: "arroz 5 kg"): o item já vem com o preço que você anotou em **Preços**. Na dúvida, ele pergunta **Qual é?**.',
      'Ao marcar, o item desce para **No carrinho** e o app pergunta quanto custou.',
      'No fim, **Concluir compra** lança a despesa em Finanças.',
    ],
  },
  {
    icon: 'pot',
    title: 'Receitas na Cozinha',
    text: [
      'Mude as **porções** e as quantidades se ajustam sozinhas.',
      'Um toque manda os ingredientes para a **lista de mercado**.',
    ],
    to: 'Ver as receitas',
    go: 'listas/cozinha',
  },
  {
    icon: 'play',
    title: 'Filmes e séries',
    text: [
      'Guarde o que quer ver, com **onde assistir**, link, nota e quem indicou. Em série, o **+1 ep** marca onde você parou.',
      'No Android, com o app instalado: **Compartilhar › MyKhaos** no Instagram, no TikTok ou no YouTube já traz o link.',
    ],
    to: 'Guardar um filme ou série',
    go: 'listas/filme',
  },
  {
    icon: 'receipt',
    title: 'Compras',
    text: [
      'Aba **Compras**, no topo de Listas (Listas mora em Notas: 3º espaço da barra de baixo).',
      'Mostra as compras concluídas, com total e loja. Tocar numa compra abre a despesa em Finanças.',
    ],
    to: 'Abrir as compras',
    go: 'compras',
  },
  {
    icon: 'tag',
    title: 'Preços',
    text: [
      'Aba **Preços**, no topo de Listas. As **Receitas** ficam no ⋮.',
      'Anote preços no mercado e compare por unidade (R$/kg, R$/L). O cartão **Sem preço** junta o que falta preço.',
    ],
    to: 'Abrir os preços',
    go: 'precos',
  },
];

export function ListasGuideSheet({ onClose }: { onClose: () => void }) {
  return <GuideSheet id="listas" label="Listas" steps={LISTAS_STEPS} onClose={onClose} />;
}

/** Cartão da 1ª vez em Listas (arquivado em `settings.guidesOff`). */
export function ListasGuideCard() {
  return <GuideCard id="listas" label="Listas" summary="Sete passos rápidos: categorias, botão +, mercado, receitas, filmes e séries, Compras e Preços." steps={LISTAS_STEPS} />;
}
