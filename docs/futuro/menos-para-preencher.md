# Menos coisa para preencher (E79)

> **Situação:** parte 1 (levantamento) feita em 24/12/2026, na v0.312.0, sem mexer no app. **Nada construído.** Falta o OK do Leonardo na ordem abaixo.
> Depois: **um módulo por sessão** (P ou M), sempre com a pergunta *"dá para registrar com 1 toque ou sozinho?"*.

**O que deu preguiça de preencher (Leonardo, 24/12):** hábitos, rotina e treino · água, sono e Saúde. Tudo isso é **Corpo e mente**.

## Resumo
- Num dia fictício com tudo registrado, são **no mínimo 57 toques**; **44 deles (3 em cada 4) são de Corpo e mente**. Combina com a preguiça anotada.
- Os três mais caros: **ficha de treino** (20 toques), **água** (8) e **dieta** (7).
- Início, Finanças, Humor, Agenda e Listas já têm registro de 1 a 3 toques pelos widgets.
- O maior defeito não é o número de toques: é **marcar a mesma coisa duas vezes** (hábito, rotina e treino).

## Quantos toques custa hoje
Contados a partir do Início, com os widgets de fábrica. **Medido** = feito no app num celular simulado, com dados fictícios. **Código** = lido no código, sem medir. "Texto" = campo que precisa digitar.

| Módulo | Registro | Toques | Texto | Como contei | Dá para ser com 1 toque ou sozinho? |
|---|---|---|---|---|---|
| **Corpo e mente** | Treino pela ficha (5 exercícios, 15 séries) | **20** | 0 | medido | Sim: "Fiz tudo" e "Já treinei" |
| | Água até 2 L, de 250 em 250 | **8** | 0 | medido | Já existe: tocar na **meta** marca o dia (2 toques), mas é escondido |
| | Dieta, 6 refeições de uma vez | **7** | 0 | medido | Sim: "Segui tudo hoje", mudando só as exceções |
| | Remédios, 3 doses de uma vez | **4** | 0 | medido | Sim: "Tomei os das 08:00"; o widget existe, mas vem desligado |
| | Peso | 4 | 1 | medido | Quase: abrir já com o último valor |
| | Sono sem ter tocado à noite | 2 | 0 | medido | Sim: confirmar os horários sugeridos no próprio widget |
| | Sono com Vou dormir e Acordei | 2 | 0 | código | Já é 1 toque de cada vez |
| | Um hábito, pelo sino | 2 | 0 | medido | Sim: com o widget Hábitos de hoje é 1 |
| | Um bloco da rotina | 1 | 0 | medido | Sozinho, quando o hábito ligado já foi marcado |
| | Três coisas boas | 3 | 3 | medido | Não: escrever é o exercício |
| **Finanças** | Gasto pelo widget | 2 | 1 (valor) | medido | Já está bom |
| | Despesa pelo **+** | **5** | **2** | medido | Sim: categoria já marcada e descrição opcional, como no widget |
| | Pagar conta (Paguei) | 1 no widget, 2 no sino | 0 | código | Já está bom |
| **Diário** | Humor | 1 | 0 | medido | Já está bom |
| | Atualização pelo **+** | 3 | 1 | medido | Já está bom |
| | Revisão da semana | abrir e salvar | até 4 | código | Em parte: só 1 campo é obrigatório |
| **Agenda** | Tarefa pelo **+** | 3 | 1 | medido | Já está bom (e por voz) |
| | Compromisso pelo widget | 2 | título, data e hora | código | A folha já entende "dentista sexta 15h" |
| **Notas e Listas** | Nota pelo **+** | 2 | 1 | medido | Já está bom (salva sozinha) |
| | Marcar item da lista (widget) | 1 | 0 | código | Já está bom |
| | Marcar item com preço | 2 | 1 (preço) | código | "Só marcar" pula o preço |
| **Pessoas** | Vi hoje (widget) | 1 | 0 | código | Já está bom |
| **Estudos** | Concluir tópico (widget) | 1 | 0 | código | Já está bom |
| **Carreira, Eventos, Jornada** | Não pedem registro todo dia | 0 | 0 | código | Leem os outros módulos |

**A conta dos 57:** treino 20 + água 8 + dieta 7 + remédios 4 + sono 2 + hábito 2 + rotina 1 = **44**; humor 1 + diário 3 + três gastos 6 + uma tarefa 3 = **13**.
É o **mínimo**: na vida real as doses e as refeições são marcadas em horas diferentes, e cada vez custa mais 1 toque para chegar lá.

