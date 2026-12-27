---
formato: central-pessoal/curso
versao: 1
id: excel-completo
nome: Excel Completo
area: Produtividade
area_descricao: Ferramentas e métodos para organizar informações, fazer cálculos e analisar dados com planilhas.
catalogo: prod
notebook: Caderno do Excel Completo
parte: 3
---

# Tema: Trabalhando com dados

## Trilha: Listas e tabelas
Descrição: Arrume, ordene, filtre e transforme uma lista comum numa tabela que cresce sozinha.

Quase todo trabalho no Excel começa com uma lista: gastos, clientes, pedidos, tarefas. Se a lista está bem montada, o resto fica fácil. Se está torta, nenhuma fórmula salva.

Nesta trilha você continua a **planilha de treino** da parte 2. No primeiro tópico ela ganha a aba **Base**, com três meses de gastos, que será usada até o fim do curso. Cada exercício traz o resultado para você conferir.

Ao terminar, você consegue achar qualquer informação numa lista grande em segundos e montar um resumo que se atualiza quando entram linhas novas.

### Tópico: Uma lista que funciona
Fontes: https://support.microsoft.com/pt-br/excel/guidelines-for-organizing-and-formatting-data-on-a-worksheet

#### Explicação
O Excel entende uma lista quando ela segue seis regras:
- **uma linha de títulos**, só uma, no topo;
- **cada linha é um registro**: um gasto, um cliente, um pedido;
- **cada coluna é um tipo de informação**: datas numa, valores em outra;
- **nada de linha ou coluna vazia** no meio, porque o Excel acha que a lista acabou ali;
- **nada de células mescladas** nem de totais no meio dos dados;
- **a mesma palavra sempre igual**: "Cartão", "cartao" e "Cartão de crédito" viram três coisas diferentes.

O erro mais comum é fazer **uma aba ou uma coluna para cada mês**. Parece organizado, mas impede comparar e somar tudo. O certo é uma lista só, comprida, com uma coluna **Data**. O mês sai dela.

#### Exemplo
Uma lista torta:
```
Outubro
Supermercado   290,00
Táxi            31,00
Total          321,00
Novembro
Supermercado   320,00
```
Não há coluna de data, o mês virou título e o total está no meio. A mesma informação numa lista boa tem **Data**, **Descrição** e **Valor**, uma linha por gasto, sem totais.

#### Exercício
1. Na planilha de treino, crie a aba **Base**. Copie A1:E11 da aba Gastos e cole em A1.
2. A partir da linha 12, acrescente estes 14 gastos, com cada pedaço numa coluna:
- 02/10/2026 | Supermercado | Alimentação | 290,00 | Cartão
- 05/10/2026 | Aluguel | Moradia | 1200,00 | Pix
- 09/10/2026 | Táxi | Transporte | 31,00 | Pix
- 14/10/2026 | Teatro | Lazer | 90,00 | Cartão
- 19/10/2026 | Luz | Moradia | 148,40 | Pix
- 23/10/2026 | Gasolina | Transporte | 170,00 | Cartão
- 28/10/2026 | Feira | Alimentação | 70,60 | Pix
- 01/12/2026 | Supermercado | Alimentação | 410,00 | Cartão
- 05/12/2026 | Aluguel | Moradia | 1200,00 | Pix
- 08/12/2026 | Farmácia | Saúde | 42,50 | Pix
- 12/12/2026 | Gasolina | Transporte | 195,00 | Cartão
- 15/12/2026 | Presentes | Lazer | 260,00 | Cartão
- 19/12/2026 | Luz | Moradia | 162,50 | Pix
- 22/12/2026 | Ceia | Alimentação | 330,00 | Cartão

Confira: são **24 gastos**, da linha 2 à 25, e `=SOMA(D2:D25)` numa célula afastada, como H3, dá **7.008,00**. Os meses estão fora de ordem de propósito: você arruma no próximo tópico.

> Dica: deixe a lista sozinha na aba. Resumos, avisos e contas moram em outra, ou pelo menos com uma coluna vazia de distância.

#### Perguntas
- O que cada linha de uma lista deve ter? | Um registro só, como um gasto ou um cliente
- Por que não criar uma aba para cada mês? | Porque impede comparar e somar; o mês sai da coluna Data
- O que uma linha vazia no meio faz? | O Excel entende que a lista acabou ali

#### Questionário
1. Você quer controlar gastos de um ano inteiro. Qual é o melhor jeito?
- [ ] Doze abas, uma por mês
- [ ] Uma aba com uma coluna para cada mês
- [x] Uma lista só, com uma coluna Data
> Com a data em cada linha, dá para separar por mês, trimestre ou ano quando quiser.
2. Qual destas coisas atrapalha uma lista?
- [x] Um subtotal no meio dos dados
- [ ] Títulos na primeira linha
- [ ] Muitas linhas
> O subtotal entra nas somas como se fosse mais um gasto. Totais ficam fora da lista.
3. Na coluna Forma aparecem "Pix", "PIX " com espaço no fim e "Transferência Pix". Qual é o problema?
- [ ] Nenhum, o Excel entende que é a mesma coisa
- [x] O Excel conta como formas diferentes
- [ ] A coluna fica mais larga
> Maiúsculas não importam, mas o espaço e as palavras a mais criam grupos separados.

### Tópico: Classificar: a ordem que responde
Fontes: https://support.microsoft.com/pt-br/excel/sort-data-in-a-range-or-table-in-excel

#### Explicação
**Classificar** é pôr as linhas em ordem. Clique numa célula da coluna (não na letra dela) e use a guia **Dados**:
- **A-Z**: do menor para o maior, da data mais antiga para a mais nova, de A a Z;
- **Z-A**: o contrário.

A linha inteira anda junto, então cada valor continua com a sua descrição.

Para ordenar por **mais de uma coluna**, use **Dados › Classificar**:
1. marque **Meus dados contêm cabeçalhos**;
2. escolha a primeira coluna e a ordem;
3. toque em **Adicionar Nível** e escolha a segunda.

O segundo nível só desempata: vale **dentro** de cada grupo do primeiro.

Em **Ordem** há ainda a **Lista Personalizada**, para sequências que não são alfabéticas, como jan, fev, mar ou Baixa, Média, Alta.

#### Exemplo
Na aba Base, ordene por **Categoria (A a Z)** e depois por **Valor (do maior para o menor)**. A lista começa com o Supermercado de 410,00, o maior gasto de Alimentação, e termina com o Táxi de 28,50, o menor de Transporte.

Cada grupo vem do mais caro para o mais barato: fica fácil ver o que pesa em cada categoria.

#### Exercício
1. Ordene a Base pelo **Valor**, do maior para o menor. Quais são os cinco primeiros?
2. Refaça os dois níveis do exemplo.
3. Termine com a **Data**, da mais antiga para a mais nova, e deixe assim.

Resultados: os três aluguéis de 1.200,00, o Supermercado de 410,00 e a Ceia de 330,00. No fim, a linha 2 é de 02/10/2026 e a linha 25, de 22/12/2026.

> Dica: apareceu a pergunta **Expandir a seleção**? Você selecionou uma coluna só. Escolha expandir, ou os valores mudam de lugar e as descrições não. Se errou, Ctrl + Z na hora.

#### Perguntas
- Para que serve o segundo nível da classificação? | Para ordenar dentro de cada grupo do primeiro nível
- O que fazer quando o Excel pergunta se quer expandir a seleção? | Escolher expandir, para a linha inteira andar junto

#### Questionário
1. Você quer ver, em cada categoria, os gastos do mais novo para o mais antigo. Como classifica?
- [x] Primeiro Categoria, depois Data
- [ ] Primeiro Data, depois Categoria
- [ ] Só por Data
> O primeiro nível forma os grupos, e o segundo põe ordem dentro deles.
2. O que acontece se você ordenar só a coluna Valor, sem expandir a seleção?
- [ ] Nada, a lista fica igual
- [ ] O Excel leva as outras colunas junto, e a lista inteira fica em ordem
- [x] Os valores trocam de linha e deixam de combinar com as descrições
> É o jeito mais rápido de estragar uma lista. Desfaça com Ctrl + Z.
3. Uma coluna de datas foi ordenada e o 10/12 veio antes do 02/10. Qual é a causa mais provável?
- [ ] A coluna está estreita
- [x] As datas viraram texto
- [ ] Falta um segundo nível
> Texto é ordenado letra por letra. Data de verdade fica alinhada à direita.

### Tópico: Filtrar com as setinhas
Fontes: https://support.microsoft.com/pt-br/excel/get-started/filter-data-in-a-range-or-table-in-excel

#### Explicação
**Filtrar** mostra só as linhas que interessam e esconde as outras. Nada é apagado.

Clique em qualquer célula da lista e use **Dados › Filtro**, ou **Ctrl + Shift + L**. Cada título ganha uma setinha. Toque nela, desmarque **Selecionar Tudo** e marque o que quer ver.

Sinais de que há filtro ligado:
- o ícone da coluna vira um **funil**;
- os números das linhas ficam **azuis** e pulam;
- a barra de baixo mostra quantos registros foram achados.

Filtros em **colunas diferentes se somam**: Categoria Alimentação **e** Forma Cartão. Marcar **dois valores na mesma coluna** vale como **ou**.

Para voltar tudo: **Dados › Limpar**. Para tirar as setinhas, Ctrl + Shift + L de novo.

#### Exemplo
Na Base, filtre a Categoria **Alimentação**: sobram **7** linhas. Sem limpar, filtre também a Forma **Cartão**: sobram **5**, o que inclui três Supermercados, um Restaurante e a Ceia.

#### Exercício
1. Quantos gastos foram no Pix?
2. Quantos foram de Lazer ou de Saúde?
3. Quantos de Transporte foram no Cartão?
4. Limpe os filtros e confira se voltaram as 24 linhas.

Resultados: 12; 6; 3, todos de Gasolina.

> Dica: cuidado ao **colar** várias células numa lista filtrada. O Excel pode escrever também nas linhas escondidas. Limpe o filtro antes de colar.

#### Perguntas
- Filtrar apaga as outras linhas? | Não, só esconde
- Como saber que uma lista está filtrada? | O funil no título e os números das linhas em azul, pulando
- Dois filtros em colunas diferentes valem como E ou como OU? | Como E: a linha precisa passar nos dois

#### Questionário
1. Você abriu uma planilha e os números das linhas vão do 4 para o 9, em azul. O que houve?
- [ ] As linhas de 5 a 8 foram apagadas
- [x] Há um filtro ligado
- [ ] A planilha está protegida
> Linha azul e numeração pulada são os sinais do filtro. Use Dados › Limpar.
2. Você marca Lazer e Saúde na setinha da Categoria. O que aparece?
- [x] Os gastos de Lazer e os de Saúde
- [ ] Só os gastos que são das duas categorias
- [ ] Nada, porque um gasto tem uma categoria só
> Dentro da mesma coluna, marcar dois valores vale como OU.
3. Qual atalho liga e desliga as setinhas?
- [ ] Ctrl + F
- [ ] Ctrl + Z
- [x] Ctrl + Shift + L
> Desligar as setinhas também limpa todos os filtros.

### Tópico: Filtros de número, data e texto
Fontes: https://support.microsoft.com/pt-br/excel/get-started/filter-data-in-a-range-or-table-in-excel, https://www.hashtagtreinamentos.com/filtro-avancado-no-excel

#### Explicação
Marcar caixinhas funciona para poucas opções. Para valores e datas, use os filtros prontos, que aparecem na mesma setinha conforme o tipo da coluna:
- **Filtros de Número**: É Maior do que, Está Entre, 10 Primeiros, Acima da Média;
- **Filtros de Data**: Este Mês, Mês Passado, Entre, Antes, Depois;
- **Filtros de Texto**: Contém, Começa com, Não Contém.

O menu diz muito sobre a coluna. Se uma coluna de datas mostra **Filtros de Texto**, as datas viraram texto e precisam de conserto.

Na setinha das datas, o Excel já junta por **ano, mês e dia**. Toque no + para abrir.

A **pesquisa** da setinha também ajuda: digite "super" e ela acha todos os Supermercados.

Mudou os dados com o filtro ligado? Ele não se refaz sozinho. Use **Dados › Reaplicar**.

#### Exemplo
Na Base, em Valor, escolha **Filtros de Número › Está Entre** e preencha 50 e 100. Sobram **5** gastos: Teatro, duas Feiras, Farmácia e Restaurante.

Em Data, abra 2026 e marque só **dezembro**: sobram **7**.

#### Exercício
1. Mostre os gastos **acima da média** da lista.
2. Mostre os gastos de **novembro** maiores que 200.
3. Na Descrição, use **Contém** com a palavra **gas**. O que aparece?
4. Limpe tudo.

Resultados: a média é 292,00 e **6** gastos passam dela: três aluguéis, dois Supermercados e a Ceia. Em novembro, **3**: Supermercado, Aluguel e Dentista. No passo 3, as três Gasolinas.

> Dica: precisa cruzar condições que as setinhas não fazem, como "Lazer **ou** acima de 300"? Use a função FILTRO (parte 2) ou o Filtro Avançado, na guia Dados.

#### Perguntas
- O que significa ver Filtros de Texto numa coluna de datas? | As datas viraram texto
- O que fazer quando os dados mudam com o filtro ligado? | Dados › Reaplicar

#### Questionário
1. Como mostrar só os gastos entre 100 e 200?
- [ ] Marcar os valores um por um na lista
- [x] Filtros de Número, opção Está Entre
- [ ] Filtros de Texto, opção Contém
> O filtro por faixa também pega os valores novos, depois de reaplicar.
2. Você corrigiu um valor de 90 para 300, mas ele continua na lista filtrada por "menor que 100". Por quê?
- [ ] O filtro está com defeito
- [ ] O filtro guarda o primeiro valor digitado em cada célula
- [x] O filtro só se refaz quando você reaplica
> O filtro olha os dados na hora em que é aplicado.
3. Qual pergunta as setinhas não respondem de uma vez?
- [x] Gastos de Lazer ou qualquer gasto acima de 300
- [ ] Gastos de Lazer acima de 100 pagos no Pix em novembro
- [ ] Gastos de novembro no Pix
> Colunas diferentes sempre valem como E. Para OU entre colunas, use FILTRO ou Filtro Avançado.

