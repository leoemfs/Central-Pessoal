# Rotinas: o dia montado em blocos (M54)

> Situação: **aprovado (06/12); M54.1 pronto (v0.169.0); M54.2 pronto (v0.170.0); M54.3 pronto (v0.172.0); M54.5 pronto (v0.173.0); empurrar tudo e blocos flexíveis prontos (v0.174.0)**. **Prévia (06/12):** https://claude.ai/artifact/Dn1TDGtV6NWvNEEsEEBW4R Tamanho **G**, dividido em partes.
> **Afeta:** Núcleo (Rituais viram Rotinas; hábitos e práticas ligados), Início (cartão "Agora"), Estudos (cronograma M48), Listas (Filmes e séries M34, Cozinha), Saúde (sono, água), Agenda (blocos aparecem no dia), Jornada (missões e XP), Revisão semanal, backup.

## O problema (palavras do Leonardo)
"Hoje eu tenho várias ferramentas, mas não tenho organização para usá-las." O app já tem alongamento, meditação, caminhada, estudos, hábitos, sono e listas, mas cada um mora no seu canto. Falta **o roteiro do dia** que diz "agora é hora disto" e abre a ferramenta certa.

## A ideia
Transformar **Núcleo › Rituais** em **Rotinas**: modelos de dia feitos de **blocos com horário**. Cada bloco pode abrir uma ferramenta do app e marcar o hábito ligado.

### 1. Modelos de dia
Você cria "tipos de dia" e não tenta fazer tudo num dia só:
- **Dia de estudos**, **Dia de cozinhar**, **Dia de relaxar**, **Dia de caminhada**, **Noite de trabalho**…
- Cada dia da semana recebe um modelo (ex.: seg e qua = estudos, ter = caminhada, qui = cozinhar, sex = relaxar). Dá para **trocar o modelo de hoje** com um toque ("hoje virou dia de relaxar").

### 2. Blocos com horário
Cada bloco tem início, fim, nome e, se quiser, uma **ligação**:
| Ligação | Exemplo | O que o bloco faz |
|---|---|---|
| Prática do Núcleo | Alongamento, Meditação guiada, Caminhada (M35) | Botão **Começar** abre a prática; ao concluir, o bloco e o hábito ligado são marcados |
| Hábito | Beber água | Mostra a meta e o "+" |
| Estudos | Cronograma (M48) | Abre o tópico do dia, sem pressão |
| Lista | Filmes e séries (M34), Cozinha | Abre a lista ("o que assistir hoje?") |
| Saúde | Sono | "Preparar para dormir": lembra de guardar o celular e conta para o sono |
| Livre | Tempo livre, comer, celular | Só o horário, sem cobrar nada |

Blocos "livres" contam como descanso: **não existe falha** em tempo livre.

### 3. Fechamento com opções
O fim do dia pode ter **duas (ou mais) opções** e você escolhe na hora:
- **Opção 1, noite longa:** 22:00 série, filme ou celular → 23:00 preparar para dormir → 23:30 sem celular → 00:00 dormir.
- **Opção 2, noite curta:** 22:00 preparar para dormir → 23:00 dormir.

O app pergunta por volta das 21:30: "Como vai ser a noite?".

### 4. O controle do dia a dia
- **Início, cartão "Agora":** o bloco atual com o tempo que falta e o botão da ferramenta, mais o próximo bloco. Ex.: "17:45 a 18:00 · Meditação para relaxar · **Começar**" e "Depois: tempo livre".
- **Linha do dia** em Núcleo › Rotinas: os blocos de hoje, com feito ✓, pulei e agora.
- **Fim do dia:** "Hoje: 5 de 7 blocos", sem culpa. Na Revisão semanal: quais blocos funcionam e quais você sempre pula, para ajustar a rotina.
- **Começo leve:** nos primeiros dias, o app sugere manter só 2 ou 3 blocos "âncora" (ex.: meditação e preparar para dormir) e ir acrescentando.

