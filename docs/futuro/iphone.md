# MyKhaos no iPhone (E101)

> Situação: **anotado em 30/12 para o futuro**, a pedido do Leonardo. Nada construído. Tamanho **G**, dividido em partes; cada parte em sessão própria.
> Leonardo: "As telas no iPhone também ficam assim, algumas passa conteúdo. Eu precisaria de uma otimização para o iPhone, para a gente otimizar, simulando no máximo que der um iPhone, porque fica diferente."

## O problema
1. **Conteúdo passando da tela** em algumas telas (quais: faltam os prints do Leonardo).
2. **Falar segurando o +** não funciona: o iPhone abre o microfone e não devolve a fala (C49, em [`voz.md`](voz.md)).

O app é feito e testado no motor do Chrome (Android e computador). No iPhone, qualquer navegador e o app da tela inicial usam o motor do Safari, que mede e desenha algumas coisas de outro jeito.

## Pistas no código (suspeitas de 30/12, nada confirmado num iPhone)
- **Altura da tela:** 9 lugares do `src/styles.css` usam `100vh`, que no Safari pode contar também a parte atrás da barra do navegador. O certo é `100dvh`, já usado em outros pontos.
- **Teclado:** `interactive-widget` (a página encolhe com o teclado) não vale no iPhone; lá a conta é feita em `src/keyboard.ts`. Conferir formulários, Escrever e a barra de edição.
- **Recorte e barrinha de baixo:** conferir topo, barra de baixo, janelas e telas cheias (`safe-area-inset`).
- **Horário, data e texto:** os campos do iPhone têm largura própria e a letra do sistema é outra; são suspeitos comuns de passar da borda.
- **Vibração** não existe em site no iPhone: o que depende só dela precisa de sinal na tela.

## Como simular um iPhone (do mais simples ao mais fiel)
| Jeito | O que mostra | Limite |
|---|---|---|
| Chromium com tamanho de iPhone (já temos) | larguras e textos que quebram | é o motor do Chrome: não pega o que é do Safari |
| **WebKit do Playwright** | o motor do Safari, quase igual | sem recorte, teclado nem app da tela inicial; não está instalado nas sessões, a conferir como baixar |
| **Simulador de iPhone da Apple**, num Mac do GitHub Actions | Safari de verdade, com recorte e teclado, em vários modelos | mais lento; a fala não dá para confiar. O repositório é público, então deve sair sem custo (confirmar) |
| **iPhone do Leonardo** | tudo, inclusive app instalado e voz | só ele testa |

**Recomendado:** o simulador da Apple tirando fotos das telas principais, em um iPhone pequeno e um grande, e o iPhone do Leonardo para conferir no fim.

## Partes
1. **Parte 1, fotos e lista (M):** montar a simulação, fotografar todas as telas com dados fictícios e textos longos, medir sozinho o que passa da borda e fazer a lista do que está errado. Não muda o app.
2. **Parte 2, conserto geral (M):** altura, recorte, teclado e campos, o que conserta muitas telas de uma vez.
3. **Parte 3, tela por tela (M):** o que sobrar da lista, começando pelas telas dos prints.
4. **Voz no iPhone (P):** a parte 2 do C49 (segurar o + abre o Escrever, para falar pelo microfone do teclado). Pode ir antes, sozinha.

Depois da parte 1, as fotos podem virar conferência automática a cada mudança, para o iPhone não quebrar de novo.

## Ligações
- **Afeta:** todas as telas (visual). Sem mudança em dados, Jornada, avisos ou widgets.
- **Cuidado:** Android e computador têm de continuar iguais; conferir junto.
- Regra que valer para sempre entra em [`../padrao-do-app.md`](../padrao-do-app.md).

## Falta do Leonardo
- Prints das telas em que o conteúdo passa.
- Modelo do iPhone, versão do iOS e se usa pelo ícone da tela inicial ou pelo Safari.
