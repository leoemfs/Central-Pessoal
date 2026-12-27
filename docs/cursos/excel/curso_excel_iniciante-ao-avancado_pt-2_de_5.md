---
formato: central-pessoal/curso
versao: 1
id: excel-completo
nome: Excel Completo
area: Produtividade
area_descricao: Ferramentas e métodos para organizar informações, fazer cálculos e analisar dados com planilhas.
catalogo: prod
notebook: Caderno do Excel Completo
parte: 2
---

# Tema: Fórmulas e funções

## Trilha: Fórmulas sem medo
Descrição: Escreva, copie e corrija fórmulas entendendo o que cada parte faz.

Fórmula é só uma conta que o Excel refaz sozinho. Nesta trilha você começa do sinal de igual e chega às porcentagens, ao cifrão e às contas entre abas, que são a base de tudo o que vem depois.

Você vai montar uma **planilha de treino** no primeiro tópico e usar a mesma até o fim desta parte. Guarde o arquivo: cada exercício traz o resultado esperado, para você conferir sozinho.

Ao terminar, você consegue montar os totais de uma lista, copiar uma fórmula para cem linhas sem ela quebrar e entender qualquer mensagem de erro.

### Tópico: A primeira fórmula
Fontes: https://support.microsoft.com/pt-br/office/vis%C3%A3o-geral-de-f%C3%B3rmulas-no-excel-ecfdc708-9162-49e8-b993-c311f47ca173

#### Explicação
Toda fórmula começa com o sinal de **igual**. Sem ele, o Excel guarda o que você digitou como texto.

O segredo está em usar o **endereço das células**, e não os números:
- `=15*3` dá 45 e será 45 para sempre;
- `=B2*C2` dá 45 agora e se refaz quando B2 ou C2 mudar.

Você não precisa digitar os endereços: depois do igual, **clique na célula** e o Excel escreve o endereço dela. Enter confirma.

Duas regras do Excel em português:
- a **vírgula** separa os decimais (**18,90**);
- o **ponto e vírgula** separa as partes de uma função, como em `=SOMA(B2;C2)`.

#### Exemplo
Em A2 escreva **Caderno**, em B2 **15** e em C2 **3**. Em D2 digite `=`, clique em B2, digite `*`, clique em C2 e aperte Enter. Aparece **45**. Troque B2 para **20**: D2 vira **60** sozinho.

#### Planilha de treino
Crie um arquivo **Treino_Excel.xlsx** e chame a primeira aba de **Gastos**. Na linha 1, escreva os títulos nas colunas A até E: **Data**, **Descrição**, **Categoria**, **Valor** e **Forma**.

Depois, um gasto por linha, com cada pedaço numa coluna:
- 02/11/2026 | Supermercado | Alimentação | 320,00 | Cartão
- 03/11/2026 | Táxi | Transporte | 28,50 | Pix
- 05/11/2026 | Aluguel | Moradia | 1200,00 | Pix
- 07/11/2026 | Farmácia | Saúde | 64,90 | Cartão
- 10/11/2026 | Restaurante | Alimentação | 85,60 | Cartão
- 12/11/2026 | Gasolina | Transporte | 180,00 | Cartão
- 15/11/2026 | Cinema | Lazer | 48,00 | Pix
- 18/11/2026 | Feira | Alimentação | 74,40 | Pix
- 20/11/2026 | Luz | Moradia | 156,60 | Pix
- 25/11/2026 | Dentista | Saúde | 250,00 | Cartão

O último gasto fica na linha 11.

#### Exercício
1. Faça o exemplo numa aba separada, só de rascunho.
2. Monte a aba **Gastos** da planilha de treino e salve.
3. Confira os alinhamentos: datas e valores à direita, textos à esquerda. Valor à esquerda virou texto e vai atrapalhar as contas.

> Dica: viu um número solto dentro de uma fórmula, como em `=B2*0,1`? Pense se ele não merece uma célula própria, com nome ao lado. Fica mais fácil de achar e de mudar.

#### Perguntas
- Com qual sinal começa toda fórmula? | O sinal de igual (=)
- Por que usar o endereço da célula em vez do número? | Para o resultado se refazer quando o valor mudar

#### Questionário
1. O que acontece se você digitar B2*C2 sem o sinal de igual?
- [x] O Excel guarda como texto
- [ ] O Excel faz a conta do mesmo jeito
- [ ] Aparece um erro #REF!
> É o igual que avisa que ali existe uma conta.
2. D2 tem =B2*C2. Você troca o valor de B2. O que precisa fazer em D2?
- [ ] Copiar e colar D2 nela mesma
- [x] Nada, o resultado muda sozinho
- [ ] Digitar a fórmula de novo
> A fórmula lê o valor atual da célula.
3. No Excel em português, o que separa as partes de uma função?
- [x] Ponto e vírgula
- [ ] Vírgula
- [ ] Dois-pontos
> A vírgula já é usada para os decimais, e os dois-pontos indicam um intervalo.

### Tópico: Operadores e a ordem das contas
Fontes: https://support.microsoft.com/pt-br/excel/using-calculation-operators-in-excel-formulas, https://support.microsoft.com/pt-br/office/a-ordem-em-que-o-excel-efetua-opera%C3%A7%C3%B5es-em-f%C3%B3rmulas-28eaf0d7-7058-4eff-a8ea-0a835fafadb8

#### Explicação
Os sinais de conta:
- `+` soma e `-` subtrai;
- `*` multiplica e `/` divide;
- `^` eleva (`=3^2` dá 9).

Os sinais de **comparação** respondem **VERDADEIRO** ou **FALSO**:
- `=` igual e `<>` diferente;
- `>` maior e `<` menor;
- `>=` maior ou igual e `<=` menor ou igual.

O sinal `&` **junta textos**: `="Olá "&A2`.

O Excel segue a ordem da matemática, e não a da leitura:
1. o que está entre **parênteses**;
2. porcentagem e potência;
3. multiplicação e divisão;
4. soma e subtração;
5. junção de texto com `&`;
6. comparações.

Na dúvida, use parênteses. Eles não custam nada e deixam a sua intenção clara.

#### Exemplo
`=2+3*4` dá **14**, porque a multiplicação vem antes. `=(2+3)*4` dá **20**.

O erro clássico é a média de duas notas: com 6 em A1 e 8 em B1, `=A1+B1/2` dá **10**, porque só o 8 foi dividido. O certo é `=(A1+B1)/2`, que dá **7**.

#### Exercício
1. Antes de digitar, diga quanto dá `=10+20/2` e `=(10+20)/2`. Depois confira.
2. Digite `=5>3` e `=5=3` e veja as respostas.
3. Escreva uma fórmula que some 100 e 50 e tire a metade do total.

Resultados: 20 e 15; VERDADEIRO e FALSO; `=(100+50)/2`, que dá 75.

> Dica: numa fórmula comprida, clique na barra de fórmulas. O Excel pinta cada par de parênteses de uma cor e mostra qual fecha qual.

#### Perguntas
- O que o Excel calcula primeiro: a soma ou a multiplicação? | A multiplicação
- Como mudar a ordem das contas? | Com parênteses
- O que uma comparação como =5>3 devolve? | VERDADEIRO ou FALSO

#### Questionário
1. Quanto dá =2+3*4?
- [ ] 24
- [ ] 20
- [x] 14
> Primeiro 3 vezes 4, depois soma 2.
2. Com 6 em A1 e 8 em B1, qual fórmula calcula a média certa?
- [x] =(A1+B1)/2
- [ ] =A1+B1/2
- [ ] =A1+(B1/2)
> Sem os parênteses, só o segundo número é dividido.
3. Qual sinal quer dizer "diferente de"?
- [ ] !=
- [ ] ><
- [x] <>
- [ ] =/
> No Excel, o diferente é o menor seguido do maior.

### Tópico: SOMA e AutoSoma
Fontes: https://support.microsoft.com/pt-BR/Excel/ways-to-add-values-in-an-excel-spreadsheet

#### Explicação
Uma **função** é uma conta pronta, com nome. Você entrega os dados entre parênteses e ela devolve o resultado.

`=SOMA(D2:D11)` soma tudo de D2 até D11. Repare nos dois sinais:
- **dois-pontos** quer dizer **até**: `=SOMA(D2:D5)` soma quatro células;
- **ponto e vírgula** quer dizer **e**: `=SOMA(D2;D5)` soma só duas.

O botão **AutoSoma** (na Página Inicial e na guia Fórmulas) escreve a SOMA para você: clique na célula logo abaixo dos números, clique em AutoSoma, confira o intervalo e aperte Enter. O atalho é **Alt + =**.

A SOMA **ignora textos**. Se um valor virou texto, ele fica de fora do total sem nenhum aviso.

#### Exemplo
Na aba Gastos, escreva **Total** em G1 e `=SOMA(D2:D11)` em H1. O resultado é **2.408,00**. Troque o Cinema de 48 para 58 e o total vira 2.418,00. Depois volte para 48.

#### Exercício
1. Faça o total em H1, como no exemplo.
2. Numa célula vazia, compare `=SOMA(D2:D5)` com `=SOMA(D2;D5)`.
3. Selecione D2 até D11 e olhe a barra na parte de baixo da janela: ela mostra média, contagem e soma sem nenhuma fórmula.

Resultados: 2.408,00 no total; 1.613,40 e 384,90 no passo 2.

> Dica: deixe os totais ao lado ou em cima da lista, e não grudados embaixo. Assim você acrescenta linhas sem esbarrar neles.

#### Perguntas
- O que quer dizer o dois-pontos em D2:D11? | "Até": de D2 até D11
- O que a SOMA faz com um número que virou texto? | Ignora, sem avisar

#### Questionário
1. Qual é a diferença entre =SOMA(D2:D5) e =SOMA(D2;D5)?
- [ ] A segunda dá erro
- [x] A primeira soma quatro células; a segunda, só duas
- [ ] Nenhuma, dão o mesmo resultado
> Dois-pontos é "até"; ponto e vírgula é "e".
2. O total está menor do que deveria, e não aparece nenhum erro. O que verificar primeiro?
- [x] Se algum valor virou texto
- [ ] Se o arquivo está salvo
- [ ] Se a coluna está larga o bastante
> Número alinhado à esquerda é texto, e a SOMA pula.
3. Qual é o atalho do teclado para a AutoSoma?
Resposta: Alt + =
> Ele escreve a SOMA com os números vizinhos já selecionados.

### Tópico: MÉDIA, MÁXIMO, MÍNIMO e contagens
Fontes: https://support.microsoft.com/pt-br/excel/statistical-functions-reference, https://support.microsoft.com/pt-br/office/maneiras-de-contar-valores-em-uma-planilha-81335b1b-d5e8-4f42-ae72-245b948c45bd

#### Explicação
Todas funcionam como a SOMA, com o intervalo entre parênteses:
- `=MÉDIA(D2:D11)`: o valor médio;
- `=MÁXIMO(D2:D11)`: o maior;
- `=MÍNIMO(D2:D11)`: o menor;
- `=CONT.NÚM(D2:D11)`: quantas células têm **número**;
- `=CONT.VALORES(B2:B11)`: quantas células têm **qualquer coisa**;
- `=CONTAR.VAZIO(D2:D11)`: quantas estão vazias.

A MÉDIA **pula as células vazias**, mas **conta os zeros**. Um dia sem gasto deixado em branco não entra na média; com zero digitado, entra e puxa a média para baixo.

Um valor muito fora do comum também distorce a média. Nesse caso, a função **MED** (mediana) conta melhor a história: ela põe tudo em ordem e pega o valor do meio.

#### Exemplo
Na aba Gastos, a média é **240,80**, mas só três dos dez gastos passam disso. O aluguel de 1.200,00 puxou a média para cima. A mediana, `=MED(D2:D11)`, é **121,10**, bem mais perto de um gasto comum.

#### Exercício
1. Em G2:G5 escreva **Média**, **Maior**, **Menor** e **Quantos**.
2. Em H2:H5 faça as quatro fórmulas para a coluna Valor.
3. Apague o valor do Cinema e veja o que muda na média. Digite **0** no lugar e compare. Depois volte para 48.

Resultados: 240,80; 1.200,00; 28,50; 10. Sem o Cinema, a média é 262,22; com zero, 236,00.

> Dica: antes de confiar numa média, olhe o maior e o menor. Se um deles estiver muito longe do resto, mostre a mediana também.

#### Perguntas
- A MÉDIA conta células vazias? | Não; conta os zeros, mas pula as vazias
- Qual é a diferença entre CONT.NÚM e CONT.VALORES? | A primeira conta só números; a segunda, qualquer coisa preenchida

#### Questionário
1. Em dois dias você não gastou nada e deixou as células em branco. O que a MÉDIA faz?
- [x] Pula esses dias
- [ ] Conta como zero
- [ ] Mostra um erro
> Se os dias sem gasto devem entrar, digite 0.
2. Qual função conta quantas pessoas há numa lista de nomes?
- [ ] CONT.NÚM
- [ ] SOMA
- [x] CONT.VALORES
> Nome é texto, e a CONT.NÚM só conta números.
3. Nove gastos ficam perto de 100 e um é de 5.000. O que descreve melhor um gasto comum?
- [ ] A média
- [ ] O máximo
- [x] A mediana (MED)
> Um valor muito alto puxa a média, mas quase não mexe na mediana.

### Tópico: Copiar fórmulas: referências que andam
Fontes: https://support.microsoft.com/pt-br/office/alternar-entre-refer%C3%AAncias-relativas-absolutas-e-mistas-dfec08cd-ae65-4f56-839e-5f0d8d0baca9, https://support.microsoft.com/pt-br/office/usar-refer%C3%AAncias-de-c%C3%A9lula-em-uma-f%C3%B3rmula-fe137a0d-1c39-4d6e-a9e0-e5ca61fcba03