## A rotina do Leonardo como modelo pronto (exemplo)
**Dia de estudos** (para alguns dias da semana):
| Horário | Bloco | Ligação |
|---|---|---|
| 17:30–17:45 | Alongamento | Prática: alongamento |
| 17:45–18:00 | Meditação guiada para relaxar a mente | Prática: meditação |
| 18:00–18:30 | Tempo livre: comer, beber água, me organizar | Hábito: água |
| 18:30–20:00 | Estudos, pesquisas, sem pressão | Estudos: cronograma |
| 20:00–21:30 | Descanso: comer, mexer no celular | Livre |
| 21:30–22:00 | Tomar banho | Livre |
| Noite | **Opção 1** (longa) ou **Opção 2** (curta) | Filmes e séries · Sono |

Os outros modelos (cozinhar, relaxar, caminhada, noite de trabalho) nascem copiando este e trocando o bloco das 18:30.

## E os Rituais e Hábitos de hoje?
- **Rituais com horário** viram blocos num modelo "Todos os dias" (nada se perde; a migração é feita no `normalize`).
- **Hábitos** continuam iguais (sequência, meta, construir e abandonar). O bloco só os marca quando você faz a prática ligada.
- **Agenda:** os blocos de hoje aparecem no dia da Agenda (como os horários do cronograma de estudos), sem virar compromissos.
- **Jornada:** blocos feitos entram nas Missões de hoje.

## Decidido (06/12, Leonardo: "rotinas com cartão especial em início")
- O nome é **Rotinas**, no Núcleo (no lugar de Rituais). A ferramenta "Rotina" da Saúde volta a se chamar **"Hoje"**.
- No Início, um **cartão especial** da rotina (não um cartão comum): o bloco de agora em destaque, com a cor do bloco, o tempo que falta numa barra, o botão da ferramenta (Começar, Abrir lista, Marcar) e o próximo bloco. À noite, vira a escolha "Como vai ser a noite?". Sem rotina no dia, o cartão some.
- Lembretes no começo de cada bloco ficam para depois, com as Notificações (N3).

## Perguntas antes de construir (respondidas acima)
1. **Nome:** "Rotinas" no Núcleo (no lugar de Rituais)? A Saúde já tem uma ferramenta chamada "Rotina" (água, sono e remédios do dia); a proposta é ela voltar a se chamar **"Hoje"**, para não ter duas "Rotina".
2. **Lembretes:** avisar no começo de cada bloco depende das Notificações (N3). No começo, só o cartão "Agora" no Início. Ok?

## Núcleo reorganizado (06/12, Leonardo)
**Prévia:** https://claude.ai/artifact/9U1jresj9sMXxmNxzf32gn
- **Barra do Núcleo:** **Rotinas · Núcleo · Progresso**. Antes era Progresso · Núcleo · Práticas, e as duas pontas mostravam quase a mesma coisa.
- **Progresso** (à direita) junta Progresso e Práticas numa tela só: período (7 dias, 30 dias, mês, ano), constância, sequência e recorde, práticas (Mente, treinos, km), histórico das práticas, rotinas (blocos feitos, o que nunca pula e o mais pulado) e atributos. O endereço antigo `#/historico` abre o Progresso.
- **Rotinas** (à esquerda): abas Hoje · Semana · Modelos.
- **Casa do Núcleo:** abas **Hábitos · Mente · Corpo**. O cartão compacto da rotina (bloco de agora, Começar e o próximo) é **opcional**: começa **oculto**, porque o Início já tem o cartão especial (cada coisa num lugar só), e liga ou desliga em **⋮ › Personalizar cartões** (06/12, Leonardo: "deve ser possível ocultar pelo menu de 3 pontinhos; não sei se gostei muito"). A aba Rituais sai: rituais com horário viram blocos (migração no `normalize`).

