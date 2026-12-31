# Robô da vistoria das telas (E104)

Abre todas as telas do app, as de dentro e as janelas, com dados fictícios e **textos compridos de propósito**,
e anota o que passa da borda, fica cortado ou foge do padrão. Ele **só testa e anota**: não muda o app.
A lista da primeira rodada (30/12/2026) está em `docs/futuro/vistoria-telas.md`.

## Como rodar
```
npm run build
cd scripts/vistoria
node vistoria.cjs descobrir android          # 1ª fase: passeia pelo app e guarda os caminhos
node vistoria.cjs descobrir android extra    # menus do + e janelas que abrem pelo endereço
node vistoria.cjs descobrir android jornada  # só um módulo
node vistoria.cjs medir android vidro android      # 2ª fase: refaz os caminhos e mede
node vistoria.cjs medir iphone solido android 0/1 1   # só telas e janelas a 1 toque (mais rápido)
node resumo.cjs "rola|passa|cortad|partid" --curto   # junta tudo numa lista
```
- **Aparelhos:** `iphone` (375 × 667), `iphonegrande`, `android` (Pixel 7), `androidpequeno` (360 × 740),
  `tabletpe`, `tabletdeitado`, `pc` (1280 × 800), `pcgrande` (1440 × 900).
- **Caminhos:** celular usa os do `android`; tablet e computador, os do `pc` (`descobrir pc`).
- **Um módulo só** (minutos, em vez de uma hora): `descobrir android tempo` guarda os caminhos em `android_tempo`;
  depois, `medir android vidro android_tempo`.
- **Tempo:** a rodada completa leva mais de uma hora. Para conferir um conserto, meça só o aparelho que mudou.
- O resultado fica em `saida/` (fora do Git): caminhos, medidas e fotos (`fotos/<aparelho>-<textura>/<nº>.jpg`;
  `-fim` é a mesma tela rolada até embaixo).
- **Ajustes** (variáveis): `VISTORIA_SAIDA` (outra pasta), `VISTORIA_SEGUNDOS` (tempo máximo),
  `VISTORIA_TRABALHADORES` (telas ao mesmo tempo), `VISTORIA_LIMITE=2,8` (quantas janelas e telas quase iguais medir).

## iPhone
Os aparelhos `iphone` usam o **motor do Safari** (WebKit do Playwright), que não vem instalado nas sessões.
Aponte o programa com `WEBKIT=/caminho/do/pw_run.sh`. Ele está na imagem oficial
`mcr.microsoft.com/playwright` da mesma versão do Playwright instalado, em `/ms-playwright/webkit-*`.
**Passo a passo que funcionou em 30/12** (uns 3 minutos): com `curl`, ler o `manifests/v<versão>-noble-amd64` e baixar as camadas
de `mcr.microsoft.com/v2/playwright/blobs/<digest>`; a última traz o motor e a 4ª (a de `/usr/lib`) traz as bibliotecas que faltam. Copiar para
`webkit-*/minibrowser-wpe/sys/lib` só as que o `ldd` acusar, mais `libEGL_mesa`, `libgallium`, `libgbm`, `libGLESv2` e `libGLdispatch`,
e chamar o `pw_run.sh` com `LIBGL_ALWAYS_SOFTWARE=1` e `__EGL_VENDOR_LIBRARY_DIRS` apontando para um `50_mesa.json` com o caminho do `libEGL_mesa.so.0`.
**Não mostra:** recorte da tela, teclado, barra do Safari, campos de data do iPhone nem o desfoque do Vidro.
Para isso, só o simulador da Apple ou um iPhone de verdade (E101).
**Dá para imitar parte (31/12):** janela de 402 × 812 e, ao servir o CSS, trocar `Nvh` por `N × 8,74px` e `env(safe-area-inset-bottom)` por `34px` (a conta do iPhone 17 Pro instalado);
o teclado, trocando `visualViewport.height`. Assim o topo cortado dos prints apareceu igual.

## Arquivos
- `dados.ts`: a pessoa fictícia e os textos compridos. Campo novo no app: acrescente aqui.
  `node --experimental-strip-types dados.ts --conferir` avisa se `normalize()` mudou ou perdeu algo.
- `base.cjs`: aparelhos, relógio parado em 30/12/2026 às 10h30 e a espera das animações.
- `medir.js`: as regras, uma por tipo de achado. Regra nova do app que dê para medir entra aqui.
- `vistoria.cjs`: as duas fases. `resumo.cjs`: junta as medidas.

## Antes de acreditar num achado, veja a foto
Alarmes falsos conhecidos: o aviso rápido por cima do fim da tela, nuvem e árvore da Jornada saindo da cena (é desenho),
"tela de erro" em Novidades (o texto fala de erro) e janela medida no meio da animação de abrir.
