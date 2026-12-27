# N20 Crescer + N21 Eventos modulares

> **N21 feito** (v0.276.0 a v0.279.0). **N20 aprovado em 22/12**, com a prévia, em 3 partes: ~~N20A~~ (v0.281.0) → ~~N20B~~ (v0.282.0) → ~~N20C~~ (v0.283.0). **N20 completo**; mais textos, temas e métodos entram em lotes.

## O que o Leonardo pediu
- Métodos de melhoria e alta performance: **Kaizen**, **Modo Caverna**, **Estoicismo** e outros; psicologia útil.
- Um lugar para **ensinar**: autocuidado, alta performance, dicas financeiras, como criar rotinas.
- **Feed diário** girando em torno desses temas.
- **Biblioteca** de assuntos para estudar, ler e aprender.
- **Área de desafios**: desafio aceito vira evento; evento ativo gera rotinas; rotinas geram tarefas e marcações na agenda.
- **Eventos modulares**: ligar e desligar eventos; desafios como peças dentro deles.
- **Trava de sobrecarga**: o app percebe hábitos e eventos demais e não deixa aceitar desafios que não dá para cumprir.

## N20 Crescer: especificação (aprovada em 22/12)
Prévia simples: https://claude.ai/artifact/SK2VuURn2ERyeeZUYx8zYm

### Decidido pelo Leonardo (22/12)
- **Módulo próprio**, com a barra **Métodos · Crescer · Biblioteca**.
- **6 métodos na primeira leva:** Kaizen, Hábitos atômicos, Modo Caverna, Pomodoro, Estoicismo e GTD.
- Já valia: conteúdo escrito no app, sem IA; 1 cartão por dia, dá para salvar; Virar desafio leva a Eventos, com a trava de carga 10.

### Aprovado com a prévia (22/12)
- **Textos separados da Biblioteca de Estudos (M71).** Lá ficam os cursos, livros e materiais que a pessoa traz; aqui, textos prontos do app, só de leitura.
- **Uma base só de textos:** o cartão do dia é a abertura de um texto da Biblioteca ("Ler tudo" abre o texto). Nada é escrito duas vezes.
- **5 temas, 6 textos cada (30):** Foco, Rotina, Mente (inclui psicologia útil), Autocuidado, Dinheiro. Texto de 1 a 2 minutos. Dá um mês sem repetir; outros temas e métodos entram em lotes depois.
- **Banco único de desafios:** `metaChallenges` (N13.1). O método aponta para desafios do banco; os que faltarem entram como sugestões novas em `DEFAULT_CHALLENGES`.
- **Desafios não ganham aba no Crescer:** o catálogo continua em Eventos › Desafios. Aqui, desafio só nasce de um método.

### Telas
1. **Crescer (casa):** cartão de hoje (tema, título, abertura, **Ler tudo**, **Salvar**), **Aplicando agora** (métodos com evento ativo, "Dia 8 de 21") e **Para conhecer** (um método ligado ao cartão do dia).
2. **Métodos:** lista com fichas Todos · Foco · Hábitos · Mente, com contagem, e o selo **Aplicando**.
3. **Método:** resumo, **Como aplicar** (passos), **Erro comum** e **Virar desafio** (com evento ativo: **Ver evento**). Ligações com o que já existe: Pomodoro abre o Foco de Estudos; Hábitos atômicos, os Hábitos; GTD, as Tarefas.
4. **Virar desafio (janela de baixo):** peças prontas para marcar, duração (7, 21, 30 dias, sem fim), carga antes e depois, **Aceitar desafio**.
5. **Biblioteca:** textos por tema, fichas com contagem, **Salvos** como botão fixo ao lado; "Lido" na linha.
6. **⋮:** Como usar Crescer e a busca por último. **+:** a casa não cria nada, então usa o + do Início.