## Onde a mesma coisa é pedida mais de uma vez
| # | O que | O que acontece hoje | Peso |
|---|---|---|---|
| 1 | **Hábito × Rotina** | Bloco **Feito** marca o hábito, mas **hábito marcado não marca o bloco**: a rotina continua pedindo "Feito" (visto no app) | alto |
| 2 | **Treino × Hábito × Rotina** | Treinar **pelo app** marca tudo. Marcar "Treinar" no hábito ou no bloco **não conta** na meta de treinos da semana (visto no app: segue "0 treinos") | alto |
| 3 | **Água × Rotina** | Bloco ligado ao hábito de água: **Feito** não soma água, e bater a meta não marca o bloco | médio |
| 4 | **Sono × Rotina × Hábito** | **Vou dormir** não marca o bloco do sono, e o bloco **Feito** não começa a noite. O hábito "dormir no horário" é marcado à parte (já está no M64) | médio |
| 5 | **Remédio** | A rotina mostra as doses, mas manda abrir a Saúde para marcar. Duas doses na mesma hora são dois toques | médio |
| 6 | **Dieta × Hábito** | O hábito "Seguir a dieta" não se liga à dieta (já está no M64) | médio |
| 7 | **Humor × o que o app já sabe** | As fichas **Sono** e **Exercício** são marcadas à mão, mesmo com a noite e o treino registrados (conversa com o I10) | baixo |
| 8 | **Humor × Diário × Três coisas boas × Revisão** | Quatro lugares para contar o dia. Todos viram registro no Diário, então nada se perde; falta um caminho só para a noite (conversa com o I8) | baixo |
| 9 | **Listas × Preços** | "arroz 5 kg" da lista não se liga ao "Arroz branco 5 kg" de Preços | baixo |
| 10 | **Onde anotar uma ideia** | Notas, Diário, Notebook, reuniões e Despejar (Destravar). O I7 já deixa virar tarefa ou compromisso | baixo |

**Já funciona sozinho (não mexer):** água ligada ao hábito · todas as doses do dia marcam o hábito de remédio · prática concluída marca hábito e bloco · ritual no automático · contas, consultas, carreira e estudos entram na Agenda.

## Ordem recomendada (uma sessão cada)
Mudou em relação à sugestão de 14/12: **Corpo e mente passa na frente**, em duas sessões, porque é onde estão os toques, a repetição e a preguiça.

| Ordem | Sessão | O que propor | Tam. |
|---|---|---|---|
| **1** | **Corpo e mente A: marcar uma vez só** | Hábito marcado conclui o bloco (e desfazer desfaz) · sono e meta de água concluem o bloco deles · **Já treinei** (conta na meta sem abrir a ficha) · **Fiz tudo** na ficha de treino. Resolve 1 a 4 | M |
| **2** | **Corpo e mente B: Saúde em 1 toque** | Dieta **Segui tudo hoje** · remédio **Tomei os das 08:00**, também pela rotina · sono: confirmar os horários no widget · água: a meta à vista. Resolve 5. Fazer junto com o que couber do **M64** (hábitos da dieta e do sono, 4 e 6) | M |
| **3** | **Início** | Sugerir os widgets Hábitos de hoje e Remédios a quem usa os dois (hoje vêm desligados) | P |
| **4** | **Finanças** | Despesa pelo **+** com a categoria já marcada e a descrição opcional, igual ao widget | P |
| **5** | **Diário e Humor** | Fichas Sono e Exercício marcadas pelo app · um caminho só para fechar o dia (**I8** + **I10**). Resolve 7 e 8 | M |
| **6** | **Listas** | Ligar o item da lista ao produto de Preços. Resolve 9 | P |
| **7** | **Agenda, Pessoas** | Já estão bons: só conferir | P |
| **8** | **Carreira, Estudos, Jornada** | Por último | P |

As propostas são ideias: cada sessão começa detalhando a sua e pedindo o OK.

**Afeta (sessão 1):** Hábitos, Rotinas, Treino e Saúde (`habits.ts`, `rotinas.ts`, `practices.ts`, `saude.ts`); conferir Início (widgets), sino, Agenda (tarefas que a rotina cria), Revisão, Progresso e **Jornada** (não dar XP em dobro quando um toque marca os dois).

## Dá para fazer hoje, sem construir nada
- **Água:** em Corpo e mente › Hoje, tocar na **meta** (o "2.000 ml") marca o dia inteiro.
- **Hábitos:** no Início, ⋮ › **Avisos e widgets**, pôr Hábitos de hoje como **Widget**: cada um vira 1 toque no Início.
- **Remédios:** no Início, ⋮ › Personalizar › **+ Adicionar widget** › Remédios: 1 toque por dose.
