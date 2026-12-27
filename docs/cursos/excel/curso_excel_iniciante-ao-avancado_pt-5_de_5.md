---
formato: central-pessoal/curso
versao: 1
id: excel-completo
nome: Excel Completo
area: Produtividade
area_descricao: Ferramentas e métodos para organizar informações, fazer cálculos e analisar dados com planilhas.
catalogo: prod
notebook: Caderno do Excel Completo
parte: 5
---

# Tema: Avançado

## Trilha: Power Query
Descrição: Limpe e junte dados uma vez e deixe o Excel repetir o trabalho sozinho nos meses seguintes.

Todo mês chega o mesmo arquivo com os mesmos problemas: linhas de enfeite no alto, letras maiúsculas misturadas, um total no fim, um lançamento repetido. Você limpa à mão. No mês seguinte, começa de novo.

O **Power Query** grava cada passo da limpeza. Quando o próximo arquivo chega, você clica em **Atualizar**, e ele refaz tudo.

Os exemplos usam a tabela **tbGastos**, da aba Base, e uma fatura de cartão inventada, que você mesmo cria no Bloco de Notas. Antes de começar, confira se `=SOMA(tbGastos[Valor])` dá **7.008,00** e salve uma cópia da planilha de treino.

Ao terminar, você consegue trazer arquivos bagunçados, arrumar, cruzar com outra tabela, empilhar vários meses e atualizar tudo com um clique.

### Tópico: O que o Power Query resolve
Fontes: https://support.microsoft.com/pt-br/excel/about-power-query-in-excel, https://support.microsoft.com/pt-br/excel/power-query-for-excel-help, https://www.hashtagtreinamentos.com/power-query-excel, https://www.youtube.com/watch?v=GQZVD6aGEjU

#### Explicação
O Power Query é a parte do Excel que **busca, arruma e junta** dados. Ele já vem no programa: guia **Dados**, grupo **Obter e Transformar Dados**.

O trabalho tem quatro fases:
1. **conectar**: dizer de onde vêm os dados (tabela, arquivo, pasta, site);
2. **transformar**: limpar, dividir, trocar, filtrar;
3. **combinar**: juntar com outras tabelas, se precisar;
4. **carregar**: entregar o resultado numa aba.

Esse conjunto de passos se chama **consulta**. Duas coisas a tornam diferente de tudo o que você viu até aqui:
- ela **nunca mexe no original**. O arquivo de onde os dados vieram fica como estava;
- ela **se repete**. Mudou o arquivo? Um clique em Atualizar refaz todos os passos.

O Excel para Windows tem o Power Query completo. No Mac e na web há uma parte dele, que vem crescendo.

#### Exemplo
A mesma tarefa, "tirar os espaços sobrando dos nomes", em três jeitos:
- **uma vez só**, em dez linhas: corrija à mão ou com Preenchimento Relâmpago;
- **sempre**, numa coluna da sua planilha: fórmula **ARRUMAR**;
- **todo mês**, num arquivo novo que vem de fora: **Power Query**.

A pergunta que decide é: "vou fazer isto de novo?".

#### Exercício
Escolha a ferramenta para cada caso:
1. O banco manda um extrato por mês, sempre com cinco linhas de enfeite no alto.
2. Você precisa separar nome e sobrenome de 12 convidados, uma vez.
3. A coluna Total precisa ser quantidade vezes preço em cada linha.
4. São 12 arquivos, um por loja, para virar uma lista só.

Respostas: Power Query; Preenchimento Relâmpago ou Texto para Colunas; fórmula; Power Query.

> Dica: se você já se pegou pensando "todo mês é a mesma coisa", anote os passos num papel. Essa lista é quase pronta a sua primeira consulta.

#### Perguntas
- Quais são as quatro fases do Power Query? | Conectar, transformar, combinar e carregar
- O que acontece com o arquivo original? | Nada; a consulta só lê
- Qual pergunta indica que vale usar o Power Query? | Vou fazer isto de novo?

#### Questionário
1. O que é uma consulta no Power Query?
- [ ] Uma busca que traz da internet os dados que você escolher
- [x] Uma sequência de passos gravada, que pode ser repetida
- [ ] Uma tabela dinâmica
> Ela guarda de onde vêm os dados e o que fazer com eles.
2. Você apagou uma coluna dentro do Power Query. O que houve com o arquivo de origem?
- [x] Continua igual, com a coluna
- [ ] Perdeu a coluna também
- [ ] Ficou bloqueado
> A consulta lê a origem e trabalha numa versão própria dos dados.
3. Qual destes trabalhos pede Power Query?
- [ ] Somar uma coluna
- [ ] Pintar um cabeçalho
- [x] Arrumar o mesmo relatório toda semana
> O ganho aparece quando a tarefa se repete.

### Tópico: A primeira consulta
Fontes: https://support.microsoft.com/pt-br/excel/create-load-or-edit-a-query-in-excel-power-query, https://support.microsoft.com/pt-br/excel/get-started/import-from-an-excel-table, https://www.youtube.com/watch?v=dIMv4UwukCU

#### Explicação
A consulta mais simples parte de uma tabela que já está na planilha:
1. clique em qualquer célula da tabela;
2. guia **Dados › De Tabela/Intervalo**. Abre o **Editor do Power Query**, numa janela própria;
3. à direita, em **Nome**, dê um nome à consulta;
4. faça as mudanças que quiser;
5. **Página Inicial › Fechar e Carregar**.

O resultado aparece numa **aba nova**, como tabela, com o nome da consulta.

No editor, você vê uma **amostra** dos dados, e não as células. Não dá para digitar por cima de um valor: toda mudança é um comando que vale para a coluna inteira.

Para reabrir uma consulta, clique no resultado e use a guia **Consulta › Editar**. Ou abra **Dados › Consultas e Conexões** e dê dois cliques no nome.

#### Exemplo
Uma lista só com os gastos no cartão:
1. clique na tbGastos e em De Tabela/Intervalo;
2. mude o nome para **Cartão**;
3. clique na setinha da coluna **Forma** e deixe marcado só Cartão;
4. a coluna Data mostra também a hora, `00:00:00`. Clique no ícone à esquerda do título, escolha **Data** e confirme **Substituir atual**;
5. Fechar e Carregar.

A aba nova tem **12 gastos**. Em qualquer célula livre, `=SOMA(Cartão[Valor])` dá **2.645,50**.

#### Exercício
1. Monte a consulta Cartão.
2. Na Base, acrescente uma linha no fim: 05/01/2027 | Livro | Lazer | 60,00 | Cartão.
3. Olhe a soma da consulta. Mudou?
4. Clique com o botão direito na tabela Cartão › **Atualizar**. E agora?
5. Exclua a linha do Livro na Base e atualize de novo.

Resultados: no passo 3, continua 2.645,50. No passo 4, passa a 2.705,50. No fim, volta a 2.645,50.

> Dica: dê o nome **antes** de carregar. É ele que vira o nome da aba e da tabela, e "Cartão" ajuda muito mais que "tbGastos (2)".

#### Perguntas
- Onde fica o comando que leva uma tabela para o Power Query? | Dados › De Tabela/Intervalo
- O resultado da consulta muda sozinho quando a origem muda? | Não; é preciso atualizar
- Como reabrir uma consulta pronta? | Clicar no resultado e usar Consulta › Editar

#### Questionário
1. Você carregou uma consulta e depois incluiu dez linhas na tabela original. O que falta?
- [ ] Refazer a consulta
- [ ] Copiar as linhas para a aba nova
- [x] Atualizar a consulta
> Os passos são refeitos com os dados de agora.
2. No editor, você quer corrigir só um valor clicando nele e digitando. O que acontece?
- [x] Não dá; o editor trabalha com comandos na coluna toda
- [ ] O valor muda também no arquivo de origem, que fica corrigido
- [ ] O valor muda só na aba nova
> Para um caso isolado, corrija na origem ou use Substituir Valores.
3. Para onde vai o resultado de Fechar e Carregar?
- [ ] Para a mesma tabela de origem
- [x] Para uma aba nova, como tabela
- [ ] Para um arquivo de texto
> A origem fica intacta, e o resultado nasce ao lado.

### Tópico: Etapas Aplicadas: a receita
Fontes: https://support.microsoft.com/pt-br/excel/get-started/review-the-applied-steps, https://support.microsoft.com/pt-br/excel/manage-queries-power-query, https://www.youtube.com/watch?v=zcnFPuTAn5s

#### Explicação
Do lado direito do editor fica a lista **Etapas Aplicadas**. Cada clique seu vira uma linha dela, de cima para baixo. É a receita da consulta.

O que dá para fazer com ela:
- **clicar numa etapa**: ver como os dados estavam naquele ponto;
- **engrenagem**: abrir de novo a janela daquela etapa e mudar a escolha;
- **X**: apagar a etapa;
- **botão direito › Renomear**: trocar "Linhas Filtradas" por "Só cartão";
- **arrastar**: mudar a ordem.

Não existe Ctrl + Z aqui. Errou? Apague a última etapa no X.

A **ordem importa**, porque cada etapa usa o resultado da anterior. Se você apaga uma coluna e, mais acima, tenta usá-la, dá erro. O mesmo vale para mexer no meio: o Excel avisa que as etapas de baixo podem quebrar.

Por trás de cada etapa há uma fórmula numa linguagem chamada **M**. Você não precisa escrever nada nela para usar o Power Query.

#### Exemplo
A consulta Cartão ficou assim:
```
Fonte
Tipo Alterado
Linhas Filtradas
Tipo Alterado1
```
Clique em **Fonte**: aparecem os 24 gastos. Clique em **Linhas Filtradas**: são 12, ainda com a hora na data. Clique na última: 12, com a data limpa.

#### Exercício
1. Abra a consulta Cartão e passe por cada etapa.
2. Clique no X de **Linhas Filtradas**. Quantas linhas ficam?
3. Filtre a Forma de novo, agora por **Pix**, e carregue. Qual é a soma?
4. Volte ao editor e use a **engrenagem** ou a setinha da coluna para trocar para Cartão.
5. Renomeie as etapas com palavras suas.

Resultados: 24 linhas; Pix também tem 12 gastos e soma 4.362,50; de volta ao Cartão, 2.645,50.

> Dica: renomeie as etapas como se fosse explicar para outra pessoa. Daqui a seis meses, essa pessoa é você.

#### Perguntas
- Onde fica a lista de tudo o que a consulta faz? | Em Etapas Aplicadas, à direita do editor
- Como desfazer no Power Query? | Apagando a etapa no X
- Para que serve a engrenagem de uma etapa? | Para abrir a janela de novo e mudar a escolha

#### Questionário
1. O resultado saiu errado e você não sabe em qual passo. O que faz?
- [ ] Apaga a consulta e recomeça
- [x] Clica em cada etapa e vê onde os dados mudaram
- [ ] Atualiza a consulta várias vezes até o erro sumir
> Cada etapa mostra o retrato dos dados naquele ponto.
2. Você apagou uma etapa do meio e a seguinte deu erro. Por quê?
- [ ] O arquivo de origem foi corrompido pela etapa apagada
- [ ] Falta memória
- [x] A etapa seguinte dependia do que a apagada fazia
> Cada etapa parte do resultado da anterior.
3. O que é a linguagem M?
- [x] A linguagem em que as etapas são escritas por trás dos cliques
- [ ] O conjunto de fórmulas que você digita nas células de uma planilha comum
- [ ] Um tipo de macro
> Os botões escrevem o M por você.

### Tópico: Trazer um arquivo de texto (CSV)
Fontes: https://support.microsoft.com/pt-br/excel/get-started/import-or-export-text-txt-or-csv-files, https://support.microsoft.com/pt-br/excel/filter-data-power-query, https://support.microsoft.com/pt-br/excel/promote-or-demote-rows-and-column-headers-power-query

#### Explicação
Bancos, lojas e sistemas costumam exportar em **CSV**: um arquivo de texto com um registro por linha e um sinal separando as colunas. No Brasil, em geral, o sinal é o **ponto e vírgula**.

Para trazer: **Dados › De Texto/CSV**, escolha o arquivo e olhe a prévia antes de seguir:
- **acentos errados**, como "DescriÃ§Ã£o"? Troque a **Origem do Arquivo** para **65001: Unicode (UTF-8)**;
- **tudo numa coluna só**? Troque o **Delimitador**;
- depois, clique em **Transformar Dados**, e não em Carregar.

Muitos relatórios começam com linhas de enfeite: nome da empresa, período, uma linha vazia. No editor:
1. **Página Inicial › Remover Linhas › Remover Linhas Superiores** e digite quantas (em algumas versões, o nome é Linhas Principais);
2. **Página Inicial › Usar a Primeira Linha como Cabeçalho**.

#### Exemplo
Abra o Bloco de Notas, copie o texto abaixo e salve como **fatura-2027-01.csv**, numa pasta nova chamada **Faturas**:
```
Cartao Exemplo;;
Fatura: janeiro/2027;;
Data;Descrição;Valor
02/01/2027; SUPERMERCADO ;395,00
06/01/2027;gasolina;188,00
06/01/2027;gasolina;188,00
11/01/2027;Restaurante;92,50
18/01/2027; farmácia;57,30
23/01/2027;CINEMA ;64,00
Total;;984,80
```
Traga o arquivo, chame a consulta de **Fatura**, remova as **2** linhas superiores e promova o cabeçalho. Sobram as colunas Data, Descrição e Valor, com **7 linhas**.

#### Exercício
1. Faça o exemplo até o fim e use Fechar e Carregar.
2. Quais problemas você ainda enxerga? Anote todos.
3. Abra o arquivo no Bloco de Notas. Ele mudou?

Resultados: ainda há um Total no meio dos gastos, uma gasolina repetida, espaços sobrando e nomes em maiúsculas e minúsculas misturadas. O arquivo continua igual. Os próximos dois tópicos arrumam isso.

> Dica: ao salvar no Bloco de Notas, mude o Tipo para **Todos os arquivos**. Senão, o nome pode virar fatura-2027-01.csv.txt, e o Excel não acha o arquivo.

#### Perguntas
- O que é um arquivo CSV? | Texto com um registro por linha e um sinal separando as colunas
- O que trocar quando os acentos aparecem errados? | A Origem do Arquivo, para UTF-8
- Qual botão leva ao editor, em vez de carregar direto? | Transformar Dados

#### Questionário
1. A prévia mostra tudo numa coluna só, com ponto e vírgula no meio do texto. O que ajustar?
- [x] O delimitador
- [ ] A largura da coluna
- [ ] A origem do arquivo
> Ele diz ao Excel qual sinal separa as colunas.
2. As três primeiras linhas do relatório são o logotipo e o período. O que fazer?
- [ ] Apagar as três linhas no arquivo, todo mês
- [ ] Mudar o tipo da coluna
- [x] Remover Linhas Superiores, com o número 3
> A etapa fica gravada e se repete no próximo arquivo.
3. Os títulos das colunas viraram a primeira linha de dados. Qual comando resolve?
- [ ] Transpor
- [x] Usar a Primeira Linha como Cabeçalho
- [ ] Agrupar por
> Ele sobe a linha 1 para o lugar dos títulos.

### Tópico: Tipos: número e data do jeito certo
Fontes: https://support.microsoft.com/pt-br/excel/add-or-change-data-types-power-query, https://support.microsoft.com/pt-br/excel/set-a-locale-or-region-for-data-power-query, https://support.microsoft.com/pt-br/excel/remove-or-keep-rows-with-errors-power-query

#### Explicação
No Power Query, **cada coluna tem um tipo**, mostrado no ícone à esquerda do título:
- **ABC**: texto;
- **1.2**: número decimal, e **123**: número inteiro;
- **calendário**: data, com ou sem hora;
- **ABC123**: sem tipo definido.

O tipo não é enfeite. Texto não soma, e uma data guardada como texto não agrupa por mês. Clique no ícone para trocar.

O Excel tenta adivinhar o tipo e cria sozinho a etapa **Tipo Alterado**. Confira sempre.

Se um valor não couber no tipo, a célula vira **Error**. Clique ao lado da palavra para ler o motivo.

**A ordem salva você:** primeiro tire o que não pertence à coluna (como a palavra Total numa coluna de datas), depois mude o tipo.

Arquivos de outros países pedem mais um cuidado. Em inglês, 1,250.50 é mil duzentos e cinquenta, e 03/04/2027 é 4 de março. Clique no ícone › **Usando a Localidade**, escolha o tipo e **Inglês (Estados Unidos)**.

#### Exemplo
Na consulta Fatura, mude o tipo da coluna Data para **Data**. A última linha mostra **Error**, porque "Total" não é data.

Apague essa etapa no X. Agora, na setinha da coluna Data, desmarque **Total** e só então mude o tipo. Confira também se Valor está com o ícone **1.2**. Ficam **6 linhas**, sem erro.

#### Exercício
1. Arrume a Fatura como no exemplo.
2. Numa aba nova, crie uma tabela com as colunas **Dia** e **Preço**, formatadas como **Texto** antes de digitar:
- 03/04/2027 | 1,250.50
- 03/15/2027 | 89.90
3. Leve ao Power Query e apague a etapa Tipo Alterado, se houver.
4. Mude Dia para Data do jeito comum. O que acontece com cada linha?
5. Apague essa etapa e use a localidade Inglês (Estados Unidos) nas duas colunas.

Resultados: no passo 4, a primeira vira 3 de abril, errada e **sem aviso**, e a segunda dá Error, porque não existe mês 15. No passo 5: 04/03/2027 e 15/03/2027, com 1.250,50 e 89,90. A soma é 1.340,40.

> Dica: o erro que aparece é o menos perigoso. Desconfie da data que muda **sem reclamar**: quando dia e mês são até 12, os dois jeitos parecem certos.

#### Perguntas
- O que mostra o ícone ao lado do título da coluna? | O tipo dos dados
- O que fazer antes de mudar uma coluna para Data? | Tirar as linhas que não são data, como o Total
- Como ler um arquivo com números no formato americano? | Mudar o tipo usando a localidade Inglês (Estados Unidos)

