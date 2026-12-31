# Vistoria das telas (E104)

> Situação: **feita em 30/12/2026**, app sem mudança (v0.395.0). É também a **parte 1 do E101** (iPhone).
> Um robô abriu as telas, as de dentro e as janelas, com dados fictícios e textos compridos de propósito, e mediu o que passa da borda, fica cortado ou foge do padrão. Os achados principais foram conferidos na foto; as dicas de campo e os tamanhos de letra e botão vêm só da medida.
> Robô e como repetir: [`scripts/vistoria/LEIA.md`](../../scripts/vistoria/LEIA.md). Os consertos são itens separados na Central: **C51 pronto na v0.397.0** (partes 1 e 2 e os cortados do celular na 3), **C52 e C53 na v0.399.0**; os outros esperam aprovação.

## Em resumo
- **Nenhuma tela quebrou** nem deu erro do app em nenhum aparelho.
- **No iPhone**, o que mais aparece é o **valor em dinheiro partido em duas linhas** (Finanças). Tem uma causa só e é conserto pequeno.
- **No celular**, 8 lugares passam da borda, quase sempre com nome ou valor comprido; em 4 deles, nos celulares estreitos, a tela inteira balança para o lado. No iPhone grande, só 1.
- **No tablet** quase tudo está certo. **No computador de 1280 px** (com o menu e as Notificações abertos), 5 cartões do Início saem cortados.
- **Vidro e sólido** dão a mesma lista. As janelas do Vidro são um pouco mais estreitas, então a Fatura e algumas dicas de campo só passam nele.

## 1. Só no iPhone
| Onde | O que acontece | Causa |
|---|---|---|
| **Finanças, Caixinhas e Entradas**: quadros do topo | O valor quebra no meio: "R$ 15.920," e "69" na linha de baixo. No iPhone de 375 px acontece já com "R$ 1.250,50"; nos de 390 e 393 px (os mais comuns), com "R$ 15.920,69"; no iPhone grande cabe | `word-break: keep-all` em `.summary-box .value` (`src/styles.css`): o motor do Safari quebra na vírgula e no ponto. Trocar por `white-space: nowrap` resolveu no teste, mas a letra também precisa diminuir: no Android de 360 px, que não quebra, o mesmo valor sai 10 px do quadro |

## 2. Passa da borda no celular
| Onde | O que acontece | Quanto |
|---|---|---|
| **Finanças › Entradas**, tabela Balanço | A coluna "Até agora" sai da tela. **No iPhone de 375 px acontece já com valores de mil reais** (no de 390, encosta na borda do cartão); no Android e nos tablets, com valores de R$ 100 mil ou mais | iPhone 3 px com mil reais e 40 com 100 mil; Android 6; tablets saem do cartão, 24 a 32 |
| **Estudos › área**, botão "Novo tema em…" | Nome comprido da área empurra o botão para fora | iPhone 57 px, Android 39 |
| **Estudos › Biblioteca › Materiais** | A etiqueta azul com o nome do caderno sai da tela | iPhone 21 px |
| **Jornada**, próximo objetivo | "30 dias de rituais da manhã cumpridos" sai do cartão | iPhone 38 px fora da tela, Android 16 fora do cartão |
| **Barra de baixo** | Sai "Corpo e m…" e "Compromis…" | "Corpo e mente": iPhones de 375, 390 e 393 px e Android de 360 px, de 4 a 15 px. "Compromisso": iPhone de 375 e Android de 360 |
| **Finanças › Fatura do cartão** (Vidro) | A linha do mês é larga demais: a janela balança e, no Android estreito, **a seta do próximo mês fica fora da tela** | Android de 360 px 22 px, iPhone 7 |
| **Saúde › Medidas** | "Circunferência abdominal" sai da caixinha | Android de 360 px 15 px, iPhone 10 |
| **Listas › Filmes e livros** | "Abrir no (endereço comprido)" sai do botão e a janela balança | iPhone 45 px, Android 26 |
| **Notebook › Exportar** | Link comprido sai da folha da prévia (também no tablet deitado) | iPhone 121 px, Android 84, tablet 24 |