#### Explicação
Você escreve a fórmula **uma vez** e copia para as outras linhas. Ao copiar, os endereços **andam junto**: é a **referência relativa**.

Para o Excel, `=B2*C2` escrita em D2 quer dizer: "a célula duas à esquerda vezes a célula uma à esquerda". Por isso, copiada para D3, ela vira `=B3*C3`.
- Desceu uma linha: os **números** aumentam 1.
- Foi uma coluna para a direita: as **letras** avançam 1.

Três jeitos de copiar:
- arrastar a **alça de preenchimento**;
- dar **dois cliques** na alça, para descer até o fim da lista;
- copiar com Ctrl + C e colar com Ctrl + V.

**Recortar** (Ctrl + X) é diferente: a fórmula muda de lugar, mas os endereços ficam como estavam.

#### Exemplo
Crie a aba **Compras** com os títulos Produto, Preço, Quantidade e Total na linha 1:
```
Produto  Preço   Quantidade
Caderno  18,90   3
Caneta   2,50    10
Mochila  149,90  1
Estojo   32,00   2
```
Em D2, digite `=B2*C2` e dê dois cliques na alça. As quatro linhas ficam prontas.

#### Exercício
1. Monte a aba Compras e preencha a coluna Total.
2. Clique em D4 e leia a fórmula. Antes de olhar, diga qual deve ser.
3. Some os totais em D7.

Resultados: 56,70; 25,00; 149,90 e 64,00. A fórmula de D4 é `=B4*C4`, e a soma é 295,60.

> Dica: depois de copiar, confira sempre a **última** linha. Se a fórmula dela aponta para a própria linha, o resto quase sempre está certo.

#### Perguntas
- O que acontece com =B2*C2 copiada uma linha para baixo? | Vira =B3*C3
- O que muda quando você recorta a fórmula em vez de copiar? | Os endereços ficam como estavam

#### Questionário
1. E2 tem =C2+D2. Você copia para E10. Qual fórmula aparece lá?
- [ ] =C2+D2
- [x] =C10+D10
- [ ] =C11+D11
> Desceu oito linhas, e os números também subiram oito.
2. B1 tem =A1*2. Você copia para C1. O que aparece?
- [ ] =A2*2
- [x] =B1*2
- [ ] =A1*2
> Andou uma coluna para a direita, então a letra avança.
3. Qual é o jeito mais rápido de levar uma fórmula até o fim de uma lista longa?
- [x] Dois cliques na alça de preenchimento
- [ ] Digitar de novo em cada linha
- [ ] Recortar e colar
> O Excel desce até onde a coluna vizinha tem dados.

### Tópico: O cifrão ($): travar uma referência
Fontes: https://support.microsoft.com/pt-br/office/alternar-entre-refer%C3%AAncias-relativas-absolutas-e-mistas-dfec08cd-ae65-4f56-839e-5f0d8d0baca9, https://www.youtube.com/watch?v=8bz_XmHG_3c

#### Explicação
Às vezes um endereço **não pode andar**: um desconto, uma taxa ou um total que fica numa célula só. O **cifrão** trava o que vem logo depois dele:
- `$G$1`: trava a coluna **e** a linha. É a referência **absoluta**;
- `G$1`: trava só a linha;
- `$G1`: trava só a coluna.

As duas últimas são as **mistas**, úteis em tabelas que você copia para baixo e para o lado.

O atalho é a tecla **F4**: com o cursor em cima do endereço, cada toque muda o tipo (`$G$1`, `G$1`, `$G1`, `G1`). Em muitos notebooks é **Fn + F4**. No celular, digite o cifrão à mão.

Como decidir: ao copiar a fórmula, **este endereço deve andar?** Se não, trave.

#### Exemplo
Na aba Compras, escreva **Desconto** em F1 e **10%** em G1. Em E1 escreva **Com desconto** e em E2 `=D2*(1-$G$1)`. Copie até E5. Cada linha usa o seu próprio total, mas todas usam o mesmo desconto.

Sem o cifrão, E3 usaria G2, que está vazia, e o desconto sumiria sem nenhum erro na tela.

#### Exercício
1. Faça o exemplo e confira os quatro valores.
2. Troque G1 para **20%** e veja a coluna toda mudar. Volte para 10%.
3. **Tabuada:** numa aba nova, ponha 1 a 10 em B1:K1 e 1 a 10 em A2:A11. Em B2 escreva `=$A2*B$1` e copie para a tabela inteira.

Resultados: 51,03; 22,50; 134,91 e 57,60. Na tabuada, K11 dá 100.

> Dica: a primeira linha certa e o resto zerado ou estranho é sinal clássico de cifrão faltando.

#### Perguntas
- O que $G$1 faz? | Trava a coluna e a linha: o endereço não anda ao copiar
- Qual tecla põe e tira os cifrões? | F4
- Em G$1, o que está travado? | Só a linha

#### Questionário
1. O desconto está em G1 e vale para todas as linhas. Como escrever em E2 para copiar para baixo?
- [ ] =D2*(1-G1)
- [x] =D2*(1-$G$1)
- [ ] =$D$2*(1-G1)
> D2 deve andar; o desconto deve ficar parado.
2. Você copiou a fórmula, a primeira linha ficou certa e as outras ficaram sem desconto. O que aconteceu?
- [x] Faltou travar a célula do desconto
- [ ] O Excel não aceita porcentagem
- [ ] A coluna está com o formato errado
> O endereço andou para células vazias, que valem zero.
3. O que acontece com $A2 quando você copia a fórmula uma linha abaixo e uma coluna à direita?
- [ ] Vira $B3
- [ ] Vira $B2
- [x] Vira $A3
- [ ] Continua $A2
> A coluna está travada; a linha não.

### Tópico: Porcentagem na prática
Fontes: https://support.microsoft.com/pt-br/office/multiplicar-por-uma-porcentagem-b7485923-00c1-4d2c-b567-d74d568c4e8f, https://support.microsoft.com/pt-BR/Excel/format-numbers-as-percentages-in-excel

#### Explicação
Para o Excel, **10%** e **0,1** são o mesmo número. Com isso em mente, quase tudo se resolve com quatro contas:
- **Quanto é tantos por cento de um valor?** `=B2*10%`
- **Quanto uma parte representa do total?** `=parte/total`, com o formato Porcentagem.
- **Como aumentar ou dar desconto?** `=B2*(1+10%)` e `=B2*(1-10%)`
- **Quanto mudou?** `=(novo-antigo)/antigo`

O **1** é o valor inteiro (100%). Somar 10% é ficar com 110%; descontar 10% é ficar com 90%.

Para achar o preço **antes** do desconto, divida: `=90/(1-10%)` dá **100**.

#### Exemplo
Na aba Gastos, o Supermercado (320,00) sobre o total (2.408,00) é `=D2/$H$1`. No formato Porcentagem, aparece **13,29%**. O cifrão no total deixa copiar a fórmula para as outras linhas.

Uma conta que foi de 200 para 250 subiu `=(250-200)/200`, ou **25%**. Se voltar de 250 para 200, cai **20%**, e não 25%, porque agora a base é 250.

#### Exercício
1. Em F1 da aba Gastos escreva **% do total** e preencha a coluna com `=D2/$H$1`.
2. Some a coluna F: tem que dar 100%.
3. Um produto de R$ 80,00 subiu 15% e depois teve 15% de desconto. Quanto custa agora?

Resultados: o Aluguel é 49,83% do total; o produto passa por 92,00 e termina em 78,20, e não em 80,00.

> Dica: aumento e desconto do mesmo tamanho **não se cancelam**, porque o segundo é calculado sobre outro valor.

#### Perguntas
- Como calcular quanto uma parte representa do total? | Parte dividida pelo total, no formato Porcentagem
- Como dar 10% de desconto no valor de B2? | =B2*(1-10%)
- Como calcular a variação entre dois valores? | (novo menos antigo) dividido pelo antigo

#### Questionário
1. Um preço em B2 vai subir 8%. Qual fórmula dá o preço novo?
- [ ] =B2+8%
- [x] =B2*(1+8%)
- [ ] =B2*8%
> B2+8% somaria só 0,08; B2*8% daria apenas o valor do aumento.
2. A conta de luz foi de 200 para 150. Qual foi a variação?
- [ ] Queda de 50%
- [ ] Queda de 33%
- [x] Queda de 25%
> (150-200)/200 = -0,25.
3. Com 20% de desconto, um produto saiu por 80. Quanto custava antes?
- [ ] 96
- [ ] 104
- [x] 100
> 80 dividido por (1-20%). Somar 20% a 80 daria 96, que está errado.

### Tópico: Arredondar de verdade com ARRED
Fontes: https://support.microsoft.com/pt-br/excel/round-a-number

#### Explicação
Diminuir casas decimais muda só a **aparência**. O número inteiro continua guardado e entra nas contas. Para mudar o **valor**, use uma função:
- `=ARRED(A2;2)`: arredonda para 2 casas, pela regra comum;
- `=ARREDONDAR.PARA.CIMA(A2;0)`: sempre para cima;
- `=ARREDONDAR.PARA.BAIXO(A2;0)`: sempre para baixo.

O segundo número é a quantidade de **casas decimais**. Zero dá um inteiro, e um negativo arredonda dezenas ou centenas: `=ARRED(1284;-2)` dá **1300**.

Use quando o valor arredondado é o que vale no mundo real: dinheiro que será pago, caixas que serão compradas, pessoas.

#### Exemplo
Uma conta de R$ 100,00 dividida por 3 dá 33,3333… Com formato de moeda, cada parte mostra **33,33**, mas a soma das três mostra **100,00**. Parece errado para quem soma no papel.

Com `=ARRED(100/3;2)`, cada parte vale exatamente 33,33 e a soma dá **99,99**. O centavo que falta fica visível, e você decide quem paga.

#### Exercício
1. Divida 250 por 7 e mostre com duas casas, primeiro só com o formato e depois com ARRED.
2. Você precisa de 50 lembrancinhas, e a caixa vem com 12. Quantas caixas comprar? Use ARREDONDAR.PARA.CIMA.
3. Arredonde 2.408 para a centena mais próxima.

Resultados: 35,71 nos dois casos, mas só o ARRED guarda 35,71; 5 caixas; 2.400.

> Dica: arredonde no **fim** da conta. Arredondar em cada etapa vai acumulando pequenas diferenças.

#### Perguntas
- Diminuir casas decimais muda o valor guardado? | Não, só a aparência; quem muda o valor é o ARRED
- O que é o segundo número em =ARRED(A2;2)? | A quantidade de casas decimais

#### Questionário
1. Cabem 12 itens por caixa e você tem 50 itens. Qual função dá o número de caixas?
- [ ] ARREDONDAR.PARA.BAIXO
- [x] ARREDONDAR.PARA.CIMA
- [ ] ARRED
> 50/12 é 4,17. ARRED daria 4, e sobrariam itens sem caixa.
2. Quanto dá =ARRED(2,345;1)?
- [x] 2,3
- [ ] 2,4
- [ ] 2
- [ ] 2,35
> Uma casa decimal: o algarismo seguinte é 4, então não sobe.
3. Três células mostram 33,33, mas a soma mostra 100,00. Por quê?
- [ ] Uma das células virou texto, e a SOMA arredondou o resultado
- [ ] A SOMA errou por um centavo
- [x] O formato esconde as outras casas, que entram na soma
> Cada célula guarda 33,3333…

### Tópico: Contas entre abas
Fontes: https://support.microsoft.com/pt-br/excel/create-or-change-a-cell-reference

#### Explicação
Uma fórmula pode usar células de **outra aba**. O endereço ganha o nome da aba e uma **exclamação** na frente:
- `=Gastos!H1` traz o valor de H1 da aba Gastos;
- `=SOMA(Gastos!D2:D11)` soma um intervalo de lá.

Se o nome da aba tem espaço, ele vai entre **aspas simples**: `='Gastos de novembro'!H1`.

O jeito mais seguro é **não digitar**: escreva `=`, clique na outra aba, clique na célula e aperte Enter. O Excel escreve tudo, com aspas e exclamação.

Para somar a **mesma célula em várias abas**, use a primeira e a última com dois-pontos: `=SOMA(Jan:Dez!H1)`. Entram todas as abas que estiverem **entre** as duas, na ordem em que aparecem embaixo da tela.

#### Exemplo
Crie a aba **Resumo**. Em A1 escreva **Total do mês** e em B1 `=Gastos!H1`. Aparece **2.408,00**. Mude um valor na aba Gastos e volte ao Resumo: ele já está atualizado.

#### Exercício
1. Na aba Resumo, traga da aba Gastos o total, a média e o maior gasto (B1, B2 e B3).
2. Renomeie a aba Gastos para **Gastos nov** e olhe a fórmula de B1. Depois volte o nome para **Gastos**.
3. Crie as abas Jan, Fev e Mar, cada uma com um número em A1, e some as três com uma fórmula só.

Resultados: 2.408,00; 240,80 e 1.200,00. Com o nome novo, a fórmula vira `='Gastos nov'!H1` sozinha. A soma do passo 3 é `=SOMA(Jan:Mar!A1)`.

> Dica: guarde os dados numa aba e os resultados em outra. Você mexe nos dados sem medo de estragar as contas.

#### Perguntas
- Como se escreve a célula H1 da aba Gastos? | Gastos!H1
- O que muda quando o nome da aba tem espaço? | Ele vai entre aspas simples

