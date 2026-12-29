# Menu do celular: Grade ou Janelas (E63 + E64 + E65 + E66)

Aprovado em 08/12 ("sim"). **Padrão: Grade.** Construir tudo num PR só, numa sessão nova (tamanho G).

> **Revisto e feito (v0.189.0, 08/12): Grade + Multijanelas.** Prévia definitiva: https://claude.ai/artifact/ME4viGEjZ2CBhEdkQwE18J.
> Pedido do Leonardo na sessão de construção: em vez de escolher "Tipo de menu", o Menu é **sempre a Grade**; **Multijanelas** é um liga/desliga (Configurações › Barras e navegação, campo `multiWindows`, desligado de início). Ligado: puxar a barra abre a Grade e **subir de novo** (na alcinha, ou no fim da lista continuando a puxar) abre as janelas; **abaixar devagar** volta à Grade, **abaixar forte** fecha tudo e fica na tela atual; o voltar do celular volta à Grade.
> **E75 (09/12, v0.203.0):** tocar num cartão das Recentes faz a miniatura crescer do lugar onde está até encher a tela (0,3 s); os outros cartões e os textos somem e, no fim, a tela de verdade entra. Com "reduzir movimento", abre direto.

> **E96 (29/12, v0.378.1):** atalhos em **3 por linha**, ícone ao lado do nome, todos do mesmo tamanho; o Menu sobe até **caber inteiro, sem rolagem** (até 94% da tela; em tela baixa os cartões apertam em até 2 passos, `data-fit` em `src/BarPull.tsx`). Módulo ou atalho novo no Menu: conferir que continua sem rolar em 360 × 640.

> **v0.192.0 (08/12):** empurrar um cartão para cima nas Recentes tira aquele módulo da lista (`forgetScreen` em `navStack.ts`, `forgetRecent` em `router.ts`): ele esquece onde parou e volta a abrir pela casa. Soltar perto volta o cartão; fechar o último volta à Grade.
> As janelas são as **recentes**: um cartão por módulo usado, do mais novo ao mais antigo, com a **miniatura da tela** no momento em que você saiu dela (cópia da tela, sem fotos ao vivo) e o nome ("Finanças / Contas"); sem atalhos embaixo (ficam na Grade). Código: `src/Janelas.tsx`, `src/BarPull.tsx`, `src/router.ts` (onde parou e miniaturas), `src/navStack.ts` (`noteScreen`, `resumeRoute`), `src/moduleBar.ts` (`menuModules`, `swapIntoBar`).
> O texto abaixo é a especificação aprovada antes da revisão (o "Tipo de menu" e a ordem fixa dos cartões não valem mais).
Prévia escolhida: https://claude.ai/artifact/VqSJZgGQPh19p59G7JP8qk ("Grade ou Janelas").
Prévias descartadas (só para consulta): telas abertas `7vE6y82Yhov4aAYGcZQKXA`, versão enxuta `AUWYvtFmdYnxBQTqHMShno`.

## O que muda (só no celular)

### E63: Tipo de menu
- Configurações › Barras e navegação › **Tipo de menu: Grade · Janelas** (campo novo em `settings`, ex.: `menuType: 'grade' | 'janelas'`, padrão `'grade'` em `normalize()` de `src/data.ts`, com teste).
- **Grade:** a gaveta de hoje (puxar a barra para cima), com os módulos em ícones e os atalhos em ícones embaixo, como hoje (Ajustes, Como usar, Sincronizar, Você, Guardados). **Sem Recentes.**
- **Janelas:** puxar a barra para cima **encolhe a tela junto com o dedo**; ao soltar (passou de ~40 px ou jogada rápida) abre a tela "Módulos":
  - um **cartão grande por módulo**, lado a lado, rolando para o lado (scroll-snap), na ordem **Início → 3 favoritos → demais módulos** (a mesma ordem do Menu);
  - cada cartão mostra a miniatura da **tela onde a pessoa parou** naquele módulo e o nome ("Finanças / Contas"); o módulo atual vem no centro, com borda verde;
  - tocar no cartão abre o módulo naquela tela (animação de aproximar);
  - embaixo, os **atalhos** em botões redondos (Guardados, Como usar, Sincronizar, Configurações), **sem X** e sem fechar cartões;
  - tocar fora dos cartões ou voltar do celular fecha.
- **Cada módulo lembra a última tela** (vale nos dois tipos): tocar num módulo (favorito, Menu ou Início) abre onde parou. A seta ‹ e a casa do módulo continuam levando à casa do módulo. Guardar em memória da sessão (não precisa ir para o backup).
- Miniatura: na prévia é a tela desenhada em escala. No app, o mais simples é um **cartão-resumo** do módulo (ícone, nome, tela onde parou e 2 ou 3 linhas do conteúdo), em vez de foto da tela. Decidir na construção e avisar o Leonardo se mudar o visual.

### E64: barra empurrada pelo menu
- Enquanto a gaveta sobe, a barra sobe **colada na borda dela** e some no caminho (some por volta de 40%); ao fechar, volta como no E57 (as duas opções do `barReturn`). Em `barFollow` de `src/BarPull.tsx`. No modo Janelas, a barra some enquanto a tela encolhe.

### E65: favoritos fora do Menu
- Os 3 favoritos da barra **não aparecem** no Menu (Grade) e aparecem logo depois do Início nas Janelas.
- **Lápis do Menu:** tocar num módulo e depois no espaço da barra que vai trocar; o que sai da barra **entra no começo** do Menu. Reaproveitar `placeFavorite` em `src/moduleBar.ts` (já tem teste) e a ordem dos módulos do Menu.

### E66: sem escolha de visual no celular
- Some do celular o **Misto · Grade · Lista** (`drawerView` em `src/types.ts`); no celular a gaveta é sempre grade. A escolha continua só na barra lateral do computador. Os atalhos continuam.

## Sem nada disto (decidido na revisão de uso de 08/12)
Segurar a barra para abrir as telas abertas, segurar a casa, deslizar para o lado na barra, risquinho indicador, lista de telas abertas para fechar.

## Onde mexer
`src/BarPull.tsx` (gaveta, gesto, `barFollow`), `src/modules/Mais.tsx` (conteúdo da gaveta e atalhos), `src/moduleBar.ts` (favoritos), `src/router.ts`/`src/navStack.ts` (última tela de cada módulo), `src/modules/Ajustes.tsx` + `src/settingsPages.ts` (linha "Tipo de menu", busca de ajuste), `src/types.ts`/`src/data.ts` (campo novo e `normalize()`), tutorial da barra e guia "Como usar".

## Testes
Testes de regra: `normalize()` com o campo novo, ordem do Menu sem favoritos e com o que saiu da barra no começo, última tela por módulo. Navegador (Pixel 7, pt-BR): Início, gaveta Grade, Janelas, trocar favorito, Configurações › Barras e navegação.