### Regras
- **Cartão do dia:** calculado pela data, sem sorteio (igual em todos os aparelhos), alternando os temas; só repete depois de passar por todos.
- **Dados novos (`crescer`):** só ids e datas: `saved` (salvos) e `read` (lidos). Os textos ficam no código (`src/crescerTextos.ts`, `src/metodos.ts`), fora do backup. Padrão vazio no `normalize()`; id desconhecido é ignorado.
- **Virar desafio:** cria um evento próprio com o nome do método e as peças marcadas (`createEvento` + `addPiece`), numa mudança só, conferida pelo `useCargaGuard` antes de salvar. O evento guarda de qual método veio (`Evento.metodo`, opcional).
- **Carga:** evento vale 1 e cada peça vale 1. Kaizen com 2 peças = 3 pontos.
- **Hábito repetido:** hoje `addPiece` sempre cria um hábito novo. Se já existe um ativo com o mesmo nome, a peça vem desmarcada com "você já tem este hábito".
- **Banco de quem já usa o app:** `normalizeChallenges` só preenche quando a lista não existe. Desafio novo não aparece sozinho; entra pelo "trazer de volta" do banco ou ao aceitar o método.
- **Pomodoro e Modo Caverna:** o desafio que já existe no banco ("Entre no modo caverna") fica como está; o método traz peças próprias.
- **Cuidado no texto:** dinheiro é educação geral, sem indicar investimento; mente e autocuidado não fazem diagnóstico e lembram de procurar um profissional quando pesar. Métodos com autor são explicados com palavras próprias, sem copiar livro.

### Ligações
1. **Jornada:** ler o cartão do dia dá um pouco de SAB, uma vez por dia; os desafios já contam pelos hábitos e tarefas. Sem missão, pet ou chefe próprios no começo. Com a Jornada desligada, nada muda.
2. **Widgets:** **Para hoje** (P, M e G): o cartão do dia; tocar abre o texto.
3. **Avisos e notificações:** não tem aviso no sino (ler não é obrigação). Só um **toque do dia** opcional, desligado de início.
4. **Barra e subabas:** Métodos · Crescer · Biblioteca. Sem abas; fichas em Métodos e Biblioteca.
5. **Outros módulos:** usa Eventos (evento e peças), banco de desafios, carga e Foco (Estudos); entrega para Eventos, e por ele para Corpo e mente, Rotinas e Agenda; também Início, Busca e Jornada. Não entrega nada para Estudos.
6. **Design:** prévia simples de 22/12 (link acima).

**Afeta:** Eventos, Metamorfose (sugestões do banco), Início, Busca, Jornada, toques, menu e favoritos (`moduleBar.ts`), `App.tsx`, `types.ts`, `normalize()`, guia e Novidades.

### Partes (uma sessão nova cada)
- **N20A (G, muito texto):** módulo, casa, Biblioteca com os 30 textos, salvar e lido, Métodos com os 6 para ler, guia.
- **N20B (M):** Virar desafio, Aplicando agora, desafios novos no banco, aviso de hábito repetido.
- **N20C (M):** widget Para hoje, Busca, Jornada e toque do dia.
- **Depois, em lotes (P/M):** mais textos, temas e métodos.

### N20A pronto (v0.281.0, 22/12)
- Módulo `crescer` com 3 telas: `#/crescer` (casa), `#/leituras[/<texto>]` (Biblioteca) e `#/metodos[/<método>]`. O endereço é `leituras` para não confundir com a Biblioteca de Estudos.
- **Arquivos:** textos em `src/crescerTextos.ts`, métodos em `src/metodos.ts`, regras em `src/crescer.ts` (testes em `crescer.test.ts`), telas em `src/modules/Crescer.tsx`, guia em `CrescerGuia.tsx`.
- **Cartão do dia:** `textOfDay(data)`; os 30 textos alternando os temas, sem repetir em 30 dias. Cada texto aponta o método que combina (**Para conhecer**).
- **Lido** é marcado pela pessoa, no botão do fim do texto. Todo texto termina com **Para fazer hoje**.
- **Dados:** `crescer.saved` e `crescer.read` (id → data). Desmarcar guarda `''` em vez de apagar, para o texto tirado não voltar na sincronização.
- **Voltar:** texto e método entram em cima da tela atual (`DEEP` em `navStack.ts`); o voltar leva para onde a pessoa estava, com o filtro mantido.
- **Ficou para o N20B:** botão Virar desafio, Aplicando agora e o selo Aplicando (não aparecem ainda).
- **Ficou para o N20C:** a busca ainda não olha os textos; por isso, dentro do Crescer, o ⋮ mostra **Buscar em tudo** (`searchScope` em `App.tsx`; tirar a exceção no N20C). Para a Jornada, usar a data em `crescer.read`.

