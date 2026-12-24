# N18 · Módulo Destravar

> 16/12/2026, Leonardo: "organizado na cabeça, mas na prática é outra coisa".
> Ajuda para procrastinação e TDAH. Objetivo: **começar**, não planejar mais.
> Tamanho **G** (módulo novo). Situação: **especificado**; prévia simples (16/12): https://claude.ai/artifact/GsdXG7yY5mfs8EpYiDwJXN; **aprovado em 16/12** ("gostei"). Parte 1 como recomendada; barra Despejar · Agora · Travas. **Parte 1 pronta na v0.284.0 e parte 2 na v0.285.0 (22/12): módulo completo.** Prévia da parte 2 (aprovada em 22/12): https://claude.ai/artifact/8UPtfcEnAhJU4TavFERXkj.

## A ideia em uma frase
Abrir o Destravar mostra **uma coisa só** e um botão grande **"Começar 2 minutos"**. O resto do app organiza; o Destravar só tira a pessoa da cadeira.

## Princípios (valem para toda tela do módulo)
1. **Uma coisa por vez na tela.** Nada de listas longas na casa do módulo.
2. **Começar vale ponto, não só terminar.** 2 minutos feitos já é vitória.
3. **Sem culpa.** Nada de vermelho, "atrasado" ou contagem de falhas. Palavras gentis ("Tudo bem. O que travou?").
4. **Poucos toques.** Do abrir ao cronômetro andando: no máximo 2 toques.
5. **Não duplicar dados.** As tarefas são as da Agenda; o Foco é o mesmo de Estudos.

## Ferramentas

| Ferramenta | O que faz | Parte |
|---|---|---|
| **Agora só isso** (casa do módulo) | Mostra **uma tarefa** (escolhida da Agenda, do despejo ou escrita na hora) e o **menor passo** dela ("Abrir o arquivo", "Separar os papéis"). Botões: **Começar 2 min** · **Trocar** · **Não agora**. | 1 |
| **Menor passo ("só 2 minutos")** | Ao escolher a tarefa, uma linha pergunta *"Qual o primeiro passo bem pequeno?"*, com sugestões prontas (Abrir · Separar · Escrever a 1ª frase · Ligar o computador). O passo fica guardado na tarefa. | 1 |
| **Cronômetro visível** | Ao tocar Começar, abre o círculo do **Foco** (o mesmo de Estudos, modo Cronômetro) com 2 minutos. Ao fim: **"Feito! Continuar mais 10?"** · **Parar por aqui** (os dois contam como vitória). O relógio flutuante do Foco continua valendo fora da tela. | 1 |
| **Despejo mental** | Campo único, sempre aberto: escreve e dá Enter, uma linha por coisa que está na cabeça. Depois, com calma, cada linha vira **Tarefa** (Agenda), **Nota** (Notas), **Agora só isso** ou **Apagar** (deslizar). | 1 |
| **Recompensa na hora** | Ao terminar os 2 minutos: animação curta, **+XP** e uma frase ("Você começou. Isso é o mais difícil."). Funciona com a Jornada desligada (só a animação e a frase). | 1 |
| **"O que me travou?"** | Ao tocar **Não agora** ou parar antes dos 2 minutos: fichas de escolha sem culpa (Cansaço · Não sei por onde começar · Grande demais · Chato · Ansiedade · Distração · Outro…). Registra e sugere o próximo passo (ex.: "Grande demais" → quebrar em passo menor). | 1 |
| **Fazer junto** (corpo-duplo) | Durante o cronômetro, o **avatar ou o pet da Jornada** aparece "trabalhando junto" ao lado do círculo (pixel art, animação simples). Sem Jornada: um bonequinho neutro. | 2 |
| **Padrões das travas** | Tela Travas: o que mais travou no mês (ex.: "Grande demais, 6x") e em que horário você mais começa. Só informação, sem nota. | 2 |

**Recomendação para a parte 1:** Agora só isso + Menor passo + Cronômetro (reuso do Foco) + Despejo + Recompensa + "O que me travou?" (registro simples). Ficam para a parte 2 o **Fazer junto** (pixel art nova, 24 px de largura) e a tela de **padrões das travas**. Motivo: a parte 1 já resolve o "começar"; a 2 é reforço.

