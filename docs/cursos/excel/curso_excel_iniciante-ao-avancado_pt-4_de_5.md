---
formato: central-pessoal/curso
versao: 1
id: excel-completo
nome: Excel Completo
area: Produtividade
area_descricao: Ferramentas e métodos para organizar informações, fazer cálculos e analisar dados com planilhas.
catalogo: prod
notebook: Caderno do Excel Completo
parte: 4
---

# Tema: Análise e apresentação

## Trilha: Gráficos
Descrição: Escolha o gráfico certo para cada pergunta e faça com que ele seja entendido em cinco segundos.

Uma tabela pede leitura. Um gráfico bem feito mostra a resposta antes de a pessoa ler qualquer número. Um gráfico mal escolhido faz o contrário: confunde, ou até engana.

Aqui você continua com a **planilha de treino** e a tabela **tbGastos**, da aba Base. Antes de começar, confira se `=SOMA(tbGastos[Valor])` dá **7.008,00**. No terceiro tópico nasce a aba **Gráficos**, com os resumos que os desenhos vão usar.

Ao terminar, você consegue montar os gráficos que resolvem quase tudo no dia a dia, deixar cada um limpo e perceber quando um gráfico está exagerando.

### Tópico: O primeiro gráfico
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-chart-from-start-to-finish, https://support.microsoft.com/pt-br/excel/create-a-chart-with-recommended-charts, https://www.youtube.com/watch?v=crjBlHBzDNQ

#### Explicação
Um gráfico é um **desenho ligado às células**. Mudou o número, o desenho muda na hora.

Selecione os dados **com os títulos** e **sem a linha de total**. Depois, escolha um caminho:
- **Inserir › Gráficos Recomendados**: o Excel sugere alguns, com prévia;
- **Alt + F1**: cria um gráfico de colunas ali mesmo;
- **F11**: cria o gráfico numa aba só dele.

As partes que você vai usar sempre:
- **série**: um conjunto de valores, em geral com a mesma cor;
- **eixos**: a régua dos valores e a linha dos nomes;
- **legenda**: diz que cor é cada série;
- **rótulos de dados**: o número escrito em cada coluna, linha ou fatia.

Com o gráfico selecionado, aparecem três botões ao lado: **+** (Elementos do Gráfico), **pincel** (Estilos) e **funil** (Filtros). Em cima, surgem as guias **Design do Gráfico** e **Formatar**.

#### Exemplo
Na aba **Por categoria**, selecione A1:B6 e aperte **Alt + F1**. Surge um gráfico de colunas com o título **Total**, e a coluna da Moradia é bem maior que as outras.

A linha 7, da soma, ficou de fora de propósito.

#### Exercício
1. Faça o gráfico do exemplo.
2. Na Base, troque o Cinema de 48,00 para **480,00** e olhe o gráfico. Quanto fica Lazer? Quem ele ultrapassa? Volte para 48,00.
3. Faça outro gráfico com A1:B7, incluindo a soma. O que muda?
4. Apague o segundo gráfico: clique na borda dele e aperte Delete.

Resultados: Lazer vai a 830,00 e passa o Transporte. No passo 3, a coluna de 7.008,00 vira a maior de todas e achata as outras.

> Dica: para mover o gráfico, arraste pela **borda** ou por uma área vazia. Se arrastar pelo meio das colunas, você move só um pedaço dele.

#### Perguntas
- O que acontece com o gráfico quando um número da tabela muda? | Ele se redesenha sozinho
- O que deve ficar de fora da seleção? | A linha de total
- Qual atalho cria um gráfico na mesma aba? | Alt + F1

#### Questionário
1. Você fez um gráfico das vendas de cinco lojas e apareceu uma sexta coluna, enorme. O que houve?
- [ ] O Excel somou duas vezes
- [x] A linha de total entrou na seleção
- [ ] Falta uma legenda
> O total é maior que qualquer loja e esmaga a comparação.
2. O que é uma série?
- [ ] O título do gráfico
- [ ] A régua da esquerda, com os números de baixo até em cima
- [x] Um conjunto de valores, como o total de cada categoria
> Num gráfico com dois anos lado a lado, há duas séries.
3. Para que serve o F11?
- [x] Criar o gráfico numa aba só dele
- [ ] Atualizar todos os gráficos
- [ ] Trocar o tipo de gráfico
> Para deixar o gráfico na mesma aba, use Alt + F1.

### Tópico: Qual gráfico responde à pergunta
Fontes: https://support.microsoft.com/pt-br/excel/available-chart-types-in-office, https://www.hashtagtreinamentos.com/como-fazer-graficos-no-excel, https://www.youtube.com/watch?v=LPGCuRfbYKk

#### Explicação
Antes de abrir a guia Inserir, escreva a **pergunta**. Ela já escolhe o gráfico:
- **Quem é maior?** Colunas ou barras;
- **O que mudou no tempo?** Linhas;
- **Que parte do todo?** Pizza, com poucas fatias, ou colunas 100% empilhadas;
- **Uma coisa acompanha a outra?** Dispersão, com um número em cada eixo;
- **Valor e porcentagem juntos?** Combinação, com colunas e linha.

Na dúvida, use **barras**. O olho compara comprimentos com muita facilidade e ângulos com muita dificuldade.

Três tipos para evitar no começo: **3D**, que esconde uma coluna atrás da outra; **radar**, que quase ninguém lê; e **pizza com muitas fatias**.

E às vezes a resposta é **nenhum gráfico**. Se são só dois números, uma frase resolve: "Dezembro custou 192,00 a mais que novembro."

#### Exemplo
Com os mesmos gastos dá para fazer perguntas diferentes:
- "Qual categoria pesa mais?" pede **barras**;
- "O gasto está subindo?" pede **colunas por mês** ou **linhas**;
- "Moradia é que parte de cada mês?" pede **100% empilhadas**.

Os dados não mudaram. Mudou a pergunta, e o gráfico foi atrás.

#### Exercício
Diga o gráfico para cada pergunta:
1. Qual vendedor vendeu mais neste mês, entre doze?
2. Como o peso de uma pessoa mudou em um ano?
3. Dia mais quente vende mais sorvete?
4. Quanto do orçamento foi para aluguel, em quatro itens?
5. O gasto de hoje foi maior que o de ontem?

Respostas: barras; linhas; dispersão; pizza ou barras; nenhum, uma frase basta.

> Dica: se você não consegue escrever a pergunta em uma linha, o gráfico está tentando responder a duas. Faça dois.

#### Perguntas
- Qual gráfico compara tamanhos? | Colunas ou barras
- Qual gráfico mostra mudança no tempo? | Linhas
- Qual gráfico mostra se dois números andam juntos? | Dispersão

#### Questionário
1. Você quer mostrar a evolução da conta de luz em 24 meses. Qual gráfico usa?
- [x] Linhas
- [ ] Pizza
- [ ] Dispersão
> O tempo corre para o lado, e a linha mostra subida e descida.
2. Você quer saber se quem estuda mais horas tira notas maiores. Qual gráfico usa?
- [ ] Pizza
- [ ] Colunas empilhadas
- [x] Dispersão
> São dois números por pessoa: horas num eixo e nota no outro.
3. Por que evitar os gráficos 3D?
- [ ] Porque o Excel não deixa imprimir nem copiar esse tipo
- [x] Porque a perspectiva distorce e esconde valores
- [ ] Porque não aceitam título
> O efeito enfeita, mas atrapalha a comparação.

### Tópico: Colunas e barras: comparar
Fontes: https://support.microsoft.com/pt-br/excel/available-chart-types-in-office, https://www.hashtagtreinamentos.com/grafico-de-barras-no-excel

#### Explicação
**Colunas** ficam em pé e **barras** ficam deitadas. A conta é a mesma, mas a leitura não:
- **colunas**: poucos itens, nomes curtos, ou meses em sequência;
- **barras**: muitos itens ou nomes compridos, que cabem sem entortar.

Dois ajustes mudam tudo:

**1. A ordem.** Ponha do maior para o menor. O gráfico segue a ordem da tabela, então ordene a tabela. Só não faça isso com meses e faixas de idade, que já têm uma ordem própria.

**2. A largura.** Clique numa coluna com o botão direito › **Formatar Série de Dados** e diminua a **Largura do Espaçamento** para perto de **50%**. As colunas engordam e o gráfico fica mais firme.

Nas barras há uma surpresa: o primeiro item da tabela aparece **embaixo**. Para virar, clique com o botão direito nos nomes › **Formatar Eixo** › **Categorias em ordem inversa**.

#### Exemplo
Crie a aba **Gráficos**. Em A1:B1, escreva **Categoria** e **Total**. Em A2:A6, nesta ordem: Moradia, Alimentação, Transporte, Lazer, Saúde. Em B2, e copie até B6:
- `=SOMASES(tbGastos[Valor];tbGastos[Categoria];A2)`

Selecione A1:B6 e use **Inserir › Inserir Gráfico de Colunas ou de Barras › Barras Agrupadas**. Com a ordem invertida, fica assim:
```
Moradia      █████████████ 4067,5
Alimentação  █████ 1580,6
Transporte   ██ 604,5
Lazer        █ 398
Saúde        █ 357,4
```

#### Exercício
1. Monte a tabela e o gráfico do exemplo, com Moradia em cima.
2. Diminua o espaçamento para 50%.
3. Em **Design do Gráfico › Alterar Tipo de Gráfico**, mude para Colunas Agrupadas e depois volte.
4. Quantas vezes Moradia é maior que Alimentação? Confira no olho e depois na conta.

Resultado: cerca de 2,6 vezes (4.067,50 dividido por 1.580,60).

> Dica: mudou o tipo do gráfico e não gostou? Ctrl + Z. Alterar o tipo não mexe nos dados.

#### Perguntas
- Quando barras são melhores que colunas? | Com muitos itens ou nomes compridos
- Como pôr o primeiro item da tabela no alto do gráfico de barras? | Formatar Eixo › Categorias em ordem inversa
- Quando não ordenar do maior para o menor? | Quando já existe ordem própria, como a dos meses

#### Questionário
1. Você vai comparar 15 bairros, com nomes longos. Qual é a melhor escolha?
- [ ] Colunas, com os nomes na vertical
- [ ] Pizza
- [x] Barras, do maior para o menor
> Os nomes ficam na horizontal, e a ordem mostra quem pesa mais.
2. O gráfico de barras saiu com o maior item embaixo, embora a tabela comece por ele. Por quê?
- [x] As barras são desenhadas de baixo para cima
- [ ] A tabela está com filtro e inverteu a ordem dos itens
- [ ] O valor virou texto
> Marque Categorias em ordem inversa.
3. As colunas ficaram fininhas, com muito espaço no meio. O que ajustar?
- [ ] O tamanho da letra
- [x] A Largura do Espaçamento
- [ ] A altura das linhas da planilha
> Um espaçamento menor deixa as colunas mais largas.

### Tópico: Linhas: o que mudou no tempo
Fontes: https://support.microsoft.com/pt-br/excel/present-your-data-in-a-scatter-chart-or-a-line-chart, https://www.hashtagtreinamentos.com/grafico-de-linha-no-excel

#### Explicação
A linha liga um ponto ao outro. Por isso ela só faz sentido quando existe **sequência**: dias, meses, anos. Ligar Lazer a Moradia com uma linha não quer dizer nada.

Para funcionar bem:
- o tempo vai **embaixo**, da esquerda para a direita;
- use **datas de verdade**, para o Excel respeitar a distância entre elas;
- pare em **quatro ou cinco linhas**. Mais que isso vira um emaranhado;
- com poucos pontos, escolha **Linha com Marcadores**, que mostra cada um.

O Excel decide sozinho o que é série e o que vai no eixo. Se os meses não ficaram embaixo, use **Design do Gráfico › Alternar Linha/Coluna**.

Se um mês não tem valor, a linha se quebra. Para escolher entre lacuna, zero ou ligar os pontos: **Selecionar Dados › Células Ocultas e Vazias**.

#### Exemplo
Na aba Gráficos, em E1:J1, escreva **Mês**, **Alimentação**, **Lazer**, **Moradia**, **Saúde** e **Transporte**. Em E2:E4, as datas **01/10/2026**, **01/11/2026** e **01/12/2026**, no formato personalizado `mmm/aa`. Em F2:
- `=SOMASES(tbGastos[Valor];tbGastos[Categoria];F$1;tbGastos[Data];">="&$E2;tbGastos[Data];"<="&FIMMÊS($E2;0))`

Copie F2 e **cole** em F2:J4. Não arraste para o lado, ou os nomes das colunas mudam. O resultado:
- out: 360,60 | 90,00 | 1.348,40 | 0,00 | 201,00
- nov: 480,00 | 48,00 | 1.356,60 | 314,90 | 208,50
- dez: 740,00 | 260,00 | 1.362,50 | 42,50 | 195,00

#### Exercício
1. Monte a tabela. Em K1 escreva **Total** e em K2 `=SOMA(F2:J2)`, até K4.
2. Selecione **E1:J4**, sem o Total, e insira **Linha com Marcadores**. Deixe os meses embaixo.
3. A Moradia fica lá em cima e aperta as outras. Clique no **funil** ao lado do gráfico, desmarque Moradia e aplique.
4. Agora responda: qual linha só sobe? Em que mês a Saúde passa o Transporte?

Resultados: os totais são 2.000,00, 2.408,00 e 2.600,00; Alimentação só sobe; Saúde passa em novembro (314,90 contra 208,50).

> Dica: o funil esconde a série só no gráfico. A tabela continua inteira, e dá para marcar de novo quando quiser.

#### Perguntas
- Quando usar um gráfico de linhas? | Quando os itens têm sequência, como dias e meses
- O que faz Alternar Linha/Coluna? | Troca o que está no eixo com o que está na legenda
- Quantas linhas cabem num gráfico sem confundir? | Quatro ou cinco, no máximo

#### Questionário
1. Você fez um gráfico de linhas por mês e as categorias apareceram embaixo, no lugar dos meses. O que faz?
- [ ] Digita os meses no gráfico
- [x] Usa Alternar Linha/Coluna
- [ ] Apaga a legenda
> Um clique troca as séries com as categorias do eixo.
2. Qual destes dados não combina com linhas?
- [x] Vendas por produto
- [ ] Temperatura por dia
- [ ] Seguidores por mês
> Produtos não têm sequência; use barras.
3. Uma série é muito maior que as outras e aperta todas embaixo. Qual é a saída mais simples?
- [ ] Aumentar a altura do gráfico até tudo aparecer
- [ ] Passar para 3D
- [x] Esconder essa série pelo filtro do gráfico
> Com ela fora, a régua se ajusta às que você quer comparar.

### Tópico: Pizza, rosca e 100%: partes de um todo
Fontes: https://support.microsoft.com/pt-br/excel/available-chart-types-in-office, https://www.hashtagtreinamentos.com/grafico-de-pizza-no-excel

#### Explicação
A pizza responde a uma pergunta só: **que parte do todo é cada um?** Ela funciona quando:
- as fatias somam **100%** de alguma coisa;
- são **poucas**, de preferência até cinco;
- há uma fatia **claramente maior** para mostrar.

Ela falha quando as fatias são parecidas. Ninguém enxerga a diferença entre 23% e 26% num ângulo. Nesse caso, use barras.

A **rosca** é a pizza com um buraco no meio. Serve para o mesmo, e o centro pode receber o total.

Para comparar o todo **em vários momentos**, não faça três pizzas lado a lado. Use **Colunas 100% Empilhadas**: cada coluna vale 100%, e você vê as fatias crescerem ou encolherem.

