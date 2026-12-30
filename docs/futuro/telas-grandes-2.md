# E93 · Telas grandes, 2ª fase: componentes e telas de dentro

**Situação:** **partes 0 e 1 feitas** (26/12, v0.348.0), **parte 2 feita** (26/12, v0.349.0) **parte 3 feita** (26/12, v0.350.0) e **parte 4 feita** (26/12, v0.351.0). **Projeto pronto.**
**Prévia:** `docs/previas/e93-telas-grandes-2.png` (agora × proposta) e, da parte 4, `docs/previas/e93-parte4-telas-cheias.png`.
**Pedido (26/12, Leonardo):** "projeto para telas grandes, PC e tablet, otimização de telas e componentes".
**1ª fase, pronta:** E86 a E89 e E91 ([`telas-grandes.md`](telas-grandes.md)). Ela arrumou a **moldura**: uma largura só, 2 colunas e a coluna de Notificações. **Essa moldura não muda aqui**, e no celular nada muda.

**O que falta, em uma frase:** as janelas, os menus, o texto longo e o jeito de tocar ou clicar ainda são os do celular, só que centralizados numa tela grande.

## Vistoria no navegador (26/12, v0.346.0, dados fictícios)
27 telas de dentro, 20 janelas e 3 telas cheias, em computador 1440 e 1280, tablet deitado (1180) e em pé (820). Parte delas também em 1920 e com os menus recolhidos. **Nenhum erro do app e nada saindo da tela para o lado.** O toque foi medido pelo tamanho dos botões, não num tablet de verdade.

| Achado | Medida | Vai para |
|---|---|---|
| **Janelas:** todas com 520 px no centro | 14 das 20 precisam rolar no PC de 1280 (vaga 2,1 vezes a altura, pessoa nova 3,1, reunião 2,8) | Parte 1 |
| **Menu do +** no meio da tela | sempre, a partir de 700 px | Parte 1 |
| **O + cobre o conteúdo no tablet deitado** (novo) | o botão inteiro (58 px) fica em cima de valores e botões: Finanças, Tarefas, Listas, Vagas, Pessoas, Notas, Diário e Notebook | Parte 1 |
| **Etiqueta "Mais opções aqui" por cima da janela** (novo) | nos primeiros 6 segundos, na 1ª vez; no tablet e no PC com menus abertos tapa o "Editar" da pessoa | Parte 1 |
| **Tab foge da janela** | 14 de 14 toques foram para a tela de trás | Parte 2 |
| **Botões pequenos no tablet** | 923 de 1331 têm menos de 40 px (conta repetida entre telas); os mais comuns: ícones com 38, ⋮ com 36, caixinhas de marcar com 24 a 28 | Parte 2 |
| **Linhas compridas** nas telas largas (o confortável é 60 a 80 letras) | Exportar 182 a 195, texto do Crescer 135 a 143, método 137 a 140, Notebook 101 a 109, nota 93 a 99 | Parte 3 |
| **Uma coluna só na tela toda** | lista aberta (mercado e receita), trilha, ciclo, Foco e Exportar | Parte 3 |
| **Nova lista** | o catálogo do mercado dá 25 a 33 alturas de janela numa coluna | Parte 3 |
| **Telas cheias** (treino, alongamento, respiração) | sempre 560 px no centro | Parte 4 |
| **Miolo estreito no PC de 1440 com os menus abertos** | 642 px de 1440; por isso o painel de detalhe cobre a coluna, e não o conteúdo | Parte 1 |

**Está bom, não mexer:** Notebook com o índice ao lado, Notas com a lista ao lado, Vagas e Pessoas em 2 colunas, mapa mental em tela larga, tablet em pé.
**Correção do que eu tinha escrito:** data e hora (e salário e link) **já** ficam lado a lado; o ganho está em pôr o formulário inteiro em duas colunas.
**Fora deste projeto, achado no caminho:** em lista de mercado aberta, o pé do cartão "Quanto vai sair" aparece cortado (a sombra de `.market-add` passa por cima). Anotado na Central.

## Como era antes da vistoria (lendo o código)

