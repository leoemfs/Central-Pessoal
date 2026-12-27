# Cursos completos (M32, M33, M39, M75) e Inglês Completo (M79)

> Pedido do Leonardo (24/12): completar os cursos que já existem, "muito bem desenvolvidos, com tudo o que tiver direito", **só no app dele** ("nem todos vão ter os mesmos interesses"); e criar um curso de **inglês em todos os níveis**, com as técnicas modernas de estudo, mapas mentais, referências e links, **para todos os usuários**.
> Situação: **aprovado em 24/12, construindo**. Pronto: **Excel, as 5 partes** (v0.318.2) e **Inglês, as 7 partes** (v0.321.1, v0.323.0, v0.328.0, v0.330.0, v0.332.0, v0.339.0 e v0.340.0), com o cartão "Curso do app"; **Claude, as 2 partes** (v0.347.2 e v0.348.2); **GitHub, as 2 partes** (v0.348.1 e v0.348.4). Próxima: **Central Pessoal** (M75).

## Quem vê o quê
- **Só do Leonardo:** Excel, Claude, GitHub e Central Pessoal. Nenhuma tela do app lista estes cursos; entram pelo link direto (`#/estudos/importar/<nome>`). O site e o projeto são públicos: quem tiver o link consegue importar, então **nada pessoal** entra no texto.
- **De todos:** só o Inglês. Aparece como cartão **"Curso do app"** e cada um toca para adicionar. Não entra sozinho na Biblioteca de ninguém.

## O que todo curso completo tem
- **Três níveis:** básico, intermediário e avançado.
- **Tópico:** Explicação, Exemplo, Exercício, dica, 2 ou 3 Perguntas (vão para o Revisar) e 3 questões de Questionário com o porquê da resposta.
- **Trilha:** abertura (para que serve e o que a pessoa consegue fazer no fim) e **Prova** de 8 perguntas.
- **Tema:** um **mapa mental** de consulta (não um resumo repetido do texto).
- **Curso:** Materiais conferidos na hora de escrever (oficial primeiro, depois vídeo e artigo em português) e **Projeto** na última parte.
- Formato e nomes: skill `curso-central-pessoal` (`docs/skills/`). Conferir com `readCourse` antes de entregar.

## O que falta no que já está pronto
As partes feitas antes do questionário (M72c) não tinham Perguntas, Questionário nem Prova. **Todas já ganharam os três:** Excel parte 1 e as 2 trilhas do Claude (24/12) e Git do zero (25/12). Quem já importou recebe **importando de novo**: o app preenche só o que falta e não mexe em anotações nem no progresso (`applyPack`, `fill`). Para isso, **não mudar** o `id` do curso nem os nomes das trilhas e dos tópicos já publicados. O texto de uma página já importada não é trocado.

## Partes (uma sessão cada, nesta ordem)
O Excel vem primeiro porque está pela metade (a regra é um curso por vez); depois o Inglês, o único que serve a todos.

### Excel Completo (id `excel-completo`): passa de 4 para 5 partes
1. ~~Primeiros passos~~ (pronta, com perguntas, questionários e 3 provas desde 24/12)
2. ~~**Fórmulas e funções**~~ (pronta em 24/12: 3 trilhas, 29 tópicos, 3 provas, 54 materiais e 2 mapas): Fórmulas sem medo (operadores, `$`, SOMA, MÉDIA, porcentagem, outra aba, erros) · Funções do dia a dia (SE, SES, E/OU, SOMASES, CONT.SES, SEERRO, datas) · Buscar e tratar (PROCV, PROCX, ÍNDICE+CORRESP, textos, ÚNICO, FILTRO, CLASSIFICAR)
3. ~~**Trabalhando com dados**~~ (pronta em 24/12: 3 trilhas, 28 tópicos, 3 provas, 57 materiais e 2 mapas): Listas e tabelas · Regras visuais, validação e proteção · Tabela dinâmica
4. ~~**Análise e apresentação**~~ (pronta em 24/12: 3 trilhas, 30 tópicos, 3 provas, 78 materiais e 2 mapas): Gráficos · Painel (dashboard) · Imprimir e compartilhar
5. ~~**Avançado**~~ (pronta em 24/12: 3 trilhas, 32 tópicos, 3 provas, 99 materiais, 2 mapas e o projeto do curso): Power Query · Simulações (Atingir Meta, Cenários, Solver), LET e LAMBDA · Macros e IA no Excel · **Projeto:** painel de gastos do zero