Para mostrar as porcentagens na pizza: **+ › Rótulos de Dados › Mais Opções**, marque **Porcentagem** e desmarque Valor. Marque também **Nome da Categoria** e apague a legenda.

#### Exemplo
Pizza com A1:B6 da aba Gráficos, com porcentagens:
- Moradia: 58%
- Alimentação: 23%
- Transporte: 9%
- Lazer: 6%
- Saúde: 5%

Some: dá **101%**. Não é erro. Cada fatia foi arredondada sozinha. Com uma casa decimal, volta a fechar em 100,0%.

#### Exercício
1. Monte a pizza do exemplo.
2. Em Formatar Rótulos de Dados › **Número**, escolha Porcentagem com **1** casa. Quais são os valores?
3. Selecione E1:J4 e insira **Colunas 100% Empilhadas**, com os meses embaixo.
4. A parte da Moradia cresceu ou encolheu de outubro para dezembro?

Resultados: 58,0%; 22,6%; 8,6%; 5,7%; 5,1%. Moradia encolheu, de cerca de 67% para cerca de 52%.

> Dica: a parte da Moradia encolheu, mas o valor dela subiu. As outras é que cresceram mais. Diga isso no texto, ou alguém vai concluir que o aluguel baixou.

#### Perguntas
- Quantas fatias uma pizza aguenta bem? | Até cinco, de preferência
- O que usar para comparar as partes em vários meses? | Colunas 100% empilhadas
- Por que as porcentagens da pizza podem somar 101%? | Porque cada uma é arredondada sozinha

#### Questionário
1. Uma pizza tem 14 fatias, muitas quase iguais. Qual é a melhor troca?
- [ ] Uma rosca
- [ ] Uma pizza 3D
- [x] Barras, da maior para a menor
> Comprimento se compara bem; ângulo, não.
2. Qual destes dados pode virar pizza?
- [ ] A temperatura média de cinco cidades em julho
- [x] A divisão de um orçamento em quatro itens
- [ ] As notas de cinco alunos
> Só o orçamento é um todo repartido. Somar temperaturas não faz sentido.
3. Num gráfico 100% empilhado, todas as colunas têm a mesma altura. O que isso esconde?
- [x] O total de cada mês
- [ ] A parte de cada categoria
- [ ] Os nomes dos meses
> Um mês de 2.000 e outro de 2.600 ficam iguais. Escreva o total perto.

### Tópico: Título que conclui e menos enfeite
Fontes: https://support.microsoft.com/pt-br/office/excelexp/add-or-remove-titles-in-a-chart, https://support.microsoft.com/pt-br/office/add-or-remove-data-labels-in-a-chart, https://support.microsoft.com/pt-br/excel/change-the-color-or-style-of-a-chart-in-office, https://support.microsoft.com/pt-br/excel/accessibility/video-create-more-accessible-charts-in-excel

#### Explicação
"Total por categoria" é um rótulo. "Moradia leva 58% dos gastos" é uma **conclusão**. O segundo título faz a pessoa olhar para o lugar certo.

Depois, **tire o que não informa**:
- **legenda**, se há uma série só;
- **linhas de grade**, se os números já estão nos rótulos;
- **eixo dos valores**, pelo mesmo motivo;
- sombra, contorno e fundo colorido.

E **use a cor para apontar**. Pinte tudo de cinza e só o que importa com uma cor forte. Para pintar uma coluna só, clique nela, espere um instante e clique **de novo**: a segunda vez seleciona apenas aquela. Depois, Formatar › **Preenchimento da Forma**.

Dois cuidados com quem vai ler:
- vermelho e verde se confundem para muita gente. Não deixe o sentido só na cor;
- no botão direito, use **Exibir Texto Alt** e descreva o gráfico em uma frase, para leitores de tela.

#### Exemplo
O título pode vir de uma célula e se atualizar sozinho. Na aba Gráficos, em A9:
- `="Moradia leva "&TEXTO(B2/SOMA(B2:B6);"0%")&" dos gastos"`

Clique no título do gráfico, digite `=` na **barra de fórmulas**, clique em A9 e aperte Enter. Aparece **Moradia leva 58% dos gastos**.

#### Exercício
1. No gráfico de barras, ligue o título à célula A9.
2. Ponha rótulos de dados e apague as linhas de grade e o eixo dos valores.
3. Pinte as barras de cinza e só a Moradia de verde.
4. Na Base, troque o Cinema para 480,00. O que acontece com o título? Volte para 48,00.

Resultado do passo 4: o título passa a dizer 55%, porque o total subiu para 7.440,00.

> Dica: faça o teste dos cinco segundos. Mostre o gráfico a alguém, esconda e pergunte o que a pessoa entendeu. Se ela falar das cores, falta título.

#### Perguntas
- O que um bom título de gráfico diz? | A conclusão, e não só o assunto
- Como fazer o título mudar com os dados? | Selecionar o título, digitar = na barra de fórmulas e clicar numa célula
- Quando a legenda pode sair? | Quando o gráfico tem uma série só

#### Questionário
1. Qual é o melhor título?
- [ ] Gráfico 1
- [x] Alimentação dobrou em três meses
- [ ] Alimentação: outubro a dezembro
> Ele conta o que aconteceu, e o desenho serve de prova.
2. O gráfico já tem o número em cada coluna. O que pode sair?
- [ ] Os nomes das categorias, embaixo das colunas
- [ ] O título
- [x] As linhas de grade e o eixo dos valores
> Eles repetem uma informação que já está escrita.
3. Como pintar só uma coluna?
- [x] Clicar nela duas vezes, devagar, e escolher a cor
- [ ] Mudar a cor da célula desse valor na tabela de origem
- [ ] Criar um gráfico só para ela
> O primeiro clique pega a série inteira; o segundo, só aquela coluna.

### Tópico: Eixos: a escala que engana
Fontes: https://support.microsoft.com/pt-br/office/change-the-scale-of-the-vertical-value-axis-in-a-chart, https://support.microsoft.com/pt-br/office/change-the-display-of-chart-axes, https://www.hashtagtreinamentos.com/truques-para-usar-com-graficos-no-excel

#### Explicação
Numa coluna, quem fala é o **comprimento**. Se o eixo não começa no **zero**, o comprimento mente.

Regra: **colunas e barras começam em zero, sempre**. Linhas podem começar mais acima, porque nelas o que se lê é a inclinação. Mesmo assim, avise.

Onde se muda: clique com o botão direito nos números do eixo › **Formatar Eixo** › **Opções de Eixo**:
- **Limites**: Mínimo e Máximo;
- **Unidades**: de quanto em quanto aparecem os números;
- **Exibir unidades**: Milhares ou Milhões, para encurtar números grandes.

O limite que você digita fica fixo. O botão **Redefinir**, ao lado, devolve o controle ao Excel.

Cuidado: quando os valores são muito parecidos, **o próprio Excel** pode começar o eixo acima de zero. Confira antes de mostrar a alguém.

#### Exemplo
Na aba Gráficos, selecione E1:E4 e, com Ctrl, K1:K4. Insira Colunas Agrupadas: 2.000, 2.408 e 2.600.

Agora ponha o Mínimo em **1.900**. A coluna de outubro sobra com 100 de altura, e a de dezembro, com 700. Dezembro parece **7 vezes** maior. Na verdade, é **1,3 vez**.

Os números são os mesmos. Só a régua mudou.

#### Exercício
1. Faça o gráfico do exemplo e a troca do mínimo.
2. Clique em Redefinir e confira se voltou a começar em zero.
3. Selecione E1:E4 e, com Ctrl, H1:H4, e faça um gráfico de colunas da Moradia. Em que número o eixo começou?
4. Ponha o Mínimo em **0** e compare as duas impressões.

Resultado: o eixo costuma começar perto de 1.340, e parece que a Moradia disparou. De outubro a dezembro ela subiu só 14,10, cerca de 1%. Com zero, as três colunas ficam quase iguais.

> Dica: viu um gráfico impressionante numa notícia ou reunião? Olhe primeiro onde a régua começa.

#### Perguntas
- Por que um gráfico de colunas deve começar em zero? | Porque o que se compara é o comprimento
- Onde se muda o começo do eixo? | Formatar Eixo › Opções de Eixo › Limites › Mínimo
- O que faz o botão Redefinir? | Devolve o limite automático do Excel

#### Questionário
1. Num gráfico de colunas com eixo de 90 a 100, uma loja com 98 parece quatro vezes maior que outra com 92. O que concluir?
- [x] A diferença real é pequena; o eixo cortado exagera
- [ ] Ela vende quatro vezes mais, porque a coluna é a prova
- [ ] O gráfico está sem legenda
> De 92 para 98 são menos de 7%.
2. Em qual gráfico é aceitável começar o eixo acima de zero?
- [ ] Barras
- [x] Linhas
- [ ] Colunas empilhadas
> Na linha, lê-se a inclinação. Ainda assim, vale avisar.
3. Os valores do eixo aparecem como 1000000, 2000000, 3000000. Qual é a melhor saída?
- [ ] Diminuir a letra
- [ ] Apagar o eixo e não dizer nada
- [x] Exibir unidades em Milhões
> O Excel mostra 1, 2, 3 e escreve Milhões ao lado.

### Tópico: Dois tipos num gráfico só
Fontes: https://support.microsoft.com/pt-br/office/excelexp/add-or-remove-a-secondary-axis-in-a-chart-in-excel, https://support.microsoft.com/pt-br/excel/create-a-pareto-chart, https://www.hashtagtreinamentos.com/grafico-com-eixo-secundario-no-excel

#### Explicação
Às vezes, duas informações combinam, mas têm **unidades diferentes**: reais e porcentagem, vendas e temperatura. Num eixo só, a menor some no chão do gráfico.

A saída é a **combinação**: colunas para uma e linha para a outra, com um **eixo secundário** à direita.

Selecione os dados e use **Inserir › Inserir Gráfico de Combinação › Coluna Agrupada – Linha no Eixo Secundário**. Num gráfico pronto: Design do Gráfico › Alterar Tipo de Gráfico › **Combinação**, e marque **Eixo Secundário** na série certa.

O uso mais útil é o **Pareto**: valores do maior para o menor e uma linha com a **porcentagem acumulada**. Ele mostra quantos itens respondem pela maior parte do resultado.

O cuidado: com dois eixos, dá para fazer as linhas se cruzarem onde você quiser, só mudando as réguas. Dê **título aos dois eixos** e nunca use o cruzamento como argumento.

#### Exemplo
Na aba Gráficos, escreva **Acumulado** em C1. Em C2, no formato Porcentagem, e copie até C6:
- `=SOMA(B$2:B2)/SOMA(B$2:B$6)`

O resultado:
- Moradia: 58,0%
- Alimentação: 80,6%
- Transporte: 89,2%
- Lazer: 94,9%
- Saúde: 100,0%

Selecione A1:C6 e insira a combinação. **Duas** das cinco categorias já somam 80,6% de tudo.

#### Exercício
1. Monte o Pareto do exemplo.
2. No eixo da direita, ponha Mínimo **0** e Máximo **1**, que é 100%.
3. Em **+ › Títulos dos Eixos**, escreva **Reais** à esquerda e **Acumulado** à direita.
4. Escreva a conclusão no título.

Uma boa conclusão: "Moradia e Alimentação são 81% dos gastos".

> Dica: o Excel tem o Pareto pronto em Inserir › Inserir Gráfico Estatístico. Ele ordena e acumula sozinho. Feito à mão, você controla as cores e os rótulos.

#### Perguntas
- Quando usar um eixo secundário? | Quando as duas séries têm unidades ou tamanhos muito diferentes
- O que o gráfico de Pareto mostra? | Quantos itens respondem pela maior parte do total
- Por que dar título aos dois eixos? | Para a pessoa saber qual régua vale para cada série

#### Questionário
1. Você pôs vendas em reais e margem em % no mesmo eixo. A margem sumiu. Por quê?
- [ ] Porcentagem não pode ir em gráfico junto com dinheiro
- [ ] Faltou a legenda
- [x] Os valores dela são pequenos demais perto dos reais
> Passe a margem para o eixo secundário.
2. No Pareto, a linha chega a 80% no segundo item. O que isso quer dizer?
- [x] Os dois primeiros itens somam 80% do total
- [ ] O segundo item, sozinho, representa 80% do total
- [ ] Faltam 80% dos dados
> A linha é acumulada: soma cada item com os anteriores.
3. Alguém mostra que a linha "passou" as colunas em maio, num gráfico com dois eixos. Isso prova algo?
- [ ] Sim, a linha passou a valer mais do que as colunas
- [x] Não, o cruzamento depende das réguas escolhidas
- [ ] Só se houver rótulos
> Mude o máximo de um eixo e o cruzamento muda de lugar.

### Tópico: Consertar os dados do gráfico
Fontes: https://support.microsoft.com/pt-br/excel/select-data-for-a-chart, https://support.microsoft.com/pt-br/excel/get-started/update-the-data-in-an-existing-chart

#### Explicação
Quase todo problema de gráfico se resolve em dois lugares.

**1. Os contornos coloridos.** Clique no gráfico: os dados usados ganham um contorno na planilha. **Arraste o canto** para incluir ou tirar linhas e colunas.

**2. Botão direito › Selecionar Dados.** Ali você:
- **adiciona, edita ou remove** uma série;
- troca o nome **Série1** pelo nome certo, em Editar;
- muda a **ordem** das séries, com as setas;
- abre **Células Ocultas e Vazias**.

Os sintomas mais comuns:
- **não mostra as linhas novas**: a fonte é um intervalo fixo. Use uma tabela como fonte;
- **um pedaço sumiu**: há linha ou coluna **oculta** ou filtrada. O gráfico só desenha o que está visível;
- **aparece Série1**: o título da coluna ficou fora da seleção;
- **os anos viraram colunas**: o Excel tratou o ano como valor. Remova essa série e ponha os anos no eixo, em Editar.

Fez um gráfico do jeito que gosta? Botão direito › **Salvar como Modelo**. Ele fica em Todos os Gráficos › Modelos.

#### Exemplo
Com E1:J4, insira **Colunas Agrupadas**. Com as categorias embaixo, o gráfico responde "em cada categoria, como foram os meses?". Use **Alternar Linha/Coluna**: agora os meses ficam embaixo e ele responde "em cada mês, quem pesou mais?".

#### Exercício
1. Faça o gráfico do exemplo nas duas formas.
2. Oculte a coluna **H** da planilha (Moradia). O que acontece no gráfico?
3. Em Selecionar Dados › Células Ocultas e Vazias, marque **Mostrar dados em linhas e colunas ocultas**. E agora?
4. Desmarque a opção e reexiba a coluna H.

Resultados: no passo 2, as colunas da Moradia somem e a régua encolhe. No passo 3, elas voltam, mesmo com a coluna oculta.

> Dica: quer um gráfico igual com outros dados? Copie, cole e arraste os contornos para o novo intervalo. As cores e os títulos vão junto.

#### Perguntas
- Por que um pedaço do gráfico some quando você filtra a lista? | Porque o gráfico só desenha o que está visível
- Onde se troca o nome Série1? | Botão direito › Selecionar Dados › Editar
- Como fazer o gráfico pegar as linhas novas sozinho? | Usando uma tabela como fonte