## Sincronia com os outros módulos
| Módulo | O que entra na rotina | O que a rotina devolve |
|---|---|---|
| Agenda | Compromissos do dia como blocos "de fora"; aviso quando um compromisso cai em cima de um bloco, com **Ajustar** (divide ou empurra o bloco) | Os blocos aparecem no dia da Agenda (como os horários do cronograma) |
| Estudos | O bloco de estudo usa o cronograma da semana (M48) | Tempo estudado conta no cronograma |
| Saúde | Remédios com horário; meta de água; bloco de dormir | O bloco de dormir conta para o Sono |
| Listas | "Série ou filme" abre Filmes e séries (M34); dia de cozinhar abre a Cozinha | — |
| Carreira | Reuniões e entregas do dia como blocos de fora | — |
| Núcleo | Práticas (alongamento, meditação, caminhada) pelo botão Começar | Marca o hábito ligado |
| Jornada e Revisão | — | Blocos feitos viram missões; resumo da semana |

Blocos de fora têm borda tracejada e a etiqueta da origem ("de Agenda"). Eles não são copiados: mudar na Agenda muda na rotina.

## Hábitos dentro da rotina (06/12)
Sim, a rotina inclui os hábitos, de dois jeitos:
- **Hábito com horário** (ex.: Meditar às 17:45) vira **bloco** e é marcado ao fazer a prática ligada.
- **Hábito sem horário** (ex.: beber 2 L de água, ler 10 páginas, "sem refrigerante") aparece numa faixa **"Durante o dia"** no topo da linha do dia, com o "+" ou o ✓ ali mesmo. Hábitos a abandonar mostram só "dia sem", sem cobrança.
- O modelo de dia escolhe quais hábitos mostrar (ex.: "Caminhar 3x na semana" só no Dia de caminhada).
- **Ligação em fichas (C31, v0.218.0, 14/12):** no bloco, a Ligação e o "qual" são fichas de escolha (listas agrupadas pela categoria), com **+ Novo hábito** e **+ Nova lista** ali mesmo. Só entram **hábitos ativos**: pausados e arquivados ficam fora da escolha e de "Hábitos em Durante o dia" (`activeHabits`).

## Ajustes recomendados (06/12, Leonardo: "sim para tudo")
1. **Cheguei atrasado:** botão **"Empurrar tudo"** (+15 ou +30 min) move os blocos que faltam. Blocos com hora fixa de fora (reunião, remédio) não se movem.
2. **Blocos flexíveis:** além de hora marcada, "fazer entre 18:00 e 20:00" ou "quando der", para coisas sem hora certa (ex.: cozinhar).
3. **Pular hoje (06/12):** "Pular o dia de hoje" encerra a rotina do dia **sem adiar nada para amanhã**: amanhã começa limpo, do modelo normal. Não conta como falha nem quebra sequência de rotina; fica só registrado.
4. **Dia livre:** modelo sem blocos e sem cobrança, para folga, feriado ou dia ruim. Trocar o de hoje para "Dia livre" pausa a rotina sem quebrar nada.
5. **Começo leve:** nas 2 primeiras semanas, o app sugere marcar só 2 ou 3 blocos "âncora" e mostra os outros como opcionais.
6. **Aprender com o uso:** na Revisão semanal, "Estudos foi pulado 3 vezes às 18:30; quer mudar para 19:00?".

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| M54.0 | Prévia visual: modelos de dia, linha do dia, cartão "Agora" e a escolha da noite | M |
| M54.1 ✅ v0.169.0 | Barra do Núcleo (Rotinas · Núcleo · Progresso), Progresso com Práticas, casa com cartão da rotina e abas Hábitos · Mente · Corpo; modelos de dia, blocos com horário e ligações, semana (qual modelo em cada dia), trocar o de hoje, migração dos Rituais | M |
| M54.2 ✅ v0.170.0 | Cartão "Agora" no Início, Começar abre a ferramenta, marcar feito/pulei, linha do dia | M |
| M54.3 ✅ v0.172.0 | Fechamento com opções, resumo do dia, Revisão semanal e Missões da Jornada | M |
| M54.5 ✅ v0.173.0 | Sincronia: blocos de fora (Agenda, Saúde, Carreira), aviso de conflito com Ajustar, blocos no dia da Agenda | M |
| Ajustes ✅ v0.174.0 | Empurrar tudo (+15/+30) e blocos flexíveis (entre X e Y, quando der) | M |
| Começo leve e Progresso ✅ v0.175.0 | Começo leve (âncoras e opcionais) e cartão Rotinas no Progresso | M |
| Sugestões na Revisão ✅ v0.176.0 | Aprender com o uso: blocos pulados várias vezes viram sugestão de novo horário | M |
| M54.4 ✅ v0.177.0 | Lembretes no começo de cada bloco (🔔 Me lembrar do N3, pelo Google Agenda) | M |