#### Questionário
1. Qual é o jeito mais seguro de apontar para outra aba?
- [x] Digitar = e clicar na célula da outra aba
- [ ] Copiar o valor e colar no Resumo
- [ ] Decorar e digitar o endereço
> Clicando, o Excel escreve o nome com as aspas e a exclamação. Colar o valor não atualiza.
2. O que faz =SOMA(Jan:Mar!B10)?
- [ ] Soma as dez primeiras linhas de Jan e Mar
- [x] Soma a célula B10 de todas as abas entre Jan e Mar
- [ ] Soma só a B10 de Jan e a de Mar, sem as do meio
> Entram a primeira, a última e todas as que estiverem entre elas.
3. Você renomeou a aba Gastos. O que acontece com as fórmulas que apontam para ela?
- [ ] Todas dão erro #REF!
- [ ] Passam a apontar para a primeira aba
- [x] O Excel atualiza o nome nelas
> Renomear é seguro. Excluir a aba é que quebra as fórmulas.

### Tópico: Erros: o que cada um quer dizer
Fontes: https://support.microsoft.com/pt-br/excel/how-to-avoid-broken-formulas-in-excel, https://support.microsoft.com/pt-br/excel/how-to-correct-a-value-error

#### Explicação
Um erro é um recado: cada nome aponta um tipo de problema.
- **#DIV/0!**: divisão por zero ou por célula vazia.
- **#VALOR!**: a conta recebeu texto onde esperava número.
- **#NOME?**: nome de função errado ou texto sem aspas.
- **#REF!**: a fórmula aponta para uma célula que foi excluída.
- **#N/D**: a busca não achou o valor.
- **#NÚM!**: número impossível, como a raiz de um negativo.
- **#DESPEJAR!**: o resultado precisa de várias células e há algo no caminho.
- **#####**: não é erro, só falta largura na coluna.

Como investigar, nesta ordem:
1. Clique na célula e leia a fórmula: as células usadas ficam coloridas.
2. Confira cada uma delas. O erro pode ter vindo de longe.
3. Se ainda não achou, use **Fórmulas › Avaliar Fórmula**, que faz a conta passo a passo.

Há também o aviso de **referência circular**: a fórmula usa a própria célula onde está, como uma SOMA que inclui o próprio total.

#### Exemplo
Uma divisão `=B2/C2` mostra **#DIV/0!** porque C2 está vazia. O erro não está na fórmula, e sim no dado que falta. Preencheu C2, sumiu.

#### Exercício
Provoque cada erro numa aba de rascunho e corrija:
1. `=10/0`
2. `=SOM(1;2)`
3. `="abc"+1`
4. Escreva `=A1+B1`, exclua a coluna B inteira e veja o que acontece. Desfaça com Ctrl + Z.

Resultados: #DIV/0!; #NOME?; #VALOR!; #REF!.

> Dica: quando dezenas de células mostram erro, procure a **primeira** da corrente. Corrigir uma costuma limpar todas.

#### Perguntas
- O que quer dizer #REF!? | A fórmula aponta para uma célula que foi excluída
- O que o erro #NOME? indica? | Nome de função errado ou texto sem aspas
- O que quer dizer #N/D? | A busca não achou o valor

#### Questionário
1. Você digita =SOMAA(D2:D11). O que aparece?
- [ ] #REF!
- [ ] #VALOR!
- [x] #NOME?
> O Excel não conhece uma função com esse nome.
2. Depois de excluir uma coluna, várias fórmulas mostraram #REF!. Qual é a primeira coisa a fazer?
- [x] Desfazer com Ctrl + Z
- [ ] Alargar as colunas
- [ ] Apagar as fórmulas com erro
> Desfazer traz a coluna e as referências de volta. Depois você ajusta as fórmulas com calma.
3. Qual destes não é um erro de fórmula?
- [ ] #N/D
- [x] #####
- [ ] #DIV/0!
> É só a coluna estreita: alargue e o número aparece.

# Prova: Fórmulas sem medo
1. Qual destas entradas o Excel trata como fórmula?
- [ ] "B2*C2"
- [x] =B2*C2
- [ ] B2*C2
> Toda fórmula começa com o sinal de igual.
2. Quanto dá =(10+20)/2+5?
- [x] 20
- [ ] 25
- [ ] 17,5
> Primeiro o parêntese (30), depois a divisão (15) e no fim a soma.
3. Qual fórmula soma só as células B2 e B9?
- [ ] =SOMA(B2,B9)
- [x] =SOMA(B2;B9)
- [ ] =SOMA(B2:B9)
> Ponto e vírgula é "e"; dois-pontos é "até".
4. Numa lista de notas, um aluno faltou e a célula ficou vazia. Como a MÉDIA trata essa nota?
- [x] Não conta
- [ ] Mostra #DIV/0!
- [ ] Conta como zero
> Se a falta vale zero, é preciso digitar 0.
5. A taxa está em B1 e os valores começam em A4. Qual fórmula em B4 pode ser copiada para baixo?
- [x] =A4*$B$1
- [ ] =A4*B1
- [ ] =$A$4*B1
> O valor anda com a linha; a taxa fica parada.
6. Um serviço foi de 80 para 100. Qual foi o aumento?
- [ ] 80%
- [ ] 20%
- [x] 25%
> (100-80)/80 = 0,25. A base é sempre o valor antigo.
7. Uma célula mostra #VALOR!. O que procurar?
- [ ] Uma divisão por zero
- [ ] Uma coluna excluída
- [x] Um texto no lugar de um número
> Divisão por zero é #DIV/0!, e célula excluída é #REF!.
8. Como trazer, para outra aba, o valor da célula H1 da aba Gastos?
Resposta: =Gastos!H1
> Nome da aba, exclamação e endereço da célula.

## Trilha: Funções do dia a dia
Descrição: Faça a planilha decidir, contar e somar por critério, e calcule prazos e datas.

Com as contas básicas na mão, chegou a hora de fazer a planilha **responder perguntas**: este gasto está alto? Quanto foi para Alimentação no cartão? Quantos dias faltam para vencer?

Todos os exemplos usam a aba **Gastos** da planilha de treino, montada no primeiro tópico da trilha Fórmulas sem medo.

Ao terminar, você consegue montar um resumo por categoria que se atualiza sozinho e controlar vencimentos sem contar nos dedos.

### Tópico: SE: decidir com uma condição
Fontes: https://support.microsoft.com/pt-br/Excel/functions/if-function, https://www.hashtagtreinamentos.com/funcao-se-excel, https://www.youtube.com/watch?v=0egFdBo5Vqc

#### Explicação
A função **SE** faz uma pergunta de sim ou não e devolve uma resposta para cada caso:

`=SE(pergunta; resposta se sim; resposta se não)`

Leia em voz alta: "**se** D2 for maior que 200, **então** Alto, **senão** Normal":

`=SE(D2>200;"Alto";"Normal")`

Três detalhes que evitam quase todos os erros:
- **texto** vai sempre entre aspas; número e endereço, não;
- `""` (duas aspas juntas) deixa a célula **com cara de vazia**;
- a resposta pode ser uma **conta**: `=SE(D2>200;D2*5%;0)`.

#### Exemplo
Na aba Gastos, escreva **Situação** em I1 e `=SE(D2>200;"Alto";"Normal")` em I2. Copie até a linha 11. Saem como Alto: Supermercado, Aluguel e Dentista.

#### Exercício
1. Faça a coluna Situação do exemplo.
2. Escreva o limite **200** numa célula, como K1, e troque o número da fórmula por `$K$1`. Mude o limite para 100 e veja a coluna mudar. Volte para 200.
3. Em J1 escreva **Aviso** e faça uma fórmula que mostre "Pagar no Pix" quando a forma for Pix e nada quando não for.

Resultados: 3 gastos altos com limite 200 e 5 com limite 100. No passo 3: `=SE(E2="Pix";"Pagar no Pix";"")`, que aparece em 5 linhas.

> Dica: se a fórmula não faz o que você quer, teste só a pergunta. Digite `=D2>200` numa célula vazia e veja se sai VERDADEIRO ou FALSO.

#### Perguntas
- Quais são as três partes da função SE? | A pergunta, a resposta se sim e a resposta se não
- Como fazer o SE deixar a célula com cara de vazia? | Com duas aspas juntas: ""
- O que precisa de aspas dentro do SE? | Os textos; números e endereços, não

#### Questionário
1. A2 tem 7. O que mostra =SE(A2>=7;"Aprovado";"Reprovado")?
- [ ] VERDADEIRO
- [x] Aprovado
- [ ] Reprovado
> O sinal >= inclui o próprio 7.
2. =SE(D2>200;Alto;Normal) mostra #NOME?. O que falta?
- [ ] Um parêntese no fim
- [x] As aspas em "Alto" e "Normal"
- [ ] Um cifrão em D2
> Sem aspas, o Excel procura uma função ou um nome chamado Alto.
3. Qual fórmula dá 5% de taxa só quando D2 passa de 200?
- [ ] =SE(D2*5%;D2>200;0)
- [x] =SE(D2>200;D2*5%;0)
- [ ] =SE(D2>200;"D2*5%";0)
> Entre aspas, a conta viraria só um texto.

### Tópico: E, OU e NÃO: juntar condições
Fontes: https://support.microsoft.com/pt-br/excel/using-if-with-and-or-and-not-functions-in-excel

#### Explicação
Quando uma pergunta só não basta, estas funções juntam várias:
- `E(…)`: VERDADEIRO se **todas** forem verdadeiras;
- `OU(…)`: VERDADEIRO se **pelo menos uma** for;
- `NÃO(…)`: inverte a resposta.

Elas entram no lugar da **pergunta** do SE:

`=SE(E(C2="Alimentação";D2>80);"Rever";"")`

Cada condição é uma pergunta **completa**. Para saber se C2 é Moradia ou Saúde, repita o C2: `OU(C2="Moradia";C2="Saúde")`. Escrever `C2="Moradia";"Saúde"` não funciona.

Ao comparar textos, o Excel não liga para maiúsculas: "moradia" e "Moradia" são iguais. Já um **espaço a mais** faz diferença.

#### Exemplo
Quais gastos são essenciais? `=SE(OU(C2="Moradia";C2="Saúde");"Essencial";"Outros")` marca Aluguel, Farmácia, Luz e Dentista.

E quais são de Alimentação **e** passam de 80? Com a fórmula do E, sobram Supermercado e Restaurante. A Feira, de 74,40, fica de fora.

#### Exercício
1. Em L1 escreva **Tipo** e marque Essencial ou Outros, como no exemplo.
2. Em M1 escreva **Rever** e marque os gastos no Cartão acima de 100.
3. Diga em palavras o que faz `=SE(NÃO(E2="Pix");"Confere a fatura";"")`.

Resultados: 4 essenciais; no passo 2, `=SE(E(E2="Cartão";D2>100);"Rever";"")` marca Supermercado, Gasolina e Dentista. O passo 3 marca tudo o que não foi no Pix.

> Dica: em português, "quero os de Moradia **e** os de Saúde" pede um **OU** na fórmula. Uma linha não pode ser das duas categorias ao mesmo tempo.

#### Perguntas
- Quando a função E devolve VERDADEIRO? | Só quando todas as condições são verdadeiras
- Quando a função OU devolve VERDADEIRO? | Quando pelo menos uma condição é verdadeira

#### Questionário
1. Você quer marcar os gastos de Lazer e também os de Transporte. Qual função usa?
- [x] OU
- [ ] E
- [ ] NÃO
> Nenhum gasto é das duas categorias ao mesmo tempo, então E nunca seria verdadeiro.
2. D2 tem 90 e C2 tem Alimentação. Quanto dá =E(C2="Alimentação";D2>100)?
- [ ] VERDADEIRO
- [ ] #VALOR!
- [x] FALSO
> A primeira condição passa, mas a segunda não. O E exige as duas.
3. Qual destas está escrita do jeito certo?
- [x] OU(C2="Moradia";C2="Saúde")
- [ ] C2=OU("Moradia";"Saúde")
- [ ] OU(C2="Moradia";"Saúde")
> Cada condição precisa ser uma comparação completa.

### Tópico: SES e SE dentro de SE: várias faixas
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-ses-36329a26-37b2-467c-972b-4a39bd951d45, https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-se-f%C3%B3rmulas-aninhadas-e-evitando-armadilhas-0b22ff44-f149-44ba-aeb5-4ef99da241c8

#### Explicação
Para mais de duas respostas, use a função **SES**. Ela recebe pares de **condição; resposta** e fica com o **primeiro** que for verdadeiro:

`=SES(D2>=500;"Muito alto";D2>=200;"Alto";D2>=50;"Médio";VERDADEIRO;"Baixo")`

O par final, `VERDADEIRO;"Baixo"`, é o "senão": pega tudo o que sobrou. Sem ele, um valor fora das faixas mostra **#N/D**.

**A ordem importa.** Comece pela faixa mais alta e desça. Se `D2>=50` viesse primeiro, um gasto de 1.200 pararia ali e sairia como Médio.

A SES existe do **Excel 2019** em diante, no Microsoft 365 e na web. Em versões antigas, coloca-se um SE dentro do outro:

`=SE(D2>=500;"Muito alto";SE(D2>=200;"Alto";SE(D2>=50;"Médio";"Baixo")))`

#### Exemplo
Na aba Gastos, a fórmula dá: Aluguel **Muito alto**; Supermercado e Dentista **Alto**; Táxi e Cinema **Baixo**; os outros cinco, **Médio**.

#### Exercício
1. Em N1 escreva **Faixa** e aplique a fórmula do exemplo nas dez linhas.
2. Troque a ordem, pondo `D2>=50` primeiro, e veja o que acontece. Depois desfaça.
3. Monte uma fórmula de nota: 9 ou mais é "Ótimo", 7 ou mais é "Bom", 5 ou mais é "Recuperação" e o resto é "Reprovado".

Resultados: 1 Muito alto, 2 Alto, 5 Médio e 2 Baixo. No passo 2, Muito alto e Alto somem da coluna.

> Dica: passou de quatro ou cinco faixas? Guarde as faixas numa tabelinha e use uma função de busca, que você vê na próxima trilha. Mudar uma tabela é mais fácil do que mudar uma fórmula longa.

