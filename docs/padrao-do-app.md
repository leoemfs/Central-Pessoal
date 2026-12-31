# Padrão do app (vale para toda tela e todo módulo novo)

> Combinado com o Leonardo em 05/12/2026: **qualquer tela ou módulo novo segue esta lista**, sem precisar pedir de novo.
> Quando uma regra mudar, atualize aqui **e** no `CLAUDE.md` (seção "Regra de navegação").

## Planejamento de módulo ou evento novo (10/12, Leonardo)
Antes de construir um **módulo novo ou um evento** (como a Metamorfose), o documento dele em `docs/futuro/` precisa ter uma seção **"Ligações"** respondendo, uma linha por ponto (se não tiver, escrever "não tem" e o porquê):
1. **Jornada:** que ações dele dão XP, ouro ou atributo; se gera missões; se tem algo exclusivo (pet, item, chefe). Precisa funcionar com a Jornada desligada.
2. **Widgets:** o que dá para ver de relance no Início.
3. **Avisos e notificações:** o que pede ação e vai para o sino (e, no futuro, para a notificação do celular).
4. **Barra e subabas:** os 3 espaços da barra (ferramenta · casa · ferramenta), as abas e as fichas (seguindo as regras de abas × fichas abaixo).
5. **Outros módulos:** o que ele usa e o que entrega (atualizar o **Mapa dos módulos** na Central), sem duplicar dados.
6. **Design:** prévia (simples ou navegável) com o visual do app antes de construir.
Objetivo: manter os módulos conversando entre si, os avisos no lugar certo e o visual do app igual em todo lugar.

## Padronizar o que deu certo (29/12, Leonardo)
Mudança significativa que foi aprovada e ficou boa não fica numa tela só. Depois dela:
1. **Investigar** onde mais serve no app (busca rápida no código, sem abrir tela por tela).
2. **Trazer uma lista curta:** o que levar, onde, tamanho (P, M ou G) e o que **não** levar, com o motivo.
3. **Registrar na Central** como item próprio e construir só o que ele aprovar, depois de ele usar a primeira versão, um PR por parte.
4. **Construir como peça única** (componente ou regra em `src/`), para as outras telas só chamarem, e atualizar a regra aqui e no `CLAUDE.md`.
Primeiro caso: **E97** (o jeito novo de Notas no resto do app).

## Lista de conferência (antes de abrir o PR de uma tela ou módulo novo)

