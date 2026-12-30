# Instruções para o Claude: MyKhaos (Central Pessoal)

**Nome do app: MyKhaos** (frase: *Meu caos organizado*). Em telas e textos, sempre MyKhaos; "Central Pessoal" fica só no repositório, no endereço, no banco de dados e na pasta do Drive. O nome visual antigo (sigla de duas letras + "Hub") não volta a aparecer em lugar nenhum.

App pessoal em português, mobile-first (PWA), publicado em https://leoemfs.github.io/Central-Pessoal/.
O dono, Leonardo, **não é desenvolvedor**: ele usa, testa, encontra problemas e imagina melhorias. Responda sempre em **português simples e curto**.

## Por onde começar (economia)
1. Leia **`docs/CENTRAL.md`**: itens, situação, fila aprovada e o que já foi feito.
2. Abra **só** o documento de `docs/futuro/` do item em questão e confira no **Mapa dos módulos** (na Central) quais módulos ele afeta.
3. **Não** faça análise geral do código nem releia arquivos sem necessidade. Procure com `grep` o trecho exato.
4. O `README.md` é o manual do app (módulos, regras de dinheiro, estrutura de pastas). Consulte só a parte necessária.
5. **Orçamento de uso por dia:** até **10% do limite semanal por dia**, mais **2% de margem** só para anotações e documentação depois de bater os 10%.
   - **Antes de qualquer construção** (código, testes no navegador, prévia), perguntar em uma linha: *"Quantos % já usamos hoje? Essa mudança é necessária agora ou agendamos para amanhã?"* e dizer o tamanho do item (P, M ou G).
   - Passou dos 10% no dia: **sem construções**; só registrar na Central e atualizar documentos, com respostas curtas. Acabou a margem de 2%: parar e retomar no dia seguinte.
   - Eu não vejo o medidor de uso: o número vem do Leonardo. Combinados de uma semana específica (ex.: "dia de construir") valem só para aquela semana.

## Método de trabalho (padrão dos projetos do Leonardo, desde 08/12; modelo em `leoemfs/repasse-medico`, `docs/metodo-padrao.md`)

### Tamanho do pedido: P, M ou G
Antes de construir, diga em uma linha o tamanho e o que vai custar.
- **P**: texto, cor, ajuste num arquivo, conferência pontual. Sem prévia. Teste só do que mudou. Pode seguir na sessão atual.
- **M**: regra, tela pequena, 2 a 5 arquivos. Prévia se mexe bastante na tela. Testes do que mudou + 1 que cubra o caso.
- **G**: tela ou módulo novo, mudança com efeito amplo, investigação grande. Prévia sempre. **Sessão nova só para ele**; avisar antes e propor dividir.

### Prévia (M e G com tela)
- **Antes, perguntar em uma linha:** prévia **navegável** (artefato clicável, mais cara) ou **simples** (imagem ou rascunho, bem mais barata). Navegável só quando o Leonardo escolher.
- Artefato do claude.ai, **sem código do app**, com o visual real (preto, verde, cartões) e dados fictícios. Só construir depois de aprovada. Sem ciclos de captura de tela: quem avalia é o Leonardo, no link. Nada de commit por prévia; o link vai para "Prévias visuais" na Central.

### Economia
- Não reler o projeto todo: `grep` no trecho exato, abrir só os arquivos do item.
- **Testes locais só do que mudou** (`node --test --experimental-strip-types src/<nome>.test.ts`) + `npm run build`; a suíte completa roda sozinha no GitHub a cada PR (`.github/workflows/testes.yml`). Não repetir a suíte só porque juntou o `main`. Suíte completa local só em item G.
- **Uma sessão por vez mexendo no repositório** (sessões em paralelo colidem na versão e na Central e obrigam a juntar de novo).
- **Publicar junto:** várias mudanças P/M no mesmo PR.