#### Perguntas
- Na função SES, qual resposta vale quando duas condições são verdadeiras? | A primeira da ordem
- Para que serve o par final VERDADEIRO na SES? | Para pegar tudo o que sobrou, como um "senão"

#### Questionário
1. D2 tem 1200. O que mostra =SES(D2>=50;"Médio";D2>=500;"Muito alto")?
- [ ] Muito alto
- [ ] #N/D
- [x] Médio
> A SES para na primeira condição verdadeira, e 1200 já passa de 50.
2. A SES mostrou #N/D numa linha. Qual é a causa mais provável?
- [ ] Há um texto sem aspas
- [ ] A coluna foi excluída
- [x] Nenhuma condição foi verdadeira
> Um par final com VERDADEIRO resolve.
3. Seu Excel é o 2016 e não tem a SES. O que usar?
- [x] Um SE dentro do outro
- [ ] A função E
- [ ] A função SOMA
> Cada "senão" recebe um novo SE.

### Tópico: CONT.SE e CONT.SES: contar com critério
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-cont-ses-dda3dc6e-f74e-4aee-88bc-aa8c2a866842

#### Explicação
Estas funções respondem "**quantos**?":
- `=CONT.SE(onde;critério)`: conta com **um** critério;
- `=CONT.SES(onde1;critério1;onde2;critério2;…)`: conta com **vários**, e a linha só entra se atender a **todos**.

Quantos gastos de Alimentação? `=CONT.SE(C2:C11;"Alimentação")`

E de Alimentação no Cartão? `=CONT.SES(C2:C11;"Alimentação";E2:E11;"Cartão")`

O critério pode estar numa **célula**, sem aspas: `=CONT.SE(C2:C11;P1)`. Assim você troca a palavra em P1 e a resposta muda.

Os intervalos precisam ter o **mesmo tamanho**: C2:C11 com E2:E11. Se um deles for mais curto, a CONT.SES mostra **#VALOR!**.

#### Exemplo
Para achar **repetidos** numa coluna, conte quantas vezes cada valor aparece: `=CONT.SE($B$2:$B$11;B2)`. Tudo o que der mais que 1 está repetido.

#### Exercício
1. Conte os gastos de Alimentação e os de Transporte.
2. Conte quantos foram pagos no Pix.
3. Conte os de Alimentação pagos no Cartão.
4. Repita o passo 1 com o critério numa célula.

Resultados: 3 e 2; 5; 2.

> Dica: deu zero e você sabe que existe? Compare as duas palavras letra por letra. Costuma ser um espaço no fim ou um acento a menos.

#### Perguntas
- Qual é a diferença entre CONT.SE e CONT.SES? | A CONT.SE usa um critério; a CONT.SES, vários ao mesmo tempo
- Como achar repetidos com CONT.SE? | Contar cada valor na própria coluna: mais que 1 é repetido

#### Questionário
1. O que conta =CONT.SES(C2:C11;"Saúde";E2:E11;"Pix")?
- [x] Gastos de Saúde pagos no Pix
- [ ] Gastos de Saúde mais todos os do Pix
- [ ] Gastos que não são de Saúde nem do Pix
> Na CONT.SES, a linha precisa atender a todos os critérios.
2. O critério está escrito na célula P1. Como fica a fórmula?
- [ ] =CONT.SE(C2:C11;"P1")
- [x] =CONT.SE(C2:C11;P1)
- [ ] =CONT.SE(P1;C2:C11)
> Com aspas, o Excel procuraria o texto P1.
3. A CONT.SES mostrou #VALOR!. O que verificar primeiro?
- [ ] Se há números negativos
- [ ] Se a coluna está larga
- [x] Se os intervalos têm o mesmo tamanho
> C2:C11 com E2:E10, por exemplo, não funciona.

### Tópico: SOMASE e SOMASES: somar por categoria
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-somases-c9e748f5-7ea7-455d-9406-611cebce642b, https://support.microsoft.com/pt-br/excel/functions/sumif-function, https://www.youtube.com/watch?v=yi8mPjeyAis

#### Explicação
Se você aprender **uma** função desta trilha, que seja esta. A SOMASES responde "**quanto**?" com filtros:

`=SOMASES(o que somar; onde procurar; critério)`

Quanto foi para Alimentação? `=SOMASES(D2:D11;C2:C11;"Alimentação")`

Para mais filtros, acrescente outros pares de onde e critério:

`=SOMASES(D2:D11;C2:C11;"Alimentação";E2:E11;"Cartão")`

Existe também a **SOMASE**, mais antiga, que aceita um critério só e tem a ordem **trocada**: o que somar vem **no fim**. Para não confundir, use sempre a SOMASES, mesmo com um critério.

#### Exemplo
Um resumo por categoria, na aba **Resumo**. Em A5:A9 escreva as cinco categorias. Em B5:

`=SOMASES(Gastos!$D$2:$D$11;Gastos!$C$2:$C$11;A5)`

Copie até B9. Os intervalos ficam travados e só o critério anda.

#### Exercício
1. Monte o resumo do exemplo com Alimentação, Transporte, Moradia, Saúde e Lazer.
2. Some os cinco em B10 e compare com o total da aba Gastos.
3. Em C5, some só o que foi no Cartão, e copie até C9.

Resultados: 480,00; 208,50; 1.356,60; 314,90 e 48,00. A soma é 2.408,00. No Cartão: 405,60; 180,00; 0; 314,90 e 0.

> Dica: sempre confira se a soma do resumo bate com o total da lista. Se faltar valor, existe uma categoria escrita de outro jeito.

#### Perguntas
- Na SOMASES, o que vem primeiro? | O que somar
- Qual é a diferença de ordem na SOMASE? | O que somar vem no fim
- Como conferir um resumo por categoria? | Comparar a soma dele com o total da lista

#### Questionário
1. Qual fórmula soma o que foi gasto com Moradia?
- [ ] =SOMASES(C2:C11;D2:D11;"Moradia")
- [x] =SOMASES(D2:D11;C2:C11;"Moradia")
- [ ] =SOMASES(C2:C11;"Moradia";D2:D11)
> Primeiro o que somar, depois onde procurar e o critério.
2. O resumo por categoria soma menos que o total da lista. O que deve ter acontecido?
- [ ] A SOMASES só soma números inteiros e deixa os centavos de fora
- [ ] A SOMASES arredonda os valores
- [x] Há uma categoria escrita de outro jeito na lista
> "Transporte" e "Transportes", por exemplo, são textos diferentes.
3. Ao copiar a SOMASES para baixo, o que deve andar?
- [x] Só o critério
- [ ] Só o intervalo de soma
- [ ] Tudo
> Os intervalos ficam travados com cifrão, sempre na mesma lista.

### Tópico: Critérios que funcionam: maior que, datas e curingas
Fontes: https://support.microsoft.com/pt-br/office/somar-valores-com-base-em-v%C3%A1rias-condi%C3%A7%C3%B5es-e610ae0f-4d27-480c-9119-eb644f1e847e, https://support.microsoft.com/pt-br/office/m%C3%A9diases-fun%C3%A7%C3%A3o-m%C3%A9diases-48910c45-1fc0-4389-a028-f7c5c3001690

#### Explicação
O mesmo jeito de escrever critérios vale para CONT.SES, SOMASES, **MÉDIASES** (média), **MÁXIMOSES** (maior) e **MÍNIMOSES** (menor):
- `"Pix"`: igual a Pix;
- `"<>Moradia"`: diferente de Moradia;
- `">100"`: maior que 100, com o sinal **dentro** das aspas;
- `">"&K1`: maior que o valor de K1, com o sinal nas aspas e a célula **fora**, ligada por `&`;
- `"Super*"`: começa com Super;
- `"*feira*"`: tem feira em qualquer lugar.

O `*` vale por qualquer quantidade de letras, e o `?` por uma letra só. São os **curingas**, e só funcionam com textos.

Para um **período**, use a mesma coluna duas vezes, com início e fim. A função **DATA(ano;mês;dia)** monta a data sem depender do idioma do computador.

#### Exemplo
Quanto foi gasto de 10 a 20 de novembro?

`=SOMASES(D2:D11;A2:A11;">="&DATA(2026;11;10);A2:A11;"<="&DATA(2026;11;20))`

O resultado é **544,60**: Restaurante, Gasolina, Cinema, Feira e Luz.

#### Exercício
1. Some os gastos acima de 100.
2. Some tudo, menos Moradia.
3. Calcule a média dos gastos de Alimentação com MÉDIASES.
4. Some os gastos cuja descrição começa com Super.

Resultados: 2.106,60; 1.051,40; 160,00; 320,00.

> Dica: escreva as datas de início e fim em duas células e use `">="&K2` e `"<="&K3`. Você muda o período sem tocar na fórmula.

#### Perguntas
- Como escrever o critério "maior que o valor de K1"? | ">"&K1
- O que faz o asterisco num critério? | Vale por qualquer quantidade de letras
- Como filtrar um período na SOMASES? | Usar a coluna de datas duas vezes: >= início e <= fim

#### Questionário
1. Qual critério encontra "Supermercado" e "Super Feira"?
- [ ] "Super?"
- [x] "Super*"
- [ ] ">Super"
> O ? vale por uma letra só.
2. K1 tem 100. Qual critério quer dizer "maior que K1"?
- [ ] ">K1"
- [ ] >K1
- [x] ">"&K1
> Com K1 dentro das aspas, o Excel compararia com o texto K1.
3. Qual critério deixa Moradia de fora?
- [x] "<>Moradia"
- [ ] "-Moradia"
- [ ] "NÃO Moradia"
> O sinal <> quer dizer "diferente de".

### Tópico: SEERRO sem esconder problema
Fontes: https://support.microsoft.com/pt-BR/Excel/iferror-function

#### Explicação
A **SEERRO** troca uma mensagem de erro por algo que você escolhe:

`=SEERRO(fórmula; o que mostrar se der erro)`

Serve para erros **esperados**: uma divisão em que o valor ainda não foi preenchido ou uma busca que pode não achar.

O perigo é que ela esconde **qualquer** erro, até um nome de função digitado errado. Por isso:
1. Faça a fórmula funcionar **sem** a SEERRO.
2. Entenda quando o erro aparece.
3. Só então envolva a fórmula.

Prefira uma mensagem que explique, como "Falta a quantidade", a um zero. O **zero mente**: ele entra na soma e na média como se fosse um valor de verdade.

Para buscas, existe a **SENÃODISP**, que troca só o **#N/D** e deixa os outros erros à mostra.

#### Exemplo
O preço por unidade é `=B2/C2`. Enquanto C2 está vazia, aparece #DIV/0!. Com `=SEERRO(B2/C2;"Falta a quantidade")`, a célula diz o que fazer.

#### Exercício
1. Numa aba de rascunho, faça a divisão do exemplo com C2 vazia.
2. Envolva com SEERRO e preencha C2 para ver a mensagem sumir.
3. Digite `=SEERRO(SOM(1;2);0)`. O resultado é 0. Por que isso é perigoso?

Resultado do passo 3: o nome certo é SOMA. A SEERRO escondeu o #NOME?, e o zero parece uma resposta válida.

> Dica: quando for revisar uma planilha dos outros, procure SEERRO com 0 ou com "". É onde os problemas costumam estar escondidos.

#### Perguntas
- O que a SEERRO faz? | Mostra outro valor quando a fórmula dá erro
- Qual é o perigo da SEERRO? | Esconder qualquer erro, até o de digitação

#### Questionário
1. Qual é o melhor momento de colocar a SEERRO?
- [ ] Antes de escrever a fórmula
- [x] Depois que a fórmula já funciona
- [ ] Em todas as fórmulas, por garantia
> Primeiro entenda o erro; depois decida o que mostrar.
2. Por que mostrar 0 no lugar do erro pode ser ruim?
- [ ] Porque o Excel não aceita zero
- [ ] Porque o zero deixa a planilha lenta e aumenta o tamanho do arquivo
- [x] Porque o zero entra na soma e na média como valor de verdade
> Uma mensagem deixa claro que falta um dado.
3. Qual função troca só o erro #N/D?
- [x] SENÃODISP
- [ ] SEERRO
- [ ] SES
> Os outros erros continuam aparecendo, o que é bom.

### Tópico: Datas: HOJE, DIA, MÊS e ANO
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%B5es-de-data-e-hora-refer%C3%AAncia-fd1b5961-c1ae-4677-be58-074152f97b81, https://www.hashtagtreinamentos.com/formulas-de-data-excel

#### Explicação
Na parte 1 você viu que uma data é um **número de dias**. Estas funções aproveitam isso:
- `=HOJE()`: a data de hoje, que muda sozinha todo dia;
- `=DIA(A2)`, `=MÊS(A2)` e `=ANO(A2)`: separam os pedaços;
- `=DATA(2026;12;25)`: monta uma data a partir de ano, mês e dia;
- `=DIA.DA.SEMANA(A2;2)`: de 1 (segunda) a 7 (domingo).

Quantos dias **faltam**? `=A2-HOJE()`. Quantos **já passaram**? `=HOJE()-A2`.

Se o resultado aparecer como uma data estranha, mude o formato da célula para **Geral** ou **Número**.

O HOJE sempre se atualiza. Para registrar o dia em que algo aconteceu, use **Ctrl + ;**, que grava a data e não muda mais.

#### Exemplo
Um aviso de vencimento, com a data em A2:

`=SE(A2<HOJE();"Vencida";SE(A2-HOJE()<=5;"Vence logo";"No prazo"))`

#### Exercício
1. Em O1 da aba Gastos escreva **Dia da semana** e use `=DIA.DA.SEMANA(A2;2)`. Quais gastos foram no fim de semana (6 ou 7)?
2. Digite a data do seu próximo aniversário numa célula e calcule quantos dias faltam.
3. Monte uma lista com três contas e vencimentos e aplique o aviso do exemplo.