#### Questionário
1. Depois de mudar o tipo, uma célula mostra Error. O que isso quer dizer?
- [ ] O arquivo está com vírus
- [x] Aquele valor não cabe no tipo escolhido
- [ ] A consulta quebrou e precisa ser refeita do início
> Clique ao lado da palavra Error para ler o motivo.
2. Um arquivo americano traz 05/08/2027. Lido como data brasileira, o que acontece?
- [ ] Aparece Error
- [ ] Vira texto, e o Excel avisa que há um erro
- [x] Vira 5 de agosto, quando era 8 de maio
> Os dois jeitos existem no calendário, então não há aviso.
3. Por que filtrar a linha Total antes de mudar o tipo da coluna Data?
- [x] Porque a palavra Total não pode virar data e daria erro
- [ ] Porque o filtro só funciona enquanto a coluna ainda é texto
- [ ] Porque o Total muda a soma do arquivo
> Limpe primeiro e mude o tipo depois.

### Tópico: Limpar textos e tirar repetidos
Fontes: https://support.microsoft.com/pt-br/excel/replace-values-power-query, https://support.microsoft.com/pt-br/excel/keep-or-remove-duplicate-rows-power-query, https://support.microsoft.com/pt-br/excel/filter-data-power-query

#### Explicação
O Power Query diferencia maiúsculas de minúsculas e conta cada espaço. Para ele, "CINEMA ", "Cinema" e "cinema" são três coisas. Por isso, a limpeza dos textos vem antes de comparar ou cruzar.

Selecione a coluna e use:
- **Transformar › Formato › Cortar**: tira espaços do começo e do fim;
- **Transformar › Formato › Limpar**: tira sinais invisíveis;
- **Transformar › Formato › Colocar Cada Palavra Em Maiúscula**: Supermercado, Gasolina;
- **Transformar › Substituir Valores**: troca um texto por outro;
- **Transformar › Preencher › Para Baixo**: repete o valor de cima nas células vazias (null).

Atenção: **Cortar** não mexe nos espaços duplos do **meio**, como a ARRUMAR faz. Para eles, use Substituir Valores: dois espaços por um.

E para as linhas:
- **Página Inicial › Remover Linhas › Remover Linhas em Branco**;
- **Página Inicial › Remover Linhas › Remover Duplicatas**, que olha só as **colunas selecionadas**.

#### Exemplo
Na Fatura:
1. na coluna Descrição, use Cortar e depois Colocar Cada Palavra Em Maiúscula;
2. clique em Data, segure **Shift** e clique em Valor, para selecionar as três colunas;
3. Remover Linhas › Remover Duplicatas.

O resultado são **5 linhas**:
- 02/01 | Supermercado | 395,00
- 06/01 | Gasolina | 188,00
- 11/01 | Restaurante | 92,50
- 18/01 | Farmácia | 57,30
- 23/01 | Cinema | 64,00

A soma é **796,80**.

#### Exercício
1. Faça o exemplo e carregue.
2. Volte ao editor e clique na etapa das duplicatas. Se só a coluna **Descrição** estivesse selecionada, o que aconteceria com uma segunda ida ao supermercado?
3. No arquivo, o Total era 984,80. Explique a diferença para 796,80.

Respostas: a segunda compra seria apagada, embora fosse de verdade. A diferença é 188,00, a gasolina que veio duas vezes.

> Dica: duplicata nem sempre é erro. Duas passagens de ônibus iguais no mesmo dia são dois gastos. Antes de remover, use **Manter Linhas › Manter Duplicatas** para ver o que sairia.

#### Perguntas
- O que faz o comando Cortar? | Tira os espaços do começo e do fim do texto
- O Remover Duplicatas compara o quê? | Só as colunas selecionadas
- Cinema e CINEMA são iguais para o Power Query? | Não; ele diferencia maiúsculas de minúsculas

#### Questionário
1. Uma coluna tem o nome da loja só na primeira linha de cada grupo, e as outras estão vazias. O que usa?
- [ ] Remover Linhas em Branco
- [x] Preencher para baixo
- [ ] Transpor
> O valor de cima se repete até aparecer outro.
2. Você quer tirar clientes repetidos, mas selecionou só a coluna Cidade. O que acontece?
- [x] Sobra um cliente por cidade
- [ ] Nada, porque falta o nome
- [ ] Somem as cidades vazias
> A comparação usa apenas as colunas selecionadas.
3. Por que limpar os textos antes de remover duplicatas?
- [ ] Para o arquivo ficar menor
- [ ] Porque o comando só compara textos escritos em letras maiúsculas
- [x] Porque um espaço a mais faz dois iguais parecerem diferentes
> Limpe primeiro, compare depois.

### Tópico: Dividir, juntar e criar colunas
Fontes: https://support.microsoft.com/pt-br/excel/split-a-column-of-text-power-query, https://support.microsoft.com/pt-br/excel/add-a-conditional-column-power-query, https://support.microsoft.com/pt-br/excel/get-started/create-a-column-from-an-example, https://support.microsoft.com/pt-br/excel/merge-columns-power-query

#### Explicação
Quando a informação vem grudada, **divida**: Página Inicial › **Dividir Coluna › Por Delimitador**. O sinal pode ser vírgula, espaço, hífen ou o que você escrever em Personalizado. Se o sinal aparece mais de uma vez, escolha onde cortar: o da esquerda, o da direita ou **cada ocorrência**.

Para o contrário, selecione as colunas e use **Transformar › Mesclar Colunas**.

Na guia **Adicionar Coluna** há três atalhos que evitam fórmulas:
- **Coluna Condicional**: o SE do Power Query, em frases. Se Valor é maior ou igual a 300, então Alto; senão...;
- **Coluna de Exemplos**: você digita o resultado que quer na primeira linha, e o Excel descobre a regra;
- **Data › Mês › Nome do Mês**: tira o mês, o dia da semana ou o ano de uma data.

Na condicional, **a primeira condição verdadeira vence**. Comece pela mais exigente, como na SES.

#### Exemplo
Crie outra consulta a partir da tbGastos, com o nome **Faixas**. Em Adicionar Coluna › Coluna Condicional, chame de **Faixa**:
- Se Valor é maior ou igual a 300, Alto;
- senão, se Valor é maior ou igual a 100, Médio;
- senão, Baixo.

São **6** altos, **9** médios e **9** baixos. Os seis altos somam 4.660,00, quase dois terços de tudo.

#### Exercício
1. Monte a consulta Faixas.
2. Com a coluna Data selecionada, acrescente o **Nome do Mês**.
3. Com **Coluna de Exemplos**, digite `Supermercado (Cartão)` na primeira linha. O Excel completa as outras?
4. Numa aba nova, faça uma tabela com a coluna **Local** e estas linhas: Recife - PE - 3 dias; Olinda - PE - 2 dias; João Pessoa - PB - 5 dias.
5. Leve ao editor, divida por ` - ` (espaço, hífen, espaço) e transforme os dias em número. Quanto dá a soma?

Resultados: no passo 3, sim: a segunda linha vira Táxi (Pix). No passo 5, depois de dividir, substitua " dias" por nada na terceira coluna e mude o tipo para número inteiro. A soma é 10.

> Dica: na Coluna de Exemplos, se a regra não aparecer na primeira linha, preencha a segunda e a terceira. Com mais exemplos, ele acerta o padrão.

#### Perguntas
- Qual comando separa Recife - PE em duas colunas? | Dividir Coluna › Por Delimitador
- O que faz a Coluna de Exemplos? | Descobre a regra a partir do resultado que você digita
- Numa coluna condicional, qual condição vem primeiro? | A mais exigente, porque a primeira verdadeira vence

#### Questionário
1. O texto é 2027-01-Loja-Centro, e você quer separar só o ano. Onde corta?
- [x] No delimitador mais à esquerda
- [ ] No delimitador mais à direita
- [ ] Em cada ocorrência
> Um corte só, no primeiro hífen, deixa 2027 de um lado e o resto do outro.
2. Na condicional, a primeira regra é maior que 100 e a segunda é maior que 300. Como fica um valor de 500?
- [ ] Na segunda regra
- [x] Na primeira regra
- [ ] Nas duas
> 500 já passa na primeira, e as outras nem são testadas.
3. Você quer uma coluna com o nome do mês de cada data. Qual é o caminho mais curto?
- [ ] Dividir a data pelas barras
- [ ] Substituir 01 por janeiro, 02 por fevereiro...
- [x] Adicionar Coluna › Data › Mês › Nome do Mês
> Funciona quando a coluna está com o tipo Data.

### Tópico: Transformar colunas em linhas
Fontes: https://support.microsoft.com/pt-br/excel/unpivot-columns-power-query, https://support.microsoft.com/pt-br/excel/pivot-columns-power-query, https://www.youtube.com/watch?v=JHPtj5iyGYg

#### Explicação
Muita planilha vem **cruzada**: uma linha por mês e uma coluna por categoria. Bonita para ler, péssima para trabalhar. Não dá para filtrar uma categoria, nem fazer uma tabela dinâmica.

O Power Query deita a tabela com um comando:
1. selecione a coluna que **fica** (por exemplo, Mês);
2. **Transformar**, seta ao lado de Transformar Colunas em Linhas › **Transformar Outras Colunas em Linhas**.

As outras colunas viram duas: **Atributo**, com o título antigo, e **Valor**, com o número. Renomeie Atributo para o que ela é.

Por que "Outras Colunas"? Porque, se no mês que vem surgir uma categoria nova, ela entra sozinha. Com as colunas escolhidas uma a uma, ficaria de fora.

Um detalhe: célula **vazia** some do resultado; célula com **zero** fica.

O caminho de volta, de linhas para colunas, é a **Coluna Dinâmica**, também em Transformar. Quase nunca compensa: para ver cruzado, use uma tabela dinâmica.

#### Exemplo
A tabela mês por categoria da aba Gráficos é cruzada. Copie Gráficos!E1:J4 e cole **como valores** em A1 de uma aba nova, **Cruzada**. Formate a coluna A como data.

Leve ao Power Query com o nome **Deitada**, mude Mês para o tipo Data, selecione Mês e use Transformar Outras Colunas em Linhas:
```
01/10/2026  Alimentação    360,6
01/10/2026  Lazer             90
01/10/2026  Moradia       1348,4
...
```
As 3 linhas por 5 categorias viram **15 linhas**.

#### Exercício
1. Faça o exemplo e renomeie Atributo para **Categoria**.
2. Carregue e some a coluna Valor.
3. Em Cruzada, escreva **Educação** em G1 e 120 em G4. Atualize a consulta. Quantas linhas há agora?
4. Apague a coluna Educação e atualize.

Resultados: a soma é 7.008,00. Com Educação são 16 linhas, e não 18, porque as duas células vazias não entram. A Saúde de outubro, que é zero, está lá.

> Dica: recebeu uma planilha com Janeiro, Fevereiro e Março como títulos de colunas? Deite antes de qualquer outra coisa. Metade dos problemas some.

#### Perguntas
- O que é uma tabela cruzada? | Uma em que as categorias ou os meses são títulos de colunas
- Por que usar Transformar Outras Colunas em Linhas? | Porque colunas novas entram sozinhas
- O que acontece com as células vazias ao deitar a tabela? | Não aparecem no resultado; os zeros ficam

#### Questionário
1. Qual destas tabelas precisa ser deitada?
- [ ] Data, Descrição, Valor
- [x] Produto, Jan, Fev, Mar
- [ ] Cliente, Cidade, Telefone
> Os meses são valores de uma mesma informação e deviam estar numa coluna só.
2. Uma tabela tem 4 lojas nas linhas e 12 meses nas colunas, sem células vazias. Quantas linhas ela terá deitada?
Resposta: 48
> Cada encontro de loja e mês vira uma linha: 4 vezes 12.
3. Depois de deitar, o título antigo das colunas vai para onde?
- [ ] Some
- [ ] Vira o nome da consulta
- [x] Vai para a coluna Atributo
> Renomeie Atributo para algo claro, como Mês ou Categoria.

### Tópico: Mesclar: trazer dados de outra tabela
Fontes: https://support.microsoft.com/pt-br/excel/merge-queries-power-query, https://support.microsoft.com/pt-br/excel/get-started/merge-queries-and-join-tables, https://www.youtube.com/watch?v=c9bpOwNgYcA, https://www.youtube.com/watch?v=8K97ReHmM6I

#### Explicação
A fatura diz "Gasolina", mas não diz "Transporte". Falta a categoria. Com fórmula, seria PROCX. No Power Query, é **Mesclar Consultas**.

Você precisa de duas consultas e de uma **coluna em comum**, a chave:
1. abra a consulta principal e use **Página Inicial › Mesclar Consultas**;
2. clique na coluna-chave em cima;
3. escolha a outra consulta embaixo e clique na coluna-chave dela;
4. deixe o tipo **Externa Esquerda**: ficam todas as linhas da principal, com o que for achado;
5. OK. Surge uma coluna de tabelas. Clique no ícone de **duas setas** no título e marque só o que quer trazer.

Três cuidados:
- as chaves precisam ser **iguais**, até nas maiúsculas, e do mesmo tipo;
- quem não achar par fica com **null**, vazio;
- se a chave se **repete** na segunda tabela, as linhas da principal também se repetem, e a soma cresce.

O tipo **Anti-junção Esquerda** faz o contrário: mostra só quem **não** tem par. É ótimo para achar o que falta cadastrar.

#### Exemplo
Crie a aba **Regras**. Copie Base!B1:C25 para A1, use **Dados › Remover Duplicatas** e transforme numa tabela **tbRegras**: são **13** descrições, cada uma com a categoria.

Leve a tbRegras ao Power Query e use a seta de Fechar e Carregar › **Fechar e Carregar Para › Apenas Criar Conexão**. Ela não precisa aparecer em outra aba.

Agora abra a **Fatura**, mescle com tbRegras pela **Descrição** e expanda só a **Categoria**, desmarcando "Usar o nome da coluna original como prefixo". As cinco compras ganham categoria.

#### Exercício
1. Faça o exemplo e carregue a Fatura.
2. Com SOMASES na tabela Fatura, quanto foi de Alimentação?
3. Na tbRegras, acrescente no fim uma **segunda** linha Supermercado | Alimentação e atualize tudo com **Ctrl + Alt + F5**. O que houve com a soma da Fatura? Por quê?
4. Exclua a linha repetida e atualize.

Resultados: Alimentação dá 487,50 (395,00 mais 92,50). No passo 3, a soma vai de 796,80 para 1.191,80, porque o supermercado casou com duas linhas e apareceu duas vezes.

> Dica: depois de mesclar, compare o número de linhas com o de antes. Se cresceu, há chave repetida na segunda tabela.

#### Perguntas
- Qual comando do Power Query faz o papel do PROCX? | Mesclar Consultas
- O que mantém a junção Externa Esquerda? | Todas as linhas da tabela principal, com ou sem par
- Por que o total pode crescer depois de mesclar? | Porque a chave se repete na segunda tabela

#### Questionário
1. Depois de mesclar, várias linhas ficaram com null na coluna nova. O que é mais provável?
- [ ] O Excel travou
- [ ] O tipo de junção escolhido não traz colunas de texto
- [x] As chaves não são iguais, por espaço ou maiúscula
> Limpe os textos das duas tabelas antes de mesclar.
2. Você quer a lista de produtos vendidos que não estão no cadastro. Qual tipo de junção usa?
- [x] Anti-junção esquerda
- [ ] Interna
- [ ] Externa completa
> Ela mostra só as linhas da primeira tabela sem par na segunda.
3. O que faz o ícone de duas setas no título da coluna mesclada?
- [ ] Ordena a coluna da menor para a maior e vice-versa
- [x] Abre a lista de colunas que podem ser trazidas
- [ ] Desfaz a mesclagem
> Marque só o que precisa, para não encher a tabela.

### Tópico: Empilhar tabelas e arquivos de uma pasta
Fontes: https://support.microsoft.com/pt-br/excel/append-queries-power-query, https://support.microsoft.com/pt-br/excel/import-data-from-a-folder-with-multiple-files-power-query, https://www.youtube.com/watch?v=ELRWKVOahbA

#### Explicação
Mesclar põe colunas **ao lado**. **Acrescentar** põe linhas **embaixo**. Use quando duas tabelas têm as mesmas colunas: janeiro e fevereiro, loja A e loja B.

**Página Inicial › Acrescentar Consultas** junta outra consulta à que está aberta. A opção **como Novas** cria uma terceira. O encaixe é pelo **nome da coluna**, e não pela posição: "Valor" e "valor" viram duas colunas.

Com um arquivo por mês, há um caminho melhor: **Dados › Obter Dados › De Arquivo › Da Pasta**. Escolha a pasta e clique em **Combinar › Combinar e Transformar Dados**. Todos os arquivos entram, e os que você puser lá depois também.

O Excel cria sozinho a consulta **Transformar Arquivo de Exemplo**. A regra é:
- o que é **de cada arquivo** (tirar as linhas do alto, promover o cabeçalho) vai **nela**;
- o que vale **para tudo junto** (tipos, limpeza, duplicatas) vai na consulta principal.

Ao mexer na de exemplo, a principal pode reclamar que uma coluna **não foi encontrada**. É a etapa **Tipo Alterado**, que guardou os nomes antigos. Apague essa etapa e defina os tipos de novo.

#### Exemplo
Na pasta Faturas, crie também **fatura-2027-02.csv**:
```
Cartao Exemplo;;
Fatura: fevereiro/2027;;
Data;Descrição;Valor
01/02/2027;supermercado;402,00
09/02/2027; GASOLINA;191,00
14/02/2027;Restaurante ;118,00
Total;;711,00
```
Traga a pasta e use o nome **Faturas** na consulta. Em Transformar Arquivo de Exemplo, remova 2 linhas superiores e promova o cabeçalho. Em Faturas, apague o Tipo Alterado, filtre o Total, defina os tipos, limpe a Descrição e remova as duplicatas.

Uma coluna a mais, **Source.Name**, diz de que arquivo veio cada linha.

#### Exercício
1. Monte a consulta Faturas. Quantas linhas e qual soma?
2. Por que o Remover Duplicatas não deve olhar só a Descrição?
3. O que aconteceria se um arquivo da pasta tivesse o título **Preço** no lugar de Valor?

Resultados: 8 linhas e 1.507,80 (796,80 mais 711,00). No passo 2, porque sumiriam os supermercados de fevereiro. No passo 3, os valores daquele arquivo viriam vazios, porque o encaixe é pelo nome.

> Dica: deixe na pasta **só** os arquivos que devem entrar. Um rascunho esquecido ali vai parar no relatório.

#### Perguntas
- Qual é a diferença entre mesclar e acrescentar? | Mesclar traz colunas; acrescentar empilha linhas
- Como o Power Query encaixa as colunas ao empilhar? | Pelo nome da coluna, e não pela posição
- Onde ficam os passos que valem para cada arquivo da pasta? | Em Transformar Arquivo de Exemplo