### Tópico: Remover duplicatas com segurança
Fontes: https://support.microsoft.com/pt-br/excel/get-started/filter-for-unique-values-or-remove-duplicate-values

#### Explicação
**Dados › Remover Duplicatas** apaga linhas repetidas e fica com a **primeira** de cada uma. É rápido e **definitivo**: as linhas somem do arquivo.

A decisão importante é **quais colunas comparar**:
- com **todas** marcadas, só sai a linha idêntica do começo ao fim;
- com **uma só**, sai toda linha que repete aquele valor, mesmo que o resto seja diferente.

Por isso, a ordem segura é:
1. **copie** a lista para outra aba;
2. **veja** as repetidas antes, com Página Inicial › Formatação Condicional › Realçar Regras das Células › **Valores Duplicados**;
3. **remova** e leia a mensagem com quantas saíram e quantas ficaram.

Se a ideia é só ter a lista de valores sem repetição, a função **ÚNICO** (parte 2) faz isso sem apagar nada.

#### Exemplo
Copie só a coluna **Categoria** da Base para uma aba **Rascunho** e use Remover Duplicatas. O Excel avisa que removeu **19** e que restam **5**: as cinco categorias.

Já na lista completa, com todas as colunas marcadas, ele não remove nada. Os três aluguéis têm o mesmo valor, mas datas diferentes.

#### Exercício
1. Copie a Base inteira para a aba Rascunho. Cole de novo as linhas de dois gastos no fim, para criar repetidas.
2. Remova as duplicatas com **todas** as colunas marcadas. Quantas saíram?
3. Agora remova marcando só a **Descrição**. Quantas ficaram?
4. Diga por que o passo 3 seria um desastre na lista de verdade.

Resultados: saem 2 e ficam 24; no passo 3 ficam 13. Seriam 11 gastos perdidos, como dois dos três aluguéis.

> Dica: "Ana Souza" e "Ana Souza " com espaço no fim não são iguais para o Excel. Limpe com ARRUMAR antes de procurar repetidas.

#### Perguntas
- Qual linha repetida o Remover Duplicatas mantém? | A primeira
- O que fazer antes de remover duplicatas? | Copiar a lista para outra aba e ver quais são as repetidas
- Como ter uma lista sem repetição sem apagar nada? | Com a função ÚNICO

#### Questionário
1. Numa lista de vendas, você marca só a coluna Cliente e remove duplicatas. O que acontece?
- [x] Fica uma venda por cliente e as outras são apagadas
- [ ] Só saem as vendas idênticas
- [ ] O Excel junta as vendas de cada cliente e soma os valores
> Só a coluna marcada é comparada. As vendas diferentes do mesmo cliente se perdem.
2. Como tirar apenas as linhas digitadas duas vezes?
- [ ] Marcar só a coluna Valor
- [ ] Marcar só a coluna Data
- [x] Marcar todas as colunas
> Linha digitada duas vezes é igual em tudo.
3. Você quer saber quantos clientes diferentes tem, sem mexer na lista. O que usa?
- [ ] Remover Duplicatas na lista original
- [x] A função ÚNICO em outra célula
- [ ] Classificar de A a Z
> ÚNICO mostra cada nome uma vez e deixa a lista como está.

### Tópico: Texto para Colunas
Fontes: https://support.microsoft.com/pt-br/excel/get-started/split-text-into-different-columns-with-the-convert-text-to-columns-wizard, https://www.hashtagtreinamentos.com/texto-para-colunas-no-excel

#### Explicação
Dados de sistemas e bancos às vezes chegam **grudados numa coluna só**, como `Arroz;5;28,90`. O **Texto para Colunas** separa tudo de uma vez.

Selecione a coluna e vá em **Dados › Texto para Colunas**:
1. **Delimitado**: há um sinal separando os pedaços. (Largura Fixa é para textos alinhados por espaços.)
2. marque o **sinal**: ponto e vírgula, vírgula, tabulação, espaço ou outro;
3. escolha o **formato** de cada coluna e conclua.

O terceiro passo resolve dois problemas chatos:
- **código que perde o zero**, como 00457: marque a coluna como **Texto**;
- **data em outra ordem**, como 20261102 ou 2026-11-02: marque **Data** e escolha **AMD** (ano, mês, dia).

O resultado ocupa as colunas à **direita**. Deixe espaço, ou ele escreve por cima do que estiver lá.

#### Exemplo
Na aba Rascunho, numa coluna limpa:
```
00457;Arroz;28,90
00458;Feijão;9,75
00459;Café;18,40
```
Com Delimitado, Ponto e vírgula e a primeira coluna como **Texto**, saem três colunas: código com os zeros, produto e preço em número.

#### Exercício
1. Faça o exemplo e some os preços.
2. Repita sem marcar a primeira coluna como Texto. O que muda?
3. Escreva **20261102** em três células e transforme em data de verdade.

Resultados: a soma é 57,05. Sem o formato Texto, o código vira 457. No passo 3, use Data com AMD: aparece 02/11/2026.

> Dica: o número veio com ponto no lugar da vírgula, como 28.90? No terceiro passo, abra **Avançado** e diga qual sinal o arquivo usa para os decimais.

#### Perguntas
- Para que serve o Texto para Colunas? | Separar em várias colunas dados que vieram juntos numa só
- Como manter os zeros da frente de um código? | Marcar a coluna como Texto no terceiro passo
- O que significa AMD na opção de data? | Ano, mês e dia

#### Questionário
1. O extrato do banco veio com "02/11/2026;Mercado;-85,60" em cada célula. O que escolher no primeiro passo?
- [ ] Largura Fixa
- [x] Delimitado
- [ ] Filtro
> Há um sinal separando os pedaços: o ponto e vírgula.
2. Por que deixar colunas vazias à direita antes de separar?
- [ ] Para a planilha ficar mais bonita
- [ ] Porque o Excel exige três colunas livres para fazer a separação
- [x] Porque o resultado ocupa esse espaço e pode cobrir dados
> Se houver algo ali, ele será substituído.
3. Todo mês chega um extrato novo no mesmo formato. O que vale mais a pena aprender depois?
- [x] Power Query, que repete a limpeza sozinho
- [ ] Digitar o extrato à mão
- [ ] Mudar a cor das colunas
> O Texto para Colunas é para uma vez só. O Power Query, da parte 5, guarda os passos.

### Tópico: Virar tabela de verdade
Fontes: https://support.microsoft.com/pt-br/excel/overview-of-excel-tables, https://support.microsoft.com/pt-br/excel/get-started/create-and-format-tables, https://support.microsoft.com/pt-br/accessibility/excel/keyboard-shortcuts-in-excel, https://www.hashtagtreinamentos.com/tabela-no-excel

#### Explicação
Até aqui, a Base é um monte de células que **parece** uma tabela. O Excel tem um recurso com esse nome, e ele muda tudo:
- **cresce sozinha**: escreveu na linha de baixo, ela entra na tabela;
- **leva junto** formatos, fórmulas e listas de opções para a linha nova;
- já vem com **filtro** e linhas coloridas;
- os **títulos continuam visíveis** ao rolar, no lugar das letras das colunas, se você estiver com uma célula dela selecionada;
- as fórmulas e as tabelas dinâmicas que usam a tabela **pegam os dados novos**.

Para criar: clique numa célula da lista e use **Inserir › Tabela** ou **Ctrl + Alt + T**. Confira se está marcado **Minha tabela tem cabeçalhos**.

Logo depois, dê um **nome**: na guia **Design da Tabela**, à esquerda, troque "Tabela1" por algo claro. O nome não aceita espaços.

#### Exemplo
Na Base, com a lista em ordem de data, aperte Ctrl + Alt + T e confirme o intervalo **A1:E25**. Dê o nome **tbGastos**.

Na linha 26, escreva uma data qualquer e aperte Enter: a cor da tabela desce sozinha. Desfaça com Ctrl + Z até a linha sumir.

#### Exercício
1. Transforme a Base na tabela **tbGastos**.
2. Clique na última célula (E25) e aperte **Tab**. O que acontece? Desfaça.
3. Role a tela para baixo e olhe onde ficam os títulos.
4. Em Design da Tabela, troque o estilo e desmarque **Linhas em Tiras**. Deixe do jeito que preferir.

No passo 2 nasce uma linha nova, pronta para digitar. É o jeito mais rápido de lançar um gasto.

> Dica: para apagar uma linha da tabela, clique com o botão direito nela e use **Excluir › Linhas da Tabela**. O que está ao lado, fora da tabela, não é afetado.

#### Perguntas
- Qual atalho transforma uma lista em tabela? | Ctrl + Alt + T
- O que acontece ao digitar logo abaixo de uma tabela? | A linha nova entra na tabela
- Onde se troca o nome da tabela? | Na guia Design da Tabela

#### Questionário
1. Qual é a maior vantagem da tabela sobre uma lista comum?
- [ ] Ela ocupa menos espaço no arquivo
- [ ] Ela impede que alguém mude os dados sem permissão
- [x] Ela cresce sozinha, e as fórmulas acompanham
> Cor bonita é o de menos. O que ajuda no dia a dia é não precisar corrigir intervalos.
2. Qual nome de tabela o Excel aceita?
- [x] tbGastos
- [ ] tb Gastos
- [ ] D2
> Espaço não pode, e o nome não pode parecer o endereço de uma célula.
3. Você está na última célula da tabela. Como criar uma linha nova sem o mouse?
- [ ] Ctrl + N
- [x] Tab
- [ ] F2
> Tab na última célula abre a próxima linha já dentro da tabela.

### Tópico: Fórmulas com nomes no lugar de letras
Fontes: https://support.microsoft.com/pt-br/excel/using-structured-references-with-excel-tables

#### Explicação
Com a tabela pronta, as fórmulas podem usar **nomes**. O Excel chama isso de **referência estruturada**:
- `tbGastos[Valor]`: a coluna Valor inteira, com quantas linhas tiver;
- `[@Valor]`: o valor **desta linha**, dentro da tabela;
- `tbGastos`: todos os dados, sem os títulos.

Compare as duas:
- `=SOMASES(D2:D25;C2:C25;"Lazer")`
- `=SOMASES(tbGastos[Valor];tbGastos[Categoria];"Lazer")`

A segunda se lê como uma frase e **não precisa mudar** quando entra o gasto número 25.

Você não precisa digitar os colchetes: escreva a fórmula e **selecione a coluna** com o mouse, ou digite `tbG` e escolha na lista que aparece.

Uma fórmula escrita numa coluna da tabela preenche a coluna inteira sozinha. É a **coluna calculada**.

#### Exemplo
Crie a aba **Por categoria**. Em A1:D1 escreva **Categoria**, **Total**, **Gastos** e **Média**. Em A2:A6, as cinco categorias em ordem alfabética.
- B2: `=SOMASES(tbGastos[Valor];tbGastos[Categoria];A2)`
- C2: `=CONT.SES(tbGastos[Categoria];A2)`
- D2: `=B2/C2`

Copie até a linha 6. Alimentação dá **1.580,60**, em **7** gastos, com média de **225,80**.

#### Exercício
1. Complete a aba Por categoria e some os totais em B7.
2. Na Base, escreva **Parte** em F1 e, em F2, `=[@Valor]/SOMA([Valor])`, em Porcentagem. O que acontece com as outras linhas?
3. Acrescente na tabela um gasto de Lazer de 100,00 e veja o total de Lazer. Depois exclua a linha.
4. Exclua a coluna Parte.

Resultados: Lazer 398,00; Moradia 4.067,50; Saúde 357,40; Transporte 604,50; soma de 7.008,00. No passo 2 a coluna se preenche sozinha, e cada aluguel é 17,12% do total. No passo 3, Lazer vai a 498,00 sem ninguém tocar na fórmula.

> Dica: vai levar a fórmula para o lado? Copie e cole. Arrastando pela alça, o Excel troca a coluna: `[Valor]` vira `[Forma]`.

#### Perguntas
- O que significa tbGastos[Valor]? | A coluna Valor inteira da tabela tbGastos
- O que significa [@Valor]? | O valor da mesma linha em que está a fórmula
- O que é uma coluna calculada? | Uma coluna da tabela em que a fórmula se preenche sozinha

#### Questionário
1. A tabela tinha 24 gastos e ganhou mais 10. O que fazer com =SOMA(tbGastos[Valor])?
- [x] Nada, os novos já entram na soma
- [ ] Trocar o 25 por 35
- [ ] Criar a tabela de novo
> O nome da coluna vale para quantas linhas houver.
2. Numa coluna da tabela, qual fórmula calcula 10% do valor de cada linha?
- [ ] =tbGastos[Valor]*10%
- [ ] =[Valor]+10%
- [x] =[@Valor]*10%
> O @ quer dizer "desta linha".
3. O que torna a referência com nomes melhor de ler?
- [ ] Ela é sempre mais curta
- [x] Ela diz o que está sendo somado
- [ ] Ela funciona sem o sinal de igual
> D2:D25 não conta nada sobre o conteúdo; tbGastos[Valor] conta.

### Tópico: Linha de totais e SUBTOTAL
Fontes: https://support.microsoft.com/pt-br/excel/get-started/total-the-data-in-an-excel-table, https://support.microsoft.com/pt-br/excel/functions/subtotal-function

#### Explicação
A função SOMA **não liga para o filtro**: soma também as linhas escondidas. Quem respeita o filtro é a **SUBTOTAL**:

`=SUBTOTAL(109;tbGastos[Valor])`

O primeiro número escolhe a conta:
- **101**: média;
- **103**: contar células preenchidas;
- **104** e **105**: maior e menor;
- **109**: soma.

Existe também a série de 1 a 11 (9 é a soma). A diferença está nas linhas que você **oculta à mão**: a série de 1 a 11 conta, a de 101 a 111 não conta. As escondidas por filtro ficam fora nas duas.

Na tabela isso já vem pronto: na guia **Design da Tabela**, marque **Linha de Totais**. Embaixo de cada coluna há uma setinha com Soma, Média, Contagem e outras. Por trás, é uma SUBTOTAL.

