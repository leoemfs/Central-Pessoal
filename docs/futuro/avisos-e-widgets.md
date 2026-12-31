# Avisos e widgets (E69)

> **Status: feito. Parte 1 (sino e central) na v0.199.0; parte 2 (avisos e widgets no Início) na v0.200.0.** Prévia: https://claude.ai/artifact/6s5PPWo7HABHPDLPGQ7Zq9

## A ideia
O Início tem cartões de dois tipos misturados: os que só mostram (humor, mês, estudos) e os que pedem uma ação (conta vencendo, hábito por fazer, backup). A proposta separa os dois:
- **Aviso:** pede uma ação ou confirmação. Vai para a **central de avisos** (o sino).
- **Widget:** só mostra. Fica à vista no **Início**.

## Como funciona (o que a prévia mostra)
- **Sino no topo do Início**, ao lado do ⋮, com o número de avisos (vermelho se há vencido ou atrasado; verde se é só de hoje). Exceção à regra "nada solto no topo", pedida pelo Leonardo.
- **Abrir:** tocar no sino ou **puxar o sino para baixo** (vale mesmo com o Início rolado). A central abre **em tela cheia** e empurra a barra de baixo para fora da tela (v0.200.1; antes descia até acima da barra e as alças ficavam coladas). Com Vidro fosco ligado, usa o mesmo vidro das barras. Com a lista no fim, empurrar para cima fecha. **Fechar:** empurrar para cima, tocar fora ou em Fechar. A dica "puxe ↓" aparece até a primeira vez.
- **Grupos:** Vencidos · Atrasados · Hoje · Próximos dias.
- **Confirmações:** perguntas com dois botões (ex.: "O salário caiu?" Sim / Ainda não; "Netflix foi cobrada?" Sim / Não). "Ainda não" pergunta de novo no dia seguinte.
- **Deslizar:** para a direita, **feito**; para a esquerda, **dispensar** (some até mudar). Sempre com **Desfazer**.
- **Tocar num aviso** (fora dos botões) abre um menu compacto (08/12, pedido do Leonardo): **Adiar** (1 hora · Hoje à noite · Amanhã · Próxima semana; o aviso some e volta na hora escolhida), **Nova data** (muda a data de verdade no item: vencimento da conta, dia da tarefa ou do compromisso) e **Editar em <módulo>** (abre o item já para editar, ex.: Finanças › Contas, Agenda › Tarefas, Núcleo › Hábitos). Tudo com Desfazer.
- **Limpar** em cada grupo e **Limpar tudo** embaixo; **contas vencidas ficam** até serem pagas.
- **Avisos e widgets** (botão na central e no ⋮ do Início): para cada coisa que **pode ser os dois**, escolher **Aviso · Widget · Os dois · Desligado** ("Os dois": cartão no Início e aviso no sino, E80, v0.222.0). O que só pode ser widget (ou só aviso) **não aparece nessa lista** (pedido de 08/12); widgets saem e voltam pelo Personalizar cartões.
- **Widgets deslizam para a esquerda** para sair do Início, com Desfazer.
- **Widget Agenda** (pedido de 08/12): mostra a **semana** (7 dias com bolinhas nos dias com compromisso e os próximos 2) ou o **mês** (calendário com bolinhas), com a troca **Semana | Mês** no próprio widget.

## Divisão inicial
| Coisa | Pode ser | Começa como |
|---|---|---|
| Contas a vencer | aviso ou widget | aviso |
| Hábitos de hoje | aviso ou widget | aviso |
| Tarefas | aviso ou widget | aviso |
| Compromissos | aviso ou widget | aviso |
| Orçamento e vale | aviso ou widget | aviso |
| Hora da revisão | aviso ou widget | aviso |
| Confirmações (salário, cobranças) | só aviso | aviso |
| Backup e sincronização | só aviso | aviso |
| Humor do dia | só widget (fixo no alto) | widget |
| Seu dia, Agenda, Resumo do mês, Estudando agora, Listas fixadas, Objetivos, Jornada, Meu diário, Atalhos dos módulos | só widget | widget |

## Regra para módulos novos (e revisão dos atuais)
Todo módulo novo, e toda tela nova que gera algo com data ou pendência, passa por esta pergunta antes do PR (está na lista de `docs/padrao-do-app.md`):
1. **Tem algo que pede ação?** (vence, atrasa, precisa confirmar, ficou pendente) → vira **aviso**, com grupo (Vencidos, Atrasados, Hoje, Próximos dias), ação do botão e o que "feito" faz.
2. **Tem algo que vale ver de relance?** → vira **widget**, pequeno (meia largura) ou largo.
3. **Pode ser os dois?** → entra na lista **Avisos e widgets**, com o padrão escolhido.
4. Nada disso → anotar "sem aviso e sem widget" no documento do módulo.

