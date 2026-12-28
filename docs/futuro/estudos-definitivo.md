# Estudos definitivo: revisão de utilidade e método (M72)

> Situação: **revisão feita e aprovada em 16/12** (Leonardo: "pode seguir recomendações"). **Prévia simples (16/12):** https://claude.ai/artifact/4QqX3ZyWCWLXz5wQYLKiwN (casa + Hoje, página do curso, Revisar, Concluí), **aprovada em 16/12** ("ótimo, vamos fazer"). **Feito:** M71a (v0.260.0), M72a (v0.261.0), M72b (v0.262.0), M72c (v0.263.0).
> **Casa de Estudos preservada** (16/12, Leonardo: "sou apegado à tela inicial de Estudos"): o bloco de cima (Biblioteca, Meus notebooks, Foco, Fontes e Mapas mentais) fica **com o mesmo visual**; muda só o que está dentro de cada porta.
> Vem **antes** do M71 (Biblioteca de conteúdos), porque muda a Biblioteca e a casa de Estudos.
> Base: `modulo-estudos.md` (v0.21), `estudos-v2.md` (notebooks, editor, mapas), `estudos-importar-curso.md` (importar, PDF, coleções, cronograma), `estudos-jornada.md` (só plano) e o código em `src/modules/estudos/`.

## Resumo em 4 linhas
1. Estudos tem **10 portas** (Biblioteca, Roadmaps, Ciclos, Semana, Notebooks, Fontes, Mapas, Foco, Importar, Coleções) para **um só trabalho**: estudar um curso. É aí que a pessoa se perde.
2. O conteúdo de um curso fica **partido em dois lugares**: os tópicos e a situação na Biblioteca/Ciclo; o texto e as anotações no Notebook.
3. O app ajuda a **organizar e ler**, mas **não ajuda a lembrar**: não há nada de lembrar sem olhar, revisão espaçada, explicar com as próprias palavras nem projeto. São justamente os métodos que mais funcionam.
4. Proposta: **um caminho único** (Escolher → Estudar → Explicar → Lembrar → Praticar), com o **curso como centro** e uma peça nova, **Revisar**.

## O que existe hoje (levantamento)
| Parte | O que faz | Uso real / problema |
|---|---|---|
| **Biblioteca** (970 linhas) | Áreas › temas › trilhas › tópicos; cursos importados; coleções; seção "Referência" com o catálogo do app | Os cursos importados "sumiram" dentro de **Referência** (achado de 16/12). O catálogo do app (205 tópicos) é quase só **nomes**, sem texto: serve pouco para estudar |
| **Roadmaps** | As mesmas trilhas da Biblioteca, em lista por área, com progresso | **Repete a Biblioteca.** Ocupa um lugar na barra |
| **Ciclos** (+ aba **Semana**, cronograma M48) | Escolher tópicos de uma trilha, marcar situação, finalizar; horários na semana (vai para a Agenda) | Útil para o "o que estudo agora", mas é preciso **montar** o ciclo à mão depois de importar. Carreira usa ciclos concluídos no currículo |
| **Notebooks** | Páginas e subpáginas com o editor único; mapas, fontes e histórico | É onde mora o **texto do curso importado** (uma página por trilha, subpágina por tópico). Bom para ler e anotar |
| **Fontes** | Links (site, vídeo, livro, PDF…) ligados a páginas | Já decidido: vira **Materiais** (M71) |
| **Mapas mentais** | Árvore com zoom, tela cheia, ligada a notebook/página | Bom, mas fica como **atalho solto** na casa; na prática pertence a um curso |
| **Foco** | Pomodoro/cronômetro, começa por um tópico; histórico | Útil e é a **única** coisa de Estudos que dá recompensa na Jornada (+3 INT por dia com 10 min) |
| **Importar curso** (M36) | Prompt para IA → arquivo `.md` → cria área, trilhas, notebook, fontes, mapas, ciclo | É **a porta de entrada que de fato funciona**: os cursos do Leonardo vieram daqui. Cada tópico já traz Explicação e **Exercício** |
| **Coleções** (M40) | Agrupar cursos e áreas | Vai se sobrepor às **categorias/prateleiras** do M71 |
| **Exportar PDF** (M37) | Curso ou notebook em PDF | Fica, no ⋮ |
| **Tutorial** | "Como usar Estudos", 6 passos | Ensina o caminho antigo (Biblioteca → trilha → ciclo → notebook) |
| **Jornada** | Só o Foco dá INT; o plano de `estudos-jornada.md` (tópicos, ciclos, anotações) **não foi construído** | Recompensa tempo, não aprendizado |