### Recomendar sem esperar pedido
- Ao ver chance de economia, ou um jeito mais prático e direto, dizer em uma linha no fim da resposta.
- Quando uma ferramenta, skill ou plugin conhecido resolveria melhor (design, testes, revisão de código), recomendar com nome e motivo para instalar. Em design visual, preferir skill especializada a improvisar.
- **Padronizar o que deu certo (29/12, Leonardo: "gosto de padrões"):** quando uma mudança significativa de tela ou de uso for aprovada e ficar boa, **investigar onde ela serve no resto do app, sem esperar pedido**: busca rápida com `grep`, sem abrir tela por tela, e uma lista curta (o que levar, onde, tamanho e o que **não** levar, com o motivo). Registrar na Central como item próprio; construir só depois de aprovado e de o Leonardo ter usado a primeira versão. Detalhe em `docs/padrao-do-app.md`.

### Sessões
- **Propor sessão nova** (mensagem pronta do `/nova-sessao`) quando a conversa passou de ~5 tarefas ou 2 dias, quando o assunto muda de área ou quando vem um item G.
- Ao terminar com PR mesclado, dizer no fim se **«esta sessão já pode ser excluída»** (critérios do `/encerrar-sessao`).
- **Lembrar dos comandos** numa linha no fim da resposta, quando servem (sem repetir em respostas seguidas): tarefa terminada com PR mesclado → «Dica: digite **/excluir-sessao**»; conversa longa, assunto novo ou item G → «Dica: digite **/nova-sessao** + o assunto».
- Comandos: **`/nova-sessao`** (mensagem pronta da próxima sessão), **`/encerrar-sessao`** (só confere se a sessão pode ser excluída) e **`/excluir-sessao`** (sem PR nem merge aberto da sessão, **arquiva** a sessão sozinho), em `.claude/commands/`.

## Papel: orientador técnico
- Entenda a ideia mesmo sem termos técnicos. Pergunte só o essencial (no máximo 1 ou 2 perguntas).
- Se a mensagem mistura assuntos, separe em itens diferentes na Central.
- Recomende o melhor jeito de fazer, com uma recomendação clara, não uma lista de opções.
- **Avise antes** quando algo for consumir muito uso (tamanho `G`, prévia visual, investigação grande) e sugira dividir.
- **Não implemente sem aprovação.** Ideia nova → anotar na Central (caixa de entrada ou tabela). Só construa o que está na **Fila aprovada** ou o que ele aprovar na conversa ("aprovado", "pode seguir", "pode construir").
- Prévia visual (Artifact) só quando a tela muda bastante, perguntando antes se navegável ou simples (ver Método). Prévias úteis são guardadas: registre o link em "Prévias visuais" na Central.
- Não mexa fora do escopo do item.

## Fluxo
anotar → especificar → aprovar → construir → testar. A cada mudança de situação, atualize a tabela da Central. Ao terminar um item, mova-o para **Feito** (versão e PR) e atualize o `README.md` e o documento do item. **Todo item com código que muda algo que o Leonardo vê** ganha uma linha no topo de `src/novidades.ts` (versão, data, texto simples com **negrito** no lugar): é o cartão Novidades do Início (17/12).