### Revisão dos módulos atuais (08/12, sugestões; nada construído)
| Módulo | Avisos possíveis | Widgets possíveis |
|---|---|---|
| **Finanças** | conta vencida ou a vencer; fatura do cartão fechando; confirmar receita prevista (salário) e cobrança recorrente; orçamento passando de 90%; vale acabando | Resumo do mês; saldo das contas; caixinha "guardar hoje" |
| **Agenda** | compromisso próximo; tarefa atrasada ou de hoje | **Agenda da semana ou do mês** (novo); tarefas de hoje |
| **Núcleo** | hábito de hoje por fazer; hábito de ontem sem marcar (Fiz / Não fiz); rotina de agora | Seu dia; práticas da semana; sequência de hábitos |
| **Diário** | "Como foi seu dia?" à noite, se não houve registro | Meu diário (último registro); humor da semana |
| **Saúde** | água abaixo da meta à tarde; remédio na hora; "Acordei?" de manhã (sono) | água de hoje; sono da semana |
| **Estudos** | **feito (M72b): "n revisões para hoje"** (um por dia, só se houver); ciclo de estudo do dia; **feito (M80, v0.338.0): "Parte nova do Inglês"** (só quem já tem o curso; uma vez por parte; tocar abre Importar curso) | **Estudos hoje** (M72b, antes Estudando agora); horas da semana |
| **Listas** | lista de compras com itens há muito tempo (opcional) | listas fixadas |
| **Objetivos** | prazo de objetivo chegando; meta parada há semanas | Objetivos (progresso) |
| **Carreira** | reunião próxima; retorno de vaga para conferir | vagas em andamento |
| **Você** | completar o perfil (uma vez) | — |
| **Notas** | lembrete de nota (M52, quando existir) | notas fixadas |
| **Jornada** | missão do dia; baú para abrir | Jornada (nível e missões) |
| **App todo** | backup atrasado; sincronização com erro; hora da revisão semanal | atalhos dos módulos |

## Ligações
- **N3.3** (níveis de aviso) e **N3.1** (bolinha no ícone do app) usam a mesma lista de avisos.
- **M52** (lembrar mais tarde) pode criar avisos.

## Construção sugerida (G, 2 partes, cada uma numa sessão nova)
1. ~~**Sino e central de avisos:**~~ **feita na v0.199.0.** Como ficou: `src/notices.ts` (lista, grupos, dispensar, adiar, feito, nova data; teste em `notices.test.ts`), `src/Notices.tsx` (sino, central, deslizar, menu do aviso), `settings.notices` (dispensados por chave com a data do item, adiados até a hora; marcas com mais de 90 dias somem), endereço `#/<módulo>/editar/<id>` (`useEditLink` em `router.ts`) em Finanças, Tarefas, Agenda e Núcleo. Receitas abrem Finanças › Receitas (sem abrir a receita). Cobranças recorrentes de cartão ("Netflix foi cobrada?") ficaram para depois: hoje só o salário e as outras receitas previstas pedem confirmação. Na parte 2, os cartões de aviso do Início (contas, orçamento, vale, backup, nuvem, revisão) saem quando a escolha for "Aviso".
   Texto original: lista de avisos (`src/notices.ts`, regra pura com teste), sino com contagem, painel que desce até a barra, grupos, confirmações, deslizar, Limpar, avisos dispensados guardados (`types.ts`/`data.ts`, padrão em `normalize()`).
2. ~~**Avisos e widgets no Início:**~~ **feita na v0.200.0.** Como ficou: `src/widgets.ts` (lista do que pode ser os dois, `noticeKindOn`/`homeCardOn`, semana e mês da Agenda; teste em `widgets.test.ts`), `src/AvisosWidgets.tsx` (janela Avisos e widgets, widget Agenda, widget Atalhos), deslizar em `Cards.tsx` (`CardScreen swipeOut`), guia em `src/modules/InicioGuia.tsx`. Escolha em `settings.notices.modes` (sem nada = aviso) e `settings.notices.agendaView`. No computador, a coluna "Sempre à vista" também só mostra o que está como widget. Texto original: escolha Aviso · Widget · Desligado (lista só com o que pode ser os dois), widgets que deslizam para sair, widget Agenda (semana/mês), atalhos dos módulos como widget, guia "Como usar".

Afeta: `Dashboard.tsx`, `homeCards.ts`/`cardLayout.ts`, `App.tsx` (topo do Início), Configurações › Início, `types.ts`/`data.ts`, guia "Como usar"; módulos que geram avisos: Finanças, Agenda, Núcleo, Saúde, Estudos, Objetivos, Carreira, Jornada.

## E81: Início só com widgets (15/12)
- **Prévia simples (3 jeitos + Personalizar):** https://claude.ai/artifact/26jsiXEAwxzrqWaiMBhHpA (base: https://claude.ai/artifact/3uEDQgPbFDDpviQGfnnnqu).
  - **A · Uma cor por módulo** (recomendada): fundo de cada widget na cor do módulo.
  - **B · "Agora" em cima + grade:** pilha que muda com a hora do dia, deslizando para o lado.
  - **C · Escuro com ponto de cor:** cartões pretos, cor só no número, no ponto e nos botões redondos.
- **Tamanhos (regra revista 15/12, Leonardo):** a medida base é a **altura do P**.
  - **P** = **quadrado** (meia largura × 1 altura).
  - **M** = **retangular**, largura toda, **mesma altura do P**.
  - **G** = retangular, largura toda, **duas alturas do M**.
  - **Mini (só widgets "diferenciados")**: retangular e **mais baixo que P e M**; só para widgets que **apenas mostram** contador, percurso ou porcentagem (ex.: Água 1,2 L, sequência, progresso de meta). Largura a confirmar (meia ou toda).
  - **Widgets de ação** (com botão: + Gasto, ✓, +250…) só podem ser **P, M ou G**.
  - No Personalizar, o seletor mostra só os tamanhos que o widget aceita (Mini só aparece nos diferenciados).
