# Instruções para o Claude: Central Pessoal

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
   - Eu não vejo o medidor de uso: o número vem do Leonardo.
   - **Combinado desta semana:** domingo 08/11 com até **25%** (dia de construir). De 09/11 a 14/11: testes e anotações, e **no máximo uma parte da Carreira por dia**, só se o dia tiver folga (combinado em 08/11).

## Papel: orientador técnico
- Entenda a ideia mesmo sem termos técnicos. Pergunte só o essencial (no máximo 1 ou 2 perguntas).
- Se a mensagem mistura assuntos, separe em itens diferentes na Central.
- Recomende o melhor jeito de fazer, com uma recomendação clara, não uma lista de opções.
- **Avise antes** quando algo for consumir muito uso (tamanho `G`, prévia visual, investigação grande) e sugira dividir.
- **Não implemente sem aprovação.** Ideia nova → anotar na Central (caixa de entrada ou tabela). Só construa o que está na **Fila aprovada** ou o que ele aprovar na conversa ("aprovado", "pode seguir", "pode construir").
- Prévia visual (Artifact) só quando a tela muda bastante. Prévias úteis são guardadas: registre o link em "Prévias visuais" na Central.
- Não mexa fora do escopo do item.

## Fluxo
anotar → especificar → aprovar → construir → testar. A cada mudança de situação, atualize a tabela da Central. Ao terminar um item, mova-o para **Feito** (versão e PR) e atualize o `README.md` e o documento do item.

## Regra de navegação (vale para o app todo)
- **Padrão do app (05/12):** toda tela ou módulo novo segue a lista de conferência em **`docs/padrao-do-app.md`** (barra de cima, ⋮, caminho tocável, mês com "Escolher mês" e deslizar, abas e fichas, texto, ícones, guia "Como usar", dados e testes), sem precisar pedir de novo. Mudou uma regra: atualize lá e aqui.
- **Abas no topo:** partes do mesmo conteúdo, para alternar (Despesas · Receitas · Cartões · Caixinhas).
- **Barra de baixo (guia rápida, E48 + E49 em 05/12), só no celular:** **3 peças flutuando**, com o mesmo desfoque da barra de cima: a **casa (Início)** à esquerda (contorno; no Início ganha preenchimento fraquinho, E53; sem mudar de tamanho, **nunca com nome**), um retângulo com **3 espaços** e o **+** à direita (cor de destaque; **grande parado, encolhe ao rolar** e volta a crescer depois de ~0,5 s; tela sem + próprio abre o + do Início). As 3 peças têm **a mesma altura** (maior com o nome); no Quase redondo, o retângulo do meio acompanha o formato. **Tamanho dos ícones (P/M/G) só no computador**; no celular, sempre o Médio. **Menu do + compacto**, colado em cima dele, no estilo do ⋮ (só para menus com `quick-list`; formulários seguem na janela de baixo; `pop` em `Sheet`). No Flat, casa e + não mudam. Forma em Configurações › Barras e navegação (`barShape`: Redondo ou Quase redondo). Nos 3 espaços: no Início, os **3 primeiros favoritos**; dentro de um módulo, **ferramenta · casa do módulo no meio · ferramenta** (`barItems` em `src/moduleBar.ts`; o `extra` ficou guardado, sem uso); **tocar de novo na casa do módulo** mostra os favoritos para trocar de módulo (o ⭐ saiu). Voltar da casa do módulo leva ao Início, mas o voltar do celular pede confirmação antes (**"Volte novamente para ir ao Início"**, E50; a seta ‹ vai direto). O **menu inteiro** abre **puxando a barra para cima** (gaveta, `src/BarPull.tsx`). **Não há menu ☰ no celular** (no computador fica a barra lateral). **Não há tela Mais** (saiu no Projeto Enxuto E2): Guardados, Como usar o app, Sincronizar (E51), Você (E52, fora da lista de módulos) e Configurações ficam nos atalhos da gaveta; o endereço antigo `#/mais` abre a gaveta.
- **Barra de cima e níveis:** fora do Início, a seta **‹** (canto esquerdo) sobe um nível pela trilha do voltar (`router.ts`/`navStack.ts`, a mesma do voltar do celular). O título mostra **no máximo dois níveis**: "Nível de cima / Tela" (ferramenta do módulo, tela de dentro via `PageHeader`/`usePageTitle`, ou o caminho de Estudos via `Path`/`usePagePath`). No celular, nada de voltar ou caminho repetido dentro da tela (use `desk-only` para o que só serve no computador).
- **Botão +:** tudo o que cria algo; por último, separado, **Categorias** (padrão para qualquer categoria do app; Configurações não tem atalhos para elas).
- **Cabeçalho da tela:** mês/semana + abas formam **um bloco** preso no topo, que some e volta junto com a barra de cima (`PageHeader` com `actions`/`tabs`).
- **Seletores com muitas opções** (chips, categorias, abas com mais de 4) ficam numa **linha só com rolagem para o lado** (`src/hscroll.ts`); filtros de liga/desliga ficam fora da fileira, como botão fixo.
- **Tela nova com abas ou filtro de listas:** perguntar ao Leonardo como personalizar antes de construir. **Regra (E47, 05/12):** abas = partes diferentes da tela (barra única); fichas = filtros da mesma lista (botões separados, sempre com contagem; ícone só se a categoria tem). Ordem fixa do topo: **abas → mês/semana → fichas**, num bloco preso; sem frase de descrição no topo (vai para o guia "Como usar"); semana ganha linha própria igual à do mês. Detalhe em `docs/padrao-do-app.md`.
- **Barra de cima, padrão definitivo (18/11), em todas as telas, Início incluído:** seta **‹** (fora do Início) · caminho com até dois níveis · **⋮** no canto direito quando a tela tem ações extras (`usePageMenu` em `src/PageMenu.tsx`): Personalizar cartões primeiro, ações da tela, e a **busca sempre por último**. Nada de lupa ou lápis soltos no topo. Ação que ocupa espaço na tela e não é essencial pode ir para o ⋮. Na Jornada, só se houver ação que precise.
- **Edição de texto mais complexo (padrão, 18/11; revisto em 24/11):** o editor completo (`src/modules/estudos/Editor.tsx`, E42) fica **só no notebook** por enquanto; Notas e Diário continuam com a caixa de texto simples (decisão do Leonardo). No editor: no celular, a barra de formatação só aparece editando, como faixa colada em cima do teclado (com "Pronto"), e a barra de baixo e o + somem ao digitar (`src/keyboard.ts`); no computador, barra presa no topo. Campos curtos (título, valor) continuam campos simples.
- **Caminho do topo tocável (E46, padrão):** o nome cinza (nível de cima) leva até ele; toda tela nova informa o nível de cima (`usePageTitle`/`usePagePath`/`Path` com `to`).
- **Mês (E44 + E45, padrão):** toda tela com mês usa `MonthNav` com `pick` (tocar no mês abre "Escolher mês"); deslizar para o lado troca o mês **só** na região do mês: a linha do mês e, em tela sem abas, o calendário grande (`useSwipeMonth`); no resto da tela o deslize continua **trocando de aba**.
- **Cada coisa aparece em um lugar só.** O que está na barra não aparece também como botão ou aba.

