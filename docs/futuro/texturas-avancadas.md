# E78 · Texturas avançadas

**Situação:** anotado para o futuro (12/12). Ninguém aprovou a construção ainda.

## Ideia
O Leonardo mandou prints da barra do X, da central de controle e das notificações do celular e do topo do app do Claude. A ideia é um vidro fosco **mais claro**, com **brilho fino na borda**, e peças **soltas, flutuando** sobre o conteúdo.

Hoje o app já tem vidro (08/12), mas é escuro e quase fechado (`--glass`, `--bar-piece`).

## O que muda (prévia)
1. **Barra de cima:** sai a faixa de ponta a ponta. A ‹ fica num botão redondo, o título fica solto sobre o conteúdo e o sino e o ⋮ ficam numa pílula dupla.
2. **Barra de baixo:** as mesmas 3 peças (casa · 3 espaços · +), mais transparentes e com brilho.
3. **Gaveta (puxar a barra):** 2 favoritos em cartões grandes, os módulos em botões redondos e os atalhos (Guardados, Como usar, Sincronizar, Ajustes) embaixo.
4. **Avisos do sino:** cada aviso vira um cartão de vidro com uma ação rápida (ex.: "Marcar paga"); os antigos ficam empilhados e o X limpa tudo.

Prévia simples: https://claude.ai/artifact/HhGJwvW1CbagHQtCqGQwvJ

## Tamanho
- Tudo junto: **G** (muda o app inteiro; sessão própria).
- Para começar: **só as barras (M)**, depois a gaveta e o sino.

## Ligações
- **Jornada:** nenhuma (a barra de jogo `.jn-gamebar` fica como está).
- **Widgets e avisos:** muda o visual da central do sino (`Notices.tsx`); os avisos continuam os mesmos.
- **Barra e subabas:** `.topbar` e `.tabbar.split` em `src/styles.css`, `App.tsx`, `BarPull.tsx`. A barra de cima que some ao rolar continua igual.
- **Configurações:** pode virar uma opção em Aparência › Efeitos (vidro **Clássico** ou **Claro**). A decidir.
- **Design:** prévia feita. Conferir a leitura do título solto em telas com cartões claros (tema claro).