#### Questionário
1. O gráfico mostra janeiro a junho, e julho já está na planilha. Qual é o conserto mais rápido?
- [ ] Apagar e refazer
- [x] Arrastar o canto do contorno colorido até julho
- [ ] Digitar o valor de julho direto na coluna do gráfico
> E, para não repetir isso todo mês, transforme os dados em tabela.
2. A legenda mostra "Série1". O que faltou?
- [x] Incluir o título da coluna na seleção
- [ ] Escolher um estilo
- [ ] Salvar o arquivo
> Dá para corrigir em Selecionar Dados, no botão Editar.
3. Você ocultou uma coluna de rascunho e o gráfico ficou vazio. Por quê?
- [ ] O gráfico foi apagado
- [ ] As fórmulas pararam de calcular na coluna oculta
- [x] Os dados dele estavam nessa coluna
> Marque a opção de mostrar dados de linhas e colunas ocultas.

### Tópico: Minigráficos: a tendência numa célula
Fontes: https://support.microsoft.com/pt-br/excel/analyze-trends-in-data-using-sparklines, https://support.microsoft.com/pt-br/excel/get-started/use-sparklines-to-show-data-trends, https://www.youtube.com/watch?v=nFDLEo-J1rY, https://www.youtube.com/watch?v=xcZidhHMtk4

#### Explicação
O **minigráfico** cabe dentro de uma célula. Não tem título, eixo nem rótulo: mostra só o **jeito** dos números, se sobem, descem ou têm um pico.

Ele é ideal ao lado de uma tabela com muitas linhas, em que um gráfico grande para cada uma seria demais.

Como criar: **Inserir › Minigráficos** e escolha:
- **Linha**: a tendência;
- **Coluna**: o tamanho de cada período;
- **Ganhos/Perdas**: só se foi positivo ou negativo.

Informe o **intervalo dos dados** e o **local**, que é a célula onde ele aparece. Depois, na guia **Minigráfico**, marque **Ponto Alto** e **Ponto Baixo**.

A pegadinha: cada minigráfico tem a **própria régua**. Um que varia 14 reais e outro que varia 400 podem parecer iguais. Para comparar, abra **Eixo** e escolha a opção que vale **para todos os minigráficos**, no mínimo e no máximo.

Delete não apaga um minigráfico. Use **Minigráfico › Limpar**.

#### Exemplo
Na aba Gráficos, com o intervalo de dados **F2:J4** e o local **F5:J5**, insira minigráficos de **Coluna**. Aparece um embaixo de cada categoria. Marque o Ponto Alto.

#### Exercício
1. Crie os cinco minigráficos do exemplo e aumente a altura da linha 5.
2. Em que mês está o ponto alto de cada categoria?
3. Compare Moradia e Alimentação. As duas parecem subir do mesmo jeito?
4. Use a mesma régua para todos, com mínimo e máximo iguais. O que muda na Moradia?

Resultados: dezembro para Alimentação, Lazer e Moradia; novembro para Saúde e Transporte. No começo, as duas parecem disparar. Com a mesma régua, as três colunas da Moradia ficam altas e quase iguais: ela subiu só 14,10.

> Dica: a célula do minigráfico aceita texto por cima. Escreva o valor do último mês nela e você tem número e tendência no mesmo lugar.

#### Perguntas
- O que é um minigráfico? | Um gráfico pequeno dentro de uma célula
- Como apagar um minigráfico? | Guia Minigráfico › Limpar
- Por que dois minigráficos podem enganar na comparação? | Porque cada um tem a sua própria régua

#### Questionário
1. Você tem 40 produtos com 12 meses de vendas cada. Como mostrar a tendência de todos?
- [ ] Um gráfico de linhas com os 40 produtos juntos
- [ ] Uma pizza para cada mês do ano
- [x] Um minigráfico ao lado de cada produto
> A tabela continua legível e cada linha ganha a sua tendência.
2. Você apertou Delete e o minigráfico continua lá. O que fazer?
- [ ] Excluir a aba
- [x] Usar Limpar, na guia Minigráfico
- [ ] Mudar a cor da letra para branco
> Delete apaga só o conteúdo da célula.
3. Para comparar o tamanho entre minigráficos, o que ajustar?
- [x] O eixo igual para todos
- [ ] A cor de cada um
- [ ] A largura das colunas
> Sem isso, cada célula usa o seu próprio mínimo e máximo.

# Prova: Gráficos
1. "Qual das 20 filiais vendeu mais?" Qual gráfico responde melhor?
- [ ] Pizza, com uma cor para cada filial
- [x] Barras, da maior para a menor
- [ ] Linhas
> Muitos itens e nomes compridos pedem barras em ordem.
2. O que não pode entrar na seleção de um gráfico de comparação?
- [x] A linha de total
- [ ] Os títulos
- [ ] Os nomes das categorias
> O total esmaga as outras colunas.
3. Os meses foram para a legenda e as categorias, para o eixo. Você queria o contrário. O que usa?
- [ ] Filtros do gráfico
- [ ] Eixo secundário
- [x] Alternar Linha/Coluna
> Ele troca as séries com as categorias.
4. Um gráfico de colunas tem o eixo começando em 1.900. Qual é o risco?
- [ ] As colunas ficam sem cor
- [x] A diferença parece muito maior do que é
- [ ] O total fica errado, porque falta a parte de baixo
> Em colunas, a régua começa em zero.
5. Como fazer o título do gráfico acompanhar os dados?
- [ ] Digitar o título de novo sempre que o mês mudar
- [ ] Usar o F11
- [x] Ligar o título a uma célula com fórmula
> Selecione o título, digite = na barra de fórmulas e clique na célula.
6. Reais e porcentagem no mesmo gráfico. O que ajuda?
- [x] Combinação com eixo secundário
- [ ] Duas pizzas, uma para cada unidade
- [ ] Gráfico 3D
> Cada unidade ganha a sua régua.
7. Você filtrou a lista e o gráfico encolheu. O que houve?
- [ ] O gráfico está com defeito
- [x] Ele desenha só as linhas visíveis
- [ ] As linhas foram apagadas
> Limpe o filtro e ele volta.
8. Como se chama o gráfico pequeno que fica dentro de uma célula?
Resposta: Minigráfico
> Ele mostra a tendência ao lado dos números.

## Trilha: Painel
Descrição: Junte números, gráficos e botões numa tela que responde sozinha, sem ninguém rolar a planilha.

Painel, ou **dashboard**, é uma tela só, com o que importa agora. Quem abre entende a situação sem procurar nada, troca um filtro e vê tudo se refazer.

Nesta trilha você monta o **painel de gastos** de dois jeitos: com fórmulas, que dão controle total, e com tabela dinâmica, que fica pronto em minutos. Os dados continuam na tabela **tbGastos**, com total de 7.008,00.

Ao terminar, você tem um painel com seletor de mês, números grandes, setas de subida e descida, gráficos que obedecem ao filtro e proteção contra acidentes.

### Tópico: Um painel começa no papel
Fontes: https://www.hashtagtreinamentos.com/dashboard-excel, https://www.hashtagtreinamentos.com/como-melhorar-seu-dashboard

#### Explicação
O erro mais comum é abrir o Excel e sair pondo gráficos. O painel vira uma colcha de retalhos. Antes, responda no papel:
1. **Quem** vai olhar?
2. **Qual pergunta** essa pessoa faz toda vez?
3. **O que ela decide** com a resposta?
4. **De quanto em quanto tempo** ela olha?

Com isso, escolha pouco:
- de **3 a 5 números** grandes;
- **2 ou 3 gráficos**;
- **1 ou 2 filtros**.

Para cada item, faça o teste: "se este número mudar, alguém faz algo diferente?". Se a resposta é não, ele sai.

A posição também fala. O olho começa no **alto, à esquerda**: ponha ali o número principal. No meio, os gráficos que explicam. Embaixo, o detalhe.

E tudo cabe **numa tela**, sem rolar. Se não coube, há coisa demais.

#### Exemplo
O rascunho do painel desta trilha:
```
PAINEL DE GASTOS    mês: dez/26
[ gasto ] [ variação ] [ maior ]
[ por categoria ] [ mês a mês ]
[ a conclusão em uma frase ]
```
A pergunta é: "gastei mais do que no mês passado, e por quê?". O número principal é o gasto do mês. A variação mostra a mudança, e o gráfico por categoria mostra o porquê.

#### Exercício
1. Desenhe no papel um painel para algo seu: estudos, vendas, saúde ou casa.
2. Escreva a pergunta em uma linha.
3. Desta lista, escolha três números para o painel de gastos: gasto do mês, menor gasto, variação contra o mês anterior, número de linhas da planilha, maior categoria.

Resposta do passo 3: gasto do mês, variação e maior categoria. Os outros dois não mudam nenhuma decisão.

> Dica: mostre o rascunho para quem vai usar antes de montar. Mudar um desenho no papel leva um minuto.

#### Perguntas
- O que vem antes de montar um painel? | A pergunta que ele precisa responder
- Onde fica o número mais importante? | No alto, à esquerda
- Como decidir se um número merece ficar? | Perguntando se alguém faria algo diferente quando ele mudar

#### Questionário
1. Um painel tem 14 gráficos e precisa de rolagem. Qual é o primeiro passo?
- [ ] Diminuir todos os gráficos até eles caberem numa tela só
- [ ] Trocar as cores
- [x] Voltar à pergunta e cortar o que não ajuda a decidir
> Encolher tudo só deixa a mesma confusão menor.
2. O que define o que entra no painel?
- [x] A pergunta de quem vai usar
- [ ] Os dados que existem na planilha
- [ ] Os tipos de gráfico disponíveis
> Ter o dado não é motivo para mostrar.
3. Onde os olhos costumam começar numa tela?
- [ ] No centro
- [x] No alto, à esquerda
- [ ] Embaixo, à direita
> É a ordem de leitura do português, e o painel aproveita isso.

### Tópico: Três abas: dados, contas e painel
Fontes: https://support.microsoft.com/pt-br/excel/functions/eomonth-function, https://support.microsoft.com/pt-br/excel/functions/edate-function, https://www.hashtagtreinamentos.com/dashboard-no-excel

#### Explicação
Um painel fácil de manter separa três coisas:
- **dados**: a lista crua, sem enfeite (a aba **Base**);
- **contas**: as fórmulas que resumem (a aba **Contas**);
- **painel**: só o que a pessoa vê (a aba **Painel**).

As setas andam num sentido só: Base › Contas › Painel. O painel **nunca calcula**: ele apenas mostra o que Contas já resolveu.

A vantagem aparece quando algo quebra. Número errado? Olhe em Contas. Gráfico feio? Mexa no Painel, sem medo de estragar uma fórmula.

As contas por mês usam o **primeiro** e o **último dia**. Com a data inicial em B1, `=FIMMÊS(B1;0)` dá o fim do mês e `=DATAM(B1;-1)`, o começo do mês anterior.

#### Exemplo
Crie a aba **Painel**. Em B2 escreva **Painel de gastos**, em B3 **Mês** e em C3 a data **01/12/2026**, no formato `mmm/aa`.

Crie a aba **Contas**. Na coluna A, os nomes; na B, as fórmulas:
- A1 **Início** | B1 `=Painel!C3`
- A2 **Fim** | B2 `=FIMMÊS(B1;0)`
- A3 **Gasto do mês** | B3 `=SOMASES(tbGastos[Valor];tbGastos[Data];">="&B1;tbGastos[Data];"<="&B2)`
- A4 **Mês anterior** | B4 `=SOMASES(tbGastos[Valor];tbGastos[Data];">="&DATAM(B1;-1);tbGastos[Data];"<"&B1)`

Com dezembro, B3 dá **2.600,00** e B4, **2.408,00**.

#### Exercício
1. Monte as duas abas. B1 e B2 precisam do formato Data.
2. Em Contas, escreva **Mês** em G1 e **Total** em H1. Em G2:G4, as datas 01/10/2026, 01/11/2026 e 01/12/2026.
3. Transforme G1:H4 numa tabela com o nome **tbMeses**.
4. Em H2, escreva `=SOMASES(tbGastos[Valor];tbGastos[Data];">="&G2;tbGastos[Data];"<="&FIMMÊS(G2;0))`. Se as outras linhas não se preencherem, copie até H4.
5. Troque a data do Painel para 01/11/2026 e veja B3 e B4. Depois, volte.

Resultados: tbMeses mostra 2.000,00, 2.408,00 e 2.600,00. Em novembro, B3 dá 2.408,00 e B4, 2.000,00.

> Dica: se você clicar em G2 em vez de digitar, o Excel escreve `[@Mês]` no lugar. É a mesma coisa, com nome.

#### Perguntas
- Quais são as três abas de um painel organizado? | Dados, contas e painel
- O que a aba do painel não deve fazer? | Calcular; ela só mostra o que a aba de contas resolveu
- Como achar o último dia do mês de uma data? | Com FIMMÊS(data;0)

#### Questionário
1. O total do painel está errado. Com as três abas, onde você olha primeiro?
- [ ] No gráfico
- [x] Na aba de contas
- [ ] Na cor da célula
> O painel só repete o que a conta diz.
2. Com 01/03/2027 em B1, o que dá =DATAM(B1;-1)?
- [ ] 28/02/2027
- [ ] 01/04/2027
- [x] 01/02/2027
> DATAM anda meses inteiros e mantém o dia.
3. Por que o critério do mês anterior usa "menor que o início", e não "menor ou igual"?
- [x] Para o dia 1º do mês atual não entrar
- [ ] Porque o Excel não aceita o sinal de igual
- [ ] Para incluir o último dia duas vezes
> O dia 1º já pertence ao mês escolhido.

### Tópico: Um seletor que comanda tudo
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-drop-down-list, https://support.microsoft.com/pt-br/excel/functions/eomonth-function

#### Explicação
Digitar a data toda vez dá trabalho e dá erro. Melhor uma **lista suspensa**: a pessoa escolhe o mês e o painel inteiro acompanha.

Isso funciona porque **uma célula só** manda em tudo. O Painel guarda o mês em C3, Contas lê essa célula, e todas as fórmulas partem dela.

Para criar: clique em C3 › **Dados › Validação de Dados** › Permitir **Lista** › em Fonte, selecione os meses da tbMeses.

Dois cuidados:
- a lista mostra as datas **como aparecem na tabela**. Formate G2:G4 como `mmm/aa`;
- deixe claro que ali se mexe: fundo amarelo claro e a palavra **Mês** ao lado.

Agora complete Contas com o que falta: diferença, variação, quantidade, média e maior categoria.

#### Exemplo
Em C3 do Painel, a fonte da lista é `=Contas!$G$2:$G$4`.

Em Contas, D1:E1 recebem **Categoria** e **No mês**. Em D2:D6, as cinco categorias em ordem alfabética. Em E2, e copie até E6:
- `=SOMASES(tbGastos[Valor];tbGastos[Categoria];D2;tbGastos[Data];">="&$B$1;tbGastos[Data];"<="&$B$2)`

E na coluna B:
- A5 **Diferença** | B5 `=B3-B4`
- A6 **Variação** | B6 `=SE(B4=0;"sem base";B5/B4)`
- A7 **Gastos** | B7 `=CONT.SES(tbGastos[Data];">="&B1;tbGastos[Data];"<="&B2)`
- A8 **Gasto médio** | B8 `=SE(B7=0;0;B3/B7)`
- A9 **Maior categoria** | B9 `=ÍNDICE(D2:D6;CORRESP(MÁXIMO(E2:E6);E2:E6;0))`

#### Exercício
1. Crie a lista e as fórmulas do exemplo.
2. Escolha **dez/26** e confira B5 a B9.
3. Escolha **nov/26**. Quanto foi de Saúde?
4. Escolha **out/26**. O que aparece na variação, e por quê?

Resultados: em dezembro, 192,00; 0,0797, que é 7,97%; 7; 371,43; Moradia. Em novembro, Saúde é 314,90. Em outubro aparece **sem base**, porque não há gastos em setembro.

