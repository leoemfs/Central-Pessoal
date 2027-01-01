# E114: Menos telas por módulo

**Pedido (Leonardo, 01/01):** juntar telas cujas informações se sobrepõem, usar o modo grade onde a lista fica comprida e chegar a um número padrão de abas que caiba sem rolar (5 ou 7?) no celular, no tablet em pé e no computador.

**Situação:** ideia, com proposta; nada construído. Depende do [E112](barra-fixa.md) (barra única de abas).

## Regra proposta
- **Até 4 abas por módulo.** Medido com a letra da prévia: 4 abas ocupam de 308 a 357 px e cabem num celular de 360 px; 5 ocupam de 380 (nomes curtos) a 473 px (Finanças); as 7 de Corpo e mente, 560 px.
- **As mesmas abas em todos os aparelhos.** Mudar a quantidade conforme a tela traria de volta a confusão que o E112 resolve. No tablet e no computador, o espaço a mais mostra mais conteúdo lado a lado (`<Cols>`).
- **Telas de dentro (ideia do Leonardo, 01/01):** uma aba pode ter de 2 a 3 telas dentro, em nomes com traço embaixo, logo abaixo da barra (ex.: Hábitos: Meus hábitos · Práticas · Progresso). **Só um nível:** tela de dentro não tem outras dentro. A 1ª é sempre a mais usada, porque abre sozinha.
- **Juntar só o que responde à mesma pergunta**; juntar por juntar só troca aba por tela comprida.
- **Grade** para itens que se reconhecem pelo nome ou pelo progresso (caixinhas, contas, metas, treinos; já existe no ⋮ de várias telas). **Lista** para o que se lê por data e valor (despesas, compromissos, tarefas).

## Proposta (46 → 37 abas), na [prévia](https://claude.ai/artifact/UEaXCabwNETwHh7WVckJB6) em "Até 4 abas"
4 é o máximo, não a meta: módulo com 2 ou 3 fica com 2 ou 3.

| Módulo | Hoje | Ficaria | O que se junta |
|---|---|---|---|
| Corpo e mente | 7 | Hoje · Hábitos · Rotinas · Saúde | Hábitos: Meus hábitos · Práticas (Treino + Mente, em grade) · Progresso. Rotinas: Hoje · Semana · Modelos. Saúde: Hoje · Registros |
| Finanças | 5 | Mês · Caixinhas · Controle · Contas | Mês: Despesas · Receitas. Controle: Orçamento · Relatórios. Contas: Contas · Cartões |
| Evolução | 5 | Metas · Revisões · Perfil | Metas: Ativas · Grandes · Concluídas |
| Eventos | 4 | Eventos · Desafios · Compromisso | Eventos: Em andamento · Anteriores |
| Carreira | 4 | Trabalho · Currículo · Vagas | Metas já é só um atalho para Evolução |
| Agenda | 3 | Calendário · Tarefas · Próximos | **Um mês só para as três** (regra abaixo) |
| Diário | 3 | Registros · Humor | Memórias ainda não existe; volta quando for feita |
| Estudos, Notas, Pessoas, Crescer, Destravar | 3 | sem mudança | |

## Grade ou lista continua opcional (Leonardo, 01/01)
- Fica no **⋮ › Ver em grade / Ver em lista** (`useListView`, E103), como hoje: nenhuma tela perde a opção ao ser juntada.
- **Cada tela de dentro guarda a sua escolha** (ex.: Práticas em grade e Meus hábitos em lista), uma para celular e tablet e outra para computador (E111). Práticas junta Treino e Mente: uma escolha só, herdando a de Treino.
- Ganha a opção: Meus hábitos. Sem a opção, por se ler por data, hora ou valor: Despesas, Receitas, Tarefas, Próximos, Calendário, relatórios e textos.

## Cada nível com a sua cara (Leonardo, 01/01)
- **Abas:** cápsula com a pílula verde que se arrasta.
- **Telas de dentro (subabas):** só o nome, com traço verde embaixo. Esse formato vale **só** para elas, nunca para as abas.
- **Filtros:** as fichas de hoje, separadas e com contagem.

## Voltar e caminho (Leonardo, 01/01)
- **Abas e telas de dentro não entram na trilha do voltar.** De qualquer uma, a seta ‹ leva ao **Início**; o título é só o nome do módulo, sem "Finanças / Controle".
- **Continua tendo caminho e volta um nível:** o que se abre de dentro de uma tela (nota, livro, cartão, caixinha, pessoa) e os níveis de Estudos (área, trilha, tópico; **notebook e página**). O Leonardo confirmou em 01/01 que ali o histórico é muito útil: **não tirar**. O título segue com os dois últimos níveis ("Notebook / Página"), com o nome cinza tocável; dentro do item, as abas do módulo não aparecem. Volta para a aba e a altura de onde saiu.
- **Voltar do celular:** segue com "Volte novamente para ir ao Início" (E50), agora em qualquer aba do módulo. Com janela ou menu aberto, fecha primeiro.
- **Aberto por aviso, busca ou widget do Início:** o item volta para a tela de onde a pessoa veio, como hoje.
- **Afeta:** `router.ts`, `navStack.ts`, `crumb` em `moduleBar.ts`, a linha do caminho e as Guias no computador (E109, E110). Só na barra Fixa; na Dinâmica, conferir antes o que muda.