- **Personalizar:** segurar um widget (ou ⋮ › Personalizar) entra no modo de edição: arrastar muda o lugar, × tira, P · M · G troca o tamanho, "+ Adicionar widget" abre a lista por módulo. Tamanho guardado no layout de cartões (padrão em `normalize()`).
- **Ordem de construção (uma sessão por módulo):** 1) Finanças (sobra do mês, + Gasto) · 2) Agenda (próximo compromisso, + Tarefa) · 3) Núcleo (hábitos de hoje, marcar ali) · 4) Tempo (N16). Depois Água/Saúde, Contas, Diário, Estudos.
- **Antes do 1º módulo:** base comum (tamanhos P/M/G na grade, modo Personalizar), em sessão própria.
- **Escolhido (15/12):** jeito **A** (uma cor por módulo). A pilha **"Agora"** da B entra como widget **opcional** (está na lista do "+ Adicionar widget", não fica fixa).
- **Cores e tema (15/12):**
  - **Colorido** e **Flat:** cada widget na cor do seu módulo.
  - **Monocromático:** os widgets usam tons da **cor de destaque** (fundo escuro do destaque, número e botões no destaque).
  - **Sem cor por widget:** no Personalizar, um ícone ao lado do P · M · G; tocar deixa aquele widget no cartão padrão (preto); tocar de novo volta à cor. Guardado junto com o tamanho (padrão: com cor, em `normalize()`).

### Widgets por módulo: proposta revista (15/12, pedido do Leonardo; **aprovada**; nada construído)
Prévia simples: https://claude.ai/artifact/EQz9rzjuqDaub2WgFo1r8d
Pedido: widgets **mais úteis e precisos**, **menos coisa para preencher**, **mais botões de um toque**, e **integração de verdade** (concluir no widget conclui no módulo e tira o aviso).

**Regras para todo widget**
1. **Um toque resolve:** o botão faz a ação direto, com **Desfazer**. Formulário só quando não tem jeito, e já vem preenchido (último valor, categoria mais usada, data de hoje).
2. **Número exato, não enfeite:** "Sobra R$ 1.240 · R$ 54/dia até o dia 31", "1,2 de 2 L", "3 de 5 hábitos"; nada de frase de apoio.
3. **Mesma ação do módulo:** o botão chama a mesma regra que o módulo e o sino já usam (`noticeDone`, `payExpense`, `toggleCheck`, `addWater`, `wakeUp`…). Como os avisos saem dos dados, **concluir no widget conclui no módulo e o aviso some sozinho** (com "Os dois", some dos dois lugares).
4. **Pendência à vista:** item que também é aviso ganha a cor de alerta no widget (vermelho vencido/atrasado), igual ao sino.
5. **Tocar fora dos botões** abre o módulo já na parte certa (`#/<módulo>/...`).

**Widgets (P = meia largura · M = largura toda, baixo · G = alto)**
| Módulo | Widget | Mostra | Botões de um toque | Tira o aviso |
|---|---|---|---|---|
| Finanças | **Sobra do mês** | sobra e quanto dá por dia até o fim do mês; G: últimos 3 gastos | **+ Gasto** (teclado de valor + 4 categorias mais usadas, a última já marcada: valor e pronto) · **+ Entrada** · G: **↺ repetir** um gasto | — |
| Finanças | **Contas a vencer** | próximas 3 contas e faturas, vencidas em vermelho | **Paguei** em cada uma | conta |
| Finanças | **Confirmações** | "O salário caiu?" | **Sim** · **Ainda não** | receita |
| Finanças | **Guardar hoje** | quanto guardar hoje na caixinha | **Guardei** (valor sugerido) | — |
| Finanças | **Orçamento** | categoria mais apertada: "faltam R$ 180 · R$ 12/dia" | — (abre o orçamento) | orçamento/vale |
| Agenda | **Próximo e hoje** | próximo compromisso com "em 2 h"; tarefas de hoje | **✓** em cada tarefa · **+ Tarefa** (só o título, para hoje) | tarefa |
| Agenda | **Semana · Mês** | o que já existe | **+ Compromisso** no dia tocado | — |
| Núcleo | **Hábitos de hoje** | bolinhas dos hábitos do dia, sequência | **tocar na bolinha marca** (de novo desmarca) | hábito |
| Saúde | **Água** | "1,2 de 2 L" em anel | **+250** · **+500** (o passo do módulo) | água (quando existir) |
| Saúde | **Sono** | à noite "Dormir"; de manhã "Acordei"; depois, horas da noite | **Vou dormir** · **Acordei** (hora de agora) | — |
| Saúde | **Remédios** | próximo remédio e horário | **Tomei** | remédio (quando existir) |
| Diário | **Como foi o dia** | 5 rostos | **tocar no rosto registra o humor**; "Escrever" é opcional | "Como foi seu dia?" |
| Estudos | **Estudando agora** | ciclo e tópico de agora; G com as horas de foco da semana | **Continuar** · **✓ Concluí** (16/12: o Revisar volta quando existir revisão de cartões) | — (feito, v0.257.0) |
| Listas | **Lista fixada** | itens por comprar | **✓** em cada item · **+ item** (só o nome) | — |
| Objetivos | **Objetivo** | barra e "faltam 3"; P = a mais perto de acabar (atrasada → prazo → maior %), M com 2, G com 4 e o resumo do ano (16/12) | **+1** (metas com número: quantidade do hábito, hábito a construir, passos de Carreira/Você), com Desfazer | — (feito, v0.258.0) |
| Jornada | **Jornada** (missão do dia) | nível, "2 de 5" missões e a próxima; M com o rosto e a barra; G com a lista do dia | **o botão da missão** (Fiz · Feita · Paguei · Guardei · Feito, com a regra do módulo de onde ela vem; Escrever e Abrir levam até lá), com Desfazer · **Abrir baú** quando houver | missão/baú (feito, v0.318.0) |
| Tempo (N16) | **Tempo** | **igual à prévia aprovada** (https://claude.ai/artifact/3uEDQgPbFDDpviQGfnnnqu): P, M e G (G com as horas e os 4 dias), sem mudar o desenho | — | "Hoje vai chover" |
| — | **Agora** (opcional) | pilha que muda com a hora (manhã: Sono e Água; tarde: Gasto e Tarefas; noite: Como foi o dia) | os botões do widget mostrado | os mesmos |

**Lista final (15/12, Leonardo):** os widgets desta tabela **mais** os que já existem no Início (Agenda Semana · Mês, Seu dia, Resumo do mês, Objetivos, Práticas da semana etc.), remodelados para seguir as regras acima quando fizer sentido.

**Saem ou mudam:** "Atalhos dos módulos" sai (E81); "Humor do dia" vira o widget **Como foi o dia**; "Contas a vencer", "Tarefas", "Hábitos de hoje" e "Compromissos" deixam de ser só listas e ganham os botões acima.

**O que muda na construção:** a base (P/M/G, Personalizar, cores) não muda. Cada sessão de módulo constrói os widgets dele com esta tabela: 1) Finanças 2) Agenda 3) Núcleo + Saúde (são pequenos) 4) Tempo 5) Diário, Estudos, Listas, Objetivos, Jornada (**todos feitos**; a Jornada fechou a lista na v0.318.0). Teste de cada ação: o widget conclui → o aviso some (`notices.test.ts`).