> Dica: a parte `SE(B4=0;...)` evita o #DIV/0! na cara do painel. Quem usa não precisa saber o que é um erro do Excel.

#### Perguntas
- O que faz um painel inteiro mudar com um clique? | Todas as fórmulas partirem da mesma célula
- Onde se cria a lista suspensa? | Dados › Validação de Dados › Lista
- Por que tratar o caso do mês anterior igual a zero? | Para não aparecer o erro de divisão por zero

#### Questionário
1. Você trocou o mês no painel, mas um número não mudou. O que é mais provável?
- [ ] O Excel travou
- [ ] A lista de gastos está vazia ou com linhas repetidas
- [x] Há uma data digitada direto dentro daquela fórmula
> Toda fórmula precisa olhar para a célula do seletor.
2. A lista suspensa mostra 46357 no lugar de dez/26. O que corrigir?
- [ ] A senha da planilha
- [x] O formato das datas na tabela de meses
- [ ] A largura da coluna
> A lista exibe as células da fonte do jeito que elas aparecem.
3. Qual é a vantagem de escolher em vez de digitar o mês?
- [x] Só entram meses que existem, no formato certo
- [ ] O arquivo fica menor
- [ ] As fórmulas ficam mais curtas e calculam mais rápido
> Nada de 1/13 ou "dezembro" escrito de três jeitos.

### Tópico: Números grandes: os cartões
Fontes: https://support.microsoft.com/pt-br/excel/dynamically-display-the-contents-of-a-cell-or-range-in-a-graphic-object, https://www.hashtagtreinamentos.com/indicadores-de-desempenho-excel

#### Explicação
O **cartão** é um número grande com uma legenda pequena. É a primeira coisa que se lê no painel.

O jeito mais simples usa **células**: a legenda numa linha, em cinza e letra pequena, e o número embaixo, em letra 24. Só isso já funciona, aceita cores automáticas e não sai do lugar.

O outro jeito usa **formas**, com cantos arredondados:
1. **Inserir › Formas** e desenhe um retângulo;
2. com a forma selecionada, clique na **barra de fórmulas**;
3. digite `=`, clique na célula com o valor e aperte **Enter**.

A forma passa a mostrar a célula, já no **formato** dela. Duas limitações: cabe **uma célula por forma**, sem conta junto, e a cor da forma **não muda sozinha** com o valor.

Em qualquer dos dois, encurte o número. Num cartão, **2.600** se lê melhor que 2.600,00. Os centavos ficam no detalhe.

#### Exemplo
No Painel, com células:
- B5 **Gasto do mês** | B6 `=Contas!B3`
- D5 **Contra o mês anterior** | D6 `=Contas!B6`
- F5 **Maior categoria** | F6 `=Contas!B9`

Formate B6 como `#.##0` e D6 como Porcentagem com uma casa. Ponha a linha 6 em letra 24 e negrito, e a linha 5 em cinza.

Com dez/26, aparecem **2.600**, **8,0%** e **Moradia**.

#### Exercício
1. Monte os três cartões do exemplo.
2. Dê um fundo claro a B5:B6, D5:D6 e F5:F6. Deixe C e E estreitas, como respiro.
3. Formate Contas!B8 com duas casas, desenhe uma forma no Painel e ligue a `=Contas!B8`. O que ela mostra?
4. Troque para nov/26 e confira os quatro.

Resultados: a forma mostra o gasto médio, 371,43. Em novembro: 2.408, 20,4%, Moradia e 240,80.

> Dica: apareceu ##### no cartão? A coluna está estreita para a letra 24. Alargue a coluna; o valor está certo.

#### Perguntas
- Como fazer uma forma mostrar o valor de uma célula? | Selecionar a forma, digitar = na barra de fórmulas e clicar na célula
- Por que tirar os centavos de um cartão? | Porque o número grande serve para leitura rápida

#### Questionário
1. Você quer uma forma que mostre a soma de duas células. Como faz?
- [ ] Escreve =A1+A2 na barra de fórmulas da forma
- [x] Faz a soma numa célula e liga a forma a ela
- [ ] Não é possível
> A forma aceita só o endereço de uma célula.
2. O cartão precisa ficar vermelho quando o valor passar do limite. O que é mais simples?
- [ ] Uma forma desenhada e ligada à célula do valor
- [ ] Trocar a cor à mão todo dia
- [x] Uma célula com formatação condicional
> A cor da forma não acompanha o valor.
3. Qual conjunto funciona melhor num cartão?
- [x] Legenda pequena em cinza e número grande
- [ ] Legenda e número do mesmo tamanho
- [ ] Só o número, sem legenda
> O contraste de tamanho mostra o que ler primeiro, e a legenda diz o que é.

### Tópico: Subiu ou desceu: setas e cores
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-custom-number-format, https://support.microsoft.com/pt-br/excel/review-guidelines-for-customizing-a-number-format

#### Explicação
8,0% de quê, para cima ou para baixo? Uma **seta** responde sem texto. E ela pode sair do próprio **formato do número**, sem fórmula.

Um formato personalizado tem até quatro partes, separadas por ponto e vírgula:
1. números **positivos**;
2. números **negativos**;
3. **zero**;
4. **texto**.

Cada parte pode ter uma cor entre colchetes, no começo, como **[Vermelho]** ou **[Verde]**.

Selecione a célula, aperte **Ctrl + 1** › Número › **Personalizado** e escreva em Tipo.

Atenção ao sentido. Em **vendas**, subir é bom: verde. Em **gastos**, subir é ruim: vermelho. O Excel não sabe disso; quem decide é você.

O Excel na web mostra esses formatos, mas não cria novos. Se é o seu caso, use a formatação condicional com ícones de seta, que você viu na parte 3.

#### Exemplo
Em D6 do Painel, o formato é:
- `[Vermelho]▲ 0,0%;[Verde]▼ 0,0%;0,0%;@`

A segunda parte não tem sinal de menos: a seta já diz que caiu. O **@**, no fim, deixa passar o texto "sem base".

Com dez/26, aparece **▲ 8,0%** em vermelho.

#### Exercício
1. Aplique o formato do exemplo. Copie as setas daqui ou use Inserir › Símbolo.
2. Veja nov/26 e out/26.
3. Para testar a queda, vá à Base e troque a Ceia de 330,00 para **30,00**. O que aparece em dez/26?
4. Volte a Ceia para 330,00.

Resultados: ▲ 20,4%; sem base; e ▼ 4,5%, em verde, porque dezembro cairia para 2.300,00.

> Dica: o verde do formato é bem forte. Se incomodar, use a formatação condicional para escolher um tom mais escuro, e deixe no formato só as setas.

#### Perguntas
- Quais são as quatro partes de um formato personalizado? | Positivo, negativo, zero e texto
- Para que serve o @ no formato? | Para mostrar o texto da célula
- Num painel de gastos, qual cor vai na subida? | Vermelho, porque gastar mais é ruim

#### Questionário
1. No formato [Verde]▲ 0%;[Vermelho]▼ 0%, o que a célula mostra quando vale -5%?
- [ ] ▲ 5% em verde
- [x] ▼ 5% em vermelho
- [ ] -5% sem cor
> A segunda parte vale para os negativos, e o sinal de menos só aparece se você o escrever.
2. Um painel de vendas pinta de vermelho todo crescimento. O que está errado?
- [x] O sentido das cores está trocado para vendas
- [ ] Faltam casas decimais
- [ ] O formato não aceita cor em números que crescem
> Em vendas, crescer é bom. Troque as cores de lugar.
3. O formato com setas muda o valor da célula?
- [ ] Sim, vira texto
- [ ] Sim, fica arredondado
- [x] Não, só a aparência
> A célula continua com o número inteiro e pode ser usada em contas.

### Tópico: Gráficos que obedecem ao seletor
Fontes: https://support.microsoft.com/pt-br/excel/dynamically-display-the-contents-of-a-cell-or-range-in-a-graphic-object, https://support.microsoft.com/pt-br/excel/get-started/update-the-data-in-an-existing-chart, https://www.hashtagtreinamentos.com/grafico-de-linha-no-excel

#### Explicação
O gráfico não precisa saber que existe um seletor. Ele lê a aba **Contas**, e é ela que muda com o mês. Por isso:
1. crie o gráfico **em Contas**, onde estão os números;
2. recorte com **Ctrl + X**;
3. cole no **Painel** com Ctrl + V.

O gráfico muda de aba e continua ligado aos mesmos dados.

O título também acompanha: monte a frase numa célula de Contas e ligue o título a ela, como na trilha anterior.

Para **destacar o mês escolhido** entre os outros, use uma segunda série: ela repete o valor só no mês do seletor e vale zero nos demais. Com a **Sobreposição de Séries** em **100%**, a coluna colorida cobre a cinza.

#### Exemplo
Em Contas:
- A10 **Título** | B10 `="Gastos de "&TEXTO(B1;"mmmm")`

Na tbMeses, crie a coluna **Escolhido** em I1 e, em I2, até I4:
- `=SE(G2=$B$1;H2;0)`

Gráfico 1: barras com D1:E6, título ligado a B10. Gráfico 2: Colunas Agrupadas com G1:I4. Total em cinza, Escolhido em verde e sobreposição de 100%, em Formatar Série de Dados.

#### Exercício
1. Monte os dois gráficos e passe os dois para o Painel, embaixo dos cartões.
2. Tire legendas e linhas de grade e ponha rótulos no primeiro.
3. Escolha nov/26. Qual é a terceira maior categoria?
4. Escolha dez/26. E agora?

Resultados: em novembro, a Saúde (314,90); em dezembro, o Lazer (260,00). O título muda de "Gastos de novembro" para "Gastos de dezembro", e a coluna verde anda.

> Dica: quer as barras sempre em ordem? No Microsoft 365, escreva em Contas, em D12, `=CLASSIFICAR(D2:E6;2;1)` e faça o gráfico com D12:E16. A ordem crescente põe a maior barra em cima.

#### Perguntas
- Por que criar o gráfico na aba de contas e depois recortar? | Porque ali estão os números, e a ligação continua depois de mudar de aba
- Como destacar um mês entre os outros? | Com uma segunda série que só tem valor no mês escolhido
- O que faz a sobreposição de 100%? | Põe uma coluna em cima da outra

#### Questionário
1. Você recortou o gráfico e colou em outra aba. O que acontece com os dados dele?
- [x] Continuam vindo da aba de origem
- [ ] São copiados para a aba nova
- [ ] Ficam congelados
> O gráfico muda de lugar, e a ligação permanece.
2. O gráfico não muda quando você troca o mês. O que verificar?
- [ ] Se o gráfico está na mesma aba que a lista de gastos
- [x] Se ele usa a tabela que depende do seletor
- [ ] A cor das barras
> Um gráfico ligado direto a números fixos não obedece a ninguém.
3. O que faz =SE(G2=$B$1;H2;0) na coluna Escolhido?
- [ ] Soma todos os meses
- [ ] Apaga os outros meses
- [x] Repete o total só no mês do seletor
> Nos outros meses ela vale zero, e a coluna colorida não aparece.

### Tópico: O caminho rápido: gráfico dinâmico e botões
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-pivotchart, https://support.microsoft.com/pt-br/excel/get-started/use-slicers-to-filter-data, https://support.microsoft.com/pt-br/excel/create-and-share-a-dashboard-with-excel-and-microsoft-groups, https://www.youtube.com/watch?v=SSK27daiRwg

#### Explicação
Precisa do painel para daqui a dez minutos? Use tabela dinâmica. Ela resume, o **gráfico dinâmico** desenha e a **segmentação** vira os botões. Nenhuma fórmula.

O roteiro:
1. uma tabela dinâmica **para cada gráfico**, todas da tbGastos;
2. em cada uma: Análise de Tabela Dinâmica › **Gráfico Dinâmico**;
3. uma **segmentação** e, se quiser, uma linha do tempo;
4. botão direito na segmentação › **Conexões de Relatório**, e marque todas as tabelas.

O gráfico dinâmico e a tabela dele são **a mesma coisa**: filtrou um, filtrou o outro. Ele vem com botões cinza no meio do desenho; esconda em Análise de Gráfico Dinâmico › **Botões de Campo**.

O limite: alguns tipos, como **dispersão**, não funcionam a partir de tabela dinâmica.

**Fórmulas ou dinâmica?** Fórmulas quando cada número tem lugar certo e o visual precisa ser seu. Dinâmica quando a pessoa quer explorar e a velocidade importa.

#### Exemplo
Crie a aba **Dinâmico** com duas tabelas dinâmicas: Categoria com Valor e Data, por Meses, com Valor. Faça um gráfico de barras da primeira e um de colunas da segunda.

Insira a segmentação de **Forma**, ligue às duas e toque em **Cartão**. O gráfico dos meses passa a mostrar 550,00, 900,50 e 1.195,00.

#### Exercício
1. Monte o painel do exemplo. Deixe umas dez linhas livres entre uma tabela e outra.
2. Esconda os botões de campo e dê um título a cada gráfico.
3. Toque em **Pix**. Qual mês foi o maior?
4. Limpe a segmentação e confira se o total voltou.

Resultados: novembro, com 1.507,50, contra 1.450,00 em outubro e 1.405,00 em dezembro. Sem filtro, 7.008,00.

> Dica: a segmentação pode ficar deitada, com um botão ao lado do outro. Na guia Segmentação de Dados, mude o número de **Colunas**.

#### Perguntas
- O que acontece com o gráfico dinâmico quando você filtra a tabela dele? | Ele é filtrado junto
- Como um botão controla dois gráficos dinâmicos? | Pelas Conexões de Relatório
- Quando preferir fórmulas à tabela dinâmica no painel? | Quando cada número precisa de um lugar fixo e o visual é seu

#### Questionário
1. A segmentação filtra só um dos três gráficos. O que falta?
- [ ] Atualizar o Excel
- [ ] Copiar a segmentação e colar uma ao lado de cada gráfico
- [x] Marcar as outras tabelas em Conexões de Relatório
> Uma segmentação nasce ligada só à tabela em que foi criada.
2. Você precisa de um gráfico de dispersão a partir de uma tabela dinâmica. O que faz?
- [x] Copia os valores para outro lugar e cria o gráfico ali
- [ ] Usa Alternar Linha/Coluna
- [ ] Muda o tipo dentro do gráfico dinâmico, em Alterar Tipo de Gráfico
> Dispersão não está entre os tipos do gráfico dinâmico.
3. Como tirar os botões cinza de dentro do gráfico dinâmico?
- [ ] Apagando da tabela dinâmica os campos que eles mostram
- [x] Em Análise de Gráfico Dinâmico, Botões de Campo
- [ ] Mudando para pizza
> Eles só somem do desenho; o filtro continua pela tabela ou pela segmentação.

### Tópico: Alinhar, agrupar e respirar
Fontes: https://support.microsoft.com/pt-br/office/graphics-visuals/align-or-arrange-objects, https://support.microsoft.com/pt-br/office/graphics-visuals/group-or-ungroup-shapes-pictures-or-other-objects, https://support.microsoft.com/pt-br/excel/show-or-hide-gridlines-on-a-worksheet

#### Explicação
A diferença entre um painel amador e um profissional quase nunca é a cor. É o **alinhamento**.

- **Alt + arrastar**: o objeto gruda nas bordas das células. É o truque que mais ajuda;
- **Ctrl + clique** em vários objetos › guia Formatar ou Formato de Forma › **Alinhar**: pela esquerda, pelo topo, e **Distribuir**, que iguala os espaços;
- mesma **altura e largura**: com todos selecionados, digite os números em Tamanho;
- **Agrupar**: junta tudo numa peça só, para mover de uma vez.

