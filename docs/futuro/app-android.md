# App Android

> **Status: ⏸️ PAUSADO em 29/12/2026 (Leonardo: "não vou conseguir fazer tudo isso agora, deixe anotado, ainda não vamos para o APK").** A parte 1 está construída (v0.379.0, PR #809). **Nada do passo a passo foi feito ainda:** nem chave, nem segredo no GitHub, nem cadastro no Google. **Para retomar:** quando o Leonardo pedir, começar pelo passo a passo abaixo e testar o login. Partes 2 a 4: só depois de o login dar certo.
> **Confirmado em 30/12 (Leonardo):** o app Android **não substitui** o PWA. O site segue como app principal, para celular, iPhone e PC, publicado pelo GitHub a cada merge, **sem servidor próprio**. Condição para o APK virar o principal no Android um dia: receber as atualizações sozinho pelo GitHub, também sem servidor (A10, parte 2).

## Parte 1 construída (29/12/2026, v0.379.0): pausada, falta testar no celular
**O que é:** o mesmo app, dentro de um APK, com o login do próprio Android. **O site não muda.** O app instalado pelo Chrome continua sendo o principal até o fim da parte 2.

### Passo a passo (Leonardo, uma vez, no computador, uns 10 minutos)
**Antes:** no MyKhaos do site, **Configurações › Backup**, exportar e guardar o arquivo.

**1. Mesclar o PR.** O GitHub monta o app, mas ainda não publica: falta a chave.

**2. Criar a chave de assinatura.**
1. Abrir **https://shell.cloud.google.com** com a sua conta Google (é um computador do Google dentro do navegador, grátis; se pedir, tocar em **Autorizar** ou **Continuar**).
2. Colar esta linha e apertar Enter:
   ```
   curl -fsSL https://raw.githubusercontent.com/leoemfs/Central-Pessoal/main/scripts/android/criar-chave.sh | bash
   ```
3. Ele mostra a **Impressão SHA-1** (letras e números separados por dois-pontos) e baixa o arquivo **`mykhaos-chave.txt`**. Deixe essa aba aberta. Se o arquivo não baixar: ⋮ do Cloud Shell › **Baixar** › `mykhaos-chave.txt`.
4. Guardar o arquivo num lugar seguro (ex.: uma pasta sua do Drive). **Sem ele não dá para atualizar o app por cima.** Não mande para ninguém, nem para o Claude.

**3. Guardar a chave no GitHub.**
1. Abrir **https://github.com/leoemfs/Central-Pessoal/settings/secrets/actions/new**
2. **Name:** `ANDROID_CHAVE`
3. **Secret:** abrir o `mykhaos-chave.txt` no Bloco de Notas, selecionar tudo (Ctrl+A), copiar e colar.
4. **Add secret**.

**4. Cadastrar o app no painel do Google.**
1. Abrir **https://console.cloud.google.com/auth/clients** e conferir, no alto, o projeto **My First Project**. A lista precisa mostrar o cliente do site (o número começa com `997356157870`). Se não mostrar, é o projeto errado.
2. **Criar cliente** › Tipo: **Android**.
3. **Nome:** `MyKhaos Android`
4. **Nome do pacote:** `io.github.leoemfs.mykhaos`
5. **Impressão digital do certificado SHA-1:** a que apareceu no passo 2.
6. **Criar**. Não precisa copiar nem mandar nada. "Verificar propriedade" é só para a Play Store: pular.

**5. Gerar o APK.** Abrir **https://github.com/leoemfs/Central-Pessoal/actions/workflows/android.yml** › **Run workflow** › **Run workflow**. Leva alguns minutos (✅ quando terminar). Também dá para pedir ao Claude.

**6. Instalar no celular.** Abrir no celular **https://github.com/leoemfs/Central-Pessoal/releases/download/android-teste/MyKhaos.apk**, baixar e abrir. O Android pergunta se pode instalar desta fonte: permitir. Se o Play Protect avisar que não conhece o app: **Mais detalhes › Instalar assim mesmo**. O ícone novo convive com o do Chrome.

**7. Testar.**
- [ ] Na 1ª tela, **Pular e usar o app** (não muda nada nos outros aparelhos).
- [ ] **Configurações › Contas e sincronização › Entrar com Google**, escolher a mesma conta. Se aparecer "app não verificado": **Continuar**.
- [ ] Os dados do site aparecem (Finanças do mês, hábitos, notas).
- [ ] Criar uma nota no app Android: ela aparece no computador. E o contrário.
- [ ] Fechar o app, esperar **mais de 1 hora**, abrir: sincroniza **sem** pedir para entrar de novo.

**Não funcionou?** A mensagem na tela traz um código. Mandar um print:
| Mensagem | O que costuma ser |
|---|---|
| "O Google não reconheceu este app (código 10)" | Nome do pacote ou SHA-1 diferente no passo 4, ou projeto errado. O cadastro novo pode levar alguns minutos (o Google fala em até algumas horas) |
| "O login foi fechado antes de terminar", sem você ter fechado | O mesmo cadastro, ou a conta não está em **Público › Usuários de teste** |
| Entrou, mas os dados não vieram | O cliente Android foi criado em outro projeto: cada projeto tem a sua pasta escondida |

### O que ainda é esperado que não funcione (é a parte 2)
Exportar backup em arquivo, falar no +, links externos e atualização sozinha. **Voltar do celular:** sai do app em vez de subir um nível (usar a seta ‹). O relógio do celular fica com letras claras, mesmo no tema claro.

### Como ficou por dentro
- **`android/`**: projeto do Capacitor 9 (Android 8 ou mais novo). As telas vêm do `npm run build`; `npx cap sync android` copia para dentro. Versão do app = a do `package.json`.
- **Login:** `ContaGooglePlugin.java`, uma peça própria e pequena em cima da biblioteca oficial do Google (`play-services-auth`, `AuthorizationClient`), sem plugin de terceiros. No app, quem chama é `src/contaAndroid.ts` (com testes) e `src/cloud.ts`. Nenhum ID ou segredo no código: o Google reconhece o app pelo pacote e pela impressão da chave.
- **O acesso se renova sem janela** (no site, vence em 1 hora). Se faltar só a permissão da agenda neste celular, os dados continuam sincronizando. Como o projeto do Google está "Em teste", ele pode pedir um toque de vez em quando.
- **"Esqueci o PIN"** no app Android sempre abre a escolha de conta.
- **Sem service worker no app** (A5, adiantado): senão ele mostraria a versão antiga depois de atualizar. **A4 já estava resolvido** no site (a barra de cima respeita o relógio).
- **Cópia automática do Android desligada** (`allowBackup`): ela levaria dados velhos e o "id deste aparelho" para outro celular. A cópia é a do Drive.
- **GitHub** (`.github/workflows/android.yml`): uma parte monta sem assinar; outra, separada, só assina com a chave e publica em **Releases › android-teste**. Assim as peças de fora nunca veem a chave. No PR, assina com uma chave descartável e abre o app num Android simulado, só para conferir. Roda quando muda algo do Android ou pelo botão; **mudança só de tela não gera APK sozinha** (isso é a A10, na parte 2).
- **O APK é público**, como o site: quem tiver o link baixa. Ele não tem dados seus.

## Decisão de 23/12/2026: Capacitor
> Vale por cima do resto deste documento quando houver diferença.

**Leonardo escolheu o Capacitor.** O TWA não atende: faltam avisos do próprio app, GPS com a tela bloqueada, Health Connect e gasto pela notificação do banco (N4.1). O site (PC, tablet, iPhone) continua igual, com o login de hoje.

**Combinado:**
- **Conta Google continua** (Drive, Agenda, Tarefas), mesma conta e mesmos dados do PC. No APK, só o login muda: login do próprio Android em vez da janela do navegador (`askToken` em `src/cloud.ts`). **Ainda não testado:** por isso é a parte 1.
- **Atualização automática** das telas e regras: o app baixa sozinho a versão nova do site (peça a escolher na parte 2). APK novo só quando muda algo do Android (plugin, permissão), instalado por cima, sem perder os dados.
- **APK direto**, sem Play Store por enquanto. O app instalado pelo Chrome segue como principal até o fim da parte 2.

**Partes (uma sessão nova cada):**
| Parte | O que entra | Tamanho |
|---|---|---|
| 1 | ✅ construída, falta testar. **APK de teste:** projeto `android/`, GitHub gera o APK assinado, login do Android e sincronização com o Drive. Se o login falhar, parar e rever | G |
| 2 | **Igual ao site:** exportar backup e arquivos (A1), voz do + (M47; o reconhecimento de voz do Chrome não deve existir dentro do app), voltar (A3), cor do relógio conforme o tema, links externos (A8), atualização automática (A10) | G, dividir |
| 3 | **Avisos do próprio app**, sem internet (`notificacoes.md`), sem repetir os que já vêm pelo Google Agenda | M a G |
| 4 | **Extras, um por vez:** Health Connect, GPS com a tela bloqueada, N4.1, ícone na cor de destaque (A11) | M cada |

**Parte 1, o que conferir:**
- Leonardo cadastra o app no painel do Google (cliente do tipo Android, **no mesmo projeto** do site, com o nome do pacote e a impressão da chave): mandar o passo a passo.
- O APK enxerga a **mesma pasta escondida** do Drive que o site usa.
- A chave de assinatura fica nos segredos do GitHub e numa cópia com o Leonardo, **nunca no repositório** (ele é público). Sem ela, não dá para instalar por cima.
- Exportar um backup no site antes de entrar na conta pelo APK.

**Aprovada em 29/12**, no lugar do servidor de avisos (N15, pausado). As partes 2 a 4 só depois de a parte 1 dar certo; se o login falhar, rever também a volta do N15.

## Revisão de 05/12/2026 (análise das integrações, N12)
O preparo abaixo é de 10/11, **antes da conta Google** (N9, v0.40). Mudou:
- O app **faz chamadas de rede**: entra na conta Google (Drive, Google Agenda, Google Tarefas) pelo login do navegador (`cloud.ts`).
- **No Capacitor esse login é bloqueado** pelo Google (ele não aceita login dentro de WebView). Sem trocar por um login nativo, a sincronização PC × celular **para**.
- Pedido do Leonardo (05/12): APK no celular **e** site no PC, sincronizados.

**Dois caminhos:**
| | **TWA** (site empacotado pelo Chrome; PWABuilder ou Bubblewrap) | **Capacitor** (plano original) |
|---|---|---|
| Código | O mesmo do site | O mesmo, mais um projeto `android/` |
| Atualização | **Sozinha**, ao publicar o site | Só com APK novo (A10) |
| Login do Google e sincronização | **Funciona como hoje** | Precisa de login nativo (plugin) e ajustes no `cloud.ts` (M) |
| Dados | Os do Chrome no celular (o app instalado hoje já usa) | Banco separado: começa vazio (A2) |
| Avisos | Pelo Google Agenda (como hoje) | Avisos exatos no aparelho, sem internet |
| Health Connect, GPS com tela apagada, ler notificação do banco (N4.1) | **Não** | Sim |
| Tamanho da mudança | P a M | G |

**Recomendação de 05/12, substituída em 23/12: começar por TWA.** Entrega o APK logo, sem quebrar a sincronização. Capacitor fica para quando Health Connect, GPS ou o N4.1 valerem o esforço. Pontos do preparo que **somem** com TWA: A2, A5, A8, A10. Continuam: A1 (exportar backup), A3 (voltar), A4 (barra sob o relógio), A6, A7, A11.
**Antes do APK** (de `futuro/integracoes.md`): I1 → C7 → I5 (I1 e I5 já feitos; falta o C7).
**Decidido em 23/12:** Capacitor (ver o topo).

## Objetivo
Transformar a Central Pessoal num app Android instalável (APK e, se quiser, Play Store), **sem reescrever o app**. O mesmo código continua servindo o site.

## Como
- **Capacitor** (Ionic) empacota o app web atual (React + Vite) dentro de um app Android nativo. As telas, as regras e os testes continuam os mesmos.
- O build web (`npm run build`) vira o conteúdo do app. Um projeto `android/` fica no repositório e é aberto no Android Studio, ou gerado pelo GitHub Actions.
- O site em `leoemfs.github.io/Central-Pessoal` continua existindo para quem usa pelo navegador.

## O que o app Android ganha
| Recurso | Plugin | Uso |
|---|---|---|
| **Notificações locais** | `@capacitor/local-notifications` | Todos os avisos de `notificacoes.md`, na hora exata e sem servidor |
| Botões no aviso | o mesmo, com "actions" | "Feito" num ritual, "Guardei" no dia de guardar |
| Vibração leve | `@capacitor/haptics` | Ao marcar hábitos e no fim das práticas |
| Tela ligada nas práticas | keep-awake | Meditação, respiração, treino e alongamento não apagam a tela |
| Backup em arquivo | `@capacitor/filesystem` + share | Exportar o backup direto para o Drive ou o WhatsApp |
| Câmera | `@capacitor/camera` / leitor de código de barras | Módulo de preços (etiquetas e código de barras) |
| Widget na tela inicial (depois) | código nativo | "Hoje": rituais, conta do dia e dia de guardar |
| Atalhos no ícone | app shortcuts | "Nova despesa", "Meditar", "Diário" |

## Dados
- Continuam **só no aparelho**. O IndexedDB do app Android é separado do navegador, por isso a primeira abertura oferece **"Importar backup"** para trazer os dados do site.
- O formato do backup é o mesmo do site (JSON, versão 2).

## Etapas sugeridas
1. Projeto Capacitor + ícone e tela de abertura. Gerar APK de teste (instalação direta no celular).
2. Notificações locais com as regras de `notificacoes.md` + Configurações › Notificações.
3. Tela ligada nas práticas, vibração e backup em arquivo.
4. Publicação na Play Store (conta de desenvolvedor do Google, taxa única) e build automático no GitHub Actions.
5. Widget e atalhos.

## Cuidados
- **Requisito: o site (PWA) não pode parar** (15/11). Leonardo usa no computador e um amigo usa no iPhone. Todo recurso só do Android precisa checar se está no app e, no site, não aparecer ou usar a versão web. Antes de cada PR, testar o site também.
- Android 13+ pede permissão para notificações: pedir na hora certa (ao ligar o primeiro aviso), nunca na primeira abertura.
- Alarmes exatos (Android 12+) exigem a permissão de "alarmes e lembretes"; sem ela, os avisos podem atrasar alguns minutos.
- O app não precisa de internet nem de conta.

## Preparo: o que foi conferido no app de hoje (10/11/2026, v0.25.1)
Conferi o código atual contra o que muda quando o app roda dentro do Android (Capacitor). **O app já está perto**: usa endereços relativos, não depende de servidor, guarda tudo no aparelho e trata as bordas da tela. Estes são os pontos que **quebram ou mudam** e precisam ser feitos antes ou durante a troca.

### O que precisa de adaptação
| # | Ponto | Hoje | No Android | O que fazer |
|---|---|---|---|---|
| A1 | **Exportar backup** | Baixa um arquivo pelo navegador (`a.download`) | **Não funciona** dentro do app (o botão não faz nada) | Salvar com o plugin de arquivos e abrir o "Compartilhar" (Drive, WhatsApp, pasta) |
| A2 | **Trazer os dados do site** | Dados no navegador | O app tem um banco **separado**: começa vazio | Primeira abertura oferece "Importar backup". Antes da troca: exportar no site. Ver "Passo a passo da mudança" |
| A3 | **Botão voltar do celular** | O navegador cuida | No Início, sem telas para voltar, o botão não faz nada | No Início, voltar **minimiza** o app. Nas outras telas, segue a regra do E20 (v0.47): o voltar sobe um nível pela trilha do app (`src/navStack.ts`); no Android basta ligar o botão voltar ao `history.back()` e, no Início, minimizar |
| A4 ✅ | **Barra de cima sob o relógio** | O navegador reserva o espaço | O Android 15 desenha o app de ponta a ponta: a barra de cima ficaria **embaixo** do relógio e da bateria | Somar a área segura do topo na barra de cima (hoje só as bordas de baixo estão tratadas) |
| A5 ✅ | **Funcionar offline** | Um "service worker" guarda os arquivos | Desnecessário (os arquivos já estão no aparelho) e pode servir versão velha | Não registrar o service worker quando estiver no app |
| A6 | **Práticas com a tela apagada** | Os temporizadores param quando a tela apaga | Igual, e o sino pode não tocar | Manter a tela ligada durante a prática e calcular o tempo pelo relógio, não por contagem |
| A7 | **Confirmações ("Excluir…?")** | Janela do navegador (22 lugares) | Funcionam, mas com cara de sistema | Trocar por confirmação com o visual do app |
| A8 | **Links externos** (Estudos, Carreira) | Abrem em nova aba | Abrem no navegador do celular; precisa testar a volta | Usar o plugin de navegador (abre por cima e volta para o app) |
| A9 | **Tema e cor** antes de abrir | Guardados no navegador | Funciona igual | Só testar |
| A10 | **Atualização** | Automática ao publicar | **Só com APK novo** (ou pela Play Store) | Ver "Como o app se atualiza" |
| A11 | **Ícone na cor de destaque** (12/11) | Ícone fixo (verde); o navegador não deixa trocar depois de instalado | O app vem com os **ícones prontos** nas 8 cores de destaque: o tradicional e, com a Jornada ativa, o estilo de **pixel art** escolhido, na mesma cor. Ao trocar a cor em Personalização ou ligar/desligar a Jornada, o app troca o ícone da tela inicial (no Android: um apelido de abertura por ícone, ligando um e desligando os outros). Na troca, o celular pode fechar o app por um instante. **Ícone tradicional aprovado em 12/11** (o de hoje, na cor de destaque): https://claude.ai/artifact/8vX7j7jSvnLkRuEFDAuA9t. **Pixel art da Jornada:** manter o formato e os cantos arredondados de hoje; **as 4 opções aprovadas** (A pixels por dentro, B borda pixelada com cantos redondos, C mosaico, D selo 8-bit), e a pessoa escolhe a sua **ao desbloquear a Jornada**, como recompensa pelo aceite ao desafio (ver `jornada-recompensas.md`); depois troca em Personalização. Ficam **40 ícones**: 8 cores × (tradicional + 4 estilos). Prévia: https://claude.ai/artifact/UYe1Nhm59RYRVKnuojcTXN |
| A12 | **Peso do app** (13/11, v0.50.2) | ~1,5 MB; o celular baixa ~290 KB na 1ª abertura (compactado); o editor dos Cadernos (438 KB) só carrega quando abre um caderno | Os arquivos já vêm dentro do app: não há download. O APK fica com poucos MB. O que pode pesar é **a abertura**: o app principal (913 KB) é lido inteiro ao abrir | Medir o tempo de abertura no aparelho. Se demorar, **dividir por módulo** (cada módulo carrega só quando entra nele, como o editor). Tamanho M |

### O que já está pronto (conferido)
- Endereços relativos (`base: './'`) e rotas por `#`: funcionam sem servidor.
- ~~Nenhuma chamada de rede~~ (desatualizado: desde a v0.40 o app usa a conta Google; ver "Revisão de 05/12").
- Banco local (IndexedDB) funciona igual; no app ele **não é apagado** pelo sistema como pode acontecer no navegador.
- Bordas de baixo e laterais já respeitam a área segura.
- Importar backup por arquivo funciona no app.
- O sino das práticas usa áudio do próprio navegador, que existe no Android.

### Correções do app que devem vir antes (da análise de novembro)
Não são do Android, mas a mudança fica mais segura com elas (`docs/auditoria-2026-11.md`):
- **C3:** conferir os registros ao abrir + tela de erro com saída + desfazer importação. É o que protege a **importação do backup** na troca.
- **C7:** gravar por coleção. Deixa o app mais leve e prepara a sincronização.  A sincronização com o Google (N9) está em `futuro/sincronizar-google.md` e pode vir antes do Android.
- **C5:** rodar os testes em todo PR e antes de publicar.

### Passo a passo da mudança (para sair sem erro)
1. **Antes:** C3, C5 e C7 prontos no site. Exportar um backup no site e guardar.
2. **Projeto Android** (Capacitor) com A3, A4 e A5. Gerar um APK de teste.
3. **Teste de troca com dados reais:** instalar o APK, importar o backup do site e conferir os totais de Finanças do mês, as sequências do Núcleo, o Diário e a Agenda contra o site, lado a lado.
4. **Backup no app** (A1) e teste de ida e volta: exportar no app → importar no site → conferir.
5. **Notificações** (`notificacoes.md`), primeiro só "contas" e "compromissos", depois os outros tipos.
6. **Uma semana usando os dois** (site e app) sem apagar o site. Só depois tratar o app como principal.
7. O site continua no ar como reserva e para o computador.

### Como o app se atualiza
| Caminho | Como | Prós | Contras |
|---|---|---|---|
| **APK direto** | O GitHub gera o APK a cada versão; você baixa e instala por cima | Grátis, imediato | Instalar à mão; o Android avisa "fonte desconhecida" |
| **Play Store (teste fechado)** | Publica para uma lista de e-mails (você e amigos) | Atualiza sozinho, link fácil | Conta de desenvolvedor (taxa única de US$ 25) e revisão do Google |
| **Play Store (público)** | Aberto a todos | Alcance | Política de privacidade, ficha da loja, revisões mais lentas |

**Decidido em 10/11/2026:** começar por **APK direto**. Passar para o teste fechado da Play Store quando for mandar para os amigos.

### Requisitos do sistema
- Android mínimo: **8.0** (canais de notificação). Alvo: a versão exigida pela Play Store no ano.
- Permissões: **notificações** (Android 13+, pedida ao ligar o primeiro aviso), **alarmes exatos** (opcional, ver `notificacoes.md`), **vibração**, **iniciar após reiniciar o celular** (para reprogramar os avisos). **Sem** internet, contatos, localização ou armazenamento geral.
- **Fabricantes que matam apps em segundo plano** (Xiaomi, Samsung, Motorola): os avisos podem atrasar ou não chegar. O app precisa de uma tela "Os avisos não estão chegando?" com o passo a passo para liberar ("início automático", "sem restrição de bateria").

### Lista de testes no aparelho (antes de considerar pronto)
- [ ] Abrir sem internet (modo avião).
- [ ] Importar o backup do site e conferir os totais.
- [ ] Exportar backup e abrir o arquivo no Drive.
- [ ] Voltar: ferramenta → módulo → Início → minimiza.
- [ ] Barra de cima e de baixo sem ficar sob o relógio nem sob os botões do sistema; tema claro e escuro.
- [ ] Girar a tela e abrir o teclado em formulários longos (despesa, hábito).
- [ ] Prática de 10 min com a tela ligada; sino no fim.
- [ ] Aviso com o app fechado, depois de reiniciar o celular e com economia de bateria ligada.
- [ ] Tocar no aviso abre a tela certa; "Feito" marca o hábito sem abrir o app.
- [ ] Instalar uma versão nova por cima: os dados continuam.
- [ ] Ficar 3 dias sem abrir: os avisos continuam chegando.
