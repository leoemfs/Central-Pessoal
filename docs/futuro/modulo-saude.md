# Saúde (N1)

> **Situação: pronto (v0.66 a v0.71).** Todas as partes construídas; o que ficou para depois está em cada parte.
> **Tamanho:** G, dividido em partes (abaixo). Cada parte é uma sessão de construção, só depois de aprovada.

Um módulo separado do Núcleo. A diferença:
- **Núcleo:** o que a pessoa **pratica** (meditar, treinar, alongar);
- **Saúde:** o que a pessoa **acompanha** (água, sono, alimentação, remédios, consultas, peso).

**Afeta** (pelo Mapa dos módulos): Agenda (consultas, exames e horários de remédio), Listas (ingredientes da dieta), Você (horários de dormir e acordar), Núcleo (hábito de água, se existir), Início (cartão do dia), Revisão semanal, Busca, backup (`normalize()`), Jornada (só depois, N2).

## Partes
| Parte | O que registra | Ligações |
|---|---|---|
| **Água** | copos por dia, com meta (ex.: 2 L) e um toque para somar | pode usar o hábito com quantidade que já existe |
| **Sono** | hora de dormir e de acordar, e como acordou (bem · mais ou menos · cansado) | usa os horários de Você; alimenta as sugestões de sono |
| **Dieta** | plano alimentar (refeições e o que comer em cada uma) e o dia a dia: "segui", "segui em parte", "fugi" | ingredientes viram lista de compras em Listas; horários das refeições podem ir para a Agenda |
| **Remédios** | nome, dose, horários e "tomei", com lembrete | lembretes pelo mesmo sistema da Agenda |
| **Consultas, exames e check-ups** | consultas, dentista, exames e check-ups, com data, local, anotações e intervalo para repetir | entram na Agenda sozinhos (como Carreira); sugere o próximo check-up; o resultado pode virar nota |
| **Peso e medidas** | peso, cintura e outras medidas, com gráfico de evolução | opcional; nunca aparece no Início sem a pessoa pedir |

## Dieta (pedido do Leonardo, 09/11)
A ideia é ter a dieta **dentro** do módulo, para seguir no dia a dia.

**Plano alimentar**
- Um ou mais planos (ex.: "Dieta da nutricionista", "Semana de treino"); só um fica **em uso**.
- Cada plano tem **refeições** (café da manhã, lanche, almoço, lanche da tarde, jantar, ceia), com horário e o que comer.
- Cada refeição pode ter **opções** ("ou isto, ou aquilo"), como as dietas de nutricionista costumam ter.
- Campo de anotação livre (orientações, substituições, o que evitar).
- Pode ser diferente por dia da semana (opcional; o padrão é igual todos os dias).

**No dia a dia**
- Tela "Hoje": as refeições do plano em ordem, com um toque para marcar **segui · em parte · fugi**, e a opção escolhida.
- Campo rápido para anotar o que comeu fora do plano (sem contar calorias por padrão).
- Resumo da semana: quantas refeições seguidas, em parte e fora do plano.

**Ligações**
- **Listas:** botão "Gerar lista de compras" junta os ingredientes do plano da semana numa lista de Mercado (parte opcional, pode vir depois).
- **Agenda:** horários das refeições podem aparecer como lembrete (desligado por padrão).
- **Revisão semanal:** linha "Dieta: X de Y refeições seguidas".

**Cuidados da Dieta**
- O app **não monta dieta nem dá conselho**: a pessoa escreve o plano (o dela ou o da nutricionista).
- Calorias e macros (proteína, carboidrato, gordura) ficam **fora da primeira versão**; se entrarem depois, ficam escondidos por padrão, como o peso.
- "Fugi" não tem cor de erro nem aviso: é só registro.

**Decidido em 15/11 (Leonardo: "opcional para ambos os casos"):**
1. **Origem do plano:** as duas. Ao criar o plano, escolher "Da nutricionista" (copiar o plano pronto; campo opcional com nome e data da consulta) ou "Montei eu". Muda só o rótulo e a dica; a tela é a mesma.
2. **Dias diferentes:** opcional. O padrão é "igual todos os dias"; quem quiser liga "dias diferentes" e cria variações (ex.: dia de treino × dia de descanso), escolhendo quais dias da semana usam cada uma. No "Hoje", o app mostra a variação do dia e deixa trocar com um toque.