### Barra de cima
- [ ] **Seta ‹** à esquerda (fora do Início), voltando pela trilha (`router.ts`/`navStack.ts`).
- [ ] **Caminho com até dois níveis**: "Nível de cima / Tela". A tela informa o nome com `usePageTitle`, `usePagePath` ou, em Estudos, `Path` (com o `to` de cada nível).
- [ ] **Nível de cima tocável** (E46): o nome cinza leva até ele. É automático na barra de cima quando a tela informa o nível de cima (ferramenta do módulo, tela de dentro, Configurações, `Path` com `to`). Tela nova de dentro: confira que tocar no nome cinza leva ao lugar certo.
- [ ] **⋮ no canto direito em todas as telas (E103, 30/12):** no mínimo **Como usar <módulo>** e **Buscar**, que o app põe sozinho (`buildMenu`, `src/menuItems.ts`). A tela registra só o que é dela (`usePageMenu` em `src/PageMenu.tsx`), em qualquer ordem: Personalizar cartões · Ver em grade/lista · ações da tela · Como usar · Ajustes do módulo · Excluir · **busca sempre por último**. Se a tela tem o próprio "Como usar", o id é `guia`; a troca de grade ou lista, `vista`. **Módulo novo precisa de guia** (`GUIDES` em `src/guias.ts` e `src/modules/GuiaDoModulo.tsx`; o teste cobra). Nada de lupa ou lápis soltos no topo. Ação que ocupa espaço e não é essencial vai para o ⋮. A **Jornada** segue a mesma regra (N2.30, 28/12): opção nova que vale para ela toda entra no ⋮, em `JornadaHome.tsx`.
- [ ] **Ajustes do módulo (E98 parte 4, 29/12):** ajuste que vale sempre (não é filtro nem jeito de ver a tela) tem linha no bloco do módulo em Configurações › Ajustes dos módulos, com `module` em `SETTING_ITEMS` para a busca achar, mesmo que também apareça na tela. Módulo com ajuste próprio entra em `MODULE_SETTINGS` (`src/settingsPages.ts`) e põe `moduleSettingsAction('<módulo>')` por último no `usePageMenu`: é o **Ajustes de X** do ⋮. Sem ajuste próprio, sem a opção.
- [ ] **⋮ de um item** (nota, livro): menu pequeno colado no botão (`PageMenuButton`), nunca janela de baixo; Excluir por último, com `danger` e a pergunta no próprio menu (`ask: { title, text }` no item; E97 parte 2, v0.383.0).
- [ ] **Menu pequeno no lugar da janela grande (E95, 29/12):** lista curta de escolha abre no menu colado no botão (`MenuList` + `useMenuList`, em `src/PageMenu.tsx`); a janela de baixo (`Sheet`) fica só para o que tem **campo para preencher** ou muito conteúdo. Um menu que leva a outro **troca o conteúdo no mesmo lugar**, com o título de volta em cima. A pergunta "Excluir esta nota?" é uma dessas listas. Aberto por um ícone da barra da nota ou das marcadas, encosta no **canto direito da tela** e cresce do ícone tocado, que fica com um fundo claro. **Visual** (`.page-menu`): painel único, cantos de 28 px, **sem linhas** entre as opções, linhas de 48 px, ícone e texto em negrito na cor do texto; vermelho só em Excluir, cor de destaque só no que está marcado. **Nunca montar um menu à mão:** o `Pop` de `PageMenu.tsx` cuida do lugar, do voltar, do Esc e do toque fora, que só fecha o menu (não acerta o botão de baixo). O **menu do +** (`quick-list`) tem o mesmo visual (E78 parte 2). **Lista de um campo do formulário (E99, 30/12):** `MenuList` com `campo`, colada no campo e da largura dele, com a escolhida à vista e **+ Nova** por último; nada de lista que abre dentro do formulário e empurra o resto. Categoria com cor: `CategoryField` (`src/modules/financas/shared.tsx`). **Qualquer outra lista de um campo (parte 2):** `SelectField` (com o nome em cima e a dica) ou `SelectInput` (só o campo), em `src/SelectField.tsx`; **nunca `<select>`**, que abre a lista do celular e foge do visual. Poucas opções continuam em fichas (`Chips`); horário e data, nos campos do celular. **O que se repete (E95 parte 3, v0.401.0; Tarefas na v0.402.1):** "só este ou os próximos também?" usa `EscopoMenu` (opções em `src/escopo.ts`), colado no Salvar ou no Excluir, nunca uma janela. Opção que precisa de explicação ganha `sub` (a frase apagada embaixo do nome); o resto vai para o Como usar.
- [ ] **Categorias, uma janela só (E98, 29/12):** módulo com categorias descreve as dele num `CatGroup` e usa `src/Categorias.tsx`: `CategoriesSheet` (a janela, aberta pelo +, por último), `useCatMenu` (⋮ da janela e ⋯ da prateleira) e `CatPick` (campo do formulário, com **+ Nova**). Nada de janela própria. Excluir: a pergunta vai no menu e diz para onde vai o que está dentro ("Sem categoria", ou outra à escolha quando a categoria manda no jeito de funcionar); em Finanças, em uso não se exclui.
- [ ] **Voltar do celular nas janelas:** toda janela, menu ou tela cheia usa `useBackToClose` (o `Sheet` já usa), que espera a janela anterior sair do histórico (`src/voltarJanelas.ts`, C46, v0.383.0). Abrir uma janela pelo menu do + não precisa de cuidado extra; `afterClose(…)` fica para **mudar de tela** ou **fechar duas camadas** em seguida.
- [ ] **Abrir crescendo do cartão (M91, 29/12):** a animação é uma peça só, `abrirDoCartao()` em `src/abrirDoCartao.ts` (0,36 s para abrir, 0,30 s para voltar; com "reduzir movimento", abre direto). Só no celular. **Tela com endereço próprio (E97, v0.381.0):** basta marcar o cartão, que é um link do app, com `data-abre` (`<a href="#/listas/abc" data-abre>`); `src/abrirTela.ts` cuida do abrir, do voltar e da rolagem, só entre telas do mesmo módulo. O título do cartão é o `.row-title`, `strong` ou `b` dele. Já ligado em Notas, Listas e Estudos; tela nova com lista de cartões já nasce com isso.
- [ ] **Exceção da nota aberta (M85, 28/12) e do registro do Diário (E97, 30/12):** no celular, a nota e o registro ocupam a tela toda, sem a barra de cima do app (`body.note-full` e `.dia-cheio`); a data fica apagadinha ao lado da seta e a etiqueta é um ícone da barra (M90, 29/12). Na tela, só título e texto; o que é opcional fica no ⋮ e aparece **depois do texto**, só quando existe. **Sair guarda sozinho**, vazio não é criado, e excluir foto ou áudio pergunta antes (não há Cancelar). Peças comuns em `src/telaCheia.ts`. Não repetir em outras telas sem o Leonardo pedir.
- [ ] **Segurar um item (M84, 28/12):** marca e abre a barra das marcadas; segurar e arrastar muda o lugar (`useHoldDrag` com `onHold`/`onLift`). Hoje em Notas; tela nova só se pedir.
- [ ] **Sino dos avisos** (E70, 09/12) aparece sozinho em todas as telas, à esquerda do ⋮ (`NoticeBell` em `App.tsx`); a partir de 1000 px ele sai do topo e as Notificações ficam na coluna da direita (E87, `NoticeColumn`); não precisa fazer nada na tela nova.

