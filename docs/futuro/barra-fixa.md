# E112: Barra fixa ou dinâmica

**Pedido (Leonardo, 01/01):** todos a quem ele apresenta o app ficam confusos com a barra de baixo, porque ela muda ao entrar num módulo. Ideia: começar com a barra **fixa**, levar os atalhos do módulo para outro lugar (⋮ ou abas, a depender da tela) e deixar a barra de hoje, que ele acha impecável, como opção **dinâmica**.

**Situação:** aprovado em 01/01 ([prévia navegável](https://claude.ai/artifact/UEaXCabwNETwHh7WVckJB6)); pacote A construído na v0.409.0 (opção, desligada); faltam B a F. **Tamanho:** M (G, em 2 partes, com "Tudo numa barra"). **Só no celular e no tablet com a barra de baixo.**

## Proposta
Configurações › Barras e navegação › **Barra de baixo**:
- **Fixa** (padrão de quem começa agora): os mesmos botões em todas as telas. O módulo aberto fica marcado; tocar nele de novo volta para a casa do módulo.
- **Dinâmica** (a de hoje, sem mudar nada): alterna entre os favoritos e os atalhos do módulo.
- Quem já usa o app continua na **Dinâmica**, sem perceber a troca.

### Onde ficam os atalhos do módulo na Fixa
Um lugar só, igual em todos os módulos, sem linha a mais na tela. Em comparação na prévia:
- **Tudo numa barra** (ideia do Leonardo, 01/01; **recomendado**): as abas e os atalhos do módulo numa barra só, parada no alto, que rola para o lado: **Despesas · Receitas · Caixinhas · Controle · Contas**. Nada escondido, nada repetido, nada pula.
  - **Visual (Leonardo, 01/01): a cápsula com a pílula verde que se arrasta**, a mesma de hoje (`Segmented`, `src/pilula.ts`, E77 + E100). **Nome com traço embaixo: nunca nas abas**; ficou só para as telas de dentro (E114). O arraste hoje só existe no Vidro: decidir se passa a valer também com a textura desligada.
  - Cabem sem rolar 8 dos 12 módulos (medido a 393 px). Rolam Finanças (5), Evolução (5), Eventos (4) e Corpo e mente (7, a mais cheia). A última fica cortada na borda, para mostrar que tem mais; a aberta rola sozinha até aparecer.
  - Tela com partes próprias (Contas · Cartões, Orçamento · Relatórios, Rotinas, Progresso, Ciclos): telas de dentro (nome com traço, E114) **embaixo** da barra, que não se mexe.
  - Módulo sem abas: a 1ª aba não repete o nome do módulo. Nomes provisórios: Diário = Registros, Agenda = Calendário, Estudos = Meus estudos, Notas = Minhas notas, Pessoas = Todas, Crescer = Para hoje, Destravar = Agora.
  - Mexe no topo de todos os módulos (`PageHeader`, `Segmented` com a pílula do E100, deslizar entre abas): o item passa a **G**, em 2 partes: 1) barra fixa + barra única; 2) tutorial, montagem e guias. Só publicar como padrão de quem começa quando as duas estiverem prontas.
- **No ⋮** (Leonardo está quase optando, 01/01): Controle e Contas no começo do menu de 3 pontinhos. Tela limpa; em troca, fica mais escondido para quem é novo.
- **No título**: o nome da tela ganha uma setinha (**Finanças ⌄**) e abre o menu pequeno com as outras partes do módulo. Tela igualmente limpa, e a setinha mostra que há mais. O nome cinza continua levando ao nível de cima.

**Descartados por ele na prévia (01/01):**
- 2 botões só na casa do módulo: ao entrar em Contas a linha some e as abas sobem de repente.
- Linha parada Finanças · Controle · Contas: o nome do módulo repete no título, na linha e na barra de baixo.

### Botão Menu
Hoje o menu inteiro só abre puxando a barra para cima, gesto que quem é novo também não adivinha.
**Recomendado na Fixa:** Início · favorito · favorito · **Menu** · **+** (o gesto continua valendo). O 3º favorito fica no Menu.

## Decidido pelo Leonardo (01/01)
**Fixa · 3 favoritos · até 4 abas** (Início · 3 favoritos · +; sem botão Menu na barra). As seções acima ficam como histórico das opções.
- O menu inteiro continua abrindo ao **puxar a barra para cima**. Consequência: quem é novo precisa descobrir o gesto para chegar aos outros módulos. Sugestão do Claude, a confirmar: um **tracinho** em cima da barra e uma dica na primeira vez.
- Módulo fora dos favoritos: nenhum dos 3 fica aceso; o nome no topo diz onde se está.
- Falta confirmar: aprovação para construir, abrir sempre na 1ª aba, mês no título ao recolher, tracinho.

## Ligações
- **Afeta:** todos os módulos com barra própria, Configurações (Barras e navegação; **Barra do módulo**, E62, passa a escolher os 2 atalhos do menu), montagem do app, tutorial da barra, guias "Como usar", gaveta (o 3º favorito aparece nela).
- **Jornada, avisos e widgets:** nada.
- **Onde mexer:** `src/App.tsx` (`placed`, `middle`, `showFavs`), `src/moduleBar.ts`, `src/BarraMeio.tsx`, `src/data.ts` (campo novo; não aproveitar o antigo `barLayout`, conferir antes), `BarTutorial`, `src/modules/Montagem.tsx`.
- **Cuidado:** backup ou dados antigos sem o campo = Dinâmica; só o app novo começa na Fixa.

## E113: tela de dentro como favorito (ideia, 01/01)
Pedido: pôr Humor na barra e ir direto; dali, ir para o Diário. Construir **depois** do E112, só na barra Fixa.

**Para não complicar quem é comum:**
- Padrão continua Finanças e Diário; a montagem do app não pergunta nem oferece telas.
- Em Configurações, a lista mostra os módulos; as telas ficam recolhidas em "Telas de dentro dos módulos".
- Não serve de solução para achar os atalhos (quem é novo não sabe que eles existem): isso é papel do ⋮ ou do título, no E112.

**Regras:** em Humor, a seta ‹ leva ao Início, porque Humor passa a ser aba do Diário (E114); Registros fica à vista na mesma cápsula. Só um botão aceso por vez: a tela exata ganha; sem ela na barra, acende o módulo; sem nenhum dos dois, nada acende. O módulo que não está na barra aparece no Menu.
**Onde mexer:** `FAVORITABLE`, `normalizeFavorites`, `placeFavorite` e `menuModules` em `src/moduleBar.ts` (as telas já existem em `toolOptions`, E62).