### Visual de referência e pilhas (15/12, Leonardo)
- **Visual dos widgets:** o da prévia https://claude.ai/artifact/26jsiXEAwxzrqWaiMBhHpA (jeito A) "ficou perfeito": fundo escuro na cor do módulo, rótulo pequeno em cima, número grande, botões em pílula (cheio = ação principal, contorno = secundária), hábitos em fichas tocáveis. A prévia de um toque (https://claude.ai/artifact/EQz9rzjuqDaub2WgFo1r8d) vale para **o que os botões fazem**, não para o desenho.
- **Prévia simples das pilhas:** https://claude.ai/artifact/6RNATyruK9AYUwaDvX5CXr
- **Pilhas (como no iOS):** widgets **do mesmo tamanho** podem ser empilhados num lugar só.
  - **Deslizar para cima/baixo** na pilha troca o widget (bolinhas na lateral mostram quantos há e qual está à vista).
  - Exemplos: vários widgets de **Hábitos** (hábitos de hoje, práticas da semana, sequência) numa pilha; **Agenda** (próximo e hoje, semana, mês, tarefas) em outra.
  - A pilha "Agora" vira **uma pilha comum** com a opção **"Girar sozinha"** (mostra o widget da hora do dia: manhã Tempo/Água, tarde Agenda/Finanças, noite Diário).
- **Personalizar no estilo do iOS:**
  - **Segurar** qualquer widget: tudo treme; × tira; P · M · G troca o tamanho; "sem cor" ao lado.
  - **Arrastar** muda o lugar; os outros abrem espaço na hora.
  - **Arrastar um widget em cima de outro do mesmo tamanho cria a pilha** (de tamanho diferente, só troca de lugar).
  - **Tocar numa pilha** no Personalizar abre **Editar pilha**: lista dos widgets, arrastar para mudar a ordem, deslizar para tirar, "+ Adicionar", e a chave **Girar sozinha**. Tirar todos menos um desfaz a pilha.
  - **"+ Adicionar widget"** por módulo, mostrando cada widget já no tamanho escolhido.
- **Dados:** cada lugar da grade guarda `{ tamanho, semCor, widgets: [ids], girar }` (um widget sozinho é uma pilha de 1); padrão em `normalize()`.
- **Construção:** a base passa a ter 2 sessões: **1) grade P/M/G + Personalizar (segurar, arrastar, ×, tamanhos, sem cor, adicionar) + cores** · **2) pilhas** (deslizar, juntar arrastando, Editar pilha, Girar sozinha). Depois, um módulo por sessão.

### Base, parte 1: construída (v0.224.0, 15/12)
- **Grade** de 2 colunas com **alturas fixas, como no iPhone** (15/12, Leonardo): **P = quadrado pequeno** (meia largura), **M = largura toda com a altura do P**, **G = quadrado grande** (largura toda, o dobro da altura). Cada widget desenha o seu P, M e G (`sizes` no `CardDef`, ligado em `Dashboard.tsx`). **Até ser remodelado, o cartão antigo aparece só como G, inteiro e sem altura fixa**; no Personalizar, o P e o M dele ficam apagados ("em breve"). A escolha da pessoa fica guardada e vale sozinha quando o módulo ganhar a versão (`shownSize` em `widgetGrid.ts`).
- **Regra (15/12, Leonardo):** **P = resumido e simples** (cabe bem no quadrado), **M = mais conteúdo e ações diretas**, **G = ainda mais ações, contadores e marcadores** (aproveita o desenho do cartão atual). Cada tamanho pode ter **conteúdo próprio** (um widget novo para o P, outro para o G), não só o mesmo conteúdo esticado ou encolhido. Vale para as sessões dos módulos.
- **Personalizar:** segurar (0,45 s) entra no modo e já levanta o widget; no modo, segurar um instante (0,16 s) e arrastar; a tela rola sozinha perto das bordas. × (com Desfazer), P · M · G, botão de cor ("sem cor") e "+ Adicionar widget" (por módulo, mostrando o widget no tamanho escolhido). "Restaurar padrão" volta à grade padrão.
- **Convites** (Rotina, Dia livre, Metamorfose, Monte o app, Convite do Diário, Perfil) ficam fora da grade, em cima; ligar e desligar segue em Configurações › Início. **Dia livre tem chave própria desde a v0.317.0** (Configurações › Início › Dia livre).
- **Dados:** `settings.homeGrid` (nulo até a primeira mudança: sai da ordem antiga de `settings.cards.inicio`). Regras em `src/widgetGrid.ts`; tela em `src/WidgetGrid.tsx`.
- **Saiu:** o widget Atalhos dos módulos e o deslizar para a esquerda no Início (o × do Personalizar faz isso).
- **Computador:** a alça ⋮⋮ e a coluna "Sempre à vista" continuam.