#### Questionário
1. Você tem as vendas de três lojas em três tabelas, com as mesmas colunas. O que usa?
- [ ] Mesclar Consultas
- [x] Acrescentar Consultas
- [ ] Dividir Coluna
> São mais linhas do mesmo assunto, então empilhe.
2. Depois de acrescentar, surgiram as colunas Valor e valor, cada uma com metade vazia. Por quê?
- [ ] As tabelas têm quantidades de linhas diferentes entre si
- [ ] Falta atualizar
- [x] Os nomes diferem na maiúscula, e o encaixe é pelo nome
> Renomeie antes de empilhar.
3. Todo mês entra um arquivo novo na pasta. O que você faz para incluí-lo?
- [x] Salva o arquivo na pasta e clica em Atualizar
- [ ] Cria uma consulta nova e acrescenta à que já existe
- [ ] Muda o caminho da pasta
> A consulta lê o que houver na pasta naquele momento.

### Tópico: Tudo junto: a fatura que se arruma sozinha
Fontes: https://support.microsoft.com/pt-br/excel/group-rows-of-data-power-query, https://support.microsoft.com/pt-br/excel/refresh-an-external-data-connection-in-excel, https://support.microsoft.com/pt-br/excel/learn-to-combine-multiple-data-sources-power-query, https://www.youtube.com/watch?v=-LJpaUBfjio

#### Explicação
Falta ligar as peças: faturas da pasta, categorias da tbRegras e gastos da Base, numa lista só, com um resumo por mês.

Dois comandos novos:
- **Referência** (botão direito na consulta): cria outra consulta que **começa onde a primeira termina**. Se a primeira mudar, a segunda acompanha;
- **Página Inicial › Agrupar por**: junta as linhas iguais e faz uma conta, como soma ou contagem. É o SOMASES do Power Query.

Para **atualizar**:
- **Ctrl + Alt + F5** refaz todas as consultas;
- em Consultas e Conexões, botão direito › **Propriedades**, marque **Atualizar dados ao abrir o arquivo**.

Se a atualização falhar, os motivos comuns são:
- o arquivo ou a pasta mudou de lugar: **Dados › Obter Dados › Configurações da Fonte de Dados**;
- alguém trocou o nome de uma coluna na origem.

#### Exemplo
1. Em **Faturas**: mescle com tbRegras e traga a Categoria. Remova a coluna Source.Name. Em Adicionar Coluna › **Coluna Personalizada**, crie **Forma** com `= "Cartão"`.
2. Leve a tbGastos numa consulta **Gastos**, com a Data no tipo Data. Carregue como Apenas Criar Conexão.
3. Em Gastos, use Acrescentar Consultas **como Novas**, com Faturas. Chame de **Tudo**.
4. Botão direito em Tudo › Referência. Chame de **Por mês**. Selecione Data, use Adicionar Coluna › Data › Mês › **Início do Mês**, e agrupe por essa coluna, com a **Soma** de Valor.

Carregue Tudo e Por mês:
```
01/10/2026   2.000,00
01/11/2026   2.408,00
01/12/2026   2.600,00
01/01/2027     796,80
01/02/2027     711,00
```

#### Exercício
1. Monte o exemplo. Quantas linhas tem Tudo, e quanto soma?
2. Crie **fatura-2027-03.csv** na pasta:
```
Cartao Exemplo;;
Fatura: março/2027;;
Data;Descrição;Valor
03/03/2027;Supermercado;388,00
12/03/2027; farmácia ;41,50
Total;;429,50
```
3. Aperte Ctrl + Alt + F5. O que mudou, sem você limpar nada?
4. Confira se a Base continua com 7.008,00.

Resultados: 32 linhas e 8.515,80. Depois de março, 34 linhas, 8.945,30 e uma linha nova em Por mês, com 429,50. A Base não mudou: o painel da parte 4 segue igual.

> Dica: se aparecer um aviso sobre **níveis de privacidade**, é porque a consulta junta fontes diferentes. Para arquivos seus, no seu computador, escolha o mesmo nível para todas.

#### Perguntas
- O que faz o comando Referência? | Cria uma consulta que começa onde a outra termina
- Qual comando do Power Query soma por categoria ou por mês? | Agrupar por
- Como atualizar todas as consultas de uma vez? | Ctrl + Alt + F5

#### Questionário
1. A atualização falhou com o aviso de que a pasta não foi encontrada. O que verificar?
- [ ] A senha da planilha
- [x] O caminho, em Configurações da Fonte de Dados
- [ ] O tipo das colunas, que pode ter mudado no arquivo
> A consulta guarda o endereço. Se a pasta mudou, corrija ali.
2. Qual é a vantagem de criar Por mês como referência de Tudo?
- [x] Mudou Tudo, Por mês acompanha
- [ ] O arquivo não precisa ser salvo
- [ ] Ela aparece sem atualizar
> A segunda consulta parte do resultado da primeira.
3. Uma consulta serve só de apoio para outras. Como carregar?
- [ ] Numa aba oculta
- [ ] Num arquivo separado
- [x] Como Apenas Criar Conexão
> Ela trabalha nos bastidores, sem encher a planilha de abas.

# Prova: Power Query
1. O relatório chega toda semana com o mesmo defeito. Qual é a vantagem de limpar com Power Query?
- [ ] Ele corrige o arquivo original, que já chega limpo depois
- [x] Os passos ficam gravados e se repetem ao atualizar
- [ ] Ele dispensa salvar a planilha
> Você limpa uma vez, e as outras saem com um clique.
2. Como desfazer uma mudança errada dentro do editor?
- [ ] Com Ctrl + Z, como em qualquer planilha
- [ ] Fechando o Excel
- [x] Apagando a etapa em Etapas Aplicadas
> O editor não tem desfazer; a lista de etapas faz esse papel.
3. Ao trazer um CSV, os acentos aparecem trocados. O que ajustar?
- [x] A origem do arquivo, para UTF-8
- [ ] O delimitador
- [ ] A fonte da letra
> É a tabela de caracteres com que o arquivo foi salvo.
4. A coluna Data tem a palavra Total na última linha. Em que ordem você arruma?
- [ ] Muda o tipo e depois filtra
- [x] Filtra o Total e depois muda o tipo
- [ ] Tanto faz
> Total não pode virar data; tirando antes, não há erro.
5. Uma tabela tem os meses como títulos de colunas. Qual comando a transforma numa lista?
- [ ] Agrupar por, com o mês como coluna nova
- [ ] Mesclar Colunas
- [x] Transformar Outras Colunas em Linhas
> Os títulos viram valores de uma coluna só.
6. Você precisa trazer o preço de cada produto a partir de outra tabela. O que usa?
- [ ] Acrescentar Consultas
- [x] Mesclar Consultas
- [ ] Coluna de Exemplos
> Mesclar procura pela chave e traz colunas, como o PROCX.
7. Depois de mesclar, 200 linhas viraram 230. Qual é a causa?
- [x] Há chaves repetidas na segunda tabela
- [ ] O Excel criou linhas vazias entre as tabelas
- [ ] A junção era anti-junção
> Cada par repetido gera uma linha a mais.
8. Qual comando traz todos os arquivos de um lugar só, inclusive os que chegarem depois?
Resposta: Da Pasta, em Dados › Obter Dados › De Arquivo
> A consulta lê o que estiver na pasta na hora de atualizar.

## Trilha: Simulações, LET e LAMBDA
Descrição: Pergunte "e se?" para a planilha, ache a melhor combinação e crie as suas próprias funções.

Até aqui, a planilha contou o que **já aconteceu**. Agora ela responde ao que **pode acontecer**: e se a comida subir? Quanto preciso cortar para juntar dez mil? Qual combinação rende mais?

Na primeira metade, você usa as ferramentas de simulação do Excel. Na segunda, aprende a escrever fórmulas longas que se leem bem, com **LET**, e a criar funções com nome seu, com **LAMBDA**.

Atingir Meta, Cenários, Tabela de Dados e Solver ficam no **Excel para computador**. A LET pede Excel 2021 ou mais novo, Microsoft 365 ou a versão na web. A LAMBDA pede Excel 2024, Microsoft 365 ou web.

Ao terminar, você consegue montar um simulador que qualquer pessoa usa, mudando três células.

### Tópico: Separar o que muda do que se calcula
Fontes: https://support.microsoft.com/pt-br/excel/introduction-to-what-if-analysis, https://support.microsoft.com/pt-br/excel/get-started/define-and-use-names-in-formulas, https://support.microsoft.com/pt-br/excel/use-the-name-manager-in-excel, https://support.microsoft.com/pt-br/excel/functions/fv-function

#### Explicação
Toda simulação tem três partes:
- **premissas**: os números que você pode mudar, como renda e gastos;
- **contas**: as fórmulas;
- **resultado**: a célula que responde à pergunta.

A regra é: **nenhum número escondido dentro de fórmula**. Se o rendimento é 0,8%, ele mora numa célula, com o nome ao lado. Só assim dá para trocar e ver o efeito.

Para ler melhor, dê **nomes** às células. Selecione os nomes e os valores juntos e use **Fórmulas › Criar a partir da Seleção › Coluna esquerda**. Depois, dá para escrever `=Renda_do_mês-Total_de_gastos`. Para ver, corrigir ou apagar nomes: **Fórmulas › Gerenciador de Nomes**.

Vai aparecer também a função **VF**, valor futuro. Ela diz quanto você terá se guardar o mesmo valor todo mês:
- `=VF(rendimento;meses;-depósito)`

O sinal de menos indica dinheiro que **sai** do seu bolso.

#### Exemplo
Crie a aba **Simulação**. Em A1, escreva **Plano do mês**. Depois, na coluna A os nomes e na B os valores:
- A2 **Renda do mês** | B2 3200
- A3 **Moradia** | B3 1360
- A4 **Alimentação** | B4 600
- A5 **Transporte** | B5 200
- A6 **Lazer** | B6 150
- A7 **Saúde** | B7 100
- A8 **Total de gastos** | B8 `=SOMA(B3:B7)`
- A9 **Sobra** | B9 `=B2-B8`
- A10 **Meses** | B10 12
- A11 **Rendimento** | B11 0,8%
- A12 **No fim** | B12 `=VF(B11;B10;-B9)`

A sobra é **790,00**, e no fim de doze meses há **9.908,45**.

#### Exercício
1. Monte a aba e pinte as premissas (B2:B7, B10 e B11) de amarelo claro.
2. Selecione A2:B12 e crie os nomes.
3. Em A14, escreva `=Sobra*Meses`. Quanto do valor final é rendimento?
4. Mude o rendimento para 0% e confira B12. Volte para 0,8%.
5. Clique em B12 e veja a **Caixa de Nome**.

Resultados: guardando sem render, seriam 9.480,00. O rendimento soma 428,45. Com 0%, B12 dá 9.480,00. A Caixa de Nome mostra No_fim.

> Dica: o Excel troca os espaços dos nomes por sublinhado: "Renda do mês" vira Renda_do_mês. Digite as três primeiras letras numa fórmula, e ele completa.

#### Perguntas
- O que são premissas? | Os números que você pode mudar numa simulação
- Por que não escrever o rendimento dentro da fórmula? | Porque fica escondido e difícil de trocar
- O que calcula a função VF? | Quanto haverá no futuro guardando o mesmo valor todo mês

#### Questionário
1. Numa planilha de empréstimo, a fórmula é =A2*1,035. Qual é o problema?
- [ ] Falta um cifrão para travar a célula A2 na cópia
- [x] A taxa está escondida dentro da fórmula
- [ ] O Excel não aceita vírgula ali
> Ponha 3,5% numa célula com nome e use a célula.
2. Para que servem os nomes de células?
- [ ] Para proteger o valor
- [ ] Para deixar a planilha mais rápida e o arquivo menor
- [x] Para ler a fórmula em palavras, em vez de endereços
> Sobra*Meses se entende sem procurar B9 e B10.
3. Por que o depósito entra com sinal de menos na VF?
- [x] Porque é dinheiro que sai do seu bolso
- [ ] Porque a função só aceita negativos
- [ ] Porque o rendimento diminui
> Com o menos, o resultado aparece positivo.

### Tópico: Atingir Meta: começar pela resposta
Fontes: https://support.microsoft.com/pt-br/excel/use-goal-seek-to-find-the-result-you-want-by-adjusting-an-input-value, https://www.youtube.com/watch?v=h44SyyiTREU, https://www.youtube.com/watch?v=8lsAqE7kQf8

#### Explicação
Normalmente você muda a premissa e olha o resultado. O **Atingir Meta** faz o caminho contrário: você diz o resultado que quer, e ele descobre a premissa.

**Dados › Análise de Hipóteses › Atingir Meta** tem três campos:
- **Definir célula**: a que tem a **fórmula** do resultado;
- **Para valor**: o número que você quer, digitado;
- **Alternando célula**: a premissa que pode mudar. Uma só, e com **número**, não fórmula.

Ele vai tentando até chegar perto. O resultado entra na planilha: **OK** mantém, **Cancelar** devolve o valor antigo.

Ele faz conta, mas não pensa. Pode responder "gaste −16 com lazer" ou "2,7 funcionários". Conferir se a resposta **faz sentido** é com você.

#### Exemplo
Quanto posso gastar com comida para ter **10.000** no fim do ano?
- Definir célula: `B12`
- Para valor: `10000`
- Alternando célula: `B4`

A resposta é cerca de **592,70**. Ou seja, bastam 7,30 a menos por mês. Clique em Cancelar para voltar a 600,00.

#### Exercício
Comece sempre com a planilha original e cancele no fim.
1. Quanto pode ser a comida para chegar a **12.000**?
2. E se, para os mesmos 12.000, só o **Lazer** puder mudar?
3. Sem mudar gasto nenhum, em quantos **meses** se chega a 10.000?
4. Tente alternar a célula B9, a Sobra. O que acontece?

Resultados: cerca de 433,24. No passo 2, daria −16,76: cortar só o lazer não basta. No passo 3, 12,1 meses, ou seja, no 13º depósito. No passo 4, o Excel recusa, porque B9 é fórmula.

> Dica: a meta precisa ser digitada em Para valor. Se ela está numa célula, crie uma com a diferença (resultado menos meta) e peça para chegar a **0**.

#### Perguntas
- O que o Atingir Meta descobre? | O valor de uma premissa que leva ao resultado desejado
- Quantas células o Atingir Meta pode mudar? | Uma só
- O que a Definir célula precisa ter? | Uma fórmula

#### Questionário
1. Você quer saber o preço que dá lucro de 5.000. O que vai em Alternando célula?
- [ ] O lucro
- [ ] O número 5.000
- [x] O preço
> É a premissa que pode mudar. O lucro vai em Definir célula.
2. O Atingir Meta respondeu -16,76 para um gasto. O que concluir?
- [ ] O Excel errou a conta
- [x] A meta é impossível mudando só aquele gasto
- [ ] É preciso repetir a busca até o número ficar positivo
> A conta está certa, mas a resposta não existe na vida real.
3. A janela avisa que a célula deve conter um valor. O que aconteceu?
- [x] A célula escolhida para alternar tem uma fórmula
- [ ] A meta é grande demais para o valor que está na célula
- [ ] Falta o cifrão
> Escolha uma premissa digitada.

### Tópico: Tabela de Dados: muitos "e se" de uma vez
Fontes: https://support.microsoft.com/pt-br/excel/calculate-multiple-results-by-using-a-data-table, https://www.youtube.com/watch?v=5679VUWj_bE

#### Explicação
Testar um valor por vez cansa, e no terceiro você já esqueceu o primeiro. A **Tabela de Dados** calcula todos e mostra lado a lado.

**Com uma variável:**
1. numa coluna, os valores que quer testar;
2. na linha **de cima**, uma coluna à direita, a fórmula do resultado;
3. selecione tudo, com a linha da fórmula;
4. **Dados › Análise de Hipóteses › Tabela de Dados** e indique a **Célula de entrada da coluna**: a premissa que esses valores substituem.

**Com duas variáveis**, uma fica na coluna e a outra na linha, e a fórmula vai no **canto** onde as duas se encontram. Preencha as duas entradas.

Regras:
- a premissa precisa estar **na mesma aba** que a tabela;
- não dá para apagar só uma célula do resultado. Apague o bloco inteiro;
- os valores se refazem quando as outras premissas mudam.

Não confunda com a **tabela** do Ctrl + Alt + T, que é a lista com nome. O nome parecido só atrapalha.

#### Exemplo
Na aba Simulação, em D1:F1, escreva os títulos **Comida**, **Sobra** e **No fim**. Em D3:D6, 500, 600, 700 e 800. Em E2, `=B9`, e em F2, `=B12`. Selecione **D2:F6** e abra a Tabela de Dados. Deixe a entrada da linha vazia e, na da coluna, use `B4`. Abaixo das fórmulas, aparece:
```
Comida    Sobra    No fim
500      890,00   11.162,68
600      790,00    9.908,45
700      690,00    8.654,21
800      590,00    7.399,98
```

#### Exercício
1. Monte a tabela do exemplo.
2. Agora com duas variáveis: em D9, `=B12`; em E9:G9, os meses 6, 12 e 24; em D10:D13, 500, 600, 700 e 800.
3. Selecione D9:G13. Na entrada da **linha**, B10 (Meses); na da **coluna**, B4 (Alimentação).
4. Quanto se tem em 24 meses com 700 de comida? E em 6 meses com 500?
5. Mude o rendimento para 1% e veja as duas tabelas. Volte para 0,8%.

Resultados: 18.176,78 e 5.447,95. Com 1%, todos os valores finais mudam sozinhos.

> Dica: a fórmula no canto atrapalha a leitura. Aplique nela o formato personalizado `;;;` e ela some da vista, sem deixar de funcionar.

#### Perguntas
- O que uma Tabela de Dados mostra? | O resultado para vários valores de uma ou duas premissas
- Onde fica a fórmula numa tabela de duas variáveis? | No canto, onde a linha e a coluna se encontram
- Qual é o máximo de variáveis numa Tabela de Dados? | Duas