### N20B pronto (v0.282.0, 22/12)
- **Regras** em `src/metodoDesafio.ts` (testes ao lado); peças de cada método em `Metodo.pecas` (`metodos.ts`), apontando para ids do banco. **17 desafios novos** em `DEFAULT_CHALLENGES` (42 no total), com o verbo no mesmo jeito do banco ("Dê o menor passo…").
- **Aceitar** (`acceptMetodo`): evento com `Evento.metodo`, peças e desafios que faltavam no banco, numa mudança só, pela trava. Vale o texto que a pessoa editou no banco.
- **Repetida vem desmarcada:** hábito não arquivado ou tarefa aberta com o mesmo nome; dá para marcar mesmo assim.
- **Situação do método** (`eventoDoMetodo`): **aplicando** (Aplicando agora e selo), **pausado** (só no método, com Ver evento) e **terminou** (Ver evento e **Virar desafio de novo**).
- **Para conhecer** some quando o método do dia já está em Aplicando agora (cada coisa num lugar só).
- **Ajuste na trava (N21C):** "Pause algo antes" só diz que cabe quando cabe a mudança inteira (antes contava 1 ponto).
- **Ligações:** sem aviso, widget ou regra de Jornada novos; os hábitos e as tarefas já contam por conta própria.

### N20C pronto (v0.283.0, 22/12)
- **Widget Leitura do dia** (chamava Para hoje até a v0.296.1; id `crescer`, `src/modules/CrescerWidget.tsx`), P, M e G: começa **fora da grade**, como os outros widgets novos; entra em Personalizar cartões › + Adicionar widget › Crescer. Tocar abre o texto; lido hoje, mostra **Lido**.
- **Busca:** grupos **Crescer › Textos** e **Crescer › Métodos** (quem tem a palavra no título vem primeiro); o ⋮ do módulo agora mostra **Buscar em Crescer**. Com o módulo guardado, somem da busca.
- **Jornada:** **+1 de SAB** por dia em que o texto do dia foi marcado como lido no próprio dia (`readDays`, em `attributes`). Sem XP nem ouro. Ler outro texto da Biblioteca não vale.
- **Dado novo `crescer.days`** (dia → id do texto): os pontos ficam guardados por dia, então **textos novos em lotes não mudam os pontos já ganhos** (o cartão do dia é calculado pela lista atual). Quando o texto volta, 30 dias depois, dá para marcar de novo.
- **Toque do dia** `crescer` (**Ler o texto do dia**), 12:30, desligado de início; some depois de lido e abre direto o texto.

### Segunda leva pronta (v0.356.0, 27/12)
- **De onde veio:** 14 imagens do Leonardo sobre temas de estudo. Regra combinada: *jeito de pensar, aprender ou agir → Crescer; assunto do mundo para conhecer → Estudos* (lista Quero aprender, ainda não construída). Textos escritos do zero, sem copiar as imagens; frase de autoria duvidosa ficou de fora.
- **7 métodos** (13 no total): Eisenhower, Coma o sapo, 3/3/3 e Blocos de tempo (Foco); Tomada de decisão (Mente); Metacognição e P.A.R.A. na ficha nova **Aprender**. **20 desafios novos** no banco (62); o Coma o sapo usa também o `desafio-adia`, que já existia.
- **4 textos** (34 no total): Flow e Lei de Parkinson (Foco); Viés cognitivo e Anti-visão (Mente). Quatro textos antigos passaram a apontar para métodos novos (`foco-dizer-nao`, `rotina-noite-antes`, `rotina-semana-olhada`, `dinheiro-24-horas`).
- **Texto do dia:** `DAY_SHIFT` em `crescer.ts` faz a ordem continuar de onde estava; os novos saem de 02/01 a 05/01. **Próxima leva:** pôr o texto no fim do seu tema e acertar esse número, para o texto de hoje não mudar.
- **Ligações:** Jornada, widget Leitura do dia, Busca e toque usam as mesmas listas e já mostram os novos; nada novo em avisos ou barra. Ícone novo `frog`.