### Onde a pessoa se perde
- **"Onde está o meu curso?"** Na Biblioteca (às vezes dentro de Referência), no Roadmap, no Ciclo ou no Notebook? São 4 lugares para a mesma coisa.
- **"O que eu faço agora?"** A casa mostra 2 blocos grandes + 3 atalhos + cartões; não há um "próximo passo" claro.
- **Montar ciclo** depois de importar é um passo a mais, sem ganho para quem estuda um curso do começo ao fim.
- **Terminar um tópico** é só tocar num estado. Nada pede para fixar o que foi estudado, e nada volta depois para lembrar.

## O que dizem os métodos que funcionam
| Método | Ideia | Tem no app? | Como entra |
|---|---|---|---|
| **Lembrar sem olhar** (recordação ativa) | Tentar responder de memória antes de ver a resposta fixa muito mais do que reler | Não | **Revisar**: pergunta → tentar lembrar → mostrar resposta → "Lembrei / Mais ou menos / Não lembrei" |
| **Revisão espaçada** | Rever no dia em que está quase esquecendo (1, 3, 7, 21, 60 dias) | Não | A resposta da revisão decide quando a pergunta volta |
| **Explicar com as próprias palavras** (Feynman) | Se não consigo explicar simples, não entendi | Não (só o editor livre) | Ao concluir um tópico: **"Explique em 2 ou 3 frases"**. Essa explicação vira a resposta das revisões |
| **Praticar com projeto** | Aplicar num problema real fecha o aprendizado | Em parte: o curso importado tem **Exercício** por tópico, mas nada acompanha | Exercício marcável no tópico; **Projeto do curso** no fim, que vai para a Carreira |
| **Sessões curtas e focadas** | Blocos de 25 min com pausa | Sim (Foco) | Fica; começa pelo "Próximo tópico" |
| **Planejar pouco** | Um plano leve vale mais que um plano perfeito | Sim (Semana) | Fica, opcional |

## O caminho único (proposta)
**Escolher → Estudar → Explicar → Lembrar → Praticar.** Cada passo tem **uma porta só**.

1. **Escolher** (Biblioteca › Cursos): importar um curso com IA ou abrir um que já existe. Tocar em **Começar** já cria o ciclo com todos os tópicos (sem "Montar ciclo").
2. **Estudar** (página do curso): uma tela só com os tópicos em ordem, a situação de cada um e o texto (o notebook do curso). Botão **Estudar agora** abre o próximo tópico com o Foco ligado.
3. **Explicar** (ao tocar em "Concluí"): uma folha pede "Explique com suas palavras" (2 ou 3 frases) e mostra 1 a 3 perguntas do tópico (vindas do curso ou escritas pela pessoa). Pode pular, mas é o padrão.
4. **Lembrar** (Revisar): as perguntas voltam nos dias 1, 3, 7, 21 e 60. "Não lembrei" faz voltar amanhã. Sino avisa quando há revisões; widget no Início mostra quantas.
5. **Praticar**: o exercício do tópico é marcável; no fim do curso, o **Projeto** (o curso importado traz um). Projeto concluído vai para a Carreira, como os ciclos já vão.

Quem quer estudar sem curso continua podendo: **Meus notebooks** e **Estudo livre** no Foco seguem existindo, só não são o caminho principal.