Resultado do passo 1: Farmácia (07/11, sábado) e Cinema (15/11, domingo).

> Dica: para ver o nome do dia, use `=TEXTO(A2;"dddd")`. Aparece "segunda-feira".

#### Perguntas
- Qual é a diferença entre =HOJE() e Ctrl + ;? | HOJE muda todo dia; Ctrl + ; grava a data fixa
- Como calcular quantos dias faltam para a data em A2? | =A2-HOJE()

#### Questionário
1. A conta =A2-HOJE() mostrou 12/01/1900 no lugar de um número. O que fazer?
- [ ] Trocar a fórmula para =HOJE()-A2
- [ ] Digitar a data de novo
- [x] Mudar o formato para Geral ou Número
> O resultado está certo (12 dias); só está formatado como data.
2. Você quer anotar o dia em que uma encomenda chegou. O que usa?
- [x] Ctrl + ;
- [ ] =HOJE()
- [ ] =DIA(A2)
> Com HOJE, a data de chegada mudaria todos os dias.
3. O que faz =DATA(2026;12;25)?
- [ ] Conta os dias até o Natal
- [x] Monta a data 25/12/2026
- [ ] Mostra só o ano
> A ordem é ano, mês e dia.

### Tópico: Prazos: dias úteis, vencimentos e idade
Fontes: https://support.microsoft.com/pt-br/office/diatrabalhototal-fun%C3%A7%C3%A3o-diatrabalhototal-48e717bf-a7a3-495f-969e-5005e3eb18e7, https://support.microsoft.com/pt-br/excel/functions/datedif-function, https://www.hashtagtreinamentos.com/datadif-excel

#### Explicação
Cinco funções resolvem quase todo prazo:
- `=DIATRABALHO(início;dias;feriados)`: em que **data** caem tantos dias úteis depois;
- `=DIATRABALHOTOTAL(início;fim;feriados)`: **quantos** dias úteis há entre duas datas, contando as duas;
- `=DATAM(data;meses)`: a mesma data, tantos meses depois;
- `=FIMMÊS(data;meses)`: o último dia do mês. Use 0 para o mês atual;
- `=DATADIF(início;fim;"Y")`: **anos** completos. Com `"M"`, meses; com `"D"`, dias.

Sábados e domingos saem sozinhos da conta. Os **feriados** não: escreva as datas numa lista e passe esse intervalo no fim.

A DATADIF não aparece nas sugestões enquanto você digita, mas funciona. Evite a opção `"MD"`, que a própria Microsoft avisa que pode errar.

#### Exemplo
Um prazo de 5 dias úteis contado de 03/11/2026: `=DIATRABALHO(DATA(2026;11;3);5)` dá **10/11/2026**.

Uma parcela que vence um mês depois de 31/01/2026: `=DATAM(DATA(2026;1;31);1)` dá **28/02/2026**, porque fevereiro não tem dia 31.

#### Exercício
1. Quantos dias úteis há de 02/11/2026 a 30/11/2026, sem contar feriados?
2. Escreva 02/11/2026 e 20/11/2026 em duas células e refaça a conta com elas como feriados.
3. Calcule a idade de quem nasceu em 15/05/1990, na data de 24/12/2026.
4. Monte uma coluna com 6 vencimentos mensais a partir de uma data, usando DATAM.

Resultados: 21; 19; 36 anos.

> Dica: se aparecer um número como 46336 no lugar da data, aplique o formato **Data Abreviada**.

#### Perguntas
- Qual é a diferença entre DIATRABALHO e DIATRABALHOTOTAL? | A primeira devolve uma data; a segunda, a quantidade de dias úteis
- Os feriados saem sozinhos da conta de dias úteis? | Não, é preciso passar uma lista de datas
- Qual função dá a idade em anos completos? | DATADIF, com "Y"

#### Questionário
1. Um boleto vence 10 dias úteis depois da compra. Qual função dá a data?
- [ ] DIATRABALHOTOTAL
- [x] DIATRABALHO
- [ ] DATAM
> Ela parte de uma data e devolve outra data.
2. Qual fórmula dá o último dia do mês da data em A2?
- [ ] =DATAM(A2;30)
- [x] =FIMMÊS(A2;0)
- [ ] =FIMMÊS(A2;1)
> Zero é o próprio mês; 1 seria o fim do mês seguinte.
3. Quanto dá =DATAM(DATA(2026;1;31);1)?
- [ ] 03/03/2026
- [ ] 31/02/2026
- [x] 28/02/2026
> Se o dia não existe no mês, vale o último dia dele.

# Prova: Funções do dia a dia
1. C2 tem Lazer e D2 tem 48. O que mostra =SE(E(C2="Lazer";D2>100);"Rever";"Ok")?
- [ ] FALSO
- [x] Ok
- [ ] Rever
> A segunda condição falha, então vale a resposta do "senão".
2. Na SES, por onde começar uma escala com "maior ou igual"?
- [x] Pela faixa mais alta
- [ ] Pela faixa mais baixa
- [ ] A ordem não importa
> Ela para na primeira condição verdadeira.
3. Qual fórmula responde "quantos gastos foram no Pix"?
- [x] =CONT.SE(E2:E11;"Pix")
- [ ] =SOMASES(D2:D11;E2:E11;"Pix")
- [ ] =CONT.NÚM(E2:E11)
> CONT.SE conta; SOMASES soma os valores.
4. Qual fórmula responde "quanto foi gasto com Saúde no Cartão"?
- [ ] =SOMASES(C2:C11;"Saúde";E2:E11;"Cartão";D2:D11)
- [ ] =CONT.SES(C2:C11;"Saúde";E2:E11;"Cartão")
- [x] =SOMASES(D2:D11;C2:C11;"Saúde";E2:E11;"Cartão")
> O que somar vem primeiro, seguido dos pares de onde e critério.
5. O limite está em K1. Qual critério soma o que for maior ou igual a ele?
- [x] ">="&K1
- [ ] "=>"&K1
- [ ] ">=K1"
> O sinal vai entre aspas, e a célula fica fora, ligada pelo &.
6. Uma planilha tem SEERRO com 0 em todas as fórmulas. Qual é o risco?
- [x] Erros de verdade ficam escondidos como zero
- [ ] O arquivo não abre em outro computador
- [ ] As fórmulas param de se atualizar
> O zero parece um resultado normal e entra nas somas.
7. Quantos dias úteis há entre duas datas: qual função usar?
- [ ] DATAM
- [ ] DATADIF
- [x] DIATRABALHOTOTAL
> A DATADIF conta também os fins de semana.
8. Qual fórmula mostra a data de hoje e se atualiza sozinha?
Resposta: =HOJE()
> Os parênteses ficam vazios: ela não precisa de nenhum dado.

## Trilha: Buscar e tratar
Descrição: Traga dados de outra tabela, limpe textos bagunçados e monte listas que se atualizam.

Até aqui, os dados estavam sempre na mesma lista. Na vida real, o preço está numa tabela, o pedido em outra, e os nomes chegam com espaços sobrando.

Nesta trilha você aprende a **buscar** (PROCV, PROCX, ÍNDICE com CORRESP), a **limpar e montar textos** e a usar as funções novas, que devolvem uma **lista inteira** com uma fórmula só.

Algumas funções dependem da versão. PROCX, ÚNICO, CLASSIFICAR e FILTRO existem no **Excel 2021 ou mais novo**, no **Microsoft 365** e no **Excel na web**, que é gratuito. Cada tópico avisa quando for o caso.

### Tópico: PROCV: buscar pela primeira coluna
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-procv-0bbc8083-26fe-4963-8ab8-93a18ad188a1, https://www.hashtagtreinamentos.com/procv-excel

#### Explicação
O **PROCV** procura um valor na **primeira coluna** de uma tabela e traz o que está na mesma linha, em outra coluna:

`=PROCV(o que procurar; tabela; número da coluna; FALSO)`

É o que você faz num cardápio: desce o dedo pelos nomes até achar o prato e corre para a direita até o preço.

Os quatro argumentos:
1. **o que procurar**: normalmente uma célula, como o código do pedido;
2. **a tabela**: travada com cifrão, para poder copiar;
3. **o número da coluna**, contado **dentro da tabela** (1 é a primeira);
4. **FALSO**: só aceita o valor exato. Escreva sempre.

O PROCV funciona em todas as versões do Excel, e por isso aparece em tantas planilhas e testes de emprego.

#### Exemplo
Crie a aba **Produtos** (colunas A até D):
```
Código  Produto  Preço   Estoque
101     Caderno  18,90   40
102     Caneta   2,50    200
103     Mochila  149,90  12
104     Estojo   32,00   0
105     Agenda   45,00   25
```
E a aba **Pedidos**, com Código, Produto, Preço, Quantidade e Total. Na linha 2, o código **103**. Em B2:

`=PROCV(A2;Produtos!$A$2:$D$6;2;FALSO)`

Aparece **Mochila**. Para o preço, troque o 2 por 3.

#### Exercício
1. Monte as duas abas. Nos pedidos, use os códigos 103, 101 e 105, com quantidades 1, 4 e 2.
2. Busque o produto e o preço com PROCV e calcule o Total.
3. Digite o código 999 e veja o erro.

Resultados: totais de 149,90; 75,60 e 90,00, somando 315,50. O código 999 mostra #N/D.

> Dica: leia a fórmula como uma frase: "procure o A2 na tabela Produtos e me traga a coluna 2, exatamente".

#### Perguntas
- Em qual coluna da tabela o PROCV procura? | Sempre na primeira
- O que o FALSO faz no fim do PROCV? | Aceita só o valor exato
- O que é o terceiro argumento do PROCV? | O número da coluna, contado dentro da tabela

#### Questionário
1. A tabela é B2:F50 e você quer trazer um dado da coluna D. Qual número usa?
- [ ] 2
- [x] 3
- [ ] 4
> A contagem começa na primeira coluna da tabela: B é 1, C é 2 e D é 3.
2. O PROCV mostrou #N/D. O que isso quer dizer?
- [ ] Que falta um parêntese
- [ ] Que o número da coluna é grande demais
- [x] Que o valor procurado não foi achado
> Número de coluna maior que a tabela dá #REF!.
3. Por que travar a tabela com cifrão, como em $A$2:$D$6?
- [ ] Para o PROCV ficar mais rápido
- [x] Para ela não andar ao copiar a fórmula para baixo
- [ ] Para ninguém editar a tabela
> Sem o cifrão, as linhas de baixo procurariam numa tabela deslocada.

### Tópico: Quando a busca dá errado
Fontes: https://support.microsoft.com/pt-br/excel/how-to-correct-a-n-a-error, https://support.microsoft.com/pt-br/office/corrija-n%C3%BAmeros-formatados-como-texto-aplicando-um-formato-de-n%C3%BAmero-6599c03a-954d-4d83-b78a-23af2c8845d0

#### Explicação
O valor está lá, você está vendo, e a busca diz **#N/D**. As causas, da mais comum para a mais rara:
- **Espaço sobrando**: "Caneta " com um espaço no fim não é igual a "Caneta".
- **Número de um lado e texto do outro**: 103 e "103" parecem iguais, mas não são. Olhe o alinhamento.
- **Tabela sem cifrão**: as primeiras linhas funcionam e as de baixo não.
- **O valor não existe mesmo** na tabela.

Pior que o erro é o **resultado errado sem aviso**:
- faltou o **FALSO**: o PROCV aceita um valor aproximado e traz outra linha;
- alguém **inseriu uma coluna** no meio da tabela: o número 3 agora aponta para outra coisa.

#### Como corrigir
- Espaços: `=PROCV(ARRUMAR(A2);…)` limpa o valor procurado. Se o problema está na tabela, limpe a tabela.
- Texto que devia ser número: selecione a coluna, vá em **Dados › Texto para Colunas** e clique em **Concluir**.
- Busca que pode não achar: `=SENÃODISP(PROCV(…);"Código não existe")`.

#### Exemplo
Para testar se duas células são mesmo iguais, use `=A2=Produtos!A4`. Se der FALSO, compare o tamanho com `=NÚM.CARACT(A2)`: uma letra a mais costuma ser um espaço escondido.

#### Exercício
1. Num pedido, digite o código com um apóstrofo na frente: `'103`. Veja o #N/D e o alinhamento à esquerda.
2. Corrija com Texto para Colunas.
3. Insira uma coluna entre Produto e Preço na aba Produtos e veja o que o PROCV do preço traz. Desfaça com Ctrl + Z.

Resultado do passo 3: a tabela cresce para E, mas o número continua 3, que agora é a coluna nova e vazia. O preço vira 0.

> Dica: antes de mexer na fórmula, teste com um valor que você **sabe** que existe. Se funcionar, o problema está no dado, e não na fórmula.

#### Perguntas
- Quais são as duas causas mais comuns de #N/D numa busca? | Espaço sobrando e número guardado como texto
- O que pode acontecer se faltar o FALSO no PROCV? | Ele pode trazer a linha errada sem nenhum aviso

#### Questionário
1. O código 103 está na tabela, mas a busca dá #N/D. No pedido, ele aparece à esquerda da célula. Qual é a causa?
- [x] No pedido, o código é um texto
- [ ] Falta o FALSO na fórmula
- [ ] A tabela está sem cifrão
> Número alinhado à esquerda é texto, e texto não é igual a número.
2. Um PROCV trazia o preço e passou a trazer a cor do produto. O que deve ter acontecido?
- [ ] O código foi apagado
- [x] Alguém inseriu uma coluna no meio da tabela
- [ ] O arquivo foi salvo em outro formato
> O número da coluna é fixo e não acompanha a mudança.
3. Como tirar um espaço que sobrou no fim do valor procurado?
- [x] Com a função ARRUMAR
- [ ] Com a função ARRED
- [ ] Com o Pincel de Formatação
> Ela tira os espaços do começo, do fim e os repetidos no meio.

