# E88 · Navegação no computador e em tablets (inclui o E87)

**Situação:** prévia **aprovada em 22/12**. **Feito: partes 1 e 2 (v0.293.0), 3 (v0.294.0) e 4 (v0.295.0).**
**Prévia:** `docs/previas/e88-telas-grandes.png` (substitui a do E87). No celular nada muda.
**Continuação:** janelas, menus, toque, teclado e telas de dentro estão no **E93** ([`telas-grandes-2.md`](telas-grandes-2.md)).

## Levantamento (antes da v0.293.0, dados fictícios do robô)
49 telas em 4 formatos de hoje (computador 1440 aberto e recolhido, tablet deitado 1180, tablet em pé 820), mais um teste com a largura toda. Nenhum erro e nada saindo da tela. Foi vista a tela de entrada de cada endereço; **telas de dentro e janelas não entraram**, e várias estavam com poucos dados.

| Onde | O que acontece hoje |
|---|---|
| **Notebook (1280 e 1366), menus abertos** | Início cai para 2 colunas e os **widgets ficam gigantes** (o E86 não alcança): sobram 482 e 568 px, e a grade só vai a 4 colunas a partir de 640 |
| Computador (1440 ou mais), aberto | Início certo, com 4 colunas |
| Computador, coluna da direita recolhida | Só o Início alarga; as outras ficam em 810 px |
| **Tablet em pé (768 a 834)** | Conteúdo preso em 608 px com margens vazias; Início com **widgets gigantes** (página com o dobro da altura do deitado) |
| Tablet deitado (1024 e 1180) | Bom: 4 colunas. Aos 900 px volta a 2 colunas |

**Conclusão:** só esticar não ajuda (linhas longas, valor longe do nome). A largura toda vale quando os **cartões vão para 2 colunas**, como a Agenda já faz.

## Quais telas alargam (proposta)
- **Largura toda, em 2 colunas:** Finanças, Contas, Controle, Agenda, Corpo e mente, Progresso, Humor, Memórias, Listas, Compras, Preços, Evolução (as 3 abas), Eventos, Estudos (casa), Ciclos, Carreira, Vagas, Pessoas, Crescer e Métodos.
- **Largura toda, lista ao lado do texto:** Notas e Ideias (já é assim; o texto mantém a largura de leitura).
- **Ficam como estão (regra trocada pelo E89, abaixo):** Diário, Notebook, Tarefas, Próximos, Rotinas, Desafios, Biblioteca, Revisar, Destravar, Despejar, Travas, Tempo, Aniversários, Visitas, Grandes, Concluídas, Compromisso, Arquivados, Guardados, Como usar, Configurações, formulários e Jornada (com Seu personagem e Sua história).

## Coluna de Notificações (E87)
- **1280 px ou mais:** Notificações em cima (rolagem própria), "Sempre à vista" embaixo; um só » recolhe tudo. O sino sai do topo. Recolhida, o sino com o número é o primeiro ícone da faixa.
- **Expandir (E91, v0.327.0):** a seta ao lado do » leva as Notificações à coluna inteira, e Sempre à vista vira uma linha embaixo.
- **Recolher só as Notificações (E106, 31/12, esperando aprovação):** cada parte com a sua seta, que recolhe ela mesma numa linha com o nome (e o número, nas Notificações); recolher uma abre a outra. Substitui a seta de expandir do E91.
- **1000 a 1279 px (tablet deitado):** coluna só com Notificações e menu em ícones; abrir o menu inteiro recolhe a coluna, para sobrar espaço.
- **Menos de 1000 px:** sino no topo, como antes (entre 900 e 999 a coluna espremeria os widgets).

## Partes
| Parte | O quê | Tam. |
|---|---|---|
| 1 ✅ | **Início sem widgets gigantes** (notebook e tablet em pé): 4 colunas a partir de ~560 px, menus mais estreitos abaixo de 1440 e tablet em pé na largura da tela | P/M |
| 2 ✅ | **Coluna de Notificações** (E87) | M |
| 3 ✅ | **Largura toda, 1º grupo:** a base das 2 colunas + Finanças, Contas, Controle, Agenda, Corpo e mente, Progresso | M |
| 4 ✅ | **Largura toda, 2º grupo:** as outras telas da lista | M |

## Como funciona a largura toda (partes 3 e 4, serve para telas novas)
- Envolver os cartões da tela em `<Cols>` (`src/Cols.tsx`), depois do `PageHeader` e do cartão "Como usar". A tela alarga sozinha (`.shell:has(.cols2)`).
- Cada cartão, na ordem da tela, vai para a coluna mais curta (`src/cols.ts`, com testes). `p`, `h2`, `.section-head` e a faixa de Personalizar ficam na largura toda; cartão sozinho entre eles também.
- Para deixar outro bloco na largura toda: `data-full` nele.
- Grupos `.habits`, `.stack`, `.cards-list` e `.grid-2` entram nas mesmas colunas; `.stack.junto` mantém título e cartão colados, e `.cols-group` faz o mesmo sem ter caixa no celular.
- 2 colunas a partir de 700 px de miolo (`min` muda isso; a Agenda usa 560). No celular, em pé ou deitado, o invólucro não tem caixa.

