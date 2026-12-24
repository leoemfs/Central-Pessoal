# Como usar o app (E43): central de ajuda

Pedido do Leonardo em 18/11; prévia aprovada em 19/11: https://claude.ai/artifact/6DAKtA79Nf9fD9mb3qa72A

## A ideia
O atalho da gaveta "Como usar a barra" virou **"Como usar o app"** (`#/ajuda`), uma central de ajuda única:
- **No topo:** o tutorial da barra (o de sempre, `openTutorial` em `src/modules/Montagem.tsx`).
- **Embaixo:** **"Guia de cada módulo"**: ícone do módulo, número de passos e o selo **Novo** ou **Visto**. Só aparecem módulos à vista (os guardados não).
- **Primeira vez em cada módulo:** um cartão **"Como usar <módulo>"** no topo da casa do módulo, com "Ver o passo a passo" e o ícone de **arquivar**. Ao arquivar (ou depois de abrir o guia), o cartão some.
- **Guia também no ⋮ do módulo:** "Como usar <módulo>", logo antes da busca (`usePageMenu` em `src/PageMenu.tsx`).
- **O guia:** uma janela passo a passo, igual à de Estudos (`TutorialSheet` em `src/modules/estudos/Tutorial.tsx`): "1 de N", Voltar/Próximo, um desenho ou ícone por passo e um atalho "Abrir <tela> ›" para a tela daquele passo.

## Como está feito (parte 1, v0.146.0, PR #254)
- `src/modules/Ajuda.tsx`: a tela da central.
- `src/guias.ts` (+ `guias.test.ts`): a lista `GUIDES` (`{ id, label, steps }`), `visibleGuides()` e `markSeen()`.
- `settings.guidesSeen: string[]` (padrão `[]` em `normalize()`): guias já abertos ("Visto").
- Estudos já tem tudo: guia (6 passos), cartão da 1ª vez (`TutorialCard`, com arquivar em `study.tutorialOff`) e "Como usar Estudos" no ⋮. Abrir o guia marca "Visto".
- Gaveta: atalho id `barra` em `src/modules/Mais.tsx` (o id ficou igual para não bagunçar a ordem salva).
- **⋮ do Início** (v0.149.1): "Como usar o app", para quem ainda não usa a gaveta.

## Parte 2: Finanças (v0.147.0)
- **Guia comum** `src/modules/Guia.tsx`: `GuideSheet` (id, label, steps) e `GuideCard` (cartão da 1ª vez com arquivar). Passo sem `go` não mostra atalho. Estudos passou a usar os dois (o arquivar dele continua em `study.tutorialOff`).
- `settings.guidesOff: string[]` (padrão `[]` em `normalize()`): cartões arquivados. `showGuideCard()` e `archiveGuide()` em `src/guias.ts`.
- Finanças: passos em `src/modules/financas/Guia.tsx`; cartão no topo da casa (todas as abas); ⋮ com "Como usar Finanças" e, se arquivado, "Mostrar o cartão \"Como usar\"".
- **Para o próximo módulo:** criar `src/modules/<módulo>/Guia.tsx` com os passos, pôr `GuideCard` na casa, o item no ⋮ (`usePageMenu`), a linha em `GUIDES` e o `open === '<id>'` em `Ajuda.tsx`.

## Parte 3: Diário (v0.148.0)
- Passos em `src/modules/DiarioGuia.tsx` (o Diário não tem pasta própria). Cartão no topo do feed (some durante a busca); ⋮: ordem, "Como usar Diário", "Mostrar o cartão" (se arquivado) e a busca por último.

## Parte 4: Agenda (v0.149.0)
- Passos em `src/modules/AgendaGuia.tsx`. Cartão logo abaixo do cabeçalho (nas duas abas); ⋮: "Como usar Agenda", "Mostrar o cartão" (se arquivado) e a busca por último. Os atalhos do guia abrem compromisso novo, Tarefas, Hoje e Próximos.

## Parte 5: Listas (v0.151.0)
- Passos em `src/modules/ListasGuia.tsx`. Cartão logo abaixo das fichas de categoria; ⋮ da casa (não dentro de uma lista): Personalizar cartões, "Como usar Listas", "Mostrar o cartão" (se arquivado) e a busca por último. Os atalhos do guia abrem lista nova, receitas (Cozinha), Compras e Preços.

## Parte 6: Núcleo (v0.152.0)
- Passos em `src/modules/NucleoGuia.tsx`. Cartão logo abaixo das abas (nas quatro abas); ⋮: Arquivados (se houver), "Como usar Núcleo", "Mostrar o cartão" (se arquivado) e a busca por último. Os atalhos do guia abrem ritual/hábito novo, a aba Mente, Progresso e Práticas.

## Parte 7: Carreira e Evolução (v0.299.0)
- Passos em `src/modules/CarreiraGuia.tsx` e `src/modules/EvolucaoGuia.tsx` (6 cada). Cartão da 1ª vez, item no ⋮ e linha na central, como nos outros.

## O que falta (uma parte por vez, tamanho P cada)
Para cada módulo:
1. **Guia** com os passos (texto curto, em português simples), num componente genérico reaproveitável. Ao fazer Finanças, transformar o `TutorialSheet` de Estudos num `GuideSheet` comum que recebe os passos.
2. **Cartão da 1ª vez** na casa do módulo, com arquivar. Guardar quem foi arquivado num campo novo de `settings` (ex.: `guidesOff: string[]`, com padrão em `normalize()`), em vez de um campo por módulo.
3. **"Como usar <módulo>"** no ⋮ da casa do módulo (antes da busca).
4. Entrar em `GUIDES` (`src/guias.ts`) para aparecer na central.

Ordem combinada: ~~Finanças~~, ~~Diário~~, ~~Agenda~~, ~~Listas~~, ~~Núcleo~~, ~~Carreira~~, ~~Objetivos (em Evolução)~~, ~~Notas~~ (v0.338.0). **Todos feitos:** Saúde e Você entraram nos guias de Corpo e mente e de Evolução.

### Passos sugeridos para Finanças (6)
1. **As quatro abas:** Despesas, Receitas, Cartões e Caixinhas; o mês fica logo abaixo (tocar no mês abre "Escolher mês").
2. **Botão +:** lança despesa (conta, compra, parcela) ou receita; por último, Categorias.
3. **Orçamento** (ferramenta à esquerda na barra): limite por categoria e aviso ao passar de 80%.
4. **Relatórios** (ferramenta à direita): para onde foi o dinheiro no mês e nos últimos 6 meses.
5. **Cartões e faturas:** compras no cartão entram na fatura do mês certo; tocar na fatura para ver e pagar.
6. **Caixinhas:** guardar dinheiro para um objetivo, com depósitos e retiradas.

## Regras do app que valem aqui
- Barra de cima: ‹ · caminho · ⋮ (ver `CLAUDE.md`). Nada de botão de ajuda solto no topo.
- Texto simples e curto; cada passo com no máximo 2 frases.
- Antes do PR: `npm test`, `npm run build` e Playwright no Pixel 7 (central, guia, cartão, ⋮ e "Visto").