## 3. Cortado
| Onde | O que acontece | Aparelho |
|---|---|---|
| **Nota aberta** | O título fica numa linha só; o resto some no lado (no Diário ele quebra em várias). O mesmo com os itens da lista na nota e com o resumo do Diário | todos |
| **Início** | Jornada e Água com os botões cortados embaixo, fichas de Hábitos cortadas, Rotina de agora com a 2ª linha do título pela metade e, na Agenda, a última linha por cima de "+ Compromisso" (no modo Mês, o botão quase some) | computador de 1280 px com os dois lados abertos; em 1440 e no tablet deitado, não |
| **Início**, cartão Estudos hoje | A 2ª linha do título "Próximo: …" aparece pela metade | iPhone de 375 px, Android de 360 px e computador de 1440 px |
| **Notebook**, menu Estilo | Passa do pé da tela, e a pílula Índice fica por cima dele | computador de 1280 × 800 (40 px) e tablet deitado (11) |
| **Listas › Preços de um produto** | Nome comprido do mercado cortado no topo da tabela | celular e tablet deitado |
| **Finanças › Editar cartão** | A 2ª linha do nome comprido cortada na prévia do cartão | todos |
| **Vagas e Carreira** | O salário quebra depois do "R$" ou no meio | todos |
| **Memórias**, primeiro registro | Perde de 2 a 4 px no lado direito | celular e tablet em pé |

**Dicas de campo que não cabem** (o texto cinza de exemplo termina cortado):
| Campo | Texto |
|---|---|
| Aprender ou plano de carreira, novo passo | "Novo passo (ex.: fazer curso de gestão)" (o pior: falta um terço no celular) |
| Buscar | "Buscar em tudo: diário, despesas, agenda…" |
| Objetivo grande | "Ex.: passagens compradas e hotel reservado" |
| Vagas, salário (computador e tablet deitado) | "R$ 8.000 ou a combinar" |
| Receita, novo ingrediente | "Qtd" e "Ingrediente" |
| Nova lista de mercado | "Buscar ou escrever: "2 kg tomate"" |
| Mapa mental, ramo novo | "Escreva a ideia" |
| Carreira, novo projeto | "Ex.: Revisão dos contratos de prestadores" |
| Página do Notebook | "Ex.: Verbos irregulares, Projeto prático…" |
| Nova fonte de receita | "Ex.: Aluguel recebido, Vendas…" |
| Nova conta | "Ex.: Nubank, PicPay, Mercado Pago, Carteira" |
| Deixar um hábito | "Ex.: Refrigerante, celular antes de dormir" |
| Meta de carreira | "Ex.: Ser coordenador, ganhar R$ 8.000" |
| Destravar | "Escreva o que quer começar" |
| Prática, vídeo do exercício | "Cole aqui o link (YouTube, Instagram…)" |
| Gratidão | "Ex.: conversei com alguém querido" |
| Humor | "Ex.: dia corrido, mas fechei o projeto" (falta 1 letra) |

No Android de 360 px, outras 9 dicas também não cabem (ex.: Nova caixinha, "Ex.: Viagem, Reserva de emergência").

## 4. Fora do padrão
| Regra | Onde |
|---|---|
| **Palavras das ações** (E98) | "Restaurar padrão" em Personalizar cartões, em todas as telas que têm (`src/Cards.tsx`). Sugestão: "Voltar ao padrão" |
| **Um ou vários** | "faltam 1 dias" no Orçamento, no penúltimo dia do mês (`Orcamento.tsx`); "faltam 1 passo", "faltam 1 dia" e "faltam 1 tópico" no cartão Objetivos do Início (`objetivosWidgets.ts`) |
| **Botão Editar** (cinza, com lápis) | Quero aprender (pé da janela), receita ("Editar tempo, porções e preparo") e Tornar lembrete ("Editar lembrete") |
| **Letra menor que 10 px** | Barra da Jornada no computador (9), gráfico de preços e etiqueta PDF do livro (9,6), nomes do Humor no Início (9,9) |
| **Nome com mais de 30 letras** | O app corta sem avisar: "Bom dia, Maria Fernanda Albuquerque de !" (`src/profile.ts`). Sugestão: saudar só com o primeiro nome |

**Botões pequenos para o dedo, no celular.** No tablet, uma camada invisível leva todo botão a 44 px (E93); no celular, ela não vale. Os menores: concluir tarefa, entrega e tópico de estudo (24 px), marcar hábito e item de lista (28), Semana/Mês do cartão Agenda (24 de altura) e links como "Ver todas" (21). Funciona, mas pede mira.

**Janelas que podem virar menu pequeno (E95).** ✅ Todas viraram na v0.401.0 (31/12). São listas curtas, sem campo para preencher:
| Janela | Onde |
|---|---|
| Novo plano de dieta | Saúde (já era candidata) |
| Horário de estudo: Desmarcar, Abrir anotações, Mudar dia, Tirar da Agenda, Pular | Ciclos |
| Bloco do dia: Começar, Feito, Pulei | Rotinas |
| Só este dia / Este e os próximos | Agenda (compromisso repetido) e o igual de Finanças (`ScopeSheet.tsx`, `Receitas.tsx`); o de Tarefas, na v0.402.1 |
| Só o tema / Tudo | Estudos, ao excluir |
| Item sem preço: Dar preço, Editar produto | Listas |
| Tempo livre e Dinheiro (uma escolha só) | Você › Perfil |
| Meta da semana | Treino |

