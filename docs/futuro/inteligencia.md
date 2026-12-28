# App mais inteligente (M53 + M55)

> Situação: **M53 pronto em 26/12**: M53.0 (v0.352.0), M53.1 (v0.353.0), M53.2 (v0.354.0) e M53.3 (v0.355.0). Falta o M55 (assistente com IA), só uma ideia: o teste dele é o **M82** (v0.373.0), que conta os pedidos do mês no cartão **Estudar com o Claude**. Pedido do Leonardo: "o app deve ir conhecendo o usuário, ajustando-se de acordo com os hábitos que ele mais faz e mais gosta. Eu gostaria de trazer uma inteligência maior para o app."
> **Afeta:** todos os módulos (lê os dados), Início (cartão Sugestões), Rotinas (M54), Revisão semanal, Configurações (privacidade).

## Dois níveis de inteligência
| | Nível 1: o app aprende com você (M53) | Nível 2: assistente com IA (M55) |
|---|---|---|
| O que é | Regras e contas feitas **no próprio celular** a partir dos seus dados | Conversar com o Claude sobre os seus dados ("monte uma rotina para mim") |
| Internet e custo | Não precisa. De graça | Precisa de internet e de uma chave da API (alguns centavos por conversa) |
| Privacidade | Nada sai do aparelho | Só o que você pedir é enviado, na hora que pedir |
| Quando | **Primeiro** | Depois do Nível 1, se você quiser |

**Recomendação:** começar pelo Nível 1. Ele já resolve "ir conhecendo e se ajustando", sem custo e sem mandar nada para fora. O Nível 2 vem depois, como um extra.

## Nível 1: o que o app aprende
> **Como ficou o M53.1 (v0.353.0, 26/12).** Prévia: `docs/previas/m53-inteligencia.png`.
> - **Contas** em `src/perfilUso.ts` (regra pura, com teste), juntadas por `learnedFacts` em `src/sabe.ts`. Janela: últimas 8 semanas (`LEARN_DAYS`), ou desde "Esquecer" (`profile.learn.since`). Hoje só conta pelo que já foi feito.
> - **Horários** (`hora:<prática>`, `hora:estudo`, `hora:dormir`): 4 ou mais vezes, com 60% até 1 hora do horário; arredonda de 15 em 15 min e dá a volta na meia-noite. A hora da prática é a do começo (fim menos a duração); "Já treinei" e prática sem tempo não contam. **Hábito marcado com um toque não guarda a hora**, então não entra. Longe do bloco da rotina (mais de 1 h) ou do perfil (mais de 30 min), a linha mostra os dois.
> - **O que mais faz** (`firme:<hábito>`, `faz:<prática>`): hábito com 8 ou mais dias programados e 80% feitos; prática com 4 ou mais vezes, sem empate.
> - **O que fica para trás** (`pula:<bloco>`, `pula:<bloco>:<dia>`, `depois:<hábito>`): bloco com 3 ou mais "Pulei" e metade das vezes (60% quando é um dia da semana só); hábito com 30% ou menos. No máximo 2 de cada. Pausa, dia livre, dia no automático e bloco opcional do começo leve ficam fora.
> - **Humor** (`humor:<atividade>`, `humor:habito:<id>`): 4 dias com e 4 sem, diferença de 0,5 ou mais, só as 2 maiores; e a etiqueta dos dias bons e difíceis, que passou de 2 para 8 semanas.
> - **Configurações › Inteligência** (`src/modules/Inteligencia.tsx`): uma chave por grupo (`profile.learn.off`), a pergunta "Gostou desta prática?" e "Esquecer o que percebeu". Ver, corrigir e "Não é bem assim" continuam só em O que o app sabe. Com "Depois das práticas" desligado, as práticas indicadas também deixam de usar aquelas respostas.
> - **Fora, de propósito:** "Ajustar sozinho o que é pequeno" (decidir depois do M53.2 e M53.3; o app ainda não anota quais cartões do Início são usados) e **Ritmo da semana** (dias mais cheios pelos registros).
> - **Ligações:** só lê Corpo e mente, Rotinas, Sono, Foco e Humor. Sem aviso no sino, widget ou Jornada.
> - **Para o M53.2:** os ids `hora:*` e `pula:*` são a base das sugestões de horário e de troca de dia. A Revisão já tem uma sugestão parecida (`routineTips`: bloco pulado 2 vezes na semana, 30 min depois): juntar as duas, para não perguntar a mesma coisa em dois lugares.