| # | Componente | Como é hoje em tela grande | Efeito |
|---|---|---|---|
| 1 | **Janelas** (`Sheet`, perto de 200 usos em 81 arquivos) | Todas iguais: 520 px no centro, uma coluna, fundo escuro (só umas poucas têm 640) | Abrir uma vaga, pessoa, meta ou remédio **tapa a lista**; formulário comprido rola numa tela com espaço de sobra |
| 2 | **Menu do +** | No celular abre compacto, colado no +. No computador vira janela no **meio da tela**, longe do clique | O mouse atravessa a tela a cada item criado |
| 3 | **Teclado** | Só `/` (busca) e `Esc` (fecha). A janela aberta não segura o `Tab`, que anda na tela de trás | No PC, tudo depende do mouse |
| 4 | **Toque no tablet** | Botões de ícone com 38 px (o recomendado para dedo é 44). O conserto do "fundo preso" depois do toque só vale para os botões de ícone; cartões, linhas e botões comuns ficaram de fora | Erro de toque e botão que parece marcado |
| 5 | **Texto longo** (Biblioteca, métodos) | Usa a moldura toda, até 1180 px | Linhas compridas demais (estimativa: umas 150 letras; o confortável é 60 a 80). O leitor de livros já usa 680 px |
| 6 | **Telas cheias** (treino, práticas, fichas, entrevistas; perto de 40 usos) | A maioria fica numa coluna de 560 px no centro | No tablet deitado, a figura fica pequena e o resto da tela, vazio |
| 7 | **Lista aberta, Revisar, Exportar, Mapas, Foco, Músicas** | Nunca foram medidas (as revisões do E88 e do E89 viram só as telas de entrada) | Não se sabe o que quebra |

## Proposta

1. **Dois tipos de janela, no mesmo componente:**
   - **Rápida** (criar ou mudar pouca coisa, confirmar): no centro, como hoje.
   - **De detalhe** (vaga, reunião, projeto, pessoa, meta, remédio, consulta): **painel que entra pela direita**, com uns 440 px, na altura toda. O item aberto fica marcado na lista. A lista continua à vista, e clicar em outro item troca o painel. Cobre a coluna de Notificações enquanto está aberto.
   - **Formulário comprido:** janela de uns 780 px em duas colunas, o essencial à esquerda e o opcional à direita.
2. **Menu do + colado no +**, igual ao do celular e ao ⋮. **No tablet deitado, o + vai para o pé da coluna de Notificações**, numa faixa só dele.
3. **Teclado no computador:** `N` abre o +, `Ctrl + Enter` salva, `←` e `→` trocam o mês ou a semana, `?` mostra a lista de atalhos. O `Tab` fica dentro da janela aberta. Os atalhos de letra não valem enquanto se digita.
4. **Tablet:** 44 px de área de toque quando o aparelho é de dedo, sem fundo preso em nenhum botão. Com mouse, fica como está.
5. **Texto longo:** a moldura e o título não saem do lugar (regra do E89). Dentro dela, o texto fica com uns 720 px (umas 85 letras por linha) e o **apoio vai para o lado** (índice, tarefas da aula, anotações), como já é no Diário e no Notebook.
6. **Telas cheias no tablet deitado e no PC:** figura ou vídeo de um lado, passos e botões do outro. Entrevistas seguem numa coluna.

**Fica de fora:** Jornada (tem desenho próprio), celular e a moldura do E89.
**Ideia para depois (não entra agora):** despesas em **tabela** no computador, com colunas e ordenação.

## Partes (uma sessão cada, nesta ordem)

| Parte | O quê | Tam. | Aparelho que mais ganha |
|---|---|---|---|
| 0 ✅ | **Vistoria no navegador** das telas de dentro e das janelas mais usadas (PC 1440 e 1280, tablet deitado 1180 e em pé 820) + **prévia simples**: painel de detalhe, menu do +, formulário em pares e texto com apoio | P/M | — |
| 1 ✅ v0.348.0 | **Janelas e +** (itens 1 e 2): os tipos em `Sheet`; painel em Carreira, Pessoas, Metas e Saúde; duas colunas em compromisso, tarefa, despesa e remédio; menu do + colado; + no pé da coluna no tablet deitado; etiqueta do ⋮ atrás da janela | M | PC e tablet |
| 2 ✅ v0.349.0 | **Toque e teclado** (itens 3 e 4) | M | tablet e PC |
| 3 ✅ v0.350.0 | **Texto longo e telas de dentro** (itens 5 e 7), com o que a vistoria achar | M | PC e tablet |
| 4 ✅ v0.351.0 | **Telas cheias** (item 6): treino, práticas, caminhada e fichas | M | tablet |