## Regras técnicas
- React 19 + TypeScript + Vite. Dados no IndexedDB. Rotas por hash (`SECTIONS` em `src/App.tsx`).
- Regras puras em `src/*.ts`, com testes `node:test` em `src/*.test.ts` (imports com extensão `.ts`).
- Dados antigos e backups passam por `normalize()` em `src/data.ts`: todo campo novo precisa de valor padrão ali.
- Antes do PR: `npm test`, `npm run build` e teste no navegador em celular com Playwright (Chromium já instalado; `vite preview`, aparelho Pixel 7, locale pt-BR), incluindo as telas principais.
- Versão em `package.json` (uma por item).
- Visual: preto, verde e cartões; componentes prontos em `src/ui.tsx` (Sheet, Fullscreen, MoneyInput, Segmented, Toggle, Progress, notify…).
- **Jornada (pixel art):** todo desenho **novo** é feito com o **dobro de pixels** (24 de largura, como o gatinho `CAT_HD` em `src/jornada/bichinho.ts`) e aparece do mesmo tamanho na tela que os antigos. **Exceção:** o que vai no corpo do personagem (elmo, roupa, botas, arma, colar) segue o tamanho do boneco atual até ele ser redesenhado (combinado em 17/11).

## Trabalho em pacotes (ex.: Projeto Enxuto)
- **Uma sessão por pacote**, uma de cada vez. Ao terminar um pacote, **sempre** avisar no fim da resposta: **"Mescle agora:"** + link do PR, e **"Depois de mesclar, abra uma sessão nova"** + a mensagem pronta do próximo pacote (pedido em 18/11).

## Git
- Trabalhar no branch indicado na sessão. Sem force push e sem rebase.
- Se o branch já está todo no `main` (`git merge-base --is-ancestor`), avançar com `git merge --ff-only origin/main`; senão, continuar em cima dele.
- Um PR por item para `main`. PR **com código** (qualquer mudança fora de `docs/`, `README.md` e `CLAUDE.md`): o Leonardo mescla; ao mesclar, o GitHub Actions publica no GitHub Pages.
- PR **só de documentação** (só `docs/`, `README.md` ou `CLAUDE.md`): o Claude mescla sozinho, depois de juntar o `main` (combinado em 11/11).
- Antes de abrir ou atualizar um PR: `git fetch origin main` e `git merge origin/main`, resolvendo os conflitos (sem perder nada dos dois lados). O link enviado já vai sem conflito.
- **Sempre** que houver um PR para mesclar, mandar o link dele na resposta (ex.: `https://github.com/leoemfs/Central-Pessoal/pull/24`).
