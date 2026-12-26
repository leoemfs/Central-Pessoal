# M78 · Índice flutuante no Notebook (Estudos)

**Situação:** ✅ **feito na v0.344.0 (24/12)**, as três partes juntas, sem prévia (dispensada pelo Leonardo). Ideia de 23/12, com print do painel de abas do Claude Docs.

## Como ficou
- **Conteúdo:** páginas + títulos (como no print), traço em "onde estou" e **+ Nova página**. Nome comprido corta com "…".
- **Quem decide é o espaço que sobra, não o aparelho:** com 740 px ou mais no meio da tela, o painel fica **fixo** à esquerda e recolhe com « (guardado em `settings.nbIndexOff`). Com menos, aparece o botão **Índice** flutuando, e o painel abre por cima do texto (tocar fora, Esc ou voltar fecham). No celular, **⋮ › Índice**.
- **Medido:** computador de 1280 px com menu e Notificações abertos sobra 594 px (botão); tablet deitado de 1180 px, 756 (fixo); tablet em pé de 820 px, 772 (fixo).
- **Cursos:** acima de 15 páginas (`INDEX_ALL`), só a trilha aberta mostra os tópicos; as outras mostram quantos têm.
- **Repetição:** com o painel fixo, o cartão **Subpáginas** some; os botões ‹ anterior · próxima › ficam, porque servem para seguir a leitura.
- **Código:** regras em `src/indice.ts` (com teste), tela em `src/modules/estudos/Indice.tsx`. O editor não mudou.

*O que vem abaixo é o plano original.*

**Tamanho:** M (partes 1 e 2 juntas); a parte 3 (celular) é P/M. **Prévia:** muda a tela, então perguntar antes: navegável ou simples.
**Afeta:** Estudos (Notebook e páginas de curso). O editor é o mesmo de Notas e Diário: o índice fica **fora** dele, para não mudar os outros dois.

## O pedido
Um painel ao lado do texto, como no print: a aba aberta com os **títulos do texto** dentro dela, um **traço** marcando onde a pessoa está, tocar para pular até o trecho e **"+ Nova aba"** no fim. Primeiro só em **tablet e computador**; conferir se dá no celular.

## Como fica no Notebook (proposta)
| No print | No Notebook |
|---|---|
| Aba ("Tab 1") | **Página** do notebook (subpáginas com recuo); tocar troca de página |
| Itens dentro da aba | **Títulos 1, 2 e 3** da página aberta, com recuo por nível; tocar rola até o trecho |
| Traço ao lado do item | **Onde estou:** acompanha a rolagem |
| + Nova aba | **+ Nova página** (abre o formulário que já existe) |

- Nome comprido corta com "…"; painel com muitos itens rola por dentro.
- Página sem títulos: aparece só a lista de páginas. Dica no guia "Como usar": os títulos vêm do menu **Estilo** da barra do editor.
- Recolher o painel com um toque; o app lembra a escolha.
- Vale também nas páginas de **curso** (é a mesma tela); nelas a lista pode ser longa, então só a trilha aberta fica expandida.

## Por tamanho de tela (a confirmar na prévia)
- **Computador (1280 px ou mais):** painel fixo à esquerda do texto. O Notebook já fica numa coluna de leitura, mas a tela tem ainda o menu e a coluna de Notificações: conferir se cabe com os dois abertos.
- **Tablet deitado (1000 a 1279 px):** a coluna de Notificações já ocupa a direita; o painel começa **recolhido** num botão e abre por cima do texto.
- **Tablet em pé (700 a 999 px):** igual, botão que abre por cima.

## Celular: dá para fazer
Um painel fixo **não cabe** (cobriria o texto). O mesmo conteúdo cabe numa **janela de baixo**:
- abrir por **⋮ › Índice** (a página do notebook hoje não tem ⋮; ele passaria a aparecer ali);
- mostra páginas e títulos, com o lugar atual marcado; tocar fecha a janela e pula até o trecho;
- com o teclado aberto, fecha o teclado antes de pular;
- não usa a barra de baixo nem gesto novo, para não brigar com puxar a barra e deslizar.

**Recomendação:** fazer depois do tablet e computador (parte 3), aproveitando a mesma lista.

## Partes
1. Regra pura com testes: tirar os títulos do texto (`doc` da página), com nível e ordem. **Os títulos já ficam gravados**: não precisa de campo novo nas páginas nem mexer nos textos antigos.
2. Painel em tablet e computador: páginas, títulos, onde estou, nova página, recolher.
3. Celular: ⋮ › Índice.

## Cuidados
- O pulo precisa descontar a barra de cima e a barra do editor, que ficam presas no topo, para o título não parar escondido.
- Título dentro de um alternante fechado: abrir o alternante antes de pular.
- Títulos repetidos ou vazios: pular pela **posição**, não pelo nome; vazio não entra na lista.
- Atualizar enquanto digita sem deixar o editor lento.
- "Cada coisa em um lugar só": com o painel à vista, rever o cartão **Subpáginas** e os botões ‹ anterior · próxima › do fim da página (decidir na prévia).

## Ligações
- **Jornada, widgets e avisos:** nada novo. **Barra e abas:** sem mudança. **Backup:** só a escolha aberto/recolhido, se ficar nas configurações (com padrão em `normalize()`).
- **Combina com** o M73 (Organizar Meus notebooks), mas não depende dele.
- **Código:** `src/modules/estudos/Notebooks.tsx` (`NotebookPage`, `pageTree`, `PageSheet`), `Editor.tsx` (títulos 1 a 3), `src/wide.ts`, `src/PageMenu.tsx`.

## Para decidir quando for a vez
1. O painel mostra **páginas + títulos** (recomendado, como no print) ou só os títulos da página aberta?
2. Prévia navegável ou simples?