## Dieta × Receitas (15/11; N1.2a pronta na v0.68, N1.2b na v0.69)
**Regra:** a receita continua morando em **Listas** (tipo "receita", com porções, ingredientes e preparo); a Dieta só **aponta** para ela. Nada duplicado.
- **No editor do plano:** em cada refeição (e em cada opção "ou isto"), botão "Ligar receita", que escolhe uma receita de Listas. Pode ter mais de uma.
- **No Hoje e na aba Dieta:** a refeição mostra "📖 Receita: Omelete de legumes"; tocar abre a receita em Listas (porções, ingredientes, preparo).
- **Lista de compras da semana:** botão "Gerar lista de compras" na aba Dieta junta os ingredientes das receitas ligadas às refeições da semana (quantas vezes cada uma aparece), usando o "mandar para a lista de mercado" que já existe nas receitas.
- **Criar receita a partir da refeição:** "Nova receita" no editor cria a receita em Listas já com o nome da refeição.
- Receita apagada em Listas: a ligação some sozinha, a refeição continua.

**Partes:** N1.2a ligar e abrir receita (P) · N1.2b lista de compras da semana (M, junta com o "Depois" da Dieta). **Afeta:** Listas (receitas e lista de mercado).

## Meta e plano de sono (M64, feito na v0.342.0)
- **Regras** em `src/planoSono.ts` (testes em `planoSono.test.ts`), telas em `src/modules/PlanoSono.tsx`. Dados: `health.sleepGoal` (minutos, 420 de início) e `health.sleepPlans`.
- **Um dia só:** a noite em que se acordou nele mais os cochilos dele. Vale igual na barra, em Progresso e no resultado do plano. A média das noites continua sem cochilos.
- **Plano:** começa na **primeira noite** escolhida e conta os N dias seguintes (os dias em que se acorda). Até 90 dias e 6 faixas; duas faixas no mesmo horário não salvam. Um plano por vez: o + abre o que está em andamento.
- **Meta:** nos dias do plano vale o total dele, também ao olhar para trás.
- **Resultado:** média só dos dias anotados; hoje só entra quando bate a meta (ainda pode ter cochilo). **Encerrar hoje** guarda os dias que contaram; **Entendi** tira do Hoje e deixa em Progresso › Saúde, com **Repetir**.
- **Aviso:** toque **Plano de sono** (ligado de início, só existe com plano), de meia hora antes até o fim da faixa (a noite, até 3 horas depois); some ao tocar em Vou dormir, Acordei ou Cochilo. Passa por cima do silêncio, porque a hora de deitar costuma cair nele.
- **Ligações:** hábito Dormir no horário (`nightTarget`), widget Sono, Google Agenda (`bandsLeft`). **De fora:** criar bloco na Rotina, Jornada e Revisão.

## Divisão para construir
Ordem sugerida (cada parte com versão, testes e PR próprios):
1. **N1.0 Prévia visual:** versão P feita em 11/11 (Hoje, Consultas e check-ups, Dieta): https://claude.ai/artifact/LJRc3AgwWsTmuA8ymQCqEv. Aprovada pelo Leonardo; o resto (Histórico, menu do +, cartão no Início, Remédios, Medidas e selo no hábito) segue o documento.
2. **N1.1 Água e Sono:** pronto na v0.66 (15/11). Barra Hoje · Saúde · Histórico; + registra sono. Ficou para depois: ~~hábito "dormir no horário" marcado pelo sono~~ (v0.314.0) e cartão da Saúde no Início.
3. **N1.2 Dieta:** pronto na v0.67 (15/11). Ficou para depois: ~~hábito "Seguir a dieta" marcado sozinho~~ (v0.314.0), linha na Revisão semanal, lista de compras em Listas, ~~lembretes das refeições~~ (v0.341.0, toque **Refeições**, desligado de início) e ponto na Jornada.
4. **N1.3 Remédios:** pronto na v0.70 (15/11). Lembrete = aviso no Google Agenda na hora de cada dose (próximos 14 dias), enquanto não há notificações próprias (N3). "Na hora" ficou como "todas as doses do dia" para a Jornada (mais gentil). ~~Ficou para depois: estoque (quantos comprimidos sobram) e aviso de recompra.~~ **05/12 (v0.157.0):** \"a cada X horas\" (primeira dose + intervalo que divide o dia) e \"por N dias\" (fim e total calculados; o último dia completa as doses). Ciclo com pausa (21/7) anotado para depois. **24/12 (v0.341.0):** **Com pausa** (`cycle`, contado de "Começa em"; vale só com horários fixos) e **estoque** (`stock`: quantos ainda tem, quantos vêm na caixa e quantos por vez; `takeDoses` desconta e devolve; o sino avisa 7 dias antes de faltar e **Comprei** soma uma caixa). Limite conhecido: com o hábito ligado e um remédio só, os dias de pausa ficam sem marcação no hábito.
5. **N1.4 Consultas, exames e check-ups:** pronto na v0.71 (16/11, junto com N1.5). Agenda sozinha (`syncHealthEvents`, origem `saude/`); "Já fui" com retorno, pedidos de exame e repetir; check-up vencido sem consulta marcada vira "Marcar: …" hoje na Agenda. Abas da casa passaram a ser Dia (água e sono) · Dieta · Remédios · Consultas · Medidas (6 abas não cabiam).
6. **N1.5 Peso e medidas:** pronto na v0.71. Escondidos por padrão (Mostrar/Esconder na aba), gráfico de linha sem cor de bom/ruim, medidas próprias; nunca no Início e sem pontos na Jornada.
7. **Depois:** lista de compras da dieta em Listas; ligação com a Jornada.