## Fica, junta ou sai
| Parte | Decisão | Como fica |
|---|---|---|
| **Biblioteca** | **Fica** (M71) | Abas **Cursos · Livros · Materiais**, prateleiras por categoria. Todo curso à mostra como cartão, com progresso e "Revisões: n" |
| Seção **Referência** / catálogo do app | **Sai da Biblioteca** | Os 205 tópicos do app (quase só nomes) viram **"Ideias de curso"** na tela de Importar: tocar numa ideia já preenche o tema do prompt. Os dados ficam guardados; ciclos antigos que usam esses tópicos continuam funcionando |
| **Roadmaps** | **Sai** (feito no M72a) | O progresso por curso já aparece no cartão da Biblioteca. Libera o lugar na barra para **Revisar**. Endereço antigo `#/roadmaps` leva à Biblioteca |
| **Ciclos** + **Semana** | **Fica, mais leve** | O ciclo **nasce sozinho** ao tocar em Começar (dá para montar à mão, para quem quer só parte do curso). Barra: **Ciclos** (abas Semana · Ciclos), como hoje. Os dados não mudam (Carreira e Agenda continuam lendo) |
| **Notebooks** | **Junta com o curso** | O notebook do curso abre **por dentro da página do curso** (deixa de ser uma porta separada para o curso). **Meus notebooks** continua na casa para anotações sem curso |
| **Fontes** | **Junta em Materiais** | Já decidido no M71 (parte b) |
| **Mapas mentais** | **Fica** | Continua no atalho da casa (pedido de 16/12) e também dentro do curso/notebook. Ganha uso de revisão: "Refazer o mapa sem olhar" fica como ideia para depois |
| **Foco** | **Fica** | Atalho na casa e no "Estudar agora". Ao parar com tópico, oferece "Concluí este tópico?" (abre o passo Explicar) |
| **Importar curso** | **Fica e cresce** | O prompt passa a pedir, por tópico, `#### Perguntas` (2 ou 3, com resposta curta) e, no fim, `# Projeto`. Cursos já importados ganham as perguntas pela "Parte 2" (importar de novo só acrescenta) ou escritas pela pessoa |
| **Coleções** | **Junta com as categorias** | Uma coisa só: a **categoria** do M71 faz o papel da coleção (prateleira recolhível). As coleções existentes viram categorias, sem perda |
| **Exportar PDF** | **Fica** | No ⋮ do curso; passa a incluir as explicações da pessoa |
| **Tutorial** | **Refazer** | 5 passos, um por etapa do caminho único |
| **Revisar** | **Novo** | Tela da barra (lugar do Roadmaps). Fila de hoje, uma pergunta por vez, "Mostrar resposta", 3 botões. Sem pontuação nem "nota": só o que volta e quando |
| **Jornada** | **Recompensar aprender** | Ver Ligações |

## Como fica a tela
- **Barra de baixo (módulo):** **Ciclos · Estudos (casa) · Revisar**. Extra guardado: Biblioteca. *(Feito no M72b, v0.262.0.)*
- **Casa de Estudos (mantida, pedido de 16/12):** o bloco de cima fica igual ao de hoje: **Biblioteca** e **Meus notebooks** lado a lado, **Foco** na largura toda, **Fontes** e **Mapas mentais** embaixo. Ajustes só de texto e destino:
  - Biblioteca: "Cursos, livros e materiais" e a contagem "n cursos · n livros".
  - Fontes vira **Materiais** (mesmo lugar, mesmo ícone de link), quando o M71b juntar os dois.
  - Mapas mentais continua no atalho (não sai da casa).
  - **Novo, logo abaixo do bloco:** cartão **Hoje** com "Próximo tópico: X" (**Estudar agora**) e "**n** revisões para hoje" (**Revisar**). Depois, os cartões de hoje (Como usar, Importar um curso, Continuar o último notebook).
- **Botão +:** Importar um curso, Novo notebook, Novo material, Novo mapa, Novo ciclo; por último, separado, **Categorias**.
- **Página do curso:** cabeçalho com progresso e "Estudar agora"; lista de trilhas › tópicos com situação, ✓ do exercício e marca de "tem revisão"; tocar no tópico abre o texto (página do notebook) com "Concluí" embaixo; no fim, o cartão **Projeto**.
  - **Feito no M72a (16/12):** progresso, Começar/Estudar agora, trilhas recolhíveis, Concluí simples embaixo do texto, barra com Biblioteca no lugar do Roadmaps. **Feito no M72b (16/12):** folha Concluí (explicar + até 3 perguntas com resposta curta), "n revisões para hoje" e marca de revisão no tópico, Revisar na barra. **Feito no M72c (16/12):** cartão Projeto e prova da trilha na página do curso. O ✓ do exercício ficou para depois.