Depois, esconda a cara de planilha: guia **Exibir**, desmarque **Linhas de Grade** e **Títulos** (as letras e os números das bordas).

E deixe **espaço vazio**. Uma margem igual em volta de cada bloco organiza mais do que qualquer moldura.

Cores: uma para o fundo, uma neutra e **uma de destaque**. Vermelho e verde ficam só para mau e bom.

#### Exemplo
No Painel, ajuste a largura das colunas e segure **Alt** ao arrastar os gráficos: o primeiro vai de B8 a D20 e o segundo, de F8 a J20. As bordas ficam na mesma linha, sem medir nada.

#### Exercício
1. Alinhe os dois gráficos do Painel como no exemplo.
2. Selecione os dois com Ctrl e deixe a mesma **altura**.
3. Esconda as linhas de grade e os títulos.
4. Abra Formatar Área do Gráfico › Tamanho e Propriedades › Propriedades e marque **Não mover ou dimensionar com células**. Alargue a coluna B. O que acontece?

Resultado do passo 4: os gráficos ficam parados. Antes, eles esticavam junto com a coluna. Desfaça a largura com Ctrl + Z.

> Dica: perdeu um objeto atrás do outro? **Alt + F10** abre o Painel de Seleção, com a lista de tudo o que há na aba. Ali dá para dar nome, esconder e mudar a ordem.

#### Perguntas
- O que faz o Alt ao arrastar um gráfico? | Faz ele grudar nas bordas das células
- Como igualar os espaços entre três cartões? | Selecionar os três e usar Alinhar › Distribuir
- Onde se escondem as linhas de grade? | Na guia Exibir

#### Questionário
1. Você tem quatro cartões com espaços diferentes entre eles. O que usa?
- [x] Distribuir na Horizontal
- [ ] Agrupar
- [ ] Girar
> Distribuir iguala os intervalos entre os objetos selecionados.
2. Ao alargar uma coluna, os gráficos do painel se deformam. Como evitar?
- [ ] Usar gráficos menores, que cabem dentro da coluna
- [ ] Apagar a coluna
- [x] Marcar Não mover ou dimensionar com células
> O objeto deixa de seguir o tamanho das células.
3. O que dá mais cara de painel a uma aba comum?
- [ ] Pôr molduras grossas e uma cor forte em cada bloco
- [x] Esconder as linhas de grade e alinhar os blocos
- [ ] Usar sete cores
> Menos linhas e mais ordem.

### Tópico: Um painel que não quebra
Fontes: https://support.microsoft.com/pt-br/excel/protect-a-worksheet, https://support.microsoft.com/pt-br/excel/hide-or-unhide-worksheets, https://support.microsoft.com/pt-br/excel/refresh-pivottable-data

#### Explicação
O painel está bonito hoje. E no mês que vem, com linhas novas e outra pessoa mexendo? Quatro cuidados:

**1. Fontes que crescem.** Os gastos estão na tbGastos e os meses, na tbMeses. Linha nova entra sozinha nas somas, no gráfico e na lista.

**2. Uma célula de conferência.** Ela compara o painel com a lista e avisa quando algo ficou de fora.

**3. Atualizar.** Fórmulas se refazem sozinhas. Tabelas dinâmicas pedem **Ctrl + Alt + F5**.

**4. Proteger.** Desbloqueie só o seletor: C3 › Ctrl + 1 › Proteção › desmarque **Bloqueadas**. Depois, Revisão › **Proteger Planilha**. Esconda a aba Contas com o botão direito › **Ocultar**.

Lembre que ocultar e proteger evitam **acidentes**, e não curiosos. Quem recebe o arquivo consegue reexibir.

#### Exemplo
Em Contas:
- A11 **Conferência** | B11 `=SE(ARRED(SOMA(tbMeses[Total])-SOMA(tbGastos[Valor]);2)=0;"Confere";"Conferir")`

Agora aparece **Confere**. O ARRED está ali porque somas com centavos podem ter uma sobra minúscula, invisível, que faria a comparação falhar.

#### Exercício
1. Crie a conferência e mostre o resultado num canto do Painel.
2. Na Base, acrescente no fim o gasto 04/01/2027 | Supermercado | Alimentação | 380,00 | Cartão. O que diz a conferência?
3. Na tbMeses, escreva **01/01/2027** embaixo do último mês. E agora?
4. Escolha jan/27 no seletor e olhe os cartões.
5. Exclua as duas linhas novas e volte para dez/26. Depois, proteja o Painel e teste se só o seletor aceita mudança.

Resultados: no passo 2, **Conferir**, porque janeiro não está na tbMeses. No passo 3, volta a **Confere**, e jan/27 já aparece na lista e no gráfico. No passo 4: 380 e ▼ 85,4%.

> Dica: esse ▼ 85,4% não é economia. O mês tem quatro dias. Compare mês cheio com mês cheio, ou escreva "até hoje" no painel.

#### Perguntas
- Para que serve uma célula de conferência? | Para avisar quando a soma do painel não bate com a da lista
- Qual célula fica desbloqueada num painel protegido? | A do seletor
- Por que usar ARRED ao comparar somas? | Porque sobras minúsculas de centavos fazem a comparação falhar

#### Questionário
1. Você protegeu o painel e ninguém consegue trocar o mês. O que esqueceu?
- [ ] De salvar
- [x] De desbloquear a célula do seletor antes
- [ ] De esconder a aba Contas antes de pôr a senha
> Toda célula nasce bloqueada, e a proteção liga essa trava.
2. O painel mostra variação de -80% no dia 5 do mês. Qual é a leitura certa?
- [ ] O gasto despencou
- [ ] A fórmula está errada
- [x] O mês ainda está incompleto
> Cinco dias não se comparam com trinta.
3. A aba Contas foi ocultada. Isso protege os dados dela?
- [x] Não, qualquer pessoa pode reexibir
- [ ] Sim, só com senha se abre
- [ ] Sim, ela é apagada do arquivo
> Ocultar arruma a vista. Segredo não vai no arquivo.

### Tópico: Tudo junto: o painel de gastos
Fontes: https://www.hashtagtreinamentos.com/dashboard-de-financas-pessoais-excel, https://www.hashtagtreinamentos.com/dashboard-interativo-excel, https://www.youtube.com/watch?v=9QoeEFTRQkk, https://www.youtube.com/watch?v=WZqP1hz1Hgs

#### Explicação
Falta a última linha do rascunho: **a conclusão em uma frase**. Ela pode ser escrita por uma fórmula, que muda com o mês.

Depois, passe o painel por esta lista de conferência:
- a **pergunta** é respondida sem rolar a tela?
- o número principal está no **alto, à esquerda**?
- cada gráfico tem um **título** que faz sentido sozinho?
- as cores têm **um significado** só?
- trocar o mês muda **tudo**?
- a **conferência** diz Confere?
- alguém de fora entendeu em **cinco segundos**?

E a regra mais difícil: o painel mostra **o quê**, mas não diz **por quê**. A fórmula sabe que dezembro custou mais. Que foi por causa da ceia e dos presentes, só você sabe. Deixe um espaço para esse comentário.

#### Exemplo
Em Contas:
- A12 **Frase** | B12 `=SE(B4=0;"Primeiro mês da lista";"Custou "&TEXTO(ABS(B5);"#.##0,00")&SE(B5>0;" a mais";" a menos"))`

ABS tira o sinal de menos. No Painel, B22 recebe `=Contas!B12`. Com dez/26, aparece **Custou 192,00 a mais**.

#### Exercício
1. Antes de mexer: Revisão › **Desproteger Planilha** no Painel e, se ocultou a aba Contas, botão direito numa aba › **Reexibir**.
2. Crie a frase e veja os três meses.
3. Em B23, escreva à mão o motivo de dezembro. Consulte a Base, se precisar.
4. Passe o painel pela lista de conferência e mostre a alguém por cinco segundos.
5. Oculte Contas e proteja o Painel de novo.

Resultados: "Primeiro mês da lista", "Custou 408,00 a mais" e "Custou 192,00 a mais". Um bom motivo: "Ceia, presentes e um supermercado maior; em compensação, não houve dentista."

> Dica: guarde uma cópia do arquivo com o painel pronto e a Base vazia. É o seu modelo para o próximo controle.

#### Perguntas
- O que um painel não consegue dizer sozinho? | O porquê dos números
- O que faz a função ABS? | Tira o sinal de menos do número
- Qual teste mostra se o painel é claro? | Alguém de fora entender em cinco segundos

#### Questionário
1. O painel mostra que as vendas caíram 12%. O que falta para ele ajudar numa decisão?
- [ ] Mais casas decimais e um número maior no cartão
- [ ] Um gráfico 3D
- [x] Um comentário com o motivo provável
> O número diz o que aconteceu; a decisão depende do porquê.
2. Qual item da lista de conferência evita mostrar um total errado?
- [x] A célula que compara o painel com a lista
- [ ] O título dos gráficos, com a conclusão escrita
- [ ] A cor de destaque
> Ela avisa quando algum gasto ficou de fora.
3. O que faz TEXTO(ABS(-108);"#.##0,00")?
- [ ] Mostra -108
- [x] Mostra 108,00
- [ ] Dá erro
> ABS tira o sinal e TEXTO aplica o formato.

# Prova: Painel
1. Qual é o primeiro passo para montar um painel?
- [ ] Escolher as cores
- [ ] Inserir os gráficos e ver quais ficam melhores
- [x] Escrever a pergunta que ele responde
> A pergunta decide o que entra e o que fica de fora.
2. Por que separar dados, contas e painel em abas diferentes?
- [x] Para achar e corrigir problemas sem estragar o resto
- [ ] Para o arquivo ficar menor e abrir mais rápido no celular
- [ ] Porque o Excel exige
> Cada aba tem um papel, e o erro fica fácil de localizar.
3. Uma célula guarda o mês escolhido. O que faz o painel inteiro mudar com ela?
- [ ] Uma macro
- [x] Todas as fórmulas usarem essa célula
- [ ] A proteção da planilha, com a célula desbloqueada
> É uma célula só no comando.
4. Num controle de gastos, a variação foi de +20%. Qual sinal combina?
- [ ] Seta para cima em verde
- [ ] Seta para baixo em vermelho
- [x] Seta para cima em vermelho
> O valor subiu, e em gastos isso é ruim.
5. Três gráficos dinâmicos e uma segmentação. Como ela filtra os três?
- [ ] Copiando a segmentação para perto de cada um
- [x] Pelas Conexões de Relatório
- [ ] Agrupando os gráficos
> As tabelas precisam vir da mesma fonte.
6. Qual tecla faz o gráfico grudar nas células ao ser arrastado?
- [x] Alt
- [ ] Shift
- [ ] Tab
> É o jeito mais rápido de alinhar.
7. A conferência mostra "Conferir" depois que você lançou gastos de fevereiro. O que é mais provável?
- [ ] A senha mudou
- [ ] O gráfico de fevereiro está oculto em outra aba
- [x] Falta o mês de fevereiro na tabela de meses
> O total da lista cresceu, e o dos meses não.
8. Num formato personalizado, qual sinal deixa passar o texto da célula?
Resposta: @
> É a quarta parte do formato, depois de positivo, negativo e zero.

## Trilha: Imprimir e compartilhar
Descrição: Entregue o trabalho no papel, em PDF ou por link, sem folha cortada e sem mandar o que não devia.

A planilha está pronta, mas o trabalho só termina quando chega a outra pessoa. É aqui que aparecem a coluna sozinha na segunda folha, o arquivo com três versões diferentes e a aba oculta que ninguém deveria ter visto.

Você vai usar a **planilha de treino** inteira: a Base, o Painel e uma aba nova de teste. Não precisa ter impressora: a visualização mostra tudo, e o PDF usa as mesmas regras.

Ao terminar, você consegue imprimir qualquer lista com título em todas as folhas, gerar um PDF limpo, compartilhar com a permissão certa e voltar atrás quando alguém estragar algo.

### Tópico: Ver antes de imprimir
Fontes: https://support.microsoft.com/pt-br/excel/preview-worksheet-pages-before-you-print, https://support.microsoft.com/pt-br/excel/get-started/print-a-worksheet-or-workbook, https://www.youtube.com/watch?v=dU2Dth70VQA

#### Explicação
A tela do Excel não tem fim, e o papel tem. Por isso, **Ctrl + P** vem sempre antes. À direita aparece a folha como ela vai sair; embaixo, quantas são.

Em **Configurações**, escolha o que imprimir:
- **Planilhas Ativas**: a aba aberta;
- **Pasta de Trabalho Inteira**: todas as abas;
- **Seleção**: só as células marcadas antes.

Outros dois lugares para enxergar as folhas, na guia **Exibir** ou nos botões do canto de baixo, à direita:
- **Layout da Página**: a planilha já dividida em folhas, com margens;
- **Visualização da Quebra de Página**: tudo de longe, com linhas azuis onde cada folha acaba.

Se saem folhas a mais, quase sempre há uma **célula perdida** lá longe. **Ctrl + End** leva até a última célula usada e mostra onde está o problema.

#### Exemplo
Crie a aba **Teste de impressão**. Copie A1:E25 da Base e cole em A1. Depois, copie só as linhas de dados e cole embaixo mais **quatro** vezes, até a linha **121**.

Aperte Ctrl + P. Em papel A4, em pé, com as margens normais, costumam ser **3 folhas**.

#### Exercício
1. Monte a aba do exemplo e veja quantas folhas aparecem.
2. Escreva **fim** na célula N1 e abra a visualização de novo. O que mudou?
3. Apague N1.
4. Selecione A1:E25 e, em Ctrl + P, escolha imprimir só a **seleção**. Quantas folhas?

Resultados: com N1 preenchida, surgem folhas a mais só por causa dela. Com a seleção, sobra 1 folha.

> Dica: a escolha Seleção vale até você mudar. Volte para Planilhas Ativas, ou da próxima vez vai sair só um pedaço.

#### Perguntas
- Qual atalho abre a visualização de impressão? | Ctrl + P
- O que costuma causar folhas a mais? | Uma célula preenchida longe dos dados
- Como imprimir só uma parte da aba uma vez? | Selecionar as células e escolher imprimir a Seleção

#### Questionário
1. A impressão mostra 12 folhas, mas a tabela é pequena. O que fazer primeiro?
- [ ] Trocar de impressora
- [x] Apertar Ctrl + End e procurar uma célula perdida
- [ ] Diminuir a letra e as margens até caber em uma folha
> O Excel imprime até a última célula usada.
2. Você quer imprimir todas as abas de uma vez. Qual opção usa?
- [ ] Planilhas Ativas
- [ ] Seleção
- [x] Pasta de Trabalho Inteira
> Confira o número de folhas antes: abas de apoio também saem.
3. Onde você vê, de uma vez, onde cada folha termina?
- [x] Na Visualização da Quebra de Página
- [ ] Na barra de fórmulas
- [ ] No Painel de Seleção
> As linhas azuis mostram os limites de cada folha.

### Tópico: Caber na folha
Fontes: https://support.microsoft.com/pt-br/excel/scale-a-worksheet, https://support.microsoft.com/pt-br/excel/print-an-excel-worksheet-in-landscape-or-portrait-orientation, https://support.microsoft.com/pt-br/excel/set-page-margins-before-printing-a-worksheet, https://www.youtube.com/watch?v=9v2hLRIx7w8

