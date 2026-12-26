# Estudos 2.0: notebooks com páginas, editor, mapas e sincronização (N11)

> Situação: **concluído.** N11.1 (v0.26), N11.2a/b (v0.27), N11.3 (v0.28), N11.4 (v0.346.0) e N11.5 (v0.347.0) prontas. O **N11.7** (textos da Biblioteca) foi **encerrado em 25/12**: o catálogo do app saiu da Biblioteca na v0.260.0, e quem traz os textos agora são os cursos completos ([`cursos-completos.md`](cursos-completos.md)). Documento do Leonardo "Módulo Estudos: evolução funcional e experiência de uso" recebido na conversa; aqui ficam o resumo, as recomendações e a divisão em partes.
> Nada aqui está construído. Base atual: `modulo-estudos.md` (v0.21).

## Objetivo
Estudos vira um ambiente de **descobrir, escolher, estudar, registrar e organizar**. Inspirações (só o melhor de cada uma, sem copiar): Notion (edição livre em blocos), NotebookLM (notebooks com fontes) e GitMind (mapas mentais).

## Três regras que valem para tudo
1. **A Biblioteca não é do notebook.** O conteúdo do app é referência; usar não altera a fonte.
2. **O notebook é da pessoa.** Atualizar a Biblioteca nunca sobrescreve anotações.
3. **Sincronizar não é substituir um arquivo pelo outro.** Preserva dados e trata versões diferentes; em conflito, a pessoa escolhe.

E uma quarta, do editor: **o celular pode ter menos botões, nunca menos conteúdo.** Tudo o que é criado no computador aparece igual no celular.

## O que muda em relação ao que existe (v0.21)
| Hoje | Passa a ser |
|---|---|
| Notebook = assuntos, cada um com blocos de anotação, termos e fontes | Notebook = **páginas e subpáginas**, cada página com blocos de texto rico. Os assuntos atuais viram páginas (migração em `normalize()`, sem perda) |
| Notebook ligado a **uma** trilha | Notebook reúne tópicos de **várias áreas**; cada página guarda de onde veio (origem) |
| Na trilha: marcar tópicos → "Montar ciclo" | Na trilha: marcar tópicos → **"Adicionar ao notebook"** (existente ou novo) e, se quiser, "Montar ciclo" |
| Tópico da Biblioteca = só o nome | Tópico pode ter **conteúdo** (introdução, conceitos, exemplos, exercícios, referências), só leitura |
| Mapa = centro + ramos + detalhes, editado em formulário | Mapa = **árvore** com sub-ramos, zoom, arrastar, recolher, cores, edição direta |
| Backup geral em Configurações (substitui tudo) | **Exportar/importar Estudos** juntando os dois lados, com aviso de conflito |

## Partes (uma versão cada, na ordem recomendada pelo documento)
| Parte | O que entra | Tam. |
|---|---|---|
| **N11.1 Estrutura dos notebooks** | Páginas e subpáginas (1 nível de subpágina para começar); descrição do notebook; "Adicionar ao notebook" a partir de qualquer trilha (várias áreas no mesmo notebook); origem guardada em cada página; migração dos assuntos atuais; ciclos continuam funcionando | M |
| **N11.2a Editor, base** | Blocos: texto, H1/H2/H3, lista, lista numerada, checklist, citação, divisor; negrito, itálico, sublinhado, destaque, link; transformar um bloco em outro; mover blocos (botões no celular, arrastar no computador). Barra simples no celular, completa no computador | M |
| **N11.2b Editor, extras** | Alternantes (recolher/expandir), cores de texto, imagens (junto com M14, por causa do tamanho do backup) | M |
| **N11.3 Mapas mentais** (absorve o M15) | Árvore com sub-ramos, criar/editar/excluir/mover nós, recolher, cores por nível, zoom e arrastar (pinça no celular), "ajustar à tela", salvar sozinho, alvos de toque grandes; mapa dentro do notebook, ligado a páginas | M a G |
| **N11.4 Sincronização manual** ✅ v0.346.0 | Exportar e importar só Estudos; juntar por item usando a data de alteração; lista de conflitos com "ficar com este aparelho / com o arquivo / com os dois"; registro do que foi excluído para não "ressuscitar" itens | M |
| **N11.5 Tutorial e testes de uso** ✅ v0.347.0 (tutorial na v0.125, `src/modules/estudos/Tutorial.tsx`; os 7 cenários em [estudos-testes-de-uso.md](estudos-testes-de-uso.md)) | Tutorial contextual de 6 passos (reabrível). **Pedido em 17/11:** cartão "Como usar Estudos" na tela de Estudos, logo antes de "Estudando agora", que abre o passo a passo (Biblioteca → escolher uma trilha → ciclo → notebook → mapas e fontes → importar curso); botão **Arquivar** esconde o cartão, e um link discreto no fim da tela traz de volta; os 7 cenários de teste do documento, simulados em computador e celular; correções | M |
| **N11.6 Preparar a conta** | Passou para o **N9.0** (`futuro/sincronizar-google.md`) | — |
| ~~**N11.7 Conteúdo da Biblioteca**~~ (encerrado, coberto pelos cursos completos) | Textos dos tópicos (introdução, conceitos, exemplos, exercícios). Começar por uma trilha-piloto (Inglês A1 › Primeiros contatos) e crescer aos poucos | P por trilha |