## Ligações (padrão do app)
- **Jornada:** construir o `studyRewards` de `estudos-jornada.md`, ajustado: tópico concluído **com explicação** (INT +2), revisão do dia feita (INT +1, uma vez por dia), curso concluído (INT +5, DIS +2), projeto entregue (INT +3, SAB +2). Foco continua (+3 INT). Missões: "Faça as revisões 5 dias seguidos", "Conclua 3 tópicos explicando". Tudo calculado dos dados (desmarcar tira).
- **Widgets:** Início ganha "Estudos hoje" (próximo tópico + revisões), substituindo "Estudando agora".
- **Avisos (sino):** "**n** revisões para hoje" (uma vez por dia, só se houver). Atrasadas não acumulam culpa: a fila mostra no máximo 20 por dia.
- **Barra e subabas:** Roadmaps sai, Revisar entra; Ciclos mantém Semana · Ciclos.
- **Outros módulos (Mapa):** Agenda (cronograma, sem mudança), Revisão semanal ("O que estudei" ganha "revisões feitas"), Carreira (ciclos concluídos, e agora **projetos**), Busca (perguntas e explicações entram), Destravar N18 (o "Começar 2 min" pode apontar para o próximo tópico).
- **Dados:** campos novos na página do tópico (`explain`, `questions[]` com `q`, `a`, `step`, `due`) e `project` no curso, todos com padrão em `normalize()`. Regra pura dos intervalos em `src/revisar.ts` com testes.
- **Design:** prévia **simples** da casa nova, da página do curso e de Revisar antes de construir.

## Como ficou o M72b (v0.262.0, 16/12)
- **Folha "Concluí"** (`Concluir.tsx`): tocar em "Concluí este tópico" abre a folha com **1. Explique com suas palavras** e **2. Perguntas para revisar (até 3)**, cada uma com resposta curta. **Pular** conclui sem guardar; **Concluir tópico** guarda e conclui. Sem perguntas, a explicação vira a pergunta "Explique com suas palavras: <tópico>". Depois de concluído, "Explicação e perguntas (n para revisar)" reabre a folha para editar. O questionário de múltipla escolha do curso chegou no M72c (v0.263.0).
- **Regra** (`src/revisar.ts`, com testes): intervalos 1, 3, 7, 21 e 60 dias; **Lembrei** sobe um passo, **Mais ou menos** repete o passo, **Não lembrei** volta para amanhã; fila de hoje com no máximo **20 por dia**, contando as já feitas (atrasadas não acumulam). Sem nota nem pontuação.
- **Tela Revisar** (`#/revisar`, barra de Estudos: Ciclos · Estudos · Revisar; Biblioteca guardada como extra): "Hoje: x de y", barra de progresso, uma pergunta por vez, Mostrar resposta (resposta + sua explicação), 3 botões com o "quando volta" e Desfazer.
- **Página do curso:** botão "n revisões para hoje" e marca ↺ nos tópicos com perguntas.
- **Aviso no sino:** "n revisões para hoje" (um por dia, só se houver; Revisar abre a tela). **Widget:** "Estudando agora" virou **Estudos hoje** (próximo tópico + revisões, botão Revisar).
- **Dados:** `explain`, `questions[]` (`id`, `q`, `a`, `step`, `due`, `seen`) na página, com padrão em `normalizeStudy()`. `seen` (último dia revisado) serve ao limite do dia.
- **Fica para depois:** cartão **Hoje** da casa de Estudos (feito no M72e), Jornada das revisões (feito no M72d), "revisões feitas" na Revisão semanal.

