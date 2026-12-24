# Menos coisa para preencher (E79)

> **Situação:** levantamento feito em 24/12/2026 (v0.312.0) e **ordem aprovada**. **Sessão 1 (Corpo e mente A) pronta na v0.313.0, sessão 2 (Corpo e mente B) na v0.314.0, sessão 3 (Início) na v0.315.0, sessão 4 (Finanças) na v0.316.0 , sessão 5 (Diário e Humor) na v0.319.0 e sessão 6 (Listas) na v0.321.0 (24/12).** **Sessão 7 (Agenda e Pessoas) conferida em 24/12, sem mexer no app:** o dia a dia está bom, com 3 pontos para corrigir, **esperando o OK** (abaixo). Depois: sessão 8, Carreira, Estudos e Jornada (P).
> Depois: **um módulo por sessão** (P ou M), sempre com a pergunta *"dá para registrar com 1 toque ou sozinho?"*.

**O que deu preguiça de preencher (Leonardo, 24/12):** hábitos, rotina e treino · água, sono e Saúde. Tudo isso é **Corpo e mente**.

## Como ficou a sessão 1 (v0.313.0)
Aprovado na conversa em 24/12, sem prévia. Regras em `src/umaVez.ts`; toda gravação passa por lá, então vale para qualquer lugar em que se toque (Início, sino, Rotinas, Corpo e mente, Jornada).

- **Hábito ↔ bloco:** marcar um marca o outro; desfazer também. Dois blocos do mesmo hábito no dia: cada um é marcado no seu horário, e marcar pelo hábito conclui os dois.
- **Água:** bater a meta conclui o bloco. **Feito** no bloco completa a água do dia (com vários blocos de água, cada um soma a sua parte); **Desfazer** tira só o que o Feito somou.
- **Sono:** **Vou dormir** ou registrar a noite conclui o bloco daquela noite, mesmo depois da meia-noite. **Feito** no bloco, entre 18h e 4h, grava a hora de deitar. O cochilo da tarde não conta como noite. O hábito "dormir no horário" ficou para a sessão 2 (M64).
- **Já treinei hoje:** botão em Corpo e mente › Treino, hábito ligado a Treino ou bloco de Treino. Os três são o mesmo treino: conta 1 na semana, sem tempo nem carga. Treino feito pela ficha entra no lugar dele e nunca é apagado por um Desfazer.
- **Fiz tudo:** marca todas as séries com as cargas da tela, sem descanso; o **Desfazer** volta às séries de antes. Terminou em menos de 5 minutos: o tempo não é guardado, porque o treino foi fora do app.
- **Jornada:** o bloco concluído por outro registro não dá XP de novo.
- **Conta nova:** o treino pela ficha cai de 20 para **6 toques**.

**Precisa estar ligado:** o hábito só conta como treino com **Prática ligada: Treino** (editar o hábito).

## Como ficou a sessão 2 (v0.314.0)
Aprovado na conversa em 24/12, sem prévia. Tudo com **Desfazer**.

- **Dieta, Segui tudo hoje:** marca "Segui" só nas refeições sem resposta; o que já estava marcado fica. Com alguma já marcada, o botão vira **Segui as outras 3**.
- **Remédios, Tomei os das 08:00:** aparece com 2 ou mais doses na mesma hora. Vale em Corpo e mente › Hoje, no widget e na **rotina**, onde as doses da mesma hora viraram uma linha só, com o ✓ ao lado (tocar de novo desmarca). O botão de cada dose continua no Hoje e no widget G.
- **Sono, Foi assim:** de manhã, sem registro, mostra os horários da última noite para confirmar, ou **Corrigir**. No widget P, o botão é **Sim**.
- **Água, Bati a meta:** botão com nome, no lugar de tocar no "2.000 ml". No widget P, o botão é **Meta**.
- **Do M64, os dois hábitos** (`src/saudeHabitos.ts`): **Seguir a dieta** (dia todo respondido, até 1 exceção; Em parte também conta como exceção) e **Dormir no horário** (até o horário do hábito, com 15 minutos de tolerância; vale para o dia em que a noite começou). Precisa **ligar**: a dieta em Saúde › Dieta, o sono no fim da aba Hoje. O cartão só aparece para quem já tem um hábito com esse nome. O que for marcado à mão no hábito continua valendo.
- **Toque do sino:** Registrar o sono e Beber água agora abrem a aba Hoje (abriam a Dieta).
- **Conta nova** (pela conta dos 57, sem medir de novo): água 8 → **1**, dieta 7 → **2**, remédios da mesma hora 4 → **2** (ou 1 no widget), sono 2 → **1**. Com o treino da sessão 1, o dia completo cai de 57 para cerca de **28** toques.