## Ligações
- **Jornada:** nenhuma ação ou missão nova. **Widgets:** só a grade do Início. **Avisos:** mesmos avisos e toques, outro lugar.
- **Barra e abas:** sem mudança. **Módulos:** só o arranjo dos cartões; a ordem escolhida em Personalizar precisa valer nas 2 colunas.
- **Código:** `styles.css` (`--mid-w`, `.shell.side-mini.at-home`, `.main`, `.wgrid`), `App.tsx`, `src/wide.ts`, `src/SideCards.tsx`, `src/Notices.tsx`.

---

# E89 · Uma largura só em todas as telas (24/12, Leonardo)

**Situação:** **feito na v0.326.0** (24/12), sem prévia, a pedido do Leonardo ("não precisa de prévia, só correção"). Substitui, no E88, a regra "Ficam como estão". No celular nada muda.
**Pedido:** "fica em uma proporção em umas e em outras outra proporção, não gostei, precisamos padronizar urgente" (prints do Início e do Diário no computador).

## Revisão (v0.321.0, medida no navegador em 50 endereços, dados fictícios)
Largura do miolo, em px. Foram vistas as telas de entrada e as abas; telas de dentro e janelas não.

| Computador | Telas largas | Telas estreitas | Início |
|---|---|---|---|
| 1920, menus recolhidos | 1170 | **810** | 1170 |
| 1920, menus abertos | 1114 | **810** | **810** |
| 1440, menus recolhidos | 1128 | **810** | 1128 |
| 1440, menus abertos | 642 | 642 | 642 |

- **22 telas estreitas:** Diário, Guardados, Como usar, Configurações, Jornada, Desafios, Compromisso, Seu personagem, Sua história, Rotinas, Tarefas, Próximos, Revisar, Grandes, Concluídas, Biblioteca, Destravar, Despejar, Travas, Tempo, Aniversários e Visitas.
- **O que pula ao trocar de tela (1920, recolhido):** o começo do conteúdo e o título, 180 px para o lado; o **+**, 90 px.
- **Início com a coluna da direita aberta** fica estreito, e os módulos não: a regra dele é separada (`.shell.side-mini.at-home`).
- Nenhuma das telas medidas vaza para o lado.
- **Menu recolhido:** ícones uns 5 px fora do centro (a barra de rolagem de `.side-scroll` ocupa espaço) e linha dupla entre os grupos (`.nav-section` tem borda embaixo e `.menu-mini .nav-section + .nav-section` tem em cima).

## Como ficou (vale para telas novas)
- A largura vem de `--mid-w` (1180 px) em `styles.css`, igual para todas; **nenhuma tela muda esse valor**.
- **Vários cartões:** `<Cols>`. Título (`h3.set-block`) e nota (`.set-note`) andam colados ao cartão seguinte.
- **Um cartão com lista comprida:** classe `duas` na lista (2 colunas a partir de 4 itens, quando cabem).
- **Texto com apoio (Diário):** `.lado` › `.lado-in` › `.lado-apoio` + `.feed`; o apoio vai para a direita a partir de 880 px de miolo.
- Leitura (texto da Biblioteca, método, Notebook), Destravar e Despejar usam a moldura toda, em 1 coluna.
- Conferido em 1920 (menus abertos e recolhidos), 1440, tablet deitado e em pé e celular.

## Proposta (histórico)
**Uma moldura só, de até 1180 px, em todas as telas:** caminho, título, ⋮, abas e + sempre no mesmo lugar. O que muda é só como o conteúdo preenche a moldura:

| Tipo | Como preenche | Telas |
|---|---|---|
| Cartões e listas | 2 colunas (`<Cols>`, já pronto) | Tarefas, Próximos, Rotinas, Desafios, Biblioteca, Configurações, Como usar, Guardados, Sua história, Revisar, Grandes, Concluídas, Destravar, Travas, Aniversários, Visitas, Compromisso |
| Texto | texto à esquerda, apoio à direita | Diário (registros à esquerda; Esta semana à direita), Despejar |
| Especiais | desenho próprio na mesma moldura | Tempo, Jornada, Seu personagem |

Tela vazia ou com um cartão só: o cartão ocupa a moldura toda.

## Partes
| Parte | O quê | Tam. |
|---|---|---|
| 0 | Prévia simples: Diário, Tarefas, Configurações e Tempo na moldura nova | P |
| 1 | Moldura única + Início com a coluna aberta + telas de cartões e listas + conserto do menu recolhido | M |
| 2 | Diário, Despejar, Tempo, Jornada e Seu personagem; conferir telas de dentro (Notebook, tópico, pessoa, lista aberta) | M |

## Ligações
- **Jornada, widgets, avisos:** nada novo. O Início com a coluna aberta passa a caber mais widgets por linha.
- **Barra e abas:** sem mudança. **Personalizar cartões:** a ordem vale nas 2 colunas.
- **Regras a atualizar ao terminar:** `docs/padrao-do-app.md` (Telas grandes: "Textos e formulários seguem estreitos").
- **Código:** `styles.css` (`--mid-w`), `src/Cols.tsx` e as telas da lista.