**Navegação** (regra do app): abas no topo para as partes do mesmo conteúdo; barra de baixo com ferramentas do módulo (ideia: **Hoje · Saúde · Histórico**); botão + para criar (registro, refeição, remédio, consulta, medida) e, por último, Categorias se houver.

## Módulo à parte? (decidido em 09/11: sim)
Saúde é um **módulo próprio**, não uma aba do Núcleo nem da Agenda:
- Núcleo é o que você **pratica**; Saúde é o que você **acompanha**. Juntar deixaria o Núcleo grande demais.
- Saúde tem dados próprios (remédios, dieta, exames, medidas) que não cabem em hábito nem em compromisso.
- As ligações (hábitos, treinos, Agenda) fazem tudo conversar sem trocar de módulo.

## Consultas, exames e check-ups (09/11)
**Tipos:** consulta (médico, com especialidade), dentista, exame, check-up e outro.

**Cada um tem:** data e hora, profissional ou clínica, local, especialidade, motivo, anotações, "o que levar" (ex.: exames antigos, jejum) e, depois, o resultado (texto; anexar arquivo fica para depois, junto com M14).

**Na Agenda, sozinhos** (igual a Carreira, N8.5): tudo com data aparece na Agenda e se atualiza; some se for excluído. Tocar abre a ficha na Saúde. Sem botão "Pôr na Agenda".

**Check-ups que se repetem:** cada tipo pode ter um **intervalo** (ex.: dentista a cada 6 meses, check-up a cada 1 ano, oftalmologista a cada 2 anos).
- Ao marcar uma consulta como **feita**, o app sugere a próxima: "Próximo dentista por volta de mai/2027. Lembrar?".
- Cartão **"Próximos check-ups"** na Saúde: o que está marcado, o que está perto de vencer e o que está atrasado ("Dentista: última há 8 meses"), sem cor de alarme.
- Enquanto não tem data marcada, o lembrete aparece em **Próximos** da Agenda no mês previsto, como "marcar dentista".

**Depois de feita:** "Como foi" (anotação), retorno (data, vira nova consulta) e pedidos de exame (viram exames a marcar).

## Ligação com Hábitos e Treinos (09/11)
**Regra:** cada dado mora em **um lugar só**; os outros módulos **mostram e marcam** esse mesmo dado. Ninguém precisa trocar de módulo nem registrar duas vezes. É o mesmo jeito que já funciona hoje entre Hábitos e Mente/Corpo (hábito ligado a uma prática é marcado sozinho).

| Hábito (Núcleo) | Dado mora em | Como se ligam |
|---|---|---|
| Beber água (meta em ml) | Saúde › Água | o mesmo número: tocar "+250 ml" no cartão do hábito soma em Saúde, e somar em Saúde enche o anel do hábito |
| Dormir no horário | Saúde › Sono | marcado sozinho ao deitar até o horário do hábito, com 15 min de tolerância; sem horário no hábito, vale o de Você (v0.314.0) |
| Tomar remédio | Saúde › Remédios | marcado sozinho quando todos os "tomei" do dia estão feitos |
| Seguir a dieta | Saúde › Dieta | marcado sozinho com todas as refeições do dia respondidas e no máximo 1 exceção (v0.314.0) |
| Treinar | Núcleo › Corpo (fichas) | já é assim: concluir a ficha marca o hábito. Saúde só **mostra** os dias com treino no resumo, sem guardar nada |