**Ficou de fora:** o Plano de sono do M64 (meta com cochilos, faixas e duração), que pede uma sessão só dele.

## Como ficou a sessão 3 (v0.315.0)
Aprovado na conversa em 24/12 (cartão no topo do Início), sem prévia. Regras em `src/widgetSugestao.ts`.

- **Cartão Marcar com 1 toque**, junto dos outros convites do Início: **Pôr no Início** em cada widget e **Agora não** para fechar. Os dois têm **Desfazer**.
- **Hábitos de hoje:** sugerido a quem marcou algum hábito nos últimos 7 dias. Rituais no automático não contam, porque não pedem toque. Ao aceitar, a escolha vira **Os dois**: widget no Início e aviso no sino.
- **Remédios:** sugerido a quem tem remédio em uso (sem fim, ou com fim de hoje em diante).
- **Onde entra:** logo depois da Água e do Sono (ou da Rotina). Widget que já está numa pilha não sai dela.
- **Não aparece** para quem já tem o widget (no Início ou na coluna do computador), para quem desligou os hábitos em Avisos e widgets, nem com Corpo e mente guardado ou trancado.
- **Cada widget é sugerido uma vez só** (`widgetHints` nas configurações). Quem disse Agora não aos hábitos ainda pode receber a sugestão de Remédios, se começar um tratamento.
- Dá para desligar em Configurações › Início › **Sugestão de widgets**.

## Como ficou a sessão 4 (v0.316.0)
Aprovado na conversa em 24/12, sem prévia. Mesmas regras do widget + Gasto (`quickCategories` e `expenseName` em `src/finWidgets.ts`).

- **Categoria já marcada:** a do último gasto avulso dos últimos 90 dias; sem nenhum, a primeira da lista. Contas fixas e parcelas não contam como "último gasto".
- **Descrição opcional** na despesa avulsa: vazia, entra o nome da categoria, e o campo avisa isso antes de salvar.
- **Ordem da janela:** Categoria e Descrição subiram para logo abaixo do valor (na Parcelada, depois da quantidade de parcelas), para uma categoria errada não passar sem ser vista.
- **Conta fixa e Parcelada:** a categoria também vem marcada, mas a descrição continua obrigatória, porque é o nome que diz qual conta é qual nos meses seguintes.
- **Não mudou:** o pagamento começa em Pix; editar uma despesa e lançar por voz.
- **Vale também** em Agenda › dia › Despesa, que usa a mesma janela.
- **Conta nova (medida no app):** de 5 para **3 toques** (+, Despesa, Salvar) e de 2 textos para **1** (o valor).

## Como ficou a sessão 5 (v0.319.0)
Aprovado em 24/12, com prévia simples (`docs/previas/e79-fechar-o-dia.png`). Regras em `src/fecharDia.ts` e `src/mood.ts`.

- **Fechar o dia:** uma folha com o rosto, as fichas, uma linha (ou **Três coisas boas**) e o resumo. **2 toques** bastam: rosto e **Fechar o dia**. Sem texto, não cria registro no Diário.
- **Onde abre:** no aviso das 21:30 (era "Escrever no Diário"), no **+** do Diário e no widget Humor do dia, das 20h às 4h. Fechou, o aviso e o botão somem.
- **Até as 4h** fecha o dia anterior, e o registro entra às 23:59 dele.
- **Domingo:** o segundo botão fecha o dia e abre a Revisão daquela semana. Já revisada, ele não aparece.
- **Seu dia (I8):** hábitos, tarefas, treino, sono, água e gastos, contados na hora. Também aparece no registro mais recente de cada dia do Diário. Módulo guardado ou trancado não entra. "Sem gastos" só para quem lançou despesa nos 30 dias anteriores.
- **Gastos:** a mesma conta da Revisão, então os 7 dias somam o gasto da semana. Conta que vence no dia entra, mesmo ainda não paga.
- **Fichas do app (I10):** **Exercício** com treino ou caminhada; **Sono** com menos de 7h, mais de 9h ou "Cansado". O motivo aparece embaixo. Desmarcou, não volta naquele dia (só se tocar em **Mudar**, que recomeça o humor do zero).
- **Texto editado no Diário fica protegido:** trocar o rosto ou uma ficha não volta mais o texto antigo nem recria registro excluído. Registro com fotos ou formatação só se edita no Diário.
- **Não mudou:** Humor de 1 toque, Três coisas boas em Mente e a Revisão.
- **Custo:** escrever uma atualização pelo + do Diário ganhou 1 toque, porque o + virou menu.