#### Questionário
1. Os valores que você quer testar estão numa coluna. Qual campo preenche?
- [ ] Célula de entrada da linha
- [x] Célula de entrada da coluna
- [ ] Os dois, com a mesma célula
> A entrada acompanha a posição dos valores testados.
2. Todos os resultados da tabela saíram iguais. O que é mais provável?
- [x] A entrada aponta para uma célula que a fórmula não usa
- [ ] Os valores são parecidos
- [ ] Faltou formatar a tabela com o mesmo formato da premissa
> Sem ligação com a fórmula, trocar a premissa não muda nada.
3. Você quer testar quatro premissas ao mesmo tempo. O que usa?
- [ ] Quatro Tabelas de Dados
- [ ] Atingir Meta
- [x] Cenários
> A Tabela de Dados vai até duas variáveis.

### Tópico: Cenários: guardar combinações com nome
Fontes: https://support.microsoft.com/pt-br/excel/switch-between-various-sets-of-values-by-using-scenarios, https://www.hashtagtreinamentos.com/gerenciador-de-cenarios-excel, https://www.youtube.com/watch?v=jyy3mz3mw_0

#### Explicação
Um mês de aperto não muda só a comida. Muda o lazer, a saúde, o transporte, tudo junto. Um **cenário** é um conjunto de premissas guardado com um nome.

**Dados › Análise de Hipóteses › Gerenciador de Cenários**:
1. **Adicionar** e dê um nome;
2. em **Células variáveis**, aponte as premissas (com Ctrl, dá para pegar várias; o limite é 32);
3. digite os valores daquele cenário;
4. repita para os outros.

Depois, selecione um deles e clique em **Mostrar**: os valores entram na planilha. O botão **Resumo** cria uma aba comparando todos.

Dois cuidados:
- Mostrar **substitui** o que está nas células. Crie primeiro o cenário **Normal**, com os valores de hoje, para ter como voltar;
- o Resumo é uma **foto**. Mudou algo? Gere outro.

Se as células têm nome, o Resumo mostra "Alimentação" no lugar de $B$4.

#### Exemplo
Na aba Simulação, com as variáveis **B4** (Alimentação) e **B6** (Lazer), crie:
- **Normal**: 600 e 150;
- **Apertado**: 450 e 50;
- **Festas**: 800 e 300.

Em Resumo, escolha **B9 e B12** como células de resultado. A aba nova mostra:
```
           Sobra     No fim
Normal      790     9.908,45
Apertado  1.040    13.044,03
Festas      440     5.518,63
```

#### Exercício
1. Crie os três cenários e o resumo.
2. Mostre o Apertado e veja a Tabela de Dados do tópico anterior. O que mudou nela?
3. Crie o cenário **Renda menor**, com B2 em 2.900, B4 em 600 e B6 em 150, e mostre. Quais são a sobra e o valor final?
4. Volte ao Normal. A renda voltou?

Resultados: na primeira tabela, a comida testada não muda, mas a sobra sobe 100, por causa do lazer. No passo 3: sobra de 490 e 6.145,74 no fim. No passo 4, não: o Normal guarda só B4 e B6. Digite 3.200 em B2 de novo.

> Dica: três cenários bastam para quase tudo: o esperado, um ruim e um bom. Dez cenários viram uma lista que ninguém lê.

#### Perguntas
- O que é um cenário? | Um conjunto de premissas guardado com um nome
- Por que criar primeiro o cenário Normal? | Porque Mostrar substitui os valores, e ele permite voltar
- O resumo de cenários se atualiza sozinho? | Não; é preciso gerar outro

#### Questionário
1. Você mostrou o cenário Apertado e salvou. Agora quer os valores antigos, mas não criou o Normal. O que houve?
- [ ] O Excel guarda os valores antigos sozinho
- [x] Os valores antigos foram substituídos
- [ ] O cenário fica só na memória
> Por isso o primeiro cenário deve ser o de hoje.
2. Quando um cenário é melhor que uma Tabela de Dados?
- [ ] Quando só uma premissa muda, com muitos valores
- [ ] Quando se quer um gráfico
- [x] Quando várias premissas mudam juntas
> Um cenário aceita até 32 células variáveis.
3. O resumo mostra $B$4 e $B$6, difíceis de entender. O que melhora?
- [x] Dar nome às células antes de gerar
- [ ] Aumentar a letra
- [ ] Gerar o resumo duas vezes
> Com nomes, aparecem Alimentação e Lazer.

### Tópico: Solver: a melhor combinação
Fontes: https://support.microsoft.com/pt-br/excel/define-and-solve-a-problem-by-using-solver, https://support.microsoft.com/pt-br/excel/load-the-solver-add-in-in-excel, https://www.hashtagtreinamentos.com/solver-no-excel, https://www.youtube.com/watch?v=ryE28Cchpt8

#### Explicação
O Atingir Meta muda uma célula. O **Solver** muda **várias**, respeita **limites** e procura o **maior** ou o **menor** resultado possível.

Ele vem com o Excel, mas desligado: **Arquivo › Opções › Suplementos**. Embaixo, em Gerenciar, escolha **Suplementos do Excel › Ir** e marque **Solver**. O botão aparece na guia Dados.

A janela pede:
- **Definir Objetivo**: a célula com a fórmula a melhorar;
- **Para**: Máx., Mín. ou um valor;
- **Alterando Células Variáveis**: as quantidades que ele pode mexer;
- **Sujeito às Restrições**: os limites, um por vez, em Adicionar;
- **Método**: use **LP Simplex** quando tudo é soma e multiplicação simples. Nos outros casos, GRG Não Linear.

Antes de abrir o Solver, escreva o problema em português: o que quero aumentar, o que posso mudar, o que me limita.

#### Exemplo
Você monta cestas para vender. A grande dá 30 de lucro, leva 2 horas e 40 reais de material. A pequena dá 18, leva 1 hora e 30 reais. Há **20 horas** e **480 reais**. Quantas de cada?

Na aba **Cestas**, na linha 1, os títulos em B1:E1: **Grande**, **Pequena**, **Usado** e **Limite**. Depois:
- A2 **Quantidade** | B2 1 | C2 1
- A3 **Lucro** | B3 30 | C3 18
- A4 **Horas** | B4 2 | C4 1 | E4 20
- A5 **Material** | B5 40 | C5 30 | E5 480
- D4 `=B4*$B$2+C4*$C$2`, copiada para D5
- A6 **Lucro total** | B6 `=B3*B2+C3*C2`

No Solver: objetivo **B6**, Máx., variáveis **B2:C2**, restrição **D4:D5 <= E4:E5**, LP Simplex, Resolver. A resposta é **6 grandes e 8 pequenas**, com lucro de **324,00**.

#### Exercício
1. Monte e resolva. Compare com fazer só grandes e só pequenas.
2. Com 2 horas a mais (22), quanto o lucro sobe?
3. Volte a 20 horas e ponha 60 reais a mais de material (540). E agora?
4. Com 21 horas e 480 reais, as quantidades saem inteiras?
5. Acrescente uma restrição em B2:C2, com a opção de **número inteiro** (int), e resolva de novo.

Resultados: só grandes, 10 cestas e 300,00; só pequenas, 16 e 288,00. Com 22 horas: 9 e 4, lucro de 342,00. Com 540 reais: 3 e 14, também 342,00. No passo 4, 7,5 e 6. Com inteiros, 8 e 5, e lucro de 330,00.

> Dica: o ganho dos passos 2 e 3 é a parte mais útil. Duas horas a mais valem 18 reais, e 60 reais de material também. Assim você sabe quanto vale a pena pagar por cada um.

#### Perguntas
- O que o Solver faz que o Atingir Meta não faz? | Muda várias células, respeita limites e busca o melhor resultado
- Onde se liga o Solver? | Arquivo › Opções › Suplementos
- O que são restrições? | Os limites que a solução precisa respeitar

#### Questionário
1. O Solver respondeu 7,5 caminhões. O que faltou?
- [ ] Escolher Máx.
- [ ] Um método mais rápido
- [x] A restrição de número inteiro
> Sem ela, qualquer fração é válida para o Solver.
2. O Solver avisa que não encontrou uma solução viável. O que isso quer dizer?
- [x] Os limites se contradizem, e nada atende a todos
- [ ] O lucro máximo é zero, e não vale a pena continuar
- [ ] O Excel está desatualizado
> Revise as restrições: alguma está apertada demais ou escrita ao contrário.
3. Qual é o objetivo ao planejar uma dieta barata que cumpra os nutrientes?
- [ ] Máximo de calorias
- [x] Mínimo de custo
- [ ] Mínimo de alimentos
> O custo é o que se quer reduzir; os nutrientes entram como restrições.

### Tópico: Previsão: a linha não sabe da ceia
Fontes: https://support.microsoft.com/pt-br/excel/create-a-forecast-in-excel-for-windows, https://support.microsoft.com/pt-br/excel/functions/forecast-and-forecast-linear-functions

#### Explicação
O Excel consegue continuar uma sequência. São duas ferramentas:
- **PREVISÃO.LINEAR**: traça uma reta pelos pontos conhecidos e diz onde ela estará. `=PREVISÃO.LINEAR(novo x;valores y;valores x)`;
- **Planilha de Previsão** (Dados › Planilha de Previsão): faz um gráfico com a continuação e uma **faixa de confiança**. Ela percebe repetições, como dezembro sempre alto, mas precisa de uma série comprida, com datas em intervalos iguais.

As duas partem da mesma aposta: **o futuro repete o passado**. Elas não sabem de aumento de aluguel, viagem ou festa.

Antes de acreditar numa previsão, pergunte:
1. quantos pontos há? Com três, qualquer reta serve;
2. há algo **fora do comum** no período?
3. até onde estou esticando? Um mês à frente é razoável; um ano, com três meses de dados, é chute.

#### Exemplo
Crie a aba **Previsão**, com A1 **Nº**, B1 **Total** e C1 **Sem exceções**:
- A2 1 | B2 2000 | C2 2000
- A3 2 | B3 2408 | C3 2158
- A4 3 | B4 2600 | C4 2010

A coluna C tira o que não se repete todo mês: o dentista de novembro (250,00), a ceia e os presentes de dezembro (590,00).

Em B5, `=PREVISÃO.LINEAR(4;B2:B4;$A$2:$A$4)` prevê **2.936,00** para janeiro. A mesma conta na coluna C dá **2.066,00**. São 870,00 de diferença, só por causa de três gastos.

#### Exercício
1. Monte a aba e as duas previsões.
2. Na coluna B, troque o 4 por **15**, que seria dezembro de 2027. O resultado faz sentido?
3. Qual das duas previsões você usaria para janeiro? Por quê?

Resultados: 6.236,00, mais que o triplo de outubro. A reta continua subindo para sempre; a vida, não. Para janeiro, a de 2.066,00, perto da média de um mês comum, que é 2.056,00.

> Dica: escreva a previsão com a condição junto: "cerca de 2.070, **se** não houver gasto fora do comum". Quem lê sabe em que ela se apoia.

#### Perguntas
- Em que aposta toda previsão automática se apoia? | Que o futuro vai repetir o passado
- O que tirar dos dados antes de prever um mês comum? | Os gastos fora do comum, como festa e dentista
- O que a faixa de confiança mostra? | Entre quais valores a previsão pode variar

#### Questionário
1. Uma loja tem dados de três meses e quer prever o ano inteiro. Qual é a melhor resposta?
- [ ] Usar PREVISÃO.LINEAR com 12 no lugar de 4, porque a função aceita qualquer mês
- [x] Dizer que os dados não bastam e prever só o próximo mês, com ressalva
- [ ] Repetir o último mês doze vezes
> Quanto mais longe e com menos pontos, maior o erro.
2. A previsão deu um valor muito alto. O que conferir primeiro?
- [ ] Se a coluna da previsão está com o formato de moeda
- [ ] A versão do Excel
- [x] Se há um valor fora do comum no período usado
> Um pico isolado inclina a reta inteira.
3. O que a Planilha de Previsão precisa para funcionar bem?
- [x] Datas em intervalos iguais e uma série comprida
- [ ] Um gráfico de linhas pronto, com título e legenda
- [ ] Uma macro
> Com poucos pontos, ela não consegue perceber repetição nenhuma.

### Tópico: LET: dar nome dentro da fórmula
Fontes: https://support.microsoft.com/pt-br/excel/functions/let-function, https://www.hashtagtreinamentos.com/funcao-let-no-excel, https://www.youtube.com/watch?v=CbZXICy2q30, https://www.youtube.com/watch?v=eGBuuYu1yvU

#### Explicação
Fórmula comprida costuma repetir o mesmo pedaço duas ou três vezes. A **LET** calcula cada pedaço uma vez, dá um nome a ele e usa o nome no fim:
```
=LET(nome1;valor1;
     nome2;valor2;
     conta final)
```
Os nomes e os valores vêm em pares. O **último** pedaço, sem nome, é o resultado. Um nome pode usar os anteriores.

Vantagens:
- dá para **ler** a fórmula, de cima para baixo;
- o cálculo repetido é feito **uma vez só**;
- para mudar um critério, você mexe num lugar.

Os nomes valem só dentro daquela fórmula. Eles não podem ter espaço nem parecer uma célula, como V1. E evite uma letra só: **L** e **C** são reservadas para linha e coluna.

Use **Alt + Enter** na barra de fórmulas para quebrar as linhas. O Excel ignora os espaços e as quebras.

#### Exemplo
Crie a aba **Funções**, com A1 **Categoria** e B1 **Alimentação**. O gasto médio da categoria, em B2:
```
=LET(
 total;SOMASES(
  tbGastos[Valor];
  tbGastos[Categoria];B1);
 qtd;CONT.SES(
  tbGastos[Categoria];B1);
 SE(qtd=0;0;total/qtd))
```
São 1.580,60 em 7 gastos: **225,80**. Troque B1 para **Viagem** e aparece 0, sem erro.

#### Exercício
1. Monte o exemplo e teste com Transporte.
2. Em B3, escreva uma LET que dê a **parte** da categoria no total geral, com os nomes `cat` e `tudo`.
3. Confira se o Painel está em dez/26. Em B4, refaça a frase do painel:
```
=LET(
 atual;Contas!B3;
 antes;Contas!B4;
 dif;atual-antes;
 SE(antes=0;"Primeiro mês";
 TEXTO(ABS(dif);"#.##0,00")&
 SE(dif>0;" a mais";" a menos")))
```
4. Onde você mexeria para comparar com outro mês?

Resultados: Transporte dá 120,90. No passo 2, `=LET(cat;SOMASES(tbGastos[Valor];tbGastos[Categoria];B1);tudo;SOMA(tbGastos[Valor]);cat/tudo)`, que dá 22,6% com Alimentação. No passo 3, "192,00 a mais". No passo 4, só na linha do `antes`.

> Dica: a fórmula longa deu errado? Troque a conta final por um dos nomes, como `total`, e veja se aquele pedaço está certo. Assim você acha o trecho com problema.

#### Perguntas
- O que faz a função LET? | Dá nome a pedaços da conta dentro da fórmula
- Qual parte da LET é o resultado? | A última, sem nome
- Onde valem os nomes criados na LET? | Só dentro daquela fórmula

#### Questionário
1. Na fórmula =LET(a;10;b;a*2;b+1), qual é o resultado?
Resposta: 21
> O nome a vale 10, b vale 20, e a conta final soma 1.
2. Qual destes nomes serve numa LET?
- [ ] A1
- [x] valor_total
- [ ] valor total
> A1 é uma célula, e nome não pode ter espaço.
3. Uma fórmula repete o mesmo SOMASES três vezes. O que a LET melhora?
- [x] Ele é escrito e calculado uma vez só
- [ ] O resultado sai arredondado
- [ ] A fórmula deixa de precisar da tabela
> Menos texto, menos cálculo e um lugar só para corrigir.

### Tópico: LAMBDA: a sua própria função
Fontes: https://support.microsoft.com/pt-br/excel/functions/lambda-function, https://www.hashtagtreinamentos.com/funcao-lambda-no-excel, https://www.youtube.com/watch?v=5RU2Vl_d5fY, https://www.youtube.com/watch?v=BJvTDbDZUZs

#### Explicação
Você usa a mesma conta em dez lugares da planilha. Se ela mudar, são dez correções. Com a **LAMBDA**, a conta vira uma função com nome seu, e a correção é uma só.

A forma é: primeiro o que a função **recebe**, por último a **conta**:
- `=LAMBDA(antes;agora;agora/antes-1)`

São três passos:
1. **teste numa célula**, com os valores entre parênteses no fim: `=LAMBDA(antes;agora;agora/antes-1)(2408;2600)`. Sem esses parênteses, a célula mostra **#CALC!**;
2. **dê um nome**: Fórmulas › Gerenciador de Nomes › **Novo**. Em Nome, o da função; em **Refere-se a**, a LAMBDA sem os parênteses de teste; em Comentário, o que ela faz;
3. **use** como qualquer outra: `=VARIACAO(2408;2600)`.

A função mora **naquela pasta de trabalho**. Para levar a outra, copie para lá uma aba que a use: o nome vai junto.

Isto não é macro. O arquivo continua .xlsx e não mostra aviso de segurança.

#### Exemplo
Crie a função **VARIACAO**, que já trata o mês anterior igual a zero:
```
=LAMBDA(antes;agora;
 SE(antes=0;"sem base";
 agora/antes-1))
```
Depois, `=VARIACAO(2408;2600)` dá 0,0797, que é **8,0%** em porcentagem. E `=VARIACAO(0;500)` dá **sem base**.

#### Exercício
1. Crie e teste a VARIACAO. Quanto dá de 2.000 para 2.408?
2. Crie a função **GASTO**, que recebe uma categoria e devolve o total dela na tbGastos.
3. Crie a **PARTE**, que usa a GASTO e divide pelo total geral.
4. Teste `=GASTO("Lazer")` e `=PARTE("Moradia")`.
5. Digite `=GAS` numa célula. O que aparece na lista?

Resultados: 20,4%. GASTO é `=LAMBDA(cat;SOMASES(tbGastos[Valor];tbGastos[Categoria];cat))`, e PARTE é `=LAMBDA(cat;GASTO(cat)/SOMA(tbGastos[Valor]))`. No passo 4, 398,00 e 58,0%. No passo 5, a sua função aparece junto com as do Excel, com o seu comentário.

> Dica: preencha sempre o Comentário. Ele aparece quando alguém começa a digitar o nome da função, e é o único manual que ela tem.

#### Perguntas
- O que a LAMBDA permite criar? | Uma função própria, com nome escolhido por você
- Onde se dá nome a uma LAMBDA? | No Gerenciador de Nomes
- O que indica o erro #CALC! numa célula com LAMBDA? | Que faltam os valores entre parênteses no fim