### Tópico: PROCX: a busca mais fácil
Fontes: https://support.microsoft.com/pt-br/excel/functions/xlookup-function, https://www.hashtagtreinamentos.com/formula-procx-excel, https://www.youtube.com/watch?v=0E149poHoVo

#### Explicação
O **PROCX** resolve os problemas do PROCV. Em vez de uma tabela e um número, você aponta **duas colunas**:

`=PROCX(o que procurar; onde procurar; o que trazer; se não achar)`

O que melhora:
- já procura o valor **exato**, sem precisar do FALSO;
- busca para **qualquer lado**, inclusive para a esquerda;
- **não quebra** quando alguém insere uma coluna no meio;
- a mensagem para "não achei" já vem **dentro** da função;
- pode trazer **várias colunas** de uma vez.

Ele existe no **Excel 2021 ou mais novo**, no **Microsoft 365** e na **web**. Num Excel 2016 ou 2019, a célula mostra #NOME?. Se o arquivo vai para alguém com versão antiga, use PROCV ou ÍNDICE com CORRESP.

#### Exemplo
Na aba Pedidos, o produto:

`=PROCX(A2;Produtos!$A$2:$A$6;Produtos!$B$2:$B$6;"Código não existe")`

Para trazer produto, preço e estoque juntos, peça as três colunas: `=PROCX(A2;Produtos!$A$2:$A$6;Produtos!$B$2:$D$6)`. O resultado ocupa três células.

E o caminho contrário, do nome para o código: `=PROCX("Estojo";Produtos!B2:B6;Produtos!A2:A6)` dá **104**. O PROCV não consegue fazer isso.

#### Exercício
1. Refaça as buscas de produto e preço da aba Pedidos com PROCX.
2. Digite o código 999 e veja a sua mensagem no lugar do erro.
3. Insira uma coluna no meio da aba Produtos e confira que nada quebrou. Desfaça.
4. Descubra o estoque da Agenda pelo nome.

Resultado do passo 4: 25.

> Dica: as duas colunas precisam ter o **mesmo tamanho**. Se uma vai de 2 a 6 e a outra de 2 a 7, aparece #VALOR!.

#### Perguntas
- Quais são os três primeiros argumentos do PROCX? | O que procurar, onde procurar e o que trazer
- O PROCX precisa do FALSO no fim? | Não, ele já procura o valor exato
- Em quais versões existe o PROCX? | Excel 2021 ou mais novo, Microsoft 365 e web

#### Questionário
1. Por que o PROCX não quebra quando se insere uma coluna na tabela?
- [ ] Porque ele trava a tabela e não deixa ninguém inserir colunas
- [ ] Porque ele copia a tabela inteira
- [x] Porque ele aponta para as colunas, e não para um número
> As referências das colunas se ajustam sozinhas.
2. Você abriu no Excel 2016 um arquivo com PROCX e apareceu #NOME?. Por quê?
- [ ] O valor não foi encontrado
- [ ] Faltam cifrões
- [x] Essa versão não conhece a função
> Para versões antigas, use PROCV ou ÍNDICE com CORRESP.
3. Qual fórmula acha o código a partir do nome do produto?
- [ ] =PROCX("Estojo";A2:A6;B2:B6)
- [x] =PROCX("Estojo";B2:B6;A2:A6)
- [ ] =PROCV("Estojo";A2:B6;1;FALSO)
> Primeiro onde procurar (nomes), depois o que trazer (códigos).

### Tópico: ÍNDICE com CORRESP: funciona em todo Excel
Fontes: https://support.microsoft.com/pt-br/excel/look-up-values-with-vlookup-index-or-match, https://www.hashtagtreinamentos.com/indice-e-corresp-excel

#### Explicação
Antes do PROCX, esta era a dupla para buscar em qualquer direção. Ela aparece em muitas planilhas prontas e funciona em **qualquer versão**.

Cada uma faz metade do trabalho:
- `=CORRESP(valor;coluna;0)` responde **em que posição** está. O 0 pede o valor exato;
- `=ÍNDICE(coluna;posição)` responde **o que há** naquela posição.

Juntas, uma dentro da outra:

`=ÍNDICE(o que trazer;CORRESP(o que procurar;onde procurar;0))`

#### Exemplo
Na aba Produtos, `=CORRESP("Estojo";B2:B6;0)` dá **4**: é o quarto da lista. E `=ÍNDICE(A2:A6;4)` dá **104**. Numa fórmula só:

`=ÍNDICE(A2:A6;CORRESP("Estojo";B2:B6;0))`

Com dois CORRESP, dá para cruzar **linha e coluna**, como num mapa:

`=ÍNDICE(A2:D6;CORRESP(103;A2:A6;0);CORRESP("Preço";A1:D1;0))`

O resultado é **149,90**: a linha do 103 com a coluna Preço.

#### Exercício
1. Faça o CORRESP e o ÍNDICE do exemplo em células separadas e depois junte.
2. Ache o preço da Agenda pelo nome.
3. Em F1 escreva um código e em G1 o título de uma coluna. Faça a busca cruzada usando essas duas células.

Resultados: 4 e 104; 45,00. No passo 3, com 101 e Estoque, o resultado é 40.

> Dica: diante de uma fórmula com funções uma dentro da outra, leia **de dentro para fora**. Aqui, primeiro o CORRESP, depois o ÍNDICE.

#### Perguntas
- O que a função CORRESP devolve? | A posição do valor na lista
- O que a função ÍNDICE devolve? | O conteúdo que está numa posição

#### Questionário
1. A lista A2:A6 tem 101, 102, 103, 104 e 105. Quanto dá =CORRESP(103;A2:A6;0)?
- [ ] 103
- [ ] 4
- [x] 3
> É a posição dentro do intervalo, e não o número da linha da planilha.
2. O que o 0 faz no fim do CORRESP?
- [ ] Começa a contar do zero
- [ ] Mostra 0 se não achar
- [x] Pede o valor exato
> É o mesmo papel do FALSO no PROCV.
3. Quando vale usar ÍNDICE com CORRESP no lugar do PROCX?
- [x] Quando o arquivo vai ser aberto em versões antigas do Excel
- [ ] Quando a tabela tem poucas linhas e a busca é sempre pelo nome
- [ ] Quando os dados estão em outra aba
> A dupla funciona em qualquer versão.

### Tópico: Limpar textos: ARRUMAR, maiúsculas e SUBSTITUIR
Fontes: https://support.microsoft.com/pt-BR/Excel/top-ten-ways-to-clean-your-data, https://support.microsoft.com/pt-br/excel/text-functions-reference

#### Explicação
Dados que vêm de sites, sistemas e formulários chegam bagunçados. A faxina usa poucas funções:
- `=ARRUMAR(A2)`: tira espaços do começo, do fim e os repetidos no meio;
- `=PRI.MAIÚSCULA(A2)`: Primeira Letra De Cada Palavra;
- `=MAIÚSCULA(A2)` e `=MINÚSCULA(A2)`: tudo em maiúsculas ou em minúsculas;
- `=SUBSTITUIR(A2;"antigo";"novo")`: troca um pedaço do texto;
- `=VALOR(A2)`: transforma um texto como "85,50" em número.

Dá para juntar: `=PRI.MAIÚSCULA(ARRUMAR(A2))`.

O roteiro de sempre:
1. Crie uma coluna ao lado com a fórmula.
2. Copie o resultado e use **Colar Valores** por cima da coluna original.
3. Apague a coluna auxiliar.

#### Exemplo
Em A2 está "  ana   SOUZA " com espaços sobrando. A fórmula `=PRI.MAIÚSCULA(ARRUMAR(A2))` devolve **Ana Souza**.

Um CPF digitado com pontos e traço, como 123.456.789-00, fica só com os números usando uma troca dentro da outra: `=SUBSTITUIR(SUBSTITUIR(A2;".";"");"-";"")`.

#### Exercício
1. Escreva três nomes bagunçados, com espaços e maiúsculas trocadas, e limpe com uma fórmula só.
2. Tire os pontos e o traço do CPF do exemplo.
3. Siga o roteiro para trocar a coluna original pela limpa.

Resultado do passo 2: 12345678900, que continua sendo um **texto**, com todos os dígitos.

> Dica: o ARRUMAR não tirou o espaço? Texto copiado de site às vezes traz um espaço especial. Use `=ARRUMAR(SUBSTITUIR(A2;CARACT(160);" "))`.

#### Perguntas
- O que a função ARRUMAR tira? | Espaços do começo, do fim e os repetidos no meio
- Qual função troca um pedaço do texto por outro? | SUBSTITUIR

#### Questionário
1. O que devolve =PRI.MAIÚSCULA("JOÃO da silva")?
- [ ] JOÃO DA SILVA
- [x] João Da Silva
- [ ] João da silva
> Toda palavra ganha maiúscula, até o "da". Se incomodar, use SUBSTITUIR depois.
2. Depois de limpar com uma fórmula, como trocar a coluna original pela limpa?
- [ ] Copiar o resultado e colar com Ctrl + V em cima da original
- [x] Copiar o resultado e usar Colar Valores na original
- [ ] Apagar a coluna original
> Apagar a original quebraria a fórmula, que ainda depende dela.
3. Como tirar todos os pontos do texto em A2?
- [x] =SUBSTITUIR(A2;".";"")
- [ ] =ARRUMAR(A2;".")
- [ ] =SUBSTITUIR(A2;"";".")
> Trocar por "" é o mesmo que apagar.

### Tópico: Separar textos: ESQUERDA, DIREITA e EXT.TEXTO
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-ext-texto-d5f9e25c-d7d6-472e-b568-4ecb12433028, https://support.microsoft.com/pt-br/office/dividir-o-texto-em-colunas-diferentes-usando-fun%C3%A7%C3%B5es-49ec57f9-3d5a-44b2-82da-50dded6e4a68

#### Explicação
Para tirar um pedaço de um texto:
- `=ESQUERDA(A2;4)`: os 4 primeiros caracteres;
- `=DIREITA(A2;4)`: os 4 últimos;
- `=EXT.TEXTO(A2;2;3)`: 3 caracteres, começando do 2º.

Quando o tamanho varia, descubra a posição antes:
- `=LOCALIZAR(" ";A2)`: em que posição está o primeiro espaço;
- `=NÚM.CARACT(A2)`: quantos caracteres o texto tem.

O primeiro nome é tudo o que vem **antes do primeiro espaço**:

`=ESQUERDA(A2;LOCALIZAR(" ";A2)-1)`

No Excel 2024, no Microsoft 365 e na web há um atalho: `=TEXTOANTES(A2;" ")` e `=TEXTODEPOIS(A2;" ")`.

O resultado é sempre **texto**, mesmo que pareça número. Para fazer contas, use VALOR.

#### Exemplo
Com **(11) 99999-1234** em A2:
- `=EXT.TEXTO(A2;2;2)` dá **11**, o DDD;
- `=DIREITA(A2;4)` dá **1234**.

Com **Ana Souza Lima** em A3, o LOCALIZAR acha o espaço na posição 4, e `=ESQUERDA(A3;4-1)` dá **Ana**.

#### Exercício
1. Escreva três telefones no formato do exemplo e separe o DDD.
2. Separe o primeiro nome de três nomes completos.
3. O código de um produto é **CAD-2026-015**. Tire só o ano.
4. Teste a fórmula do primeiro nome com um nome de uma palavra só.

Resultados: no passo 3, `=EXT.TEXTO(A2;5;4)` dá 2026. No passo 4 aparece #VALOR!, porque não há espaço. A saída é `=SEERRO(ESQUERDA(A2;LOCALIZAR(" ";A2)-1);A2)`.

> Dica: é uma tarefa de uma vez só? O **Preenchimento Relâmpago** (parte 1) é mais rápido. Fórmula vale a pena quando os dados mudam.

#### Perguntas
- O que faz =EXT.TEXTO(A2;5;4)? | Pega 4 caracteres, começando do 5º
- O que a função LOCALIZAR devolve? | A posição de um texto dentro de outro

#### Questionário
1. A2 tem "SP-0457". Qual fórmula devolve "SP"?
- [x] =ESQUERDA(A2;2)
- [ ] =EXT.TEXTO(A2;2;2)
- [ ] =DIREITA(A2;2)
> São os dois primeiros caracteres.
2. Por que há um -1 em =ESQUERDA(A2;LOCALIZAR(" ";A2)-1)?
- [ ] Para tirar a primeira letra
- [ ] Para contar do fim para o começo
- [x] Para não levar o espaço junto
> O LOCALIZAR dá a posição do espaço; o nome termina uma antes.
3. Você separou o número 2026 de um código, e ele não soma. O que falta?
- [ ] Usar ARRED
- [x] Transformar em número com VALOR
- [ ] Aumentar a largura da coluna
> As funções de texto sempre devolvem texto.

### Tópico: Juntar textos: &, UNIRTEXTO e TEXTO
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-unirtexto-357b449a-ec91-49d0-80c3-0e8fc845691c, https://support.microsoft.com/pt-br/office/texto-fun%C3%A7%C3%A3o-texto-20d5ac4d-7b94-49fd-bb38-93d29371225c

#### Explicação
O `&` junta pedaços. Os espaços e as vírgulas são por sua conta, entre aspas:

`=A2&" "&B2`

Para juntar uma **lista inteira** com um separador, use a **UNIRTEXTO** (Excel 2019 ou mais novo):

`=UNIRTEXTO(", ";VERDADEIRO;A2:A6)`

O VERDADEIRO manda pular as células vazias.