### A confirmar
- **Tamanho do menu:** hoje são 11 módulos; com 3 na barra, sobram 8 no menu 3 × 3. O Crescer completa os 9. O **Destravar (N18)**, já aprovado, contava com essa vaga: com os dois, o menu passa a ter uma 4ª linha. Decidir quando o N18 for construído.

## N21 Eventos modulares e trava de sobrecarga
- Evento **ativo · pausado** (pausar não apaga nada).
- Desafios entram e saem do evento como peças.
- Cadeia: desafio → evento → rotina → tarefas e compromissos na Agenda (usa o M74).
- **Carga:** cada hábito, rotina e desafio tem um peso; acima do limite, o app **não aceita** e mostra o que pausar. Começar pela regra de carga da Metamorfose (N13).

## N21A pronto (v0.276.0, 21/12)
- Lista `eventos` (eventos próprios: nome, duração em dias ou sem fim, `pause`, `pieces`); a Metamorfose ganhou `pause`.
- **Decidido em 21/12:** pausar o evento **pausa junto** os hábitos das peças (guarda quais pausou; só esses voltam ao religar; a pausa que a própria pessoa fez continua). O banco da Metamorfose (`metaChallenges`) é o **banco único**.
- Peças: pôr (hábito ou tarefa), trocar (no mesmo lugar) e tirar (arquiva o hábito; tarefa aberta sai, feita fica). Excluir o evento deixa hábitos e tarefas soltos.
- Hábitos "Parar de" não pausam (não cobram dia). Metamorfose pausada esconde o Desafio do mês; missões, pet e chefe seguem como estão (rever no N21C).
- Ligações: sem aviso nem widget nesta parte; Jornada fica para depois.

## N21B (21/12): a cadeia em 2 partes
- **N21B.1 pronto (v0.277.0):** Rotina → Agenda (parte 1 do M74; ver `rotinas.md`).
- **N21B.2 pronto (v0.278.0, #634):** cada peça **Todo dia** vira bloco "quando der" num modelo do evento em Rotinas (`rot-evt-<id>`, `DayModel.evento`), que entra em todo dia com rotina (como o "Todos os dias") e não aparece na escolha do modelo do dia. "Parar de" e "Uma vez" não viram bloco. Pôr, trocar e tirar peças atualizam o modelo (`syncEventoModel`); o que a pessoa mudou nos blocos fica; sem blocos, o modelo sai. Desafio do mês **Todo dia** aceito entra no Dia da Metamorfose (`addToMetaModel`). **Pausado** = `DayModel.off`: blocos fora do dia, e o `syncRoutineAgenda` tira as tarefas abertas (feitas ficam); religar esquece o `made` de hoje desses blocos, e as tarefas voltam. Eventos antigos ganham o modelo no `normalize`. Ligações: sem aviso nem widget novos; Jornada segue pelos hábitos.
- **N21C pronto (v0.279.0):** carga em pontos (1 por hábito ativo fora a base, rotina em uso na semana, desafio "uma vez" aberto e evento ativo; pausado não conta), **limite 10** (`src/carga.ts`). Trava só o que aumenta a carga: pôr peça, criar e religar evento (e a Metamorfose) e aceitar o Desafio do mês (`useCargaGuard` em `src/modules/Carga.tsx`); abre **Pause algo antes** com a lista e **Pausar** (eventos e hábitos). Medidor **Carga** em Eventos › Em andamento. Ficou de fora: a proposta da Metamorfose (regra própria do N13), criar hábito em Corpo e mente, e missões/pet/chefe com a Metamorfose pausada.