**Como fica para quem usa:**
- No hábito, o campo **"Ligado a"** (hoje: prática de Mente/Corpo) ganha as opções de Saúde: Água, Sono, Remédios, Dieta.
- No cartão do hábito aparece um selo pequeno (ex.: "💧 Saúde"); tocar no selo abre a parte certa de Saúde, mas marcar funciona dali mesmo.
- Em Saúde, cada parte mostra "hábito ligado: Beber água · 12 dias seguidos", sem duplicar a sequência.
- Treinos continuam no Núcleo (Corpo e, depois, fichas próprias do M6). Saúde não ganha aba de treino; só um cartão "Treinos da semana" que lê do Núcleo.

**Dados antigos:** quem já tem um hábito de água com quantidade recebe **uma pergunta** ao abrir Saúde pela primeira vez: "Ligar o hábito Beber água à Saúde?". Se sim, o histórico do hábito vira o histórico de água (nada se perde). Se não, tudo fica como está.

**Mapa dos módulos (ao construir):** Saúde passa a entregar para Núcleo (marca hábitos ligados) e a usar de Núcleo (dias com treino).

## Cuidados
- **Nada de diagnóstico** nem conselho médico. O app só registra.
- **Peso e medidas ficam escondidos por padrão,** para não pesar em quem não quer ver esses números.
- Tudo fica **só no aparelho** e entra no backup.

## Com a Jornada
- Tomar o remédio na hora e beber a meta de água contam como missões do dia (+**Resistência**).
- Seguir as refeições do plano pode contar como missão, mas **"fugi" nunca tira pontos**.
- Peso e medidas **não dão recompensa**, para não incentivar metas pouco saudáveis.

## Barra da Saúde (06/12, v0.171.0; trocada pelo M66 na v0.219.0)
Dia (água e sono) · **Saúde** (abas Dieta · Remédios · Consultas · Medidas) · Hoje (registro do dia + semanas). O Histórico virou o fim do Hoje, porque os dois mostravam quase o mesmo (pedido do Leonardo).

## Hoje · Saúde · Registros (M66 + M67, v0.219.0, 14/12)
- **Barra:** Hoje (`#/saudehoje`: água, sono, remédios, dieta, próximas consultas e meta de água) · **Saúde** · **Registros** (`#/saudereg`). `#/saudedia` abre o Hoje; `#/saudehist` abre Registros.
- **Registros:** uma semana por vez com `WeekNav` (setas, deslizar, "Escolher semana"). Análise: água (dias na meta e média × meta), sono (média × recomendado de 7 a 9 h, `SLEEP_MIN`/`SLEEP_MAX`; dias na meta, com os cochilos, desde a v0.342.0), remédios, dieta e diferença para a semana passada. Dia a dia em linhas (sono, água, remédio, dieta), do mais novo ao mais antigo; abaixo da meta em laranja. Tocar no dia abre a janela do dia: água, noite e cochilos (corrigir ou anotar). Regras: `healthWeek`, `weekDays`, `diffOf` em `src/saude.ts`. Meta de sono própria fica para o M64.
- **Cochilo (M67):** no cartão do sono, ao lado de **Cochilo** (começa agora), **Registrar cochilo** abre a janela com Começou e Acordou.
- Prévia: https://claude.ai/artifact/1eHFWcde8t6U7FV9uJBG3i

## Saúde rápida (M60, v0.194.0, 08/12)
- **Noite em aberto** (`health.sleepOpen`): "Vou dormir" grava dia e hora de deitar; "Acordei" fecha a noite no dia em que acordou. Noite aberta há mais de um dia é ignorada. Regras em `src/saude.ts` (`sleepMode`, `goToBed`, `wakeUp`, `fixBed`, `setSleepFeel`).
- **Cochilos** (`health.naps`, `health.napOpen`): por dia, separados da noite; não entram nas médias (`nightsAverage`, `healthWeeks`).
- **Água**: `fairStep` impede que um toque some a meta inteira (volta a 250); `fillWater` marca a meta de uma vez.
- **Telas**: cartão `saude` no Início (`HealthHomeCard`), Saúde › Dia com Água, Sono, Últimos 7 dias (abas Sono · Água) e Meta de água; + da Saúde ganhou "Cochilo".