**Por que esta ordem:** a janela é um componente só e aparece no app inteiro; é onde uma mudança rende mais.

## Como ficou a Parte 1 (v0.348.0, 26/12)
Prévia aprovada pelo Leonardo em 26/12. Vale a partir de **900 px**; no celular e no tablet em pé nada mudou.
- **Tipos em `Sheet`** (`src/ui.tsx`): `size="side"` (painel de 440 px pela direita, altura toda), `size="two"` (780 px, com as partes em `sheet-cols` › duas `sheet-col`) e o comum. Abaixo de 900 px, os três são a janela de sempre, na mesma ordem.
- **Painel em:** vaga, reunião, projeto (Carreira e Vagas), pessoa (Pessoas, Aniversários e Visitas), meta, meta própria e objetivo grande, remédio que já existe e consulta. **Duas colunas em:** compromisso, tarefa, despesa (nova e editar) e remédio novo.
- **Trocar de item:** a linha da lista tem `data-item`; o painel recebe o mesmo valor em `item`, marca a linha com contorno e, ao clicar em outra, troca. `swapSheet` passa a entrada do histórico de uma janela para a outra: um "voltar" fecha tudo. A lista de trás continua rolando.
- **Não salvo (acrescentado na construção):** com a lista à vista ficou fácil clicar fora sem querer. Nas fichas com botão Salvar (pessoa, metas, remédio, consulta), clicar fora ou em outro item **pergunta antes** se algo mudou (`dirty`; regra em `src/sheetPanel.ts`, com testes). `Esc`, X e voltar seguem como eram.
- **Menu do +:** o compacto do celular vale em qualquer tela, colado no + (`--pop-right` e `--pop-bottom`, medidos no clique em `App.tsx`; vale também para o + próprio da tela).
- **+ no tablet deitado (1000 a 1279 px):** no pé da coluna de Notificações, numa faixa só dele, também com a coluna recolhida.
- **Etiqueta "Mais opções aqui":** fica atrás das janelas.
- **Conferido no navegador:** PC 1920, 1440 (claro e escuro) e 1280, janela de 920, tablet deitado (coluna aberta e recolhida) e em pé, e celular; sem erro do app.

## Como ficou a Parte 2 (v0.349.0, 26/12)
**Tablet**
- **Quem é tablet:** `html.tablet`, posta por `src/toque.ts`: tela com o lado menor de 600 px ou mais, usada com o dedo. Com mouse e no celular, nada muda.
- **44 px:** uma camada invisível (`::after`) leva a área de toque de todo botão e link de ação a pelo menos 44 px; o desenho não cresce. Exceções: campos (não aceitam camada) e fichas (a fileira que rola cortaria) passaram a ter 44 px de altura. Regra no fim de `styles.css`; botão novo já entra nela.
- **Medida (42 telas, deitado e em pé, dados fictícios):** alvos abaixo de 44 px, de **2.782 para 84** em cerca de 6.000 (contando repetidos). Os que sobraram são quase todos botões cortados pela borda da tela ou da lista no instante da medida.
- **Fundo preso:** o `vite.config.ts` faz todo `:hover` do app valer, no tablet, só enquanto o dedo encosta. Vale sozinho para estilo novo.
- **Fora:** Jornada (desenho próprio).