> **Como ficou o M53.2 (v0.354.0, 26/12).** Prévia: `docs/previas/m53-sugestoes.png`.
> - **Regras** em `src/sugestoes.ts` (`routineSugs`, regra pura, com teste) e cartão em `src/modules/Sugestoes.tsx`. Usa `usualTimes`, `timedPractices` e `activeModels` de `src/perfilUso.ts`.
> - **Ordem:** **horário** (hora real a mais de 1 h do bloco; prática e estudo, sem o sono) → **troca de dia** (3 ou mais dias da semana com 2/3 dos blocos pulados, ou a rotina do dia pulada, em 60% das vezes; vai para o próximo dia sem rotina que não é cheio em Meu ritmo) → **bloco pulado** (a antiga `routineTips`, últimos 7 dias) → **bloco novo** (prática 4 ou mais vezes e 60% dos dias, e fora de toda a rotina). Num modelo que vale em vários dias, o bloco novo só entra se a prática acontece em todos eles; em dia sem rotina, cria um modelo ("Dia de caminhada").
> - **Não sugere:** em cima de outro bloco com ligação (tempo livre pode), entre 0h e 4h, nem o bloco pulado quando já há sugestão de horário para ele ou de troca do dia dele. Quando um bloco cai no meio do tempo livre, a Rotina de agora mostra o bloco (`currentBlock`).
> - **Onde:** cartão **Para você** do Início (não um cartão novo, porque ele já existia), no máximo 2 respostas por dia somando uso e perfil; **Rotinas › Semana** e a lista do Perfil, sem limite. A Revisão perdeu a pergunta e ganhou a linha "N sugestões para a sua rotina".
> - **"Agora não"** (`profile.suggest.no`): 7 dias na 1ª vez, 30 da 2ª em diante. O id do horário é o do bloco (`bloco:<id>`), então recusar vale para os dois tipos de mudança de horário. As sugestões do perfil continuam como eram (dispensada não volta).
> - **Calam as sugestões:** a chave Sugestões da rotina (`profile.suggest.off`), os grupos Horários e O que fica para trás, "Não é bem assim", Corpo e mente guardado ou trancado, e o dia livre.
> - **Ligações:** Início, Rotinas, Revisão, Perfil e Configurações. Sem aviso no sino, widget novo ou Jornada.
> - **Para o M53.3:** acrescentar os assuntos em `SUGGEST_AREAS` (cada um ganha a sua chave) e reaproveitar `snoozed`, `snoozeSug`, `homeSugsLeft` e `undoOf`. `RoutineSugCard` tem a etiqueta "Rotina" fixa: passar a receber o nome do assunto. Decidir a ordem entre assuntos no Início e se as perguntas de carreira entram.
> - **Ideia para depois:** quem faz a prática quase todo dia recebe o bloco novo num dia só; daria para sugerir em "Todos os dias".