**Não levar:** detalhes de conta, caixinha, despesa e dia (muito conteúdo), escolhas múltiplas e Exportar em PDF.

## Consertos sugeridos (nesta ordem, cada um só depois de aprovado)
| Item | O que entra | Tam. |
|---|---|---|
| ✅ **C51. Nada passa da borda no celular** (v0.397.0) | Partes 1 e 2 desta lista, mais os cortados do celular (título da nota, Estudos hoje, Preços, prévia do cartão, salário, Memórias). Conferir em 360, 375 e 390 px | M |
| ✅ **C52. Início e Notebook no computador** (v0.399.0) | Os 5 cartões do Início em 1280 px, Estudos hoje em 1440 px e o menu Estilo. Só conserto, sem efeito novo | P |
| ✅ **C53. Textos pequenos fora do padrão** (v0.399.0) | "Voltar ao padrão", "falta 1 dia", saudação, Editar, letras abaixo de 10 px e as dicas de campo mais curtas | P |
| ✅ **E95 parte 3. Mais menus pequenos** (v0.401.0) | A tabela acima | M, com prévia simples |
| ✅ **E105. Área de toque no celular** (v0.403.0) | Levar ao celular a camada invisível do tablet, sem mudar o desenho; cuidar de botões vizinhos | P/M |

## Deixado como está
- **Nomes compridos com "…"** nas linhas das listas (em Finanças no iPhone, sobra um terço do nome) e no caminho do topo: é o desenho atual, e tocar mostra o nome inteiro.
- **Endereço comprido de site** quebrando no meio: é o certo.

## O que foi visto
**8.804 medidas**, contando a mesma tela em cada aparelho e textura. Só 186 caminhos não se repetiram (a lista tinha mudado depois do primeiro toque).

| Aparelho | Vidro | Sólido |
|---|---|---|
| iPhone de 375 px (motor do Safari) | 1.210 | 679 |
| iPhone grande (15 Pro Max) | 100, só telas | não medido |
| Android (Pixel 7) | 1.400 | 679 |
| Android pequeno (360 px) | 536 | não medido |
| Tablet em pé | 1.078 | 100, só telas |
| Tablet deitado | 1.126 | 100, só telas |
| Computador de 1280 px | 1.131 | 665 |

- No Vidro, cada tela foi aberta com até 2 toques além dela; no sólido e no Android pequeno, até 1. O sólido deu a mesma lista, por isso não foi mais fundo.
- Das janelas com nome fixo no código, **83 abriram e 66 não**; as 23 com nome variável não dá para contar. O robô também não esgotou todos os caminhos de 2º e 3º toque.

## O que esta vistoria não vê
- **iPhone de verdade.** Foi usado o motor do Safari, sem recorte da tela, teclado, barra do Safari, campos de data nem o desfoque do Vidro. Continua para o simulador da Apple (resto do E101): altura das janelas com a barra do Safari (`vh` em `styles.css`), a barra de edição com o teclado, o topo no recorte e o Vidro.
- **Campo de mês do Currículo:** apareceu cortado no motor do Safari, mas sem o campo do iPhone não dá para afirmar.
- **Janelas que não abriram:** festas e resumos da Jornada, dias da Metamorfose, entrevista e montagem do começo, leitor de livros, mini games em andamento, prática em andamento e fotos (dependem de data, arquivo ou jogo correndo). Também ficaram de fora algumas comuns: Montar ficha, Novo plano de sono, Como vai ser a noite?, Despesas desta compra, Adicionar widget e Editar pilha.
- **Tema claro** e letra grande do celular não entraram.

## Alarmes falsos (para não procurar de novo)
**Memórias, primeiro registro** (2 a 4 px no lado direito): é só o espaço no fim da linha, nenhuma letra some. Aviso rápido por cima do botão Concluir compra (some sozinho), "Apagar" no Sudoku (apaga o número, não um item), "Central Pessoal" em Novidades (é a pasta do Drive), nuvem e árvore da Jornada saindo da cena (é desenho), "tela de erro" em Novidades (o texto fala de erro), janela Escolher mês medida durante a animação e telas de Estudos e Carreira fotografadas antes de carregar.