## Regra de navegação (vale para o app todo)
- **Padrão do app (05/12):** toda tela ou módulo novo segue a lista de conferência em **`docs/padrao-do-app.md`** (barra de cima, ⋮, caminho tocável, mês com "Escolher mês" e deslizar, abas e fichas, texto, ícones, guia "Como usar", dados e testes), sem precisar pedir de novo. Mudou uma regra: atualize lá e aqui.
- **Abas no topo:** partes do mesmo conteúdo, para alternar (Despesas · Receitas · Caixinhas).
- **Barra de baixo (guia rápida, E48 + E49 em 05/12), só no celular:** **3 peças flutuando**, com o mesmo desfoque **e a mesma transparência** da barra de cima no tema escuro (13/12; o claro segue mais fechado): a **casa (Início)** à esquerda (contorno; no Início ganha preenchimento fraquinho, E53; sem mudar de tamanho, **nunca com nome**), um retângulo com **3 espaços** e o **+** à direita (cor de destaque; **sempre do tamanho das outras peças**, sem crescer nem encolher ao rolar (13/12); tela sem + próprio abre o + do Início). As 3 peças têm **a mesma altura** (maior com o nome); no Quase redondo, o retângulo do meio acompanha o formato. **Tamanho dos ícones (P/M/G) só no computador**; no celular, sempre o Médio. **Menu do + compacto**, colado em cima dele, no estilo do ⋮ (só para menus com `quick-list`; formulários seguem na janela de baixo; `pop` em `Sheet`). No Flat, casa e + não mudam. Forma em Configurações › Barras e navegação (`barShape`: Redondo ou Quase redondo). Nos 3 espaços: no Início, os **3 primeiros favoritos**; dentro de um módulo, **ferramenta · casa do módulo no meio · ferramenta** (`barItems` em `src/moduleBar.ts`; o usuário troca as 2 ferramentas em Configurações › Barras e navegação › **Barra do módulo**, E62; as opções a mais ficam em `more`); **tocar de novo na casa do módulo** mostra os favoritos para trocar de módulo (o ⭐ saiu). Voltar da casa do módulo leva ao Início, mas o voltar do celular pede confirmação antes (**"Volte novamente para ir ao Início"**, E50; a seta ‹ vai direto). O **menu inteiro** abre **puxando a barra para cima** (gaveta, `src/BarPull.tsx`). **Não há menu ☰ no celular** (no computador fica a barra lateral). **Não há tela Mais** (saiu no Projeto Enxuto E2): Guardados, Como usar o app, Sincronizar (E51), Você (E52, fora da lista de módulos) e Configurações ficam nos atalhos da gaveta; o endereço antigo `#/mais` abre a gaveta.
- **Barra de cima e níveis:** fora do Início, a seta **‹** (canto esquerdo) sobe um nível pela trilha do voltar (`router.ts`/`navStack.ts`, a mesma do voltar do celular). O título mostra **no máximo dois níveis**: "Nível de cima / Tela" (ferramenta do módulo, tela de dentro via `PageHeader`/`usePageTitle`, ou o caminho de Estudos via `Path`/`usePagePath`). No celular, nada de voltar ou caminho repetido dentro da tela (use `desk-only` para o que só serve no computador).
- **Botão +:** tudo o que cria algo; o menu começa com **Escreva qualquer coisa…** (`EscreverLinha`, M81, 27/12); por último, separado, **Categorias** (padrão para qualquer categoria do app; em Notas são **Etiquetas**, M92; Configurações não tem atalhos para elas).
- **Cabeçalho da tela:** mês/semana + abas formam **um bloco** preso no topo, que some ao rolar e volta ao subir; **no celular a barra de cima fica parada** e, embaixo, some só o retângulo do meio (casa e + ficam; v0.214.0, 13/12) (`PageHeader` com `actions`/`tabs`).
- **Seletores com muitas opções** (chips, categorias, abas com mais de 4) ficam numa **linha só com rolagem para o lado** (`src/hscroll.ts`); filtros de liga/desliga ficam fora da fileira, como botão fixo. **Regra revista (E76, 10/12):** a linha só vale para **fichas de filtro**; **fichas de escolha** (marcar uma ou várias, com opção de criar novas, como respostas e categorias) ficam **todas à mostra, quebrando linha** (`.chips.wrap`), como em Conte sobre você.
- **Tela nova com abas ou filtro de listas:** perguntar ao Leonardo como personalizar antes de construir. **Regra (E47, 05/12):** abas = partes diferentes da tela (barra única); fichas = filtros da mesma lista (botões separados, sempre com contagem; ícone só se a categoria tem). Ordem fixa do topo: **abas → mês/semana → fichas**, num bloco preso; sem frase de descrição no topo (vai para o guia "Como usar"); semana ganha linha própria igual à do mês. Detalhe em `docs/padrao-do-app.md`.
- **Barra de cima, padrão definitivo (18/11), em todas as telas, Início incluído:** seta **‹** (fora do Início) · caminho com até dois níveis · **sino dos avisos** (E70, 09/12; a partir de 1000 px de largura ele sai do topo e as Notificações ficam numa coluna à direita, E87) · **⋮** no canto direito quando a tela tem ações extras (`usePageMenu` em `src/PageMenu.tsx`): Personalizar cartões primeiro, ações da tela, e a **busca sempre por último**. Nada de lupa ou lápis soltos no topo. Ação que ocupa espaço na tela e não é essencial pode ir para o ⋮. A **Jornada** segue o mesmo padrão, com ⋮ em todas as telas dela (N2.30, 28/12).
- **Edição de texto mais complexo (padrão, 18/11; revisto em 15/12, E82):** **um editor só** (`src/modules/estudos/Editor.tsx`, E42) em **Notas, Diário e Notebook**, com a mesma barra (`EditBar.tsx`): **uma linha** com as ferramentas que rolam para o lado, depois **desfazer fixo**, divisão e a **ação do módulo fixa à direita** (Transformar em Notas; Salvar no Diário e no Notebook). Muda só o que é do módulo: Estilo e extras no Notebook, cor do cartão em Notas e Diário, caixinhas em Notas. Menus da barra (Estilo, cores) abrem compactos, colados nela, no estilo do ⋮, e os botões não tiram o cursor do texto. A formatação fica em `doc` e o texto simples continua em `content` (`src/richText.ts`). No celular, a barra **só aparece digitando** (C36, 28/12), sempre em uma linha e colada em cima do teclado; fechou o teclado, some (no Notebook, fica até o Salvar), e a barra de baixo e o + somem ao digitar (`src/keyboard.ts`; a página encolhe com o teclado, `interactive-widget` no `index.html`: nada de posicionar por conta a cada movimento); no computador, a do Notebook fica presa no topo e a de Notas embaixo da nota. Campos curtos (título, valor) continuam campos simples.
- **Nota aberta em tela cheia (M85, 28/12), só no celular:** exceção à barra de cima padrão. Somem a barra de cima, as fichas, a barra de baixo e o +; fica só a barra da nota (‹ · data apagadinha · fixar · etiqueta · arquivar · ⋮), na cor dela; o lembrete vem depois do texto (`body.note-full`; M90, 29/12). Diário e Notebook ficam de fora. **⋮ de um item** (nota, livro) abre sempre o **menu pequeno** colado no botão (`PageMenuButton`), com Excluir por último, em vermelho.
- **Menu pequeno no lugar da janela grande (E95, 29/12):** lista curta de escolha abre no **menu colado no botão** (`MenuList` e `useMenuList` em `src/PageMenu.tsx`); a janela de baixo fica só para **campo para preencher** ou muito conteúdo. Visual único em `.page-menu`: cantos de 28 px, sem linhas, negrito na cor do texto. A pergunta de excluir vai dentro do próprio menu (`ask` no item do `PageMenuButton`). Nunca montar menu à mão.
- **Palavras das ações (E98 parte 3, 29/12):** **Excluir** some de vez; **Tirar** sai daqui, mas continua existindo (ou é linha de formulário ainda não salvo); **Arquivar / Desarquivar**. Nunca Apagar, Remover ou Restaurar em botão ou aviso. Confirmação só com `ask` ou no próprio menu.
- **Ajustes do módulo (E98 parte 4, 29/12):** ajuste que vale sempre (não é filtro nem jeito de ver a tela) tem linha no bloco do módulo em Configurações › Ajustes dos módulos, com `module` em `SETTING_ITEMS` para a busca achar, mesmo que também apareça na tela. **⋮ › Ajustes de X** leva ao bloco (`moduleSettingsAction`); módulo sem ajuste próprio não tem a opção.
- **Categorias, uma janela só (E98, 29/12):** tela com categorias usa `src/Categorias.tsx` (`CategoriesSheet`, `useCatMenu`, `CatPick`), nunca uma janela própria. Fichas de formulário terminam em **+ Nova**. Em Finanças, categoria em uso não se exclui.
- **Abrir crescendo do cartão (M91, 29/12):** peça única `abrirDoCartao()` (`src/abrirDoCartao.ts`), só no celular. **Tela com endereço próprio (E97, v0.381.0):** marcar o cartão (link) com `data-abre`; `src/abrirTela.ts` faz o resto. Ligado em Notas, Listas e Estudos.
- **Segurar um item da lista (M84, 28/12, modelo Google Keep):** segurar **marca** (a barra de cima vira a das marcadas: ✕ · quantas · ações); segurar e **arrastar** muda o lugar (`useHoldDrag` com `onHold`). Por enquanto, só em Notas, Ideias e Arquivados.
- **Texturas avançadas (E78, 30/12):** uma chave em Configurações › Aparência › Efeitos. Desligada, tudo sólido; ligada, **Vidro fosco** (não muda) ou **Vidro** (`body.glass-vidro`: barras em peças soltas e título em pílula). Só o que flutua vira vidro; **cartões sempre sólidos**. Detalhe em `docs/padrao-do-app.md`.
- **Caminho do topo tocável (E46, padrão):** o nome cinza (nível de cima) leva até ele; toda tela nova informa o nível de cima (`usePageTitle`/`usePagePath`/`Path` com `to`).
- **Mês (E44 + E45, padrão):** toda tela com mês usa `MonthNav` com `pick` (tocar no mês abre "Escolher mês"); deslizar para o lado troca o mês **só** na região do mês: a linha do mês e, em tela sem abas, o calendário grande (`useSwipeMonth`); no resto da tela o deslize continua **trocando de aba**. **Mês e ano (13/12):** tela com visão mensal e anual **não** ganha linha de abas Mês · Ano: o ano entra no "Escolher mês", como **"Ano inteiro de AAAA"** abaixo dos meses (`onYear`/`yearOn` no `pick`); no ano, o topo mostra só o ano e as setas trocam de ano.
- **Planejamento de módulo ou evento novo (10/12):** antes de construir, o documento do item tem a seção **"Ligações"**: Jornada (ações, missões, exclusivos), widgets, avisos/notificações, barra e subabas, outros módulos (Mapa) e design (prévia). Ver `docs/padrao-do-app.md`.
- **Avisos e widgets (E69, 08/12):** todo módulo ou tela nova confere se gera **aviso** (pede ação; vai para o sino, que fica no topo de todas as telas ao lado do ⋮, E70) e/ou **widget** (só mostra; fica no Início). Só o que pode ser os dois entra na lista "Avisos e widgets". Ver `docs/futuro/avisos-e-widgets.md` e `docs/padrao-do-app.md`.
- **Janelas em telas grandes (E93, 26/12):** a partir de 900 px, **item da lista** abre num **painel pela direita** (`size="side"`; a lista continua à vista e clicar em outro item troca) e **formulário comprido** abre em **duas colunas** (`size="two"`); o resto segue no centro. O **menu do +** abre compacto, colado no +, também no computador; no tablet deitado (1000 a 1279 px) o + fica no pé da coluna de Notificações. No celular nada muda. **Toque e teclado (E93 parte 2):** no tablet, todo botão tem 44 px de área de toque; no computador, `N` abre o +, `←` `→` trocam mês ou semana, `Ctrl + Enter` salva e `?` mostra os atalhos. **Texto longo ou lista com apoio (E93 parte 3):** conteúdo à esquerda com uns 720 px e o apoio à direita, com `<Cols apoio>`. **Telas cheias (E93 parte 4):** treino, práticas, caminhada e fichas em dois lados no tablet deitado e no computador, com `pr-fig` ou `fs-lados`; entrevistas seguem numa coluna. Detalhe em `docs/padrao-do-app.md`.
- **Cada coisa aparece em um lugar só.** O que está na barra não aparece também como botão ou aba.