#### Explicação
A última coluna caiu sozinha na segunda folha? Tente nesta ordem, da solução mais leve para a mais pesada:
1. **estreitar colunas** largas demais;
2. **Orientação › Paisagem**, para tabelas largas;
3. **Margens › Estreita**;
4. **reduzir a escala**.

A escala fica na guia **Layout da Página**, no grupo Dimensionar para Ajustar:
- **Largura: 1 página** e **Altura: Automático** é a combinação que resolve quase tudo. As colunas cabem, e as linhas seguem para as folhas seguintes;
- **1 página** nos dois só serve para coisa pequena, como um painel.

Em Ctrl + P, a última opção faz o mesmo: **Ajustar Todas as Colunas em Uma Página**.

Olhe sempre o número em **Escala**. Abaixo de uns **70%**, a letra fica difícil de ler. Nesse caso, imprima menos colunas.

#### Exemplo
Na aba Teste de impressão, escreva **fim** em N1 outra vez. Com Largura em 1 página, as folhas do lado somem e a Escala cai.

Ponha também Altura em 1 página: as 121 linhas vão para uma folha só, com escala perto de **40%**. Coube, mas ninguém lê.

#### Exercício
1. Faça o teste do exemplo e anote as duas escalas.
2. Volte a Altura para Automático e apague N1.
3. No **Painel**, use Paisagem, Largura 1 e Altura 1. Quantas folhas?
4. Em Ctrl + P, ligue **Mostrar Margens**, no canto de baixo, e arraste uma delas.

Resultado do passo 3: 1 folha, com o painel inteiro.

> Dica: em Configurar Página › Margens, marque **Centralizar na página: Horizontalmente**. Uma tabela pequena deixa de ficar encostada à esquerda.

#### Perguntas
- Qual ajuste faz as colunas caberem sem espremer as linhas? | Largura de 1 página e Altura em Automático
- Quando usar Paisagem? | Quando a tabela é mais larga que alta
- Por que olhar o número da Escala? | Para saber se a letra vai ficar legível

#### Questionário
1. Uma lista de 400 linhas tem uma coluna que escapa para a folha seguinte. Qual é o melhor ajuste?
- [ ] Largura 1 e Altura 1
- [x] Largura 1 e Altura Automático
- [ ] Altura 1 e Largura Automático
> Com altura 1, as 400 linhas virariam letras minúsculas.
2. A escala ficou em 38%. O que isso indica?
- [x] Há coisa demais para uma folha
- [ ] A impressora está sem tinta
- [ ] As margens estão largas
> Tire colunas ou use mais folhas.
3. O que tentar antes de reduzir a escala?
- [ ] Mudar a fonte para vermelho
- [ ] Apagar linhas da lista
- [x] Estreitar colunas e usar Paisagem
> A letra continua do tamanho normal.

### Tópico: Área de impressão e quebras
Fontes: https://support.microsoft.com/pt-br/excel/set-or-clear-a-print-area-on-a-worksheet, https://support.microsoft.com/pt-br/excel/insert-move-or-delete-page-breaks-in-a-worksheet, https://www.youtube.com/watch?v=VN0wBVB5T9Q

#### Explicação
Se você imprime sempre o mesmo pedaço, guarde a escolha. Selecione as células e use **Layout da Página › Área de Impressão › Definir Área de Impressão**. Ela fica salva no arquivo e vale também para o PDF.

- Para tirar: Área de Impressão › **Limpar**.
- Com **Ctrl**, dá para marcar mais de uma área. Cada uma sai numa folha.

A **quebra de página** decide onde uma folha acaba. O Excel põe as dele; você pode pôr as suas:
1. selecione a **linha que vai começar** a folha nova;
2. **Layout da Página › Quebras › Inserir Quebra de Página**.

Na Visualização da Quebra de Página, as linhas **tracejadas** são as automáticas e as **cheias** são as suas. Dá para arrastar.

Se a sua quebra não funciona, veja a escala. Com **Ajustar para 1 página**, o Excel ignora as quebras manuais.

#### Exemplo
Com a Base em ordem de data, os meses ficam assim:
- outubro: linhas 2 a 8;
- novembro: linhas 9 a 18;
- dezembro: linhas 19 a 25.

Selecione a linha **9** e insira uma quebra. Faça o mesmo na linha **19**. Em Ctrl + P aparecem **3 folhas**, uma por mês.

#### Exercício
1. Faça as quebras do exemplo. Quantos gastos há em cada folha?
2. Abra a Visualização da Quebra de Página e veja as linhas cheias.
3. No **Painel**, defina como área de impressão de B2 até o fim dos gráficos e da frase, em J23.
4. Na aba Gráficos, marque A1:C6 e, com Ctrl, E1:K4, e defina a área. Quantas folhas?

Resultados: 7, 10 e 7 gastos; no passo 4, 2 folhas, uma para cada tabela.

> Dica: para tirar todas as quebras de uma vez, use Quebras › **Redefinir Todas as Quebras de Página**. Guarde as da Base, que vamos usar no próximo tópico.

#### Perguntas
- Para que serve a área de impressão? | Para guardar no arquivo qual pedaço deve ser impresso
- Qual linha se seleciona para criar uma quebra? | A que vai começar a folha nova
- Por que uma quebra manual pode ser ignorada? | Porque a escala está em Ajustar para um número de páginas

#### Questionário
1. Você quer que o mês de março comece numa folha nova. Março começa na linha 40. O que faz?
- [ ] Insere linhas vazias até a folha acabar
- [ ] Seleciona a linha 39 e insere uma quebra
- [x] Seleciona a linha 40 e insere uma quebra
> A quebra entra acima da linha selecionada.
2. Só metade da tabela sai na impressão, sempre a mesma metade. O que verificar?
- [x] Se há uma área de impressão definida
- [ ] Se a tabela tem filtro
- [ ] Se há papel na bandeja
> Limpe a área em Layout da Página e tente de novo.
3. Duas áreas de impressão foram marcadas com Ctrl. Como elas saem?
- [ ] Juntas na mesma folha
- [x] Cada uma numa folha
- [ ] Só a primeira sai
> Para juntar numa folha só, monte uma aba com as duas tabelas.

### Tópico: Títulos em todas as folhas e rodapé
Fontes: https://support.microsoft.com/pt-br/excel/repeat-specific-rows-or-columns-on-every-printed-page, https://support.microsoft.com/pt-br/excel/headers-and-footers-in-a-worksheet, https://support.microsoft.com/pt-br/excel/insert-page-numbers-on-worksheets, https://support.microsoft.com/pt-br/excel/print-gridlines-in-a-worksheet

#### Explicação
Na tela, você congela a primeira linha. No papel isso não vale: a segunda folha sai **sem os títulos**, e ninguém sabe o que é cada coluna.

Para repetir: **Layout da Página › Imprimir Títulos**. Em **Linhas a repetir na parte superior**, clique na linha 1 da planilha. Aparece `$1:$1`.

No **rodapé**, ponha o que evita folha perdida: número da página, nome do arquivo e data. Abra a janela **Configurar Página**, pela setinha no canto do grupo, na guia **Cabeçalho/Rodapé**:
- escolha um modelo pronto, como **Página 1 de ?**;
- ou use **Personalizar Rodapé**, com três partes: esquerda, centro e direita.

Os códigos se preenchem sozinhos: `&[Página]` de `&[Páginas]`.

Na mesma janela, a guia **Planilha** tem mais duas opções úteis: imprimir **linhas de grade** e tirar os **erros** do papel, trocando por um traço.

O botão Imprimir Títulos está apagado? Você está editando uma célula ou com um gráfico selecionado. Clique numa célula vazia.

#### Exemplo
Na Base, com as quebras por mês, repita a linha 1 e ponha no rodapé, no centro, "Página" `&[Página]` "de" `&[Páginas]`.

As três folhas saem com **Data, Descrição, Categoria, Valor e Forma** no alto. A de novembro diz **Página 2 de 3**.

#### Exercício
1. Faça o exemplo e confira as três folhas em Ctrl + P.
2. No cabeçalho, à esquerda, escreva **Gastos por mês**.
3. No rodapé, à direita, ponha a **data** pelo botão próprio.
4. Repita os títulos também na aba Teste de impressão.

Tudo certo quando as 3 folhas da Base têm título, cabeçalho e número.

> Dica: a data do rodapé é a do dia da impressão. Se o relatório é de dezembro, escreva "dezembro de 2026" no cabeçalho, para não confundir.

#### Perguntas
- Congelar painéis repete os títulos no papel? | Não, isso se faz em Imprimir Títulos
- Onde se põe o número das páginas? | No cabeçalho ou no rodapé, em Configurar Página
- O que significa $1:$1 em Imprimir Títulos? | A linha 1 inteira, repetida em todas as folhas

#### Questionário
1. A segunda folha da lista sai sem os nomes das colunas. Como resolver?
- [ ] Copiar os títulos no meio da lista, na linha certa
- [x] Usar Imprimir Títulos e escolher a linha 1
- [ ] Congelar a primeira linha
> Título no meio dos dados estraga a lista. Congelar vale só para a tela.
2. Por que usar "Página 2 de 3", e não só "2"?
- [ ] Porque o Excel exige
- [ ] Para gastar menos tinta
- [x] Para saber se falta alguma folha
> Quem recebe percebe na hora se veio tudo.
3. O comando Imprimir Títulos está apagado. Qual é a causa provável?
- [x] Há um gráfico selecionado ou uma célula em edição
- [ ] A planilha tem mais de uma folha e o arquivo não foi salvo
- [ ] A linha 1 está em negrito
> Aperte Esc, clique numa célula comum e tente de novo.

### Tópico: PDF: o arquivo que não muda
Fontes: https://support.microsoft.com/pt-br/excel/get-started/save-or-convert-to-pdf, https://support.microsoft.com/pt-br/excel/page-setup

#### Explicação
O PDF abre igual em qualquer celular ou computador, sem precisar do Excel. Ninguém mexe nos números sem querer, e as fórmulas não vão junto. É o formato certo para **entregar**.

Dois caminhos levam ao mesmo lugar:
- **Arquivo › Salvar uma Cópia** (ou Salvar como) e tipo **PDF**;
- **Arquivo › Exportar › Criar Documento PDF/XPS**.

O PDF obedece às **regras de impressão**: área, orientação, escala, títulos e rodapé. Então a ordem é: arrumar em Ctrl + P e só depois salvar.

Em **Opções**, você escolhe entre as abas ativas, a seleção e a pasta inteira.

Para juntar só **algumas abas** num PDF, clique nas guias delas com **Ctrl** antes de salvar. Aparece **Grupo** no alto da janela. Quando acabar, clique numa outra aba para desfazer. Com o grupo ligado, o que você digita numa aba **vai para todas**.

O que o PDF perde: botões, listas e filtros viram desenho. Se a pessoa precisa explorar, mande o link do arquivo.

#### Exemplo
Selecione as guias **Painel** e **Base** com Ctrl e salve como PDF. O arquivo tem **4 páginas**: uma do painel e três da lista, uma por mês, com títulos e rodapé.

#### Exercício
1. Gere o PDF do exemplo, com o nome **gastos-2026-out-a-dez.pdf**.
2. Abra o arquivo no celular. Dá para ler o painel sem ampliar?
3. Desfaça o grupo e confira se a palavra Grupo sumiu.
4. Escolha nov/26 no Painel e gere outro PDF, só dele.

Tudo certo se o primeiro tem 4 páginas, e o segundo, 1.

> Dica: ponha a data no nome, com o ano primeiro, como 2026-12-31. Os arquivos ficam em ordem sozinhos na pasta.

#### Perguntas
- Por que entregar em PDF? | Abre igual em todo lugar e ninguém altera os números sem querer
- O que define como o PDF vai sair? | As configurações de impressão
- Qual é o risco de deixar abas em grupo? | O que se digita numa vai para todas

#### Questionário
1. O PDF saiu com a tabela cortada em duas folhas. Onde se corrige?
- [ ] No leitor de PDF, na opção Ajustar à página
- [ ] No nome do arquivo
- [x] Na escala, em Layout da Página
> O PDF copia o que a impressão faria.
2. Você precisa de um PDF com três das dez abas. Como faz?
- [x] Seleciona as três com Ctrl e salva como PDF
- [ ] Apaga as outras sete
- [ ] Seleciona as três e escolhe Pasta de Trabalho Inteira
> Só não esqueça de desfazer o grupo depois.
3. O que um painel em PDF não faz mais?
- [ ] Mostrar os gráficos
- [x] Trocar de mês pelo seletor
- [ ] Aparecer no celular
> No PDF, tudo vira imagem parada.

### Tópico: O que vai escondido no arquivo
Fontes: https://support.microsoft.com/pt-br/office/collab-files/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks, https://support.microsoft.com/pt-br/excel/manage-workbook-links

#### Explicação
Mandar o arquivo do Excel é mandar **tudo** o que há nele, inclusive o que não aparece:
- **abas, linhas e colunas ocultas**, que qualquer um reexibe;
- **tabelas dinâmicas**, que levam uma cópia de todos os dados;
- **comentários e anotações**;
- **nome do autor** e outras propriedades;
- **vínculos** com outros arquivos, que pedem para atualizar e dão erro em quem não tem a fonte.

O Excel ajuda a procurar: **Arquivo › Informações › Verificar Problemas › Inspecionar Documento**. Ele lista o que achou, e cada item tem um botão **Remover Tudo**.

Duas regras de segurança:
1. rode **numa cópia**, porque parte do que ele remove não volta;
2. **não remova às cegas**. Se o Painel depende de uma aba oculta, tirar essa aba enche a tela de #REF!.

Para ver os vínculos: **Dados › Links da Pasta de Trabalho**.

A saída mais simples, quando a pessoa só precisa **ver**: mande o **PDF**.

#### Exemplo
Um arquivo com o total de salários por setor foi enviado com a tabela dinâmica. Quem recebeu clicou duas vezes num total e viu o salário de cada pessoa. O remédio era colar os totais **como valores** num arquivo novo.

#### Exercício
1. Salve uma cópia da planilha com o nome **Treino_envio.xlsx**. Trabalhe só nela.
2. Rode o Inspecionar Documento e leia a lista, sem remover nada.
3. A aba Contas está oculta. O inspetor avisou? O que aconteceria com o Painel se você removesse?
4. Faça a versão segura: num arquivo novo, cole o resumo por categoria como valores.

Resultado: ele aponta as planilhas ocultas. Sem a aba Contas, os cartões do Painel mostram **#REF!**.

> Dica: antes de enviar, faça três perguntas. Esta pessoa pode ver **tudo** isto? Ela precisa mexer? Se vazar, dá problema? A resposta diz se vai o arquivo, o link ou o PDF.

#### Perguntas
- O que viaja junto com uma tabela dinâmica? | Uma cópia de todos os dados que ela resume
- Onde fica o Inspecionar Documento? | Arquivo › Informações › Verificar Problemas
- Por que inspecionar uma cópia? | Porque parte do que se remove não volta

#### Questionário
1. Você ocultou a aba com os preços de custo e mandou o arquivo ao cliente. O que pode acontecer?
- [ ] Nada, porque a aba oculta não vai junto no arquivo
- [x] O cliente reexibe a aba e vê os custos
- [ ] O arquivo pede uma senha
> Ocultar é arrumação, e não segredo.
2. Alguém abre o seu arquivo e vê um aviso sobre atualizar links. De onde vem?
- [x] De fórmulas que buscam dados em outro arquivo
- [ ] De um gráfico sem título
- [ ] De um comentário resolvido que ficou guardado no arquivo
> Cole essas células como valores antes de enviar.
3. A pessoa só precisa olhar o resultado. O que é mais seguro enviar?
- [ ] O arquivo completo, com a aba protegida
- [ ] O arquivo com as abas ocultas
- [x] Um PDF
> O PDF leva só o que se vê.