> **Como ficou o M53.3 (v0.355.0, 26/12).** Prévia: `docs/previas/m53-notas-financas-habitos.png`.
> - **Regras** em `src/sugestoesModulos.ts` (`noteSugs`, `moneySugs`, `habitSugs`, juntas em `allSugs`; regra pura, com teste), no mesmo formato das da rotina. Cartão `SugCard` e cartão do módulo `AreaSugs` em `src/modules/Sugestoes.tsx`.
> - **Notas** (só nota comum, não ideia, sem lembrete): até 4 linhas e 160 letras, com **um** dia marcado, lido por `entender` (`falar.ts`) a partir do dia em que a nota foi escrita. Coisa a fazer ("Pagar o IPVA dia 10") vira **tarefa** com prazo. Fora: o que já passou, repetição ("toda segunda"), dois dias na mesma nota e o que já está na Agenda. **Lista:** 3 ou mais itens e 60% do catálogo de mercado; item já marcado não vai. A nota vai para Arquivados, com o atalho.
> - **Finanças** (cartão só no mês atual): **conta fixa** com 1 lançamento em cada um dos 3 últimos meses, até 6 dias de diferença e até 15% no valor, a partir do mês seguinte (vale não entra); **limite** quando o mês passa 25% e R$ 50 da média dos 3 de antes, só em categoria sem limite (com limite, o sino já avisa).
> - **Hábitos:** **tirar o dia** com 4 ou mais vezes e no máximo 1 em 4 feita, se os outros dias passam de 60%; **pausar 1 semana** depois de 5 vezes seguidas de fora (a conta recomeça depois de uma pausa). Dia acrescentado no hábito guarda a data (`habit.daysFrom`), para não contar como falta. Uma pergunta por hábito, no mesmo cartão das que vêm do perfil.
> - **Ordem no Início** (`inOrder`): com data primeiro; depois, uma de cada assunto, e o já respondido no dia vai para o fim (`suggest.answered.areas`). O assunto que começa muda a cada dia. As do perfil continuam por último.
> - **Desfazer** (`undoBetween` em `src/sabe.ts`): item por item, em qualquer parte do app; o que veio depois fica.
> - **O que o app percebeu, na Revisão** (`src/semanaPercebeu.ts`): a semana contra as 8 de antes (3 no mínimo), até 5 linhas: hábito, prática, gasto do dia a dia por categoria e sono. O humor ficou no cartão dele. Na semana em andamento, só o que já passou do normal. A linha "N sugestões esperando" fica nesse cartão; sem ele, a da rotina continua no cartão Rotinas.
> - **Calam as sugestões:** a chave do assunto, módulo guardado ou trancado, "Agora não" (7 e 30 dias) e "Esquecer". Nos hábitos, também O que fica para trás e o dia livre.
> - **Ligações:** Início, Notas, Agenda, Listas, Finanças, Corpo e mente, Revisão, Perfil e Configurações. Sem aviso no sino, widget novo ou Jornada.
> - **Ficou fora (Leonardo, 26/12):** perguntas de carreira (vão com N8 e N10) e "Ajustar sozinho o que é pequeno" (decidir depois de umas 2 semanas usando as sugestões).

O app guarda um **perfil de uso** calculado dos seus próprios registros (nunca precisa preencher):
- **Horários reais:** a que horas você costuma meditar, estudar, caminhar, jantar (pelas práticas e marcações).
- **O que você mais faz:** hábitos e práticas com mais constância.
- **O que você mais gosta:** práticas que você repete por vontade, notas que dá (filmes, receitas), humor dos dias com cada atividade ("dias com caminhada têm humor melhor").
- **O que não está funcionando:** blocos sempre pulados, hábitos esquecidos, horários que nunca batem.
- **Ritmo da semana:** dias mais cheios e mais leves.

### Como ele se ajusta
- **Sugere, você aceita com um toque.** Nada muda sozinho sem você ver. Exemplos:
  - "Você medita mais às 22:00 do que às 17:45. Mudar o bloco?"
  - "Estudos foi pulado 3 vezes nas segundas. Trocar segunda para Dia de caminhada?"
  - "Você caminhou 4 vezes este mês e o humor nesses dias foi melhor. Pôr um bloco de caminhada na quinta?"
  - "Você sempre lança 'Mercado' às sextas. Lembrar na sexta?"
- **Ajustes pequenos automáticos (opcional):** em Configurações › Inteligência, "Ajustar sozinho o que é pequeno" (ordem dos cartões do Início pelo uso, sugestões de autocompletar, horário padrão das práticas). Desligado por padrão.
- **"Agora não" ensina também:** se você recusa a mesma sugestão 2 vezes, ela não volta por 30 dias.

### Onde aparece
- **Início:** cartão **Sugestões** (no máximo 2 por dia, para não incomodar), com **Aceitar · Agora não**.
- **Dentro do módulo:** a sugestão daquele assunto (ex.: em Rotinas, a sugestão de horário).
- **Revisão semanal:** "O que o app percebeu nesta semana", com 3 a 5 observações.
- **Configurações › Inteligência:** ver o que o app aprendeu, apagar, e ligar ou desligar cada tipo de sugestão.

### Regras das sugestões (do M53, já anotadas)
Nota com lista de compras → "Levar para Listas?"; nota com data → "Criar compromisso?"; gasto que se repete todo mês → "Virar conta fixa?"; hábito esquecido 3 dias → lembrete gentil; categoria acima do normal → aviso.