## M54.1 feito (v0.169.0)
- Dados em `rotinas` (`src/rotinas.ts`, testes em `src/rotinas.test.ts`): modelos (`blocks`, `hideHabits`, `base` = "Todos os dias"), `week` (0 = domingo), `overrides` (trocar só um dia) e `skipped` (pular hoje).
- Primeira vez (no `normalize`): Dia de estudos (seg e qua) e Dia livre; rituais com horário viram blocos de 15 min do "Todos os dias", ligados ao hábito (o hábito continua igual).
- Ainda **não** tem: botões Começar/feito/pulei nos blocos, cartão no Início (M54.2), escolha da noite (M54.3), empurrar tudo, blocos flexíveis, começo leve e blocos de fora (M54.5).

## M54.2 feito (v0.170.0)
- Dados: `rotinas.marks` (dia → id do bloco → `feito` ou `pulei`), com valor padrão no `normalize`. Regras em `src/rotinas.ts`: `markBlock`, `markPracticeBlocks` (chamado por `recordSession`), `blockAction`, `blockTime`, `dayCount`.
- **Início:** cartão `RoutineHomeCard` (id `rotina`, fixo logo abaixo do humor). Bloco de agora na cor dele, barra do tempo, botão da ferramenta, Feito, Pulei (não aparece em bloco livre) e "Depois". Entre blocos: "Começa em…". Fim do dia: "X de Y feitos, sem culpa". Sem modelo, dia livre ou pulado: some.
- **Começar:** prática → `#/nucleo/pratica/<link>` (concluir marca o bloco e o hábito ligado); Estudos → `#/ciclos/semana`; Sono → `#/saude/sono`; lista → `#/listas/<id>` ("Abrir lista"); hábito ou livre → "Marcar" (marca feito; no hábito, marca o hábito também, e desfazer desmarca).
- **Rotinas › Hoje:** linha do dia com o círculo ✓ em cada bloco, o de agora com o botão da ferramenta, feito riscado, pulei apagado; tocar no bloco abre Começar, Feito, Pulei ou Desfazer. Conta "X de Y feitos" (livres não contam).
- Ainda **não** tem: escolha da noite e resumo do dia (M54.3), empurrar tudo, blocos flexíveis, começo leve, blocos de fora (M54.5).

## M54.3 feito (v0.172.0)
- Dados: cada modelo tem `nights` (opções de noite: nome e blocos) e `nightAt` (padrão 21:30); `rotinas.nights` guarda a noite escolhida por dia. Tudo com valor padrão no `normalize`; o "Dia de estudos" de antes troca o bloco "Preparar para dormir" das 22:00 (`rot-e7`) pelas duas noites.
- Regras em `src/rotinas.ts`: `nightFor` (uma noite só entra sozinha; com 2 ou mais, só a escolhida), `nightPending`, `askNight` (depois de `nightAt`, ou antes se os blocos do dia acabaram), `chooseNight`, `dayOver` e `daySummary` ("Hoje: 5 de 7 blocos", livres fora), `routineWeek` (Revisão), `missionBlocks` e `doneBlocksForXp` (Jornada).
- **Início:** na hora, o cartão vira "Como vai ser a noite?" com as opções lado a lado (horários de cada uma); escolhida, os blocos dela entram na linha. Quando o último bloco começa, o resumo "Hoje: X de Y blocos", sem culpa.
- **Rotinas › Hoje:** linha "Noite: qual vai ser?" com **Escolher** (ou o nome da escolhida com **Trocar**) e o resumo no fim do dia. **Modelos:** seção **Noites** (+ Noite, nome e blocos) e o horário da pergunta.
- **Revisão semanal:** cartão Rotinas com blocos feitos, **nunca pula** (feito em todos os dias, 2 ou mais) e **mais pulado** (só "pulei"; dia sem marca não vira culpa). Hoje só conta o que já foi marcado.
- **Jornada:** blocos que pedem algo (não livres, não de hábito) viram Missões de hoje; feito = 5 XP e 3 ouro, +1 DIS. Marcar a missão marca o bloco.
- Ainda **não** tem: empurrar tudo, blocos flexíveis, começo leve, rotinas no Progresso e blocos de fora (M54.5).

