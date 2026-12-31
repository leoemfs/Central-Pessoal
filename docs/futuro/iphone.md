# MyKhaos no iPhone (E101)

> Situação: **parte 1 feita em 30/12** com o motor do Safari (E104): lista em [`vistoria-telas.md`](vistoria-telas.md). **Parte 2 feita em 31/12 (v0.402.0)**, a partir dos prints de um iPhone 17 Pro. **Falta conferir no iPhone de verdade.** A parte 3 virou o C51.
> Leonardo: "As telas no iPhone também ficam assim, algumas passa conteúdo. Eu precisaria de uma otimização para o iPhone, para a gente otimizar, simulando no máximo que der um iPhone, porque fica diferente."

## O problema
1. **Janelas fora de enquadro, teclado e menu empurrando a tela** (prints de 31/12, abaixo). "No geral as funções estão ok."
2. **Falar segurando o +** não funciona: o iPhone abre o microfone e não devolve a fala (C49, em [`voz.md`](voz.md)).

O app é feito e testado no motor do Chrome (Android e computador). No iPhone, qualquer navegador e o app da tela inicial usam o motor do Safari, que mede e desenha algumas coisas de outro jeito.

## Prints de 31/12: o que aparece e por quê
iPhone 17 Pro: tela de 402 × 874 pontos, 62 de topo (hora e recorte) e 34 embaixo (barrinha). Os prints **não ficam no repositório** (é público e eles têm dados pessoais).

| O que se vê | Causa | Conserto |
|---|---|---|
| Janelas (Novidades, Nova despesa) com o topo cortado: a alcinha aparece pela metade | **Conta fecha com o print:** `.sheet` usa `94vh`, e no app instalado o `vh` conta a tela inteira (874), mas o app só começa abaixo da hora (62). A janela sobe uns 10 pontos além do visível | Medir pela própria área da janela (`100%` do `.sheet-backdrop`), sem `vh` |
| Nova despesa **desliza para o lado** e corta os nomes dos campos | O campo de data (**Vencimento**) fica uns 29 pontos mais largo que os outros: a data do iPhone tem largura própria, e `input[type=date]` não tem limite no CSS | Prender a largura de data e horário e não deixar janela nenhuma deslizar para o lado |
| O **teclado empurra a tela** e cobre o Salvar | Só a folha Escrever usa a altura do teclado (`--kb`, `--vvh`); as outras janelas continuam do tamanho inteiro atrás dele, e o iPhone empurra a página para mostrar o campo | Toda janela com campo termina em cima do teclado, com o Salvar à vista |
| Ao puxar ou recolher o **menu**, a tela de trás desce junto (uns 130 pontos no print) e treme | O elástico do iPhone: nada segura a página de trás com o menu aberto (`body.sheet-open` só vale para janelas, e o iPhone costuma ignorar esse bloqueio). Não reproduzido aqui | Travar a página de trás enquanto o menu se mexe ou está aberto, e desligar o elástico no iPhone |
| **Barra de baixo muito alta** | 12 pontos de folga + 34 da barrinha = 46 da borda | Descer para uns 22, só no iPhone |
| **Ícone todo preto** no tema escuro do iPhone | O iPhone troca o fundo verde por preto, e o K já era preto | No iPhone, ícone de **fundo preto e K verde** (`icon-apple-180.png`). Android e computador não mudam |
| **Voz** ainda não funciona | Defeito do iPhone; o plano B do C49 abriu certo no print | Parte 2 do C49, em [`voz.md`](voz.md) |

- **O ícone novo só aparece reinstalando.** Tirar o app da tela inicial pode apagar os dados guardados naquele iPhone: antes, conferir **Tudo salvo no Google** e, depois, entrar na conta de novo.

## Parte 2, como ficou (v0.402.0)
Tudo preso a `html.ios`, que `src/iphone.ts` põe só no iPhone e no iPad; Android e computador não passam por nada disso.