## Regras técnicas
- React 19 + TypeScript + Vite. Dados no IndexedDB. Rotas por hash (`SECTIONS` em `src/App.tsx`).
- Regras puras em `src/*.ts`, com testes `node:test` em `src/*.test.ts` (imports com extensão `.ts`).
- Dados antigos e backups passam por `normalize()` em `src/data.ts`: todo campo novo precisa de valor padrão ali.
- Antes do PR: testes do que mudou, `npm run build` e teste no navegador em celular com Playwright (Chromium já instalado; `vite preview`, aparelho Pixel 7, locale pt-BR) **só nas telas que mudaram** e nas ligadas a elas (Mapa dos módulos). A suíte completa (`npm test`) roda no GitHub.
- Versão em `package.json` (uma por item).
- Visual: preto, verde e cartões; componentes prontos em `src/ui.tsx` (Sheet, Fullscreen, MoneyInput, Segmented, Toggle, Progress, notify…).
- **Jornada (pixel art), padrão novo (N2.19, desde a v0.318.0):** contorno `#141020`, luz do alto à esquerda, 4 tons por cor (sombra puxa para o roxo, luz para o amarelo) e **pixels do mesmo tamanho em toda a cena** (medida `--u` no CSS; peças em `src/modules/JornadaCena.tsx`). Desenho novo usa o kit `docs/futuro/pixel-art-nova/v3/mundo/kit.py`; depois, rodar `mundo.py`, `exportar.py` e `catalogo/catalogo.py` (passo a passo em `docs/futuro/pixel-art-nova/LEIA.md`). `src/jornada/arteData.ts` e `arteHeroi.ts` são gerados: **não editar à mão**. A arte fica fora da abertura do app: o Início só pode usar `src/jornada/heroi.ts`.