### Base, parte 2: pilhas construídas (v0.226.0, 15/12)
- **Fora do Personalizar:** a pilha é uma caixa que rola para cima e para baixo e **para em cada widget**; **bolinhas na lateral** (fora do cartão, à direita) mostram quantos há e qual está à vista; tocar numa bolinha leva até o widget. A altura acompanha o widget à vista (cartões antigos não têm altura fixa). Widget sem nada para mostrar some da pilha; pilha toda vazia some.
- **Juntar:** no Personalizar, arrastar um widget até o **meio** de outro **do mesmo tamanho na tela** marca o de baixo (contorno) e, ao soltar, cria a pilha no lugar dele (com o tamanho e a cor dele); o solto fica em cima. Na **borda** do mesmo tamanho, parado um instante (0,35 s), só troca de lugar; de tamanho diferente, troca na hora, como antes.
- **Editar pilha:** a pilha mostra o número de widgets (canto de cima); tocar nela abre a folha: **arrastar pela alça** muda a ordem, **deslizar para o lado** (ou ×) tira da pilha e o widget **volta ao Início, solto, logo depois dela** (v0.252.1, 16/12; antes sumia), com Desfazer; **+ Adicionar** lista os widgets do mesmo tamanho (se já estava em outro lugar, sai de lá); chave **Girar sozinha**. Ficou um só: a pilha se desfaz (e Girar desliga). O × da pilha tira a pilha inteira; P · M · G e "sem cor" valem para a pilha toda.
- **Girar sozinha:** manhã (5h–11h59) Tempo e Água · tarde (12h–17h59) Agenda e Finanças · noite Diário; mostra o primeiro widget da pilha (na ordem dela) do módulo da hora; nenhum combina, o primeiro. Ao mudar a parte do dia vai sozinha; deslizar continua valendo. O widget Tempo entra quando existir (N16).
- **Funções** (`src/widgetGrid.ts`): `stackSlots`, `orderStack`, `unstack`, `addToStack`, `setGirar`, `dayPart`, `rotateIndex`; tela em `src/WidgetGrid.tsx` (`StackBody`, `EditStackSheet`).

### Catálogo e regra da central (15/12, aprovado)
- **Catálogo visual (M e G de cada widget):** https://claude.ai/artifact/FAEvNGSdtx54kGGYq5pZgf. É a lista de referência para as sessões de construção (já existe · remodelado · novo).
- **Regra:** toda **função principal** de um módulo tem um widget **ou** está no **+** do Início. Relatórios, histórico, editar detalhes e configurar continuam no módulo.
- **Novos aprovados:** **Anotar** (uma linha, salva como Nota ou Ideia), **Rotina de agora** (vira widget com Feito/Pular), **Saldos** (só números), **Vagas** (Carreira, Etapa ›). **Rotina de agora e Vagas feitas em 22/12 (v0.289.0):** a Rotina entra no topo da grade uma vez (o cartão fixo saiu); Vagas começa fora da grade.
- **Humor do dia fica** (favorito do Leonardo): mesmo cartão de hoje (rosto, "Hoje: Ótimo", detalhes, Editar), e no G a semana de humor. **Substitui** o "Como foi o dia" da proposta (não haverá os dois).
- **Não desperdiçar o que existe:** todos os cartões atuais viram widgets (Seu dia, Agenda Semana · Mês, Práticas, Vale, Para você, Meu diário, Convite do Diário, Hora da revisão, Estudando agora, Listas, Objetivos, Jornada…), só remodelados quando ganham botão. Convites que aparecem às vezes (Metamorfose, Monte o app, Perfil, Dia livre) seguem como estão. Sai só **Atalhos dos módulos**.

### Módulo 1: Finanças, construído (v0.229.0, 15/12)
- **Sobra do mês** (id `mes`, era "Resumo do mês"): P = sobra + "R$ X/dia até 31/12" + **+ Gasto**; M = o mesmo com "sobrando" + **+ Entrada**; G = + os 4 últimos gastos avulsos com **↺** (lança de novo, hoje). Sobra negativa em vermelho ("faltando").
- **+ Gasto:** folha curta com o valor e as **4 categorias mais usadas** nos últimos 90 dias (a última usada já marcada; fichas de escolha quebrando linha). O gasto entra hoje com o nome da categoria e **do mesmo jeito do último gasto dela** (cartão, Pix, conta); fora do cartão já nasce pago. **+ Entrada:** valor e fonte; entra hoje, já recebida, na conta da última entrada daquela fonte. Ambos com Desfazer.
- **Contas a vencer** (id `contas`): P = a próxima conta com **Paguei** e o número de contas; M = 2 contas; G = 5 contas e o total. Vencidas em vermelho. **Paguei** usa `payBill`, a mesma regra do "Feito" do sino (`noticeDone` passou a chamá-la): pagar no widget tira o aviso. Desfazer com `unpayBill`. Continua começando como aviso (Avisos e widgets).
- **Saldos** (id `saldos`, novo, começa fora da grade): P = total; M = 2 maiores contas; G = até 4 contas + barras do total no fim dos últimos 6 meses. Toque abre Contas.
- **Tocar fora dos botões** abre o módulo. **Desenho** em `src/widgetUi.tsx` (`W`, `WHead`, `WBig`, `WMeta`, `WRow`, `WSmallBtn`, `WBtns`; CSS `.wd-*`), para os próximos módulos usarem o mesmo visual.
- ~~Ficam para Finanças parte 2~~: feitos na v0.237.0 (abaixo).