- [ ] **Texturas avançadas (E78, 30/12):** três jeitos: sólido (padrão), Vidro fosco e Vidro (`body.no-glass`, sem classe, `body.glass-vidro`). **Só o que flutua vira vidro** (barras, abas, mês e fichas presos no topo, menus do + e do ⋮, o menu inteiro, a moldura das janelas, o aviso rápido, os menus Estilo e Cor e as notificações do sino, só no celular; Recentes e o cartão do Google ganham só o contorno); **cartões continuam sólidos**, como os campos e as fichas de dentro das janelas. **Janela nova:** usar `Sheet` já basta; o X, o contorno e os botões cinza saem certos. **Um vidro de cada vez:** o que abre por cima (notificações, janelas, menu inteiro, Recentes) desliga o desfoque das barras de trás, o aviso rápido por cima deles fecha o fundo, e nunca vai vidro com desfoque em cima de vidro com desfoque. Usando `PageHeader`, `Segmented`, `MonthNav` e `.chips`, a tela nova já sai certa nos três. Peça flutuante nova usa as variáveis `--glass*` e `--v-*`, e nada de `filter`, `opacity` ou `mask` em volta dela (desliga o vidro de dentro).

### Mês e calendário
- [ ] Toda tela com mês usa **`MonthNav`** (`src/ui.tsx`) **com `pick`**: tocar no nome do mês abre **"Escolher mês"** (ano, 12 meses, "Hoje"; `badge` para um número por mês quando fizer sentido) (E44).
- [ ] Tela com visão **mensal e anual**: nada de abas Mês · Ano. O ano entra no "Escolher mês" como **"Ano inteiro de AAAA"** abaixo dos meses (`onYear` e `yearOn` no `pick`); no ano, o topo mostra o ano e as setas ‹ › trocam de ano; escolher um mês volta ao mês (13/12).
- [ ] **Deslizar para trocar o mês** (E45): é um atalho **exclusivo da região do mês**. A linha do mês (`MonthNav`) já desliza sozinha. Um **calendário grande** também pode ganhar `ref={useSwipeMonth(anterior, próximo)}` (`src/useSwipeMonth.ts`), **só em tela sem abas**. Nunca na tela toda nem em cartões grandes: o deslize no resto da tela continua **trocando de aba** (Segmented), e não pode brigar com o voltar do celular nem com fileiras que rolam para o lado.