#### Exemplo
Ligue a Linha de Totais da tbGastos: aparece **7.008,00** embaixo de Valor. Filtre a Categoria Alimentação e o total vira **1.580,60**. Filtre também a Forma Cartão: **1.435,60**.

Na mesma hora, um `=SOMA(tbGastos[Valor])` em outra célula continua em 7.008,00.

#### Exercício
1. Ligue a Linha de Totais e troque a conta de Valor para **Média**.
2. Embaixo de Descrição, escolha **Contagem**.
3. Filtre só o Transporte. Quais são a média e a contagem?
4. Limpe o filtro e desligue a Linha de Totais, para continuar lançando gastos no fim da tabela.

Resultados: sem filtro, média de 292,00 e 24 gastos. Com Transporte, 120,90 e 5.

> Dica: quer só espiar um total? Selecione as células e olhe a barra de baixo da tela: ela mostra média, contagem e soma do que está visível.

#### Perguntas
- Qual função soma só as linhas visíveis de um filtro? | SUBTOTAL
- O que faz o 109 dentro da SUBTOTAL? | Escolhe a soma
- Onde se liga a Linha de Totais? | Na guia Design da Tabela

#### Questionário
1. A lista está filtrada em Lazer, mas o =SOMA(D2:D25) não mudou. Por quê?
- [ ] A SOMA só se refaz quando o filtro é limpo
- [x] A SOMA inclui as linhas escondidas
- [ ] Falta apertar F9
> Para acompanhar o filtro, use SUBTOTAL ou a Linha de Totais.
2. O que devolve =SUBTOTAL(103;tbGastos[Descrição]) com o filtro em Saúde?
- [x] A quantidade de gastos de Saúde
- [ ] A soma dos gastos de Saúde
- [ ] A quantidade total de gastos
> O 103 conta células preenchidas, e o filtro deixa só as de Saúde.
3. Qual é a diferença entre usar 9 e 109 na SUBTOTAL?
- [ ] O 9 faz média e o 109 faz soma
- [ ] O 109 é cem vezes maior
- [x] O 109 também ignora as linhas ocultas à mão
> Os dois somam e os dois respeitam o filtro.

# Prova: Listas e tabelas
1. Qual destas listas está pronta para filtrar e resumir?
- [x] Uma linha de títulos e um gasto por linha, com a data
- [ ] Um bloco para cada mês, com título e o total do mês embaixo
- [ ] Uma coluna para cada mês
> Uma linha por registro e uma coluna por tipo de informação servem para qualquer resumo.
2. Você quer a lista em ordem de categoria e, em cada uma, do maior para o menor valor. O que faz?
- [ ] Classifica por Categoria e, depois, de novo só por Valor
- [x] Usa Classificar com dois níveis: Categoria e Valor
- [ ] Filtra uma categoria de cada vez
> O segundo nível põe ordem dentro de cada grupo.
3. Com filtros em Categoria = Transporte e Forma = Pix, o que aparece?
- [ ] Tudo de Transporte e tudo do Pix
- [ ] Só o que não é Transporte
- [x] Só o que é Transporte e foi no Pix
> Filtros em colunas diferentes valem como E.
4. Qual é o cuidado mais importante antes de Remover Duplicatas?
- [ ] Tirar a formatação da lista, para a comparação dar certo
- [ ] Fechar as outras abas
- [x] Copiar a lista, porque as linhas são apagadas
> Conferir numa cópia evita perder registros bons.
5. O código 00812 virou 812 ao separar uma coluna. Como evitar?
- [x] Marcar a coluna como Texto no último passo
- [ ] Escolher Largura Fixa
- [ ] Aumentar as casas decimais depois de separar
> Número não guarda zeros à esquerda; texto guarda.
6. Qual fórmula soma os gastos de Saúde e continua certa quando a tabela crescer?
- [ ] =SOMASES(D2:D25;C2:C25;"Saúde")
- [x] =SOMASES(tbGastos[Valor];tbGastos[Categoria];"Saúde")
- [ ] =SOMA(tbGastos[Saúde])
> O intervalo fixo para na linha 25, e Saúde não é nome de coluna.
7. A Linha de Totais mostra 1.580,60 e um =SOMA ao lado mostra 7.008,00. O que explica?
- [ ] Um dos dois está com erro
- [x] A tabela está filtrada
- [ ] A SOMA conta duas vezes
> A Linha de Totais usa SUBTOTAL, que só vê as linhas visíveis.
8. Qual atalho do Excel em português cria uma tabela?
Resposta: Ctrl + Alt + T
> Também dá para usar Inserir › Tabela.

## Trilha: Regras visuais, validação e proteção
Descrição: Faça a planilha avisar o que importa, aceitar só o que está certo e resistir a acidentes.

Uma planilha boa trabalha por você de três jeitos: **mostra** o que precisa de atenção, **impede** o erro de digitação antes que ele entre e **protege** as fórmulas de um clique errado.

Os exemplos usam a tabela **tbGastos**, da aba Base, montada na trilha Listas e tabelas. A aba **Consulta**, da parte 2, volta no fim para virar uma tela que qualquer pessoa usa sem estragar.

Ao terminar, você consegue entregar uma planilha para outra pessoa preencher e recebê-la de volta inteira.

### Tópico: Formatação condicional: destacar o que importa
Fontes: https://support.microsoft.com/pt-br/excel/use-conditional-formatting-to-highlight-information-in-excel, https://www.hashtagtreinamentos.com/formatacao-condicional-no-excel

#### Explicação
**Formatação condicional** é uma cor que aparece sozinha quando uma condição é verdadeira. Mudou o valor, a cor muda junto.

Selecione as células e vá em **Página Inicial › Formatação Condicional**. Os dois primeiros grupos resolvem a maior parte dos casos:
- **Realçar Regras das Células**: É Maior do que, É Menor do que, Está Entre, É Igual a, Texto que Contém, Uma Data que Ocorre, Valores Duplicados;
- **Regras de Primeiros/Últimos**: 10 Primeiros Itens, Primeiros 10%, Acima da Média.

O número 10 pode ser trocado na hora: 5 primeiros, 3 últimos.

A regra muda só a **aparência**. O valor da célula continua o mesmo, e as contas não percebem nada.

Use com economia: uma cor chama a atenção, cinco cores não chamam nenhuma.

#### Exemplo
Na Base, selecione os valores (D2:D25) e use **É Maior do que** com **300**. Ficam pintados **6** gastos: os três aluguéis, dois Supermercados e a Ceia. Troque o Cinema de 48 para 480 e veja a cor aparecer. Volte para 48.

#### Exercício
1. Faça a regra do exemplo.
2. Selecione a coluna Forma e pinte as células que contêm **Cartão**. Quantas são?
3. Em Valor, destaque os **5 primeiros** com outra cor.
4. Apague tudo: Formatação Condicional › **Limpar Regras** › Limpar Regras da Planilha Inteira.

Resultados: 12 no Cartão; os 5 primeiros são os três aluguéis, o Supermercado de 410,00 e a Ceia.

> Dica: escolha vermelho para o que pede ação e uma cor neutra para o que é só informação. Quem abre a planilha entende sem legenda.

#### Perguntas
- O que a formatação condicional muda na célula? | Só a aparência; o valor continua igual
- Onde ela fica? | Na guia Página Inicial

#### Questionário
1. Uma célula ficou vermelha pela regra "maior que 300". Você muda o valor para 100. O que acontece?
- [ ] Continua vermelha até você limpar
- [x] A cor some sozinha
- [ ] Aparece um erro
> A condição deixou de ser verdadeira, então o formato sai.
2. Como destacar os três menores valores de uma coluna?
- [ ] Realçar Regras das Células, É Menor do que, com 3 no lugar do valor
- [ ] Classificar e pintar à mão
- [x] Regras de Primeiros/Últimos, 10 Últimos Itens, trocando 10 por 3
> O número da regra pode ser mudado na janela.
3. Por que não vale a pena usar muitas cores?
- [x] Porque, se tudo se destaca, nada se destaca
- [ ] Porque o Excel aceita só duas cores por planilha
- [ ] Porque as fórmulas ficam erradas
> A cor serve para guiar o olho até o que importa.

### Tópico: Barras, escalas e ícones
Fontes: https://support.microsoft.com/pt-br/excel/use-conditional-formatting-to-highlight-information-in-excel

#### Explicação
Em vez de pintar ou não pintar, estas três opções mostram o **tamanho** de cada valor:
- **Barras de Dados**: um gráfico dentro da célula, bom para comparar;
- **Escalas de Cor**: do claro ao escuro, bom para tabelas grandes;
- **Conjuntos de Ícones**: setas, semáforos e estrelas, bons para dizer se está bem ou mal.

O Excel define os limites pelo **menor e maior valor** da seleção. Isso funciona quando os números são parecidos. Um valor muito alto estica a régua e deixa todos os outros iguais.

A saída é definir os limites você mesmo: **Gerenciar Regras › Editar Regra** e troque o Tipo de Automático ou Porcentagem para **Número**.

Na mesma janela, **Mostrar Barra Somente** (ou Mostrar Ícone Somente) esconde o número e deixa só o desenho.

#### Exemplo
Aplique Barras de Dados em D2:D25. Os três aluguéis de 1.200,00 enchem a célula, e o resto vira uma linha fina.

Edite a regra e ponha **Máximo**: Número, **500**. Agora dá para comparar Supermercado, Gasolina e Luz. Os aluguéis continuam cheios, pois passam do limite.

#### Exercício
1. Faça as barras do exemplo e ajuste o máximo.
2. Limpe e aplique o **semáforo de 3 cores**. Quem fica verde?
3. Edite a regra: clique em **Inverter Ordem dos Ícones** e use Número, com vermelho a partir de **300** e amarelo a partir de **100**. Conte cada cor.
4. Limpe as regras.

Resultados: no passo 2, só os três aluguéis ficam verdes, e todo o resto, vermelho. No passo 3: **6** vermelhos, **9** amarelos e **9** verdes.

> Dica: em gastos, "alto" é ruim; em vendas, "alto" é bom. Confira sempre se a cor verde está do lado certo.

#### Perguntas
- Por que um valor muito alto estraga as barras? | Porque estica a régua e deixa os outros quase iguais
- Como corrigir os limites? | Editar a regra e trocar o tipo para Número

#### Questionário
1. Você quer comparar as vendas de 15 lojas sem fazer um gráfico. O que usa?
- [ ] Valores Duplicados
- [x] Barras de Dados
- [ ] Texto que Contém
> A barra mostra o tamanho de cada valor dentro da própria célula.
2. O semáforo deixou quase tudo vermelho, embora os valores estejam bons. O que verificar?
- [x] Os limites da regra, que saíram do menor e do maior valor
- [ ] A largura da coluna
- [ ] A ordem das linhas, porque o semáforo pinta de cima para baixo
> Um valor fora do comum puxa os limites. Troque para Número e defina os seus.
3. Num controle de gastos, o semáforo mostra verde nos gastos altos. Como resolver?
- [ ] Trocar os valores por negativos
- [ ] Apagar a coluna
- [x] Inverter a ordem dos ícones
> O padrão entende que maior é melhor. Em gastos, é o contrário.

### Tópico: Pintar a linha inteira com uma fórmula
Fontes: https://support.microsoft.com/pt-br/excel/use-conditional-formatting-to-highlight-information-in-excel, https://www.youtube.com/watch?v=Fx9XctFscmA, https://www.youtube.com/watch?v=gCMy94LlKog

#### Explicação
As regras prontas pintam só a célula que olham. Para pintar a **linha toda** por causa de uma coluna, você escreve a condição:

1. selecione **todos os dados**, sem os títulos (A2:E25), começando por A2;
2. **Formatação Condicional › Nova Regra › Usar uma fórmula para determinar quais células devem ser formatadas**;
3. escreva a fórmula **para a primeira linha**;
4. em **Formatar**, escolha a cor.

A fórmula precisa responder VERDADEIRO ou FALSO:

`=$C2="Moradia"`

O segredo é o cifrão **antes da letra**: ele prende a coluna C e deixa a linha andar. Cada célula da linha 2 olha para C2, cada célula da linha 3 olha para C3.

Valem as funções que você já conhece:
- `=E($E2="Cartão";$D2>200)`: duas condições;
- `=DIA.DA.SEMANA($A2;2)>5`: fim de semana;
- `=$D2>$H$1`: limite escrito numa célula.

#### Exemplo
Com A2:E25 selecionado e a regra `=$C2="Moradia"`, seis linhas ficam pintadas: três aluguéis e três contas de luz.

Sem o cifrão, `=C2="Moradia"` pinta só a coluna A: cada coluna passa a olhar para uma coluna diferente.

#### Exercício
1. Pinte as linhas de Moradia.
2. Apague essa regra e pinte os gastos no Cartão acima de 200.
3. Escreva **250** em H1 e faça a regra do limite numa cor diferente. Quantas linhas? Mude H1 para 100 e veja a lista reagir.
4. Pinte os gastos feitos em sábados e domingos.

Resultados: 6; 6; 8, que viram 15 com o limite de 100; 5 no fim de semana. Limpe as regras no final.

> Dica: teste a fórmula numa coluna vazia ao lado antes de criar a regra. Se ela der VERDADEIRO nas linhas certas, vai funcionar na formatação.

#### Perguntas
- Onde vai o cifrão para pintar a linha inteira? | Antes da letra da coluna, como em $C2
- Para qual linha se escreve a fórmula da regra? | Para a primeira linha selecionada
- O que a fórmula da regra precisa responder? | VERDADEIRO ou FALSO

#### Questionário
1. Você selecionou A2:E25 e quer pintar as linhas pagas no Pix (coluna E). Qual fórmula usa?
- [x] =$E2="Pix"
- [ ] =E$2="Pix"
- [ ] =$E$2="Pix"
> Com a linha travada, todas olhariam só para E2.
2. A regra pintou as linhas erradas, sempre uma abaixo da certa. Qual é a causa provável?
- [ ] A fórmula usa o cifrão antes da letra da coluna, e isso desce a regra uma linha
- [x] A seleção começou na linha 2, mas a fórmula foi escrita para a linha 1
- [ ] Falta uma linha de totais
> A fórmula vale para a primeira linha selecionada e anda a partir dela.
3. Por que pôr o limite numa célula em vez de escrever 250 na regra?
- [ ] Porque a regra não aceita números digitados na fórmula
- [ ] Porque deixa a planilha mais leve
- [x] Porque dá para mudar o limite sem abrir a regra
> É a mesma ideia do número solto na fórmula: ele merece uma célula própria.