## Como ficou o M72c (v0.263.0, 16/12)
- **Importar:** marcas **O que incluir** (Perguntas para revisar, Questionário por tópico, Prova da trilha, Projeto, Materiais; todas ligadas). O prompt (`coursePrompt` em `src/curso.ts`) muda conforme as marcas. A conferência conta perguntas, questionários, provas e o projeto; o fim da importação abre o curso.
- **Formato do `curso.md`:** no tópico, `#### Perguntas` (`- pergunta | resposta`) e `#### Questionário` (`1.` pergunta, `- [ ]`/`- [x]` opções, `Resposta:` para resposta curta, `> explicação`); `# Prova: Nome da trilha` (mesmo formato); `# Projeto: Nome` (texto + `- [ ] entrega`); `# Materiais` (o mesmo que `# Fontes`, que continua valendo). Leitura em `mdCourseToPack`/`parseQuiz`; no pacote JSON: `perguntas`, `questionario`, `prova`, `projeto`.
- **Perguntas:** entram na página do tópico "guardadas" (`due` vazio) e só vão para o Revisar quando o tópico é concluído (pela folha ou pelo Pular); na folha Concluí já aparecem preenchidas. Assim o Revisar não cobra o que ainda não foi estudado.
- **Questionário:** na folha Concluí, como **2. Questionário do curso · 1 de n** (como na prévia): tocar numa opção mostra na hora a certa (verde) e a errada (vermelho) com a explicação; resposta curta tem "Ver resposta". Sem nota, nada é guardado (`Quiz.tsx`).
- **Prova da trilha:** botão "Prova da trilha (n perguntas)" na trilha aberta da página do curso; fica no `quiz` da página da trilha.
- **Projeto:** cartão no fim da página do curso, com entregas marcáveis; todas feitas = concluído (`toggleProjectItem`). **Carreira › Currículo › Trazer de Estudos** mostra o projeto concluído para entrar em Conquistas (`projectsToResume`).
- **Converter um formulário:** link na tela Importar abre a folha com o prompt; a IA devolve um `curso.md` curto (área Formulários, um tópico com o questionário) que se importa no passo 2.
- **Curso antigo:** importar de novo acrescenta questionário e perguntas só nas páginas que ainda não têm; o projeto entra se o curso não tinha.
- **Skill `curso-central-pessoal`:** versão nova em `docs/skills/curso-central-pessoal/SKILL.md`, no mesmo formato (o Leonardo troca no claude.ai).
- **Dados:** `quiz[]` na página e `project` no registro do curso (`packs`), com padrão em `normalizeStudy()`.
- **Fica para depois:** ✓ do exercício no tópico; formulário livre (montar sem IA).

## Como ficou o M72d (v0.264.0, 16/12)
- **Recompensas** (`src/estudosJornada.ts`, com testes; somadas em `attributes()` de `jornada/rules.ts`), calculadas dos dados, desmarcar tira: tópico concluído **com explicação** INT +2 (dia em que foi concluído); dia com revisão no Revisar INT +1; questionário do tópico respondido até o fim INT +1; prova da trilha até o fim INT +3, SAB +1; curso concluído (todos os tópicos) INT +5, DIS +2; projeto concluído INT +3, SAB +2. Foco segue +3 INT por dia.
- **Missões da semana** (`missionsWeek`): "Revisar em 5 dias nesta semana" (+25 XP) e "Concluir 3 tópicos explicando" (+20 XP), só com curso em andamento ou perguntas no Revisar (e Estudos à mostra). O bônus entra no XP como "Missões de Estudos da semana".
- **Dados:** `study.reviewDays` (dias com revisão; Desfazer tira o dia se não houve outra) e `quizDone` na página (1º dia em que o questionário, ou a prova na página da trilha, foi respondido até o fim), com padrão em `normalizeStudy()`.
- **Fica para depois:** "revisões feitas" na Revisão semanal; chefe da região do conhecimento perdendo vida por tópico.

## Como ficou o M72e (v0.265.0, 16/12)
- **Como usar Estudos** em 5 passos: Escolher (importar e Começar), Estudar (Estudar agora + Foco), Explicar (Concluí), Lembrar (Revisar) e Praticar (Projeto e Prova).
- **Casa:** mesmo visual. Biblioteca: "Cursos, livros e materiais" e "n cursos" (livros entram com o M71c). O cartão "Estudando agora" virou **Hoje** (mesmo lugar na ordem guardada): próximo tópico do ciclo mais recente, progresso, **Estudar agora** (marca Estudando, liga o Foco e abre o texto do tópico no notebook do curso; ciclo fora de curso abre o ciclo) e "n revisões para hoje". "Sugestões para começar" saiu. Fontes continua até o M71b.

