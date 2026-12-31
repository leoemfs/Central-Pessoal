# Computador, 3ª fase (E108 a E111) e sincronização mais rápida (C59)

**Situação:** ideia do Leonardo em 31/12/2026, com 7 prints do computador. **C59 pronto na v0.405.0.** **E108 + E109 prontos na v0.406.0** (o que foi feito e as medidas estão em Feito, na Central). **E111 pronto na v0.407.0.** **E110 pronto na v0.408.0.**
**Antes disto:** a moldura ([`telas-grandes.md`](telas-grandes.md)) e as janelas, o toque e o texto longo ([`telas-grandes-2.md`](telas-grandes-2.md)).

## Como foi medido (31/12, v0.403.0)
As telas do app a 1920 × 940, com os dois menus abertos e dados fictícios (os do robô da vistoria), sem mudar nada. "Vazio" = quanto uma coluna termina antes da outra.
Com dados de verdade piora: nos prints, Preços tem 159 produtos e Evolução, 22 metas.

## E108 · Telas que ficam estranhas no computador (M, pronto na v0.406.0)
**Causa única:** a peça das 2 colunas (`src/Cols.tsx`, `placeCols` em `src/cols.ts`) põe cada cartão na coluna mais curta. Quando uma tela tem 2 ou 3 cartões pequenos e **uma lista comprida**, a lista desce sozinha de um lado e o outro fica vazio.

| Tela | Vazio | O que sobra sozinho |
|---|---|---|
| Humor | 2005 px | Últimos registros |
| Configurações › Início | 1266 px | lista de widgets |
| Rotinas › Hoje | 1200 px | Blocos de hoje |
| Evolução › Metas | 1193 px | cartões das metas |
| Evolução › Perfil | 705 px | Para você |
| Travas | 430 px | Dia a dia |
| Carreira | 381 px | Vagas |
| Configurações › Barras | 358 px | Barra de baixo |
| Visitas | 284 px | pessoas |
| Preços e Google Agenda | nos prints | produtos; interruptores ao lado de quase nada |
| Diário | no print | os registros; tem divisão própria, fora da peça |

**Proposta, uma regra só:** cartões pequenos **lado a lado em cima**; a lista comprida **embaixo, na largura toda**, com os itens em 2 colunas (metas: 4 por linha). A lista se divide sozinha, então não sobra lado vazio. Conserto na peça comum, que já faz itens em 2 colunas em Tarefas e Aniversários (E89).
- **Diário:** "Esta semana" vira uma faixa em cima e os registros vão em 2 colunas.
- **Rotinas:** a ordem do dia importa, então os blocos seguem numa coluna só; "Durante o dia" fica ao lado, preso ao rolar.
- O celular e o tablet em pé não mudam.

**Também com cara de celular no computador:**
- **Botões esticados** (500 a 1100 px): Destravar (Começar 2 min), Tempo, Grandes, Revisar, Conta Google, Backup, Armazenamento, Preços, Carreira, Estudos, Memórias e outros. Proposta: no computador, o botão tem o tamanho do texto, com um mínimo.
- **Abas esticadas** na largura toda com 2 ou 3 opções (Evolução, Rotinas, Carreira, Listas). Proposta: tamanho do conteúdo, à esquerda.
- **Textos de dedo** ("toque", "segure", "deslize"): Ideias, Arquivados, Guardados, Visitas, Agenda, Despejar, Barras. Proposta: "clique", e sem gesto que o mouse não tem.

## E109 · Linha do caminho presa no topo, no computador (P, pronto na v0.406.0)
Hoje, "Início › Evolução" e o ⋮ (`.desk-head` em `src/App.tsx`) somem ao rolar. **Proposta:** a linha fica presa no topo, com o mesmo fundo das barras (sólido, Fosco ou Vidro). O bloco de abas e mês, que já prende, passa a ficar logo abaixo. Conferir o que já prende no topo: barra do editor do Notebook e caixa da lista de mercado.

## E110 · Guias no computador e no tablet deitado (M, prévia navegável aprovada, pronto na v0.408.0)
Modelo: `repasse-medico` (`src/ui/07-menu-abas.js`): cada tela aberta vira uma aba no topo; × fecha; Início fixo; no máximo 8 (a mais antiga fecha sozinha); lembradas no navegador; ir para uma tela já aberta só ativa a aba dela.