### Tópico: Gerenciar regras sem bagunça
Fontes: https://support.microsoft.com/pt-br/excel/use-conditional-formatting-to-highlight-information-in-excel

#### Explicação
As regras não aparecem na célula, por isso se acumulam sem ninguém ver. O lugar de arrumar é **Formatação Condicional › Gerenciar Regras**.

Primeiro, em **Mostrar regras de formatação para**, escolha **Esta Planilha**. Aí aparecem todas, cada uma com:
- a **condição** e o formato;
- **Aplica-se a**: as células onde ela vale. Dá para corrigir ali mesmo;
- **Parar Se Verdadeiro**: se esta valer, as de baixo nem são olhadas.

A **ordem importa**. Se duas regras querem pintar a mesma célula de cores diferentes, vale a que está **mais acima**. Regra nova entra sempre no topo; use as setinhas para mudar.

Quando os efeitos não brigam, os dois aparecem: uma regra põe o fundo e a outra, o negrito.

De onde vem a bagunça: **copiar e colar** células leva as regras junto e vai dividindo o "Aplica-se a" em pedacinhos. Para evitar, cole só os **valores**.

#### Exemplo
Na Base, crie duas regras para A2:E25: Moradia em **verde** e, depois, valores acima de 250 em **vermelho**. As três linhas de Aluguel atendem às duas e ficam **vermelhas**, porque a segunda regra entrou por cima.

Em Gerenciar Regras, suba a de Moradia: os aluguéis ficam verdes.

#### Exercício
1. Faça o exemplo e inverta a ordem das regras.
2. Mude a regra do valor para mudar só a **fonte para negrito**, sem cor de fundo. O que acontece com os aluguéis?
3. Copie a linha 3 e cole numa aba vazia. Abra Gerenciar Regras lá.
4. Limpe as regras das duas abas.

Resultados: no passo 2, os aluguéis ficam verdes **e** em negrito, porque os efeitos não brigam. No passo 3, as regras foram junto com a cópia.

> Dica: planilha lenta e com cores estranhas? Abra Gerenciar Regras em Esta Planilha. É comum achar dezenas de cópias da mesma regra.

#### Perguntas
- Se duas regras brigam pela mesma cor, qual vale? | A que está mais acima na lista
- Como ver todas as regras de uma aba? | Gerenciar Regras, mostrando Esta Planilha
- O que costuma multiplicar as regras? | Copiar e colar células com tudo

#### Questionário
1. Você criou uma regra nova. Em que posição ela entra?
- [ ] No fim da lista, valendo menos que as outras
- [ ] Em ordem alfabética
- [x] No topo, valendo mais que as outras
> Se ela atrapalhar uma regra antiga, desça com a setinha.
2. Para que serve o campo Aplica-se a?
- [x] Dizer em quais células a regra vale
- [ ] Escolher a cor
- [ ] Definir quem pode abrir o arquivo
> Dá para aumentar ou corrigir o intervalo ali, sem refazer a regra.
3. Como colar um valor de outra lista sem trazer as regras de cor dela?
- [ ] Ctrl + V normal
- [x] Colar só os valores
- [ ] Pincel de Formatação
> O Pincel copia exatamente o que você não quer: a aparência e as regras.

### Tópico: Lista suspensa: escolher em vez de digitar
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-drop-down-list, https://support.microsoft.com/pt-br/excel/add-or-remove-items-from-a-drop-down-list, https://www.hashtagtreinamentos.com/lista-suspensa-no-excel, https://www.youtube.com/watch?v=psxoSPYeC4I

#### Explicação
A melhor forma de não ter "Cartão", "cartao" e "Crédito" na mesma coluna é **não deixar digitar**. A lista suspensa mostra as opções numa setinha.

Selecione as células e vá em **Dados › Validação de Dados**. Em **Permitir**, escolha **Lista**. Em **Fonte**, há dois jeitos:
- **digitar as opções** com ponto e vírgula: `Cartão;Pix;Dinheiro`. Serve para listas curtas que não mudam;
- **apontar para células** com as opções. É o melhor: muda a lista num lugar só.

Se as opções estiverem numa **tabela**, a lista suspensa cresce junto: escreveu uma categoria nova no fim da tabela, ela já aparece na setinha.

Deixe marcado **Menu suspenso na célula**; sem isso, a setinha não aparece.

Pelo teclado, **Alt + seta para baixo** abre a lista.

#### Exemplo
Crie a aba **Listas**. Em A1 escreva **Categoria** e, embaixo, as cinco categorias; transforme em tabela com o nome **tbCategorias**. Em C1 escreva **Forma** e, embaixo, Cartão e Pix; tabela **tbFormas**.

Na Base, selecione C2:C25, abra a Validação, escolha Lista e, em Fonte, selecione as cinco categorias na aba Listas. Aparece `=Listas!$A$2:$A$6`.

#### Exercício
1. Faça a lista da Categoria e a da Forma.
2. Tente digitar **Viagem** na coluna Categoria. O que acontece?
3. Acrescente **Educação** no fim da tbCategorias e abra a setinha na Base.
4. Crie uma linha nova na tbGastos com Tab. Ela já tem as setinhas? Exclua a linha e a categoria Educação.

Resultados: Viagem é recusada; Educação aparece sozinha; a linha nova já vem com as listas, porque a tabela leva a validação junto.

> Dica: guarde todas as listas numa aba só, chamada Listas. Quem for manter a planilha acha tudo no mesmo lugar.

#### Perguntas
- Onde se cria uma lista suspensa? | Dados › Validação de Dados, permitindo Lista
- Como fazer a lista suspensa crescer sozinha? | Pondo as opções numa tabela
- Qual atalho abre a setinha? | Alt + seta para baixo

#### Questionário
1. As opções de uma lista mudam todo mês. Qual fonte é melhor?
- [ ] Digitar as opções na janela, separadas por ponto e vírgula
- [x] Apontar para uma tabela com as opções
- [ ] Escrever as opções num comentário
> Basta mudar a tabela, sem abrir a validação de cada coluna.
2. No Excel em português, como separar as opções digitadas em Fonte?
- [ ] Com vírgula
- [ ] Com espaço
- [x] Com ponto e vírgula
> É o mesmo separador das funções.
3. A validação existe, mas a setinha não aparece na célula. O que conferir?
- [x] Se Menu suspenso na célula está marcado
- [ ] Se a coluna está classificada em ordem alfabética
- [ ] Se há filtro ligado
> Sem essa opção, a regra vale, mas a pessoa não vê a lista.

### Tópico: Validar números e datas, com aviso claro
Fontes: https://support.microsoft.com/pt-br/excel/get-started/apply-data-validation-to-cells, https://support.microsoft.com/pt-br/excel/more-on-data-validation, https://www.hashtagtreinamentos.com/validacao-de-dados

#### Explicação
A mesma janela controla outros tipos de dado. Em **Permitir**:
- **Número inteiro** e **Decimal**: entre dois valores, maior que, menor que;
- **Data** e **Hora**: dentro de um período;
- **Comprimento do texto**: um CPF com 11 números, por exemplo;
- **Personalizado**: uma fórmula que dá VERDADEIRO quando o dado é aceito.

As outras duas abas da janela falam com quem preenche:
- **Mensagem de Entrada**: aparece ao clicar na célula, **antes** do erro;
- **Alerta de Erro**: aparece depois. O estilo **Parar** recusa; **Aviso** e **Informações** alertam, mas deixam passar.

Dois limites que pegam muita gente:
- a validação **não confere o que já estava digitado**. Use **Dados › Validação de Dados › Circular Dados Inválidos** para achar;
- **colar** por cima ignora a regra e ainda a apaga da célula.

#### Exemplo
Na Base, para a coluna Valor: Permitir **Decimal**, **maior do que**, 0. Na Mensagem de Entrada: "Só o número, sem R$". No Alerta de Erro, estilo Parar: "O valor precisa ser maior que zero".

Para um código que não pode se repetir, na aba Produtos, selecione A2:A100 e use Personalizado: `=CONT.SE($A$2:$A$100;A2)=1`.

#### Exercício
1. Faça a regra do Valor e tente digitar **-50** e **abc**.
2. Na coluna Data, aceite só datas entre 01/01/2026 e 31/12/2026. Teste com 05/03/2025.
3. Faça a regra do código na aba Produtos e tente repetir o 103.
4. Troque a regra do Valor para **menor ou igual a 1000** e use Circular Dados Inválidos. O que é marcado? Depois volte para maior do que 0.

Resultados: os testes dos passos 1, 2 e 3 são recusados. No passo 4, os três aluguéis ganham um círculo vermelho; tire em Limpar Círculos de Validação.

> Dica: escreva a mensagem dizendo **o que fazer**, e não só o que deu errado. "Use uma data de 2026" ajuda; "Valor inválido" não.

#### Perguntas
- Qual estilo de alerta recusa mesmo o dado errado? | Parar
- A validação confere o que já estava na célula? | Não; use Circular Dados Inválidos
- O que acontece ao colar por cima de uma célula com validação? | A regra é ignorada e apagada

#### Questionário
1. Você quer avisar que o valor está alto, mas deixar a pessoa continuar. Qual estilo usa?
- [ ] Parar
- [ ] Nenhum, tire o alerta
- [x] Aviso
> Parar não deixa seguir. Aviso pergunta se quer continuar.
2. A regra "maior que zero" foi criada hoje, e a lista antiga tem um -20. O que acontece com ele?
- [x] Fica lá até alguém corrigir
- [ ] É apagado
- [ ] Vira zero
> A regra só age na hora de digitar. Circular Dados Inválidos mostra os antigos.
3. Qual opção aceita uma fórmula como regra?
- [ ] Comprimento do texto
- [x] Personalizado
- [ ] Lista
> A fórmula precisa dar VERDADEIRO para o dado ser aceito.

### Tópico: Uma lista que depende da outra
Fontes: https://www.hashtagtreinamentos.com/lista-suspensa-condicionada-excel, https://support.microsoft.com/pt-br/excel/functions/indirect-function, https://www.youtube.com/watch?v=qRemUr6FP38

#### Explicação
Você escolhe **Transporte** e a segunda lista mostra só Táxi, Gasolina e Ônibus. É a lista **dependente**, comum em cadastros.

O truque usa dois recursos:
- um **nome** para cada grupo de células. O nome do grupo é igual à opção da primeira lista;
- a função **INDIRETO**, que transforma um texto em endereço: `=INDIRETO("B2")` traz o que está em B2, e `=INDIRETO(A2)` usa o nome que estiver **escrito** em A2.

Para criar os nomes de uma vez, selecione os grupos com os títulos e use **Fórmulas › Criar a partir da Seleção › Linha superior**.

Nomes não aceitam espaço. Um título como "Casa e jardim" vira `Casa_e_jardim`, e a fonte da lista passa a ser `=INDIRETO(SUBSTITUIR(A2;" ";"_"))`.

#### Exemplo
Numa aba Rascunho vazia, a partir de H1:
```
Alimentação  Transporte  Lazer
Mercado      Táxi        Cinema
Feira        Gasolina    Teatro
Restaurante  Ônibus      Presentes
```
Selecione H1:J4 e crie os nomes pela linha superior. Em A2, uma lista com `Alimentação;Transporte;Lazer`. Em B2, uma lista com a fonte `=INDIRETO(A2)`.

Escolha Transporte em A2: a setinha de B2 mostra Táxi, Gasolina e Ônibus.

#### Exercício
1. Monte o exemplo. Se o Excel avisar que a fonte resulta em erro, é porque A2 está vazia: confirme mesmo assim.
2. Escolha **Lazer** e **Cinema**. Depois mude A2 para **Transporte**. O que aparece em B2?
3. Copie A2:B2 para as cinco linhas de baixo e teste.
4. Em Fórmulas › **Gerenciador de Nomes**, ache os três nomes criados.

Resultado do passo 2: B2 continua com Cinema. A segunda lista não se limpa sozinha, então escolha de novo sempre que mudar a primeira.

> Dica: destaque esse descuido com uma regra visual em B2: `=CONT.SE(INDIRETO($A2);$B2)=0`. A célula fica colorida quando o item não é daquele grupo.

#### Perguntas
- O que a função INDIRETO faz? | Transforma um texto em endereço ou nome de células
- O que precisa ser igual para a lista dependente funcionar? | O nome do grupo e a opção da primeira lista
- O que acontece com a segunda lista quando a primeira muda? | Fica com o item antigo até alguém escolher outro

#### Questionário
1. A2 tem o texto Lazer, e existe um grupo de células chamado Lazer. O que =INDIRETO(A2) traz?
- [ ] A palavra Lazer
- [x] As células do grupo Lazer
- [ ] O endereço de A2
> INDIRETO lê o texto e o usa como nome ou endereço.
2. A primeira lista tem a opção "Casa e jardim". Por que =INDIRETO(A2) falha?
- [x] Porque nomes de grupo não aceitam espaço
- [ ] Porque o texto é longo demais para virar nome
- [ ] Porque falta o cifrão
> O nome vira Casa_e_jardim; troque os espaços com SUBSTITUIR.
3. Onde se vê e se apaga um nome criado por engano?
- [ ] Em Dados › Filtro
- [ ] Em Revisão › Comentários
- [x] Em Fórmulas › Gerenciador de Nomes
> Ali estão todos os nomes do arquivo e as células de cada um.

### Tópico: Proteger a aba sem travar quem usa
Fontes: https://support.microsoft.com/pt-br/excel/protect-a-worksheet, https://support.microsoft.com/pt-br/excel/lock-cells-to-protect-them-in-excel, https://support.microsoft.com/pt-br/excel/get-started/lock-or-unlock-specific-areas-of-a-protected-worksheet, https://www.hashtagtreinamentos.com/protecao-de-celulas-no-excel

#### Explicação
Proteger uma aba evita que alguém apague uma fórmula sem querer. São **dois passos**, e a ordem confunde muita gente:

1. **Libere** as células que podem ser preenchidas: selecione, **Ctrl + 1**, aba **Proteção** e desmarque **Bloqueadas**.
2. **Ligue** a proteção: **Revisão › Proteger Planilha**.

Por que nessa ordem? Toda célula já nasce **bloqueada**, mas o bloqueio só vale quando a proteção é ligada. Se você pular o primeiro passo, trava tudo.

Na janela do segundo passo:
- a **senha** é opcional. Sem senha, qualquer pessoa desliga, mas o acidente já foi evitado;
- a lista de permissões diz o que continua liberado, como **Classificar** ou **Usar Filtro Automático**.

Para esconder uma fórmula, marque também **Ocultas** na aba Proteção: a célula mostra o resultado, e a barra de fórmulas fica vazia.

Atenção: numa aba protegida, a **tabela não cresce**. Proteja telas de consulta, e não a aba onde você lança dados.

#### Exemplo
A aba **Consulta** (parte 2) tem uma célula para preencher, **B1**, e o resto são fórmulas.
1. Em B1, crie uma lista suspensa com a tabela de categorias da aba Listas.
2. Com B1 selecionada, Ctrl + 1 › Proteção › desmarque Bloqueadas.
3. Revisão › Proteger Planilha, sem senha. Desmarque **Selecionar células bloqueadas**.

Agora só dá para clicar em B1. A pessoa troca a categoria e tudo se refaz.

#### Exercício
1. Proteja a Consulta como no exemplo e troque a categoria.
2. Tente apagar a fórmula de B3.
3. Desproteja em **Revisão › Desproteger Planilha**, marque B3 como Oculta e proteja de novo. Libere a seleção de células bloqueadas e clique em B3.
4. Desproteja no final.

Resultados: no passo 2 não dá nem para clicar; no passo 3, B3 mostra o total, mas a barra de fórmulas fica vazia.

> Dica: pinte as células liberadas de uma cor clara. Quem abrir a planilha sabe na hora onde pode escrever.

#### Perguntas
- Quais são os dois passos para proteger uma aba? | Desbloquear as células que podem mudar e depois proteger a planilha
- Por que tudo trava quando se pula o primeiro passo? | Porque toda célula já nasce bloqueada
- O que acontece com uma tabela numa aba protegida? | Ela não cresce quando se digita embaixo

#### Questionário
1. Você protegeu a aba e agora ninguém consegue digitar em lugar nenhum. O que faltou?
- [ ] Criar uma senha para cada pessoa que vai preencher
- [x] Desbloquear antes as células de preenchimento
- [ ] Salvar em outro formato
> Desproteja, libere as células em Ctrl + 1 › Proteção e proteja de novo.
2. Para que serve proteger sem senha?
- [ ] Para dividir a aba entre várias pessoas
- [ ] Para esconder a aba de quem não deve ver os dados
- [x] Para evitar acidentes, como apagar uma fórmula
> Quem quiser mudar consegue, mas não por engano.
3. Em qual aba a proteção costuma atrapalhar?
- [x] Na que tem a tabela onde você lança dados
- [ ] Na de consulta
- [ ] Na de resumo, onde só existem fórmulas prontas
> A tabela protegida para de crescer com as linhas novas.

### Tópico: Senhas: aba, estrutura e arquivo
Fontes: https://support.microsoft.com/pt-br/excel/protection-and-security-in-excel, https://support.microsoft.com/pt-br/excel/get-started/protect-an-excel-file, https://support.microsoft.com/pt-br/excel/protect-a-workbook, https://www.hashtagtreinamentos.com/proteger-planilha-excel

#### Explicação
O Excel tem três proteções diferentes, e só uma delas guarda segredo:
- **Aba** (Revisão › Proteger Planilha): evita mexer nas células. A própria Microsoft avisa que **não é segurança**;
- **Estrutura** (Revisão › Proteger Pasta de Trabalho): evita criar, apagar, renomear, mover e reexibir abas;
- **Arquivo** (Arquivo › Informações › Proteger Pasta de Trabalho › **Criptografar com Senha**): sem a senha, o arquivo não abre.

Pense numa casa: a primeira é a capa do sofá, a segunda é a posição dos móveis e a terceira é a chave da porta.

Três avisos:
- **esqueceu a senha do arquivo? Acabou.** A Microsoft não recupera;
- **ocultar uma aba não protege nada**: qualquer um reexibe com o botão direito;
- pela **web** dá para abrir um arquivo com senha, mas a senha se cria e se tira no aplicativo do computador.

#### Exemplo
Você vai mandar a planilha para alguém preencher. As fórmulas podem ser vistas, mas não estragadas: **proteja a aba**, sem senha.

Agora a planilha tem salários. Aí é **senha no arquivo**, enviada por outro caminho: o arquivo por e-mail e a senha por mensagem ou telefone.

#### Exercício
1. Faça uma cópia da planilha de treino e trabalhe só na cópia.
2. Proteja a **estrutura** e tente renomear uma aba.
3. Desproteja a estrutura e crie uma senha para o **arquivo**. Feche, abra e teste.
4. Tire a senha: mesmo caminho, apague o que está no campo e confirme.
5. Diga qual proteção usar para: um modelo que a equipe preenche; um arquivo com CPFs; um painel em que ninguém pode apagar abas.

Resultados do passo 5: aba, arquivo e estrutura, nessa ordem.

> Dica: guarde a senha num gerenciador de senhas antes de fechar o arquivo. "Depois eu anoto" é como se perde uma planilha de anos.

#### Perguntas
- Qual proteção impede que o arquivo seja aberto? | Criptografar com Senha
- Proteger a aba serve para guardar segredo? | Não, só evita alterações por engano
- Dá para recuperar a senha de um arquivo do Excel? | Não, a Microsoft não recupera

#### Questionário
1. Você vai mandar por e-mail uma planilha com os CPFs dos clientes. O que usa?
- [ ] Ocultar a coluna dos CPFs
- [x] Senha para abrir o arquivo
- [ ] Proteger a aba com senha
> Só a senha do arquivo impede a leitura. Coluna oculta aparece com dois cliques.
2. Uma pessoa vive apagando abas sem querer. O que resolve?
- [ ] Proteger a planilha
- [ ] Criar uma lista suspensa com o nome das abas
- [x] Proteger a estrutura da pasta de trabalho
> Com a estrutura protegida, as opções de excluir e renomear abas ficam apagadas.
3. Qual é o risco de pôr senha para abrir um arquivo?
- [x] Se ela for esquecida, o arquivo se perde
- [ ] As fórmulas param de funcionar
- [ ] O arquivo não pode mais ser copiado
> Guarde a senha antes de fechar, em lugar seguro.

# Prova: Regras visuais, validação e proteção
1. Uma célula fica vermelha quando o valor passa de 300. O que essa regra muda?
- [ ] O valor da célula
- [x] Só a aparência da célula
- [ ] A fórmula da célula
> A cor não interfere em nenhuma conta.
2. As barras de dados estão quase todas iguais, e uma enche a célula. O que fazer?
- [x] Editar a regra e definir o máximo com um Número
- [ ] Apagar o maior valor
- [ ] Aumentar a largura da coluna até as barras mudarem
> Um valor fora do comum estica a régua; um máximo fixo resolve.
3. Dados em A2:E25. Qual regra pinta a linha inteira dos gastos de Lazer (coluna C)?
- [ ] =C$2="Lazer"
- [ ] =C2="Lazer"
- [x] =$C2="Lazer"
> O cifrão prende a coluna C, e a linha continua andando.
4. Duas regras pintam a mesma célula, uma de verde e outra de vermelho. Qual aparece?
- [ ] A mais antiga, porque foi criada primeiro na célula
- [x] A que está mais acima em Gerenciar Regras
- [ ] As duas, meio a meio
> A ordem da lista é a ordem de importância.
5. Como garantir que a coluna Categoria só receba nomes combinados?
- [ ] Proteger a aba
- [ ] Usar Remover Duplicatas todo mês na coluna Categoria
- [x] Criar uma lista suspensa com a Validação de Dados
> Escolher em vez de digitar acaba com os nomes parecidos.
6. A coluna tem validação "maior que zero", mas há um valor negativo nela. O que explica?
- [x] Ele já estava lá ou foi colado
- [ ] A validação só funciona com datas
- [ ] O negativo conta como maior que zero
> A regra só confere o que é digitado depois dela.
7. Qual é a ordem certa para proteger uma aba de preenchimento?
- [ ] Proteger a aba e depois desbloquear as células de preenchimento
- [x] Desbloquear as células de preenchimento e depois proteger
- [ ] Ocultar as fórmulas e salvar
> Com a proteção ligada, não dá mais para mudar quem está bloqueado.
8. Qual das três proteções impede que alguém abra e leia os dados: aba, estrutura ou arquivo?
Resposta: arquivo
> É a opção Criptografar com Senha, em Arquivo › Informações.

## Trilha: Tabela dinâmica
Descrição: Resuma centenas de linhas em segundos, sem escrever nenhuma fórmula.

A tabela dinâmica é o recurso que mais economiza tempo no Excel. Você arrasta os títulos da sua lista e ela monta os totais, as contagens e as comparações. Mudou a pergunta, arraste de novo.

Tudo aqui parte da tabela **tbGastos**, da aba Base: 24 gastos em outubro, novembro e dezembro, somando 7.008,00. Confira esse total antes de começar.

Ao terminar, você consegue responder quanto, onde, quando e o que mudou, e entregar um relatório que se atualiza com um clique.

### Tópico: A primeira tabela dinâmica
Fontes: https://support.microsoft.com/pt-br/excel/get-started/create-a-pivottable-to-analyze-worksheet-data, https://www.hashtagtreinamentos.com/tabela-dinamica-excel, https://www.youtube.com/watch?v=h5O-925-H5M

#### Explicação
Na aba Por categoria, você escreveu quinze fórmulas para resumir os gastos. A **tabela dinâmica** faz o mesmo com dois cliques.

Ela lê a sua lista, junta as linhas iguais e calcula. A lista original **não é alterada**.

Como criar:
1. clique em qualquer célula da **tbGastos**;
2. **Inserir › Tabela Dinâmica**;
3. confira se em Tabela/Intervalo aparece **tbGastos** e escolha **Nova Planilha**;
4. à direita aparece a lista de **campos**, que são os títulos das suas colunas.

Marque a caixinha de um campo e ele vai para o lugar mais provável: texto vira **linha**, número vira **soma**.

O que a lista precisa ter: títulos em todas as colunas, nenhuma linha vazia e um tipo de dado por coluna. É a "lista que funciona" do começo desta parte.

#### Exemplo
Crie a tabela dinâmica e chame a aba nova de **Dinâmica**. Marque **Categoria** e **Valor**. Aparece:
```
Alimentação      1580,6
Lazer             398
Moradia          4067,5
Saúde             357,4
Transporte        604,5
Total Geral      7008
```
São os mesmos números da aba Por categoria, sem nenhuma fórmula.

#### Exercício
1. Faça o exemplo e compare com a aba Por categoria.
2. Desmarque Categoria e marque **Forma**. Quanto foi no Pix?
3. Marque **Descrição** no lugar de Forma. Qual é o total do Supermercado?
4. Volte para Categoria e Valor.

Resultados: Pix 4.362,50 e Cartão 2.645,50; Supermercado 1.020,00.

> Dica: a lista de campos sumiu? Clique dentro da tabela dinâmica. Se ainda assim não aparecer, use o botão direito › **Mostrar Lista de Campos**.

#### Perguntas
- O que a tabela dinâmica faz com a lista original? | Nada, só lê e resume
- Onde se cria uma tabela dinâmica? | Inserir › Tabela Dinâmica
- O que são os campos? | Os títulos das colunas da lista

#### Questionário
1. O Excel recusa criar a tabela dinâmica e fala em nome de campo inválido. O que verificar?
- [x] Se alguma coluna está sem título
- [ ] Se há valores repetidos
- [ ] Se a lista tem mais de 100 linhas
> Cada coluna vira um campo, e campo precisa de nome.
2. Qual é a vantagem sobre as fórmulas SOMASES?
- [ ] Ela é a única que soma por categoria e por mês
- [x] Dá para mudar a pergunta sem reescrever nada
- [ ] Ela apaga as linhas repetidas
> Trocar Categoria por Forma leva um clique.
3. Ao marcar a caixinha de um campo de texto, para onde ele costuma ir?
- [ ] Valores
- [ ] Filtros
- [x] Linhas
> Texto vai para as linhas e número vai para os valores. Você pode arrastar depois.

### Tópico: Linhas, colunas, valores e filtros
Fontes: https://support.microsoft.com/pt-br/excel/get-started/use-the-field-list-to-arrange-fields-in-a-pivottable

#### Explicação
Embaixo da lista de campos há **quatro caixas**. Montar uma tabela dinâmica é decidir o que vai em cada uma:
- **Linhas**: o que aparece um embaixo do outro. "Por categoria";
- **Colunas**: o que se abre para o lado. "Em cada forma de pagamento";
- **Valores**: o que é calculado. "Quanto";
- **Filtros**: o que limita a tabela toda. "Só no Cartão".

O truque é falar a pergunta em voz alta: "**quanto** gastei **por categoria** **em cada forma**, **só** em dezembro?" Cada pedaço já diz a caixa.

Você arrasta os campos de uma caixa para outra e tira um campo arrastando para fora.

Se puser **dois campos em Linhas**, o segundo fica dentro do primeiro: Moradia, e embaixo Aluguel e Luz. A ordem na caixa muda a leitura.

Regra prática: em Colunas, ponha o campo com **poucas opções**. Muitas colunas obrigam a rolar para o lado.

#### Exemplo
Categoria em Linhas, Forma em Colunas e Valor em Valores:
```
             Cartão      Pix
Alimentação  1435,6    145
Lazer         350       48
Moradia                4067,5
Saúde         314,9     42,5
Transporte    545       59,5
```
Uma olhada mostra o que uma lista de 24 linhas escondia: Moradia é toda no Pix, e Alimentação é quase toda no Cartão.