## Como ficou a sessão 6 (v0.321.0)
Aprovado na conversa em 24/12 ("sozinho; na dúvida, pergunta"), sem prévia. Regras em `src/lists.ts` (`parseItemText`, `linkOptions`, `readItem`, `chooseProduct`).

- **O defeito:** o app só lia a quantidade no **começo** ("5 kg arroz") e só ligava com o nome **igual**. "arroz 5 kg" virava um produto novo, em Outros e sem preço.
- **Liga sozinho** quando só um produto seu com preço começa com aquele nome, com aviso e **Desfazer**. O nome do produto aparece antes do preço ("Arroz branco · Melhor: R$ 27,90").
- **Tamanho no fim:** "arroz 5 kg" usa o preço do pacote de 5 kg; sem esse pacote, vira a quantidade. "2 arroz 5 kg" são 2 pacotes.
- **Pergunta (Qual é?)** embaixo do item com dois ou mais possíveis, ou só um parente de outro corredor ("leite" com só Leite condensado anotado). **Nenhum** não pergunta de novo.
- **Lembra da resposta** (`asked` no item): o próximo "arroz" entra ligado ao mesmo, sem aviso, enquanto o item respondido estiver em alguma lista de mercado.
- **Itens antigos** não mudam sozinhos: ganham a pergunta. Ao responder, o "Arroz 5 kg" sem preço que a lista tinha criado em Preços sai.
- **Trocar depois:** folha do item › **Produto em Preços**.
- **Vale também** no widget de lista, na voz, nos ingredientes da receita e na dieta (nestes, sem o aviso; dá para trocar na folha do item).
- **Quanto custou aqui?** já abre na embalagem do item.
- **De quebra:** "250 g" de um produto vendido por unidade contava 250 unidades na soma; agora conta 1.
- **Não mudou:** listas de compras (Roupas, Casa…) e a marca escrita no nome ("arroz Camil"), que ainda não é lida.

## O que a sessão 7 achou (conferência, 24/12, v0.321.0)
Lido no código e confirmado rodando as regras do app com dados fictícios, sem abrir as telas. **Nada foi construído.**

**Já está bom (não mexer):** tarefa e compromisso pelo **+** com **Escreva do seu jeito** ou por voz · ✓ da tarefa em 1 toque · **Vi** e **Falei** em 1 toque (Visitas, perfil e widget) · **Falei hoje** no sino · compromisso com pessoas pergunta "Você viu Pedro?" depois do dia · aniversários e visitas entram sozinhos na Agenda · pessoa nova só pede o nome.

**Proposta (M, sem prévia, um PR só):**

| # | O que acontece hoje | O que propor |
|---|---|---|
| 1 | **Diário × Vi:** marcar Pedro em **Com quem foi o dia** não conta como **Vi**. O sino ainda pergunta "Você viu Pedro?", o widget segue com "faz 2 meses" e a Revisão não mostra o encontro | Salvar o registro marca **Vi** no dia dele, com **Desfazer**. Serve também para o encontro de ontem, que sem compromisso na Agenda não tem onde marcar |
| 2 | **Compromisso × Visita:** "Almoço com Pedro" no sábado não segura o aviso "Pedro: faz 2 meses sem contato". Só a **Visita marcada** da ficha segura | Compromisso de hoje em diante com a pessoa vale como visita marcada: o aviso e o widget esperam |
| 3 | **+ Tarefa e + Compromisso dos widgets** não entendem a frase: "dentista sexta 15h" entra **hoje, o dia todo**, com a frase inteira no título; "pagar a internet sexta" vira tarefa de **hoje** | Pôr o mesmo **Escreva do seu jeito** da Agenda nas duas folhas curtas |

**Fica como está, de propósito:**
- Nome de pessoa no **Humor** não vira **Vi**: pode ser só alguém em quem você pensou.
- Compromisso com pessoa continua **perguntando** se você viu, sem marcar sozinho (decidido no N17.7).
- Botão **Mensagem** não marca **Falei**: abrir a conversa não é o mesmo que falar.