### Barra de baixo e menu
- [ ] Módulo novo: barra **casa (Início) · ferramenta, casa do módulo no meio, ferramenta · +** (E49; as 2 ferramentas em `items` de `src/moduleBar.ts`; outras telas ou abas que podem ir para os lados, em `more`, E62); o + da barra abre o + da tela (ou o do Início, se a tela não tiver); tocar de novo na casa do módulo mostra os favoritos. Também entra na gaveta e na barra lateral do computador.
- [ ] **Botão +**: tudo o que cria algo; por último, separado, **Categorias** (em Notas, **Etiquetas**, M92). O menu dele usa `quick-list` com `tile` (e `add-menu-sep` antes de Categorias) para abrir compacto em cima do + da barra. A **primeira linha** é sempre `<EscreverLinha onOpen={fechar o menu} />` ("Escreva qualquer coisa…", M81, 27/12).

### Abas, filtros e seletores
- [ ] **Perguntar ao Leonardo** como personalizar antes de construir tela com abas ou filtro de listas.
- [ ] **Regra (E47, 05/12): abas = partes diferentes da tela** (barra única, a escolhida na cor de destaque); **fichas = filtros da mesma lista** (botões separados). Filtro da tela inteira fica no topo; filtro de um cartão só fica dentro do cartão.
- [ ] **Sempre redondos (E77, 29/12):** abas e botões de escolha (`Segmented`) têm os cantos totalmente redondos, como as fichas; não seguem a forma da barra de baixo (`barShape`). Vem pronto no componente.
- [ ] **Abas com toque e arraste (E100, 30/12), só no Vidro:** a escolhida é uma pílula solta: tocar em outra faz deslizar; encostar nela e arrastar a transforma em vidro, e a tela só troca ao soltar. Vem pronto no `Segmented` (`src/pilula.ts`): nunca montar abas à mão com `.segmented`. **Ficam de fora** as fichas de filtro (botões separados). **Na barra de baixo (E102, 30/12)**, a mesma pílula nos 3 espaços do meio (`src/BarraMeio.tsx`): para o lado arrasta e, ao soltar, o nome aparece por 1 segundo (no toque, não); para cima abre o menu. Parada, o nome escolhido fica inteiro por cima da pílula, sem ser cortado pelo canto redondo (C51).
- [ ] **Grade ou lista (E71 + E103):** tela de cartões que ganha com 2 colunas usa `useListView` (`src/listView.ts`), com a troca no ⋮; tela que já existia em lista entra em `GridScreen` e continua em lista até a pessoa trocar. Em grade, **só o principal** no cartão, mas nunca some o que pede ação (fatura vencida, prazo passado). Dinheiro por data, tarefas e histórico ficam só em lista.
- [ ] **Ordem fixa do bloco do topo:** abas → mês/semana → fichas, tudo num bloco preso no topo, que some e volta com a barra de cima (`PageHeader` com `tabs`/`actions`).
- [ ] **Exemplos (E47):** Tarefas (Pendentes · Hoje e atrasadas · Concluídas), Jornada › Codex (categorias, "3/16") e Jornada › Arsenal (espaços) são **fichas**; Jornada › Ficha (Ficha · Títulos · Forja · Classes) e Ciclos (Semana · Ciclos) são **abas**.
- [ ] **Fichas sempre com contagem**, inclusive "Todas". **Ícone na ficha só quando a categoria tem ícone próprio** (Listas, Preços).
- [ ] **Sem frase de descrição entre o topo e o conteúdo**: a explicação vai para o guia "Como usar" e só aparece na tela quando ela está vazia.
- [ ] **Semana** (ex.: Revisão): linha "‹ 30 nov – 6 dez ›" igual à do mês, no mesmo lugar (tocar escolhe a semana, deslizar troca).
- [ ] Resumo que também filtra (ex.: contadores por etapa de Vagas) pode ficar como está.
- [ ] Muitas opções: **uma linha só com rolagem para o lado** (`src/hscroll.ts`, já com roda e arrastar do mouse no computador); filtro de liga/desliga fica fora da fileira, como botão fixo. **Regra revista (E76, 10/12):** a linha só vale para **fichas de filtro** (filtram uma lista). **Fichas de escolha** (a pessoa marca uma ou várias e pode **criar as suas**, como respostas e categorias) ficam **todas à mostra, quebrando linha** (`.chips.wrap`), como em Conte sobre você e na entrevista da Metamorfose. Aplicado no app na v0.298.0: `Chips` e `MultiChips` já quebram linha; ficha de **filtro** usa `<Chips filter …>` (ou `.chips` sem `wrap`).