### Inglês Completo (id `ingles-completo`, novo, `catalogo: idiomas`): 7 partes
Explicado em português, pensado para quem fala português (sons, falsos amigos, erros comuns).

1. ~~**Método e sons**~~ (pronta em 24/12: 2 trilhas, 32 tópicos, 2 provas, 111 materiais e 2 mapas): Como aprender inglês de verdade · Os sons do inglês para brasileiros. Inclui "Descubra seu nível" e uma rotina de 15, 30 e 60 minutos.
2. ~~**A1, primeiras conversas**~~ (pronta em 24/12: 4 trilhas, 41 tópicos, 4 provas, 114 materiais e 2 mapas): Gramática em uso (to be, artigos, plural, there is, presente simples, can, perguntas) · Vocabulário por situação · Ouvir e falar · Ler e escrever
3. ~~**A2, dia a dia e viagem**~~ (pronta em 24/12: 4 trilhas, 43 tópicos, 4 provas, 114 materiais e 2 mapas): passado simples e contínuo, going to e will, comparações, some/any, should/must/have to · Viagem, compras e saúde · Ouvir e falar · Ler e escrever
4. ~~**B1, conversar com liberdade**~~ (pronta em 24/12: 4 trilhas, 48 tópicos, 4 provas, 176 materiais e 2 mapas): present perfect, past perfect, condicionais 1 e 2, used to, passiva, orações relativas, gerúndio e infinitivo, might/must/can't · Trabalho e entrevista · Ouvir e falar · Ler e escrever
5. ~~**B2, trabalhar em inglês**~~ (pronta em 24/12: 4 trilhas, 53 tópicos, 4 provas, 202 materiais e 2 mapas): perfeitos contínuos, condicionais 3 e mistas, discurso indireto, phrasal verbs, collocations · Reuniões e negociação · Podcasts e palestras · Relatórios e e-mails
6. ~~**C1, inglês avançado**~~ (pronta em 24/12: 5 trilhas, 62 tópicos, 5 provas, 238 materiais e 2 mapas): inversão, cleft sentences, orações reduzidas, nominalização, tom formal e informal · Expressões idiomáticas · Apresentar sem roteiro · Textos longos · Exames (IELTS, TOEFL, Cambridge)
7. ~~**C2, domínio**~~ (pronta em 24/12: 7 trilhas, 68 tópicos, 7 provas, 281 materiais, 2 mapas e o projeto; a parte 5 prometeu a **terceira edição** da gravação "a sua vida até aqui", com as três lado a lado, até o fim do curso; a parte 6 prometeu reescrever **a página que discorda** com estilo próprio e retomar a gravação dos **sete minutos sem roteiro**, tudo cumprido): nuance, ironia e humor, estilo, sotaques do mundo, resumir e mediar conversas, leitura literária · **Projeto:** 30 dias vivendo em inglês

**Técnicas, usadas dentro das aulas e não só explicadas:** lembrar sem olhar e revisão espaçada (o Revisar do app já faz), input compreensível, shadowing (repetir junto), ditado, frases prontas (chunks), pares mínimos, leitura extensiva, frases tiradas da vida real (sentence mining), mistura de assuntos, caderno de erros e conversa com IA (um pedido pronto por trilha).

**Limite de hoje:** as aulas não têm som próprio. A pronúncia vem com o símbolo do som, uma dica em português e links para ouvir. Botão de ouvir a frase na própria aula seria outro item (ideia, não incluída).