#### Exercício
1. Monte a tabela do exemplo.
2. Tire Forma das Colunas e ponha em **Filtros**. Em cima da tabela, escolha **Cartão**. Qual é o total?
3. Volte o filtro para (Tudo), tire Forma e ponha **Descrição** embaixo de Categoria, em Linhas. Quanto foi de Luz?
4. Inverta a ordem dos dois campos e veja o que muda.

Resultados: 2.645,50 no Cartão; Luz, 467,50. No passo 4, cada descrição vira o grupo e a categoria fica dentro: os números são os mesmos, mas a leitura piora.

> Dica: não existe jeito de estragar os dados arrastando campos. Experimente à vontade e use Ctrl + Z se quiser voltar.

#### Perguntas
- Quais são as quatro caixas da tabela dinâmica? | Linhas, Colunas, Valores e Filtros
- Que tipo de campo vai bem em Colunas? | O que tem poucas opções
- O que acontece com dois campos em Linhas? | O segundo aparece dentro do primeiro

#### Questionário
1. "Quantos reais por mês, em cada categoria?" O que vai em Valores?
- [ ] Categoria
- [ ] Data
- [x] Valor
> Valores é o que se calcula. Data e Categoria organizam as linhas e as colunas.
2. Você quer ver o resumo inteiro só com os gastos do Pix. Onde põe a Forma?
- [ ] Em Valores
- [x] Em Filtros
- [ ] Fora da tabela
> Filtros limita a tabela toda sem ocupar linhas nem colunas.
3. A tabela ficou com 13 colunas, uma para cada descrição. Como melhorar?
- [x] Passar Descrição para Linhas
- [ ] Diminuir a letra
- [ ] Apagar descrições da lista
> Campo com muitas opções se lê melhor de cima para baixo.

### Tópico: Somar, contar e tirar a média
Fontes: https://support.microsoft.com/pt-br/excel/calculate-values-in-a-pivottable, https://support.microsoft.com/pt-br/excel/subtotal-and-total-fields-in-a-pivottable

#### Explicação
Um campo em Valores começa como **soma**. Para trocar a conta, clique num número com o botão direito:
- **Resumir Valores por**: Soma, Contagem, Média, Máx., Mín.;
- **Configurações do Campo de Valor**: as mesmas opções, mais o **nome** da coluna e o **formato do número**.

Você pode arrastar o **mesmo campo várias vezes** para Valores e ter total, quantidade e média lado a lado.

Arrume o formato pelo caminho certo: **Configurações do Campo de Valor › Formato do Número**. Assim ele vale para o campo inteiro e não se perde quando a tabela muda.

O nome da coluna também pode mudar: clique no título e escreva. Só não pode ser igual ao de um campo; no lugar de "Valor", use **Total**.

Apareceu **Contagem de Valor** sozinha? É sinal de que a coluna tem texto ou célula vazia. Conserte a lista antes de trocar para soma.

#### Exemplo
Categoria em Linhas e Valor três vezes em Valores, como Soma, Contagem e Média, com os nomes **Total**, **Gastos** e **Média**:
- Alimentação: 1.580,60 | 7 | 225,80
- Lazer: 398,00 | 3 | 132,67
- Moradia: 4.067,50 | 6 | 677,92
- Saúde: 357,40 | 3 | 119,13
- Transporte: 604,50 | 5 | 120,90

No Total Geral, a média é **292,00**: são 7.008,00 divididos por 24 gastos, e não a média das cinco médias.

#### Exercício
1. Monte a tabela do exemplo, com duas casas decimais.
2. Troque a Média pelo **Máx.** e diga qual é o maior gasto de Transporte.
3. Troque Categoria por Forma. Qual das duas tem o gasto médio maior?

Resultados: 195,00; o Pix, com 363,54, contra 220,46 do Cartão, porque o aluguel entra no Pix.

> Dica: média alta nem sempre quer dizer hábito caro. Um gasto grande puxa tudo. Olhe a quantidade junto antes de concluir.

#### Perguntas
- Como trocar soma por média na tabela dinâmica? | Botão direito num número › Resumir Valores por
- O que indica uma Contagem de Valor que apareceu sozinha? | Que há texto ou célula vazia na coluna
- Onde mudar o formato dos números para não se perder? | Configurações do Campo de Valor › Formato do Número

#### Questionário
1. Você quer saber quantas vezes comprou em cada categoria. Qual conta usa?
- [ ] Soma
- [x] Contagem
- [ ] Máx.
> Contagem dá o número de linhas de cada grupo.
2. A média do Total Geral não é a média das médias. Por quê?
- [ ] Porque o Excel arredonda as médias antes de somar tudo
- [ ] Porque falta uma categoria
- [x] Porque ela é calculada com todas as linhas juntas
> São 24 gastos no cálculo, e não cinco números.
3. O Excel recusa mudar o título da coluna para "Valor". Por quê?
- [x] Já existe um campo com esse nome
- [ ] Título não pode ter cinco letras
- [ ] A tabela está protegida
> Use outro nome, como Total ou Valor gasto.

### Tópico: Porcentagens sem fórmula
Fontes: https://support.microsoft.com/pt-br/excel/show-different-calculations-in-pivottable-value-fields

#### Explicação
"Quanto é 4.067,50?" diz pouco. "Moradia é 58% do que gasto" diz muito. A tabela dinâmica faz isso sozinha.

Clique num número com o botão direito e escolha **Mostrar Valores Como**:
- **% do Total Geral**: a parte de cada um no total de tudo;
- **% do Total da Coluna**: a parte dentro daquela coluna, que soma 100% embaixo;
- **% do Total da Linha**: a parte dentro daquela linha, que soma 100% para o lado;
- **Soma Acumulada em**: vai juntando, mês a mês;
- **Diferença de** e **% Diferença de**: compara com o anterior.

Para ver o valor **e** a porcentagem, arraste o campo Valor duas vezes e mude só o segundo.

Para voltar ao normal: Mostrar Valores Como › **Sem Cálculo**.

A escolha entre coluna e linha depende da pergunta. Pense no que deve dar **100%**.

#### Exemplo
Categoria em Linhas, Valor duas vezes. No segundo, **% do Total Geral**:
- Moradia: 58,04%
- Alimentação: 22,55%
- Transporte: 8,63%
- Lazer: 5,68%
- Saúde: 5,10%

Com Forma em Colunas e **% do Total da Linha**, você vê como cada categoria é paga: Transporte é 90,16% no Cartão e 9,84% no Pix.

#### Exercício
1. Monte a primeira tabela do exemplo.
2. Ponha Forma em Colunas, com um Valor só, em **% do Total da Coluna**. Quanto do Pix foi para Moradia?
3. Troque para **% do Total da Linha**. Quanto de Alimentação foi no Cartão?
4. Volte para Sem Cálculo.

Resultados: 93,24%; 90,83%.

> Dica: antes de escolher, complete a frase "100% é...". Se a resposta for "todo o Pix", é a coluna. Se for "toda a Alimentação", é a linha.

#### Perguntas
- Onde ficam as porcentagens prontas? | Botão direito num número › Mostrar Valores Como
- O que soma 100% em % do Total da Coluna? | Cada coluna, de cima para baixo
- Como mostrar o valor e a porcentagem juntos? | Pondo o campo Valor duas vezes e mudando só um

#### Questionário
1. Categorias nas linhas e meses nas colunas. Você quer saber a parte de cada categoria dentro de cada mês. O que usa?
- [ ] % do Total da Linha
- [x] % do Total da Coluna
- [ ] % do Total Geral
> O mês está na coluna, e ele é que deve dar 100%.
2. A mesma tabela em % do Total da Linha mostra o quê?
- [ ] A parte de cada categoria no ano
- [ ] Quanto o gasto de cada categoria cresceu de um mês para o outro
- [x] Como o gasto de cada categoria se dividiu entre os meses
> Cada linha é uma categoria e soma 100% para o lado.
3. Como desfazer a porcentagem e ver os reais de novo?
- [x] Mostrar Valores Como, opção Sem Cálculo
- [ ] Criar a tabela de novo
- [ ] Apagar o campo da lista original
> É só uma forma de mostrar; o valor continua guardado.

### Tópico: Agrupar por mês, trimestre e ano
Fontes: https://support.microsoft.com/pt-br/excel/get-started/group-or-ungroup-data-in-a-pivottable

#### Explicação
A lista tem dias, mas a pergunta quase sempre é sobre **meses**. Você não precisa criar uma coluna Mês: a tabela dinâmica agrupa as datas.

Arraste **Data** para Linhas. Nas versões mais novas, os meses aparecem sozinhos. Para escolher:
1. clique com o botão direito em qualquer **data ou mês** da tabela;
2. **Agrupar**;
3. marque um ou mais níveis: Dias, **Meses**, **Trimestres**, **Anos**.

Marque sempre **Meses e Anos** juntos se a lista passa de um ano. Só com Meses, janeiro de 2026 e janeiro de 2027 viram uma linha só.

Para desfazer: botão direito › **Desagrupar**.

Se aparecer **Não é possível agrupar esta seleção**, há uma data que virou texto ou uma célula vazia na coluna. Volte à lista, filtre a coluna Data e conserte.

Também dá para agrupar **números** em faixas, e **textos** à mão: selecione alguns itens com Ctrl, botão direito, Agrupar.

#### Exemplo
Data em Linhas, agrupada só por **Meses**, e Valor em Valores:
- out: 2.000,00
- nov: 2.408,00
- dez: 2.600,00

Agora Categoria em Linhas e os meses em **Colunas**:
```
               out    nov    dez
Alimentação  360,6    480    740
Lazer           90     48    260
Moradia     1348,4 1356,6 1362,5
Saúde               314,9   42,5
Transporte     201  208,5    195
```

#### Exercício
1. Monte as duas tabelas do exemplo.
2. Qual categoria mais subiu de novembro para dezembro?
3. Agrupe por **Trimestres**. Quantas linhas aparecem e por quê?
4. Mostre a segunda tabela em **% do Total da Coluna**. Quanto Moradia pesou em outubro e em dezembro?

Resultados: Alimentação, com 260,00 a mais; uma linha só, porque os três meses são do 4º trimestre; 67,42% e 52,40%.

> Dica: Moradia caiu de 67% para 52% sem ficar mais barata. O total do mês é que subiu. Porcentagem sempre pede uma olhada no valor.

#### Perguntas
- Como juntar as datas por mês numa tabela dinâmica? | Botão direito numa data › Agrupar › Meses
- Por que marcar Meses e Anos juntos? | Para não misturar o mesmo mês de anos diferentes
- O que causa o erro de não conseguir agrupar? | Data que virou texto ou célula vazia na coluna

#### Questionário
1. A lista vai de 2025 a 2027 e você agrupou só por Meses. O que a linha "mar" mostra?
- [ ] Só março de 2027, que é o ano mais recente da lista
- [x] A soma dos meses de março de todos os anos
- [ ] Um erro, porque os anos são diferentes
> Marque também Anos para separar.
2. O Excel diz que não é possível agrupar. O que procurar na lista?
- [x] Uma data digitada como texto
- [ ] Um valor muito alto
- [ ] Uma categoria repetida
> Basta uma célula fora do padrão para impedir o agrupamento.
3. Precisa criar uma coluna Mês na lista para resumir por mês?
- [ ] Sim, porque a dinâmica só aceita textos nas linhas
- [ ] Só no Excel na web
- [x] Não, a tabela dinâmica agrupa a coluna Data
> A data completa já contém dia, mês, trimestre e ano.

### Tópico: Ordenar e mostrar só os maiores
Fontes: https://support.microsoft.com/pt-br/excel/sort-data-in-a-pivottable-or-pivotchart, https://support.microsoft.com/pt-br/excel/get-started/filter-data-in-a-pivottable, https://www.hashtagtreinamentos.com/dicas-para-tabela-dinamica

#### Explicação
A tabela dinâmica vem em ordem alfabética, que quase nunca é a mais útil. Ponha o que pesa mais em cima: botão direito num **valor** › **Classificar › Classificar do Maior para o Menor**.

A ordem fica guardada: quando os dados mudam e você atualiza, ela se refaz.

Para uma ordem só sua, **arraste** o item pela borda da célula ou use botão direito › **Mover**.

Para mostrar só parte dos itens, use a setinha dos **Rótulos de Linha**:
- **caixinhas**: escolher um por um;
- **Filtros de Rótulos**: pelo nome, como Contém ou Começa com;
- **Filtros de Valores**: pelo resultado, como É Maior do que ou **10 Primeiros**.

Em 10 Primeiros, troque o 10 pelo número que quiser. O **Total Geral** passa a somar **só o que está visível**. Quem lê precisa saber disso: escreva "5 maiores" no título.

#### Exemplo
Descrição em Linhas e Valor em Valores, do maior para o menor, com 10 Primeiros trocado para **5**:
- Aluguel: 3.600,00
- Supermercado: 1.020,00
- Gasolina: 545,00
- Luz: 467,50
- Ceia: 330,00

O total mostra **5.962,50**, e não 7.008,00: faltam os outros oito itens.

#### Exercício
1. Faça o exemplo.
2. Limpe o filtro e mostre só as descrições com total **menor que 100**. Quantas são?
3. Troque para Categoria e mostre as 3 maiores. Qual é o total delas?
4. Limpe os filtros e deixe Categoria do maior para o menor.

Resultados: **4** (Teatro, Restaurante, Táxi e Cinema); 6.252,60.

> Dica: poucas linhas costumam responder por quase tudo. Aqui, 5 de 13 itens são 85% do gasto. É por elas que se começa a economizar.

#### Perguntas
- Como pôr as maiores categorias em cima? | Botão direito num valor › Classificar do Maior para o Menor
- O que o Total Geral soma quando há um filtro de 5 primeiros? | Só os cinco itens visíveis

#### Questionário
1. Você quer ver só os produtos que venderam mais de 1.000,00. Qual filtro usa?
- [ ] Filtros de Rótulos
- [x] Filtros de Valores
- [ ] A caixa Filtros, com o campo Produto
> A condição é sobre o resultado calculado, e não sobre o nome.
2. O chefe viu o total de 5.962,50 e disse que está diferente do seu relatório de 7.008,00. O que explica?
- [x] A tabela está mostrando só os 5 maiores
- [ ] A tabela deixou de fora os centavos de cada gasto
- [ ] Faltou agrupar por mês
> Com filtro, o total acompanha o que aparece. Avise no título.
3. Você quer Moradia sempre em primeiro lugar, sem depender do valor. Como faz?
- [ ] Escreve 1 na frente do nome na lista
- [ ] Não dá, porque a ordem é sempre alfabética ou por valor
- [x] Arrasta o item ou usa o botão direito › Mover
> A ordem manual também fica guardada.