## M54.5 feito (v0.173.0)
- Regras em `src/rotinas.ts`: `outsideFor` (blocos de fora: eventos com horário de Agenda, Saúde e Carreira, 30 min, e doses de remédio; cronograma de Estudos e lembretes de notas ficam de fora), `conflictsFor` (compromisso em cima de bloco não livre e não marcado; remédio não conflita), `adjustPieces`/`adjustBlock`/`unadjustBlock` (Ajustar: divide no meio, divide e empurra o resto no fim, empurra tudo no começo), `dayLine` (linha do dia com tudo por horário).
- Dados: `rotinas.moves` (dia → id do bloco → pedaços), com valor padrão no `normalize`. O 2º pedaço tem id `<id>~2`; `markKey` faz os pedaços dividirem a marca, e só o 1º conta (resumo, Revisão, Missões).
- **Rotinas › Hoje:** blocos de fora com borda tracejada e etiqueta "de Agenda" (tocar abre a origem); aviso amarelo com o que o Ajustar vai fazer e o botão **Ajustar**; bloco ajustado mostra "ajustado hoje" e, ao tocar, o horário do modelo e **Voltar ao horário do modelo**.
- **Agenda:** o dia (DaySheet) ganhou a seção **Rotina** com os blocos (de hoje em diante), sem virar compromissos.
- Ainda **não** tem: lembretes (M54.4, com o N3), empurrar tudo, blocos flexíveis, começo leve, Rotinas no Progresso, sugestões na Revisão e blocos de fora no cartão do Início.

## Empurrar tudo e blocos flexíveis feitos (v0.174.0)
- Dados: `RoutineBlock.flex` opcional (`'janela'` = "entre start e end"; `'quando'` = "quando der"; sem valor = hora marcada), limpo no `normalize`. O Empurrar tudo usa `rotinas.moves` (o mesmo do Ajustar), então vale só no dia e aparece "ajustado hoje".
- Regras em `src/rotinas.ts`: `pushTargets` (hora marcada, não marcado, ainda não acabou), `pushRest` (move os pedaços que faltam; num bloco dividido, só o pedaço que falta), `dayMoved`, `resetDay` (volta tudo do dia ao modelo), `isAnytime`, `timedBlocks`, `blockWhen`. `currentBlock` prefere hora marcada; "entre" só sem outro; "quando der" nunca. Flexíveis não entram em conflito, não seguram o fim do dia nem a pergunta da noite; "quando der" fica fora da linha do dia.
- **Rotinas › Hoje:** botões **Empurrar tudo** (janela com os blocos que vão mudar e +15 min / +30 min) e **Voltar ao horário do modelo**; lista **Quando der** com o ✓. **Modelos:** no bloco, Horário (Hora marcada · Entre · Quando der). **Início:** "entre 18:00 e 20:00" no horário e "Quando der: …" quando não há bloco agora. **Agenda:** a seção Rotina mostra "entre…" ou "quando der".
- Ainda **não** tem: lembretes (M54.4, com o N3), começo leve, Rotinas no Progresso, sugestões na Revisão e blocos de fora no cartão do Início.