### Claude (id `curso-claude`): mais 2 partes
1. ~~**Básico e intermediário**~~ (pronta em 24/12: 4 trilhas, 65 tópicos, 4 provas, 72 materiais e 4 mapas): Fundamentos · Conversar bem, mais perguntas, questionários e provas das 2 trilhas prontas. São 2 temas no mesmo arquivo: o novo, **Claude: do zero à boa conversa**, e o publicado, que guarda as trilhas do Claude Code
2. ~~**Avançado**~~ (pronta em 26/12: 2 trilhas, 40 tópicos, 2 provas, 57 materiais novos, 2 mapas e o projeto "O ajudante de gastos"): Construir com a API · Fluxo profissional · **Projeto.** Curso completo, com 6 trilhas e 105 tópicos. Preços, nomes de modelos e comandos foram conferidos em 26/12/2026 e mudam rápido: reler as páginas de `# Materiais` ao revisar. As páginas oficiais em português abrem em `support.claude.com/pt` e `platform.claude.com/docs/pt-BR`

### GitHub (id `curso-github`): 2 partes, completo
1. ~~**Básico e intermediário**~~ (pronta em 25/12: 2 trilhas novas, 24 tópicos, 3 provas, 73 materiais e 2 mapas novos; a trilha "Git do zero" ganhou perguntas, questionário, dica e prova): GitHub e colaboração · Automação e publicação. Exemplos e exercícios usam o próprio repositório do MyKhaos e um projeto de treino, **treino-github**, que a parte 2 deve continuar. A abertura do curso promete a parte 2 pelo mesmo link.
2. ~~**Avançado**~~ (pronta em 26/12: 3 trilhas, 36 tópicos, 3 provas, 68 materiais, 3 mapas e o projeto "O treino vira projeto de verdade"): Git avançado · Segurança e boas práticas · GitHub com IA · **Projeto.** Curso completo, com 6 trilhas e 69 tópicos. Na mesma entrega, 79 perguntas da parte 1 foram reescritas, e o app troca as de quem já importou

### Como o Central Pessoal foi feito (M75): refeito em 3 partes
As 7 trilhas do M75: 1 a 3 (mapa do app, dados, regras e testes) · 4 e 5 (telas e navegação) · 6 e 7 (construir um módulo e publicar). Fica por último, para mostrar o app já mais estável.