### Tópico: Compartilhar pelo link
Fontes: https://support.microsoft.com/pt-br/excel/get-started/share-your-excel-workbook-with-others, https://support.microsoft.com/pt-br/excel/get-started/collaborate-on-excel-workbooks-at-the-same-time-with-co-authoring, https://www.youtube.com/watch?v=SgvEaPZMMJw

#### Explicação
Mandar o arquivo por mensagem cria **cópias**. Em uma semana existem "gastos final", "gastos final 2" e "gastos agora vai", e ninguém sabe qual vale.

Com o arquivo no **OneDrive** ou no **SharePoint**, você manda um **link**. Existe um arquivo só, e todos veem a versão atual.

O caminho: botão **Compartilhar**, no canto direito, e duas decisões.

**1. Quem abre?**
- **pessoas escolhidas**, pelo e-mail: o mais seguro;
- **qualquer pessoa com o link**: prático, mas o link pode ser repassado.

**2. O que podem fazer?**
- **exibir**: só olhar;
- **editar**: mudar tudo.

Na dúvida, comece com **exibir**. Dar mais acesso depois é fácil; desfazer um estrago, nem sempre.

Acabou o projeto? Abra Compartilhar › **Gerenciar acesso** e retire quem não precisa mais. Contas de empresa podem ter regras próprias, que limitam as opções.

#### Exemplo
A planilha de gastos da casa:
- para quem lança gastos junto com você: link para **pessoas escolhidas**, com **edição**;
- para quem só quer acompanhar: link de **exibição**.

É o mesmo arquivo, com dois níveis de acesso.

#### Exercício
1. Salve a planilha de treino no OneDrive.
2. Crie um link de **exibição** e abra numa janela anônima do navegador. Dá para mudar um valor?
3. Decida o acesso para cada caso: um contador que confere os números; um colega que preenche junto; um grupo de 50 pessoas que consulta uma tabela de horários.
4. Remova o link que você criou.

Respostas do passo 3: exibição, para a pessoa escolhida; edição, para a pessoa escolhida; exibição, com um link para o grupo.

> Dica: o tipo de acesso já vem escolhido na janela, e às vezes é **editar para qualquer pessoa**. Leia essa linha antes de copiar o link.

#### Perguntas
- Qual é a vantagem do link sobre o anexo? | Existe um arquivo só, sempre na versão atual
- Quais são as duas decisões ao compartilhar? | Quem pode abrir e o que pode fazer
- Como tirar o acesso de alguém depois? | Em Compartilhar › Gerenciar acesso

#### Questionário
1. Quatro pessoas receberam a planilha por e-mail, e cada uma alterou a sua. Qual é o problema?
- [ ] O arquivo ficou grande demais para o e-mail
- [ ] As fórmulas pararam
- [x] Existem quatro versões diferentes
> Com um link, todas mexeriam no mesmo arquivo.
2. Uma tabela de preços vai para todos os clientes. Qual acesso combina?
- [x] Exibir
- [ ] Editar
- [ ] Nenhum, mande a senha
> Eles precisam consultar, e não mudar.
3. Por que "qualquer pessoa com o link" pede cuidado?
- [ ] Porque o link expira em uma hora
- [x] Porque quem recebe pode repassar
- [ ] Porque só abre no computador
> Para dados pessoais, escolha as pessoas pelo e-mail.

### Tópico: Trabalhar junto sem confusão
Fontes: https://support.microsoft.com/pt-br/excel/insert-comments-and-notes-in-excel, https://support.microsoft.com/pt-br/excel/the-difference-between-threaded-comments-and-notes, https://support.microsoft.com/pt-br/excel/create-and-manage-sheet-views-in-excel, https://support.microsoft.com/pt-br/office/collab-files/view-previous-versions-of-office-files, https://support.microsoft.com/pt-br/onedrive/restore-a-previous-version-of-a-file-stored-in-onedrive

#### Explicação
Com o arquivo compartilhado, várias pessoas editam **ao mesmo tempo**. É a **coautoria**: você vê a célula de cada uma com uma cor. Quatro recursos evitam atrito:

**Comentário** é conversa. Botão direito › **Novo Comentário**. Tem resposta, pode ser marcado como **resolvido** e, com **@nome**, avisa a pessoa por e-mail.

**Anotação** é lembrete. Fica na célula, sem resposta. Use para explicar de onde veio um número.

**Exibição de Planilha** é o seu filtro particular. Em **Exibir › Exibição de Planilha › Nova**, você filtra e classifica sem mudar a tela dos outros.

**Histórico de Versões** é a máquina do tempo. Clique no **nome do arquivo**, no alto, e escolha Histórico de Versões. Dá para abrir uma versão antiga e **restaurar**. Só existe para arquivos no OneDrive ou no SharePoint, e as versões ficam guardadas por tempo limitado.

Para combinar com o grupo: quem mexe em quê, e nunca ordenar a lista inteira enquanto outra pessoa digita.

#### Exemplo
Na Base, no Dentista de 250,00, crie o comentário "Isso foi consulta ou tratamento? Muda a categoria?". Outra pessoa responde ali mesmo, você corrige e marca como resolvido. A conversa fica junto do número, e não perdida no celular.

#### Exercício
1. Crie um comentário no Aluguel de dezembro e responda a ele.
2. Crie uma anotação no título **Valor**: "valores em reais, já com desconto". Qual a diferença na tela?
3. Diga o recurso para cada caso: alguém apagou metade da lista ontem; você quer ver só Transporte enquanto outra pessoa digita; você precisa que alguém confira um valor.
4. Apague o comentário e a anotação.

Respostas do passo 3: Histórico de Versões; Exibição de Planilha; comentário com @nome.

> Dica: antes de uma mudança grande, como apagar uma coluna, salve uma cópia com a data no nome. É mais rápido voltar por ela do que procurar no histórico.

#### Perguntas
- Qual é a diferença entre comentário e anotação? | O comentário tem resposta; a anotação é só um lembrete
- Como filtrar sem mudar a tela dos outros? | Com uma Exibição de Planilha
- Como voltar a uma versão de ontem? | Pelo Histórico de Versões, com o arquivo no OneDrive ou no SharePoint

#### Questionário
1. Você filtrou a lista compartilhada e um colega reclamou que as linhas dele sumiram. O que deveria ter usado?
- [ ] Uma anotação
- [x] Uma Exibição de Planilha
- [ ] A proteção da aba
> O filtro da exibição vale só para quem a está usando.
2. O arquivo está só no seu computador e alguém pede a versão de terça-feira. O que você consegue pelo Histórico de Versões?
- [ ] Qualquer versão antiga, porque o Excel guarda todas sozinho
- [ ] A versão de terça, se houver senha
- [x] Nada, porque ele depende do OneDrive ou do SharePoint
> Por isso vale a pena salvar na nuvem o que é importante.
3. Como avisar uma pessoa certa dentro da planilha?
- [x] Comentário com @ e o nome dela
- [ ] Célula pintada de amarelo
- [ ] Texto em maiúsculas no título
> A menção manda um aviso com o caminho para a célula.

### Tópico: Levar para o Word, o PowerPoint e a mensagem
Fontes: https://support.microsoft.com/pt-br/word/copy-from-excel-to-another-office-program, https://support.microsoft.com/pt-br/office/graphics-visuals/save-a-picture-or-other-graphic-as-a-separate-file

#### Explicação
Copiou o gráfico e colou no Word. Embaixo aparece o botão **Opções de Colagem**, e a escolha importa:
- **inserir a pasta de trabalho**: o gráfico continua editável, mas o **arquivo inteiro** do Excel vai dentro do documento;
- **vincular dados**: o gráfico fica ligado ao arquivo original e pode ser atualizado. Se o arquivo mudar de lugar, a ligação se perde;
- **imagem**: um retrato. Não muda, não pesa e não leva dados.

Como decidir:
- relatório que vai para **fora**: **imagem**;
- apresentação mensal, **sua**, com os mesmos gráficos: **vincular**;
- documento que outra pessoa vai editar, com dados que ela **pode ver**: **inserir**.

Tabelas têm as mesmas opções. Colada com o estilo do documento, ela vira uma tabela normal do Word.

Para mensagem ou rede social: botão direito no gráfico › **Salvar como Imagem**. Ou selecione as células e use Copiar › **Copiar como Imagem**.

#### Exemplo
No Painel com dez/26, copie o gráfico por categoria e cole num documento do Word como **imagem**. Escreva embaixo a conclusão: "Moradia leva mais da metade do gasto de dezembro". O leitor vê o desenho e a frase, e nenhum dado a mais. Se o gráfico não puder ser selecionado, desproteja a aba antes.

#### Exercício
1. Cole o mesmo gráfico três vezes no Word: vinculado, inserido e como imagem.
2. Troque o Cinema para 480,00 na Base, com o Painel em nov/26. Qual dos três pode acompanhar?
3. Volte o Cinema para 48,00.
4. Diga a melhor opção para um relatório que vai a um cliente.

Resultados: só o vinculado, às vezes depois de usar Atualizar Dados. Para o cliente, imagem.

> Dica: Ctrl + V usa a opção padrão, que costuma vincular ou levar os dados junto. Crie o hábito de olhar o botão de colagem.

#### Perguntas
- Qual opção de colagem não leva os dados? | Imagem
- Qual é o risco de vincular? | A ligação se perde se o arquivo mudar de lugar
- O que vai junto quando se insere a pasta de trabalho? | O arquivo inteiro do Excel

#### Questionário
1. Você vai mandar uma proposta com um gráfico feito de dados internos. Como cola?
- [ ] Inserindo a pasta de trabalho
- [ ] Vinculando ao arquivo
- [x] Como imagem
> A imagem mostra o resultado e não carrega a planilha.
2. Toda semana você refaz a mesma apresentação com números novos. O que poupa trabalho?
- [x] Gráficos vinculados à planilha
- [ ] Imagens refeitas uma a uma
- [ ] Digitar os números nos slides
> Atualize os dados na origem e depois os vínculos.
3. O gráfico vinculado parou de atualizar. Qual é a causa mais provável?
- [ ] O Word está em outro idioma
- [x] O arquivo do Excel mudou de pasta ou de nome
- [ ] O gráfico tem cores que o Word não consegue mostrar
> O vínculo guarda o endereço do arquivo.

### Tópico: Tudo junto: a entrega do relatório
Fontes: https://support.microsoft.com/pt-br/excel/get-started/save-or-convert-to-pdf, https://support.microsoft.com/pt-br/excel/get-started/share-your-excel-workbook-with-others, https://support.microsoft.com/pt-br/excel/page-setup

#### Explicação
Uma boa entrega tem três partes: **o arquivo certo**, **a mensagem certa** e **a conferência antes**.

**Qual formato?**
- a pessoa vai **ver**: PDF;
- vai **explorar**: link de exibição;
- vai **trabalhar junto**: link de edição;
- vai usar em **outro sistema**: CSV, que é texto puro, sem fórmula, cor ou segunda aba.

**A mensagem** começa pela conclusão, e não pelo anexo. Quem lê só a primeira linha já sabe o principal.

**A conferência**, em um minuto:
1. os dados foram atualizados (Ctrl + Alt + F5)?
2. a conferência do painel diz Confere?
3. nenhum filtro esquecido?
4. Ctrl + P mostra o número certo de folhas?
5. nada escondido que a pessoa não possa ver?
6. o nome do arquivo diz o que é e de quando é?

#### Exemplo
Uma mensagem pronta:
```
Dezembro custou 192,00 a mais
que novembro (2.600,00).

Subiram Alimentação e Lazer:
ceia, supermercado e presentes.
Saúde caiu, sem o dentista.

O PDF tem o painel e a lista
de cada mês.
```

#### Exercício
1. Passe a planilha de treino pelas seis perguntas.
2. Gere o PDF final, com o Painel em dez/26 e a Base por mês.
3. Escreva a mensagem para **novembro**, começando pela conclusão.
4. Escolha o formato: uma contadora que vai somar os gastos dela com os seus; um parente que quer só saber quanto foi.

Uma boa mensagem: "Novembro custou 408,00 a mais que outubro. Saúde (314,90) e Alimentação puxaram." No passo 4: link com a permissão combinada, ou uma cópia só com o que ela pode ver; e uma frase, sem anexo nenhum.

> Dica: guarde esta planilha. Na parte 5, ela ganha Power Query, simulações e o projeto final, que é montar tudo isto do zero, sozinho.

#### Perguntas
- Por onde começa a mensagem de um relatório? | Pela conclusão
- Qual formato leva os dados para outro sistema? | CSV
- O que fazer com tabelas dinâmicas antes de enviar? | Atualizar com Ctrl + Alt + F5

#### Questionário
1. Qual é a melhor primeira linha para o e-mail de um relatório?
- [ ] Segue em anexo o relatório solicitado, conforme combinado
- [x] As vendas caíram 8% em maio, por falta de estoque
- [ ] O arquivo tem três abas e dois gráficos
> A pessoa já sabe o que importa, mesmo sem abrir o anexo.
2. O que se perde ao salvar em CSV?
- [x] Fórmulas, cores e as outras abas
- [ ] Os valores
- [ ] Os títulos das colunas
> CSV guarda só o texto de uma aba. Mantenha o original em Excel.
3. Você vai enviar o relatório e vê os números das linhas em azul. O que isso quer dizer?
- [ ] A planilha está protegida
- [ ] O arquivo está na nuvem e tem outra pessoa editando
- [x] Há um filtro ligado, e faltam linhas
> Limpe o filtro antes de imprimir ou gerar o PDF.

# Prova: Imprimir e compartilhar
1. A última coluna saiu sozinha na segunda folha. Qual ajuste resolve sem espremer as linhas?
- [x] Largura de 1 página e Altura em Automático
- [ ] Altura de 1 página
- [ ] Área de impressão só com a última coluna da tabela
> Só a largura é ajustada, e as linhas seguem nas outras folhas.
2. Como repetir os nomes das colunas em todas as folhas?
- [ ] Congelar painéis
- [x] Imprimir Títulos
- [ ] Copiar a linha 1 várias vezes
> Congelar vale só para a tela.
3. A impressão tem 9 folhas quase vazias. O que procurar?
- [ ] Um gráfico com muitas séries e fundo colorido
- [ ] Uma aba protegida com senha
- [x] Uma célula preenchida longe da tabela
> Ctrl + End leva até ela.
4. Qual formato entregar a quem só vai ler?
- [x] PDF
- [ ] CSV
- [ ] Arquivo do Excel com abas ocultas
> Abre em qualquer lugar e não leva fórmulas nem abas escondidas.
5. O que o Inspecionar Documento faz?
- [ ] Corrige as fórmulas erradas e apaga as linhas repetidas
- [ ] Procura vírus
- [x] Mostra dados ocultos e informações pessoais do arquivo
> Rode numa cópia, porque parte do que ele remove não volta.
6. Várias pessoas precisam lançar dados na mesma lista. Qual é o melhor caminho?
- [ ] Um anexo para cada uma
- [x] Um link com permissão de edição
- [ ] Um PDF
> Um arquivo só, com todos na versão atual.
7. Alguém apagou dados de um arquivo que está no OneDrive. Como recuperar?
- [ ] Apertar Ctrl + Z depois de abrir o arquivo
- [x] Restaurar pelo Histórico de Versões
- [ ] Usar Imprimir Títulos
> Escolha uma versão de antes do estrago.
8. Ao colar um gráfico no Word, qual opção não leva os dados da planilha?
Resposta: Imagem
> Ela é só um retrato do gráfico.