## Recomendações técnicas
- **Editor:** usar uma biblioteca pronta e madura de edição em blocos (**Tiptap**, baseada em ProseMirror) em vez de escrever um editor do zero. Editor de texto rico feito à mão é a parte que mais dá defeito (cursor, colar, celular). Custo: será a **primeira biblioteca externa** do app além do React, e o app fica um pouco mais pesado; carregar só ao abrir uma página de notebook.
- **Formato guardado:** a página guarda a lista de blocos em JSON (o formato do editor), igual no computador e no celular. É isso que garante a regra "menos botões, nunca menos conteúdo" e a exportação sem perder formatação.
- **Mapas:** desenho próprio em SVG com arrastar e pinça; sem biblioteca de diagramas. Layout automático (a pessoa reorganiza a árvore, não posiciona pixel a pixel): mais simples e funciona no celular.
- **Sincronização:** cada notebook, página, mapa, fonte e ciclo com `updatedAt`; exclusões no registro `deleted` que o app já tem. Junta item a item; conflito = os dois lados mudaram depois da última sincronização.
- **Computador × celular:** a mesma tela, com a barra de ferramentas completa a partir de 900px de largura (o app já tem esse corte) e a barra simples abaixo disso.
- **Hierarquia da Biblioteca:** o documento pede Área → Assunto → Trilha → Tópico. Hoje existe um "nível" opcional (Inglês › A1 › trilha). Recomendo manter como está: o nível só aparece onde faz sentido e o caminho na tela já orienta.

## Decidido (10/11: "seguir as sugestões")
1. **Ciclos continuam.** A barra da trilha tem "Notebook" e "Montar ciclo".
2. **Editor com biblioteca pronta** (Tiptap), na N11.2.
3. **Subpáginas: um nível.**

## O que foi construído (v0.346.0, N11.4)
- **Onde:** Estudos › ⋮ › **Exportar e importar Estudos** (`#/estudos/arquivo`, `src/modules/estudos/Arquivo.tsx`). Regras em `src/estudosArquivo.ts`, com teste.
- **Exportar:** `mykhaos-estudos-AAAA-MM-DD.json` (formato `mykhaos/estudos`), com Estudos inteiro e a data de alteração de cada item; baixa no aparelho ou vai para o Drive. Os arquivos anexados (PDFs, livros) não vão.
- **Importar:** aceita esse arquivo ou um **backup do app** (com ou sem senha; só a parte de Estudos entra). Antes, o cartão **Conferir** diz o que entra e o que muda. Usa a mesma junção da conta Google (`mergeData`): o que só existe de um lado fica, no resto vale a alteração mais nova, **nada daqui é apagado** (nem o que foi excluído no outro aparelho).
- **Texto diferente nos dois lados** (página ou mapa): escolher **Deste aparelho**, **Do arquivo** ou **As duas** (a do arquivo entra logo depois, com "(do arquivo)" no nome). A mais nova já vem marcada; com 3 ou mais, dá para escolher para todas de uma vez. Alternante aberto ou ramo recolhido não conta como diferença.
- **Excluído aqui** não volta sozinho: uma chave mostra os nomes e deixa trazer de volta. Se mudou no outro aparelho depois da exclusão, volta.
- **Semana:** duas rotinas não se misturam; do arquivo vêm só os horários feitos e os marcados à mão (num aparelho sem horários, vem tudo).
- **Desfazer a importação** fica na tela até sair dela.
- **Proteção:** abrir esse arquivo em Configurações › Backup não substitui o app; avisa onde abrir. Em Importar curso, também.
- Decisão: a ordem de cursos, preferências do Foco e da tela ficam as deste aparelho.