#### Questionário
1. O que dá =LAMBDA(x;x*3)(5)?
- [ ] 8
- [ ] #CALC!
- [x] 15
> O 5 entra no lugar de x, e a conta multiplica por 3.
2. Você mudou a regra de uma conta usada em 30 células. Com uma LAMBDA nomeada, quantos lugares corrige?
- [x] Um, no Gerenciador de Nomes
- [ ] Trinta, um por célula
- [ ] Nenhum, ela se corrige sozinha
> Todas as células chamam a mesma função.
3. Um arquivo com funções LAMBDA precisa ser salvo como .xlsm?
- [ ] Sim, sempre
- [x] Não, continua .xlsx
- [ ] Só se tiver mais de uma
> LAMBDA é fórmula, e não macro.

### Tópico: MAP, BYROW e AGRUPARPOR: a lista inteira
Fontes: https://support.microsoft.com/pt-br/excel/functions/map-function, https://support.microsoft.com/pt-br/excel/functions/byrow-function, https://support.microsoft.com/pt-br/excel/functions/groupby-function, https://www.youtube.com/watch?v=Dm093LPpQDo

#### Explicação
Algumas funções, como E, OU, SOMA e MÁXIMO, juntam tudo num resultado só. Se você quer **uma resposta por linha**, precisa de alguém que percorra a lista. São as funções que recebem uma LAMBDA:
- **MAP**: passa **valor por valor**. `=MAP(lista;LAMBDA(v;conta com v))`;
- **BYROW**: passa **linha por linha** de uma tabela;
- **BYCOL**: passa **coluna por coluna**.

O resultado se espalha pelas células de baixo ou do lado, como na FILTRO. Deixe espaço, ou aparece **#DESPEJAR!**.

No Microsoft 365 há ainda a **AGRUPARPOR**, que faz um resumo por categoria numa fórmula só, com total no fim:
- `=AGRUPARPOR(categorias;valores;SOMA)`

Ela se atualiza sozinha, sem Ctrl + Alt + F5. A tabela dinâmica continua melhor para explorar com o mouse.

#### Exemplo
Quantos gastos no **cartão** passaram de **100**? A função E sozinha daria uma resposta para a lista toda. Com MAP, dá uma por gasto:
```
=SOMA(MAP(
 tbGastos[Valor];
 tbGastos[Forma];
 LAMBDA(valor;forma;
 SE(E(valor>100;
 forma="Cartão");1;0))))
```
O resultado é **9**. Também sairia com CONT.SES; a MAP vale a pena quando a condição não cabe nela.

E o maior valor de cada mês, na tabela da aba Gráficos:
- `=BYROW(Gráficos!F2:J4;LAMBDA(linha;MÁXIMO(linha)))`

Aparecem 1.348,40, 1.356,60 e 1.362,50, um embaixo do outro.

#### Exercício
1. Faça os dois exemplos na aba Funções, com espaço livre em volta.
2. Troque MÁXIMO por **MÉDIA** na BYROW. O que aparece?
3. Com BYCOL, ache o maior mês de cada categoria.
4. Tem Microsoft 365? Escreva `=AGRUPARPOR(tbGastos[Categoria];tbGastos[Valor];SOMA)` e compare com a tabela dinâmica da parte 3.

Resultados: 400,00, 481,60 e 520,00. Na BYCOL: 740,00 | 260,00 | 1.362,50 | 314,90 | 208,50. A AGRUPARPOR mostra as cinco categorias em ordem alfabética e o total de 7.008,00.

> Dica: antes de usar MAP, tente a conta direto na coluna. `=SE(tbGastos[Valor]>=300;"Alto";"Normal")` já responde linha por linha, sem LAMBDA nenhuma.

#### Perguntas
- O que a MAP faz? | Aplica uma conta a cada valor de uma lista
- Qual é a diferença entre BYROW e BYCOL? | BYROW dá um resultado por linha; BYCOL, um por coluna
- O que a AGRUPARPOR substitui em casos simples? | Uma tabela dinâmica com total por categoria

#### Questionário
1. Você tem as notas de 30 alunos em quatro colunas e quer a maior de cada aluno. O que usa?
- [x] BYROW com MÁXIMO
- [ ] BYCOL com MÁXIMO
- [ ] MÁXIMO na tabela inteira
> Cada aluno é uma linha, então o resultado é por linha.
2. A fórmula com MAP mostra #DESPEJAR!. O que fazer?
- [ ] Trocar a MAP pela SOMA, que mostra tudo numa célula só do mesmo jeito
- [ ] Salvar como .xlsm
- [x] Liberar as células em volta, onde o resultado vai se espalhar
> Há algo escrito no caminho.
3. Por que E(valores>100) não serve para testar cada linha?
- [ ] Porque E só aceita texto
- [x] Porque E junta tudo numa resposta só
- [ ] Porque falta um cifrão
> Ela responde se todos passam de 100. A MAP pergunta um por um.

### Tópico: Tudo junto: o simulador de cortes
Fontes: https://support.microsoft.com/pt-br/excel/introduction-to-what-if-analysis, https://support.microsoft.com/pt-br/excel/functions/let-function, https://support.microsoft.com/pt-br/excel/functions/lambda-function, https://www.youtube.com/watch?v=kGPVVyc5Rko

#### Explicação
Um simulador bom tem poucas entradas, uma resposta clara e nenhum número escondido. O roteiro serve para qualquer assunto:
1. **a pergunta**, numa linha: "quanto economizo se cortar um pouco desta categoria?";
2. **as entradas**: três células amarelas, com lista suspensa ou limite;
3. **as contas**, uma por linha, usando as suas funções;
4. **a frase** com a resposta;
5. **a comparação**, com uma Tabela de Dados;
6. **a trava**: só as entradas ficam desbloqueadas.

E o teste final, de sempre: um caso comum, um extremo (corte de 0% e de 100%) e um que não existe.

Qual ferramenta para cada pergunta?
- "quanto dá se eu mudar isto?": troque a premissa;
- "quanto preciso mudar para chegar lá?": **Atingir Meta**;
- "como ficam vários valores?": **Tabela de Dados**;
- "e se mudar tudo junto?": **Cenários**;
- "qual é a melhor combinação?": **Solver**.

#### Exemplo
Crie a aba **Simulador**:
- A1 **Categoria** | B1 Alimentação, com lista suspensa
- A2 **Corte** | B2 15%
- A3 **Meses** | B3 12
- A5 **Média por mês** | B5 `=GASTO(B1)/CONT.NÚM(tbMeses[Mês])`
- A6 **Economia por mês** | B6 `=B5*B2`
- A7 **No período** | B7 `=B6*B3`

E, em A9, a frase:
```
="Cortando "&TEXTO(B2;"0%")&
" de "&B1&", sobram "&
TEXTO(B7;"#.##0,00")&
" em "&B3&" meses"
```
A média é 526,87, a economia por mês é 79,03, e a frase termina em **sobram 948,36 em 12 meses**.

#### Exercício
1. Monte o simulador. Sem LAMBDA no seu Excel, use SOMASES em B5.
2. Teste com Lazer e 50%.
3. Volte a Alimentação e use o Atingir Meta: que corte dá **1.200,00** em 12 meses?
4. Em D1, escreva `=B7`. Em E1:G1, Alimentação, Lazer e Transporte. Em D2:D4, 10%, 20% e 30%. Faça a Tabela de Dados com a entrada da linha em B1 e a da coluna em B2.
5. O que rende mais: 20% só na Alimentação, ou 30% em Lazer e Transporte juntos?

Resultados: Lazer com 50% dá 796,00. O corte é de cerca de 19,0%. Na tabela, 20% da Alimentação dão 1.264,48; 30% de Lazer (477,60) e de Transporte (725,40) somam 1.203,00. Um corte menor na categoria maior rende mais.

> Dica: a Tabela de Dados também troca **textos**, como o nome da categoria. É um jeito rápido de comparar tudo sem escrever uma fórmula por coluna.

#### Perguntas
- Quais são as partes de um bom simulador? | Pergunta, entradas, contas, frase, comparação e trava
- Quais testes fazer antes de entregar um simulador? | Um caso comum, um extremo e um que não existe
- Qual ferramenta responde quanto preciso mudar para chegar lá? | Atingir Meta

#### Questionário
1. Um simulador tem 14 entradas, e ninguém o usa. Qual é o primeiro passo?
- [x] Deixar à mostra só as que mudam a decisão
- [ ] Pôr mais instruções ao lado de cada entrada
- [ ] Trocar por uma macro
> O resto pode ficar com um valor padrão, em outra parte da aba.
2. Qual ferramenta mostra o resultado de 10%, 20% e 30% em três categorias, tudo na tela?
- [ ] Atingir Meta
- [x] Tabela de Dados com duas variáveis
- [ ] Solver
> Os cortes ficam na coluna e as categorias, na linha.
3. Por que testar o simulador com corte de 100%?
- [ ] Porque é o caso mais comum e mostra o resultado que vai acontecer
- [ ] Para deixar o arquivo menor
- [x] Porque os extremos mostram erros que os casos comuns escondem
> Se cortar tudo não der a categoria inteira, há conta errada.

# Prova: Simulações, LET e LAMBDA
1. Onde deve ficar a taxa de juros de uma simulação?
- [ ] Dentro da fórmula, para ninguém mudar sem querer
- [ ] Num comentário
- [x] Numa célula própria, com o nome ao lado
> Assim dá para trocar e ver o efeito.
2. Você sabe o lucro que quer e precisa achar o preço. Qual ferramenta usa?
- [x] Atingir Meta
- [ ] Cenários
- [ ] Planilha de Previsão
> Ela parte do resultado e descobre uma premissa.
3. O que o Atingir Meta exige da célula em Definir célula?
- [ ] Que esteja vazia
- [x] Que tenha uma fórmula
- [ ] Que tenha o número da meta
> É o resultado da fórmula que ele tenta levar à meta.
4. Uma padaria quer o maior lucro, com limite de farinha, de horas e de forno. O que usa?
- [ ] Tabela de Dados
- [ ] PREVISÃO.LINEAR
- [x] Solver
> São várias quantidades, com restrições e um objetivo a aumentar.
5. O que fazer antes de mostrar um cenário diferente?
- [x] Guardar os valores de hoje como um cenário
- [ ] Proteger a planilha
- [ ] Apagar as fórmulas que dependem das premissas
> Mostrar substitui as premissas da planilha.
6. Uma previsão com três meses de dados aponta o dobro do gasto daqui a um ano. Como tratar?
- [ ] Como certa, porque o Excel usou todos os dados para calcular
- [x] Como chute: há poucos pontos e a reta foi esticada demais
- [ ] Como erro de fórmula
> A conta está certa, mas a aposta por trás dela é fraca.
7. O que dá =LET(preco;50;qtd;4;preco*qtd)?
Resposta: 200
> O último pedaço é a conta, com os nomes já definidos.
8. Qual é a vantagem de criar uma função com LAMBDA?
- [ ] Ela roda mais rápido que uma macro
- [ ] Ela funciona em qualquer versão do Excel, mesmo nas mais antigas
- [x] A regra fica num lugar só e pode ser usada em toda a planilha
> Mudou a regra? Corrija no Gerenciador de Nomes.

## Trilha: Macros e IA no Excel
Descrição: Grave tarefas repetidas, entenda o código por trás delas e use a IA sem engolir erro.

Tudo o que você aprendeu até aqui muda **dados**. Esta trilha muda o seu **trabalho**: em vez de repetir vinte cliques, você aperta um botão. E, em vez de procurar uma fórmula por meia hora, pede a uma IA e confere.

As macros funcionam no **Excel para computador**. A versão na web abre o arquivo, mas não cria nem executa macros.

Antes de começar, crie uma cópia da planilha de treino. Uma macro faz o que você mandou, muito rápido, e **Ctrl + Z não desfaz** o que ela fez.

Ao terminar, você consegue gravar, ler e ajustar uma macro simples, pedir ajuda a uma IA do jeito certo e provar que a resposta dela está correta.

### Tópico: Macro, script ou IA: quem faz o quê
Fontes: https://support.microsoft.com/pt-br/excel/work-with-vba-macros-in-excel-for-the-web, https://support.microsoft.com/pt-br/excel/office-scripts/introduction-to-office-scripts-in-excel, https://www.youtube.com/watch?v=9LKFVa00MtQ

#### Explicação
Antes de automatizar, escolha a ferramenta. Vá descendo a lista e pare na primeira que resolver:
1. **o próprio Excel**: tabela, formatação condicional, tabela dinâmica;
2. **fórmula**: quando o resultado precisa acompanhar os dados;
3. **Power Query**: quando o trabalho é trazer e limpar dados;
4. **macro**: quando o trabalho são **cliques**, sempre os mesmos;
5. **IA**: quando você não sabe **como fazer** um dos anteriores.

A **macro** é uma lista de comandos escrita numa linguagem chamada **VBA**. Você pode gravar os cliques, e o Excel escreve o código.

Os **Scripts do Office** são os primos das macros que funcionam na web, na guia **Automatizar**. Dependem da assinatura e aparecem mais em contas de trabalho ou escola.

A **IA** não substitui nenhum deles. Ela ajuda a escrever a fórmula, a macro ou os passos. Quem roda e responde pelo resultado é você.

#### Exemplo
Fechar o mês, passo a passo:
- trazer a fatura e limpar: **Power Query**;
- somar por categoria: **fórmula**, que já está na aba Contas;
- pintar os gastos altos: **formatação condicional**;
- conferir, gerar o PDF e dar o nome certo: **macro**;
- descobrir como a macro escreve o nome do arquivo: **IA**.

#### Exercício
Escolha a ferramenta mais simples:
1. Destacar em vermelho as contas vencidas.
2. Imprimir quatro abas, sempre com as mesmas margens, toda sexta.
3. Juntar 30 arquivos CSV.
4. Entender uma fórmula enorme que veio de outra pessoa.
5. Somar as vendas de cada vendedor.

Respostas: formatação condicional; macro; Power Query; IA, com conferência; SOMASES ou tabela dinâmica.

> Dica: uma tarefa de dois minutos por mês não merece uma macro de três horas. Automatize o que é **frequente**, **chato** e **sempre igual**.

#### Perguntas
- Quando uma macro é a escolha certa? | Quando o trabalho são cliques, sempre os mesmos
- O Excel na web executa macros? | Não; ele abre o arquivo, mas não cria nem executa
- Qual é o papel da IA nessa lista? | Ajudar a escrever a fórmula, a macro ou os passos

#### Questionário
1. Você quer que o total mude na hora quando um valor for corrigido. O que usa?
- [x] Uma fórmula
- [ ] Uma macro
- [ ] Uma IA
> A fórmula se refaz sozinha; a macro só age quando é chamada.
2. Qual tarefa combina com macro?
- [ ] Limpar e juntar os arquivos CSV que chegam todos os meses
- [ ] Somar uma coluna
- [x] Repetir vinte cliques para montar a mesma impressão
> O Power Query cuida dos dados; a macro, dos cliques.
3. O que são os Scripts do Office?
- [ ] Um tipo de fórmula
- [x] Automações da guia Automatizar, que também rodam na web
- [ ] Macros antigas, que só abrem no Excel instalado no computador
> Eles usam outra linguagem e dependem da assinatura.

### Tópico: Gravar a primeira macro
Fontes: https://support.microsoft.com/pt-br/office/add-ins/show-the-developer-tab, https://support.microsoft.com/pt-br/excel/get-started-with-excel/quick-start-create-a-macro, https://support.microsoft.com/pt-br/excel/automate-tasks-with-the-macro-recorder, https://www.youtube.com/watch?v=UcojEKRV4n0

#### Explicação
Primeiro, faça aparecer a guia **Desenvolvedor**: Arquivo › Opções › **Personalizar Faixa de Opções** e marque Desenvolvedor, à direita. É uma vez só.

Para gravar:
1. **Desenvolvedor › Gravar Macro**;
2. dê um **nome** sem espaços, começando por letra;
3. em **Armazenar macro em**, deixe Esta pasta de trabalho;
4. escreva na **Descrição** o que ela faz e clique em OK;
5. faça os passos, com calma;
6. **Desenvolvedor › Parar Gravação**.

Para usar: **Alt + F8**, escolha a macro e clique em **Executar**.

O gravador anota **tudo**, até o clique errado. Então ensaie uma vez antes. E anote também o que deve ficar **fora** da gravação, como a seleção das células, se a macro for servir para lugares diferentes.

Se você quer a macro em qualquer arquivo seu, guarde na **Pasta de trabalho pessoal de macros**, que abre escondida junto com o Excel.

#### Exemplo
Crie a aba **Rascunho** e cole nela, **como valores**, a Base inteira (A1:E25). Selecione A1:E1 **antes** de gravar.

Grave a macro **Cabecalho**: Negrito, cor de preenchimento verde-escura, cor da fonte branca e Centralizar. Pare a gravação.

Agora escreva qualquer coisa em G1:H1, selecione as duas células, aperte Alt + F8 e execute. O mesmo visual, em um segundo.

#### Exercício
1. Mostre a guia Desenvolvedor e grave a Cabecalho.
2. Teste em G1:H1.
3. Tente Ctrl + Z. O que acontece?
4. Grave uma segunda macro, **SemCor**, que tira o negrito e o preenchimento da seleção e devolve a letra automática. Teste em G1:H1.

Resultados: o Ctrl + Z não desfaz o que a macro fez. A SemCor serve como o seu desfazer.

> Dica: enquanto grava, o Excel mostra um quadradinho na **barra de status**, embaixo à esquerda. Clicar nele também para a gravação.

#### Perguntas
- Onde se liga a guia Desenvolvedor? | Arquivo › Opções › Personalizar Faixa de Opções
- Qual atalho abre a lista de macros? | Alt + F8
- O Ctrl + Z desfaz uma macro? | Não

#### Questionário
1. O Excel recusou o nome Meu Relatório. Por quê?
- [ ] É comprido demais
- [x] Nome de macro não pode ter espaço
- [ ] Falta a senha
> Use MeuRelatorio ou Meu_Relatorio.
2. Você quer usar a macro em qualquer planilha sua. Onde guarda?
- [x] Na Pasta de trabalho pessoal de macros
- [ ] Nesta pasta de trabalho
- [ ] Numa nova pasta de trabalho
> Ela abre escondida toda vez que o Excel abre.
3. Você errou um clique durante a gravação e corrigiu. O que ficou gravado?
- [ ] Só a versão certa
- [ ] Nada
- [x] O erro e a correção
> O gravador anota tudo. Ensaie antes ou grave de novo.