Ao juntar um **número ou uma data** com texto, o formato se perde: 2.408,00 vira 2408 e a data vira 46328. A função **TEXTO** põe o formato de volta:
- `=TEXTO(B1;"R$ #.##0,00")` dá R$ 2.408,00;
- `=TEXTO(A2;"dd/mm/aaaa")` dá 02/11/2026;
- `=TEXTO(A2;"mmmm")` dá novembro;
- `=TEXTO(0,2;"0%")` dá 20%.

#### Exemplo
Uma frase pronta na aba Resumo, que muda com os dados:

`="Total do mês: "&TEXTO(B1;"R$ #.##0,00")`

Aparece **Total do mês: R$ 2.408,00**.

#### Exercício
1. Junte nome e sobrenome de duas colunas com um espaço no meio.
2. Junte os cinco produtos da aba Produtos numa célula só, separados por vírgula.
3. Escreva uma frase com o maior gasto: "O maior gasto foi de R$ 1.200,00".

Resultados: no passo 2, Caderno, Caneta, Mochila, Estojo, Agenda. No passo 3, `="O maior gasto foi de "&TEXTO(B3;"R$ #.##0,00")`.

> Dica: TEXTO devolve um texto. Use só para **mostrar**, e guarde o número original numa célula para as contas.

#### Perguntas
- Qual sinal junta textos? | &
- Para que serve a função TEXTO? | Para mostrar número ou data com o formato certo dentro de um texto

#### Questionário
1. A2 tem Ana e B2 tem Lima. O que mostra =A2&B2?
- [x] AnaLima
- [ ] Ana&Lima
- [ ] Ana Lima
> O espaço precisa ser escrito: A2&" "&B2.
2. ="Vence em "&A2 mostra "Vence em 46343". Como mostrar a data?
- [ ] Mudar o formato da célula para Data
- [x] ="Vence em "&TEXTO(A2;"dd/mm/aaaa")
- [ ] ="Vence em "&DATA(A2)
> O resultado é um texto, então o formato da célula não ajuda.
3. O que faz o VERDADEIRO em =UNIRTEXTO(", ";VERDADEIRO;A2:A6)?
- [ ] Tira os repetidos
- [ ] Põe a lista em ordem
- [x] Pula as células vazias
> Sem ele, sobrariam vírgulas seguidas.

### Tópico: ÚNICO e CLASSIFICAR: listas que se montam sozinhas
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-%C3%BAnico-c5ab87fd-30a3-4ce9-9d1a-40204fb85e1e, https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-classificar-22f63bd0-ccc8-492f-953d-c20e8e44b86c, https://support.microsoft.com/pt-br/excel/how-to-correct-a-spill-error

#### Explicação
Estas funções devolvem **várias células** com uma fórmula só. O resultado se espalha para baixo e para o lado, e o Excel chama isso de **despejar**:
- `=ÚNICO(C2:C11)`: cada valor uma vez só;
- `=CLASSIFICAR(C2:C11)`: em ordem alfabética ou crescente;
- `=CLASSIFICAR(ÚNICO(C2:C11))`: as duas coisas.

Para classificar uma tabela inteira, diga a **coluna** e a **ordem** (1 crescente, -1 decrescente). Do maior gasto para o menor: `=CLASSIFICAR(A2:E11;4;-1)`.

Três coisas a saber:
- a fórmula existe só na **primeira** célula; as outras são resultado;
- se houver algo no caminho, aparece **#DESPEJAR!**. Libere as células e o erro some;
- para usar a lista inteira em outra fórmula, ponha **#** depois do endereço: `=CONT.VALORES(A5#)`.

Existem no **Excel 2021 ou mais novo**, no Microsoft 365 e na web.

#### Exemplo
Assim ninguém precisa mais digitar as categorias à mão. Numa aba nova, em A2: `=CLASSIFICAR(ÚNICO(Gastos!C2:C11))`. Aparecem **Alimentação, Lazer, Moradia, Saúde e Transporte**.

Em B2, some cada uma com `=SOMASES(Gastos!D2:D11;Gastos!C2:C11;A2#)`. Uma fórmula só preenche as cinco linhas.

#### Exercício
1. Monte a lista e as somas do exemplo.
2. Mude a categoria do Cinema para **Diversão** e veja a lista se refazer. Volte para Lazer.
3. Escreva algo na célula A4 e veja o #DESPEJAR!. Apague para corrigir.
4. Mostre a lista de gastos do maior para o menor.

Resultados: 480,00; 48,00; 1.356,60; 314,90 e 208,50. No passo 4, o primeiro é o Aluguel e o último é o Táxi.

> Dica: deixe espaço livre embaixo e ao lado dessas fórmulas. A lista pode crescer quando os dados crescerem.

#### Perguntas
- O que a função ÚNICO faz? | Mostra cada valor uma vez só
- O que o erro #DESPEJAR! indica? | Há algo no caminho do resultado
- Para que serve o # depois do endereço, como em A2#? | Para usar a lista inteira que saiu daquela fórmula

#### Questionário
1. Qual fórmula lista as categorias sem repetir e em ordem alfabética?
- [ ] =ÚNICO(C2:C11;1)
- [x] =CLASSIFICAR(ÚNICO(C2:C11))
- [ ] =CLASSIFICAR(C2:C11)
> De dentro para fora: primeiro tira os repetidos, depois ordena.
2. O que faz o -1 em =CLASSIFICAR(A2:E11;4;-1)?
- [x] Ordena do maior para o menor
- [ ] Conta as colunas de trás para a frente
- [ ] Tira a última linha
> O 4 é a coluna usada para ordenar; o -1 é a ordem.
3. Apareceu #DESPEJAR!. O que fazer?
- [x] Limpar as células que estão no caminho
- [ ] Alargar a coluna
- [ ] Trocar a fórmula por PROCV
> O resultado precisa de células livres para se espalhar.

### Tópico: FILTRO: só as linhas que interessam
Fontes: https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-filtro-f4f7cb66-82eb-4767-8f7c-4877ad80c759

#### Explicação
O **FILTRO** devolve todas as linhas que atendem a uma condição. O PROCX traz **uma** linha; o FILTRO traz **todas**:

`=FILTRO(tabela; condição; se não houver nada)`

Os gastos de Alimentação: `=FILTRO(A2:E11;C2:C11="Alimentação";"Nada encontrado")`

Repare que a condição compara a **coluna inteira**, e não uma célula. Ela precisa ter as **mesmas linhas** da tabela.

Para juntar condições, cada uma vai entre parênteses:
- `*` funciona como **E**: `(C2:C11="Alimentação")*(E2:E11="Cartão")`
- `+` funciona como **OU**: `(C2:C11="Lazer")+(C2:C11="Saúde")`

As funções E e OU não servem aqui, porque devolvem uma resposta só para a coluna toda.

Sem o terceiro argumento, um filtro que não acha nada mostra **#CALC!**. Existe no **Excel 2021 ou mais novo**, no Microsoft 365 e na web.

#### Exemplo
Em outra aba, com a categoria escrita em B1:

`=FILTRO(Gastos!A2:E11;Gastos!C2:C11=B1;"Nada encontrado")`

Troque B1 e a lista muda na hora. Para ver do maior para o menor, envolva com CLASSIFICAR: `=CLASSIFICAR(FILTRO(…);4;-1)`.

#### Exercício
1. Filtre os gastos de Alimentação.
2. Filtre os de Alimentação pagos no Cartão.
3. Filtre os de Lazer ou Saúde.
4. Filtre uma categoria que não existe, com e sem o terceiro argumento.

Resultados: 3 linhas; 2 linhas; 3 linhas; a sua mensagem e #CALC!.

> Dica: as datas podem aparecer como números. Selecione a coluna do resultado e aplique **Data Abreviada**.

#### Perguntas
- Qual é a diferença entre PROCX e FILTRO? | O PROCX traz uma linha; o FILTRO, todas as que atendem
- No FILTRO, qual sinal faz o papel do E? | O asterisco (*), com cada condição entre parênteses

#### Questionário
1. Qual condição pega Lazer ou Saúde?
- [ ] OU(C2:C11="Lazer";C2:C11="Saúde")
- [ ] (C2:C11="Lazer")*(C2:C11="Saúde")
- [x] (C2:C11="Lazer")+(C2:C11="Saúde")
> No FILTRO, + é OU e * é E.
2. O FILTRO mostrou #CALC!. O que aconteceu?
- [ ] A versão do Excel é antiga
- [x] Nada atendeu à condição, e faltou o terceiro argumento
- [ ] A coluna da condição tem datas, e o FILTRO só aceita texto
> Escreva a mensagem no fim, como "Nada encontrado".
3. A tabela é A2:E11. Qual condição está no tamanho certo?
- [ ] C2="Lazer"
- [ ] C1:C11="Lazer"
- [x] C2:C11="Lazer"
> A condição precisa cobrir as mesmas linhas da tabela.

### Tópico: Tudo junto: uma consulta de gastos
Fontes: https://support.microsoft.com/pt-br/excel/excel-functions-by-category, https://www.hashtagtreinamentos.com/exercicios-de-excel-guia-completo

#### Explicação
Agora você junta tudo numa tela de **consulta**: escolhe uma categoria e a planilha responde quanto foi, quantas vezes e quais gastos.

Antes de escrever qualquer fórmula, faça sempre três perguntas:
1. O que a pessoa vai **escolher**? (a categoria)
2. O que ela quer **saber**? (total, quantidade, média, maior e lista)
3. De onde vêm os **dados**? (a aba Gastos)

Só depois escolha a função:
- quanto: **SOMASES**;
- quantos: **CONT.SES**;
- o maior com critério: **MÁXIMOSES**;
- uma linha: **PROCX**, PROCV ou ÍNDICE com CORRESP;
- várias linhas: **FILTRO**;
- mostrar numa frase: **TEXTO** com `&`.

#### Exemplo
Aba **Consulta**, com a categoria escrita em **B1**:
- Total, em B3: `=SOMASES(Gastos!D2:D11;Gastos!C2:C11;B1)`
- Quantos, em B4: `=CONT.SES(Gastos!C2:C11;B1)`
- Média, em B5: `=SE(B4=0;0;B3/B4)`
- Maior, em B6: `=MÁXIMOSES(Gastos!D2:D11;Gastos!C2:C11;B1)`
- Parte do total, em B7: `=B3/Gastos!H1`, em Porcentagem
- Lista, em A10: `=FILTRO(Gastos!A2:E11;Gastos!C2:C11=B1;"Nenhum gasto")`

A média usa SE no lugar de SEERRO: só a divisão por zero é tratada, e qualquer outro erro continua aparecendo.

#### Exercício
1. Monte a aba Consulta com os títulos na coluna A.
2. Teste com **Alimentação**, **Transporte** e **Viagem**, que não existe.
3. Em A8, escreva uma fórmula que monte a frase "Alimentação: R$ 480,00 em 3 gastos".
4. Sem Excel 2021 ou mais novo? Faça tudo no Excel na web.

Resultados: Alimentação dá 480,00; 3; 160,00; 320,00 e 19,93%. Transporte dá 208,50; 2; 104,25; 180,00 e 8,66%. Viagem dá zero em tudo e "Nenhum gasto". No passo 3: `=B1&": "&TEXTO(B3;"R$ #.##0,00")&" em "&B4&" gastos"`.

> Dica: teste sempre com um caso comum, um caso pequeno e um que **não existe**. É no terceiro que as planilhas quebram.

#### Perguntas
- O que definir antes de escolher a função? | O que a pessoa escolhe, o que quer saber e de onde vêm os dados
- Qual função dá o maior valor de uma categoria? | MÁXIMOSES

#### Questionário
1. "Quais foram os gastos de Lazer?" Qual função responde?
- [x] FILTRO
- [ ] SOMASES
- [ ] PROCX
> "Quais" pede uma lista. SOMASES daria o total; PROCX, só o primeiro.
2. Por que =SE(B4=0;0;B3/B4) é melhor que =SEERRO(B3/B4;0) aqui?
- [x] Porque trata só a divisão por zero e deixa outros erros à mostra
- [ ] Porque a SEERRO só funciona com texto, e aqui a conta é com números
- [ ] Porque funciona só no Excel na web
> A SEERRO esconderia também um nome digitado errado.
3. Você terminou uma consulta. Qual teste não pode faltar?
- [ ] Só a primeira categoria da lista
- [x] Uma categoria que não existe
- [ ] Uma categoria com nome longo
> É o caso em que aparecem as divisões por zero e as buscas vazias.

# Prova: Buscar e tratar
1. Qual fórmula busca o preço (coluna C) do código que está em F1?
- [ ] =PROCV(F1;$A$2:$D$6;C;FALSO)
- [x] =PROCV(F1;$A$2:$D$6;3;FALSO)
- [ ] =PROCV($A$2:$D$6;F1;3;FALSO)
> O que procurar, a tabela, o número da coluna e FALSO.
2. Um PROCV sem o FALSO trouxe o preço de outro produto. Por quê?
- [ ] A tabela tem linhas demais
- [ ] O preço estava em formato de moeda
- [x] Ele aceitou um valor aproximado
> Sem o FALSO, o PROCV não exige o valor exato.
3. Qual busca funciona no Excel 2016 e consegue olhar para a esquerda?
- [ ] PROCX
- [ ] PROCV
- [x] ÍNDICE com CORRESP
> O PROCX não existe no 2016, e o PROCV só olha para a direita.
4. A2 tem "  maria  LIMA ". Qual fórmula devolve "Maria Lima"?
- [ ] =MAIÚSCULA(ARRUMAR(A2))
- [x] =PRI.MAIÚSCULA(ARRUMAR(A2))
- [ ] =PRI.MAIÚSCULA(A2)
> ARRUMAR tira os espaços, e PRI.MAIÚSCULA acerta as letras.
5. A2 tem "2026-NF-0088". Qual fórmula devolve "NF"?
- [ ] =EXT.TEXTO(A2;5;2)
- [ ] =ESQUERDA(A2;6)
- [x] =EXT.TEXTO(A2;6;2)
> O N é o 6º caractere: quatro números, um traço e a letra.
6. Como escrever "Total: R$ 480,00" com o valor em B3?
- [x] ="Total: "&TEXTO(B3;"R$ #.##0,00")
- [ ] ="Total: B3"
- [ ] =TEXTO("Total: "&B3;"R$ #.##0,00")
> Só com o &, sairia "Total: 480", sem o formato.
7. Qual fórmula mostra as linhas de Transporte pagas no Pix?
- [ ] =FILTRO(A2:E11;(C2:C11="Transporte")+(E2:E11="Pix"))
- [ ] =PROCX("Transporte";C2:C11;A2:E11)
- [x] =FILTRO(A2:E11;(C2:C11="Transporte")*(E2:E11="Pix"))
> O asterisco exige as duas condições; o + aceitaria qualquer uma.
8. Qual função mostra cada valor de uma lista uma vez só?
Resposta: ÚNICO
> Com CLASSIFICAR em volta, a lista ainda sai em ordem.