## Divisão em partes (ordem recomendada)
| Parte | O que entra | Tam. |
|---|---|---|
| **M71a** ✅ v0.260.0 | Biblioteca: abas, cursos à mostra, prateleiras por categoria (coleções viram categorias), Referência sai (catálogo vai para "Ideias de curso" no Importar) | M |
| **M72a** ✅ v0.261.0 | **Página do curso** única (curso + notebook juntos), "Começar" cria o ciclo, "Estudar agora" com Foco; Roadmaps sai | M a G |
| **M72b** ✅ v0.262.0 | **Explicar + Revisar**: folha "Concluí", perguntas, regra de intervalos, tela Revisar na barra, aviso e widget | M |
| **M72c** ✅ v0.263.0 | Importar: prompt com Perguntas, **Questionário** e Projeto; formulários no app; cartão Projeto no curso; Carreira lê projetos | M |
| **M72d** ✅ v0.264.0 | Jornada: recompensas de aprender e missões | M |
| **M72e** ✅ v0.265.0 | Tutorial novo (5 passos) e limpeza da casa | P |
| **M71b** ✅ v0.266.0 | Materiais com Fontes: Fontes virou a aba Materiais da Biblioteca; atalho da casa virou Materiais | M |
| M71c | Leitor de livros (como já planejado) **Feito (v0.267.0)** | M |
| **M73** ✅ v0.343.0 | **Organizar Meus notebooks** (16/12, Leonardo): categorias em prateleiras (mesmo jeito da Biblioteca, M71a), grade ou lista pelo ⋮, capa do notebook (cor + ícone; foto a decidir). Depois do **M72a**, quando Meus notebooks fica só com anotações livres. Ver detalhe abaixo | M |

## M73 Organizar Meus notebooks (16/12, Leonardo, print da tela)
Pedido: "quero organizar notebooks: categorias, grade ou lista, personalizar capa do notebook".
- **Categorias:** prateleiras recolhíveis, como na Biblioteca (M71a), com fichas de filtro (com contagem) no topo e **Categorias** por último no +. Reusar o mesmo componente de prateleira e as mesmas categorias? (decidir na prévia; recomendado: categorias próprias de notebooks).
- **Grade ou lista:** troca pelo ⋮ (como em Notas); grade em 2 colunas com a capa.
- **Capa:** cor + ícone escolhidos em "Editar notebook"; aparece no cartão e no topo do notebook. **Em aberto:** foto/imagem de capa (pesa no backup).
- **Ordem:** depois do M72a (o notebook do curso passa a abrir pela página do curso).
- **Dados:** campos novos (`category`, `cover`) com padrão em `normalize()`; preferência grade/lista guardada.
- **Prévia:** dispensada pelo Leonardo em 24/12.

**Feito na v0.343.0 (24/12).** Como ficou:
- **Capa:** 8 cores (ou sem cor, o visual de antes) e 24 ícones, em Novo e em Editar notebook. No cartão, na lista (miniatura), na faixa do topo do notebook e em "Continuar" (casa de Estudos).
- **Categorias próprias** dos notebooks (`study.nbCats`), separadas das dos cursos e dos livros. Notebook de curso sem categoria vai para a prateleira automática **Dos cursos**; sem nenhuma categoria criada, os outros ficam em **Anotações livres**. Só com um grupo, a tela fica sem prateleira e sem fichas.
- **Grade ou lista:** já existia (E71, v0.309.0).
- **Foto na capa:** de fora, para não pesar no backup.
- **Dados:** no notebook, `cat`, `color` e `icon` (ids; '' = padrão); em `study`, `nbCats` e `nbShut` (prateleiras recolhidas). Regras em `src/notebooks.ts`; folhas em `NotebooksCats.tsx`.

## M82 Estudar com o Claude, sem chave paga (feito na v0.373.0, 28/12)
Pedido (27/12): "recursos de aprendizado, inteligência avançada". Tamanho **M**. Serve de teste para o **M55** (`inteligencia.md`).

**Onde:** cartão **Estudar com o Claude** na página do tópico, logo abaixo de "Concluí este tópico", com 3 botões: **Explicar mais fácil · Criar perguntas · Corrigir minha explicação**. Só em tópico de curso ou de ciclo; página livre de notebook fica de fora.

**Como funciona (uma folha só, igual nos 3):**
1. **Mandar:** mostra o pedido inteiro (nome do curso, nome do tópico, texto do tópico e, só em Corrigir, a sua explicação). Nada além disso sai do app. Botões **Copiar pedido** e **Compartilhar** (no celular, escolhe o app do Claude).
2. **Colar a resposta:** botão **Colar** e campo de texto. O app mostra como ficou **antes de guardar**. Resposta em formato errado: diz o que faltou e oferece copiar o pedido de correção, como no Importar curso.
O app pode ser fechado entre 1 e 2: ao voltar, é só abrir o mesmo botão e colar.