## Começo leve e Rotinas no Progresso feitos (v0.175.0)
- Dados: `rotinas.light` (`since`, `anchors`, `off`), com valor padrão no `normalize` (sem dado, começa no dia em que abriu). Âncoras guardam o **nome** do bloco (minúsculo), para valer em todos os modelos e noites.
- Regras em `src/rotinas.ts`: `LIGHT_DAYS` (14), `lightOn`, `lightDaysLeft`, `isAnchor`, `isOptional` (com âncoras escolhidas, os outros blocos não livres), `anchorChoices`, `setAnchors`, `endLight`, `restartLight`. `dayCount` e `routineWeek` só contam o opcional quando ele foi feito (pulei num opcional não cobra), então valem para o "X de Y", o Início, a Revisão e o Progresso. `routineWeek` aceita qualquer período (não só 7 dias).
- **Rotinas › Hoje:** cartão **Começo leve** ("faltam N dias", Escolher/Trocar âncoras, Encerrar); na linha, "Âncora ·" ou "Opcional ·" (opcional mais apagado e com borda pontilhada). **Início:** "· opcional" no horário do bloco de agora.
- **Progresso:** cartão **Rotinas (4 semanas)** depois do resumo: total, uma barra para cada 7 dias, nunca pula e mais pulado. A conta começa em `light.since` ou na 1ª marca (o que vier antes).
- Ainda **não** tem: lembretes (M54.4, com o N3), sugestões na Revisão e blocos de fora no cartão do Início.

## Sugestões na Revisão feitas (v0.176.0)
> **Mudou na v0.354.0 (M53.2):** a pergunta saiu da Revisão e foi para Rotinas › Semana e o "Para você" do Início, junto com horário, troca de dia e bloco novo (`src/sugestoes.ts`; ver [`inteligencia.md`](inteligencia.md)). A semana usada passou a ser a dos últimos 7 dias. O "Agora não" fica em `profile.suggest`, e `dismissTip` saiu; os "Agora não" antigos de `rotinas.tips` continuam valendo.
- Dados: `rotinas.tips` (lista de textos), com valor padrão no `normalize`. "Agora não" guarda `<id do bloco>@<HH:MM>` (a sugestão não volta naquele horário); "Mudar" guarda `<id do bloco>><dia>` (os "pulei" de antes da mudança deixam de contar).
- Regras em `src/rotinas.ts`: `routineTips` (bloco com horário, não livre, não "quando der", não opcional do começo leve, marcado "pulei" **2 ou mais vezes** no período e em pelo menos metade das vezes; no máximo 2, o mais pulado primeiro), `tipTime` (começa **30 min depois**; o fim anda junto se não bater no bloco seguinte do modelo; se bater, o fim fica e o bloco encurta, desde que sobrem 15 min; sem espaço, sem sugestão), `applyTip` e `dismissTip`. Bloco "entre X e Y" ganha a frase "entre … e …".
- **Revisão semanal:** no cartão Rotinas, embaixo do "Mais pulado", a caixa **Sugestão** com a frase ("Estudos foi pulado 2 vezes às 18:30. Quer mudar para 19:00?"), o novo horário ("Fica 19:00 a 20:00 no modelo, de hoje em diante") e os botões **Mudar para 19:00** e **Agora não**. A semana usada é a escolhida na linha da semana.
- Ainda **não** tem: lembretes (M54.4, com o N3) e blocos de fora no cartão do Início.

## M54.4 feito (v0.177.0): lembretes
- O N3 já estava pronto (v0.150.0); o M54.4 usa o mesmo **🔔 Me lembrar** (`RemindToggle`) e o mesmo caminho do Google Agenda (N9.5).
- Dados: `RoutineBlock.remind` opcional (desligado por padrão), limpo no `normalize`.
- Regra em `src/calendarSync.ts` (`wantedEvents`): nos próximos **14 dias** (como os remédios), cada bloco do dia com 🔔 (via `blocksFor`, então já vem empurrado, ajustado, com a noite escolhida; dia pulado ou livre não tem bloco) vira um evento "🕒 Nome" do começo ao fim do bloco, com aviso **na hora**. "Entre X e Y" avisa no começo da janela; "quando der", 2º pedaço de bloco dividido e bloco já marcado (feito ou pulei) não avisam. Id do evento: `b` + bloco@dia.
- **Modelos:** no bloco, **🔔 Me lembrar** embaixo do horário; na lista de blocos, 🔔 antes da ligação. Sem conta Google ligada, o aviso explica onde ligar.
- Com 2 ou mais noites, os blocos da noite só avisam depois que você escolhe a noite.
- M54 concluído.