| Conserto | Onde |
|---|---|
| **Janelas:** medem a área à vista, nunca o `vh` | `--jan-alto` e `--tela` (`src/iphone.ts` e fim do `src/styles.css`) |
| **Lado:** janela não desliza; data e horário presos à largura do formulário | `.sheet-body`, `input[type=date]` |
| **Teclado:** a janela termina em cima dele e traz o campo em uso para a vista | `--kb` no `.sheet-backdrop`; `mostraCampo` |
| **Tela de trás parada:** o dedo no menu ou na janela só rola o que tem o que rolar; sem elástico | `initIPhone` (depois de 8 px, para não engolir toques) |
| **Barra de baixo** a 22 px da borda (era 46), e o que fica colado nela desce junto | `--pe` |
| **Voz:** ver a parte 2 do C49 em [`voz.md`](voz.md) | `src/VozMais.tsx` |
| **Ícone:** fundo preto e K verde | `public/icon-apple-180.png` |

**Testado aqui** no motor do Safari, a 402 × 812, imitando o `vh` e a barrinha do iPhone: o defeito do topo apareceu igual ao print (10 px para fora) e sumiu; nenhuma página desliza para o lado em 56 endereços (o que passa da borda dentro dos cartões é o C51); o campo fica à vista com o teclado imitado. **A tela de trás** foi testada com o dedo no motor do Chrome: antes andava, agora fica parada. Android e computador: fotos iguais ponto a ponto em 57 endereços, menos a Jornada, que se mexe sozinha.

**Só no iPhone de verdade:** o teclado abrir sozinho ao soltar o +, o campo de data, o elástico do menu e a altura da barra.

**Achado que ficou de fora:** abrir o app direto por `#/saudedia` (endereço antigo, que nada no app usa) mostra a tela vazia no motor do Safari.

## Retorno do iPhone de verdade (31/12, v0.402.0)
✅ **Barra de cima encostada na hora, feita na v0.402.2** (Leonardo: "muito encostada no limite do aceitável do iPhone, o que causa um leve desfoque"; aprovado em 31/12, "pode fazer", P, sem prévia).
- **Causa:** os botões do topo ficavam 6 pontos abaixo da faixa da hora no sólido e 9 no Vidro. O desfoque do app (`.topo-borra`) passa por trás deles; o que embaça por cima deve ser o do próprio iPhone, junto da faixa da hora (**suspeita**, só se confirma no aparelho).
- **Como ficou:** tudo o que mora no topo desceu **10 pontos**, só em `html.ios`: `--topo` (barra de cima, abas e mês presos, barra das marcadas) e `--sat` (nota e Diário em tela cheia, treino, sino e as outras telas cheias), no `src/styles.css`. Se ainda embaçar, ou ficar baixo demais, é só mudar esse número.
- **Testado** no motor do Safari, no sólido e no Vidro; Android, tablet e computador iguais ponto a ponto.

## Pistas no código (suspeitas de 30/12)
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
2. ✅ **Parte 2, conserto geral (M), feita em 31/12 (v0.402.0):** a tabela dos prints inteira, com a voz, num PR só. Teclado, elástico e barra só se confirmam num iPhone de verdade.
3. **Parte 3, tela por tela:** virou o **C51** (o que passa da borda, no iPhone e no Android).
4. ✅ **Voz no iPhone (P):** a parte 2 do C49, feita junto da parte 2.

Depois da parte 1, as fotos podem virar conferência automática a cada mudança, para o iPhone não quebrar de novo.

## Ligações
- **Afeta:** todas as telas (visual). Sem mudança em dados, Jornada, avisos ou widgets.
- **Cuidado:** Android e computador têm de continuar iguais; conferir junto.
- Regra que valer para sempre entra em [`../padrao-do-app.md`](../padrao-do-app.md).

## Falta do Leonardo
- Conferir no iPhone: a **barra de cima** (v0.402.2), **Nova despesa** com o teclado aberto, puxar e recolher o **menu**, a altura da **barra de baixo** e **segurar o +**. O que sobrar, mandar print.
- **A conferir junto** (não mexido): o aviso rápido por cima do texto de uma janela e os vazios do Clima grande.