### Tópico: Salvar, abrir e confiar
Fontes: https://support.microsoft.com/pt-br/excel/save-a-macro, https://support.microsoft.com/pt-br/office/vba/enable-or-disable-macros-in-microsoft-365-files, https://support.microsoft.com/pt-br/excel/change-macro-security-settings-in-excel, https://support.microsoft.com/pt-br/excel/file-formats-that-are-supported-in-excel

#### Explicação
Um arquivo comum, **.xlsx**, não guarda macros. Se você salvar nele, elas somem. Use **Arquivo › Salvar Como** e o tipo **Pasta de Trabalho Habilitada para Macro do Excel (.xlsm)**.

Ao abrir um .xlsm, surge uma barra amarela com **Habilitar Conteúdo**. Pare um segundo antes de clicar. Uma macro pode apagar arquivos, enviar dados e instalar programas. É um dos caminhos preferidos dos vírus.

A regra:
- **foi você que fez**: habilite;
- **veio de alguém conhecido, e você esperava**: confirme com a pessoa por outro meio;
- **veio por e-mail, com pressa** ("fatura vencida", "habilite para ver"): não abra.

Arquivos baixados da internet têm as macros **bloqueadas**, sem botão de habilitar. Se você tem certeza da origem: feche o arquivo, clique nele com o botão direito › **Propriedades**, marque **Desbloquear** e dê OK.

Deixe a configuração no padrão: Desenvolvedor › Segurança de Macro › **Desabilitar macros VBA com notificação**. Nunca escolha habilitar todas.

#### Exemplo
Compare as duas situações:
- a planilha de treino, com a macro Cabecalho: salve como **Treino_Excel.xlsm**, feche e abra. Aparece Habilitar Conteúdo, e você clica, porque a macro é sua;
- um e-mail de "cobrança" com **boleto.xlsm** anexado: boleto de verdade não precisa de macro. Apague.

#### Exercício
1. Salve a cópia da planilha de treino como .xlsm.
2. Salve também como .xlsx, com outro nome. O que o Excel avisa?
3. Abra o .xlsx e aperte Alt + F8. A Cabecalho está lá?
4. No Explorador de Arquivos, compare os ícones dos dois.

Resultados: o Excel avisa que os recursos de VBA não podem ser salvos ali. No .xlsx, a lista está vazia. O ícone do .xlsm tem um sinal de exclamação.

> Dica: ninguém precisa da sua macro para **ler** o relatório. Mande o PDF ou uma cópia em .xlsx, e poupe a pessoa do aviso amarelo.

#### Perguntas
- Qual tipo de arquivo guarda macros? | O .xlsm
- O que fazer com um .xlsm inesperado que pede para habilitar o conteúdo? | Não habilitar e confirmar a origem por outro meio
- Como liberar um arquivo seu bloqueado por ter vindo da internet? | Propriedades do arquivo › Desbloquear

#### Questionário
1. Você gravou três macros, salvou como .xlsx e fechou. O que aconteceu com elas?
- [x] Foram perdidas
- [ ] Ficaram ocultas
- [ ] Foram para a pasta pessoal
> O formato .xlsx não aceita macros.
2. Chegou um e-mail de um banco com uma planilha que só mostra os dados se você habilitar o conteúdo. O que faz?
- [ ] Habilita, porque o remetente é um banco e isso é seguro
- [x] Não habilita e procura o banco pelo canal oficial
- [ ] Abre no computador do trabalho
> Pedir para habilitar macros é um golpe clássico.
3. Qual configuração de segurança é a recomendada para o dia a dia?
- [ ] Habilitar todas as macros
- [ ] Desabilitar sem avisar
- [x] Desabilitar com notificação
> Você é avisado e decide caso a caso.

### Tópico: Relativa ou absoluta: onde a macro age
Fontes: https://support.microsoft.com/pt-br/excel/automate-tasks-with-the-macro-recorder, https://support.microsoft.com/pt-br/excel/run-a-macro-in-excel, https://www.youtube.com/watch?v=kfmZ6YISAW8

#### Explicação
Você gravou com o cursor em G2 e, ao executar em G10, a macro volta para G3. O motivo é o tipo de referência.

O gravador tem dois modos:
- **absoluto** (o normal): anota o **endereço**. "Vá para G3";
- **relativo**: anota o **caminho**. "Desça uma linha".

Para trocar, ligue **Desenvolvedor › Usar Referências Relativas** antes de gravar. O botão fica marcado até você desligar.

Quando usar cada um:
- a macro mexe **sempre no mesmo lugar**, como limpar B1:B3 do Simulador: absoluto;
- a macro age **onde o cursor está**, como preencher uma linha e passar para a próxima: relativo.

É a mesma ideia do cifrão nas fórmulas: `$G$3` fica, `G3` anda.

#### Exemplo
Na aba Rascunho, clique em G2.

**Teste 1**, modo normal: grave **MarcaFixa**, digite OK, aperte Enter e pare. Clique em G10 e execute. O OK entra em G10, mas o cursor pula para **G3**.

**Teste 2**: ligue Usar Referências Relativas, clique em G2 e grave **Marca**, com os mesmos passos. Clique em G10 e execute. O OK entra em G10 e o cursor vai para **G11**. Execute de novo: G11, G12...

#### Exercício
1. Faça os dois testes.
2. Desligue as referências relativas e grave **LimparMarcas**: selecione G1:H30 e aperte Delete. Teste.
3. Diga qual modo usaria para: formatar sempre a linha 1; copiar a linha atual para baixo; apagar as entradas de um formulário; numerar as próximas cinco células.

Respostas do passo 3: absoluto, relativo, absoluto, relativo.

> Dica: a macro está agindo no lugar errado? Antes de mexer no código, grave de novo no outro modo. Resolve na maioria das vezes.

#### Perguntas
- O que o modo absoluto grava? | O endereço exato da célula
- O que o modo relativo grava? | O caminho a partir de onde o cursor está
- Onde se troca o modo? | Desenvolvedor › Usar Referências Relativas

#### Questionário
1. Uma macro deve preencher a linha em que o cursor estiver. Como você grava?
- [ ] No modo absoluto
- [x] Com referências relativas
- [ ] Tanto faz
> Ela precisa partir do cursor, e não de um endereço fixo.
2. Uma macro que limpa B1:B3 está limpando outro lugar. O que é mais provável?
- [ ] O arquivo está em .xlsx
- [ ] Falta o atalho
- [x] Foi gravada com referências relativas
> Para mexer sempre nas mesmas células, use o modo absoluto.
3. Qual comparação está certa?
- [x] Absoluto é como $G$3, e relativo é como G3
- [ ] Absoluto é como G3, e relativo é como $G$3
- [ ] Os dois são como $G$3
> O cifrão trava o endereço, como o modo absoluto.

### Tópico: Ler e mudar o código
Fontes: https://support.microsoft.com/pt-br/excel/edit-a-macro, https://support.microsoft.com/pt-br/office/vba/find-help-on-using-the-visual-basic-editor, https://www.youtube.com/watch?v=ZFdrlOlFE6Q

#### Explicação
**Alt + F11** abre o editor. À esquerda fica a lista de arquivos; a sua macro está em **Módulos › Módulo1**. O código parece estranho, mas dá para ler:
- `Sub Nome()` e `End Sub`: começo e fim da macro;
- uma linha por comando, de cima para baixo;
- o **apóstrofo** (`'`) inicia um comentário, que o Excel ignora;
- o **ponto** quer dizer "de": `ActiveCell.Value` é o valor **da** célula ativa.

O código é sempre em **inglês**, mesmo no Excel em português, e os decimais usam ponto: `0.5`.

Para entender uma macro, clique dentro dela e aperte **F8**. Cada toque executa uma linha, pintada de amarelo. Ponha o editor e a planilha lado a lado, e veja o que cada linha faz.

Quando dá erro, uma janela mostra o motivo. Clique em **Depurar**: a linha com problema fica amarela. Corrija e use o quadrado azul, **Redefinir**, para parar. O erro 9 quase sempre é um **nome de aba** escrito diferente.

#### Exemplo
Grave uma macro que põe a data de hoje com **Ctrl + ;** e desce uma linha. No código, aparece uma data **fixa**, como `"12/24/2026"`: amanhã, ela continuaria carimbando hoje.

Troque pela palavra `Date`, que é a data do dia. A macro limpa fica assim:
```
Sub Carimbo()
  ' data de hoje e desce uma
  ActiveCell.Value = Date
  ActiveCell.Offset(1, 0).Select
End Sub
```
`Offset(1, 0)` quer dizer uma linha para baixo e nenhuma coluna para o lado.

#### Exercício
1. No Módulo1, embaixo da última macro, digite a Carimbo.
2. Teste com F8, linha por linha, a partir de G2 da aba Rascunho.
3. Mude para o cursor ir uma coluna para o **lado**, em vez de descer.
4. Mude `Date` para `Now`. O que aparece?
5. Troque `ActiveCell` por `ActiveCel` numa linha e execute. Leia o erro, corrija e redefina.

Resultados: no passo 3, `Offset(0, 1)`. No passo 4, data e hora. No passo 5, a janela diz que o objeto é obrigatório, e a linha fica amarela.

> Dica: antes de mudar uma macro que funciona, copie-a inteira para baixo com outro nome, como Carimbo2. Se estragar, a antiga está salva.

#### Perguntas
- Qual atalho abre o editor de macros? | Alt + F11
- O que faz o F8 no editor? | Executa a macro uma linha por vez
- Por que uma data gravada com Ctrl + ; é um problema? | Porque fica fixa no código; use Date

#### Questionário
1. O que faz ActiveCell.Offset(2, 0).Select?
- [ ] Apaga duas linhas
- [ ] Vai duas colunas para a direita
- [x] Desce o cursor duas linhas
> O primeiro número é de linhas e o segundo, de colunas.
2. A macro parou com o erro 9 na linha Worksheets("Resumo").Select. O que verificar?
- [x] Se existe uma aba com exatamente esse nome
- [ ] Se a célula A1 da aba Resumo está vazia ou oculta
- [ ] Se o arquivo está em PDF
> Um espaço a mais no nome da aba já causa o erro.
3. Para que serve o apóstrofo no começo de uma linha do código?
- [ ] Para repetir a linha
- [x] Para marcar um comentário, que não é executado
- [ ] Para transformar em texto o número que vem depois
> Use para explicar o que a macro faz ou para desligar uma linha num teste.

### Tópico: Um botão, um atalho
Fontes: https://support.microsoft.com/pt-br/excel/assign-a-macro-to-a-button, https://support.microsoft.com/pt-br/excel/assign-a-macro-to-a-form-or-a-control-button, https://support.microsoft.com/pt-br/excel/run-a-macro-in-excel, https://www.youtube.com/watch?v=bMg8e9tQUl4

#### Explicação
Alt + F8 serve para você. Para outra pessoa, ponha um **botão**:
1. **Inserir › Formas** e desenhe um retângulo;
2. escreva nele o que faz, com um verbo: "Limpar", "Gerar PDF";
3. clique com o botão direito › **Atribuir Macro** e escolha.

Depois disso, clicar na forma executa. Para mover ou editar, segure **Ctrl** ao clicar.

Há também o botão de **Desenvolvedor › Inserir › Botão**, em Controles de Formulário. Funciona igual, com visual mais antigo.

Para um **atalho de teclado**: Alt + F8, selecione a macro › **Opções**. Use **Ctrl + Shift + letra**. Cuidado com o Ctrl + letra sozinho: se você escolher Ctrl + C, a macro toma o lugar do Copiar enquanto o arquivo estiver aberto.

Um botão que apaga ou envia algo deve **perguntar antes**.

#### Exemplo
No Simulador, uma macro que devolve os valores iniciais, com uma pergunta:
```
Sub Recomecar()
  Dim r As Long
  r = MsgBox("Limpar tudo?", _
    vbYesNo)
  If r = vbNo Then Exit Sub
  With Worksheets("Simulador")
    .Range("B1") = "Alimentação"
    .Range("B2") = 0.15
    .Range("B3") = 12
  End With
End Sub
```
O sublinhado no fim de uma linha avisa que o comando **continua** na de baixo. Precisa de um espaço antes dele.

#### Exercício
1. Digite a Recomecar no Módulo1.
2. Desenhe uma forma no Simulador com o texto **Recomeçar** e ligue à macro.
3. Mude as três entradas, clique no botão e responda **Não**. Depois, clique de novo e responda **Sim**.
4. Dê à Cabecalho o atalho **Ctrl + Shift + H** e teste na aba Rascunho.

Resultados: com Não, nada muda. Com Sim, voltam Alimentação, 15% e 12, e a frase do simulador volta a mostrar 948,36.

> Dica: numa aba protegida, a macro também esbarra na proteção. Deixe desbloqueadas as células que ela muda.

#### Perguntas
- Como ligar uma forma a uma macro? | Botão direito › Atribuir Macro
- Por que evitar um atalho como Ctrl + C para uma macro? | Porque ela toma o lugar do Copiar
- O que um botão que apaga dados deve fazer primeiro? | Perguntar se a pessoa tem certeza

#### Questionário
1. Você quer mudar o texto de uma forma que já tem macro, mas clicar executa. O que faz?
- [ ] Apaga a macro
- [ ] Salva como .xlsx
- [x] Clica segurando Ctrl
> Com o Ctrl, a forma é selecionada sem executar.
2. Qual é o melhor texto para um botão?
- [ ] Macro1
- [x] Gerar PDF
- [ ] Clique aqui
> Um verbo diz o que vai acontecer.
3. O que faz If r = vbNo Then Exit Sub?
- [x] Encerra a macro se a pessoa responder Não
- [ ] Apaga a resposta
- [ ] Repete a pergunta até a pessoa responder Sim
> As linhas de baixo não chegam a ser executadas.

### Tópico: Decidir e repetir
Fontes: https://support.microsoft.com/pt-br/excel/edit-a-macro, https://support.microsoft.com/pt-br/excel/automate-tasks-with-the-macro-recorder, https://www.youtube.com/watch?v=HlkJpM4x74c

#### Explicação
O gravador anota cliques, mas não sabe **pensar** nem **repetir**. Duas estruturas resolvem isso, e só se escrevem à mão.

**Decidir**, com If:
```
If valor > 300 Then
  ' faz isto
Else
  ' faz aquilo
End If
```

**Repetir**, com For Each. Leia como "para cada célula da seleção":
```
For Each c In Selection
  ' faz algo com c
Next c
```

Para guardar um número ou uma célula no caminho, você cria uma **variável**, com `Dim`. É uma caixa com nome: `Dim n As Long` guarda um número inteiro.

`MsgBox` mostra uma janelinha com um texto. Use no fim, para dizer o que foi feito.

Todo If com várias linhas pede um **End If**, e todo For Each pede um **Next**. Recue as linhas de dentro com espaços: fica fácil ver o que falta fechar.

#### Exemplo
A macro abaixo pinta os valores acima de 300 e conta quantos foram:
```
Sub PintarAltos()
 Dim c As Range
 Dim n As Long
 For Each c In Selection
   If IsNumeric(c.Value) Then
     If c.Value > 300 Then
       c.Interior.Color = vbYellow
       n = n + 1
     End If
   End If
 Next c
 MsgBox n & " gastos altos"
End Sub
```
Na aba Rascunho, selecione **D2:D25** e execute: **6 gastos altos**. O `IsNumeric` pula os textos, que dariam erro na comparação.

#### Exercício
1. Digite, teste com F8 nas primeiras voltas e depois execute até o fim com **F5**.
2. Mude o limite para **400** e execute de novo. Quantos são? Por que ainda há 6 células pintadas?
3. Acrescente um **Else** que tire a cor das outras: `c.Interior.Pattern = xlNone`.
4. A formatação condicional faria a mesma pintura. Quando a macro seria melhor?

Resultados: 4 gastos. As duas de 320,00 e 330,00 continuam pintadas da vez anterior, porque a macro só pinta, não limpa. No passo 4: quando, além de pintar, for preciso contar, copiar ou gerar algo.

> Dica: não selecione a coluna D inteira. São mais de um milhão de células, e a macro passa por todas. Se ela não parar, aperte **Esc**.

#### Perguntas
- Qual estrutura repete algo para cada célula? | For Each, fechado com Next
- O que é uma variável? | Uma caixa com nome que guarda um valor durante a macro
- O que faz o MsgBox? | Mostra uma janelinha com um texto

#### Questionário
1. O editor avisa que há um For sem Next. O que faltou?
- [x] Fechar a repetição
- [ ] Salvar o arquivo
- [ ] Selecionar células
> Todo For Each termina com Next.
2. Na macro PintarAltos, para que serve n = n + 1?
- [ ] Para passar à próxima célula da coluna escolhida
- [ ] Para somar os valores
- [x] Para contar quantas células foram pintadas
> A caixa n recebe um a mais a cada acerto.
3. Uma macro de contar já rodou uma vez com limite 300 e agora roda com 400. As células antigas seguem amarelas. Como evitar?
- [ ] Usar Ctrl + Z
- [x] Incluir um Else que tire a cor
- [ ] Trocar a cor para verde
> A macro só faz o que está escrito, e limpar não estava.

### Tópico: Pedir fórmulas a uma IA
Fontes: https://support.microsoft.com/pt-br/excel/copilot/copilot-in-excel-tips, https://www.hashtagtreinamentos.com/chatgpt-no-excel, https://www.hashtagtreinamentos.com/macros-no-excel-com-chatgpt-excel, https://www.youtube.com/watch?v=QKYWiEnjeno

#### Explicação
Um assistente de IA, como ChatGPT, Claude, Copilot ou Gemini, escreve fórmulas, macros e passos do Power Query. A qualidade da resposta depende do **pedido**. Um bom pedido tem cinco partes:
1. **o ambiente**: "Excel do Microsoft 365, em português, com ponto e vírgula";
2. **os dados**: nome da tabela e das colunas, com o tipo de cada uma;
3. **um exemplo**: duas ou três linhas inventadas;
4. **o resultado que você espera** para esse exemplo;
5. **os limites**: "sem macro", "que funcione no Excel 2019".

Sem a primeira parte, é comum vir a fórmula em **inglês, com vírgulas**, que o seu Excel recusa. Peça a versão em português.

Quando der errado, não recomece. Cole a fórmula, diga o que apareceu e o que você esperava. E peça para **explicar**: "explique cada parte em uma linha".

A IA também serve para **ler**: cole uma fórmula enorme que veio de outra pessoa e peça a tradução.

