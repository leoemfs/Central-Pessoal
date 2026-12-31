# 3 pontinhos (⋮) em todas as telas (E103)

Pedido do Leonardo em 30/12, com 2 prints (Finanças › Contas com o ⋮; Finanças › Controle só com o sino): "quero que a parte superior seja padronizada, a fim de colocar os 3 pontinhos sempre, nem que seja com um Como usar o módulo somente"; "deixar algumas configurações de visualização ali, em grade, em lista"; "em qualquer tela do app sempre os 3 pontinhos".

**Situação:** feito na v0.396.0 (30/12), as duas partes juntas, com o E102. **Mudou a regra** "⋮ só se houver ações extras" (`docs/padrao-do-app.md`, `CLAUDE.md` e o comentário de `src/menuItems.ts`).

## Como é hoje (visto no código em 30/12)
- O ⋮ só aparece quando a tela registra alguma ação (`usePageMenu`), tem cartões para personalizar ou tem busca própria. Sem nada disso, ele some, e a busca some junto.
- **Sem ⋮:** Controle, Contas (com uma conta só), Tarefas, Próximos, Humor, Rotinas, Progresso, Ciclos, Revisar, Grandes, Concluídas, Vagas, Aniversários, Visitas, Desafios, Compromisso, Seu personagem, Sua história, Guardados, Como usar o app, Eventos (na maior parte do ano) e telas de dentro de Estudos e de desafio de economia.

## Parte 1: ⋮ sempre (M)
- **Num lugar só:** `buildMenu` (`src/menuItems.ts`) e `src/App.tsx` completam o menu de qualquer tela. Tela nova já nasce com ⋮, sem precisar lembrar.
- **Mínimo de toda tela:** **Como usar <módulo>** e, por último, **Buscar em <módulo>**. Se a tela já tem o "Como usar" dela, não repete.
- **Ordem única:** Personalizar cartões · Ver em grade/lista · ações da tela · Como usar · Ajustes do módulo · Buscar.
- **Telas sem módulo** (Guardados, Configurações): "Como usar o app". Na própria tela Como usar o app: só Buscar em tudo.
- **Eventos não tem guia:** escrever um curto (Eventos, Desafios, Compromisso), no formato dos outros.
- **Onde mexer:** `src/menuItems.ts` (com teste), `src/App.tsx` e `src/modules/Ajuda.tsx` (a lista de janelas de guia vira uma peça que abre o guia pelo id do módulo, carregada só na hora, para não pesar na abertura) e o guia novo de Eventos.
- **Continuam sem a barra de cima, e por isso sem este ⋮:** telas cheias (treino, práticas, jogos), nota aberta e registro do Diário no celular (têm o ⋮ delas) e janelas.

## Parte 2: Ver em grade / Ver em lista em mais telas (M)
- **Já têm:** Notas e Arquivados, Treino e Mente, Metas, Pessoas, Biblioteca e Meus notebooks.
- **Proposta de ganhar:** Listas, Caixinhas, Contas e Cartões, Grandes, Ciclos e Vagas. Todas começam **como estão hoje** (lista); a grade é escolha de cada um, guardada por tela.
- **Ficam só em lista** (mantém o decidido no E71): despesas, entradas e histórico, Tarefas, Próximos, compras e o que é por data. Em 2 colunas, nome, data e valor não cabem.
- **Onde mexer:** `useListView` (`src/listView.ts`) já faz tudo, mas parte do princípio de que a grade é o padrão (`asList`): precisa de um padrão por tela, com valor em `normalize()`. Mais o cartão de 2 colunas de cada tela.
- **Prévia simples** feita em 30/12: `docs/previas/e103-grade-ou-lista.png`. **Em grade, cada cartão mostra só o principal** (o resto aparece ao abrir): Contas = nome, tipo e saldo; Cartões = cartão pequeno, fatura, vencimento e barra do limite; Caixinhas = guardado, meta, barra e plano; Listas = ícone, nome, quantos itens e barra; Grandes = anel, prazo (ou metas ligadas) e prioridade; Ciclos = tópicos feitos, barra e trilha; Vagas = etapa em cima e próximo passo embaixo.

**Afeta:** todos os módulos (barra de cima). Conferir celular, computador (⋮ na linha do caminho), o balão "Mais opções aqui" da 1ª vez e o modo Vidro (sino e ⋮ juntos numa peça).

## Como ficou (v0.396.0)
- `buildMenu` (`src/menuItems.ts`) completa o menu e põe tudo na ordem única. `guideOf` (`src/guias.ts`) diz qual guia é o da tela; `src/modules/GuiaDoModulo.tsx` abre qualquer guia pelo id (Como usar o app usa a mesma peça). Um teste confere que todo módulo tem guia.
- **Guia de Eventos** em 5 passos (`src/modules/EventosGuia.tsx`): eventos, desafios, pausar, carga e Metamorfose.
- **Tarefas** agora busca em Agenda (antes, só em tudo).
- **Grade:** `asGrid` nos ajustes guarda as telas novas que a pessoa trocou; sem escolha, lista. A opção só aparece quando há o que mostrar (e, em Finanças, Contas e Ciclos, só na aba certa).
- **A mais do que a prévia, em Cartões:** a fatura do mês que ainda falta pagar aparece também na grade, com "Fechada" ou "Vencida".