## Compromissos de fora no cartão do Início (v0.179.0)
- Regra `outsideSoon` em `src/rotinas.ts`: dos blocos de fora (`outsideFor`), só compromissos (remédio não) **acontecendo agora** ou que **começam em menos de 30 min** (`SOON_MIN`).
- No cartão do Início (`RoutineHomeCard`), eles aparecem logo abaixo do título, com horário, borda tracejada e "de Agenda/Saúde/Carreira"; tocar abre a origem. Dia livre não mostra.
- Se o compromisso cruza o **bloco atual** ainda não marcado (`conflictsFor`), aparece o mesmo aviso amarelo com **Ajustar** de Rotinas › Hoje (componente `ConflictWarn`, usado nos dois lugares).

## M74: Rotinas preenchem os outros módulos (ideia, 20/12)
Pedido do Leonardo: "quero que os blocos virem tarefas" e "uma integração maior entre os módulos pra não precisar preencher em um lugar depois no outro, igual o modo Metamorfose que já preenche rotinas". Exemplo dele: programou a **rotina de limpeza aos domingos** e queria que ela marcasse as tarefas.

Hoje (M54.5) a Agenda só **mostra** os blocos na seção Rotina, sem copiar. A ideia é a Rotina **gerar** no dia certo:
- **tarefas** na Agenda (ex.: limpeza de domingo → "lavar banheiro", "trocar lençóis");
- **compromissos** na Agenda (bloco com hora marcada);
- **desafios** (Eventos/Metamorfose).
Feito marcado num lugar vale no outro.

A decidir antes de construir:
- Em cada bloco, escolher o que ele gera (nada · tarefa · compromisso · desafio) e, para tarefas, uma lista de subtarefas.
- Criar só para hoje (dia a dia) ou para a semana.
- O que acontece com troca de modelo, "Empurrar tudo", dia pulado e escolha da noite.
- Se a seção Rotina da Agenda continua ou sai (regra "cada coisa em um lugar só").

Proposta: **G em 2 partes**, uma sessão cada: (1) tarefas e compromissos na Agenda; (2) desafios. Antes, seção "Ligações" (padrão do app) e prévia.

**Decidido em 21/12 (junto com o N21B):** escolha por bloco (Nada · Tarefa com subtarefas · Compromisso, só com horário); **dia a dia** (só hoje, do jeito que o dia está); pulou o bloco/dia ou trocou o modelo, as abertas de hoje saem (feitas ficam); a seção Rotina da Agenda **continua**, só com os blocos que não geram nada. Prévia: a tela 2 do N21 (https://claude.ai/artifact/QcaQ3gUViVDbkm4Vej4tFo).

**Parte 1 pronta (N21B.1, v0.277.0):** `RoutineBlock.gen`/`subs`, `Rotinas.made`, `Task.origin` ('rotinas/<dia>/<bloco>/<n>'); compromissos com id 'rot-ev-<dia>-<bloco>' e `origin: 'rotinas'`. `syncRoutineAgenda` roda ao abrir e a cada mudança (store); `markBlock` conclui ou reabre as tarefas do bloco. Ligações: sem aviso nem widget novos; Missões da Jornada seguem pelo feito do bloco. A parte 2 (desafios/eventos) vai no N21B.2.

**Parte 2 pronta (N21B.2, v0.278.0):** modelos de evento (`DayModel.evento`, `off`): os blocos entram em todo dia com rotina enquanto o evento está ativo (`blocksFor`), fora da escolha do modelo do dia (`dayModels`/`modelFor`). Modelo desligado (evento ou Metamorfose pausados) não põe blocos no dia, e as tarefas abertas que eles geraram saem pela regra da parte 1. Detalhe em `crescer.md`.