### Módulo 1, parte 2: Finanças, construído (v0.237.0, 15/12)
- **Confirmações** (id `confirmar`, novo, começa fora da grade): P = a receita mais antiga a confirmar ("Salário caiu?", valor e "previsto 05/12", atrasada em vermelho) com **Sim** e **Ainda não**; M = 2 linhas e G = até 5, cada uma com os dois botões. **Sim** usa `confirmIncome`, a mesma regra do "Sim" do sino (recebida hoje, valor previsto): o aviso some; Desfazer com `unreceiveIncome`. **Ainda não** adia **o mesmo aviso** do sino até amanhã (`snoozeNotice`, chave `receita:<id>:<data>`), e o widget também esconde até lá. Sem nada: "Tudo certo". Toque abre Finanças › Receitas.
- **Orçamento** (id `orcamento`): P = a categoria mais apertada (a que passou primeiro, depois a de maior % usado; contas fixas por último), "R$ 180 faltam" ou "passou", R$/dia e a barra (verde, laranja, vermelha); M = 2 categorias com barra ("faltam R$ 41,50 · R$ 2/dia"); G = até 5 e "R$ 789 de R$ 1.400". Sem orçamento: convite para definir em Controle. Toque abre o Controle.
- **Vale** (id `vale`): P = saldo do vale e "R$ 27/dia até 01/01" (saldo baixo em vermelho); M = o mesmo com "recarga R$ 800" e a barra do saldo (com 2 vales ou mais, uma linha por vale); G = os vales e os **últimos gastos no vale**. Sem vale: convite para cadastrar. Toque abre Cartões.
- **Guardar hoje** (id `guardar`): P = a caixinha com o plano pendente, o valor e **Guardei**; em dia, "Em dia" e a próxima vez; M = 2 caixinhas, **Guardei** nas pendentes e "✓ próxima 01/01" nas em dia; G = até 5, com "R$ 900 de R$ 3.000" e a barra da meta. **Guardei** usa `saveNow` (guarda hoje o valor do plano, **conta como o plano**, a mesma regra do "Guardar" da caixinha); Desfazer volta a caixinha como estava (`undoSave`). Sem plano: convite. Toque abre Caixinhas.
- Os cartões antigos `BudgetAlerts`, `VoucherAlerts` e `SaveToday` saíram. Os avisos de orçamento e vale continuam no sino como antes (Avisos e widgets, "Orçamento e vale").
- **Correção na base:** a regra do Tempo que empurrava o conteúdo de todo widget G para baixo (`.wd-G { justify-content: space-between }`) passou a valer só para o Tempo; Contas, Saldos e os novos voltam a começar no topo.
- Regras em `src/finWidgets.ts` (com teste: Sim tira o aviso, Ainda não adia o aviso do sino, ordem do orçamento, vale, Guardei e Desfazer), tela em `src/modules/financas/FinWidgets.tsx`, visual novo em `.wd-bar`, `.wd-sub` e `.wd-sbtn.ghost` (botão de contorno).

### Módulo 2: Agenda, construído (v0.233.0, 15/12)
- **Próximo e hoje** (id `compromissos`, era "Compromissos"): P = o próximo compromisso, "em 4 h" e **+ Tarefa**; M = o mesmo com o dia (se não for hoje) e quantas tarefas há para hoje, **+ Tarefa** e **Ver dia** (`#/agenda/hoje`); G = o resto de hoje (o que já passou sai), as tarefas de hoje com **✓** e amanhã, até 6 linhas, com **+ Tarefa** e **+ Compromisso**.
- **Tarefas** (id `tarefas`): P = a próxima tarefa (atrasada em vermelho) com **✓ Feita** e "1 de 4" (feitas hoje de todas as de hoje); M = fichas das tarefas de hoje: tocar marca ✓, tocar numa feita reabre; G = abertas dos próximos 7 dias (até 5) com ✓. **✓ usa `finishTask`**, a mesma regra do "Feita" do sino (`noticeDone` passou a chamá-la): concluir no widget tira o aviso. Sempre com Desfazer (`reopenTask`).
- **+ Tarefa:** folha curta só com o título; entra para hoje, prioridade média. **+ Compromisso:** título, data (o dia tocado no calendário, ou hoje), horário (vazio = dia todo) e Me lembrar ligado, como no módulo. Ambos com Desfazer.
- **Semana · Mês** (id `agenda`, era o widget da E69): P = quantos compromissos hoje e o próximo, com **+ Compromisso**; M = a semana (tocar num dia escolhe o dia) e uma linha com o que há nele; G = a troca **Semana | Mês** (a mesma escolha `settings.notices.agendaView`) com a semana e a lista do dia escolhido, ou o mês inteiro e a linha do dia.
- **Tocar fora dos botões** abre a Agenda (Tarefas no widget Tarefas). O G também serve à coluna "Sempre à vista" do computador. O antigo `AgendaWidget` de `AvisosWidgets.tsx` saiu. Correção na base (`W` em `widgetUi.tsx`): tocar dentro de uma folha aberta pelo widget não abre mais o módulo.
- Regras em `src/agendaWidgets.ts` (com teste: o ✓ tira o aviso, + Tarefa vira aviso, Desfazer), tela em `src/modules/AgendaWidgets.tsx`, visual novo em `.wd-chips`, `.wd-seg` e `.wd-cal`.