### Texto
- [ ] Campo curto (título, valor): campo simples. Texto longo: o **editor único** (`estudos/Editor.tsx` + `EditBar.tsx`, E82), o mesmo de Notas, Diário e Notebook: uma linha de ferramentas que rola, desfazer fixo e a ação do módulo à direita.
- [ ] Digitando no celular, a barra de baixo e o + somem sozinhos (`src/keyboard.ts`).
- [ ] **Barra de edição só digitando (C36, 28/12):** no celular ela aparece com o teclado, em uma linha, e some com ele (no Notebook, fica até o Salvar). O que está só nela precisa de outro caminho sem digitar (em Notas, o ⋮ da nota). A página encolhe com o teclado: o que fica preso embaixo usa `bottom: var(--kb, 0px)`, sem refazer conta enquanto a tela desliza.

### Visual
- [ ] **Confirmação (C26, 23/12):** nunca `confirm` do navegador; usar `await ask('Excluir "X"?', { text, yes })` de `src/ui.tsx`. Título = a pergunta; `text` = o que acontece depois; botão com o nome da ação; vermelho no que apaga ou substitui dados, `safe: true` no resto.
- [ ] **Apagar nunca é um toque sem volta (C44, 29/12):** tem histórico ou leva outras coisas junto → **pergunta** (`ask`, dizendo o que acontece depois); é pequeno (uma linha, uma etiqueta) → apaga e o aviso traz **Desfazer**, que devolve no lugar de antes (`putBack` em `src/desfazer.ts`).
- [ ] **Palavras das ações (E98 parte 3, 29/12):** **Excluir** = some de vez (aviso "X excluído"); **Tirar** = sai daqui, mas continua existindo, ou é uma linha de um formulário que só vale depois do Salvar; **Arquivar / Desarquivar** = guarda e traz de volta. Nunca Apagar, Remover, Deletar nem Restaurar em botão, aviso ou pergunta. A confirmação é sempre `ask` (ou a pergunta no próprio menu ⋮): nada de botão que vira "Confirmar".
- [ ] Preto, verde (cor de destaque) e cartões; componentes de `src/ui.tsx` (Sheet, Fullscreen, MoneyInput, Segmented, Toggle, Progress, notify…).
- [ ] **Ícones seguem o tema** (Clássico ou Flat, Colorido ou Monocromático): ícone de módulo com `data-mod="<módulo>"`; item que veio de outro módulo usa a cor desse módulo (ex.: Próximos).
- [ ] Lista de opções no formato das Configurações (`set-group`/`set-row`) quando for uma lista de itens para abrir.
- [ ] Funciona no **celular** (Pixel 7) e no **computador** (faixa do meio; ⋮ na linha do caminho).
- [ ] **Telas grandes (E88 + E89, 24/12):** **uma largura só em todas as telas** (`--mid-w`; nenhuma tela muda). Vários cartões vão dentro de `<Cols>` (2 colunas), lista comprida de um cartão só usa a classe `duas`, e texto ou lista com apoio usa `<Cols apoio>`: conteúdo à esquerda, com largura de leitura, e `data-apoio` no que vai para a direita (E93). Como funciona em `docs/futuro/telas-grandes.md`.
- [ ] **Lista comprida no computador (E108, 31/12):** tela com cartões pequenos e uma lista comprida marca a lista com `data-lista`: ela vai embaixo, na largura toda. Itens em 2 colunas com `duas-pc`; cartões dentro dela com `grade-pc`. Se a ordem importa (Rotinas), uma coluna só, com `apoio="pc"` e o resto ao lado (`data-apoio`; `cols-stick` acompanha a rolagem). Botões e abas ficam do tamanho do texto sozinhos.
- [ ] **Texto de mouse (E108):** frase com "toque", "segure" ou "deslize" usa `MOUSE` ou `paraMouse` (`src/mouse.ts`); `Empty` já troca sozinho.
- [ ] **Linha do caminho presa (E109):** no computador, o que prende no topo soma `--cam` no `top`, para parar embaixo dela.
- [ ] **Qual janela usar (E93, 26/12; a partir de 900 px, no celular é sempre a de baixo):** abrir um **item da lista** → `<Sheet size="side" item="tipo:id">`, com `data-item="tipo:id"` na linha da lista, `key` com o id na janela e `dirty` se ela tem botão Salvar; ir de um item para outro por dentro da janela usa `swapSheet`. **Formulário comprido** → `size="two"`, com o essencial na primeira `sheet-col` e o opcional na segunda. Criar rápido, escolher ou confirmar → a comum. O **menu do +** é sempre um `quick-list`, que já abre compacto, colado no +. Detalhe em `docs/futuro/telas-grandes-2.md`.
- [ ] **Toque no tablet e teclado no computador (E93, 26/12):** botão novo já nasce com 44 px de área de toque no tablet **e no celular (E105, 31/12)**, e sem fundo preso no tablet; só conferir se ele não fica dentro de algo que corta (`overflow`) nem colado em outro botão pequeno (no celular, a camada cresce só para o lado livre; fim de `src/styles.css`). Botão de salvar vai no pé da janela, `btn primary`; se ficar em outro lugar, leva `data-salvar` (é o que o `Ctrl + Enter` aperta). Mês e semana sempre com `MonthNav` ou `WeekNav` (as setas do teclado vêm junto). Atalho novo entra em `src/atalhos.ts`, com teste, e aparece na lista do `?`.
- [ ] **Tela cheia em dois lados (E93, 26/12; tablet deitado e computador):** tela cheia nova com figura, vídeo ou relógio leva `pr-fig` nele, dentro de `pr-body`: a figura vai grande para a esquerda, e texto e botões ficam à direita. Tela cheia de lista ou formulário usa `fs-lados` com dois `fs-lado` dentro. Botões sempre em `pr-foot` (ficam no pé da direita). A ordem no código é a do celular; o que muda de lugar no React usa `useTwoSides`. Entrevistas e Jornada ficam de fora. Detalhe em `docs/futuro/telas-grandes-2.md`.
- [ ] **Botão Editar (padrão, 16/12, Leonardo):** sempre `btn soft` (fundo cinza, sem borda) com o lápis `<Icon name="edit" />` antes do texto ("Editar", "Editar cartão"…). Nada de emoji ✎, engrenagem ou outro lápis. O tamanho segue o lugar: normal com ícone 18, `small` com ícone 16, `block` quando ocupa a linha; nos cantos de widget, `wd-headbtn` (ícone 13; no P só o lápis). Lápis só com ícone nas listas (`IconButton`) continua igual. Vale também quando é a ação principal da tela ("Editar em tela cheia", "Editar nome e cor").
- **Efeito guardado: brilho de destaque** (10/12, Leonardo gostou na prévia da Metamorfose; guardado para usar no futuro). Um degradê redondo que acende do alto para o preto, **na cor de destaque da pessoa**. Serve para telas especiais (eventos, abertura, conquistas), não para telas comuns. Prévia: https://claude.ai/artifact/BoJrexXtCQfBg6GP9Jt9ab (tela "Abertura do evento"). CSS pronto:
  ```css
  .brilho-destaque {
    background:
      radial-gradient(120% 70% at 50% 30%, color-mix(in srgb, var(--accent) 22%, transparent), transparent 70%),
      color-mix(in srgb, var(--accent) 3%, #000);
  }
  /* Cartão com o mesmo brilho: borda fina na cor de destaque */
  .brilho-destaque.cartao { border: 1px solid color-mix(in srgb, var(--accent-text) 40%, transparent); border-radius: 22px; }
  ```
  No tema claro, trocar `#000` por `var(--bg)` e baixar o brilho para ~14%.

