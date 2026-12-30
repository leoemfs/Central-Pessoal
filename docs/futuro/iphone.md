# MyKhaos no iPhone (E101)

> Situação: **parte 1 feita em 30/12** com o motor do Safari (E104): lista em [`vistoria-telas.md`](vistoria-telas.md). O que só aparece no simulador da Apple ficou para depois. Nada consertado. Tamanho **G**, dividido em partes; cada parte em sessão própria.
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
| **WebKit do Playwright** | o motor do Safari, quase igual | sem recorte, teclado, campos de data, desfoque do Vidro nem app da tela inicial. **Usado em 30/12:** não vem instalado; sai da imagem oficial `mcr.microsoft.com/playwright` (ver `scripts/vistoria/LEIA.md`) |
| **Simulador de iPhone da Apple**, num Mac do GitHub Actions | Safari de verdade, com recorte e teclado, em vários modelos | mais lento; a fala não dá para confiar. O repositório é público, então deve sair sem custo (confirmar) |
| **iPhone do Leonardo** | tudo, inclusive app instalado e voz | só ele testa |

**Recomendado:** o simulador da Apple tirando fotos das telas principais, em um iPhone pequeno e um grande, e o iPhone do Leonardo para conferir no fim.

## Partes
1. ✅ **Parte 1, fotos e lista (M), feita em 30/12 (E104).** Robô em `scripts/vistoria/`. **Só no iPhone:** valor em dinheiro partido em duas linhas (causa confirmada: `word-break: keep-all`). O resto ("Corpo e m…" na barra de baixo, Balanço, Fatura, Medidas e nomes compridos) aparece também no Android estreito, mas pesa mais no iPhone, que tem a tela menor. Os consertos viraram o **C51**.
   - **Fica para o simulador:** altura das janelas com a barra do Safari (`vh`), teclado e barra de edição, recorte, campos de data e a aparência do Vidro.
2. **Parte 2, conserto geral (M):** altura, recorte, teclado e campos, o que conserta muitas telas de uma vez.
3. **Parte 3, tela por tela:** virou o **C51** (o que passa da borda, no iPhone e no Android).
4. **Voz no iPhone (P):** a parte 2 do C49 (segurar o + abre o Escrever, para falar pelo microfone do teclado). Pode ir antes, sozinha.

Depois da parte 1, as fotos podem virar conferência automática a cada mudança, para o iPhone não quebrar de novo.

## Ligações
- **Afeta:** todas as telas (visual). Sem mudança em dados, Jornada, avisos ou widgets.
- **Cuidado:** Android e computador têm de continuar iguais; conferir junto.
- Regra que valer para sempre entra em [`../padrao-do-app.md`](../padrao-do-app.md).

## Falta do Leonardo
- Prints das telas em que o conteúdo passa.
- Modelo do iPhone, versão do iOS e se usa pelo ícone da tela inicial ou pelo Safari.
