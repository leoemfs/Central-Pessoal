# E88 · Navegação no computador e em tablets (inclui o E87)

**Situação:** prévia **aprovada em 22/12**. **Feito: partes 1 e 2 (v0.293.0), 3 (v0.294.0) e 4 (v0.295.0).**
**Prévia:** `docs/previas/e88-telas-grandes.png` (substitui a do E87). No celular nada muda.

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
- **Ficam como estão:** Diário, Notebook, Tarefas, Próximos, Rotinas, Desafios, Biblioteca, Revisar, Destravar, Despejar, Travas, Tempo, Aniversários, Visitas, Grandes, Concluídas, Compromisso, Arquivados, Guardados, Como usar, Configurações, formulários e Jornada (com Seu personagem e Sua história).

## Coluna de Notificações (E87)
- **1280 px ou mais:** Notificações em cima (rolagem própria), "Sempre à vista" embaixo; um só » recolhe tudo. O sino sai do topo. Recolhida, o sino com o número é o primeiro ícone da faixa.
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