# Materiais
- [Funções do Excel por categoria](https://support.microsoft.com/pt-br/excel/excel-functions-by-category) | doc | Oficial: a lista completa, para achar qualquer função pelo assunto.
- [Visão geral de fórmulas no Excel](https://support.microsoft.com/pt-br/office/vis%C3%A3o-geral-de-f%C3%B3rmulas-no-excel-ecfdc708-9162-49e8-b993-c311f47ca173) | doc | Oficial: as partes de uma fórmula, do começo.
- [Usar operadores de cálculo](https://support.microsoft.com/pt-br/excel/using-calculation-operators-in-excel-formulas) | doc | Oficial: todos os sinais, com exemplos.
- [A ordem das operações](https://support.microsoft.com/pt-br/office/a-ordem-em-que-o-excel-efetua-opera%C3%A7%C3%B5es-em-f%C3%B3rmulas-28eaf0d7-7058-4eff-a8ea-0a835fafadb8) | doc | Oficial: o que o Excel calcula primeiro.
- [Maneiras de somar valores](https://support.microsoft.com/pt-BR/Excel/ways-to-add-values-in-an-excel-spreadsheet) | doc | Oficial: SOMA, AutoSoma e outros jeitos de somar.
- [Funções estatísticas](https://support.microsoft.com/pt-br/excel/statistical-functions-reference) | doc | Oficial: média, mediana, máximo, mínimo e contagens.
- [Maneiras de contar valores](https://support.microsoft.com/pt-br/office/maneiras-de-contar-valores-em-uma-planilha-81335b1b-d5e8-4f42-ae72-245b948c45bd) | doc | Oficial: qual contagem usar em cada caso.
- [Usar referências de célula](https://support.microsoft.com/pt-br/office/usar-refer%C3%AAncias-de-c%C3%A9lula-em-uma-f%C3%B3rmula-fe137a0d-1c39-4d6e-a9e0-e5ca61fcba03) | doc | Oficial: apontar para células e intervalos.
- [Referências relativas, absolutas e mistas](https://support.microsoft.com/pt-br/office/alternar-entre-refer%C3%AAncias-relativas-absolutas-e-mistas-dfec08cd-ae65-4f56-839e-5f0d8d0baca9) | doc | Oficial: o cifrão e a tecla F4.
- [Criar ou mudar uma referência](https://support.microsoft.com/pt-br/excel/create-or-change-a-cell-reference) | doc | Oficial: fórmulas que usam outras abas.
- [Multiplicar por uma porcentagem](https://support.microsoft.com/pt-br/office/multiplicar-por-uma-porcentagem-b7485923-00c1-4d2c-b567-d74d568c4e8f) | doc | Oficial: aumento e desconto.
- [Formatar números como percentuais](https://support.microsoft.com/pt-BR/Excel/format-numbers-as-percentages-in-excel) | doc | Oficial: por que 15 vira 1500% e como evitar.
- [Arredondar um número](https://support.microsoft.com/pt-br/excel/round-a-number) | doc | Oficial: arredondar para cima, para baixo e pela regra comum.
- [Como evitar fórmulas quebradas](https://support.microsoft.com/pt-br/excel/how-to-avoid-broken-formulas-in-excel) | doc | Oficial: os erros mais comuns e como corrigir.
- [Como corrigir o erro #VALOR!](https://support.microsoft.com/pt-br/excel/how-to-correct-a-value-error) | doc | Oficial: texto no lugar de número.
- [Função SE](https://support.microsoft.com/pt-br/Excel/functions/if-function) | doc | Oficial: a função e exemplos simples.
- [SE com E, OU e NÃO](https://support.microsoft.com/pt-br/excel/using-if-with-and-or-and-not-functions-in-excel) | doc | Oficial: juntar várias condições.
- [Função SES](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-ses-36329a26-37b2-467c-972b-4a39bd951d45) | doc | Oficial: várias faixas numa função só.
- [SE dentro de SE, sem armadilhas](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-se-f%C3%B3rmulas-aninhadas-e-evitando-armadilhas-0b22ff44-f149-44ba-aeb5-4ef99da241c8) | doc | Oficial: para versões sem a SES.
- [Função CONT.SES](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-cont-ses-dda3dc6e-f74e-4aee-88bc-aa8c2a866842) | doc | Oficial: contar com vários critérios.
- [Função SOMASES](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-somases-c9e748f5-7ea7-455d-9406-611cebce642b) | doc | Oficial: somar com vários critérios e erros comuns.
- [Função SOMASE](https://support.microsoft.com/pt-br/excel/functions/sumif-function) | doc | Oficial: a versão de um critério só.
- [Somar com várias condições](https://support.microsoft.com/pt-br/office/somar-valores-com-base-em-v%C3%A1rias-condi%C3%A7%C3%B5es-e610ae0f-4d27-480c-9119-eb644f1e847e) | doc | Oficial: critérios com sinais, datas e curingas.
- [Função MÉDIASES](https://support.microsoft.com/pt-br/office/m%C3%A9diases-fun%C3%A7%C3%A3o-m%C3%A9diases-48910c45-1fc0-4389-a028-f7c5c3001690) | doc | Oficial: média com critérios.
- [Função SEERRO](https://support.microsoft.com/pt-BR/Excel/iferror-function) | doc | Oficial: trocar o erro por outro valor.
- [Funções de data e hora](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%B5es-de-data-e-hora-refer%C3%AAncia-fd1b5961-c1ae-4677-be58-074152f97b81) | doc | Oficial: a lista completa das funções de data.
- [Função DIATRABALHOTOTAL](https://support.microsoft.com/pt-br/office/diatrabalhototal-fun%C3%A7%C3%A3o-diatrabalhototal-48e717bf-a7a3-495f-969e-5005e3eb18e7) | doc | Oficial: contar dias úteis com feriados.
- [Função DATADIF](https://support.microsoft.com/pt-br/excel/functions/datedif-function) | doc | Oficial: anos, meses e dias, e o aviso sobre a opção MD.
- [Função PROCV](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-procv-0bbc8083-26fe-4963-8ab8-93a18ad188a1) | doc | Oficial: argumentos, exemplos e problemas comuns.
- [Como corrigir um erro #N/D](https://support.microsoft.com/pt-br/excel/how-to-correct-a-n-a-error) | doc | Oficial: por que a busca não acha.
- [Corrigir números que viraram texto](https://support.microsoft.com/pt-br/office/corrija-n%C3%BAmeros-formatados-como-texto-aplicando-um-formato-de-n%C3%BAmero-6599c03a-954d-4d83-b78a-23af2c8845d0) | doc | Oficial: passo a passo da correção.
- [Função PROCX](https://support.microsoft.com/pt-br/excel/functions/xlookup-function) | doc | Oficial: a busca moderna, com exemplos.
- [Buscar com PROCV, ÍNDICE ou CORRESP](https://support.microsoft.com/pt-br/excel/look-up-values-with-vlookup-index-or-match) | doc | Oficial: quando usar cada um.
- [Dez maneiras de limpar os dados](https://support.microsoft.com/pt-BR/Excel/top-ten-ways-to-clean-your-data) | doc | Oficial: a faxina completa de uma lista.
- [Funções de texto](https://support.microsoft.com/pt-br/excel/text-functions-reference) | doc | Oficial: a lista completa das funções de texto.
- [Função EXT.TEXTO](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-ext-texto-d5f9e25c-d7d6-472e-b568-4ecb12433028) | doc | Oficial: pegar um pedaço do meio.
- [Dividir texto com funções](https://support.microsoft.com/pt-br/office/dividir-o-texto-em-colunas-diferentes-usando-fun%C3%A7%C3%B5es-49ec57f9-3d5a-44b2-82da-50dded6e4a68) | doc | Oficial: separar nome e sobrenome em vários formatos.
- [Função UNIRTEXTO](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-unirtexto-357b449a-ec91-49d0-80c3-0e8fc845691c) | doc | Oficial: juntar uma lista com separador.
- [Função TEXTO](https://support.microsoft.com/pt-br/office/texto-fun%C3%A7%C3%A3o-texto-20d5ac4d-7b94-49fd-bb38-93d29371225c) | doc | Oficial: os códigos de formato para números e datas.
- [Função ÚNICO](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-%C3%BAnico-c5ab87fd-30a3-4ce9-9d1a-40204fb85e1e) | doc | Oficial: listas sem repetição.
- [Função CLASSIFICAR](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-classificar-22f63bd0-ccc8-492f-953d-c20e8e44b86c) | doc | Oficial: ordenar com fórmula.
- [Como corrigir o erro #DESPEJAR!](https://support.microsoft.com/pt-br/excel/how-to-correct-a-spill-error) | doc | Oficial: o que está no caminho do resultado.
- [Função FILTRO](https://support.microsoft.com/pt-br/office/fun%C3%A7%C3%A3o-filtro-f4f7cb66-82eb-4767-8f7c-4877ad80c759) | doc | Oficial: filtros com uma ou mais condições.
- [Função SE: guia com exemplos (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/funcao-se-excel) | artigo | Em português, da condição simples às faixas.
- [Fórmulas de data (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/formulas-de-data-excel) | artigo | Contas com datas, passo a passo.
- [DATADIF para calcular idade (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/datadif-excel) | artigo | A função que o Excel não sugere.
- [PROCV: guia completo (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/procv-excel) | artigo | Exemplos comentados do PROCV.
- [Fórmula PROCX (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/formula-procx-excel) | artigo | O PROCX no lugar do PROCV.
- [ÍNDICE e CORRESP (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/indice-e-corresp-excel) | artigo | A dupla explicada em etapas.
- [Exercícios de Excel com resposta (Hashtag Treinamentos)](https://www.hashtagtreinamentos.com/exercicios-de-excel-guia-completo) | artigo | Para praticar mais, do básico ao avançado.
- [Vídeo: função SE simples](https://www.youtube.com/watch?v=0egFdBo5Vqc) | video | Aula curta em português, com exemplos simples.
- [Vídeo: SE, referência relativa e absoluta](https://www.youtube.com/watch?v=8bz_XmHG_3c) | video | Aula 4 de um curso passo a passo: SE e cifrão juntos.
- [Vídeo: SOMASE e SOMASES](https://www.youtube.com/watch?v=yi8mPjeyAis) | video | Somas com critério na prática.
- [Vídeo: PROCX no lugar do PROCV](https://www.youtube.com/watch?v=0E149poHoVo) | video | Apresentação da função e do que muda.

# Mapa: Excel: qual função usar
- O que você quer saber?
  - Quanto? (somar e calcular)
    - Tudo: SOMA
    - Só uma parte: SOMASES
    - Valor típico: MÉDIA ou MED
    - Maior e menor: MÁXIMO e MÍNIMO
    - Valor redondo: ARRED
  - Quantos? (contar)
    - Números: CONT.NÚM
    - Qualquer coisa: CONT.VALORES
    - Com critério: CONT.SES
  - Sim ou não? (decidir)
    - Uma condição: SE
    - Todas valem: SE com E
    - Uma basta: SE com OU
    - Várias faixas: SES
  - Onde está? (buscar)
    - Uma linha, Excel novo: PROCX
    - Uma linha, qualquer Excel: PROCV ou ÍNDICE com CORRESP
    - Várias linhas: FILTRO
    - Sem repetir e em ordem: ÚNICO e CLASSIFICAR
  - Quando? (datas)
    - Hoje: HOJE
    - Dias úteis: DIATRABALHO e DIATRABALHOTOTAL
    - Mês que vem: DATAM
    - Fim do mês: FIMMÊS
    - Idade: DATADIF
  - Como está escrito? (textos)
    - Limpar: ARRUMAR e SUBSTITUIR
    - Separar: ESQUERDA, DIREITA e EXT.TEXTO
    - Juntar: & e UNIRTEXTO
    - Mostrar com formato: TEXTO

# Mapa: Excel: erros e como corrigir
- Que erro apareceu?
  - #N/D: não achou
    - Tire espaços com ARRUMAR
    - Confira se é número ou texto
    - Trave a tabela com cifrão
  - #VALOR!: texto na conta
    - Veja o que está à esquerda da célula
    - Intervalos do mesmo tamanho
  - #NOME?: nome desconhecido
    - Confira o nome da função
    - Ponha aspas nos textos
    - A sua versão tem essa função?
  - #REF!: célula excluída
    - Ctrl + Z na hora
    - Aponte de novo para a célula
  - #DIV/0! e #DESPEJAR!
    - Dividiu por zero ou vazio: teste com SE
    - Algo no caminho: limpe as células
  - Sem erro, mas errado
    - Falta cifrão: só a primeira linha está certa
    - Falta FALSO no PROCV
    - Número virou texto e ficou fora da soma
    - SEERRO escondendo o problema

<!-- fim do curso -->
