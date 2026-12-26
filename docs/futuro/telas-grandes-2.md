# E93 · Telas grandes, 2ª fase: componentes e telas de dentro

**Situação:** especificado em 26/12, **a aprovar**. Nada construído.
**Pedido (26/12, Leonardo):** "projeto para telas grandes, PC e tablet, otimização de telas e componentes".
**1ª fase, pronta:** E86 a E89 e E91 ([`telas-grandes.md`](telas-grandes.md)). Ela arrumou a **moldura**: uma largura só, 2 colunas e a coluna de Notificações. **Essa moldura não muda aqui**, e no celular nada muda.

**O que falta, em uma frase:** as janelas, os menus, o texto longo e o jeito de tocar ou clicar ainda são os do celular, só que centralizados numa tela grande.

## O que foi visto (só lendo o código, v0.346.0; falta conferir no navegador)

| # | Componente | Como é hoje em tela grande | Efeito |
|---|---|---|---|
| 1 | **Janelas** (`Sheet`, perto de 200 usos em 81 arquivos) | Todas iguais: 520 px no centro, uma coluna, fundo escuro (só umas poucas têm 640) | Abrir uma vaga, pessoa, meta ou remédio **tapa a lista**; formulário comprido rola numa tela com espaço de sobra |
| 2 | **Menu do +** | No celular abre compacto, colado no +. No computador vira janela no **meio da tela**, longe do clique | O mouse atravessa a tela a cada item criado |
| 3 | **Teclado** | Só `/` (busca) e `Esc` (fecha). A janela aberta não segura o `Tab`, que anda na tela de trás | No PC, tudo depende do mouse |
| 4 | **Toque no tablet** | Botões de ícone com 38 px (o recomendado para dedo é 44). O conserto do "fundo preso" depois do toque só vale para os botões de ícone; cartões, linhas e botões comuns ficaram de fora | Erro de toque e botão que parece marcado |
| 5 | **Texto longo** (Biblioteca, métodos) | Usa a moldura toda, até 1180 px | Linhas compridas demais (estimativa: umas 150 letras; o confortável é 60 a 80). O leitor de livros já usa 680 px |
| 6 | **Telas cheias** (treino, práticas, fichas, entrevistas; perto de 40 usos) | A maioria fica numa coluna de 560 px no centro | No tablet deitado, a figura fica pequena e o resto da tela, vazio |
| 7 | **Lista aberta, Revisar, Exportar, Mapas, Foco, Músicas** | Nunca foram medidas (as revisões do E88 e do E89 viram só as telas de entrada) | Não se sabe o que quebra |

## Proposta

1. **Dois tipos de janela, no mesmo componente:**
   - **Rápida** (criar ou mudar pouca coisa, confirmar): no centro, como hoje.
   - **De detalhe** (vaga, reunião, projeto, pessoa, meta, remédio, consulta): **painel que entra pela direita**, na altura toda. A lista continua à vista, e clicar em outro item troca o painel. Cobre a coluna de Notificações enquanto está aberto.
   - **Formulário comprido:** janela de 640 px com campos curtos em pares (data e hora, valor e conta).
2. **Menu do + colado no +**, igual ao do celular e ao ⋮.
3. **Teclado no computador:** `N` abre o +, `Ctrl + Enter` salva, `←` e `→` trocam o mês ou a semana, `?` mostra a lista de atalhos. O `Tab` fica dentro da janela aberta. Os atalhos de letra não valem enquanto se digita.
4. **Tablet:** 44 px de área de toque quando o aparelho é de dedo, sem fundo preso em nenhum botão. Com mouse, fica como está.
5. **Texto longo:** a moldura e o título não saem do lugar (regra do E89). Dentro dela, o texto fica com uns 700 px e o **apoio vai para o lado** (índice, tarefas da aula, anotações), como já é no Diário e no Notebook.
6. **Telas cheias no tablet deitado e no PC:** figura ou vídeo de um lado, passos e botões do outro. Entrevistas seguem numa coluna.

**Fica de fora:** Jornada (tem desenho próprio), celular e a moldura do E89.
**Ideia para depois (não entra agora):** despesas em **tabela** no computador, com colunas e ordenação.

## Partes (uma sessão cada, nesta ordem)

| Parte | O quê | Tam. | Aparelho que mais ganha |
|---|---|---|---|
| 0 | **Vistoria no navegador** das telas de dentro e das janelas mais usadas (PC 1440 e 1280, tablet deitado 1180 e em pé 820) + **prévia simples**: painel de detalhe, menu do +, formulário em pares e texto com apoio | P/M | — |
| 1 | **Janelas e menu do +** (itens 1 e 2): os dois tipos em `Sheet`; ligar o painel em Carreira, Pessoas, Metas e Saúde | M | PC e tablet |
| 2 | **Toque e teclado** (itens 3 e 4) | M | tablet e PC |
| 3 | **Texto longo e telas de dentro** (itens 5 e 7), com o que a vistoria achar | M | PC e tablet |
| 4 | **Telas cheias** (item 6): treino, práticas e fichas | M | tablet |

**Por que esta ordem:** a janela é um componente só e aparece no app inteiro; é onde uma mudança rende mais.

## A decidir na prévia
- Painel de detalhe: pela direita, cobrindo as Notificações (recomendado), ou no meio, ao lado da lista.
- Tablet em pé (menos de 900 px): recomendado manter a janela no centro, porque o painel taparia quase tudo.

## Ligações
- **Jornada, widgets, avisos:** nada novo. Avisos que abrem um item passam a abrir o painel de detalhe.
- **Barra e abas:** sem mudança. O + continua igual; muda só onde o menu dele aparece no computador.
- **Outros módulos (Mapa):** todos usam `Sheet`. Na Parte 1, conferir Carreira, Pessoas, Metas e Saúde e, por amostra, Finanças, Agenda e Notas.
- **Voltar:** o painel fecha com `Esc`, clique fora, X e voltar, como a janela de hoje (`useBackToClose`). Trocar de item no painel não pode empilhar voltares.
- **Dados:** nenhum campo novo.
- **Código:** `src/ui.tsx` (`Sheet`, `Fullscreen`), `src/App.tsx` (menu do + e atalhos), `src/styles.css`, `src/useSwipeMonth.ts` e `MonthNav`/`WeekNav` (setas).
- **Regras a atualizar ao terminar:** `docs/padrao-do-app.md` (Telas grandes: qual janela usar) e o guia "Como usar" (atalhos).
