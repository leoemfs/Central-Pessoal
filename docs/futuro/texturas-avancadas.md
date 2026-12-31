# E78 · Texturas avançadas

**Situação: as 5 partes feitas em 30/12:** 1 (barras, v0.386.0), 2 (menus, v0.387.0), 3 (notificações, v0.388.0), 4 (janelas, botões e menu inteiro, v0.389.0) e 5 (peças soltas, v0.391.0). Uma etapa por vez, um PR e uma sessão cada, na ordem da Fila aprovada da Central (pacotes 5d a 5f). O Leonardo aprovou a prévia ("ficou perfeito", "pode colocar na fila aprovada"). **Vale o que está na prévia.**

**Como ficou a parte 1 (para a parte 2 aproveitar):**
- `frostedGlass` é a chave e `glassMode` (`'fosco'` ou `'vidro'`) é o tipo. No `body`: `no-glass` (desligada) e `glass-vidro` (ligada, no Vidro). O fosco não tem classe própria.
- Todo o visual do Vidro está num bloco só, no fim do `src/styles.css` ("E78 parte 1"), com as medidas em variáveis `--v-*` (escuro, claro e automático). Peça nova usa essas variáveis.
- O título agora vem em peças no `App.tsx` (`.crumb`, `.crumb-sep`, `.topbar-now`); no sólido e no fosco o desenho é o mesmo de antes.
- O desfoque do topo é a peça `.topo-borra` (some com a tela no começo, para não embaçar a primeira linha).
- **Aprendido:** `mask` na fileira também desliga o vidro das fichas dentro dela; por isso, no Vidro, a fileira de fichas não esmaece na ponta e vai até a beira da tela.
- **Diferenças da prévia:** no Início, a pílula mostra a data ("Quarta, 30 de dezembro", sem o "-feira", para caber); a partir de 900 px, onde não há barra de cima, as abas e o mês viram peças e o conteúdo desfoca só na coluna do meio, com um pouco do fundo, porque ali o nome da tela fica solto.

**Como ficou a parte 2 (v0.387.0, 30/12):**
- Bloco "E78 parte 2" no `src/styles.css`, logo depois do da parte 1, com as variáveis `--v-menu*` e `--v-full*`. Vale para `.page-menu` (⋮ e menus pequenos), o menu do + (`.sheet-backdrop.pop:has(.quick-list) .sheet`) e `.pull-drawer` (menu inteiro).
- **Vidro em camadas:** `<i className="vd-sob">` (desfoque de base), `::before` (o vidro) e `::after` (a borda que pega a cor). O painel em si não pode ter `opacity` nem `backdrop-filter`; por isso, ao abrir, quem aparece aos poucos são as camadas.
- No menu pequeno, quem rola é a parte de dentro (`.page-menu-in`), para o vidro e a borda ficarem parados.
- **Menu do +** nos três jeitos: o painel do ⋮, com "Escreva qualquer coisa…" num fundo apagadinho e Categorias separada só pelo espaço. Ficou um pouco mais alto, para o de Corpo e mente caber sem rolar. No Flat, só o desenho do ícone, como no ⋮.
- **Menu inteiro no Vidro:** solto da borda (`--gaveta-folga`). No lápis, as caixas tracejadas voltam, para dar para arrastar; no Flat, os quadradinhos coloridos continuam (são o próprio ícone).
- **Ficaram como estavam:** notificações (parte 3), multijanelas, aviso rápido, barra da nota e das marcadas e os menus Estilo e Cor da barra de edição (`.ed-menu`, sólidos).