**Aprovado em 31/12: uma guia por módulo** ([prévia](https://claude.ai/artifact/WJtyHNCY6A7bsSqeAqcHjo)). Como ficou:
- Chave **Guias** em Configurações › Barras e navegação, **desligada** no começo, só a partir de 1000 px. No celular, segue o Multijanelas.
- Ligada, as guias ocupam o lugar do caminho, na linha presa do E109, com o ⋮ no fim: `[Início] [Finanças ×] [Notas ×]`. O nível de cima vai para o título da tela ("Finanças / Orçamento").
- **Uma guia por módulo**, abrindo onde a pessoa parou. É o que o Multijanelas já guarda (`recentScreens` e `forgetRecent`, em `src/router.ts`), e evita 15 guias abertas. O repasse abre uma por tela; a prévia mostra as duas.
- × ou clique do meio fecha; `Alt + 1` a `8` troca. As guias são de cada aparelho.
- **Limite:** trocar de guia abre a tela onde estava, mas um formulário aberto e não salvo não continua aberto.

**Depende de:** E109.

## E111 · Ajustes por aparelho (M, sem prévia, pronto na v0.407.0)
**Como ficou:** `src/aparelho.ts` (regras) e `src/useAparelho.ts` (qual é o grupo). Os campos de sempre são os do celular e tablet; os do computador são `settings.pc…`. As telas leem e gravam o ajuste de sempre: a loja troca pelo do grupo. O conjunto **Avisos e widgets** segue igual em todos; aceitar uma sugestão num grupo não faz o widget aparecer no outro.

**O app já sabe onde está:** `src/toque.ts` separa celular, tablet e computador pelo toque e pelo tamanho do aparelho. O problema é outro: todos os ajustes ficam em `settings`, que sincroniza inteiro. Por isso, ligar o Vidro ou recolher o menu no computador muda também o celular.

**Dois grupos:** **Celular e tablet** (dedo) e **Computador** (mouse). O valor é guardado por grupo, não por aparelho: o computador do trabalho e o de casa ficam iguais, e o backup leva os dois.

| Ajuste | Como fica |
|---|---|
| Módulos da barra de baixo, forma da casa e do +, volta da barra, nomes nos ícones, esconder ao rolar, Multijanelas | **Só aparece em celular e tablet** |
| GPS, caminho e aquecimento da caminhada | **Só aparece em celular e tablet** |
| Tamanho dos ícones, Guias (E110), menu e colunas recolhidos, Sempre à vista | **Só aparece no computador e no tablet deitado** |
| Tema, Texturas avançadas (Vidro), grade ou lista, som das práticas | **Aparece nos dois, com um valor para cada grupo** |
| **Início** (pedido do Leonardo, 31/12): quais widgets, ordem, tamanho, cor e pilhas (`homeGrid`, e `cards.inicio` se ainda valer) | **Um Início para cada grupo**: arrumar no computador não muda o celular, e vice-versa. O conteúdo dos widgets segue o mesmo |
| Cor de destaque, estilo dos ícones, módulos à vista, notificações, inteligência, Dia livre, Diário, PIN | **Igual em todos**, como hoje |

- Ajuste que não vale ali some da página e da busca (`SETTING_ITEMS` já tem `desk`; falta o contrário). No pé da página: "Os ajustes da barra de baixo ficam no celular".
- **Barras e navegação** no computador fica só com Montar o app e Guias.
- **Dados:** campo novo com valor padrão em `normalize()`; na primeira vez, os dois grupos começam iguais ao que está valendo.
- **Início:** widget novo aceito, tirado ou sugerido vale só no grupo em que foi feito; Configurações › Início mostra o do aparelho em uso. Conferir quem mais escreve em `homeGrid` (sugestões, montagem do app, `keepOldestStart` em `src/sync.ts`).

## C59 · Sincronização mais rápida (P/M, sem prévia) · ✅ pronto na v0.405.0
**Medido** com dois aparelhos abertos e um Drive de mentira (0,3 s por pedido): antes, de 246 a 296 s; depois, **de 13 a 29 s**. Falta sentir no Google de verdade. O que segue é a análise de antes.

**Por que demora hoje** (`src/cloud.ts`):
1. Depois da última mudança, o app espera **15 segundos** para enviar.
2. O outro aparelho só procura novidade ao abrir, ao voltar para o app ou **a cada 5 minutos**. No computador, com a janela sempre à vista, sobra só o relógio: a mudança pode levar uns 5 minutos.
3. Dados, fotos, Agenda e Tarefas vão em fila: enquanto uma parte não acaba, a próxima mudança espera.
4. O acesso do Google vale **1 hora**. Depois, nada sincroniza até tocar em "Continuar sincronizando".

**Proposta, continuando no Google Drive:**
- Enviar em 3 a 5 segundos.
- Com o app à vista, conferir a cada 20 segundos **só a data** do arquivo (pedido pequeno); baixar só se mudou. Conferir também ao clicar na janela.
- Dados primeiro; fotos, Agenda e Tarefas depois, sem segurar a fila, e só quando algo delas mudou.
- **Estimativa:** de até 5 minutos para uns 10 a 30 segundos, com os dois abertos. Medir antes e depois.

**E um servidor?** Seria mais rápido (1 ou 2 segundos) e acabaria com o limite de 1 hora. Em troca: finanças, saúde e diário passariam a morar num serviço de fora, com conta e manutenção, e a sincronização seria refeita (G + G). **Recomendação:** fazer o C59, usar umas 2 semanas e só então decidir. Se incomodar mais o limite de 1 hora do que a demora, há um meio-termo: um servidor pequeno só para renovar o acesso, com os dados ainda no Drive; ele serviria também para o N15 (avisos com o app fechado).

## Ligações
Jornada, avisos e widgets: nada muda. Afeta: todas as telas no computador (E108, E109), navegação (E110), Configurações e sincronização (E111), Conta Google (C59).

## Ordem recomendada
1. ✅ **C59**, junto do que faltava do pacote 1 (M26 e C58): v0.405.0.
2. ✅ **E108 + E109**: v0.406.0.
3. ✅ **E111**: v0.407.0.
4. ✅ **E110**: v0.408.0.