**Afeta:** Diário, Pessoas (`pessoas.ts`), sino (`notices.ts`), Agenda (widgets, `AgendaWidgets.tsx`); conferir a Revisão (Com quem você esteve) e a **Jornada** (o **Vi** vindo do Diário dá o mesmo XP do botão, uma vez por dia).

## Resumo
- Num dia fictício com tudo registrado, são **no mínimo 57 toques**; **44 deles (3 em cada 4) são de Corpo e mente**. Combina com a preguiça anotada.
- Os três mais caros: **ficha de treino** (20 toques), **água** (8) e **dieta** (7).
- Início, Finanças, Humor, Agenda e Listas já têm registro de 1 a 3 toques pelos widgets.
- O maior defeito não é o número de toques: é **marcar a mesma coisa duas vezes** (hábito, rotina e treino).

## O que a sessão 8 achou (conferência, 24/12, v0.321.1)
Carreira, Estudos e Jornada. Lido no código e confirmado rodando as regras do app com dados fictícios, sem abrir as telas nem contar toques. **Nada foi construído; esperando o OK.**

**Jornada: não precisa de nada.** Missões, XP e ouro saem do que já foi registrado nos outros módulos, há **Abrir todos** para os baús, e o bichinho nunca adoece se ficar sem cuidado.

**Já está bom (não mexer):** Concluí no widget Estudando agora · Estudar agora (abre o texto e liga o Foco) · Pular a explicação ao concluir · a rotina de estudos monta a semana sozinha · Etapa › no widget Vagas · combinados e entregas marcados em Agenda › Tarefas · reuniões, prazos e passos entram sozinhos na Agenda · currículo pelo LinkedIn ou pelos cursos concluídos.

**Proposta (sem prévia, um PR só):**

| # | Módulo | O que acontece hoje | O que propor | Tam. |
|---|---|---|---|---|
| 1 | Estudos | **Foco × Semana:** 45 min de Foco no tópico marcado para hoje, e a Semana segue em **0 min**, com o horário aberto. No dia seguinte ele "ficou para trás" | Foco de 10 min ou mais marca o horário daquele tópico no dia, **sem concluir o tópico** (ele volta para a fila). A meta da semana soma o tempo do Foco, sem contar duas vezes | M (1 a 3 juntos) |
| 2 | Estudos | **Concluir × Semana:** concluir o tópico no widget, no ciclo ou no notebook deixa o horário dele aberto, e ele aparece como atrasado | Concluir em qualquer lugar conclui o horário; desfazer desfaz | |
| 3 | Estudos | **Estudos × Rotina × Hábito:** nada do que se faz em Estudos marca o bloco **Estudos** da rotina nem um hábito de estudar | Foco de 10 min ou mais, horário marcado ou tópico concluído conclui o bloco do dia e o hábito com **Prática ligada: Estudos** (opção nova). O bloco **Feito** não conclui tópico | |
| 4 | Carreira | **Reunião que se repete:** a próxima só existe se você abrir a reunião e tocar em **Marcar a próxima**. Esqueceu, ela some da Agenda. A tela promete que "já marcam a próxima" | Passou o dia, o app cria a próxima sozinho, com os combinados em aberto | P |
| 5 | Carreira | **Avançar etapa** da vaga deixa o próximo passo antigo ("Entrevista · 20 de dez"), que fica como atrasado até apagar o texto, a data e a hora | Avançar limpa o passo que já passou, com **Desfazer** | P |
| 6 | Carreira | **Combinado × Tarefa:** concluir a tarefa que veio de um combinado não marca o combinado na reunião | Concluir marca os dois; desmarcar reabre os dois | P |
| 7 | Carreira | **Vaga Contratado:** só aparece "Parabéns!". Cargo, empresa e salário são digitados de novo em Trabalho atual, e o cargo outra vez no Currículo | Abrir **Novo emprego** já preenchido, com a opção de pôr no currículo | P |

**Se for para escolher:** os três de Estudos primeiro. São os únicos de todo dia, e os cursos novos vão aumentar o uso. O 7 é o mais raro.

**Fica como está, de propósito:**
- Explicação e perguntas ao concluir um tópico: escrever é o exercício (e dá para pular).
- Ler um livro no app não marca o hábito de leitura: o app sabe a página, não quanto tempo se leu.