**Como ficou a parte 3 (v0.388.0, 30/12; para as partes 4 e 5 aproveitarem):**
- Bloco "E78 parte 3" no `src/styles.css`, com as variáveis `--v-av-*` (escuro, claro e automático). Só vale com a classe `nc-vidro`, que o `Notices.tsx` põe no modo Vidro e abaixo de 900 px (`useVidro`); a coluna do computador não tem a classe.
- **O desfoque saiu do painel e foi para o fundo** (`.notice-dim.vidro`), a única camada com desfoque: com o sino aberto, as 7 do Início viram 1. O fundo aparece e some junto com o dedo ao puxar.
- **Regra 1 pronta para reusar:** `body.glass-vidro.notices-open` desliga o desfoque das barras, das fichas e do `.topo-borra`. Na parte 4, acrescentar ali a marca da janela aberta. O menu de um aviso (Adiar · Nova data) abre fechado (`--v-av-menu`), sem desfoque.
- **Peça transparente que precisa fechar** (pilha do pé e enquanto desliza): camada `<i className="nc-fecha">`, que muda só de opacidade. Ela fica por cima do fundo da peça; por isso repete a borda.
- **Pilha no pé só com CSS** (`view-timeline` em cada peça; `--n` dá a ordem, para a de baixo ficar atrás). O nome do grupo some antes de entrar na pilha. Sem suporte, ou com "menos movimento" no celular, os avisos só passam por baixo do X.
- **Diferenças da prévia:** o X é cinza inteiro, sem desfoque (Medida do vidro); os avisos somem aos poucos embaixo do título, em vez de serem cortados; o aviso rápido (Desfazer) sobe para não tampar o X; grupo recolhido com 1 ou 2 avisos mostra só as peças que existem atrás.
- **Falta ver no celular de verdade** se a pilha rola liso.

**Como ficou a parte 4 (v0.389.0, 30/12; para a parte 5 aproveitar):**
- Bloco "E78 parte 4" no fim do `src/styles.css`. Vale para `.sheet-backdrop:not(.firme, .pop:has(.quick-list))`: todas as janelas, menos o menu do + (parte 2) e, a partir de 900 px, o painel da direita e as duas colunas (`firme`, posto pelo `Sheet`).
- **Uma camada só de desfoque** (`::before`). Em vez da `vd-sob`, o fundo **fecha perto da beira** (`--v-jan-beira`): o desfoque forte deixava o texto de trás nítido nos últimos 70 px, bem embaixo dos botões. É mais leve do que uma segunda camada.
- **Contorno `--v-aro`**, o mesmo nas janelas e no menu inteiro: a parte 5 usa ele em Recentes, no aviso rápido e no cartão do Google. `--v-claro` é o fundo dos botões cinza (e do trilho das opções lado a lado).
- **Regra 1:** `body:has(> .sheet-backdrop)` e `body:has(> .pull-drawer)` desligam o desfoque das barras e fecham o fundo delas (`--v-atras`), para o texto não vazar no título. Falta incluir Recentes, na parte 5.
- **Janela com outra por cima** (a pergunta de excluir): a de baixo fica fechada (`--v-jan-fechada`), sem desfoque.
- **Para testar:** no navegador simulado, imagem recortada (`clip`) desliga o desfoque e engana; capturar a tela inteira.
- **Falta ver no celular de verdade.**

**Como ficou a parte 5 (v0.391.0, 30/12):**
- Bloco "E78 parte 5" no fim do `src/styles.css`, com as variáveis `--v-aviso*`, `--v-ed*` e `--v-aro-laranja` (escuro, claro e automático). O contorno (`::after`) é o mesmo para as quatro peças.
- **Desfoque só em duas:** aviso rápido e menus Estilo e Cor, uma camada cada (`::before`). Recentes e o cartão do Google, só o contorno.
- **Aviso rápido:** ao abrir, quem aparece aos poucos são as camadas, e não o aviso inteiro (o `opacity` deixava o texto de trás sem desfoque). Por cima de janela, menu inteiro, Recentes ou notificações, ele fecha o fundo e não desfoca.
- **Recentes:** 1 camada de desfoque na tela toda (o fundo); as abas de dentro das miniaturas e o menu de trás desligam. A miniatura que cresce ao toque parte do canto certo em cada jeito (`round` em `src/Janelas.tsx`). No tema claro, o fundo escurece um pouco mais e os textos ficam claros: antes, sumiam.
- **Diferenças do pedido:** a dica do pé de Recentes continua em texto solto, sem pílula, como na prévia (seria vidro em cima de vidro). No menu Estilo, o fundo fecha perto da beira, onde o texto de trás escapava nítido; no de Cor, não, para a cor da nota vazar.
- **C50 (v0.392.1):** no tema claro, os textos de Recentes sumiam também no sólido e no Vidro fosco. O acerto saiu do bloco do Vidro e vale nos três jeitos (`--mj-texto`, `--mj-fraco` e `--mj-fundo`, junto do `.mj-wins`).
- **Falta ver no celular de verdade.**