### iPhone (E101, 31/12)
- O que é só do iPhone fica em `html.ios` (fim do `src/styles.css`) e em `src/iphone.ts`; Android e computador não mudam.
- **Nunca medir janela, menu ou tela cheia direto por `vh`:** no app instalado do iPhone ele conta a faixa da hora. Usar `var(--jan-alto, …)` em janelas e `var(--tela, 100vh)` na tela inteira.
- O que fica preso embaixo usa `var(--pe)`, não `env(safe-area-inset-bottom)`. No alto: tela cheia usa `var(--sat)`, não `env(safe-area-inset-top)`, e o que fica preso abaixo da barra de cima soma `var(--topo)`.
- Peça nova que flutua por cima da página entra em `POR_CIMA` (`src/iphone.ts`), para a tela de trás não andar com o dedo.

### Ajuda
- [ ] Módulo novo: **guia "Como usar <módulo>"** (E43, `docs/futuro/como-usar-o-app.md`): passos em `src/modules/<módulo>/Guia.tsx`, cartão da 1ª vez com arquivar, "Como usar <módulo>" no ⋮ e a linha em `GUIDES`.

### Avisos e widgets (E69, 08/12)
- [ ] Módulo ou tela nova: conferir se gera **aviso** (pede ação: vence, atrasa, confirmar, pendente) e/ou **widget** (vale ver de relance no Início). Se pode ser os dois, entra na lista **Avisos e widgets**; senão, não aparece nela. Detalhes e revisão dos módulos atuais em `docs/futuro/avisos-e-widgets.md`.

### Dados e testes
- [ ] Campo novo tem padrão em `normalize()` (`src/data.ts`), com teste.
- [ ] Regra nova em `src/*.ts` com teste `node:test`.
- [ ] `npm test`, `npm run build` e Playwright no Pixel 7 (pt-BR) antes do PR.
- [ ] **Valor em dinheiro ou nome que não pode quebrar (C51, 30/12):** `<Cabe>` (`src/Cabe.tsx`): fica numa linha só e a letra diminui só quando não cabe (no CSS, `calc(tamanho * var(--cabe, 1))`). Nunca `word-break: keep-all` (o Safari parte o valor na vírgula). Botão com nome escrito por alguém: classe `quebra`.
- [ ] **Campo curto que pode ficar comprido (C51, 30/12):** título, item de lista ou resumo escrito direto na tela usa `<CampoQuebra>` (`src/CampoQuebra.tsx`): quebra linha em vez de sumir pela direita.
- [ ] **Texto comprido (E104, 30/12):** tela nova é conferida com nome comprido, valor de R$ 100 mil ou mais e endereço de site, em 360 px de largura: nada passa da borda nem fica pela metade. O robô `scripts/vistoria/` mede isso sozinho (manual no `LEIA.md` dele).