**Onde cada resposta fica:**
| Botão | Onde fica | Por quê |
|---|---|---|
| Explicar mais fácil | No fim do texto do tópico, com o título **Explicação mais fácil** | Dá para editar e apagar; já entra na busca, no exportar e no backup. Pedir de novo acrescenta embaixo, nunca apaga |
| Criar perguntas | Em **Perguntas para revisar** do tópico. Você marca quais quer | Tópico concluído: voltam amanhã no Revisar. Ainda não concluído: ficam guardadas até o Concluí, como as do curso |
| Corrigir minha explicação | Junto da sua explicação, na folha **Concluí** e no **Revisar** (depois de Mostrar resposta) | A sua explicação não é trocada: você lê a correção e ajusta. Mudou a explicação, a correção antiga deixa de aparecer no Revisar |

**Limite de perguntas por tópico: de 3 para 6.** Todos os tópicos dos 5 cursos já vêm com 2 ou 3 perguntas; com o limite de hoje, quase nenhuma pergunta nova caberia. O pedido ao Claude leva as perguntas que já existem, para não repetir, e pede só as que cabem (até 3). O máximo de 20 revisões por dia não muda.

**Sem explicação escrita ainda:** em Corrigir, a folha pede a explicação primeiro e já a guarda no tópico (não se perde ao trocar de app).

### Ligações
- **Jornada:** nada novo; explicação e revisões já valem INT. Guardar a explicação antes de concluir não dá pontos sozinha.
- **Avisos e widgets:** nada novo; as perguntas entram no "n revisões para hoje".
- **Barra e subabas:** sem mudança. **Busca, exportar e backup:** a explicação mais fácil entra sozinha, por estar no texto.
- **Importar de novo o curso:** as perguntas do curso só entram em página sem perguntas (já é assim); nada do que veio do Claude é apagado.
- **Teste para o M55:** o cartão mostra "n pedidos neste mês" (o app guarda só os dias em que uma resposta foi colada). Usou bastante, vale a chave paga.
- **Dados** (padrão em `normalizeStudy()`): na página, `fix` (texto da correção e a explicação que foi corrigida); em `study`, `askDays`.
- **Arquivos:** regra e pedidos em `src/estudarClaude.ts` (com testes); folha em `src/modules/estudos/EstudarClaude.tsx`; mexe em `Notebooks.tsx`, `Concluir.tsx`, `Revisar.tsx`, `revisar.ts` (limite), `estudos.ts` e `types.ts`.

### Decidido (28/12, "aprovado, limite de 6 perguntas")
Respostas guardadas como na tabela acima e limite de **6 perguntas por tópico**. Prévia **simples**: `docs/previas/m82-estudar-com-o-claude.png` (**aprovada**).

### Como ficou (v0.373.0)
- Igual à prévia. No computador sem o recurso de compartilhar, o segundo botão vira **Abrir o Claude**.
- **Avisos ao colar:** o próprio pedido ("Este é o pedido, não a resposta"), vazio, ou fora do formato, com **Copiar pedido de correção**.
- **Explicar mais fácil** tem **Desfazer** no aviso. **Mudar minha explicação** fica na folha Corrigir.
- Com 6 perguntas no tópico, **Criar perguntas** fica apagado, com o motivo escrito.
- **Falta conferir no celular de verdade:** o Compartilhar levando o texto para o app do Claude.

## Decidido (16/12, "pode seguir recomendações")
1. **Roadmaps sai e Revisar entra na barra.**
2. **Catálogo do app** vira **"Ideias de curso"** na tela de Importar (não fica como "Trilhas do app").
3. **Coleções viram categorias** (uma coisa só).
4. **A casa de Estudos fica com o visual de hoje** (ver "Como fica a tela").

## Exercícios, formulários e materiais vindos da IA (pedido de 16/12)
Leonardo: "o curso permite anexar doc de exercícios gerados pela IA? É possível adicionar formulários? A ferramenta pode dar prompts para a IA construir cursos com materiais, PDFs, exercícios, formulários de conclusão e de revisão?"