### Tópico: Segmentação e linha do tempo
Fontes: https://support.microsoft.com/pt-br/excel/get-started/use-slicers-to-filter-data, https://support.microsoft.com/pt-br/excel/create-a-pivottable-timeline-to-filter-dates, https://www.hashtagtreinamentos.com/tabela-dinamica-no-excel

#### Explicação
A **segmentação de dados** é um filtro em forma de **botões**. Qualquer pessoa entende, mesmo sem saber Excel, e dá para ver o que está ligado.

Clique na tabela dinâmica e use **Análise de Tabela Dinâmica › Inserir Segmentação de Dados**. Marque os campos e toque nos botões:
- **Ctrl** + clique: mais de um botão;
- o **funil com X**, no canto: limpar.

Para datas existe a **linha do tempo**: **Inserir Linha do Tempo**. É uma régua em que você arrasta os meses, os trimestres ou os anos.

A segmentação também funciona numa **tabela comum**, como a tbGastos, em Design da Tabela › Inserir Segmentação de Dados.

Um painel de botões pode mandar em **várias tabelas dinâmicas** ao mesmo tempo: botão direito na segmentação › **Conexões de Relatório** e marque as tabelas. Elas precisam vir da **mesma fonte**.

#### Exemplo
Com Categoria e Valor na tabela dinâmica, insira a segmentação de **Forma** e a linha do tempo de **Data**.
- Toque em **Cartão**: o total vai a 2.645,50.
- Na linha do tempo, arraste de **nov** a **dez**: 2.095,50, com o Cartão ainda ligado.
- Limpe a Forma: 5.008,00.

#### Exercício
1. Faça o exemplo e confira os três totais.
2. Quanto foi no Cartão só em novembro?
3. Crie uma segunda tabela dinâmica, com Descrição e Valor, na mesma aba. Ligue a segmentação às duas com Conexões de Relatório e toque em Pix.
4. Limpe os filtros.

Resultados: 900,50; no Pix, as duas mostram o total de 4.362,50.

> Dica: deixe espaço embaixo de cada tabela dinâmica. Ela cresce para baixo e, se encontrar outra no caminho, o Excel mostra um erro.

#### Perguntas
- O que é a segmentação de dados? | Um filtro em forma de botões
- Para que serve a linha do tempo? | Filtrar períodos arrastando numa régua de datas
- Como um painel de botões controla duas tabelas dinâmicas? | Pelas Conexões de Relatório, se a fonte for a mesma

#### Questionário
1. Você vai entregar um resumo para quem não conhece Excel. Qual filtro é mais fácil para essa pessoa?
- [ ] A setinha dos Rótulos de Linha
- [ ] A caixa Filtros
- [x] A segmentação de dados
> Os botões ficam à vista e mostram o que está ligado.
2. Como marcar dois botões da mesma segmentação?
- [x] Ctrl + clique
- [ ] Dois cliques rápidos
- [ ] Não é possível
> Sem o Ctrl, o segundo toque substitui o primeiro.
3. Duas tabelas dinâmicas não aparecem juntas nas Conexões de Relatório. Qual é a causa mais provável?
- [ ] Estão em ordem diferente
- [x] Foram criadas de fontes diferentes
- [ ] Uma delas tem porcentagem
> A mesma segmentação só liga tabelas que vêm dos mesmos dados.

### Tópico: Atualizar: por que o número não mudou
Fontes: https://support.microsoft.com/pt-br/excel/refresh-pivottable-data, https://support.microsoft.com/pt-br/excel/change-the-source-data-for-a-pivottable

#### Explicação
A tabela dinâmica trabalha com uma **cópia** dos dados, tirada quando você a criou. Mudou a lista? Em geral, ela **não percebe** até você mandar atualizar.
- **Alt + F5**: atualiza a tabela em que você está;
- **Ctrl + Alt + F5**, ou Dados › **Atualizar Tudo**: atualiza todas do arquivo;
- botão direito › **Atualizar**: o mesmo, com o mouse.

Para não esquecer: Análise de Tabela Dinâmica › **Opções** › aba Dados › **Atualizar dados ao abrir o arquivo**. As versões mais novas do Microsoft 365 estão ganhando uma atualização automática; se a sua tiver, o botão fica nessa mesma guia.

Segundo problema: as **linhas novas não entram**, mesmo atualizando. Isso acontece quando a fonte é um intervalo fixo, como A1:E25. Se a fonte é uma **tabela** (tbGastos), as linhas novas entram sozinhas.

Para conferir ou trocar a fonte: Análise de Tabela Dinâmica › **Alterar Fonte de Dados**.

#### Exemplo
Na Base, troque o Cinema de 48,00 para **58,00**. Na aba Dinâmica, o total continua **7.008,00**. Aperte Alt + F5: vira **7.018,00**. Volte o Cinema para 48,00.

#### Exercício
1. Faça o teste do exemplo.
2. Acrescente à tabela, no fim, o gasto 23/12/2026 | Padaria | Alimentação | 42,00 | Pix. Atualize. Qual é o novo total?
3. Exclua essa linha da tabela, atualize e confira se voltou a 7.008,00.
4. Marque a opção de atualizar ao abrir o arquivo.

Resultado do passo 2: 7.050,00. A linha entrou porque a fonte é a tabela tbGastos.

> Dica: crie o hábito: mexeu nos dados, Ctrl + Alt + F5. Número velho em relatório novo é o erro mais comum com tabela dinâmica.

#### Perguntas
- Qual atalho atualiza todas as tabelas dinâmicas? | Ctrl + Alt + F5
- Por que as linhas novas não entram mesmo depois de atualizar? | Porque a fonte é um intervalo fixo, e não uma tabela
- Onde se troca a fonte? | Análise de Tabela Dinâmica › Alterar Fonte de Dados

#### Questionário
1. Você corrigiu um valor na lista e o resumo não mudou. Qual é a primeira coisa a fazer?
- [ ] Apagar e refazer a tabela dinâmica
- [x] Atualizar com Alt + F5
- [ ] Digitar o total certo por cima
> A tabela dinâmica guarda uma cópia dos dados e precisa ser atualizada.
2. Como garantir que os gastos do mês que vem entrem no resumo?
- [x] Usar uma tabela, como tbGastos, como fonte
- [ ] Criar uma tabela dinâmica nova todo mês
- [ ] Deixar linhas vazias no fim da lista
> A tabela cresce com os dados; basta atualizar.
3. O que faz a opção Atualizar dados ao abrir o arquivo?
- [ ] Baixa a versão mais nova do Excel
- [ ] Salva o arquivo sozinho sempre que a lista muda de tamanho
- [x] Refaz o resumo com os dados atuais quando você abre
> Evita mostrar um número velho por esquecimento.

### Tópico: Deixar limpo e ver o que há por trás
Fontes: https://support.microsoft.com/pt-br/excel/design-the-layout-and-format-of-a-pivottable, https://support.microsoft.com/pt-br/excel/subtotal-and-total-fields-in-a-pivottable, https://www.youtube.com/watch?v=mkxC9L3GdoY

#### Explicação
O visual inicial é compacto demais para mostrar a alguém. Três ajustes na guia **Design** resolvem:
- **Layout do Relatório › Mostrar em Formato de Tabela**: cada campo ganha a sua coluna, com o título certo;
- **Layout do Relatório › Repetir Todos os Rótulos de Item**: bom para copiar o resultado para outro lugar;
- **Subtotais** e **Totais Gerais**: ligue só o que ajuda a ler.

Em Análise de Tabela Dinâmica › **Opções**:
- **Para células vazias, mostrar**: escreva 0 ou um traço;
- desmarque **Ajustar automaticamente a largura das colunas ao atualizar** se o visual muda toda vez.

E o recurso que pouca gente conhece: **clique duas vezes num número** e o Excel abre uma aba nova com **as linhas que formam aquele valor**. É a melhor forma de conferir um total estranho.

Isso traz um cuidado. A tabela dinâmica carrega **todos os dados** dentro dela. Quem recebe só o resumo ainda consegue abrir os detalhes. Para mandar apenas os números, copie e cole como **valores** em outro arquivo.

#### Exemplo
Com Categoria em Linhas e Forma em Colunas, clique duas vezes no **1.435,60** (Alimentação no Cartão). Abre uma aba com **5** gastos: três Supermercados, o Restaurante e a Ceia. Depois de olhar, pode excluir essa aba.

#### Exercício
1. Ponha Categoria e Descrição em Linhas e mude para o Formato de Tabela, com os rótulos repetidos.
2. Desligue os subtotais.
3. Troque Descrição por Forma em Colunas e faça as células vazias mostrarem **0**. Qual célula muda?
4. Clique duas vezes no total de Transporte. Quantas linhas aparecem?

Resultados: no passo 3, Moradia no Cartão; no passo 4, 5 linhas.

> Dica: a aba de detalhes é uma cópia. Corrigir algo ali não muda a lista. Ache o erro nela e conserte na Base.

#### Perguntas
- O que faz o clique duplo num número da tabela dinâmica? | Abre uma aba com as linhas que formam aquele valor
- Como mandar só o resumo, sem os dados por trás? | Copiar e colar como valores em outro arquivo
- Qual layout dá uma coluna para cada campo? | Mostrar em Formato de Tabela

#### Questionário
1. Um total parece alto demais. Qual é o jeito mais rápido de conferir?
- [x] Clicar duas vezes nele e ver as linhas
- [ ] Refazer a conta na calculadora
- [ ] Classificar a tabela dinâmica
> A aba nova mostra exatamente os registros que entraram na soma.
2. Você mandou só a aba da tabela dinâmica, com salários por setor. Qual é o risco?
- [ ] O arquivo não abre
- [x] Quem recebe pode abrir os salários de cada pessoa
- [ ] Os totais somem, porque a lista ficou no outro arquivo
> Os dados vão junto. Cole como valores num arquivo novo.
3. Você corrigiu um valor na aba de detalhes e atualizou, mas o total não mudou. Por quê?
- [ ] Faltou salvar
- [ ] O valor virou texto
- [x] A aba de detalhes é só uma cópia
> A correção precisa ser feita na lista original.

### Tópico: Tudo junto: o relatório dos três meses
Fontes: https://support.microsoft.com/pt-br/excel/overview-of-pivottables-and-pivotcharts, https://support.microsoft.com/pt-br/excel/functions/getpivotdata-function, https://www.youtube.com/watch?v=P9oMo6m9lWk

#### Explicação
Um relatório não é uma tabela cheia de números. É a resposta a uma pergunta, com a prova ao lado. O roteiro:
1. **pergunta**: "por que gastei mais em dezembro?";
2. **total**: quanto foi em cada mês e quanto mudou;
3. **onde**: qual categoria explica a mudança;
4. **detalhe**: clique duplo para achar os gastos;
5. **conclusão**: uma frase que alguém possa usar.

**Tabela dinâmica ou fórmula?**
- para **explorar** e responder perguntas novas, tabela dinâmica;
- para um **painel fixo**, com cada número no seu lugar, SOMASES;
- para os dois, monte a dinâmica e busque um número dela com `=` e um clique na célula.

Nesse último caso, o Excel escreve a função **INFODADOSTABELADINÂMICA**. Apesar do nome, ela ajuda: continua achando o valor certo mesmo que a tabela mude de tamanho.

#### Exemplo
Categoria em Linhas, meses em Colunas, Valor em Valores. Os totais são 2.000,00, 2.408,00 e 2.600,00.

Troque para **Mostrar Valores Como › % Diferença de**, com a Data (ou Meses) como campo base e **(anterior)** como item. No total, novembro subiu **20,40%** e dezembro, **7,97%**.

De volta aos valores, compare novembro e dezembro: Alimentação subiu 260,00, Lazer subiu 212,00 e Saúde caiu 272,40.

A conclusão: "Dezembro custou 192,00 a mais. Ceia, Supermercado e Presentes puxaram para cima, e a falta do Dentista segurou."

#### Exercício
1. Crie a aba **Relatório 3 meses** com uma tabela dinâmica igual à do exemplo, em Formato de Tabela e com duas casas decimais.
2. Acrescente a segmentação de Forma.
3. Tire a **Moradia** pela setinha das linhas. Quanto sobra em cada mês?
4. Fora da tabela, escreva `=` e clique no total de dezembro. Veja a fórmula criada.
5. Escreva em cima, numa frase, por que novembro custou mais que outubro.

Resultados do passo 3: 651,60; 1.051,40 e 1.237,50. No passo 5, uma boa resposta: "Novembro custou 408,00 a mais, principalmente por causa da Saúde (314,90) e da Alimentação (119,40 a mais)."

> Dica: guarde esta aba. Na parte 4, estes números viram gráfico e painel.

#### Perguntas
- Quais são os cinco passos de um relatório? | Pergunta, total, onde, detalhe e conclusão
- Quando a tabela dinâmica é melhor que a fórmula? | Para explorar os dados e responder perguntas novas
- Para que serve a INFODADOSTABELADINÂMICA? | Buscar um número da tabela dinâmica mesmo que ela mude de tamanho

#### Questionário
1. O gasto do mês subiu 20%. Qual é o próximo passo?
- [ ] Escrever a conclusão
- [x] Ver qual categoria explica a subida
- [ ] Mudar as cores da tabela
> Sem saber onde subiu, a conclusão é palpite.
2. Você quer um painel com o total de cada mês sempre na mesma célula. O que combina mais?
- [ ] Filtrar a lista à mão
- [ ] Clicar duas vezes em cada total
- [x] Fórmulas como SOMASES
> A fórmula fica parada no lugar; a tabela dinâmica muda de tamanho.
3. Qual destas frases é uma boa conclusão de relatório?
- [x] Dezembro custou 192,00 a mais, por causa da ceia e dos presentes
- [ ] A tabela tem cinco linhas e três colunas, com os totais no fim de cada uma
- [ ] Os dados estão na aba Base
> Ela diz o que mudou, quanto e por quê.