### Módulo 3: Núcleo, construído (v0.235.0, 15/12)
- **Hábitos de hoje** (id `nucleo`, era "Núcleo de hoje"): P = o próximo por fazer, com **Fiz** e "2 de 5" (falhou no último dia: "não falhe duas vezes" em vermelho); M = fichas dos hábitos de hoje: tocar marca ✓, tocar de novo desmarca; G = as fichas + **Ontem sem marcar** com **Fiz** (marca ontem) ou, sem pendência de ontem, os que está **deixando** com os dias sem. **Tocar usa `toggleCheck`**, a mesma regra do "Fiz" do sino: marcar no widget tira o aviso. Desfazer devolve o hábito exatamente como estava (quantidades inclusive). Continua começando como aviso (Avisos e widgets).
- **Hábitos de hoje, G (E54, v0.377.0, 29/12):** **Deixando** aparece sempre, junto com Ontem sem marcar; cada linha tem **Recaí** (pergunta, registra o dia uma vez só, com Desfazer; no dia da recaída mostra "recaída hoje", sem botão) e tocar no nome abre o hábito (`#/nucleo/ver/<id>`). `habitRows` divide o espaço: quanto mais fichas, menos linhas, com "+N" no título.
- **Práticas da semana** (id `pratica`): P = total da semana, minutos de mente e treinos, e barrinhas dos dias; M = os 3 números (min de mente, treinos, movimento) e as barrinhas; G = o mesmo, as 3 últimas práticas e **Meditar** · **Alongar** (abrem a prática no Núcleo).
- **Sequência** (id `sequencia`, novo, começa fora da grade): dias seguidos com **todos** os hábitos do dia feitos; dia sem hábito programado não quebra nem conta, hoje pendente não quebra. P = "N dias", melhor e 7 blocos; M = 7 blocos com a letra do dia e "Tudo feito em X de 7 dias"; G = os últimos 28 dias. Bloco cheio = tudo feito, meio = parte, apagado = nada, tracejado = dia livre.
- **Tocar fora dos botões** abre o Núcleo. Regras em `src/nucleoWidgets.ts` (com teste: tocar tira o aviso, Desfazer, sequência), tela em `src/modules/NucleoWidgets.tsx`, visual novo em `.wd-stats` e `.wd-days`. O antigo cartão `WeekPractice` saiu.


### Saúde, construído (v0.243.0, 15/12)
- **Decidido (15/12):** Água e Sono são **2 widgets** separados; **Remédios começa fora da grade** (como Saldos).
- **Água** (id `saude`, era "Saúde (água e sono)", mesmo lugar): P = anel com % e "750 ml de 2 L" + **+250**; M = o mesmo com "faltam 1,25 L" + **+250** · **+500** (o passo e o dobro); G = + barras dos últimos 7 dias (abaixo da meta mais claras) e "meta em X de 7 dias". Com hábito de água ligado, grava no hábito. **Tocar tira o toque "Beber água"** que está à mostra no sino (o do próximo horário continua). Desfazer volta a água e o toque.
- **Sono** (id `sono`, novo): segue o mesmo modo da tela (`sleepMode`): à noite **Vou dormir**; com a noite em aberto, "00:20 deitou · há 7h" e **Acordei** (hora de agora); de manhã sem nada, **Registrar** (abre a folha do sono); depois, as horas da noite e "23:30 → 06:40". M com a média de 7 dias; G com as últimas 7 noites (abaixo de 7 h mais claras). O toque "Registrar o sono" some sozinho (`toqueDone`). Desfazer volta como estava. **Entra logo depois da Água**, uma vez, para quem já tinha a grade (`sonoIntoGrid`, marca `settings.sonoWidget`).
- **Remédios** (id `remedios`, novo, fora da grade): P = a próxima dose (nome, hora em vermelho se atrasada, dose) com **Tomei** e "1 de 3"; M = as 2 próximas por tomar; G = o dia inteiro (até 6), tomadas com ✓ (tocar desmarca). A mesma regra de Saúde › Hoje (`toggleTaken`, marca o hábito ligado). Sem doses hoje: "Nada hoje" e a de amanhã; sem remédio: convite para cadastrar. Ainda não há aviso de remédio no sino.
- **Girar sozinha:** Água e Sono contam como "saude" (manhã), embora morem em Corpo e mente (`rotateKey` em `widgetGrid.ts`).
- Tocar fora dos botões abre Saúde › Hoje. Regras em `src/saudeWidgets.ts` (com teste), tela em `src/modules/SaudeWidgets.tsx`, visual novo `.wd-ring`. O `HealthHomeCard` saiu.

### Diário, construído (v0.246.0, 15/12)
- **Decidido (15/12):** **Anotar entra nesta sessão e começa fora da grade** (como Saldos), em Notas.
- **Humor do dia** (id `humor`, mesmo lugar; substitui o "Como foi o dia" da proposta): sem humor hoje, os **5 rostos num toque** (M e G com o nome; P só os rostos, "Como está?"); tocar grava o humor de hoje (`setMood`, a mesma regra do Diário › Humor), com **Desfazer** (volta o humor e o título do registro ligado). Com humor: o rosto, **"Hoje: Ótimo"**, o que pesou ou ajudou (ou "anotado no Diário") e **Editar** (abre a folha com o mesmo editor do Humor: rostos, o que pesou, anotação). **G** com a **semana de humor** (últimos 7 dias, rosto ou ·) e a média no canto. **Diário trancado pelo PIN (E90, v0.333.0):** só os rostos e, marcado, "Anotado" com **Mudar**; nada do que foi registrado aparece.
- **Meu diário** (id `diario`): P = o último registro e "hoje/ontem" com **Nova**; M = os 2 últimos; G = os 4 últimos, com "N em 7 dias" no canto; **Nova atualização** abre o registro novo no Diário. Sem registro: "Nada escrito ainda".
- **Anotar** (id `anotar`, novo, fora da grade, módulo Notas): **uma linha** e os botões **Nota** e **Ideia** (Enter salva como Nota); a ideia entra em Ideias › Novas, como o "Anotar uma ideia…". Desfazer tira o que criou. G mostra as 3 últimas notas e ideias. Tocar fora abre Notas. **v0.255.0 (16/12):** botão **Lista** no meio (Nota · Lista · Ideia), com o menu compacto "Salvar em" (última lista marcada, + Nova lista); e **um widget por lista** (id `lista:<id>`, fora do catálogo fixo; receitas de fora): marcar itens, + Adicionar item (M e G), P com os 2 primeiros que faltam, "Lista completa". Regras em `src/listWidgets.ts`.
- **Girar sozinha:** Humor e Meu diário já contam como Diário (noite).
- Regras em `src/diarioWidgets.ts` (com teste), tela em `src/modules/DiarioWidgets.tsx`, visual novo `.wd-moods`, `.wd-moodweek`, `.wd-quick`. O `MoodCard` segue na tela do Humor e serve de editor na folha do widget.