**Hoje:** o curso importado já traz, por tópico, **Explicação** e **Exercício** em texto (dentro da página do notebook); materiais só como **link** (Fontes); **não** há formulário nem anexo de arquivo.

**Proposta (entra no M72c, sem custo de IA dentro do app):** o prompt do Importar passa a pedir, no mesmo arquivo `curso.md`:
- `#### Perguntas` por tópico: 2 ou 3 perguntas com resposta curta → alimentam o **Revisar** (lembrar sem olhar).
- `#### Questionário` por tópico (opcional): múltipla escolha (`- [x] certa`, `- [ ] errada`) e resposta curta → o app mostra como **formulário** ao tocar em "Concluí" (formulário de conclusão), com acertos na hora e explicação da resposta.
- `# Prova da trilha` (opcional): questionário maior no fim de cada trilha.
- `# Projeto`: enunciado e lista de entregas marcáveis.
- `# Materiais`: links (sites, vídeos, PDFs públicos), como as fontes de hoje.

**Prompt pronto (16/12, Leonardo perguntou):** sim, o app continua montando o prompt sozinho (tema, nível e tamanho, como hoje). No M72c ele ganha **marcas do que incluir**: Perguntas para revisar (sempre), Questionário por tópico, Prova da trilha, Projeto e Materiais, todas ligadas por padrão. O prompt sai já no formato que o app lê, e a skill `curso-central-pessoal` (usada pelo Claude) é atualizada junto, no mesmo formato.

**PDFs e documentos de exercícios:** gerar o PDF fica com a IA (fora do app); o app guarda o **link**. Anexar o arquivo dentro do app depende do leitor/anexos do **M71c** (e do M14). **M71c feito (v0.267.0):** um PDF pode ir para **Biblioteca › Livros** e ser lido no app (fica só no aparelho, fora do backup). Até lá, a recomendação é a IA pôr os exercícios **no próprio curso.md** (vira página e formulário, funciona sem internet e entra no backup), em vez de um documento à parte.

**Formulário de fora** (16/12, Leonardo: "interpretar forms e torná-los preenchíveis"): o app não lê PDF nem Google Forms sozinho (não tem IA dentro). Caminho: na tela Importar, um segundo prompt, **"Converter um formulário"**: a pessoa cola na IA o formulário (texto, print ou PDF), a IA devolve no formato `#### Questionário` e o app importa como formulário preenchível, ligado a um curso ou solto. Entra no M72c.

**Formulário livre** (a pessoa montar um formulário próprio, sem curso) fica como ideia para depois.

## Fora do escopo
Gerar perguntas com IA dentro do app (o app não chama IA; as perguntas vêm do curso importado ou da pessoa), notas ou provas, ranking, mudar os dados de ciclos que Carreira e Agenda já usam.

## M71c: leitor de livros (feito, v0.267.0)

- **Estante:** fichas Todos · Lendo · Quero ler · Lidos (com contagem) no bloco preso; prateleiras por categoria (`study.bookCats`, ordem própria, separadas das categorias de cursos), recolhíveis (`study.bookShut`); "Sem categoria" por último. Cartão = capa gerada (cor pelo título), título, onde parou e barra de progresso; ⋮ do cartão: Ler, Editar, Excluir.
- **Anexar:** + › Novo livro (ou ⋮ da aba): arquivo, título (do EPUB ou do nome do arquivo), autor, categoria (ou nova), situação.
- **Leitor (tela cheia):** PDF página a página (zoom 1×, 1,5×, 2×); EPUB capítulo a capítulo, com rolagem, tamanho da letra e sumário. Setas, deslizar e a barra de baixo trocam de página. Marcador no topo põe/tira a marca; ☰ lista marcas (e capítulos).
- **Progresso:** Quero ler → Lendo ao avançar; chegar ao fim → Lido (com aviso). EPUB guarda também quanto do capítulo rolou.
- **Arquivo:** só no aparelho (IndexedDB, `livro:<id>`), fora do backup e da sincronização com o Drive. Backup leva ficha, progresso e marcas. Sem o arquivo: "Anexar o arquivo" e continua de onde parou.
- **Ligações:** casa de Estudos conta os livros; menu (gaveta) ganhou Livros; Como usar (passo Praticar). Jornada, avisos e widgets: nada por agora (ideia futura: ação "ler 10 páginas").