**Partes 3 e 4: vale o que está na [prévia em imagens](https://claude.ai/artifact/CsgangQcikiCw6z2pvoryB)**, aprovada em 30/12; os botões, o menu inteiro e as peças soltas entraram na mesma página depois, também aprovados em 30/12. As medidas estão em [`texturas-avancadas-previa.css`](texturas-avancadas-previa.css) (rascunho para consultar).

## Parte 3 (feita na v0.388.0, 30/12): notificações no Vidro
Pedido do Leonardo em 30/12, durante a parte 2: "precisaremos adaptar a área de notificações também". Hoje, no modo Vidro, ela segue o fosco: um painel escuro na tela toda, com cada aviso numa caixa.
- **Referência (30/12, Leonardo: "para se inspirar", 2 prints das notificações do celular dele):** cada notificação é uma **peça de vidro solta**, sobre a tela inteira escurecida e bem desfocada; o nome do grupo com a contagem fica solto, com a seta de recolher numa pílula de vidro; as de baixo aparecem empilhadas; no pé, um **X redondo** de vidro. **Substitui** a primeira proposta do Claude (um painel só, avisos sem caixa).
- **O que fazer (M), no modo Vidro e no celular:**
  - **Fundo:** a tela inteira escurece e desfoca forte; não há painel nem borda em volta da lista.
  - **Cada aviso e cada toque:** uma peça de vidro cinza clara, cantos de uns 28 px, borda fina que brilha em cima; ícone num quadradinho, título em negrito, texto embaixo; à direita, a hora (toques) ou o botão de ação (avisos). Uns 10 px entre as peças.
  - **Grupo:** "Avisos (2)" solto, com a seta na pílula de vidro. Recolhido, vira uma **pilha**: uma peça com os 3 primeiros avisos em uma linha cada (título em negrito e detalhe), o **número no canto do ícone** e a ponta de duas peças atrás.
  - **Pé:** o botão "Limpar tudo" vira o **X redondo**, que **limpa e fecha** a central num toque só, como no celular do Leonardo (30/12). O aviso com Desfazer aparece na tela de trás, e as contas vencidas ficam para a próxima vez que abrir. Sem nada para limpar, o X continua ali e só fecha. Puxar para cima e o voltar fecham sem limpar.
  - **Avisos passam por baixo do X (30/12, Leonardo, com mais um print):** o X é cinza quase fechado e flutua por cima da lista; perto do pé, os avisos vão se **empilhando** um atrás do outro, menores (nessa parte as peças ficam fechadas, para o texto de trás não vazar); a lista vai até o pé da tela, com uma folga no fim para o último aviso não ficar tampado. O risquinho de puxar do pé some; a área de puxar continua.
  - **Ajustes (30/12, Leonardo):** vira uma pílula de vidro, igual à da seta do grupo, com o texto na **cor de destaque**.
  - **Botões dos avisos** (Paguei, Feita, Abrir): pílula preenchida e clara, sem contorno, com o texto verde de hoje.
- **Não muda:** o que cada aviso faz, deslizar para o lado, puxar para abrir e fechar, "Limpar" de cada grupo e Ajustes; sólido e Vidro fosco; e a coluna de Notificações do computador (não flutua, fica sólida).
- **Cuidados:** o desfoque fica **só no fundo**, numa camada; as peças são só claras e transparentes, sem desfoque próprio (muitas peças desfocando pesam no celular). O aviso que desliza mostra "Dispensar" embaixo dele: com a peça transparente, essa parte só pode aparecer enquanto desliza. A dica "Segure o + para falar" (`.voz-tip`) hoje aparece **por cima** das Notificações: esconder com elas abertas.
- **Pilha no pé:** tentar só com CSS (`animation-timeline: view()`); onde não houver suporte, os avisos só passam por baixo do X, sem empilhar. Conferir no celular se rola liso.
- **Onde mexer:** `.nc-head`, `.nc-act`, `.notice-center`, `.notice-dim`, `.nc-item`, `.nc-under`, `.nc-sect`, `.nc-stack`, `.nc-toque` e `.nc-foot` em `src/styles.css`; `src/Notices.tsx` para o X e a pilha. **Afeta:** sino em todas as telas.

## Parte 4 (feita na v0.389.0, 30/12): janelas no Vidro
Pergunta do Leonardo em 30/12, com prints de Como usar o Início, Novidades e Avisos e widgets: "estou pensando se esses menus também precisam de adaptação visual ao vidro de alguma forma". Muda o que estava combinado (só as janelas de menu viravam vidro).
- **O que fazer (M): só a moldura.** No modo Vidro, a janela de baixo fica solta da borda, com cantos de 32 px, no vidro mais fechado (o do menu inteiro, `--v-full`), para o texto continuar fácil de ler; o X vira um círculo de vidro. Texto, campos, botões e cartões de dentro não mudam.
- **Cuidado com o alcance:** a janela é uma peça só (`Sheet`, em `src/ui.tsx`): mudando ela, valem todas (perto de 200 usos), então o trabalho maior é conferir as compridas, as com botões presos no pé e as com o teclado aberto.
- **Não muda:** sólido, Vidro fosco, telas cheias (treino, práticas) e, no computador, o painel da direita e as duas colunas.
- **Cuidados:** a barra de baixo e o + aparecem apagadinhos atrás do texto: esconder com a janela aberta. Menu que abre de dentro da janela (categoria da despesa) precisa continuar com o próprio vidro.
- **Onde mexer:** `.sheet`, `.sheet-head`, `.sheet-foot` e `.sheet-backdrop` em `src/styles.css`; camada `vd-sob` do `Sheet` em `src/ui.tsx`. **Afeta:** todas as janelas.
- **Ampliado em 30/12 (Leonardo, com print da Nova despesa):** "toda aba que abre assim como em finanças para adicionar despesa precisam ser adaptadas, só o contorno como fez em Novidades e talvez nos botões de apagar e ou salvar e no x". **Botões (aprovados em 30/12, valem como na prévia):** Salvar não muda, cheio na cor de destaque; Excluir (texto vermelho) e os cinza (`.btn.soft`) ganham só um fundo claro, sem brilho nem desfoque. Só dentro da janela (`.sheet .btn`), nunca nos cartões das telas.
- **Levantamento (30/12):** as janelas do app são a mesma peça, `Sheet`: 198 usos em 88 arquivos, 123 com botões presos no pé. Entram juntas: formulários (despesa, entrada, tarefa, compromisso, hábito, treino…), detalhes, Como usar, Novidades, Avisos e widgets e as perguntas de confirmação ("Excluir?", "Sair sem salvar?").

- **Conferidas nos prints dele (30/12), todas são a mesma peça:** Novo compromisso, dia da Agenda, Nova tarefa, Nova atualização do Diário, modelos de dia das Rotinas, detalhe do hábito, Nova ficha de treino, Editar remédio, meta e Prioridade em Evolução, ver e editar pessoa.
- **Entram junto, por serem do pé das janelas:** o **C48** (botão Compromisso transborda no dia da Agenda) e o botão do Diário (`Diario.tsx`: Publicar atualização / Salvar registro), que é o único de salvar sem a cor de destaque: passa a `btn primary block`.
- **Menu inteiro com o contorno da barra de abas (30/12, Leonardo, com print da barra de Listas):** "quero um contorno de vidro no menu semelhante". Hoje a borda dele é uma linha igual em toda a volta (`--v-full-edge`); passa a ter o brilho que nasce no canto de cima à esquerda e vai sumindo, como nas abas (`--v-shine` em degradê de 165 graus sobre `--v-edge`). O mesmo contorno vale para as janelas, para ficar tudo igual. Junto: no lápis, os 3 espaços da barra (`.mg-slot`) ficaram com o ícone em quadradinho colorido, diferentes do resto; seguem os outros, com borda cheia e fundo claro para mostrar que já estão na barra.

## Parte 5 (feita na v0.391.0, 30/12): peças soltas no Vidro

- **Achado na prévia:** com a animação de entrada do `.toast` (`toast-in … both`, que mexe em `opacity`), o texto de trás aparecia sem desfoque; sem a animação e com o fundo mais fechado (0,72), ficou legível. Conferir isso ao construir (o fosco usa a mesma animação).
Pedido do Leonardo em 30/12, com prints de Recentes, "Sincronizando…" e "O acesso ao Google venceu": "quero incluir efeitos nessas abas tbm", "procure pelas telas semelhantes e vamos fazer em etapas, para o modo vidro somente".
- **Recentes (Multijanelas, `.mj-*`):** cada miniatura com o contorno brilhante e cantos maiores; a da tela atual continua com o contorno na cor de destaque; a dica do pé numa pílula de vidro. O que está dentro da miniatura não muda.
- **Aviso rápido (`.toast`, ex.: "Sincronizando…" e os com Desfazer):** o vidro e o brilho do ⋮.
- **Cartão "O acesso ao Google venceu" (`.sync-strip`):** vidro com um tom laranja, contorno e o X em círculo; botão só **Sincronizar**, para o texto caber sem quebrar em três linhas. É exceção à regra "cartões sempre sólidos", por ser aviso.
- **Parecidas achadas no app:** pílula do Foco rodando (`.fo-pill`), cartão de falar ao segurar o + (`.voz-talk`) e a dica dele (`.voz-tip`), passo a passo da barra (`.coach`), menus Estilo e Cor da barra de edição (`.ed-menu`) e barra das notas marcadas (`.sel-bar`).
- **Não levar:** telas cheias (treino, práticas, jogos), falas da Jornada (pixel art), nota aberta, bloqueio com PIN, cartões das telas e as colunas do computador: são a própria tela ou têm visual próprio.
- **Tamanho:** P, com o corte da **Medida do vidro** (abaixo): das parecidas, entram só os menus Estilo e Cor. **Onde mexer:** só `src/styles.css`; `src/FaixaSincronizar.tsx` pelo texto do botão.

## Medida do vidro (aprovada em 30/12): efeito sem exagero
Pedido do Leonardo em 30/12: "verifique onde podemos trabalhar com os efeitos sem sobrecarregar a interface e deixa muito líquida". Vale **por cima** das partes 4 e 5 e do E100 quando houver diferença.
- **Medido (v0.387.0, celular simulado, modo Vidro):** camadas com desfoque à vista ao mesmo tempo: Listas 14 (4 são as fichas de filtro), Notas 12, Tarefas 11, Finanças e Evolução 10, Corpo e mente, Agenda e Diário 9, Estudos e Pessoas 8, Início e Jornada 7; menu do ⋮ aberto 10; menu inteiro 9. **Nova despesa aberta: 10 hoje, 1 com a regra 1 aplicada na prévia.**
- **Regra 1, um vidro de cada vez:** com janela, notificações, Recentes ou menu inteiro abertos, as barras de trás desligam o desfoque (estão escurecidas; não faz falta). Nunca vidro com desfoque em cima de vidro com desfoque, menos o menu de um campo dentro da janela.
- **Regra 2, telas paradas não ganham camada nova:** os efeitos novos só aparecem quando algo abre.
- **Regra 3, movimento só no que o dedo toca:** nada animando sozinho; a pílula das abas (E100) só vira vidro enquanto é arrastada.
- **Vidro completo:** barras, menus, notificações (desfoque só no fundo), janelas (moldura e X) e aviso rápido.
- **Só o contorno, sem desfoque:** miniaturas de Recentes e cartão do Google.
- **Só um fundo claro, sem brilho:** Excluir e os botões cinza dentro das janelas. **Salvar não muda:** cheio na cor de destaque, para ser o ponto forte da janela.
- **Fica sólido:** campos, fichas e cartões de dentro das janelas, cartões e botões das telas (ex.: Destravar), pílula do Foco, cartão de falar e dica do +, passo a passo da barra e barra das notas marcadas. Os menus Estilo e Cor passam a usar o painel do ⋮, para não destoar dos outros menus.

## E100: abas com toque e arraste (feito na v0.393.0, 30/12)
**[Prévia navegável](https://claude.ai/artifact/WmJPgvT23VeTKKtbeaY76X)**, aprovada em 30/12. Construído igual a ela:
- **Pílula solta por cima dos nomes**, na camada de fora da barra (a de dentro rola e cortaria a pílula, que cresce um pouco além dela): 40 px parada, 54 px na mão, 14 px mais larga. O `Segmented` passa a ter uma moldura e, dentro, o trilho que rola.
- **Sem desfoque novo** (Medida do vidro): a pílula é uma lente clara com contorno que brilha. Dentro dela há uma cópia dos nomes, na cor de destaque e 13% maior; os nomes de baixo somem só no pedaço coberto (`mask` no trilho).
- **Parada, fica como hoje** (fundo e contorno na cor de destaque). Tocar em outra aba faz deslizar sem virar vidro.
- **Gesto:** só na aba escolhida, com `touch-action: pan-y`: para o lado arrasta, para cima e para baixo a tela rola. Ao soltar, vale a aba mais perto do meio da pílula; se o sistema cancelar o toque, ela volta. O `click` que vem depois de soltar é ignorado.
- **Barra que rola:** a 44 px da ponta, ela rola junto com o dedo.
- **Reduzir movimento:** a pílula segue o dedo, mas não cresce, e a troca é seca.
- **Onde está:** `src/pilula.ts` (contas com testes e o gesto), `Segmented` em `src/ui.tsx` (só no Vidro ganha a moldura `.solta`; fora dele, a mesma tela de antes), `src/vidro.ts` (diz se o modo está ligado) e o bloco "E100" no fim do `src/styles.css`.
- **Telas que trocam inteiras** (Listas, Evolução): a barra é refeita ao trocar de aba; a nova continua o movimento da que saiu (`memoria`, meio segundo).
- **Não briga com os outros gestos:** a pílula fica fora do deslizar da tela (`NO_SWIPE`) e do arrastar do mouse (`src/hscroll.ts`), que continuam valendo no resto da barra.
- **Falta ver no celular de verdade**, no Android e no iPhone.

## E102: barra de baixo com a pílula das abas (feito na v0.396.0, 30/12)

> **Ajuste do C51 (v0.397.0):** com nomes ligados, a pílula redonda cortava as pontas do nome escolhido. Parada, o nome vem do trilho, inteiro, por cima dela; na mão, continua a lente.

Pedido do Leonardo em 30/12, com 2 prints: o contorno e o arraste das abas (E100) também na barra de baixo, e o nome aparecendo rápido ao soltar (no toque, não).
- **Onde vale:** só no modo **Vidro**, no celular, nos **3 espaços do meio** (`.tb-mid`). Casa e + não mudam. A barra da Jornada fica de fora.
- **Contorno:** sai o quadradinho em volta do ícone; entra a pílula do E100 (fundo suave e contorno fino na cor de destaque), ocupando o espaço inteiro. Na forma **Quase redondo**, a pílula acompanha os cantos da barra.
- **Arraste:** igual ao E100: encostar na escolhida e ir para o lado; vira vidro, segue o dedo, aumenta os ícones por onde passa e só troca ao soltar. Tocar em outro espaço faz a pílula deslizar.
- **Para o lado ou para cima:** vale a primeira direção clara do dedo. Para cima abre o menu inteiro, como hoje (`src/BarPull.tsx`); depois que um gesto começou, o outro não entra.
- **Nome ao soltar:** o balão que já existe ao segurar um ícone (`.tb-tip`), por cerca de 1 segundo, só quando o arraste trocou de tela. Com um toque, não aparece. Com os nomes da barra ligados, também não (já estão à vista).
- **Sem escolhida, sem pílula:** no Início (3 favoritos) e em telas fora da barra não há o que arrastar; o toque segue igual. Soltar na casa do módulo leva a ela, sem abrir os favoritos.
- **Onde mexer:** `src/pilula.ts` (hoje procura `button` e nomes; passa a aceitar os links com ícone), `TabLink` e a `nav` em `src/App.tsx`, `src/BarPull.tsx` (dividir os gestos; ele também refaz o clique do toque curto, C14) e `src/styles.css`.
- **Afeta:** todos os módulos com barra própria e os favoritos. Conferir a gaveta, segurar o ícone para ver o nome, tocar de novo na casa do módulo e o tutorial da barra. Ao construir, atualizar o E100 em `docs/padrao-do-app.md` e no `CLAUDE.md`, que hoje deixam a barra de baixo de fora.
- **Casa do módulo:** hoje ela tem um contorno sempre, mesmo com outra tela aberta. Com a pílula, esse contorno sai no Vidro: só a tela aberta fica marcada.
- **Prévia simples** feita em 30/12, junto com o E103: `docs/previas/e102-e103-barra-e-pontinhos.png` (pílula de 44 px de altura, com 5 px de folga na barra).
- **Como ficou:** `src/BarraMeio.tsx` (o ícone e o retângulo do meio) usa o mesmo `ligarPilula` do E100, com a opção `lado`; a direção do dedo é `direcao` (`src/pilula.ts`, com teste), e `barDrag.side` avisa o `BarPull.tsx`. O nome só aparece depois que a tela trocou mesmo. No Flat, a pílula fica em volta do quadrado colorido e o pontinho sai.
- **Falta ver no celular de verdade**, no Android e no iPhone.

**Prévia navegável guardada (29/12, revista em 30/12: começa no sólido e a chave funciona de verdade):** https://claude.ai/artifact/LE1fYXYXPoWKgwR2ePUKB8

## Decidido em 29 e 30/12 (vale por cima do resto quando houver diferença)
- **Uma configuração só (30/12, Leonardo; substitui "o sólido sai", de 29/12):** a chave **Texturas avançadas**, em Configurações › Aparência › Efeitos, no lugar da chave "Vidro fosco" de hoje.
  - **Desligada: tudo sólido**, barras e menus, como o app fica hoje com o Vidro fosco desligado. As opções abaixo não aparecem.
  - **Ligada**, aparecem **dois modos**, lado a lado, com desenho:
    - **Vidro fosco:** o vidro que o app já tem, com a barra de cima de ponta a ponta. **Não pode fugir do que é hoje** (Leonardo, 30/12): barras, título, ⋮ e menu inteiro ficam iguais; muda só o menu do +, que ganha o painel único do ⋮ (parte 2).
    - **Vidro** (o vívido): as barras viram pílulas soltas, mais transparentes.
  - Desligar e ligar de novo volta ao modo escolhido antes. *Proposta do Claude:* ninguém muda ao atualizar: `frostedGlass` ligado vira Texturas avançadas em Vidro fosco; desligado (o padrão) continua sólido.
- **Título do topo no modo Vidro: sempre em pílula** (30/12: a opção "Solto" saiu; não há escolha de título). A pílula se completa com a seta, com uma divisão fina, igual ao sino com o ⋮: `‹ | Finanças | Despesa`. A divisão substitui a barra "/", e o nível de cima continua tocável (E46). No Início, uma pílula inteira. Em tela de até 380 px, o nível de cima some.
- **Menus flutuantes (+, ⋮ e sino), pedido do Leonardo em 29/12, com prints do celular dele:** um **painel único**, bem arredondado, sem linhas entre as opções, com ícone e texto em negrito na cor do texto (não em verde). Substitui a versão em peças separadas da mesma noite. Vale também para os menus pequenos do E95. **Já no app desde a v0.380.0:** o ⋮ e os menus pequenos, no formato e no Vidro fosco daqui; faltam o + e o sino.
  - **Vidro** (como o menu do Relógio/sono): a cor de trás vaza no painel, e a borda fina brilha e pega essa cor.
  - **Vidro fosco** (como o menu do Calendário): desfoque forte, a cor vira uma mancha suave, borda discreta.
- **Menu inteiro:** a versão em blocos de peças de vidro foi **recusada** pelo Leonardo em 29/12 ("muito esquisita, forçou muito o vidro"): não voltar a ela. **Aprovado em 29/12, como está na prévia**, no modo Vidro: **um painel só**, com ícones e nomes soltos dentro, na cor do texto, sem caixas, bordas ou brilho em cada item; os atalhos no formato do app desde o E96 (3 por linha, ícone ao lado do nome, sempre no mesmo ponto), só que soltos, sem cartão; o Leonardo achou os seis numa linha só "muito juntos"; a tela atrás só escurece um pouco, sem desfoque. No fosco, como é hoje.
- **Só o que flutua vira vidro (aprovado em 29/12):** barra de cima (título, sino e ⋮), abas e mês presos no topo, barra de baixo, menus do + e do ⋮ e o menu inteiro. **Os cartões continuam sólidos**, como listas, gráficos e formulários, em todas as telas, Configurações incluída: atrás deles o fundo é liso (o vidro só ficaria cinza), é onde se lê, e pesaria no celular.
- **Barra do jogo da Jornada:** fica como está.

## Como construir
- **Parte 1 (M), feita na v0.386.0: barras, título e a chave.** Barra de cima em pílulas, abas e mês presos no topo, barra de baixo, desfoque do topo na largura toda e a chave **Texturas avançadas** com os dois modos. Até a parte 2, os menus no modo Vidro ficam como no fosco.
- **Parte 2 (M), feita na v0.387.0: menus.** Menu do + e do ⋮ (e os menus pequenos) mais vívidos no Vidro; o + ganha o painel único nos três jeitos (sólido, fosco e Vidro); menu inteiro num painel só no Vidro.
- **Junto com a parte 2, no mesmo PR (aprovado em 29/12; feito):** o **E99 parte 1**, a lista de categoria da despesa e de fonte da entrada em menu flutuante, com o mesmo painel (detalhes na linha do E99 na Central).
- **Onde mexer** (conferido em 30/12, v0.384.0): `.topbar`, `.sticky-head.stuck::before`, `.tabbar.split` (casa e meio), `.page-menu`, `.sheet:has(.quick-list)` e `.pull-drawer` em `src/styles.css`; a classe do `body` em `src/App.tsx` (hoje `no-glass`); a linha `vidro` em `src/modules/Ajustes.tsx`.
- **Dados:** `frostedGlass` continua sendo a chave (ligada ou desligada); entra um campo novo para o modo, com **Vidro fosco** de padrão em `normalize()`. Assim ninguém muda ao atualizar.
- **Fora da prévia, ficam como hoje no fosco:** central de avisos do sino, multijanelas, o aviso rápido de baixo (`.toast`), a barra da nota aberta e a das marcadas. Se destoarem depois de usar, viram item próprio.
- **Também conferir:** Flat, Quase redondo, cor de destaque diferente do verde, tema claro e tela a partir de 900 px (a prévia só mostra o celular).
- **Medidas da prévia (modo Vidro):**
  - fundo `rgb(34 34 40 / 0.3)` no escuro e `rgb(255 255 255 / 0.34)` no claro, com `blur(10px) saturate(185%)`; brilho de 1 px em cima; sombra leve nos ícones, para ler sobre fotos;
  - peças encaixadas com 3 px de divisão, cantos de fora com 23 px e de dentro com 8 px;
  - menus flutuantes: cantos de 28 px, linhas de 48 px, texto de 16 px em negrito. Vidro: `rgb(38 38 42 / 0.56)` com `blur(15px) saturate(200%)` e borda de 1,5 px com `brightness(1.9) saturate(190%)`. Fosco: `rgb(18 20 32 / 0.36)` com `blur(30px) saturate(175%) brightness(0.82)`. No claro, branco a 0.5 nos dois;
  - menu inteiro (Vidro): mais fechado que os flutuantes, `rgb(28 28 32 / 0.74)` no escuro e `rgb(255 255 255 / 0.74)` no claro, com `blur(24px) saturate(140%)`; cantos de 30 px e 8 px de folga nas bordas da tela. A barra de baixo some com ele aberto, para o verde do + não vazar no canto.
- **Topo:** o conteúdo desfoca aos poucos na **largura toda** (104 px, sem corte). Uma sombra só atrás do título deixou uma mancha preta em cima das fotos, e o Leonardo não gostou.
- **Cuidados técnicos:** `filter` numa peça desliga o vidro do que está dentro dela; usar o `filter` só no ícone. Perto da borda da tela, o desfoque forte deixa escapar o texto nítido de trás: pôr uma camada de `blur(9px)` por baixo. A borda que pega a cor fica numa camada separada, por cima do vidro.
- **Falta testar em aparelho de verdade:** a prévia só foi conferida num celular simulado. O desfoque pesa mais em celular simples; quem sentir lentidão desliga a chave e fica no sólido.

## Ideia (12/12)
O Leonardo mandou prints da barra do X, da central de controle e das notificações do celular e do topo do app do Claude. A ideia é um vidro fosco **mais claro**, com **brilho fino na borda**, e peças **soltas, flutuando** sobre o conteúdo.

Hoje o app já tem vidro (08/12), mas é escuro e quase fechado (`--glass`, `--bar-piece`).

## O que muda (prévia)
1. **Barra de cima:** sai a faixa de ponta a ponta. A ‹ fica num botão redondo, o título fica solto sobre o conteúdo e o sino e o ⋮ ficam numa pílula dupla.
2. **Barra de baixo:** as mesmas 3 peças (casa · 3 espaços · +), mais transparentes e com brilho.
3. **Gaveta (puxar a barra):** 2 favoritos em cartões grandes, os módulos em botões redondos e os atalhos (Guardados, Como usar, Sincronizar, Ajustes) embaixo.
4. **Avisos do sino:** cada aviso vira um cartão de vidro com uma ação rápida (ex.: "Marcar paga"); os antigos ficam empilhados e o X limpa tudo.

Prévia simples (12/12): https://claude.ai/artifact/HhGJwvW1CbagHQtCqGQwvJ

## Tamanho
- Tudo junto: **G** (muda o app inteiro; sessão própria).
- Para começar: **só as barras (M)**, depois a gaveta e o sino.

## Ligações
- **Jornada:** nenhuma (a barra de jogo `.jn-gamebar` fica como está).
- **Widgets e avisos:** muda o visual da central do sino (`Notices.tsx`); os avisos continuam os mesmos.
- **Barra e subabas:** `.topbar` e `.tabbar.split` em `src/styles.css`, `App.tsx`, `BarPull.tsx`. A barra de cima que some ao rolar continua igual.
- **Configurações:** decidido em 30/12 (ver acima).
- **Design:** prévia feita. Conferir a leitura do título em pílula em telas com cartões claros (tema claro).