### Módulo 4: Tempo (N16), construído (v0.236.0, 15/12)
- **Ligações (aprovadas 15/12):** widget Tempo P/M/G igual à prévia aprovada (https://claude.ai/artifact/3uEDQgPbFDDpviQGfnnnqu), no topo do Início para todos (quem já usava ganha uma vez, `tempoIntoGrid`/`tempoIntoLayout`); tela Tempo única, sem abas nem barra própria (⋮: Atualizar, Trocar cidade, Como usar); cidade em Configurações › Ajustes dos módulos; aviso "Hoje vai chover" (chance ≥ 60% no que resta do dia, uma vez por dia, chave `tempo:<dia>`, "Ok, entendi"); Avisos e widgets: **Hoje vai chover** (`chuva`, começa Os dois: Aviso tira o widget, Widget tira o aviso); sem internet, a última previsão guardada; **Jornada:** nada; **Agenda:** fica para depois (caixa de entrada).
- **Widget azul (v0.252.0, 16/12):** prévia aprovada https://claude.ai/artifact/4Ct5YTmoMJzfoMAc9oi3Dr. Fundo azul-céu de dia e azul-noite com estrelas à noite (`tp-day`/`tp-night`, pelo `isDay` da previsão), em qualquer tema com cor; desenhos do clima no P, no aviso de chuva do M e G, em cada hora e em cada dia.
- **P** = temperatura, condição e "Chuva às 15h" (sem chuva, máx/mín); **M** = temperatura, cidade, máx/mín, desenho do tempo e "Hoje vai chover à tarde" (sem chuva, a condição); **G** = o M com sensação, as horas de 3 em 3 (Agora · 12h · 15h · 18h · 21h · 0h, chance ≥ 60% em azul) e os próximos 4 dias. Sem cidade: "Toque para escolher a cidade" (abre a escolha).
- Previsão do Open-Meteo (`forecastUrl`, 8 dias) e busca de cidades (`geocodeUrl`); guardada no aparelho (`localStorage`, fora do backup), busca de novo a cada 30 min (`isStale`). Girar sozinha já mostra o Tempo de manhã (`DAY_PART_MODS`). Regras em `src/tempo.ts` (com teste: chuva, horas, dias, aviso, entrada na grade), rede em `src/tempoStore.ts`, tela e widget em `src/modules/Tempo.tsx`.

## E107: widgets em todos os tamanhos (31/12, pacotes 2 e 3 do `plano-geral.md`; nada construído)
Sete widgets ainda mostram "em breve" no Personalizar. O E81 já está aprovado (15/12); falta aprovar o desenho, numa **prévia simples** só para os dois pacotes. As medidas e o visual são os de sempre (`src/widgetUi.tsx`: `W`, `WHead`, `WBig`, `WMeta`, `WRow`, `WBtns`).

| Pacote | Widget | Hoje | Proposta |
|---|---|---|---|
| 2 | **Próximo aniversário** (`aniversario`) | só G | **P:** nome e "em 5 dias". **M:** foto, nome, idade que faz e a data, com o seguinte embaixo |
| 2 | **Faz tempo que não vê** (`faztempo`) | só G | **P:** uma pessoa e **Vi hoje**. **M:** duas pessoas, cada uma com **Vi hoje** |
| 2 | **Hora da revisão** (`revisao`; domingo e segunda) | só G | **P:** "Revisão da semana" e **Abrir**. **M:** o mesmo com um número da semana |
| 2 | **Agora só isso** (`agora`) | P e M | **G:** a tarefa, o menor passo, **Começar 2 min** e o que mais espera |
| 3 | **Seu dia** (`dia`; não sai do Início) | só G | **P:** a próxima coisa do dia. **M:** as duas próximas |
| 3 | **Para você** (`paravoce`) | só G | **P:** uma sugestão, tocar abre. **M:** uma sugestão com os botões dela |
| 3 | **Listas fixadas** (`listas`) | só G | **P:** a primeira lista e quantos itens faltam. **M:** duas listas |

- **Decidir na prévia:** **Listas fixadas** se repete com o widget de cada lista (`lista:<id>`, v0.255.0). Recomendação: manter, porque mostra todas as fixadas de uma vez.
- **O Grande de hoje** não tem altura fixa; ao ganhar `sizes`, passa a ter. Conferir o que não couber.
- **Mesma ação do módulo**, com Desfazer; o **Vi hoje** tira o aviso do sino.
- **Onde mexer:** `src/modules/Dashboard.tsx` (cartões), `BirthdayHomeCard` e `MissHomeCard` em `src/modules/Pessoas.tsx`, `NowWidget` em `src/modules/Destravar.tsx`, `ForYou` em `src/modules/Voce.tsx`, `PinnedLists` em `src/modules/Listas.tsx`. No fim do pacote 3, conferir se o "em breve" de `src/WidgetGrid.tsx` ainda serve para algo.
- **Testar em** 360 e 412 px, em 1280 px com os dois lados abertos, dentro de uma pilha e no Vidro.
- **Ligações:** avisos (Aniversários, Faz tempo e Hora da revisão são "Os dois" ou aviso), Pessoas, Destravar, Listas, Você e Revisão. Jornada: nada.