## Dados (`src/data.ts`, com padrão em `normalize()`)
- `destravar.now`: `{ taskId: string | null, text: string, step: string } | null` (a "coisa de agora"; se vier da Agenda, guarda só o id).
- `destravar.dump`: lista `{ id, text, createdAt }` (despejo; sai da lista ao virar tarefa, nota ou ser apagado).
- `destravar.starts`: lista `{ date, minutes, label, taskId | null }` (começos feitos, para a recompensa e a parte 2).
- `destravar.blocks`: lista `{ date, reason, taskId | null }` ("o que me travou").
- Na tarefa da Agenda: campo opcional `step?: string` (menor passo).
- Regras puras em `src/destravar.ts` (escolher a próxima sugestão, contar começos, resumo das travas), com `src/destravar.test.ts`.

## Ligações (padrão de 10/12)
1. **Jornada:** **+XP e +ouro por começar** (2 minutos feitos, até 3 vezes por dia para não virar farm), XP extra se continuou 10 minutos; tarefa concluída segue dando a recompensa de tarefa que já existe. Missão da semana **"Começar 5 coisas com 2 minutos"** (feita, v0.316.0: +25 XP, não precisa terminar). Exclusivo (parte 2): o pet/avatar no Fazer junto. Com a Jornada desligada: só animação e frase.
2. **Widgets:** **"Agora só isso"** no Início, P e M: a coisa de agora + o passo + botão **Começar 2 min** (abre o cronômetro direto). P só o nome e o botão. Sem nada escolhido: "Despejar a cabeça" (abre o despejo).
3. **Avisos e notificações:** **não tem** na parte 1, de propósito: aviso de cobrança aumenta a culpa e a trava. Fica só um convite **opcional** (desligado por padrão) no sino: "Despejo com 5 coisas esperando destino". Para a lista "Avisos e widgets": só widget.
4. **Barra e subabas:** barra do módulo **Despejar · Agora (casa) · Travas** (na parte 1, Travas mostra só a lista do que travou; os padrões chegam na parte 2). **Sem abas e sem fichas** na casa (uma coisa só na tela). No **+**: Coisa para agora · Despejar · Tarefa (Agenda). ⋮: Como usar Destravar · busca por último. Entra nos favoritos possíveis (`FAVORITABLE`), na gaveta e na barra lateral, **fechando o 3x3 do menu** (ícone sugerido: `bolt` ou cadeado aberto, a definir na prévia).
5. **Outros módulos:** usa **Agenda** (tarefas e o passo; tarefa feita aqui é concluída lá), **Estudos › Foco** (o cronômetro e o relógio flutuante; o começo entra também no histórico do Foco como "Destravar") e **Jornada** (recompensa). Entrega para **Agenda** (despejo vira tarefa), **Notas** (despejo vira nota), **Revisão semanal** ("Você começou 7 coisas") e **Início** (widget). Atualizar o Mapa dos módulos ao construir.
6. **Design:** prévia antes de construir (simples ou navegável, a escolher). Telas da prévia: casa "Agora só isso" (vazia e com tarefa), escolher o menor passo, cronômetro de 2 min, recompensa, "O que me travou?", despejo e widget no Início.

**Afeta:** Agenda (tarefa ganha `step`), Estudos (Foco aceita sessão do Destravar), Jornada (recompensa por começar), Início (widget), Revisão semanal, Notas, barra/gaveta (`moduleBar.ts`), `normalize()`, guia "Como usar".

## Ligação com o Crescer (pedida em 22/12; **feita na v0.284.0**)
O Crescer (N20) ensina; o Destravar faz começar. Três ligações, sem tela nova e sem dado novo:
1. **Fazer agora:** no texto do Crescer, a caixa **Para fazer hoje** ganha o botão **Fazer agora**, que leva a frase para **Agora só isso** (`destravar.now`: `text` = título do texto, `step` = a frase do Para fazer hoje). Se já houver uma coisa em Agora, perguntar antes de trocar.
2. **O que me travou? sugere uma leitura:** depois da escolha, uma linha opcional **Ler 1 min**, com um texto ou método:

| Trava | Leva a |
|---|---|
| Cansaço | texto `cuidado-descanso` (Descanso também é tarefa) |
| Não sei por onde começar | texto `foco-comecar-pequeno` (Só dois minutos) |
| Grande demais | método `kaizen` |
| Chato | método `pomodoro` |
| Ansiedade | texto `mente-hora-de-se-preocupar` (Hora marcada para se preocupar) |
| Distração | texto `foco-celular-longe` (O celular em outro cômodo) |
| Outro | texto `mente-por-que-adia` (Por que a gente adia) |

3. **GTD → Despejar:** no método GTD, um atalho **Despejar a cabeça** ao lado de Abrir as Tarefas (hoje `Metodo.atalho` aceita um só).

**Regras:** com um dos módulos guardado, a ligação some. O +1 de SAB do Crescer segue só ao marcar o texto do dia como lido; o XP de começar segue a regra do Destravar (até 3 por dia). Afeta também: `Crescer.tsx`, `metodos.ts`.

## Partes
- **Parte 1 (G), feita na v0.284.0:** módulo, casa Agora só isso, menor passo, cronômetro com o Foco, despejo, recompensa, "O que me travou?" (registro), widget, guia e a **ligação com o Crescer**.
- **Parte 2 (M), feita na v0.285.0:** Fazer junto (pixel art) e padrões das travas.

## Como ficou a parte 1 (v0.284.0)
- **Recompensa:** 10 XP · 3 ouro por começo (até 3 por dia) e +5 XP · 2 ouro se continuar os 10 minutos. Com a Jornada desligada, só a animação e a frase.
- **Sugestão:** sem nada escolhido, a casa sugere uma tarefa da Agenda (até hoje → alta → com prazo → sem prazo). **Não agora** descansa a tarefa até amanhã.
- **Cronômetro:** sessão do Foco (modo cronômetro) com `unlock: { taskId, target }`; para sozinha no alvo, mesmo com o app fechado. O começo entra no histórico do Foco. Só há um cronômetro por vez.
- **Crescer:** no meio dos 2 minutos, **Fazer agora** não troca nada (avisa e mostra **Ver**). Tocar em **Ler 1 min** também anota a trava. O endereço de cada leitura fica em `readFor` (`src/destravar.ts`); os atalhos dos métodos viraram lista (`atalhos`).
- **Coisa escrita na hora** que sai do agora volta para o Despejo, sem se perder.
- **Dados além do plano:** `destravar.later` (tarefas descansando) e `id` em cada registro, para sincronizar.
- **Ficou de fora:** o convite opcional no sino (combinado: sem avisos). A missão da semana "Começar 5 coisas com 2 minutos" entrou na v0.316.0 (`startWeekBonus` em `src/jornada/missions.ts`).
- **Para a parte 2:** `destravar.blocks` e `destravar.starts` já guardam motivo e data; o começo guarda também a hora (`at`).

## Como ficou a parte 2 (v0.285.0)
- **Fazer junto:** com pet equipado aparece o pet; sem pet, o avatar (com a roupa, sem a arma); sem a Jornada, o bonequinho neutro. Tocar troca pet e avatar; pausar para o movimento. O ⋮ tira ou devolve a companhia. A escolha fica em `destravar.buddy` (`auto`, `avatar` ou `off`).
- **Desenho:** `src/jornada/junto.ts` (mesa, livro, caneca, bonequinho de 24 pixels e a cena em 2 quadros). Pets e avatar reaproveitam os desenhos da Jornada. Quem pede menos movimento no aparelho vê a cena parada.
- **Travas:** O que mais travou (até 5 motivos) e Quando você mais começa (manhã 5h às 12h, tarde até 18h, noite até 0h; madrugada só se houver). Empate não aponta campeão. Sem nota, meta ou vermelho.
- **Ficou de fora:** o convite no sino e a missão da semana "Comece 5 coisas".

## A decidir com o Leonardo
- ~~Parte 1, prévia e nome da barra~~ (decididos em 16/12).
- **Menu:** o Crescer completou o 3 × 3; com o Destravar, o menu passa a ter uma 4ª linha. Recomendação: aceitar a 4ª linha (quem quiser guarda um módulo que não usa).