## Você ampliado: mais formas de o app conhecer você (M53.0, 06/12)
> **Como ficou (v0.352.0, 26/12).** O M61 (Conte sobre você) veio depois desta especificação e já cobria boa parte. Para não repetir pergunta, entrou só o que faltava. Prévia: `docs/previas/m53-voce-ampliado.png`.
> - **Partes novas em Conte sobre você (12 perguntas, 8 partes):** **Meu ritmo** (`about.rhythm`: rendo melhor, dias mais cheios, chego em casa às) e **Corpo e descanso** (`about.rest`, `about.fitness`). "O que descansa" mostra primeiro o que já foi marcado em Do que eu gosto.
> - **Não criadas, porque já existem:** O que te motiva (= O que funciona comigo), Gostos (= Do que eu gosto; gênero de filme e comida ainda não seriam usados em nada) e Como quer ser lembrado (= silêncio e máximo por dia em Notificações). **"O dia foi leve, ok ou pesado"** também não: o Fechar o dia já pergunta "Como foi o dia?".
> - **Efeito nas sugestões** (`src/profile.ts`): `trainDays` desvia dos dias cheios; hora do treino = 30 min depois de acordar (rende de manhã) ou de chegar em casa, senão 19h (noite) ou 15h (tarde); parado há um tempo = 2× por semana e 10 min; treina sempre = 30 min. Novas: `s-melhor-hora` e `s-descanso` (dias cheios + o que descansa; o celular nunca é sugerido).
> - **Gostou desta prática?** (`profile.practiceLikes`): uma vez por prática (mesmo sem resposta), no máximo uma por dia, só práticas do app (ficha montada pela pessoa não), com "Não perguntar mais" (dá para religar na tela O que o app sabe). 👎 sai das sugestões e das "indicadas para você"; 👍 passa à frente.
> - **O que o app sabe sobre você** (`#/voce/sabe`, `src/sabe.ts` e `src/modules/VoceSabe.tsx`; abre pela linha no cartão do nome): **O app percebeu** (4 ou mais respostas de "Como você está agora?" com 60% iguais; humor com e sem treino; etiqueta em 3 ou mais dias e metade dos dias bons ou difíceis, em 2 semanas) e **Você contou**, com o uso real de cada resposta (o que ainda não muda nada diz "Guardado no seu perfil"). ⋮: Corrigir · Apagar, ou "Não é bem assim" (`profile.notSo`), e o app deixa de contar com aquilo. "Desfazer" devolve só o que aquela ação mudou.
> - **Ligações:** Corpo e mente (práticas indicadas e hábitos sugeridos), Diário (humor; não aparece com ele trancado), Início (Para você). Sem aviso no sino, widget ou Jornada: a pergunta só aparece no fim da prática.
> - **Para o M53.1:** acrescentar as descobertas de horário em `learnedFacts` e usar os ids de `notSo`. O "Não perguntar mais" pode ganhar chave em Configurações › Inteligência.

Pedido do Leonardo: "expandir o Você e dar mais opções para o app aprender sobre o usuário". Regra: **nada de entrevista longa** e **nenhuma pergunta repetida** (o Você já tem nome, horário de acordar e dormir, como é o dia, tempo livre, gostos, áreas, metas, o que quer largar, limitações, dinheiro e anotações).

### 0. Duas entrevistas, cada uma no seu lugar (06/12, Leonardo)
- **Entrevista inicial (ao abrir o app pela primeira vez): só o mais necessário.** Nome, o que quer organizar (módulos), horário de acordar e dormir e o tempo livre. Em torno de 1 minuto, tudo pulável. O resto o app aprende com o uso.
- **Entrevista completa, no Você (quando a pessoa quiser):** botão **"Fazer a entrevista completa"** que passa por todas as seções abaixo, uma de cada vez, com "Parar aqui" a qualquer momento (o que foi respondido fica salvo). Também dá para abrir **só uma seção** pelo cartão dela.
- O que já foi respondido na inicial **não é perguntado de novo**; aparece preenchido para conferir.
- Mudança na entrevista inicial de hoje (E4, Projeto Enxuto): ver o que sai dela e passa para o Você antes de construir.

