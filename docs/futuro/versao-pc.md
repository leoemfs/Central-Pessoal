# Versão PC (PWA no computador)

> Central própria da versão para computador (13/11). **Recuperado em 16/11:** este documento e a prévia da coluna ficaram num branch que nunca foi mesclado; os códigos E21/E22 daquela sessão já eram usados por outros itens, então aqui a coluna virou **E34** e a central do PC virou **E35**. Com o app Android (N4), o computador continua usando o **PWA**: por isso a compatibilidade com o PC começa já.
> **Duas versões do mesmo app:** **celular** (barra de baixo, gestos) e **PC** (menu lateral, mouse e teclado). Os dados são os mesmos; muda só o jeito de mostrar e de usar.

## Larguras da tela (regra)
| Largura da janela | Versão | O que aparece |
|---|---|---|
| menos de 900 px | celular | barra de baixo, cabeçalho que some ao rolar, gestos |
| 900 a 1279 px | PC | menu fixo à esquerda + módulo no meio (como hoje; print de 13/11 em ~930 px) |
| 1280 px ou mais | PC larga | menu + módulo + coluna **"Sempre à vista"** à direita (E34) |

- Diminuiu a janela: a coluna da direita **some** antes de apertar o módulo. Nada pode quebrar nem rolar para o lado.
- Hoje o app troca para a versão PC em 900 px (`@media (min-width: 900px)` no CSS). A faixa de 1280 px é nova (E34).

## O que é só do celular (não vale no PC)
- **Esconder as barras ao rolar** (o cabeçalho some ao rolar para baixo e volta ao puxar para cima): no PC fica sempre fixo, e a opção em Personalização só aparece no celular.
- Deslizar o dedo para trocar de aba (E5) e outros gestos de toque: no PC, clicar nas abas.
- Barra de baixo, botão "tocar de novo mostra os favoritos" e tutorial da barra: só celular.
- *A conferir item a item na parte PC1.*

## Partes (propostas, nada aprovado ainda)
- **PC1 · Levantamento (P, só documento):** passar tela por tela em 900, 1280 e 1600 px e listar o que é só do celular, o que quebra e o que falta no PC (atalhos de teclado, passar o mouse, menu de clique direito).
- **PC2 · Regras de largura e celular × PC (P):** a faixa de 1280 px, o cabeçalho sem "esconder ao rolar" no PC e os gestos desligados no PC.
- **PC3 · Coluna "Sempre à vista" (E34, M):** parte 1, calendário com tarefas + Diário fixos; parte 2, escolher com o lápis. Prévia: https://claude.ai/artifact/6ieaisBSfhX9ayDtYcJE9V
- **Depois:** atalhos de teclado (ex.: `N` nova despesa, `/` buscar), instalação do PWA no Windows, janela própria.

## Histórico
- v0.202.0 (E72, E73, E74): no Início, sino e ⋮ na linha do "Bom dia"; arrastar cartões com o mouse (alça ⋮⋮) entre o Início e a coluna e para reordenar (um lugar só por cartão, regra do E34); « » recolhe o menu e a coluna em faixas finas de ícones (campos `menuCollapsed` e `sideCollapsed`, padrão aberto); coluna recolhida devolve os cartões ao Início, em 2 colunas (os cartões descem pela primeira e seguem na segunda). Código: `cardDrag.tsx` (arrasto), `placeCard`/`placeSide` em `cardLayout.ts`, `useHeadSlot` em `wide.ts`.
- v0.98 (E27): caminho clicável na primeira linha do meio; menu lateral troca de módulo como a barra.
- v0.97 (E35.2): coluna "Sempre à vista" a partir de 1280 px: atalhos dos módulos em grade de 3 (padrão Finanças, Diário, Agenda, Listas, Estudos, Jornada; somem com a coluna, não vão para o Início) e com os cartões do Início (padrão: compromissos, tarefas, diário e contas), Editar para subir, descer, tirar e adicionar; cartões da coluna saem do Início e voltam quando ela some.
- v0.96 (E35.1, C15, C16): menu em três partes (topo fixo, lista, pé com conta e Configurações), ícones do menu no estilo escolhido, rolagem discreta, meio de 820 px, barra da Jornada dentro do meio em uma linha.
- v0.27.1 (C10): coluna central de 980 px no computador.
- 13/11: A coluna (hoje E34) e esta central (hoje E35) criados a partir do print do Mais em ~930 px (menu + conteúdo, sem coluna).

Afeta: layout do app todo (`App.tsx`, CSS), Personalização (opção de esconder ao rolar), Início (`cardLayout.ts`, cartões da coluna), backup.

## Cartões da coluna × Início (16/11)
- A coluna usa os **mesmos cartões do Início** (não são cartões novos).
- Cartão posto na coluna **sai do Início** enquanto a coluna está visível, para não aparecer em dois lugares.
- Janela estreita (coluna escondida) ou celular: o cartão **volta ao Início** sozinho, no mesmo lugar.

## Ligado a outros itens (16/11)
- **E27 · Caminho no computador:** a primeira linha do conteúdo mostra "Início › Finanças › Orçamento", clicável (documento `navegacao-v2.md`). Entra junto com o PC2.
- **E25:** no celular o menu ☰ saiu (tudo na gaveta); no computador a **barra lateral continua** (regra do `CLAUDE.md`).
- **E31/E33:** tamanho e estilo dos ícones valem também no computador (barra lateral e coluna).
- **Antes de construir:** conferir esta central e a prévia, para não repetir o caso da Jornada (construída e depois refeita).

## Aprovado em 16/11 (prévia: https://claude.ai/artifact/D8q69nMGyQyZjXYXqUzSiz)
**E35.1 · Menu + meio (M)**
- Menu (232 px): busca **fixa no topo** (atalho `/`); grupos por categoria e "em breve"; **conta + Configurações fixos embaixo**; ícones seguem Estilo/Cor/Tamanho (C15).
- Indicador de rolagem **discreto**: fino, quase invisível, aparece ao passar o mouse ou rolar. Vale para o menu, o meio e a coluna.
- Meio: largura máxima de 820 px, centralizado; caminho clicável no topo (E27); toda tela cabe nele.
- Jornada no computador (C16): a barra dela fica dentro do meio, numa linha; barra de cima e de baixo da Jornada **sempre fixas** (sem esconder ao rolar), só na Jornada.
**E35.2 · Coluna de cartões (E34, M)**
- A partir de 1280 px; cartões do Início (saem do Início enquanto a coluna aparece); lápis para escolher e ordenar.
