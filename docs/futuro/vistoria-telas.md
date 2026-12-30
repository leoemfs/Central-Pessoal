# Vistoria das telas (E104)

> Situação: **feita em 30/12/2026**, app sem mudança (v0.395.0). É também a **parte 1 do E101** (iPhone).
> Um robô abriu as telas, as de dentro e as janelas, com dados fictícios e textos compridos de propósito, e mediu o que passa da borda, fica cortado ou foge do padrão. Cada achado abaixo foi conferido na foto.
> Robô e como repetir: [`scripts/vistoria/LEIA.md`](../../scripts/vistoria/LEIA.md). **Nada foi consertado:** os consertos são itens separados na Central, esperando aprovação.

## Em resumo
- **Nenhuma tela quebrou** nem deu erro do app em nenhum aparelho.
- **No iPhone**, o que mais aparece é o **valor em dinheiro partido em duas linhas** (Finanças). Tem uma causa só e é conserto pequeno.
- **No celular**, 6 lugares passam da borda, quase sempre com nome ou valor comprido; em 4 deles no iPhone (2 no Android) a tela inteira balança para o lado.
- **No tablet** quase tudo está certo. **No computador de 1280 px** (com o menu e as Notificações abertos), 4 cartões do Início cortam botões.
- **Vidro e sólido** deram a mesma lista: nenhum achado é culpa do Vidro.

## 1. Só no iPhone
| Onde | O que acontece | Causa |
|---|---|---|
| **Finanças, Caixinhas e Entradas**: quadros do topo | O valor quebra no meio: "R$ 15.920," e "69" na linha de baixo. Acontece até com "R$ 1.469,70" | `word-break: keep-all` em `.summary-box .value` (`src/styles.css`): o motor do Safari quebra na vírgula e no ponto. Trocar por `white-space: nowrap` resolveu no teste. Valor muito grande precisa também de letra menor |
| **Barra de baixo**, em Corpo e mente | O nome sai "Corpo e m…" nos iPhones de 375, 390 e 393 px de largura (os mais comuns); inteiro só nos grandes. No Android cabe | Falta de 4 a 10 px. Usar "Corpo" ou apertar a letra nesse nome |
| **Finanças › Fatura do cartão** | A janela balança 7 px para o lado | Linha do mês, larga demais |
| **Saúde › Medidas** | "Circunferência abdominal" sai 10 px da caixinha | Palavra que não quebra no quadro de 3 |

## 2. Passa da borda no celular
| Onde | O que acontece | Quanto |
|---|---|---|
| **Finanças › Entradas**, tabela Balanço | A coluna "Até agora" sai da tela. **No iPhone de 375 px acontece já com valores de mil reais** (no de 390, encosta na borda do cartão); no Android e nos tablets, com valores de R$ 100 mil ou mais | iPhone 3 px com mil reais e 40 com 100 mil; Android 6; tablets saem do cartão, 24 a 32 |
| **Estudos › área**, botão "Novo tema em…" | Nome comprido da área empurra o botão para fora | iPhone 57 px, Android 39 |
| **Estudos › Biblioteca › Materiais** | A etiqueta azul com o nome do caderno sai da tela | iPhone 21 px |
| **Jornada**, próximo objetivo | "30 dias de rituais da manhã cumpridos" sai do cartão | iPhone 38 px fora da tela, Android 16 fora do cartão |
| **Listas › Filmes e livros** | "Abrir no (endereço comprido)" sai do botão e a janela balança | iPhone 45 px, Android 26 |
| **Notebook › Exportar** | Link comprido sai da folha da prévia (também no tablet deitado) | iPhone 121 px, Android 84, tablet 24 |

## 3. Cortado
| Onde | O que acontece | Aparelho |
|---|---|---|
| **Nota aberta** | O título fica numa linha só; o resto some no lado (no Diário ele quebra em várias) | todos |
| **Início** | Jornada e Água com os botões cortados embaixo, fichas de Hábitos cortadas e a última linha da Agenda por cima de "+ Compromisso" | computador de 1280 px com os dois lados abertos; em 1440 e no tablet está certo |
| **Início**, cartão Estudos hoje | A 2ª linha do título "Próximo: …" aparece pela metade | iPhone e Android pequeno |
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
| Reuniões | "Ex.: Revisão dos contratos de prestadores" |
| Página do Notebook | "Ex.: Verbos irregulares, Projeto prático…" |
| Nova fonte de receita | "Ex.: Aluguel recebido, Vendas…" |
| Nova conta | "Ex.: Nubank, PicPay, Mercado Pago, Carteira" |
| Deixar um hábito | "Ex.: Refrigerante, celular antes de dormir" |
| Meta de carreira | "Ex.: Ser coordenador, ganhar R$ 8.000" |
| Destravar | "Escreva o que quer começar" |
| Humor | "Ex.: dia corrido, mas fechei o projeto" (falta 1 letra) |