# Prova: Tabela dinâmica
1. "Quanto vendi por loja em cada mês?" Como montar?
- [ ] Loja em Valores, Data por mês em Linhas e Valor em Colunas
- [x] Loja em Linhas, Data por mês em Colunas e Valor em Valores
- [ ] Valor em Linhas e Loja em Colunas
> O que se calcula vai em Valores; o resto organiza linhas e colunas.
2. O campo Preço entrou como Contagem, e não como Soma. O que isso sugere?
- [x] Há texto ou células vazias na coluna Preço
- [ ] A lista tem poucas linhas
- [ ] A coluna Preço está fora de ordem ou com filtro
> Coluna só de números entra como Soma.
3. Meses nas colunas. Você quer que cada mês some 100%. Qual opção usa?
- [ ] % do Total da Linha
- [ ] % do Total Geral
- [x] % do Total da Coluna
> O 100% fica embaixo de cada coluna.
4. A lista tem dois anos de vendas. Como comparar os meses sem misturar os anos?
- [ ] Agrupar só por Meses
- [x] Agrupar por Meses e Anos
- [ ] Agrupar por Dias
> Só com Meses, os dois janeiros viram uma linha.
5. Você lançou dez vendas novas na tabela de origem. O que falta para o resumo mostrar?
- [ ] Criar outra tabela dinâmica
- [ ] Salvar e fechar
- [x] Atualizar
> Com a fonte numa tabela, basta Alt + F5.
6. Um filtro mostra só os 3 maiores clientes. O que o Total Geral soma?
- [x] Só os 3 que aparecem
- [ ] Todos os clientes
- [ ] Nada
> O total acompanha o que está visível.
7. Como descobrir quais vendas formam um total que parece errado?
- [ ] Classificar do maior para o menor
- [x] Clicar duas vezes no total
- [ ] Mudar para porcentagem
> O Excel abre uma aba com todas as linhas daquele número.
8. Como se chama o filtro em forma de botões, que pode controlar várias tabelas dinâmicas?
Resposta: Segmentação de dados
> A ligação com as outras tabelas fica em Conexões de Relatório.

# Materiais
- [Diretrizes para organizar os dados](https://support.microsoft.com/pt-br/excel/guidelines-for-organizing-and-formatting-data-on-a-worksheet) | doc | Oficial: como montar uma lista que o Excel entende.
- [Classificar dados](https://support.microsoft.com/pt-br/excel/sort-data-in-a-range-or-table-in-excel) | doc | Oficial: um ou vários níveis, listas personalizadas e problemas comuns.
- [Filtrar dados](https://support.microsoft.com/pt-br/excel/get-started/filter-data-in-a-range-or-table-in-excel) | doc | Oficial: filtros por valor, número, data e texto.
- [Valores exclusivos e duplicados](https://support.microsoft.com/pt-br/excel/get-started/filter-for-unique-values-or-remove-duplicate-values) | doc | Oficial: ver as repetidas antes de apagar.
- [Assistente de Texto para Colunas](https://support.microsoft.com/pt-br/excel/get-started/split-text-into-different-columns-with-the-convert-text-to-columns-wizard) | doc | Oficial: separar dados que vieram juntos.
- [Visão geral das tabelas](https://support.microsoft.com/pt-br/excel/overview-of-excel-tables) | doc | Oficial: as partes de uma tabela e o que ela faz.
- [Criar e formatar tabelas](https://support.microsoft.com/pt-br/excel/get-started/create-and-format-tables) | doc | Oficial: o passo a passo curto.
- [Atalhos de teclado no Excel](https://support.microsoft.com/pt-br/accessibility/excel/keyboard-shortcuts-in-excel) | doc | Oficial: a lista completa, com o Ctrl + Alt + T.
- [Referências estruturadas](https://support.microsoft.com/pt-br/excel/using-structured-references-with-excel-tables) | doc | Oficial: nomes de tabela e coluna nas fórmulas.
- [Totalizar uma tabela](https://support.microsoft.com/pt-br/excel/get-started/total-the-data-in-an-excel-table) | doc | Oficial: a Linha de Totais e as contas disponíveis.
- [Função SUBTOTAL](https://support.microsoft.com/pt-br/excel/functions/subtotal-function) | doc | Oficial: todos os números de conta e a diferença entre 9 e 109.
- [Formatação condicional](https://support.microsoft.com/pt-br/excel/use-conditional-formatting-to-highlight-information-in-excel) | doc | Oficial: regras prontas, barras, ícones, fórmulas e a ordem das regras.
- [Criar uma lista suspensa](https://support.microsoft.com/pt-br/excel/get-started/create-a-drop-down-list) | doc | Oficial: o passo a passo.
- [Adicionar itens a uma lista suspensa](https://support.microsoft.com/pt-br/excel/add-or-remove-items-from-a-drop-down-list) | doc | Oficial: por que usar uma tabela como fonte.
- [Aplicar validação de dados](https://support.microsoft.com/pt-br/excel/get-started/apply-data-validation-to-cells) | doc | Oficial: tipos de regra, mensagens e alertas.
- [Mais sobre validação de dados](https://support.microsoft.com/pt-br/excel/more-on-data-validation) | doc | Oficial: dúvidas comuns e limites.
- [Função INDIRETO](https://support.microsoft.com/pt-br/excel/functions/indirect-function) | doc | Oficial: transformar texto em endereço.
- [Proteger uma planilha](https://support.microsoft.com/pt-br/excel/protect-a-worksheet) | doc | Oficial: os dois passos e todas as permissões.
- [Bloquear células](https://support.microsoft.com/pt-br/excel/lock-cells-to-protect-them-in-excel) | doc | Oficial: escolher o que fica travado.
- [Bloquear ou liberar áreas](https://support.microsoft.com/pt-br/excel/get-started/lock-or-unlock-specific-areas-of-a-protected-worksheet) | doc | Oficial: liberar só algumas células numa aba protegida.
- [Proteção e segurança no Excel](https://support.microsoft.com/pt-br/excel/protection-and-security-in-excel) | doc | Oficial: a diferença entre aba, estrutura e arquivo.
- [Proteger um arquivo](https://support.microsoft.com/pt-br/excel/get-started/protect-an-excel-file) | doc | Oficial: senha para abrir.
- [Proteger a pasta de trabalho](https://support.microsoft.com/pt-br/excel/protect-a-workbook) | doc | Oficial: travar a estrutura das abas.
- [Criar uma tabela dinâmica](https://support.microsoft.com/pt-br/excel/get-started/create-a-pivottable-to-analyze-worksheet-data) | doc | Oficial: do zero, no computador e na web.
- [Usar a Lista de Campos](https://support.microsoft.com/pt-br/excel/get-started/use-the-field-list-to-arrange-fields-in-a-pivottable) | doc | Oficial: as quatro caixas.
- [Calcular valores na tabela dinâmica](https://support.microsoft.com/pt-br/excel/calculate-values-in-a-pivottable) | doc | Oficial: soma, contagem, média e campos calculados.
- [Subtotais e totais](https://support.microsoft.com/pt-br/excel/subtotal-and-total-fields-in-a-pivottable) | doc | Oficial: mostrar, esconder e trocar a conta.
- [Mostrar valores como porcentagem](https://support.microsoft.com/pt-br/excel/show-different-calculations-in-pivottable-value-fields) | doc | Oficial: o que cada opção calcula.
- [Agrupar dados](https://support.microsoft.com/pt-br/excel/get-started/group-or-ungroup-data-in-a-pivottable) | doc | Oficial: meses, trimestres, anos e grupos feitos à mão.
- [Classificar na tabela dinâmica](https://support.microsoft.com/pt-br/excel/sort-data-in-a-pivottable-or-pivotchart) | doc | Oficial: por valor, por nome ou na sua ordem.
- [Filtrar a tabela dinâmica](https://support.microsoft.com/pt-br/excel/get-started/filter-data-in-a-pivottable) | doc | Oficial: por nome, por valor e os 10 primeiros.
- [Segmentações de dados](https://support.microsoft.com/pt-br/excel/get-started/use-slicers-to-filter-data) | doc | Oficial: os botões de filtro e como ligar a várias tabelas.
- [Linha do tempo](https://support.microsoft.com/pt-br/excel/create-a-pivottable-timeline-to-filter-dates) | doc | Oficial: filtrar datas arrastando.
- [Atualizar a tabela dinâmica](https://support.microsoft.com/pt-br/excel/refresh-pivottable-data) | doc | Oficial: à mão, ao abrir e a atualização automática nova.
- [Alterar a fonte de dados](https://support.microsoft.com/pt-br/excel/change-the-source-data-for-a-pivottable) | doc | Oficial: apontar para outra lista ou tabela.
- [Layout e formato](https://support.microsoft.com/pt-br/excel/design-the-layout-and-format-of-a-pivottable) | doc | Oficial: formato de tabela, rótulos repetidos e células vazias.
- [Função INFODADOSTABELADINÂMICA](https://support.microsoft.com/pt-br/excel/functions/getpivotdata-function) | doc | Oficial: buscar um número dentro da tabela dinâmica.
- [Visão geral de tabela e gráfico dinâmicos](https://support.microsoft.com/pt-br/excel/overview-of-pivottables-and-pivotcharts) | doc | Oficial: o que dá para fazer, com exemplos.
- [Filtro Avançado (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/filtro-avancado-no-excel) | artigo | Para condições que as setinhas não fazem.
- [Texto para Colunas (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/texto-para-colunas-no-excel) | artigo | Os três passos, com imagens.
- [Recursos da tabela (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/tabela-no-excel) | artigo | O que muda ao formatar como tabela.
- [Formatação condicional (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/formatacao-condicional-no-excel) | artigo | Do básico ao avançado.
- [Lista suspensa (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/lista-suspensa-no-excel) | artigo | Passo a passo com exemplos.
- [Lista suspensa condicionada (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/lista-suspensa-condicionada-excel) | artigo | A segunda lista que depende da primeira.
- [Validação de dados (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/validacao-de-dados) | artigo | Regras para números, datas e textos.
- [Proteção de células (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/protecao-de-celulas-no-excel) | artigo | Travar só o que precisa.
- [Cinco jeitos de proteger (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/proteger-planilha-excel) | artigo | Aba, arquivo e somente leitura.
- [Tabela dinâmica passo a passo (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/tabela-dinamica-excel) | artigo | A primeira tabela dinâmica, do zero.
- [Dicas de tabela dinâmica (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/dicas-para-tabela-dinamica) | artigo | Os maiores, a ordem e outros atalhos.
- [Tabela dinâmica: 10 dicas (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/tabela-dinamica-no-excel) | artigo | Recursos menos conhecidos.
- [Vídeo: pintar a linha inteira](https://www.youtube.com/watch?v=Fx9XctFscmA) | video | O cifrão na regra, passo a passo.
- [Vídeo: formatação condicional com fórmulas](https://www.youtube.com/watch?v=gCMy94LlKog) | video | Outro exemplo de linha inteira.
- [Vídeo: lista suspensa com dicas extras](https://www.youtube.com/watch?v=psxoSPYeC4I) | video | Validação de dados na prática.
- [Vídeo: lista suspensa dependente](https://www.youtube.com/watch?v=qRemUr6FP38) | video | INDIRETO e SUBSTITUIR juntos.
- [Vídeo: tabela dinâmica para iniciantes](https://www.youtube.com/watch?v=h5O-925-H5M) | video | Do zero, sem termos técnicos.
- [Vídeo: tudo sobre tabela dinâmica](https://www.youtube.com/watch?v=mkxC9L3GdoY) | video | Uma aula mais completa, para rever.
- [Vídeo: transforme dados em relatório](https://www.youtube.com/watch?v=P9oMo6m9lWk) | video | Da lista ao relatório pronto.

# Mapa: Excel: o que fazer com uma lista
- O que você precisa fazer?
  - Arrumar os dados
    - Veio tudo numa coluna: Texto para Colunas
    - Linhas repetidas: Remover Duplicatas, numa cópia
    - Espaços sobrando: ARRUMAR
    - Tudo pronto: Ctrl + Alt + T vira tabela
  - Achar informação
    - Pôr em ordem: Classificar, com níveis
    - Ver só uma parte: Filtro (Ctrl + Shift + L)
    - Somar só o visível: SUBTOTAL 109
    - Condições com OU: função FILTRO
  - Destacar
    - Uma célula: Realçar Regras das Células
    - O tamanho: Barras de Dados
    - Bom ou ruim: Conjuntos de Ícones
    - A linha inteira: fórmula com $ antes da letra
  - Evitar erro
    - Opções fixas: lista suspensa
    - Opções que crescem: tabela como fonte
    - Faixa de números ou datas: Validação de Dados
    - Erros antigos: Circular Dados Inválidos
  - Proteger
    - Fórmulas de um acidente: Proteger Planilha
    - As abas: Proteger Pasta de Trabalho
    - O segredo: Criptografar com Senha
  - Resumir
    - Painel fixo: SOMASES
    - Perguntas que mudam: tabela dinâmica

# Mapa: Excel: tabela dinâmica
- Qual é a pergunta?
  - Montar
    - Por (categoria, loja): Linhas
    - Em cada (mês, forma): Colunas
    - Quanto: Valores
    - Só: Filtros ou segmentação
  - Mudar a conta
    - Quantas vezes: Contagem
    - Valor típico: Média
    - Parte do todo: Mostrar Valores Como
    - Comparar com o mês anterior: % Diferença de
  - Organizar
    - Datas em meses: Agrupar, Meses e Anos
    - Maiores em cima: Classificar
    - Só os 5 maiores: Filtros de Valores
    - Para mostrar a alguém: Formato de Tabela
  - Manter em dia
    - Atualizar esta: Alt + F5
    - Atualizar todas: Ctrl + Alt + F5
    - Linhas novas: use uma tabela como fonte
  - Conferir
    - Clique duplo no número: vê as linhas
    - Enviar sem os dados: colar como valores
  - Deu problema?
    - Contagem no lugar de soma: texto na coluna
    - Não agrupa: data virou texto
    - Número velho: falta atualizar
    - Nome de campo inválido: coluna sem título

<!-- fim do curso -->