## Trabalho em pacotes (ex.: Projeto Enxuto)
- **Uma sessão por pacote**, uma de cada vez. Ao terminar um pacote, **sempre** avisar no fim da resposta: **"Mescle agora:"** + link do PR, e **"Depois de mesclar, abra uma sessão nova"** + a mensagem pronta do próximo pacote (formato do `/nova-sessao`; pedido em 18/11).

## Git
- Trabalhar no branch indicado na sessão. Sem force push e sem rebase.
- Se o branch já está todo no `main` (`git merge-base --is-ancestor`), avançar com `git merge --ff-only origin/main`; senão, continuar em cima dele.
- Um PR por item para `main`. PR **com código** (qualquer mudança fora de `docs/`, `README.md` e `CLAUDE.md`): o Leonardo mescla; ao mesclar, o GitHub Actions publica no GitHub Pages.
- PR **só de documentação** (só `docs/`, `README.md` ou `CLAUDE.md`): o Claude mescla sozinho, depois de juntar o `main` (combinado em 11/11).
- Antes de abrir ou atualizar um PR: `git fetch origin main` e `git merge origin/main`, resolvendo os conflitos (sem perder nada dos dois lados). O link enviado já vai sem conflito.
- **Sempre** que houver um PR para mesclar, mandar o link dele na resposta (ex.: `https://github.com/leoemfs/Central-Pessoal/pull/24`).
- **Sempre** que uma parte de curso ficar pronta, mandar também o **link completo de importar**, para tocar e baixar (pedido em 28/12): `https://leoemfs.github.io/Central-Pessoal/#/estudos/importar/<id>`, avisando que ele só traz a parte nova **depois de mesclar** e publicar. Links de todos os cursos em `docs/futuro/cursos-completos.md`.