#### Exemplo
Um pedido pronto para adaptar:
```
Uso Excel do Microsoft 365 em
português (separador ;).
Tabela tbGastos, com as colunas
Data (data), Categoria (texto)
e Valor (número).

Quero o total de uma categoria
num mês. A categoria está em B1
e o primeiro dia do mês, em B2.

Exemplo: Lazer em dezembro de
2026 deve dar 260,00.
Sem macro. Explique cada parte.
```
Uma boa resposta usa SOMASES com três condições: categoria igual a B1, data maior ou igual a B2 e data menor ou igual a `FIMMÊS(B2;0)`.

#### Exercício
1. Faça esse pedido a uma IA e teste a fórmula com Lazer e 01/12/2026.
2. Repita o pedido só com a frase "fórmula para somar gastos por mês". Compare as duas respostas.
3. Cole a fórmula LET do gasto médio e peça uma explicação em cinco linhas. Ela acertou?
4. Traduza para o seu Excel: `=SUMIFS(tbGastos[Valor],tbGastos[Categoria],"Lazer")`.

Resultados: no passo 1, tem que dar 260,00. No passo 4, `=SOMASES(tbGastos[Valor];tbGastos[Categoria];"Lazer")`, que dá 398,00.

> Dica: guarde o seu pedido padrão numa nota, com as partes 1 e 2 já escritas. Você só troca a pergunta.

#### Perguntas
- Quais são as partes de um bom pedido de fórmula? | Ambiente, dados, exemplo, resultado esperado e limites
- Por que dizer que o Excel está em português? | Para não receber a fórmula em inglês, com vírgulas
- O que fazer quando a fórmula da IA dá erro? | Mostrar o erro, dizer o que esperava e pedir a correção

#### Questionário
1. A IA respondeu =VLOOKUP(A2,B:C,2,FALSE), e o seu Excel recusou. Qual é o motivo?
- [ ] A função não existe mais
- [x] Está em inglês e com vírgulas
- [ ] Falta uma macro
> Em português: PROCV, ponto e vírgula e FALSO.
2. Qual pedido tende a dar a melhor resposta?
- [x] Tabela tbVendas, colunas Data, Loja e Total; quero o total por loja em maio; para a loja Sul espero 1.200
- [ ] Me ajuda com uma planilha de vendas: ela tem várias colunas, e eu queria um jeito bom de somar tudo, pode ser?
- [ ] Qual é a melhor fórmula do Excel?
> Ele diz os dados, a pergunta e como conferir.
3. Para que serve dar o resultado esperado no pedido?
- [ ] Para a resposta vir mais curta e sem explicação
- [ ] Para a IA copiar o número
- [x] Para ter como conferir se a fórmula está certa
> Sem um caso conhecido, você não sabe se acertou.

### Tópico: Copilot dentro do Excel
Fontes: https://support.microsoft.com/pt-br/excel/copilot/get-started-with-copilot-in-excel, https://support.microsoft.com/pt-br/excel/copilot/frequently-asked-questions-about-copilot-in-excel, https://support.microsoft.com/pt-br/excel/functions/copilot-function, https://www.hashtagtreinamentos.com/copilot-no-excel

#### Explicação
O **Copilot** é a IA da Microsoft dentro do Excel. A diferença para um assistente comum é que ele **vê a planilha** e pode **mexer nela**: cria tabelas, fórmulas, gráficos e tabelas dinâmicas.

O botão fica no **canto inferior direito**. Ele aparece em algumas assinaturas do Microsoft 365. Se você não vê o botão, o plano pode não incluir.

São três modos:
- **editar**: ele muda a planilha direto. É o modo que abre primeiro;
- **planejar**: ele mostra o plano antes de mexer;
- **conversar**: ele só responde, sem mudar nada.

Comece pelo **planejar**. Leia o plano, corrija e só então deixe fazer.

Antes de pedir uma edição, salve uma cópia. Depois, veja o que mudou em **Rever edições**, se aparecer no seu, ou volte pelo **Histórico de Versões**.

A própria Microsoft avisa: o resultado pode ter erro e não deve ser a base de decisões em finanças, saúde ou direito sem conferência. E ela muda esses recursos com frequência. A função **=COPILOT()**, que rodava dentro da célula, foi testada e **desligada em setembro de 2026**. Se um vídeo antigo ensina a usá-la, pule essa parte.

#### Exemplo
Pedidos que funcionam bem com a tbGastos:
- "Na tabela tbGastos, qual categoria mais cresceu de outubro a dezembro? Mostre os números."
- "Crie numa aba nova uma tabela dinâmica com o total de tbGastos por categoria e mês."
- "Explique a fórmula da célula B3 da aba Contas."

Repare que todos dizem **onde** estão os dados e **onde** pôr o resultado.

#### Exercício
Com Copilot:
1. Faça os três pedidos, o segundo no modo planejar.
2. Confira a resposta do primeiro com a tabela da aba Gráficos.

Sem Copilot:
3. Responda você: qual categoria mais cresceu, em reais?
4. Escreva como pediria um gráfico dos três meses, dizendo onde estão os dados e onde pôr o gráfico.

Resultado: Alimentação, de 360,60 para 740,00, ou 379,40 a mais. Se a IA disser Lazer, veja o critério: em porcentagem, o Lazer cresceu mais (de 90,00 para 260,00, quase o triplo), e a Saúde nem tem conta, porque saiu do zero.

> Dica: "cresceu mais" em reais ou em porcentagem? A pergunta vaga aceita as duas respostas. Diga a medida no pedido.

#### Perguntas
- O que o Copilot do Excel faz que um chat comum não faz? | Vê a planilha e pode mexer nela
- Qual modo mostra o plano antes de mudar a planilha? | O modo planejar
- O que houve com a função =COPILOT()? | Foi desligada em setembro de 2026

#### Questionário
1. Você quer uma opinião sobre a planilha, sem risco de mudança. Qual modo usa?
- [ ] Editar
- [x] Conversar
- [ ] Nenhum, ele sempre muda algo
> Nesse modo, a resposta fica só na conversa.
2. O Copilot mudou várias abas, e o resultado ficou ruim. Qual é o melhor caminho?
- [x] Voltar pelo Histórico de Versões ou pela cópia
- [ ] Pedir para ele lembrar como era e desfazer tudo
- [ ] Refazer tudo à mão
> Por isso a cópia vem antes do pedido.
3. O botão do Copilot não aparece no seu Excel. O que é mais provável?
- [ ] A planilha tem dados demais
- [ ] Falta uma macro
- [x] A sua assinatura não inclui o recurso
> A disponibilidade depende do plano e, no trabalho, das regras da empresa.

### Tópico: Conferir antes de confiar
Fontes: https://support.microsoft.com/pt-br/excel/copilot/frequently-asked-questions-about-copilot-in-excel, https://support.microsoft.com/pt-br/excel/how-to-avoid-broken-formulas-in-excel, https://www.youtube.com/watch?v=HRwWG7UBDXA

#### Explicação
A IA erra **com confiança**. A fórmula vem bonita, explicada, sem aviso nenhum, e às vezes soma a coisa errada. Um erro que aparece, como #NOME?, é fácil. O perigoso é o **número plausível**.

Cinco conferências, em dois minutos:
1. **o total bate?** Some as partes e compare com um número que você já conhece;
2. **um caso à mão**: escolha uma linha e refaça a conta;
3. **as beiradas**: primeiro e último dia do mês, zero, vazio, categoria que não existe;
4. **a pergunta certa**: ela respondeu o que você perguntou ou algo parecido?
5. **você entendeu?** Se não consegue explicar a fórmula, não use ainda.

Peça sempre a **fórmula**, e não o número pronto. Fórmula se confere e se atualiza. Um número escrito numa conversa, não.

E a **privacidade**: não cole nome, CPF, telefone, saúde ou salário de ninguém. Para a fórmula sair certa, bastam os títulos das colunas e duas linhas **inventadas**. No trabalho, siga a regra da empresa.

#### Exemplo
Duas respostas de IA para a tbGastos, as duas erradas:

**"Quanto foi em dezembro?"** A fórmula veio com data `">01/12/2026"` e `"<=31/12/2026"`. O resultado é **2.190,00**. O certo é 2.600,00. Faltou o supermercado do **dia 1º**, de 410,00: era `">="`.

**"Qual é a média por mês?"** Veio `=MÉDIA(tbGastos[Valor])`, que dá **292,00**. Isso é a média por **gasto**. Por mês, são 7.008,00 dividido por 3: **2.336,00**.

Nenhuma das duas mostrou erro.

#### Exercício
1. Escreva as duas fórmulas erradas e veja os números.
2. Corrija e confira com a tbMeses.
3. Qual das cinco conferências pega cada erro?
4. Uma IA sugere `=SOMASES(tbGastos[Valor];tbGastos[Categoria];"Alimentacao")`. Qual será o resultado, e por quê?
5. Você quer ajuda com uma lista de pacientes. O que pode mandar?

Resultados: no passo 3, a primeira cai na conferência do total e na das beiradas; a segunda, na da pergunta certa. No passo 4, 0, porque faltam o cedilha e o til de Alimentação. No passo 5, só os títulos das colunas e linhas inventadas.

> Dica: tenha uma "pergunta de bolso", cuja resposta você já sabe. Aqui, é o total de 7.008,00. Se a IA errar essa, o resto nem se olha.

#### Perguntas
- Qual é o erro mais perigoso de uma IA? | O número plausível, que não mostra aviso
- O que pedir à IA: o número ou a fórmula? | A fórmula, que dá para conferir e atualizar
- O que não se deve colar numa conversa com IA? | Dados pessoais, como nome, CPF, saúde e salário

#### Questionário
1. A IA diz que a média mensal é 292,00, mas os três meses passam de 2.000,00. O que houve?
- [ ] O Excel arredondou os três meses antes da conta
- [x] Ela calculou a média por gasto, e não por mês
- [ ] Faltou um mês
> A conta está certa para outra pergunta.
2. Qual teste pega um erro de maior que no lugar de maior ou igual?
- [ ] Conferir a cor da célula
- [ ] Trocar a categoria e ver se o total muda junto
- [x] Testar um registro no primeiro dia do período
> É nas beiradas que esses erros aparecem.
3. Você precisa de uma fórmula para uma folha de pagamento. O que envia à IA?
- [x] Os títulos das colunas e duas linhas inventadas
- [ ] A planilha inteira, para a IA entender o contexto
- [ ] Só os salários, sem os nomes
> A estrutura basta para escrever a fórmula.

### Tópico: Tudo junto: fechar o mês com um clique
Fontes: https://support.microsoft.com/pt-br/excel/assign-a-macro-to-a-button, https://support.microsoft.com/pt-br/office/vba/enable-or-disable-macros-in-microsoft-365-files, https://www.hashtagtreinamentos.com/como-fazer-macro-no-excel, https://www.youtube.com/watch?v=GRn7FZM3bEw

#### Explicação
Aqui entram as duas metades da trilha: a IA ajuda a **escrever**, e você **lê, testa e decide**. O roteiro para qualquer automação:
1. **escreva os passos** em português, como se ensinasse a alguém;
2. **grave** o que der para gravar;
3. **peça** à IA o que falta, com nomes exatos de abas e células;
4. **leia** linha por linha. O que não entendeu, pergunte;
5. **teste** com F8, numa cópia;
6. **ponha um botão**, com uma conferência antes.

Antes de executar o código de outra pessoa ou de uma IA, procure por comandos que mexem **fora** da planilha: `Kill` apaga arquivos, `Shell` abre programas, e endereços de internet enviam ou baixam coisas. Sem um bom motivo, não execute.

E a macro deve **parar sozinha** quando algo está errado. É melhor não gerar o PDF do que gerar com o total errado.

#### Exemplo
Os passos: se a conferência do painel não diz Confere, avisar e parar. Senão, salvar o Painel em PDF na pasta Downloads, com o mês no nome.
```
Sub FecharMes()
  Dim p As Worksheet
  Dim mes As String
  Dim arq As String
  Set p = Worksheets("Painel")

  If Worksheets("Contas") _
    .Range("B11").Value _
    <> "Confere" Then
    MsgBox "Confira os totais"
    Exit Sub
  End If

  mes = Format( _
    p.Range("C3").Value, _
    "yyyy-mm")
  arq = Environ("USERPROFILE") _
    & "\Downloads\Painel-" _
    & mes & ".pdf"

  p.ExportAsFixedFormat _
    Type:=xlTypePDF, _
    Filename:=arq
  MsgBox "Salvo em " & arq
End Sub
```
Com o seletor em dez/26, nasce o arquivo **Painel-2026-12.pdf**.

#### Exercício
1. Leia o código e diga, em voz alta, o que cada bloco faz.
2. Digite no Módulo1 e teste com F8.
3. Na Base, acrescente 04/01/2027 | Supermercado | Alimentação | 380,00 | Cartão e execute. O que aparece? Depois, exclua a linha.
4. Ponha um botão **Gerar PDF** no Painel.
5. Peça a uma IA para incluir a data de hoje no fim do nome do arquivo. Leia a mudança antes de aceitar.

Resultados: no passo 3, "Confira os totais", e nenhum PDF, porque janeiro não está na tbMeses. No passo 5, uma boa resposta mexe só na linha do nome, com algo como `Format(Date, "yyyy-mm-dd")`.

> Dica: se o PDF daquele mês estiver **aberto**, a macro dá erro, porque o Windows não deixa substituir. Feche o PDF e execute de novo.

#### Perguntas
- O que fazer antes de executar um código escrito por uma IA? | Ler linha por linha e testar numa cópia
- Quais comandos merecem desconfiança numa macro? | Os que mexem fora da planilha, como Kill e Shell
- O que uma boa macro faz quando a conferência falha? | Avisa e para

#### Questionário
1. A IA mandou uma macro de 60 linhas, e você entendeu metade. O que faz?
- [ ] Executa no arquivo original e confere se o resultado bate
- [x] Pede a explicação da outra metade e testa numa cópia
- [ ] Apaga as linhas que não entendeu
> Você responde pelo que executa.
2. Por que a FecharMes testa a célula B11 antes de gerar o PDF?
- [ ] Para o arquivo PDF ficar menor e mais fácil de enviar
- [ ] Porque o PDF exige isso
- [x] Para não entregar um painel com o total errado
> A conferência existe para impedir a entrega, e não só para enfeitar.
3. No código, o que faz Exit Sub?
- [x] Encerra a macro naquele ponto
- [ ] Fecha o Excel
- [ ] Salva o arquivo
> Nada do que vem depois é executado.

# Prova: Macros e IA no Excel
1. Qual tarefa é a melhor candidata a macro?
- [ ] Somar valores por categoria
- [x] Repetir os mesmos vinte cliques toda semana
- [ ] Limpar e juntar os arquivos que chegam todo mês
> Somar é com fórmula, e limpar é com Power Query.
2. Por que a macro sumiu depois de salvar e reabrir o arquivo?
- [x] O arquivo foi salvo como .xlsx
- [ ] O nome tinha acento
- [ ] Faltou o botão
> Só formatos como o .xlsm guardam macros.
3. Chegou um .xlsm que você não esperava, pedindo para habilitar o conteúdo. O que faz?
- [ ] Habilita só para ver o que é e fecha logo em seguida
- [ ] Encaminha para um amigo testar
- [x] Não habilita e confirma a origem por outro meio
> Macros são um caminho comum para vírus.
4. A macro precisa agir na linha em que o cursor estiver. O que liga antes de gravar?
Resposta: Usar Referências Relativas
> Assim ela anota o caminho, e não o endereço.
5. O que o F8 faz no editor de macros?
- [ ] Apaga a macro
- [x] Executa uma linha por vez
- [ ] Salva o código
> É o melhor jeito de entender e de achar um erro.
6. Uma IA mandou a fórmula com SUMIFS e vírgulas. O que fazer?
- [ ] Trocar o Excel para inglês
- [ ] Trocar só as vírgulas e manter o nome SUMIFS como está
- [x] Pedir a versão em português, com ponto e vírgula
> O nome é SOMASES, e o separador muda.
7. A fórmula da IA deu um número razoável, sem erro. Qual é o próximo passo?
- [ ] Entregar o relatório, já que o Excel não mostrou nenhum erro
- [x] Conferir com um total conhecido e testar as beiradas
- [ ] Arredondar o resultado
> O erro sem aviso é o mais perigoso.
8. O que mandar a uma IA para pedir ajuda com uma planilha de clientes?
- [x] Os títulos das colunas e linhas inventadas
- [ ] A lista completa, para ela entender melhor
- [ ] Os nomes, sem os telefones
> A estrutura basta, e os dados das pessoas ficam com você.

# Projeto: Painel de gastos do zero
Você tem a planilha de treino pronta, feita com ajuda, passo a passo. Agora é a sua vez de montar uma, **sozinho e do zero**, num arquivo novo.

**O problema:** alguém da sua casa quer saber, todo mês, quanto foi gasto, em quê, e se dá para juntar dinheiro até o fim do ano. Essa pessoa não usa Excel. Ela vai abrir o painel, escolher o mês e entender em cinco segundos.

**Os dados:** três meses de gastos, com pelo menos 30 linhas. Podem ser os seus ou inventados. Se forem os seus, guarde o arquivo só com você.

**As regras:**
- nada de copiar abas da planilha de treino. Consultar as aulas pode;
- pelo menos um dos meses entra por arquivo CSV, com Power Query;
- nenhum total digitado à mão;
- uma célula de conferência, à vista.

**Como saber se ficou bom:** troque um valor da lista e atualize. Tudo o que depende dele muda? Mostre o painel a alguém, sem explicar nada, e pergunte o que a pessoa entendeu.

Vá por partes, uma entrega por dia. No fim, guarde uma cópia com a lista vazia: é o seu modelo para o ano que vem.
- [ ] A lista: uma tabela com nome, uma linha por gasto, categorias por lista suspensa e pelo menos 30 gastos de três meses
- [ ] A entrada automática: uma consulta do Power Query que limpa um CSV e junta com o resto ao atualizar
- [ ] As contas: total do mês, mês anterior, variação, total por categoria e a célula de conferência dizendo Confere
- [ ] O painel: seletor de mês, três números grandes, dois gráficos e uma frase com a conclusão, tudo numa tela
- [ ] A simulação: quanto cortar, e em qual categoria, para chegar a uma meta em 12 meses
- [ ] A entrega: painel protegido, PDF de uma página e uma mensagem que começa pela conclusão