**Teclado**
- **Regras** em `src/atalhos.ts` (com testes), **escuta** em `src/teclas.ts` e `src/Atalhos.tsx` (uma vez só, no App). `←` e `→` moram em `MonthNav` e `WeekNav`: tela nova com mês ou semana já ganha. Com duas linhas dessas na tela, vale a do cabeçalho.
- **`N`** usa o + da própria tela; se ela não tem, abre o do Início. Não vale com janela aberta nem com a barra do jogo da Jornada.
- **`Ctrl + Enter`** aperta o botão verde do pé da janela. Salvar em outro lugar (no corpo da janela ou em tela cheia) leva `data-salvar`. Em pergunta de confirmação ele **não** faz nada, de propósito: apagar é só no clique.
- **`Tab`** dá a volta dentro da janela ou tela cheia; ao fechar, o foco volta para onde estava.
- **Onde aprender:** `?` em qualquer tela, o cartão em Como usar o app (só no computador com mouse) e o nome do + ao parar o mouse.
- **Não testado em aparelho de verdade:** o toque foi medido num tablet simulado.

## Como ficou a Parte 3 (v0.350.0, 26/12)
Vale a partir de **900 px** de janela. No celular, no tablet em pé e no PC com menos de 700 px de miolo, as telas ficaram iguais: 10 comparadas pixel a pixel nos três, mais Exportar e Nova lista no celular.
- **Peça nova, dentro da que já existia:** `<Cols apoio>` (`src/Cols.tsx`). O conteúdo fica à esquerda e o que tem `data-apoio` vai para a direita, na proporção 1,6 para 1 (uns 700 e 430 px na moldura cheia; o apoio nunca tem menos de 300). A ordem no código é a do celular. `data-full` fica na largura toda, em cima.
- **A partir de quanto:** listas e telas de Estudos, 700 px de miolo (já vale no tablet deitado com as Notificações abertas); texto do Crescer e Notebook, 800 px.
- **Crescer:** texto e método à esquerda. À direita, no texto: Marcar como lido, Salvar, Para fazer hoje e o método que combina; no método: Erro comum, evento, Virar desafio e atalhos.
- **Notebook e nota:** a linha para em 680 px, e a área toda continua clicável. No Notebook, com o **índice aberto** o apoio segue embaixo (três colunas apertariam o texto); com ele **recolhido**, concluir, materiais, arquivos e mapas vão para o lado.
- **Listas:** mercado com itens à esquerda e, à direita, Quanto vai sair, a pergunta do preço, os botões e No carrinho; compras com o total ao lado; receita com o preparo à esquerda e porções e ingredientes à direita; checklist em 2 colunas a partir de 4 itens.
- **Estudos:** trilha (tópicos | explicação, materiais e notebooks), ciclo (tópicos | números, progresso e notebook), Foco (relógio | playlist, sessão e hoje).
- **Exportar:** prévia à esquerda; opções e botão presos à direita enquanto a prévia rola (`cols-stick`).
- **Nova lista:** janela de 780 px, itens em 2 colunas e **fichas por corredor** (só em tela grande).

| Medida | Antes | Agora |
|---|---|---|
| Letras na linha mais comprida de cada parágrafo (PC 1440 e 1920): texto do Crescer | 135 a 143 | 77 a 100 |
| Método, igual | 137 a 140 | 81 a 87 |
| Notebook, igual | 101 a 109 | 80 a 85 |
| Exportar, igual | 182 a 195 | 81 a 96 |
| Nova lista de mercado, em alturas de janela | 25 a 33 | 14 a 16 no total; 4 num corredor |

- **No tablet deitado com as Notificações abertas**, o Crescer segue numa coluna (756 px, de 88 a 110 letras), porque ao lado o texto ficaria apertado; recolhendo a coluna, o apoio vai para o lado.
- **Não testado em aparelho de verdade:** tablet simulado.

## Como ficou a Parte 4 (v0.351.0, 26/12)
Prévia simples aprovada pelo Leonardo em 26/12, com a caminhada junto. Vale no tablet deitado e no computador: 900 px ou mais de largura com 500 ou mais de altura, ou 1000 px de largura (`useTwoSides` em `src/wide.ts`, a mesma medida do CSS). Celular (em pé e deitado) e tablet em pé ficaram iguais, comparados pixel a pixel com a versão anterior.
- **Dois jeitos, no CSS (fim de `styles.css`), com a ordem do celular mantida no código:**
  - **`pr-fig`** na figura, dentro de `pr-body`: ela vai grande para a esquerda, e o resto fica à direita, com os botões embaixo. Usado em alongamento, aquecimento, yoga, treino em casa, respiração, meditação e no relógio da caminhada.
  - **`fs-lados`** com dois **`fs-lado`** dentro: duas colunas, cada uma rolando sozinha, e os botões no pé da direita. Usado na ficha durante o treino, em montar e editar ficha, no treino em casa e em preparar e concluir a caminhada.