**Afeta:** Estudos (`cronograma.ts`, `foco.ts`), `umaVez.ts`, Corpo e mente (hábitos e Rotinas), Carreira (`carreira.ts`) e Agenda (cópias automáticas, Tarefas); conferir Início (widgets Estudando agora, Vagas e Rotina), Revisão e **Jornada** (o bloco concluído por outro registro não dá XP de novo).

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
| | Compromisso pelo widget | 2 | título, data e hora | código | Sim: a folha do **+** entende "dentista sexta 15h", mas a do widget **não** (corrigido na sessão 7) |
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
| 11 | **Diário × Pessoas** (sessão 7) | **Com quem foi o dia** não conta como **Vi**; o sino pergunta de novo | médio |
| 12 | **Compromisso × Visita marcada** (sessão 7) | Compromisso com a pessoa não segura o aviso de contato atrasado; só a visita segura | baixo |
| 13 | **Estudos × Semana × Rotina × Hábito** (sessão 8) | O Foco e o Concluí não marcam o horário da Semana, o bloco Estudos nem o hábito de estudar | alto |
| 14 | **Combinado × Tarefa** (sessão 8) | Concluir a tarefa que veio do combinado não marca o combinado | baixo |
| 15 | **Vaga × Trabalho atual × Currículo** (sessão 8) | Contratado: cargo, empresa e salário digitados de novo | baixo |

**Já funciona sozinho (não mexer):** água ligada ao hábito · todas as doses do dia marcam o hábito de remédio · prática concluída marca hábito e bloco · ritual no automático · contas, consultas, carreira e estudos entram na Agenda.

## Ordem recomendada (uma sessão cada)
Mudou em relação à sugestão de 14/12: **Corpo e mente passa na frente**, em duas sessões, porque é onde estão os toques, a repetição e a preguiça.

| Ordem | Sessão | O que propor | Tam. |
|---|---|---|---|
| ~~**1**~~ ✔️ v0.313.0 | **Corpo e mente A: marcar uma vez só** | Hábito marcado conclui o bloco (e desfazer desfaz) · sono e meta de água concluem o bloco deles · **Já treinei** (conta na meta sem abrir a ficha) · **Fiz tudo** na ficha de treino. Resolve 1 a 4 | M |
| ~~**2**~~ ✔️ v0.314.0 | **Corpo e mente B: Saúde em 1 toque** | Dieta **Segui tudo hoje** · remédio **Tomei os das 08:00**, também pela rotina · sono: confirmar os horários no widget · água: a meta à vista. Resolve 5. Fazer junto com o que couber do **M64** (hábitos da dieta e do sono, 4 e 6) | M |
| ~~**3**~~ ✔️ v0.315.0 | **Início** | Sugerir os widgets Hábitos de hoje e Remédios a quem usa os dois (hoje vêm desligados) | P |
| ~~**4**~~ ✔️ v0.316.0 | **Finanças** | Despesa pelo **+** com a categoria já marcada e a descrição opcional, igual ao widget | P |
| ~~**5**~~ ✔️ v0.319.0 | **Diário e Humor** | Fichas Sono e Exercício marcadas pelo app · um caminho só para fechar o dia (**I8** + **I10**). Resolve 7 e 8 | M |
| ~~**6**~~ ✔️ v0.321.0 | **Listas** | Ligar o item da lista ao produto de Preços. Resolve 9 | P |
| **7** conferida em 24/12 | **Agenda, Pessoas** | O dia a dia está bom; 3 correções propostas, esperando o OK. Resolve 11 e 12 | M |
| **8** | **Carreira, Estudos, Jornada** | Por último | P |

As propostas são ideias: cada sessão começa detalhando a sua e pedindo o OK.

**Afeta (sessão 1):** Hábitos, Rotinas, Treino e Saúde (`habits.ts`, `rotinas.ts`, `practices.ts`, `saude.ts`); conferir Início (widgets), sino, Agenda (tarefas que a rotina cria), Revisão, Progresso e **Jornada** (não dar XP em dobro quando um toque marca os dois).

## Dá para fazer hoje, sem construir nada
- **Água:** em Corpo e mente › Hoje, tocar na **meta** (o "2.000 ml") marca o dia inteiro.
- **Hábitos e remédios:** desde a v0.315.0, o Início sugere os dois widgets sozinho. À mão:
- **Hábitos:** no Início, ⋮ › **Avisos e widgets**, pôr Hábitos de hoje como **Widget**: cada um vira 1 toque no Início.
- **Remédios:** no Início, ⋮ › Personalizar › **+ Adicionar widget** › Remédios: 1 toque por dose.
