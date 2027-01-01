# E112: Barra fixa ou dinâmica

**Pedido (Leonardo, 01/01):** todos a quem ele apresenta o app ficam confusos com a barra de baixo, porque ela muda ao entrar num módulo. Ideia: começar com a barra **fixa**, levar os atalhos do módulo para outro lugar (⋮ ou abas, a depender da tela) e deixar a barra de hoje, que ele acha impecável, como opção **dinâmica**.

**Situação:** especificado; [prévia navegável](https://claude.ai/artifact/UEaXCabwNETwHh7WVckJB6) feita em 01/01; falta a aprovação. **Tamanho:** M. **Só no celular e no tablet com a barra de baixo.**

## Proposta
Configurações › Barras e navegação › **Barra de baixo**:
- **Fixa** (padrão de quem começa agora): os mesmos botões em todas as telas. O módulo aberto fica marcado; tocar nele de novo volta para a casa do módulo.
- **Dinâmica** (a de hoje, sem mudar nada): alterna entre os favoritos e os atalhos do módulo.
- Quem já usa o app continua na **Dinâmica**, sem perceber a troca.

### Onde ficam os atalhos do módulo na Fixa
Um lugar só, igual em todos os módulos, sem linha a mais na tela. Em comparação na prévia:
- **No ⋮** (Leonardo está quase optando, 01/01): Controle e Contas no começo do menu de 3 pontinhos. Tela limpa; em troca, fica mais escondido para quem é novo.
- **No título** (recomendado): o nome da tela ganha uma setinha (**Finanças ⌄**) e abre o menu pequeno com as outras partes do módulo. Tela igualmente limpa, e a setinha mostra que há mais. O nome cinza continua levando ao nível de cima.

**Descartados por ele na prévia (01/01):**
- 2 botões só na casa do módulo: ao entrar em Contas a linha some e as abas sobem de repente.
- Linha parada Finanças · Controle · Contas: o nome do módulo repete no título, na linha e na barra de baixo.

### Botão Menu
Hoje o menu inteiro só abre puxando a barra para cima, gesto que quem é novo também não adivinha.
**Recomendado na Fixa:** Início · favorito · favorito · **Menu** · **+** (o gesto continua valendo). O 3º favorito fica no Menu.

## A decidir na prévia
1. Menu no 3º espaço (recomendado) ou 3 favoritos, sem botão de menu.
2. Atalhos no ⋮ ou no título.

## Ligações
- **Afeta:** todos os módulos com barra própria, Configurações (Barras e navegação; **Barra do módulo**, E62, passa a escolher os 2 atalhos do menu), montagem do app, tutorial da barra, guias "Como usar", gaveta (o 3º favorito aparece nela).
- **Jornada, avisos e widgets:** nada.
- **Onde mexer:** `src/App.tsx` (`placed`, `middle`, `showFavs`), `src/moduleBar.ts`, `src/BarraMeio.tsx`, `src/data.ts` (campo novo; não aproveitar o antigo `barLayout`, conferir antes), `BarTutorial`, `src/modules/Montagem.tsx`.
- **Cuidado:** backup ou dados antigos sem o campo = Dinâmica; só o app novo começa na Fixa.