## Como construir uma parte
1. Escrever em `docs/cursos/<curso>/curso_<tema>_<nivel>_pt-X_de_Y.md` (formato na skill `docs/skills/curso-central-pessoal`).
2. Rodar `node --experimental-strip-types scripts/cursos.ts` (depois de `git fetch origin main`): junta as partes em `public/estudos/<id>.json`, o arquivo do link direto. Ele compara com o que está publicado no `main` e anota em `trocadas` as perguntas de questionário reescritas; é por essa lista que o app troca as de quem já importou, sem tocar nas que a pessoa editou (v0.348.4).
3. Rodar `src/cursosProntos.test.ts`: confere perguntas, questionários, provas, materiais e se o arquivo do link está em dia.
4. **Excel:** todas as contas usam a **planilha de treino** (abas Gastos, Compras, Resumo, Produtos e Pedidos, montadas na parte 2; **Base**, Por categoria, Listas, Dinâmica e Relatório 3 meses, na parte 3; Gráficos, Painel, Contas com a tabela `tbMeses`, Dinâmico e Teste de impressão, na parte 4; Simulação, Cestas, Previsão, Funções, Simulador e Rascunho, na parte 5). A Base é a tabela `tbGastos`: 24 gastos, out 2.000,00 · nov 2.408,00 · dez 2.600,00 = 7.008,00. Cada resultado prometido na aula é calculado de verdade antes de entregar (vale para os outros cursos com contas).
5. **Inglês:** a referência é o **inglês americano**, com os símbolos de som do dicionário Cambridge (ensinados na parte 1) e uma dica em português. Diferença britânica só quando atrapalha. Lista numerada recomeça do 1 depois de um bloco ou título: numerar cada bloco por conta própria e dar o gabarito por bloco. **Nome de trilha leva o nível** ("Ouvir e falar no A1"), porque o app identifica a trilha pelo nome e ele não pode se repetir entre as partes. **Parte nova pronta:** acrescentar uma linha em `partes`, em `src/cursosDoApp.ts` (nível, trilhas e número de tópicos), para o cartão avisar "Parte nova"; `src/cursosDoApp.test.ts` confere.
6. Bloco de código com no máximo 34 letras por linha, para não quebrar no celular. Tabela mais larga vira lista.
7. **Link que mudou de endereço:** troque só o endereço em `# Materiais` e nas `Fontes:` do tópico, **sem mudar o nome do material**. Quem já importou recebe o link novo ao importar de novo, sem duplicar (`applyPack`, v0.348.1). Aconteceu com o livro Pro Git em 25/12.
8. **GitHub:** os números das actions (`checkout@v7`…), os nomes dos menus e os recursos de IA são de 26/12/2026, conferidos na documentação oficial; mudam rápido, então reler as páginas de `# Materiais` ao revisar. Os comandos do Git citados nas aulas foram rodados de verdade antes de entregar.
9. **Marcas nos textos:** só `**negrito**` e `` `código` ``, um **fora** do outro (código dentro do negrito deixa as crases à vista), e nada de itálico com um asterisco. O teste dos cursos barra. O texto do `# Projeto:` aceita as mesmas marcas e listas desde a v0.348.3.
10. **O tamanho da alternativa não pode entregar a resposta:** a certa é a mais comprida em até uns 35% das questões, e também não pode virar quase sempre a **mais curta** (até 45%). Alternativa errada precisa ser convincente. O teste dos cursos barra, parte por parte (só o Inglês ainda fora). Medida em 26/12, mais comprida: Claude 26%, Excel 28% (era 61%, consertado na v0.355.1), GitHub 30%, Inglês 49% (conserto anotado na Central, pacote 8/10). Jeito que funcionou: alongar uma alternativa errada com um motivo plausível, em vez de encurtar a certa.
11. **Links do Claude Code:** usar o endereço em português, `code.claude.com/docs/pt/` (31 páginas conferidas em 26/12). Só o registro de novidades (`changelog`) é em inglês.
12. **Antes de começar uma parte,** olhar os PRs abertos e as sessões em andamento: em 26/12 a parte 2 do Claude foi escrita duas vezes, em duas sessões ao mesmo tempo.

## No app (só para o Inglês): feito na v0.323.0
- Cartão **"Curso do app: Inglês Completo"** na tela Importar curso, com nível e número de tópicos; tocar adiciona. Tamanho **M**, feito na mesma sessão da parte 2 (Método + A1 já dá para estudar).
- As partes novas aparecem no mesmo cartão ("Tem parte nova: adicionar"), usando o importador atual. Desde a v0.338.0 (M80), quem já tem o curso também recebe um **aviso no sino**, sozinho: basta a linha nova em `partes`.
- O arquivo do curso é baixado só ao tocar, para não pesar a abertura do app.
- Cursos pessoais **nunca** entram nessa lista.
- Linha em `src/novidades.ts` e no guia "Como usar" de Estudos.
- **Como ficou:** `AppCourseCard` em `src/modules/estudos/Cursos.tsx`, com a lista em `src/cursosDoApp.ts`. "Parte nova" aparece quando falta **uma parte inteira**; quem excluiu só uma trilha não é incomodado.

**Afeta:** Estudos (Importar, Biblioteca, Revisar). Pelas ligações que já existem, também Jornada (recompensas de estudo) e Carreira (projeto e ciclos no currículo). Sem campo novo previsto.

## Tamanho
**G**: 4 sessões do Excel, 7 do Inglês, 2 do Claude, 2 do GitHub e 3 do Central Pessoal = **18 sessões**. A primeira mostra quanto cada parte gasta do limite semanal; com esse número se decide o ritmo.