## 4. Fora do padrão
| Regra | Onde |
|---|---|
| **Palavras das ações** (E98) | "Restaurar padrão" em Personalizar cartões, em todas as telas que têm (`src/Cards.tsx`). Sugestão: "Voltar ao padrão" |
| **Um ou vários** | "faltam 1 dias" no Orçamento, no penúltimo dia do mês (`Orcamento.tsx`); "faltam 1 passo", "faltam 1 dia" e "faltam 1 tópico" no cartão Objetivos do Início (`objetivosWidgets.ts`) |
| **Botão Editar** (cinza, com lápis) | Quero aprender (pé da janela), receita ("Editar tempo, porções e preparo") e Tornar lembrete ("Editar lembrete") |
| **Letra menor que 10 px** | Barra da Jornada no computador (9), gráfico de preços e etiqueta PDF do livro (9,6), nomes do Humor no Início (9,9) |
| **Nome com mais de 30 letras** | O app corta sem avisar: "Bom dia, Maria Fernanda Albuquerque de !" (`src/profile.ts`). Sugestão: saudar só com o primeiro nome |

**Botões pequenos para o dedo, no celular.** No tablet, uma camada invisível leva todo botão a 44 px (E93); no celular, ela não vale. Os menores: concluir tarefa, entrega e tópico de estudo (24 px), marcar hábito e item de lista (28), Semana/Mês do cartão Agenda (24 de altura) e links como "Ver todas" (21). Funciona, mas pede mira.

**Janelas que podem virar menu pequeno (E95).** Todas são listas curtas, sem campo para preencher:
| Janela | Onde |
|---|---|
| Novo plano de dieta | Saúde (já era candidata) |
| Horário de estudo: Desmarcar, Abrir anotações, Mudar dia, Tirar da Agenda, Pular | Ciclos |
| Bloco do dia: Começar, Feito, Pulei | Rotinas |
| Só este dia / Este e os próximos | Agenda (compromisso repetido) e o igual de Finanças (`ScopeSheet.tsx`, `Receitas.tsx`) |
| Só o tema / Tudo | Estudos, ao excluir |
| Item sem preço: Dar preço, Editar produto | Listas |
| Tempo livre e Dinheiro (uma escolha só) | Você › Perfil |
| Meta da semana | Treino |

**Não levar:** detalhes de conta, caixinha, despesa e dia (muito conteúdo), escolhas múltiplas e Exportar em PDF.

## Consertos sugeridos (nesta ordem, cada um só depois de aprovado)
| Item | O que entra | Tam. |
|---|---|---|
| **C51. Nada passa da borda no celular** | Partes 1 e 2 desta lista, mais os cortados do celular (título da nota, Estudos hoje, Preços, prévia do cartão, salário, Memórias) | M |
| **C52. Início e Notebook no computador** | Os 4 cartões do Início em 1280 px e o menu Estilo. Só conserto, sem efeito novo | P |
| **C53. Textos pequenos fora do padrão** | "Voltar ao padrão", "falta 1 dia", saudação, Editar, letras abaixo de 10 px e as dicas de campo mais curtas | P |
| **E95 parte 3. Mais menus pequenos** | A tabela acima | M, com prévia simples |
| **E105. Área de toque no celular** | Levar ao celular a camada invisível do tablet, sem mudar o desenho; cuidar de botões vizinhos | P/M |

**C52 e C53 cabem no mesmo PR.**

## Deixado como está
- **Nomes compridos com "…"** nas linhas das listas (em Finanças no iPhone, sobra um terço do nome) e no caminho do topo: é o desenho atual, e tocar mostra o nome inteiro.
- **Endereço comprido de site** quebrando no meio: é o certo.

## O que foi visto
@@COBERTURA@@

## O que esta vistoria não vê
- **iPhone de verdade.** Foi usado o motor do Safari, sem recorte da tela, teclado, barra do Safari, campos de data nem o desfoque do Vidro. Continua para o simulador da Apple (resto do E101): altura das janelas com a barra do Safari (`vh` em `styles.css`), a barra de edição com o teclado, o topo no recorte e o Vidro.
- **Campo de mês do Currículo:** apareceu cortado no motor do Safari, mas sem o campo do iPhone não dá para afirmar.
- **Telas que não abriram:** festas e eventos da Jornada, dias da Metamorfose, entrevista do começo, leitor de livros e mini games em andamento. Dependem de data, arquivo ou jogo correndo.
- **Tema claro** e letra grande do celular não entraram.

## Alarmes falsos (para não procurar de novo)
Aviso rápido por cima do botão Concluir compra (some sozinho), nuvem e árvore da Jornada saindo da cena (é desenho), "tela de erro" em Novidades (o texto fala de erro), janela Escolher mês medida durante a animação e telas de Estudos e Carreira fotografadas antes de carregar.