### 1. Novas seções no Você (todas opcionais, cada uma com 3 a 5 perguntas rápidas)
| Seção | O que pergunta | Para que o app usa |
|---|---|---|
| **Seu ritmo** | Você rende mais de manhã, à tarde ou à noite? Que horas chega em casa nos dias de trabalho? Que dias são mais cheios? | Horários das Rotinas, ordem dos blocos, dias leves |
| **Energia e descanso** | O que te relaxa (série, música, caminhar, cozinhar, celular…)? Quanto sono você precisa para ficar bem? Dorme melhor sem celular? | Bloco de descanso, fechamento da noite, Sono |
| **O que te motiva** | Prefere metas pequenas ou desafios? Gosta de ver números ou só de seguir? Recompensas da Jornada te animam? | Tom das sugestões, quantas metas mostrar, Jornada |
| **Gostos** | Gêneros de filmes e séries, comidas preferidas e as que evita, músicas para foco, assuntos que quer aprender | Filmes e séries, Cozinha, Estudos, Foco |
| **Corpo e saúde** | Atividade física que curte, nível de condicionamento, dores frequentes | Caminhada, treinos, alongamentos sugeridos |
| **Como quer ser lembrado** | Gentil ou direto? Quantas sugestões por dia? Horário de "não perturbe" | Cartão Sugestões e, depois, notificações |

O Você mostra a porcentagem do perfil ("Seu perfil: 60%") e sugere uma seção por vez, no máximo uma vez por semana.

### 2. Perguntas no momento certo (aprender sem formulário)
- Depois de uma prática: **"Gostou?" 👍 · 👎** (um toque, opcional). Ex.: depois da meditação guiada, da caminhada, de uma receita.
- Depois de um filme ou série marcado como visto: a nota (já prevista no M34).
- No fim do dia da rotina: **"O dia foi: leve · ok · pesado"**.
- No máximo **1 pergunta por dia**, e "não perguntar mais isso" sempre disponível.

### 3. "O que o app sabe sobre você"
Uma tela no Você com tudo o que foi **respondido** e tudo o que foi **aprendido** (Nível 1), separado e com a origem:
- "Você rende mais à noite" (respondido em 06/12)
- "Medita mais às 22:00" (aprendido: 12 de 15 meditações)
- "Dias com caminhada têm humor melhor" (aprendido: 8 semanas)

Cada linha dá para **corrigir** ("não é bem assim") ou **apagar**. Corrigir também ensina o app.

### Dados (rascunho)
`profile.more` (novas respostas, padrões vazios em `normalize()`), `feedback` (gostei/não por prática, receita, filme) e `learned` (o que o Nível 1 calculou, com a origem e a data). Tudo fica no aparelho e no backup.

## Nível 2: assistente com IA (M55, depois)
- Um botão **"Perguntar ao assistente"** em lugares certos: montar uma rotina, resumir a semana, planejar estudos, sugerir receitas com o que tem na lista.
- Usa o **Claude** pela API. Precisa de uma chave da API da Anthropic (paga por uso, alguns centavos por conversa) guardada só no seu aparelho.
- **Privacidade:** antes de enviar, o app mostra o que vai mandar (ex.: "os seus hábitos e a rotina desta semana, sem valores de dinheiro"). Nada é enviado sem você tocar em Enviar.
- O app continua funcionando sem o assistente.

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| ~~M53.0~~ (v0.352.0) | Você ampliado: novas seções, perguntas no momento certo (👍 👎, como foi o dia) e "O que o app sabe sobre você" | M |
| ~~M53.1~~ (v0.353.0) | Perfil de uso (horários reais, o que mais faz, o que pula, humor por atividade) e a tela Configurações › Inteligência | M |
| ~~M53.2~~ (v0.354.0) | Sugestões de Rotinas (horário, troca de dia, bloco pulado e bloco novo) no "Para você" do Início e em Rotinas › Semana | M |
| ~~M53.3~~ (v0.355.0) | Sugestões dos outros módulos (Notas, Finanças, Hábitos) e "O que o app percebeu" na Revisão | M |
| M55 | Assistente com IA (Claude), opcional | G (dividir) |