## O que foi construído (v0.28, N11.3)
- **Árvore:** ideia central → ramos → sub-ramos (até 6 níveis). Dados em `StudyMap.root` (`MapNode`: texto, cor, recolhido, filhos); mapas antigos (centro + ramos + detalhes) convertidos em `normalize()` sem perda. Regras em `src/mapas.ts`, 5 testes em `src/mapas.test.ts`.
- **Desenho:** automático, para os dois lados (metade dos ramos à direita, metade à esquerda), sem sobreposição; cada ramo principal com uma cor, os sub-ramos herdam; a central em verde. Linhas curvas. Texto comprido é cortado no desenho e aparece inteiro no painel.
- **Editar:** tocar numa ideia seleciona; o painel embaixo tem o texto, "Dentro" (sub-ramo), "Ao lado", "Subir", "Descer", "Mudar de ramo" (lista dos lugares possíveis), "Recolher/Expandir", 8 cores e "Excluir" (com ideias dentro pede confirmação). Ao criar, o cursor vai para o texto novo. No teclado: Enter cria ao lado, Tab cria dentro, Delete exclui.
- **Navegar:** arrastar move, pinça e rodinha do mouse aproximam, botões −, + e "Ajustar". Abre num tamanho legível centrado na ideia central; "Ajustar" mostra o mapa inteiro. A ideia selecionada sempre fica à vista. Alvos de toque grandes (bolinha de recolher com área de toque maior).
- **Recolher:** a bolinha na ponta do ramo recolhe e expande; recolhido, mostra quantas ideias guarda.
- **Notebook:** o mapa pode ser do notebook inteiro ou de uma página (`pageId`). A página tem o cartão "Mapas desta página" e o + oferece "Mapa mental desta página" (a ideia central já vem com o nome da página).
- Salva a cada mudança. Miniaturas reais (o mesmo desenho, parado) na lista e nas sugestões.
- **Tela cheia (M30, v0.62):** "Editar em tela cheia" abre o mapa ocupando a tela; tocar seleciona, tocar de novo escreve direto na ideia (Enter salva e cria a próxima); barra de baixo com as ações e as cores; Desfazer no topo. O painel de edição embaixo do mapa saiu.
- Arrastar as ideias com o dedo para outro ramo ficou de fora (usa "Mudar de ramo"), para não confundir com arrastar o mapa.

## O que foi construído (v0.27, N11.2a e N11.2b)
- **Editor de texto** em cada página (biblioteca Tiptap 3.33.1, carregada só ao abrir uma página; arquivo separado de ~137 KB compactado).
- **Blocos:** texto, título 1/2/3, lista, lista numerada, checklist, citação, divisor, **alternante** (o texto do bloco vira o título; abre e recolhe, e o estado fica guardado) e imagem. O seletor "Tipo do bloco" transforma um bloco em outro sem apagar o texto.
- **Texto:** negrito, itálico, sublinhado, destaque, 5 cores, link (com ficha para o endereço).
- **Mover blocos:** setas de subir e descer na barra (valem para computador e celular). Arrastar com o mouse ficou de fora.
- **Celular × computador:** a mesma tela e o mesmo documento. Abaixo de 900px a barra mostra tipo, negrito, itálico, destaque, lista, checklist e mover; "Mais" abre o resto. Testado: página feita em 1280px aberta em 412px com a mesma estrutura, editada no celular e reaberta.
- **Imagens:** reduzidas para até 1280px (JPEG) e guardadas dentro da página; entram no backup. PDFs e outros arquivos continuam no M14.
- **Salvar:** sozinho, meio segundo depois de parar de digitar, ao sair do campo e ao fechar o app. O histórico ganha uma linha por página a cada visita.
- **Dados:** a página guarda `doc` (JSON do editor) e `sourceIds` (fontes ligadas). Os blocos antigos são convertidos em `normalize()`: anotação → parágrafos; termos → lista com o termo em negrito; fontes → fontes da página. `StudyBlock` só existe para essa conversão.
- Regras em `src/estudos.ts` (`blocksToDoc`, `normalizeDoc`, `docText`, `docIsEmpty`), 2 testes novos. Tela em `src/modules/estudos/Editor.tsx`.
- Correção junto: o botão + de Estudos esticava no computador.
- **v0.28.1 (C11):** a barra e a paleta de cores ficam num bloco só (`.ed-bar`) preso no topo; antes a paleta ficava parada no texto ao rolar.

## O que foi construído (v0.26, N11.1)
- Notebook com **descrição**, **páginas** e **subpáginas** (um nível). Capa do notebook: lista de páginas em árvore, ciclos ligados, fontes, mapas e histórico. Cada página tem sua tela, com caminho no topo, subpáginas e anterior/próxima.
- **Organizar:** subir e descer entre irmãs; editar para renomear, mudar de lugar (principal ou dentro de outra) e excluir (leva as subpáginas, com confirmação).
- **Trilha › "Notebook":** leva os tópicos marcados para um notebook existente ou novo, sem repetir. Um notebook junta tópicos de várias trilhas e áreas; a página mostra "Da Biblioteca: …" e a situação no ciclo.
- Ao montar um ciclo, o app sugere o notebook que já tem páginas daqueles tópicos.
- **Migração:** os "assuntos" antigos viram páginas principais em `normalize()`, com os mesmos blocos. Cada página tem `updatedAt` (base da sincronização da N11.4).
- Blocos continuam os de antes (anotação, termos, fontes); o editor rico entra na N11.2a.
- Regras em `src/estudos.ts` (`pageTree`, `movePage`, `setPageParent`, `removePage`, `addTopicsAsPages`), 2 testes novos.

## Fora do escopo agora
Sincronização automática por login (fica no N9), PDFs e documentos dentro do app (M14), colaboração, IA que lê as fontes.
