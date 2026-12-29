# E78 · Texturas avançadas

**Situação: ⏸️ em espera (29/12).** O Leonardo achou a prévia muito bonita (a transparência lembra o Liquid Glass do iOS), mas não é prioridade agora. Nada foi construído. Retomar **só quando ele pedir**, a partir da prévia, sem recomeçar.

**Prévia navegável guardada (29/12):** https://claude.ai/artifact/LE1fYXYXPoWKgwR2ePUKB8

## Decidido em 29/12 (vale por cima do resto quando houver diferença)
- **Só dois modos**, em Configurações › Aparência › Efeitos › **Texturas avançadas**, no lugar da chave "Vidro fosco" de hoje:
  - **Vidro fosco:** o vidro que o app já tem, com a barra de cima de ponta a ponta.
  - **Vidro:** as barras viram pílulas soltas, mais transparentes.
- **O modo sólido sai.** Hoje a chave vem desligada (`frostedGlass: false`): quem nunca ligou passa para o fosco. *Sugestão do Claude, a confirmar:* o fundo sólido fica só como reserva automática em navegador sem desfoque, sem aparecer como opção.
- **Título do topo** (só no modo Vidro): **Solto** ou **Em pílula**. A pílula se completa com a seta, com uma divisão fina, igual ao sino com o ⋮: `‹ | Finanças | Despesa`. A divisão substitui a barra "/", e o nível de cima continua tocável (E46). No Início, uma pílula inteira. Em tela de até 380 px, o nível de cima some.
- **Menus** (mostrados na prévia, a aprovar): no modo Vidro, as opções do + e do ⋮ são peças que se completam, com divisão; no menu inteiro, módulos e atalhos formam dois blocos de peças, com a tela desfocada atrás. Vale também para os menus pequenos do E95.
- **Barra do jogo da Jornada:** fica como está.

## Como retomar
- **Tamanho:** G com os menus. Em duas partes: **1)** barras, título em pílula e a escolha em Configurações (M); **2)** menus do +, do ⋮ e o menu inteiro (M).
- **Medidas da prévia (modo Vidro):**
  - fundo `rgb(34 34 40 / 0.3)` no escuro e `rgb(255 255 255 / 0.34)` no claro, com `blur(10px) saturate(185%)`; brilho de 1 px em cima; sombra leve nos ícones, para ler sobre fotos;
  - peças encaixadas com 3 px de divisão, cantos de fora com 23 px e de dentro com 8 px;
  - menus mais fechados: `rgb(30 30 36 / 0.52)` e `rgb(255 255 255 / 0.62)`, com `blur(20px)`.
- **Topo:** o conteúdo desfoca aos poucos na **largura toda** (104 px, sem corte). Uma sombra só atrás do título deixou uma mancha preta em cima das fotos, e o Leonardo não gostou.
- **Cuidado técnico:** `filter` numa peça desliga o vidro do que está dentro dela; usar o `filter` só no ícone.
- **Falta testar em aparelho de verdade:** a prévia só foi conferida num celular simulado. O desfoque pesa mais em celular simples, e sem o modo sólido não há como desligar.

## Ideia (12/12)
O Leonardo mandou prints da barra do X, da central de controle e das notificações do celular e do topo do app do Claude. A ideia é um vidro fosco **mais claro**, com **brilho fino na borda**, e peças **soltas, flutuando** sobre o conteúdo.

Hoje o app já tem vidro (08/12), mas é escuro e quase fechado (`--glass`, `--bar-piece`).

## O que muda (prévia)
1. **Barra de cima:** sai a faixa de ponta a ponta. A ‹ fica num botão redondo, o título fica solto sobre o conteúdo e o sino e o ⋮ ficam numa pílula dupla.
2. **Barra de baixo:** as mesmas 3 peças (casa · 3 espaços · +), mais transparentes e com brilho.
3. **Gaveta (puxar a barra):** 2 favoritos em cartões grandes, os módulos em botões redondos e os atalhos (Guardados, Como usar, Sincronizar, Ajustes) embaixo.
4. **Avisos do sino:** cada aviso vira um cartão de vidro com uma ação rápida (ex.: "Marcar paga"); os antigos ficam empilhados e o X limpa tudo.

Prévia simples (12/12): https://claude.ai/artifact/HhGJwvW1CbagHQtCqGQwvJ

## Tamanho
- Tudo junto: **G** (muda o app inteiro; sessão própria).
- Para começar: **só as barras (M)**, depois a gaveta e o sino.

## Ligações
- **Jornada:** nenhuma (a barra de jogo `.jn-gamebar` fica como está).
- **Widgets e avisos:** muda o visual da central do sino (`Notices.tsx`); os avisos continuam os mesmos.
- **Barra e subabas:** `.topbar` e `.tabbar.split` em `src/styles.css`, `App.tsx`, `BarPull.tsx`. A barra de cima que some ao rolar continua igual.
- **Configurações:** decidido em 29/12 (ver acima).
- **Design:** prévia feita. Conferir a leitura do título solto em telas com cartões claros (tema claro).