## Controle do mês (Leonardo, 01/01)
**Linha só dele, em pílula, um pouco maior que a de hoje (48 px)**, sem perder nada do `MonthNav`: setas, deslizar e tocar no nome para "Escolher mês" (com o ano inteiro onde já existe). Ao lado das telas de dentro, descartado: apertado.
Ordem do topo (Leonardo, 01/01): **abas → mês → telas de dentro → fichas de filtro**.

**Ao rolar para baixo** (com "esconder as barras ao rolar" ligado): ficam a barra de cima e as **telas de dentro**, que sobem para logo abaixo do título; somem as abas e o mês. Ao subir um pouco, tudo volta. Trocar de tela de dentro com o topo recolhido mantém recolhido. Hoje some o bloco inteiro (`.sticky-head`): é mudança de comportamento.
- **Mês ou semana de uma tela de dentro só** (Cartões, Registros da Saúde, Semana de Ciclos) fica **abaixo** das telas de dentro e rola com a lista; só o que vale para a aba inteira fica acima. Assim as telas de dentro não se mexem ao trocar uma pela outra.
- **Fichas de filtro** ficam por último e rolam com a lista. Tela mais cheia: Evolução › Metas › Ativas (abas, telas de dentro e filtro de área).
- Custo conhecido: as telas de dentro ficam uma linha mais alta em aba sem mês (ex.: Contas).
- Em aberto: com o topo recolhido, o mês não aparece; sugestão do Claude: mostrar no título ("Finanças · Jan") só nessa hora.

## Deslizar para o lado (proposta do Claude na prévia, 01/01; falta o Leonardo escolher)
**Contínuo:** no conteúdo, o dedo passa primeiro pelas telas de dentro; na última, segue para a aba do lado (Despesas → Receitas → Caixinhas → Orçamento…). Voltando, entra na última tela de dentro da aba anterior. Nas pontas do módulo, para.
- Ao passar para outra aba principal com o topo recolhido, o topo volta, para a pessoa ver onde está.
- Na pílula do mês, deslizar troca o mês; na cápsula, arrasta a pílula. Nada disso muda.

## Cada tela lembra onde parou (pedido do Leonardo, 01/01)
Trocar de tela de dentro ou de aba, por toque ou deslizando, e voltar: a lista continua na mesma altura. O topo segue recolhido ou à mostra, como estava, ao trocar de tela de dentro; ao trocar de aba, aparece.
- **Volta ao alto:** tocar de novo na que já está aberta, sair do módulo ou trocar o mês (a lista é outra).
- Primeira visita com o topo recolhido: começa do alto da lista, sem reabrir o topo.

**Efeitos (pedido dele):** nada se perde. Vidro, mola da pílula, abrir crescendo do cartão e demais efeitos continuam os do app; a prévia é simplificada.

## Agenda: um mês só (ideia do Leonardo, 01/01)
O mês fica embaixo das abas e vale para Calendário, Tarefas e Próximos; trocar de aba não muda o mês.
- **Tarefas:** as com prazo no mês. Para nada sumir: **atrasadas** aparecem no mês atual, e **sem prazo** no mês atual e nos seguintes. Mês passado mostra as concluídas.
- **Próximos:** mês atual, de hoje até o fim; mês futuro, inteiro; mês passado, o que teve. Cuidado: no fim do mês, o começo do seguinte ficaria de fora; no mês atual, mostrar sempre pelo menos os 7 dias seguintes.

## Cuidados
- A barra **Dinâmica** usa estas telas como ferramentas (Progresso, Grandes, Concluídas, Metas): decidir o que entra no lugar de cada uma antes de cada junção.
- Endereços antigos levam para a tela nova. Nada de dado muda.
- Um módulo por sessão, com prévia; esperar o uso do primeiro antes do seguinte. Ordem: Corpo e mente, Evolução, Finanças, os demais.

## Vale para todos (Leonardo, 01/01)
Tudo acima vale para **todos os módulos, telas e telas de dentro**. A prévia tem os 12 módulos (51 telas), com o mapa "Todas as telas" embaixo para abrir direto. Fora: Início, Jornada (barra própria) e Configurações.

## Ligações
Jornada (ações que abrem telas), widgets e avisos do sino que levam a telas juntadas, guias "Como usar", busca e Mapa dos módulos: conferir em cada junção.