# Materiais
- [Sobre o Power Query](https://support.microsoft.com/pt-br/excel/about-power-query-in-excel) | doc | Oficial: o que é e as quatro fases.
- [Ajuda do Power Query para Excel](https://support.microsoft.com/pt-br/excel/power-query-for-excel-help) | doc | Oficial: o índice de tudo sobre o assunto.
- [Criar, carregar e editar uma consulta](https://support.microsoft.com/pt-br/excel/create-load-or-edit-a-query-in-excel-power-query) | doc | Oficial: do primeiro clique ao resultado na aba.
- [Importar de uma tabela do Excel](https://support.microsoft.com/pt-br/excel/get-started/import-from-an-excel-table) | doc | Oficial: o começo mais simples.
- [Examinar as etapas aplicadas](https://support.microsoft.com/pt-br/excel/get-started/review-the-applied-steps) | doc | Oficial: ler e arrumar a receita.
- [Gerenciar consultas](https://support.microsoft.com/pt-br/excel/manage-queries-power-query) | doc | Oficial: renomear, duplicar, referenciar e agrupar.
- [Importar texto e CSV](https://support.microsoft.com/pt-br/excel/get-started/import-or-export-text-txt-or-csv-files) | doc | Oficial: abrir com o Power Query e exportar.
- [Filtrar no Power Query](https://support.microsoft.com/pt-br/excel/filter-data-power-query) | doc | Oficial: tirar linhas do alto, do fim e em branco.
- [Promover a linha de cabeçalho](https://support.microsoft.com/pt-br/excel/promote-or-demote-rows-and-column-headers-power-query) | doc | Oficial: a primeira linha vira título.
- [Tipos de dados no Power Query](https://support.microsoft.com/pt-br/excel/add-or-change-data-types-power-query) | doc | Oficial: a lista de tipos e como trocar.
- [Localidade dos dados](https://support.microsoft.com/pt-br/excel/set-a-locale-or-region-for-data-power-query) | doc | Oficial: datas e números de outros países.
- [Linhas com erro](https://support.microsoft.com/pt-br/excel/remove-or-keep-rows-with-errors-power-query) | doc | Oficial: ver, manter ou remover.
- [Substituir valores](https://support.microsoft.com/pt-br/excel/replace-values-power-query) | doc | Oficial: trocar textos e números na coluna toda.
- [Duplicatas no Power Query](https://support.microsoft.com/pt-br/excel/keep-or-remove-duplicate-rows-power-query) | doc | Oficial: manter para ver ou remover.
- [Dividir uma coluna de texto](https://support.microsoft.com/pt-br/excel/split-a-column-of-text-power-query) | doc | Oficial: por sinal, por tamanho e por posição.
- [Mesclar colunas](https://support.microsoft.com/pt-br/excel/merge-columns-power-query) | doc | Oficial: juntar textos numa coluna.
- [Coluna condicional](https://support.microsoft.com/pt-br/excel/add-a-conditional-column-power-query) | doc | Oficial: o SE do Power Query.
- [Coluna a partir de um exemplo](https://support.microsoft.com/pt-br/excel/get-started/create-a-column-from-an-example) | doc | Oficial: digite o resultado, e ele acha a regra.
- [Transformar colunas em linhas](https://support.microsoft.com/pt-br/excel/unpivot-columns-power-query) | doc | Oficial: deitar uma tabela cruzada.
- [Coluna dinâmica](https://support.microsoft.com/pt-br/excel/pivot-columns-power-query) | doc | Oficial: o caminho de volta, de linhas para colunas.
- [Mesclar consultas](https://support.microsoft.com/pt-br/excel/merge-queries-power-query) | doc | Oficial: os tipos de junção, um por um.
- [Unir tabelas, passo a passo](https://support.microsoft.com/pt-br/excel/get-started/merge-queries-and-join-tables) | doc | Oficial: um exemplo curto de mesclagem.
- [Acrescentar consultas](https://support.microsoft.com/pt-br/excel/append-queries-power-query) | doc | Oficial: empilhar tabelas com as mesmas colunas.
- [Importar uma pasta de arquivos](https://support.microsoft.com/pt-br/excel/import-data-from-a-folder-with-multiple-files-power-query) | doc | Oficial: vários arquivos numa lista só.
- [Agrupar linhas](https://support.microsoft.com/pt-br/excel/group-rows-of-data-power-query) | doc | Oficial: somar e contar por grupo.
- [Combinar várias fontes](https://support.microsoft.com/pt-br/excel/learn-to-combine-multiple-data-sources-power-query) | doc | Oficial: um tutorial completo, do começo ao fim.
- [Atualizar uma conexão](https://support.microsoft.com/pt-br/excel/refresh-an-external-data-connection-in-excel) | doc | Oficial: à mão, ao abrir e de tempos em tempos.
- [Teste de hipóteses](https://support.microsoft.com/pt-br/excel/introduction-to-what-if-analysis) | doc | Oficial: Cenários, Atingir Meta e Tabela de Dados, lado a lado.
- [Definir e usar nomes](https://support.microsoft.com/pt-br/excel/get-started/define-and-use-names-in-formulas) | doc | Oficial: dar nome a células e usar nas fórmulas.
- [Gerenciador de Nomes](https://support.microsoft.com/pt-br/excel/use-the-name-manager-in-excel) | doc | Oficial: criar, corrigir e apagar nomes.
- [Função VF](https://support.microsoft.com/pt-br/excel/functions/fv-function) | doc | Oficial: quanto se tem no futuro guardando todo mês.
- [Atingir Meta](https://support.microsoft.com/pt-br/excel/use-goal-seek-to-find-the-result-you-want-by-adjusting-an-input-value) | doc | Oficial: com um exemplo de empréstimo.
- [Tabela de Dados](https://support.microsoft.com/pt-br/excel/calculate-multiple-results-by-using-a-data-table) | doc | Oficial: com uma e com duas variáveis.
- [Cenários](https://support.microsoft.com/pt-br/excel/switch-between-various-sets-of-values-by-using-scenarios) | doc | Oficial: criar, mostrar, mesclar e resumir.
- [Resolver com o Solver](https://support.microsoft.com/pt-br/excel/define-and-solve-a-problem-by-using-solver) | doc | Oficial: objetivo, variáveis, restrições e métodos.
- [Ligar o Solver](https://support.microsoft.com/pt-br/excel/load-the-solver-add-in-in-excel) | doc | Oficial: ativar o suplemento.
- [Planilha de Previsão](https://support.microsoft.com/pt-br/excel/create-a-forecast-in-excel-for-windows) | doc | Oficial: o gráfico com a faixa de confiança.
- [PREVISÃO.LINEAR](https://support.microsoft.com/pt-br/excel/functions/forecast-and-forecast-linear-functions) | doc | Oficial: a reta que continua os pontos.
- [Função LET](https://support.microsoft.com/pt-br/excel/functions/let-function) | doc | Oficial: a forma e as regras dos nomes.
- [Função LAMBDA](https://support.microsoft.com/pt-br/excel/functions/lambda-function) | doc | Oficial: testar, dar nome e usar.
- [Função MAP](https://support.microsoft.com/pt-br/excel/functions/map-function) | doc | Oficial: uma conta para cada valor da lista.
- [Função BYROW](https://support.microsoft.com/pt-br/excel/functions/byrow-function) | doc | Oficial: um resultado por linha.
- [Função AGRUPARPOR](https://support.microsoft.com/pt-br/excel/functions/groupby-function) | doc | Oficial: o resumo por categoria numa fórmula.
- [Evitar fórmulas com erro](https://support.microsoft.com/pt-br/excel/how-to-avoid-broken-formulas-in-excel) | doc | Oficial: o que conferir quando algo não bate.
- [Mostrar a guia Desenvolvedor](https://support.microsoft.com/pt-br/office/add-ins/show-the-developer-tab) | doc | Oficial: o primeiro passo das macros.
- [Início rápido: criar uma macro](https://support.microsoft.com/pt-br/excel/get-started-with-excel/quick-start-create-a-macro) | doc | Oficial: gravar em poucos minutos.
- [Gravador de Macros](https://support.microsoft.com/pt-br/excel/automate-tasks-with-the-macro-recorder) | doc | Oficial: todas as opções da gravação.
- [Executar uma macro](https://support.microsoft.com/pt-br/excel/run-a-macro-in-excel) | doc | Oficial: lista, atalho, botão e ao abrir o arquivo.
- [Salvar uma macro](https://support.microsoft.com/pt-br/excel/save-a-macro) | doc | Oficial: o formato .xlsm e a pasta pessoal.
- [Editar uma macro](https://support.microsoft.com/pt-br/excel/edit-a-macro) | doc | Oficial: abrir o código no editor.
- [Ajuda no Editor do Visual Basic](https://support.microsoft.com/pt-br/office/vba/find-help-on-using-the-visual-basic-editor) | doc | Oficial: onde achar cada comando.
- [Macro num botão](https://support.microsoft.com/pt-br/excel/assign-a-macro-to-a-button) | doc | Oficial: na planilha e na faixa de opções.
- [Macro num controle de formulário](https://support.microsoft.com/pt-br/excel/assign-a-macro-to-a-form-or-a-control-button) | doc | Oficial: o botão clássico.
- [Habilitar ou desabilitar macros](https://support.microsoft.com/pt-br/office/vba/enable-or-disable-macros-in-microsoft-365-files) | doc | Oficial: o aviso amarelo e a Central de Confiabilidade.
- [Segurança de macros no Excel](https://support.microsoft.com/pt-br/excel/change-macro-security-settings-in-excel) | doc | Oficial: o que cada opção significa.
- [Formatos de arquivo do Excel](https://support.microsoft.com/pt-br/excel/file-formats-that-are-supported-in-excel) | doc | Oficial: .xlsx, .xlsm, .csv e os outros.
- [Macros no Excel para a Web](https://support.microsoft.com/pt-br/excel/work-with-vba-macros-in-excel-for-the-web) | doc | Oficial: o que dá e o que não dá para fazer.
- [Scripts do Office](https://support.microsoft.com/pt-br/excel/office-scripts/introduction-to-office-scripts-in-excel) | doc | Oficial: a automação que roda na web.
- [Introdução ao Copilot no Excel](https://support.microsoft.com/pt-br/excel/copilot/get-started-with-copilot-in-excel) | doc | Oficial: onde fica e o que faz.
- [Dicas do Copilot no Excel](https://support.microsoft.com/pt-br/excel/copilot/copilot-in-excel-tips) | doc | Oficial: como escrever bons pedidos.
- [Perguntas frequentes do Copilot no Excel](https://support.microsoft.com/pt-br/excel/copilot/frequently-asked-questions-about-copilot-in-excel) | doc | Oficial: planos, idiomas e limites.
- [Fim da função COPILOT](https://support.microsoft.com/pt-br/excel/functions/copilot-function) | doc | Oficial: o aviso da retirada e o que usar no lugar.
- [Power Query (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/power-query-excel) | artigo | O que é e os primeiros passos.
- [Gerenciador de Cenários (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/gerenciador-de-cenarios-excel) | artigo | Com exemplo prático.
- [Solver (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/solver-no-excel) | artigo | Do suplemento à solução.
- [Função LET (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/funcao-let-no-excel) | artigo | Exemplos simples, em português.
- [Função LAMBDA (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/funcao-lambda-no-excel) | artigo | Criar a própria função.
- [Como fazer macro (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/como-fazer-macro-no-excel) | artigo | Gravar, editar e ligar a um botão.
- [Macros com ChatGPT (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/macros-no-excel-com-chatgpt-excel) | artigo | Pedir o código e testar.
- [ChatGPT no Excel (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/chatgpt-no-excel) | artigo | Fórmulas e explicações com IA.
- [Copilot no Excel (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/copilot-no-excel) | artigo | O assistente dentro da planilha.
- [Vídeo: o que é Power Query](https://www.youtube.com/watch?v=GQZVD6aGEjU) | video | Uma apresentação rápida.
- [Vídeo: Power Query em uma aula](https://www.youtube.com/watch?v=dIMv4UwukCU) | video | Do zero, para acompanhar junto.
- [Vídeo: automatizar com Power Query](https://www.youtube.com/watch?v=zcnFPuTAn5s) | video | As etapas trabalhando sozinhas.
- [Vídeo: colunas em linhas](https://www.youtube.com/watch?v=JHPtj5iyGYg) | video | Deitar uma tabela cruzada.
- [Vídeo: mesclar consultas](https://www.youtube.com/watch?v=c9bpOwNgYcA) | video | O PROCX do Power Query.
- [Vídeo: projeto com mesclagem](https://www.youtube.com/watch?v=8K97ReHmM6I) | video | Um caso completo.
- [Vídeo: juntar planilhas de uma pasta](https://www.youtube.com/watch?v=ELRWKVOahbA) | video | Vários arquivos de uma vez.
- [Vídeo: Power Query com projeto](https://www.youtube.com/watch?v=-LJpaUBfjio) | video | Da base suja ao resultado.
- [Vídeo: Atingir Meta](https://www.youtube.com/watch?v=h44SyyiTREU) | video | Como usar, passo a passo.
- [Vídeo: Atingir Meta em dois exemplos](https://www.youtube.com/watch?v=8lsAqE7kQf8) | video | Situações do dia a dia.
- [Vídeo: Tabela de Dados](https://www.youtube.com/watch?v=5679VUWj_bE) | video | O teste de hipóteses numa tabela.
- [Vídeo: Gerenciador de Cenários](https://www.youtube.com/watch?v=jyy3mz3mw_0) | video | Criar e comparar.
- [Vídeo: Solver descomplicado](https://www.youtube.com/watch?v=ryE28Cchpt8) | video | Do problema à solução.
- [Vídeo: Solver e Atingir Meta](https://www.youtube.com/watch?v=kGPVVyc5Rko) | video | Quando usar cada um.
- [Vídeo: função LET](https://www.youtube.com/watch?v=CbZXICy2q30) | video | A explicação básica.
- [Vídeo: LET em três exemplos](https://www.youtube.com/watch?v=eGBuuYu1yvU) | video | Fórmulas longas que ficam legíveis.
- [Vídeo: função LAMBDA](https://www.youtube.com/watch?v=5RU2Vl_d5fY) | video | A sua primeira função.
- [Vídeo: LAMBDA para iniciantes](https://www.youtube.com/watch?v=BJvTDbDZUZs) | video | O passo a passo, devagar.
- [Vídeo: três funções com LAMBDA](https://www.youtube.com/watch?v=Dm093LPpQDo) | video | Percorrer listas inteiras.
- [Vídeo: o que são macros e VBA](https://www.youtube.com/watch?v=9LKFVa00MtQ) | video | Para que servem, com exemplos.
- [Vídeo: criar macros em 10 minutos](https://www.youtube.com/watch?v=UcojEKRV4n0) | video | A primeira gravação.
- [Vídeo: gravar macros em três exemplos](https://www.youtube.com/watch?v=kfmZ6YISAW8) | video | Para repetir no seu arquivo.
- [Vídeo: macro passo a passo](https://www.youtube.com/watch?v=bMg8e9tQUl4) | video | Da gravação ao botão.
- [Vídeo: VBA em uma aula](https://www.youtube.com/watch?v=ZFdrlOlFE6Q) | video | Ler e escrever os primeiros códigos.
- [Vídeo: sair do zero no VBA](https://www.youtube.com/watch?v=HlkJpM4x74c) | video | Decisões e repetições.
- [Vídeo: macros com exemplos reais](https://www.youtube.com/watch?v=GRn7FZM3bEw) | video | Tarefas de escritório.
- [Vídeo: ChatGPT e fórmulas](https://www.youtube.com/watch?v=QKYWiEnjeno) | video | Pedir a fórmula a partir da planilha.
- [Vídeo: Copilot dentro do Excel](https://www.youtube.com/watch?v=HRwWG7UBDXA) | video | O painel em uso.

# Mapa: Excel: Power Query, do arquivo ao relatório
- O que você precisa fazer com os dados?
  - Trazer
    - Tabela da planilha: De Tabela/Intervalo
    - CSV: De Texto/CSV › Transformar Dados
    - Vários arquivos: Da Pasta › Combinar
    - Acentos errados: UTF-8
  - Limpar
    - Enfeite no alto: Remover Linhas Superiores
    - Títulos na linha 1: Usar como Cabeçalho
    - Espaços: Formato › Cortar
    - Repetidos: Remover Duplicatas
  - Dar forma
    - Meses em colunas: Transformar Outras Colunas em Linhas
    - Texto grudado: Dividir Coluna
    - Regra por faixa: Coluna Condicional
    - Tipo por último: ícone do título
  - Combinar
    - Mais linhas: Acrescentar
    - Mais colunas: Mesclar
    - Quem não tem par: Anti-junção
    - Resumir: Agrupar por
  - Entregar
    - Numa aba: Fechar e Carregar
    - Só de apoio: Apenas Criar Conexão
    - Atualizar tudo: Ctrl + Alt + F5
  - Deu problema?
    - Error: valor não cabe no tipo
    - null ao mesclar: chaves diferentes
    - Linhas a mais: chave repetida
    - Coluna não encontrada: apagar Tipo Alterado

# Mapa: Excel: simular, automatizar e pedir ajuda
- O que você quer do Excel?
  - Saber "e se?"
    - Um valor novo: trocar a premissa
    - Chegar a um resultado: Atingir Meta
    - Vários valores: Tabela de Dados
    - Tudo muda junto: Cenários
    - Melhor combinação: Solver
  - Fórmulas melhores
    - Pedaço repetido: LET
    - Conta em vários lugares: LAMBDA
    - Uma resposta por linha: MAP e BYROW
    - Resumo numa fórmula: AGRUPARPOR
  - Parar de repetir cliques
    - Gravar: guia Desenvolvedor
    - Age onde estou: Referências Relativas
    - Executar: Alt + F8 ou botão
    - Ver o código: Alt + F11 e F8
  - Macros com segurança
    - Salvar em .xlsm
    - Origem duvidosa: não habilitar
    - Testar numa cópia
    - Ctrl + Z não desfaz
  - Pedir a uma IA
    - Dizer versão e idioma
    - Dar nomes de tabela e colunas
    - Dar um exemplo com o resultado
    - Pedir a fórmula, não o número
  - Conferir a resposta
    - Total que eu já conheço
    - Uma linha à mão
    - Primeiro dia, zero e vazio
    - Dados pessoais ficam de fora

<!-- fim do curso -->