# Materiais
- [Criar um gráfico do início ao fim](https://support.microsoft.com/pt-br/excel/get-started/create-a-chart-from-start-to-finish) | doc | Oficial: do primeiro clique aos elementos do gráfico.
- [Gráficos recomendados](https://support.microsoft.com/pt-br/excel/create-a-chart-with-recommended-charts) | doc | Oficial: deixar o Excel sugerir.
- [Tipos de gráficos disponíveis](https://support.microsoft.com/pt-br/excel/available-chart-types-in-office) | doc | Oficial: todos os tipos e quando usar cada um.
- [Gráfico de dispersão ou de linhas](https://support.microsoft.com/pt-br/excel/present-your-data-in-a-scatter-chart-or-a-line-chart) | doc | Oficial: a diferença entre os dois, com exemplos.
- [Títulos no gráfico](https://support.microsoft.com/pt-br/office/excelexp/add-or-remove-titles-in-a-chart) | doc | Oficial: título do gráfico, dos eixos e ligado a uma célula.
- [Rótulos de dados](https://support.microsoft.com/pt-br/office/add-or-remove-data-labels-in-a-chart) | doc | Oficial: mostrar valores e porcentagens no desenho.
- [Cor e estilo do gráfico](https://support.microsoft.com/pt-br/excel/change-the-color-or-style-of-a-chart-in-office) | doc | Oficial: trocar cores com um clique.
- [Vídeo: gráficos mais acessíveis](https://support.microsoft.com/pt-br/excel/accessibility/video-create-more-accessible-charts-in-excel) | video | Oficial: gráficos que todos conseguem ler.
- [Escala do eixo vertical](https://support.microsoft.com/pt-br/office/change-the-scale-of-the-vertical-value-axis-in-a-chart) | doc | Oficial: mínimo, máximo e unidades.
- [Exibição dos eixos](https://support.microsoft.com/pt-br/office/change-the-display-of-chart-axes) | doc | Oficial: mostrar, esconder e ajustar os nomes.
- [Eixo secundário](https://support.microsoft.com/pt-br/office/excelexp/add-or-remove-a-secondary-axis-in-a-chart-in-excel) | doc | Oficial: duas réguas no mesmo gráfico.
- [Gráfico de Pareto](https://support.microsoft.com/pt-br/excel/create-a-pareto-chart) | doc | Oficial: o tipo pronto, do maior para o menor.
- [Selecionar dados para um gráfico](https://support.microsoft.com/pt-br/excel/select-data-for-a-chart) | doc | Oficial: como organizar a tabela para cada tipo.
- [Atualizar os dados de um gráfico](https://support.microsoft.com/pt-br/excel/get-started/update-the-data-in-an-existing-chart) | doc | Oficial: mudar séries, ordem e linhas por colunas.
- [Analisar tendências com minigráficos](https://support.microsoft.com/pt-br/excel/analyze-trends-in-data-using-sparklines) | doc | Oficial: criar, personalizar e ajustar o eixo.
- [Usar minigráficos](https://support.microsoft.com/pt-br/excel/get-started/use-sparklines-to-show-data-trends) | doc | Oficial: o passo a passo curto.
- [Função FIMMÊS](https://support.microsoft.com/pt-br/excel/functions/eomonth-function) | doc | Oficial: o último dia de qualquer mês.
- [Função DATAM](https://support.microsoft.com/pt-br/excel/functions/edate-function) | doc | Oficial: andar meses para a frente ou para trás.
- [Criar uma lista suspensa](https://support.microsoft.com/pt-br/excel/get-started/create-a-drop-down-list) | doc | Oficial: o seletor do painel.
- [Mostrar uma célula numa forma](https://support.microsoft.com/pt-br/excel/dynamically-display-the-contents-of-a-cell-or-range-in-a-graphic-object) | doc | Oficial: cartões e títulos que mudam com os dados.
- [Criar um formato de número](https://support.microsoft.com/pt-br/excel/get-started/create-a-custom-number-format) | doc | Oficial: onde fica e como escrever.
- [Regras do formato personalizado](https://support.microsoft.com/pt-br/excel/review-guidelines-for-customizing-a-number-format) | doc | Oficial: todos os códigos, com cores e texto.
- [Criar um gráfico dinâmico](https://support.microsoft.com/pt-br/excel/get-started/create-a-pivotchart) | doc | Oficial: a partir da lista ou da tabela dinâmica.
- [Segmentações de dados](https://support.microsoft.com/pt-br/excel/get-started/use-slicers-to-filter-data) | doc | Oficial: os botões de filtro e as conexões.
- [Criar e compartilhar um painel](https://support.microsoft.com/pt-br/excel/create-and-share-a-dashboard-with-excel-and-microsoft-groups) | doc | Oficial: um dashboard completo, com arquivo para baixar.
- [Alinhar e organizar objetos](https://support.microsoft.com/pt-br/office/graphics-visuals/align-or-arrange-objects) | doc | Oficial: alinhar e distribuir gráficos e formas.
- [Agrupar objetos](https://support.microsoft.com/pt-br/office/graphics-visuals/group-or-ungroup-shapes-pictures-or-other-objects) | doc | Oficial: juntar várias peças numa só.
- [Linhas de grade na tela](https://support.microsoft.com/pt-br/excel/show-or-hide-gridlines-on-a-worksheet) | doc | Oficial: mostrar e esconder.
- [Proteger uma planilha](https://support.microsoft.com/pt-br/excel/protect-a-worksheet) | doc | Oficial: liberar só o seletor.
- [Ocultar ou reexibir planilhas](https://support.microsoft.com/pt-br/excel/hide-or-unhide-worksheets) | doc | Oficial: esconder a aba de contas.
- [Atualizar a tabela dinâmica](https://support.microsoft.com/pt-br/excel/refresh-pivottable-data) | doc | Oficial: à mão ou ao abrir o arquivo.
- [Visualizar antes de imprimir](https://support.microsoft.com/pt-br/excel/preview-worksheet-pages-before-you-print) | doc | Oficial: a visualização e as margens.
- [Imprimir uma planilha](https://support.microsoft.com/pt-br/excel/get-started/print-a-worksheet-or-workbook) | doc | Oficial: uma aba, várias ou uma parte.
- [Dimensionar para caber](https://support.microsoft.com/pt-br/excel/scale-a-worksheet) | doc | Oficial: largura, altura e escala.
- [Paisagem ou retrato](https://support.microsoft.com/pt-br/excel/print-an-excel-worksheet-in-landscape-or-portrait-orientation) | doc | Oficial: a orientação da folha.
- [Margens](https://support.microsoft.com/pt-br/excel/set-page-margins-before-printing-a-worksheet) | doc | Oficial: margens prontas, personalizadas e centralização.
- [Área de impressão](https://support.microsoft.com/pt-br/excel/set-or-clear-a-print-area-on-a-worksheet) | doc | Oficial: definir, somar e limpar.
- [Quebras de página](https://support.microsoft.com/pt-br/excel/insert-move-or-delete-page-breaks-in-a-worksheet) | doc | Oficial: pôr, mover e tirar.
- [Repetir títulos no papel](https://support.microsoft.com/pt-br/excel/repeat-specific-rows-or-columns-on-every-printed-page) | doc | Oficial: linhas e colunas em todas as folhas.
- [Cabeçalhos e rodapés](https://support.microsoft.com/pt-br/excel/headers-and-footers-in-a-worksheet) | doc | Oficial: textos, data e nome do arquivo.
- [Números de página](https://support.microsoft.com/pt-br/excel/insert-page-numbers-on-worksheets) | doc | Oficial: em uma aba ou em várias.
- [Imprimir linhas de grade](https://support.microsoft.com/pt-br/excel/print-gridlines-in-a-worksheet) | doc | Oficial: as linhas da planilha no papel.
- [Configurar Página](https://support.microsoft.com/pt-br/excel/page-setup) | doc | Oficial: cada opção da janela, explicada.
- [Salvar em PDF](https://support.microsoft.com/pt-br/excel/get-started/save-or-convert-to-pdf) | doc | Oficial: o passo a passo e as opções.
- [Remover dados ocultos](https://support.microsoft.com/pt-br/office/collab-files/remove-hidden-data-and-personal-information-by-inspecting-documents-presentations-or-workbooks) | doc | Oficial: o Inspetor de Documento e o que ele encontra.
- [Links entre arquivos](https://support.microsoft.com/pt-br/excel/manage-workbook-links) | doc | Oficial: achar, atualizar e quebrar vínculos.
- [Compartilhar a pasta de trabalho](https://support.microsoft.com/pt-br/excel/get-started/share-your-excel-workbook-with-others) | doc | Oficial: permissões e convite.
- [Editar ao mesmo tempo](https://support.microsoft.com/pt-br/excel/get-started/collaborate-on-excel-workbooks-at-the-same-time-with-co-authoring) | doc | Oficial: o que a coautoria precisa para funcionar.
- [Comentários e anotações](https://support.microsoft.com/pt-br/excel/insert-comments-and-notes-in-excel) | doc | Oficial: criar, responder e resolver.
- [Comentário ou anotação?](https://support.microsoft.com/pt-br/excel/the-difference-between-threaded-comments-and-notes) | doc | Oficial: a diferença, lado a lado.
- [Exibições de Planilha](https://support.microsoft.com/pt-br/excel/create-and-manage-sheet-views-in-excel) | doc | Oficial: filtrar sem atrapalhar os outros.
- [Versões anteriores de um arquivo](https://support.microsoft.com/pt-br/office/collab-files/view-previous-versions-of-office-files) | doc | Oficial: abrir e restaurar pelo Excel.
- [Restaurar uma versão no OneDrive](https://support.microsoft.com/pt-br/onedrive/restore-a-previous-version-of-a-file-stored-in-onedrive) | doc | Oficial: o mesmo, pelo site.
- [Copiar do Excel para outro programa](https://support.microsoft.com/pt-br/word/copy-from-excel-to-another-office-program) | doc | Oficial: cada opção de colagem.
- [Salvar um gráfico como imagem](https://support.microsoft.com/pt-br/office/graphics-visuals/save-a-picture-or-other-graphic-as-a-separate-file) | doc | Oficial: para usar em mensagens e sites.
- [Como fazer gráficos (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/como-fazer-graficos-no-excel) | artigo | O caminho completo, com exemplos.
- [Gráfico de barras (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/grafico-de-barras-no-excel) | artigo | Criar e deixar dinâmico.
- [Gráfico de linha (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/grafico-de-linha-no-excel) | artigo | Com título automático.
- [Gráfico de pizza (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/grafico-de-pizza-no-excel) | artigo | Passo a passo, com rótulos.
- [Eixo secundário (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/grafico-com-eixo-secundario-no-excel) | artigo | Como criar e formatar.
- [Três truques para gráficos (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/truques-para-usar-com-graficos-no-excel) | artigo | Atalho, eixo e rótulos.
- [Tudo sobre dashboard (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/dashboard-excel) | artigo | O que é e o que não pode faltar.
- [Dashboard passo a passo (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/dashboard-no-excel) | artigo | Da base ao painel.
- [Dashboard interativo (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/dashboard-interativo-excel) | artigo | Cinco passos, com segmentação.
- [Melhorar o dashboard (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/como-melhorar-seu-dashboard) | artigo | Dicas de visual.
- [Indicadores de desempenho (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/indicadores-de-desempenho-excel) | artigo | Os números grandes do painel.
- [Dashboard de finanças pessoais (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/dashboard-de-financas-pessoais-excel) | artigo | Um painel parecido com o desta parte.
- [Vídeo: como fazer qualquer gráfico](https://www.youtube.com/watch?v=crjBlHBzDNQ) | video | Do gráfico vazio ao pronto.
- [Vídeo: coluna, barra, linha, pizza e rosca](https://www.youtube.com/watch?v=LPGCuRfbYKk) | video | Os tipos básicos numa aula só.
- [Vídeo: minigráficos no Excel](https://www.youtube.com/watch?v=nFDLEo-J1rY) | video | Os três tipos e os pontos de destaque.
- [Vídeo: como fazer minigráficos](https://www.youtube.com/watch?v=xcZidhHMtk4) | video | Uma explicação mais curta.
- [Vídeo: gráfico e tabela dinâmica](https://www.youtube.com/watch?v=SSK27daiRwg) | video | Os dois juntos, passo a passo.
- [Vídeo: dashboard com visual moderno](https://www.youtube.com/watch?v=9QoeEFTRQkk) | video | Com planilha para baixar.
- [Vídeo: dashboard passo a passo](https://www.youtube.com/watch?v=WZqP1hz1Hgs) | video | Um painel simples, para acompanhar junto.
- [Vídeo: ajustar a impressão](https://www.youtube.com/watch?v=dU2Dth70VQA) | video | As opções principais, na prática.
- [Vídeo: imprimir em uma página](https://www.youtube.com/watch?v=9v2hLRIx7w8) | video | O ajuste de largura.
- [Vídeo: área de impressão e PDF](https://www.youtube.com/watch?v=VN0wBVB5T9Q) | video | Escolher o que sai.
- [Vídeo: editar junto em tempo real](https://www.youtube.com/watch?v=SgvEaPZMMJw) | video | Compartilhar pelo Excel na web.

# Mapa: Excel: qual gráfico usar
- Qual é a pergunta?
  - Quem é maior?
    - Poucos itens: colunas
    - Muitos itens ou nomes longos: barras
    - Sempre do maior para o menor
    - Eixo começa em zero
  - O que mudou no tempo?
    - Poucos meses: colunas ou linha com marcadores
    - Muitos meses: linhas
    - Muitas linhas de uma tabela: minigráficos
  - Que parte do todo?
    - Até cinco fatias: pizza ou rosca
    - Fatias parecidas: barras
    - Comparar vários meses: 100% empilhadas
  - Duas medidas juntas?
    - Reais e porcentagem: combinação com eixo secundário
    - Quem soma 80%: Pareto
    - Uma acompanha a outra: dispersão
  - Deixar claro
    - Título com a conclusão
    - Uma cor só para o que importa
    - Sem 3D, grade ou legenda sobrando
  - Deu problema?
    - Meses na legenda: Alternar Linha/Coluna
    - Sumiu um pedaço: linha oculta ou filtro
    - Série1: título fora da seleção
    - Coluna gigante: total na seleção

# Mapa: Excel: do painel à entrega
- Quem vai usar e para quê?
  - Planejar
    - Uma pergunta por painel
    - 3 a 5 números, 2 ou 3 gráficos
    - Principal no alto, à esquerda
  - Montar
    - Base: só os dados
    - Contas: só as fórmulas
    - Painel: só o que se vê
    - Seletor: uma célula manda em tudo
    - Rápido: gráfico dinâmico e segmentação
  - Conferir
    - Soma do painel igual à da lista
    - Dinâmicas: Ctrl + Alt + F5
    - Mês incompleto não se compara
    - Só o seletor desbloqueado
  - Imprimir
    - Ver antes: Ctrl + P
    - Coluna que escapa: Largura 1 página
    - Títulos em todas as folhas: Imprimir Títulos
    - Folhas a mais: Ctrl + End
  - Enviar
    - Só ver: PDF
    - Explorar: link de exibição
    - Trabalhar junto: link de edição
    - Gráfico em documento: colar como imagem
  - Proteger
    - Oculto não é segredo: Inspecionar Documento
    - Dinâmica leva os dados: colar como valores
    - Estragou: Histórico de Versões

<!-- fim do curso -->
