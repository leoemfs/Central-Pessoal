# E112: Barra fixa ou dinâmica

**Pedido (Leonardo, 01/01):** todos a quem ele apresenta o app ficam confusos com a barra de baixo, porque ela muda ao entrar num módulo. Ideia: começar com a barra **fixa**, levar os atalhos do módulo para outro lugar (⋮ ou abas, a depender da tela) e deixar a barra de hoje, que ele acha impecável, como opção **dinâmica**.

**Situação:** especificado; [prévia navegável](https://claude.ai/artifact/UEaXCabwNETwHh7WVckJB6) feita em 01/01; falta a aprovação. **Tamanho:** M. **Só no celular e no tablet com a barra de baixo.**

## Proposta
Configurações › Barras e navegação › **Barra de baixo**:
- **Fixa** (padrão de quem começa agora): os mesmos botões em todas as telas. O módulo aberto fica marcado; tocar nele de novo volta para a casa do módulo.
- **Dinâmica** (a de hoje, sem mudar nada): alterna entre os favoritos e os atalhos do módulo.
- Quem já usa o app continua na **Dinâmica**, sem perceber a troca.

### Onde ficam os atalhos do módulo na Fixa
**Recomendado: um lugar só, igual em todos os módulos:** uma **linha do módulo** no alto, só com nomes e um traço verde no atual (ex.: **Finanças · Controle · Contas**). Ela fica **parada, na mesma altura, em todas as telas do módulo**, e as abas vêm sempre embaixo dela.
- **Revisto em 01/01 (Leonardo, na prévia):** na 1ª versão a linha só existia na casa do módulo; ao entrar em Contas ela sumia e as abas subiam de repente. Não repetir: conferir no teste que as abas têm a mesma altura na casa e nas ferramentas.
- Só no ⋮: fica escondido; quem é novo não descobre Humor, Rotinas ou Contas.
- Como abas: muitos módulos já têm abas no topo (Despesas · Receitas · Caixinhas) e ficariam duas linhas de abas.
- Um lugar em cada tela: repete o problema de ter de explicar.

### Botão Menu
Hoje o menu inteiro só abre puxando a barra para cima, gesto que quem é novo também não adivinha.
**Recomendado na Fixa:** Início · favorito · favorito · **Menu** · **+** (o gesto continua valendo). O 3º favorito fica no Menu.

## A decidir na prévia
1. Menu no 3º espaço (recomendado) ou 3 favoritos, sem botão de menu.
2. Linha do módulo, parada no alto (recomendado) ou atalhos no ⋮.

## Ligações
- **Afeta:** todos os módulos com barra própria, Configurações (Barras e navegação; **Barra do módulo**, E62, passa a escolher as 2 ferramentas da linha), montagem do app, tutorial da barra, guias "Como usar", gaveta (o 3º favorito aparece nela).
- **Jornada, avisos e widgets:** nada.
- **Onde mexer:** `src/App.tsx` (`placed`, `middle`, `showFavs`), `src/moduleBar.ts`, `src/BarraMeio.tsx`, `src/data.ts` (campo novo; não aproveitar o antigo `barLayout`, conferir antes), `BarTutorial`, `src/modules/Montagem.tsx`.
- **Cuidado:** backup ou dados antigos sem o campo = Dinâmica; só o app novo começa na Fixa.