- **Ficha durante o treino:** painel com o descanso grande, +15 s, Pular, séries feitas e o próximo exercício (`setsDone` em `src/fichas.ts`, com teste). Sem descanso, o círculo mostra as séries feitas. A carga e as séries ficam na mesma linha.
- **Treino em casa:** o exercício tocado aparece ao lado da lista (`ExerciseInfo`, o mesmo conteúdo da janela do celular), com o campo do link só ao pedir.
- **Editar ficha:** Adicionar exercício fica à esquerda, sempre à vista, e a direita rola até o exercício aberto.
- **Respiração:** a contagem fica dentro do círculo, embaixo da palavra.
- **Janela baixa (até 680 px de altura):** o círculo do tempo encolhe para sobrar lugar ao texto.
- **Seguem no centro:** "Sessão concluída", o 3, 2, 1 da caminhada e as entrevistas. Jornada fora.
- **Conferido no navegador:** tablet deitado (claro e escuro), PC 1440, 1920 e 1280 × 600, janela de 900 e 1024 × 520; treino até o fim, link do vídeo, descanso, Fiz tudo, salvar ficha, voltar, `Esc` e girar o tablet no meio do treino. Sem erro do app.
- **Não testado em aparelho de verdade:** tablet simulado.

## Decidido com a prévia (aprovado em 26/12)
- Painel de detalhe pela direita, cobrindo as Notificações (recomendado). No tablet deitado ele cobre também uma faixa da 2ª coluna de cartões.
- O + no pé da coluna de Notificações, no tablet deitado (recomendado). Abrir espaço ao lado dos cartões faria Finanças e outras telas voltarem a uma coluna só.
- Tablet em pé (menos de 900 px): a janela continua no centro, porque o painel taparia quase tudo.

## Ligações
- **Jornada, widgets, avisos:** nada novo. Avisos que abrem um item passam a abrir o painel de detalhe.
- **Barra e abas:** sem mudança. O + continua igual; muda só onde o menu dele aparece no computador.
- **Outros módulos (Mapa):** todos usam `Sheet`. Na Parte 1, conferir Carreira, Pessoas, Metas e Saúde e, por amostra, Finanças, Agenda e Notas.
- **Voltar:** o painel fecha com `Esc`, clique fora, X e voltar, como a janela de hoje (`useBackToClose`). Trocar de item no painel não pode empilhar voltares.
- **Dados:** nenhum campo novo.
- **Código:** `src/ui.tsx` (`Sheet`, `Fullscreen`), `src/App.tsx` (menu do + e atalhos), `src/styles.css`, `src/useSwipeMonth.ts` e `MonthNav`/`WeekNav` (setas).
- **Regras a atualizar ao terminar:** `docs/padrao-do-app.md` (Telas grandes: qual janela usar) e o guia "Como usar" (atalhos).

## Vistoria de 30/12 (E104)
O robô mediu as telas no tablet em pé, no tablet deitado e no computador. Lista inteira em [`vistoria-telas.md`](vistoria-telas.md). **Só conferência:** nada mudou no app.
- **Certo:** duas colunas, painel da direita, telas cheias em dois lados e os 44 px de toque no tablet.
- **Computador de 1280 px, com o menu e as Notificações abertos:** 5 cartões do Início saem cortados (Jornada, Água, Hábitos, Agenda e Rotina de agora). Em 1440 e no tablet deitado, não.
- **Notebook, menu Estilo:** passa do pé da tela (40 px no computador de 1280 × 800, 11 no tablet deitado), com a pílula Índice por cima.
- **Tablets:** a tabela Balanço de Entradas sai do cartão com valores de R$ 100 mil ou mais.
- Consertos: **C52** (Início e Notebook) e **C51** (Balanço), esperando aprovação.
