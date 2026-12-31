# Voz: comandos rápidos e notas em áudio (M56)

> Situação: **M56.2 pronto (v0.290.0, 22/12)**, junto com o M47 e o M27. **M56.1 pronto (v0.362.0, 27/12)**, pela prévia simples `docs/previas/m56-notas-em-audio.png`. **M56.3 pronto (v0.369.0, 27/12)**, sem prévia, com as frases aprovadas na conversa. **O M56 está completo**; falta o Leonardo testar a transcrição no computador. Pedido do Leonardo: "comandos rápidos por voz através do botão +, notas em áudio".
> **Afeta:** botão + (todas as telas), Notas, Finanças, Agenda, Núcleo, Saúde, Listas, Rotinas (M54), Sincronizar (áudios no Drive), backup.

## 1. Comandos por voz no botão +
- **Segurar o +** (ou tocar no 🎤 do menu do +) abre a escuta: "Pode falar…". Soltar ou tocar de novo termina.
- O app mostra **o que entendeu** antes de salvar, num cartão com **Salvar · Corrigir · Cancelar**. Nada é salvo sem você ver.

| Você fala | O app entende |
|---|---|
| "Gastei 32 reais no mercado" | Nova despesa: R$ 32,00, categoria Mercado, hoje |
| "Recebi 150 de freela" | Nova receita: R$ 150,00, Freelance |
| "Dentista sexta às 15h" | Novo compromisso: sexta, 15:00 (usa o M27) |
| "Lembrar de pagar a internet amanhã" | Nova tarefa com data |
| "Bebi meio litro de água" | Água +500 ml (Saúde e hábito) |
| "Comprar leite e ovos" | Itens na lista de Mercado |
| "Anotar: ideia para o projeto de repasse…" | Nova nota com o texto |
| "Começar meditação" / "Começar caminhada" | Abre a prática |
| "Pular o bloco de estudos" | Marca o bloco da rotina como pulado (M54) |

- Frase que não encaixa em nenhum comando vira **nota de texto**, para não perder nada.
- **Como funciona:** o reconhecimento de fala do próprio navegador (no Android, o mesmo do teclado do Google), em português. Precisa de internet para entender a fala; sem internet, o + oferece gravar uma **nota em áudio**.
- As regras que transformam a frase em despesa, compromisso etc. ficam **no app** (`src/falar.ts` e `src/textoLivre.ts`, com testes), as mesmas do "escrever do seu jeito" (M27).

### Como ficou (v0.290.0)
- Segurar o + (0,4 s) em qualquer tela que tem o +, no celular e no computador. Soltar termina; **deslizar o dedo para o lado** (72 px) e soltar cancela, e voltar para perto do + desiste de cancelar (desde a v0.374.0; antes, só levando o dedo até o ✕); tocar abre o menu de sempre. **Não** há 🎤 no menu do +.
- Cartão **O que entendi**: tipo (com **Trocar**), a frase e os campos. **Corrigir** abre a janela completa já preenchida (despesa, entrada, tarefa, compromisso, diário) ou deixa editar a frase (nota, água, lista). Faltou valor, categoria, fonte ou cartão, ou é parcelado: o botão vira **Completar**. Depois de salvar, **Desfazer**.
- Na 1ª vez, o navegador pede o microfone e o dedo sai do +: a escuta segue com **Pronto · Cancelar**.
- Gasto: categoria do último gasto com o mesmo nome, ou o nome dela na frase, ou palavras conhecidas (mercado, luz, uber…); forma de pagamento dita ou a do último gasto da categoria. "Comprar" com dia vira tarefa. "Às 3", sem dizer o período, vira 15h.
- Sem internet: oferece gravar uma nota em áudio (M56.1, v0.362.0). Práticas e rotinas por voz: M56.3 (abaixo).
- Código: `src/VozMais.tsx` (gesto e cartão), `src/falar.ts`, `src/textoLivre.ts`, `src/vozHold.ts`. (`src/voz.ts` é outra coisa: a voz do áudio guiado, M58.)

### Rotinas e práticas (M56.3, v0.369.0, 27/12)
Vale ao segurar o + e no "Escreva qualquer coisa…". Só responde ao que antes viraria nota: gasto, tarefa, compromisso e o resto continuam na frente ("fazer yoga sexta às 15h" segue compromisso).

| Você fala | O app faz |
|---|---|
| "Começar meditação", "meditar", "fazer alongamento da lombar", "começar treino A", "começar caminhada", "fazer três coisas boas" | Abre a prática **direto** (falando, sem cartão; escrevendo, botão **Começar**) |
| "Começar o bloco de estudos", "começar este bloco" | Abre o que está ligado ao bloco; sem nada ligado, vai para Rotinas |
| "Pular o bloco de estudos", "pular este bloco", "leitura pulada" | Cartão com bloco, horário e **Pulei** |
| "Terminei a leitura", "já terminei de meditar", "treino feito" | Cartão com bloco, horário e **Feito** (o hábito ligado acompanha, como em Rotinas) |
| "Atrasar tudo 30 minutos", "empurrar a rotina meia hora", "atrasar tudo 1h30" | Cartão com os blocos que mudam (o mesmo do Empurrar tudo; até 3 horas) |

- **Qual bloco:** pelo nome, senão pelo que está ligado a ele (prática, hábito, Estudos). Com mais de um igual: o que ainda não foi marcado, depois o de agora, depois o mais perto.
- **Sem o bloco hoje:** vira nota. Se a pessoa disse "bloco", o cartão explica o motivo.
- Bloco já marcado não troca por voz: o cartão pede para desfazer em Rotinas. Tempo livre não se pula.
- **Trocar** muda para outro tipo e volta para Rotina. Depois de salvar, **Desfazer** (o de atrasar devolve os horários de antes, sem perder um ajuste que o dia já tinha).
- **Ligações:** Rotinas, práticas, hábito ligado e tarefas do bloco, pelos mesmos caminhos dos botões da tela. Sem aviso no sino, widget ou Jornada novos.
- Código: `src/falarRotina.ts` (com teste) e o cartão em `src/VozMais.tsx`.

### Escrever pelo + (M81, v0.361.0, 27/12)
Prévia: `docs/previas/m81-rapidao.png`. A mesma folha da voz, só que escrevendo.
- **Linha "Escreva qualquer coisa…"** no topo dos 12 menus do + (`EscreverLinha.tsx`). Telas em que o + abre direto um formulário (Agenda, Tarefas) não têm menu, então não têm a linha; as duas já têm o "Escreva do seu jeito".
- **Folha Escrever** (`Entendi` sem `frase`, em `VozMais.tsx`): o campo fica embaixo, colado no teclado (`--kb` e `--vvh` em `keyboard.ts`), e o que o app entendeu aparece em cima a cada letra. Enter salva. Faltou categoria ou cartão: **Completar** abre a janela completa.
- **Jeito curto** (`tipoCurto` em `falar.ts`, vale para a voz também): número numa ponta e, no resto, palavra conhecida, categoria da pessoa ou gasto que já existe; com centavos, basta o número. Dois números soltos, dia no futuro, mais de 7 palavras ou nada conhecido ("sala 12", "7 receitas rápidas"): continua nota.
- **Atalhos do ícone** (Android): `#/inicio/escrever`, `#/financas/nova` e `#/diario/fechar`. O Chrome mostra só os 3 primeiros do `manifest.webmanifest`.
- **Guardar no MyKhaos** (`guardar.ts`, `Guardar.tsx`, `compartilhado.ts`): o que vem do Compartilhar abre em `#/inicio/guardar`. Marcado de saída: a última escolha naquele site (só no aparelho); trailer, filme ou site de streaming → Filme; Instagram e TikTok, na 1ª vez → Filme (como era); 3 linhas curtas ou mais → Lista; coisa a fazer ou com dia → Tarefa; resto → Nota. A lista não guarda o link (a folha avisa).
- **Ligações:** Finanças, Agenda, Tarefas, Notas, Diário, Listas e Água, pelos mesmos caminhos da voz. Sem aviso no sino, widget ou Jornada novos.

## M87. Voz mais esperta (feito, v0.374.0, 28/12)
> Pedido do Leonardo: reconhecer contas cadastradas e meios de pagamento, a palavra do começo da frase, água, rotina e remédio. **Tamanho M**, sem prévia (é o mesmo cartão **O que entendi**).
> **Afeta:** botão + (falar e escrever), Finanças, Saúde (água, remédios, estoque), hábitos, Rotinas.

**Como era antes** (frases do pedido testadas em 28/12, com dados fictícios):

| Frase | Antes |
|---|---|
| "Compromisso reunião com o contador amanhã às 14h" · "diário hoje foi um dia bom" | ✅ certo |
| "Compra no débito conta Mercado Pago 27,50 pago" | vira nota ("compra" não é conhecida, só "comprei") |
| "Compra crédito PicPay roupas Renner 3x de 47,50" | vira nota |
| "gastei 40 no pix pela conta Mercado Pago farmácia" | despesa na **conta padrão**, não na dita, e categoria Alimentação por causa de "Mercado" |
| "Marque +250 de meta de água" | vira tarefa |
| "água 250" | vira **despesa de R$ 250** |
| "rotina do dia marcar concluído meta de água" | vira nota |
| "tomei meu remédio diário às 6:30 marque concluído" | vira compromisso |

### Regra: a primeira palavra manda
**Compra** (ou Gasto) · **Entrada** · **Compromisso** · **Tarefa** · **Nota** · **Diário** · **Lista** · **Água** · **Remédio** · **Marcar**. Sem ela, o app continua adivinhando, como hoje.

### Dinheiro
- **Conta pelo nome:** "débito Mercado Pago", "pix Nubank", "conta PicPay". O nome sai da descrição e não conta como pista de categoria ("Mercado Pago" e "Mercado Livre" não são Mercado).
- **Mesmo nome em conta e cartão** (PicPay, Nubank): débito ou pix é a conta; crédito é o cartão; sem dizer, o cartão, como hoje.
- **"pago"** no fim é paga; **"a pagar"** ou "não paguei" fica em aberto.
- **Loja e categoria:** com a categoria Roupas, "roupas Renner" vira Roupas e descrição Renner; sem ela, Compras e descrição "Roupas Renner".
- **Nome de loja ou palavra comum** (Renner, Caixa, Carrefour…) só é cartão ou conta com a forma do lado: "cartão Renner", "débito Caixa". Lista `COMUNS` em `falarPagamento.ts`.
- **"Crédito" com um nome que só existe como conta:** o cartão pergunta qual, em vez de usar outro.
- **"Compra"** com dinheiro na frase é gasto; sem ("compra leite e ovos") é a lista.
- **Faltou só a categoria:** as fichas aparecem no próprio cartão; um toque e Salvar. Parcelado fora do cartão ainda passa pelo formulário (vencimento da primeira).
- **Parcelas:** "3x de 47,50" e "3 x de 47,50"; o cartão mostra "3 de R$ 47,50 (R$ 142,50)" e **salva direto** quando não falta nada (hoje sempre pede para conferir no formulário).
- **Conta a pagar já cadastrada:** "paguei a luz" acha a conta em aberto com esse nome e o cartão propõe **Marcar como paga** (`payBill`/`payExpense`), em vez de criar outra. Com valor diferente, usa o dito. **Trocar** permite lançar como gasto novo. "Paguei a fatura do Nubank" vale igual.

### Água, remédio e hábito
| Você fala | O app faz |
|---|---|
| "Água 250" · "mais 250 de água" · "bebi 250" | + 250 ml ("água 80" e "água 89,90" seguem sendo a conta de água) |
| "Meta de água" · "meta de água feita" | completa o que falta da meta; o cartão mostra quanto (+ 750 ml) |
| "Tomei o remédio" · "remédio" | marca a dose que já é da hora e falta; se todas essas já foram, avisa (não adianta a próxima, para ninguém pular uma dose) |
| "Remédio 6:30" · "tomei o remédio às 6h30" | marca a dose mais perto das 6:30, com essa hora |
| "Tomei a losartana" | a dose desse remédio |
| "Marcar leitura" · "leitura feita" | marca o hábito de hoje (o bloco da rotina, se houver, vem junto, como na tela) |

- **Remédio sempre passa pelo cartão**, com o nome e o horário de cada dose, porque mexe no estoque. Doses da mesma hora vão juntas. Já marcado: avisa. Sem remédio cadastrado: vale o hábito de remédio, se houver; senão vira nota, com o motivo. Nome falado errado ("lozartana") também é achado.
- "Marcar" com dia ou hora ("marcar dentista sexta") continua compromisso; só marca hábito quando o nome bate com um que existe.
- Hábito ligado à Água, aos Remédios, à Dieta ou ao Sono não é marcado direto: segue o registro de lá (`healthLinked`).
- Hábito no automático: o cartão avisa que já conta como feito.
- Tudo com **Trocar** e **Desfazer**.

### Ligações
- **Jornada:** só pelo hábito e pelas ações que já existem; nada de XP novo. **Widgets e avisos:** nenhum novo; o aviso da dose ou da conta some, porque foi marcada. **Barra e subabas:** nada muda. **Design:** o cartão de hoje.
- **Código:** `src/falar.ts`, `src/falarPagamento.ts` (conta, cartão, pago), `src/falarMarcar.ts` (o que marca) e `src/VozMais.tsx` (gesto e cartão), com testes de todas as frases acima e das que já funcionavam.
- **Falta conferir no celular de verdade:** como o Chrome escreve os nomes das contas e os valores falados (aqui a fala foi simulada).

## M88. Tutorial da voz (feito, v0.376.0, 28/12)
> Pedido do Leonardo: "para novos usuários isso tenha um tutorial". **Tamanho M**, depois do M87, para já ensinar as frases novas. Prévia simples aprovada: `docs/previas/m88-tutorial-da-voz.png`.
> **Afeta:** primeira abertura (`Montagem.tsx`), botão + (`VozMais.tsx`), Como usar o app.

Antes, a primeira abertura não falava da voz: havia só o balão "Segure o + para falar" (uma vez) e o texto no guia do Início.
1. **Passo novo no tutorial da primeira abertura:** "Segure o + e fale". Explica o microfone **antes** de o navegador pedir, e dá para pular.
2. **Treinar a voz**, em 3 frases (um gasto, um compromisso, água): a pessoa segura o +, fala e vê o cartão, com o aviso **"Treino: nada é salvo"**. Só entram frases dos módulos que ela tem.
3. **Frases que eu entendo:** lista curta por assunto, com os nomes das contas, cartões e remédios da pessoa. Tocar numa frase treina com ela.
- **Onde rever:** Como usar o app, e um link no cartão da voz quando a frase vira nota por não ter sido entendida.
- **Sem microfone, sem internet ou navegador sem voz:** o treino é escrevendo.
- **Quem já usa** não recebe o tutorial sozinho; acha em Como usar o app.
- **Ligações:** sem Jornada, aviso ou widget novos.

### Como ficou (v0.376.0)
- **No tutorial da barra** é o passo 6 de 8, logo depois de "O botão +". No fim do treino a lista aparece ali mesmo, com **Continuar o tutorial**; voltar no meio fica no passo.
- **O gesto é o de verdade:** o + do treino fica no lugar do + da barra e quem ouve é o mesmo `VozHost`. Com o treino aberto (`vozHold.treino`), a frase vai para ele: nada é aberto nem salvo. Tocar sem segurar mostra a dica na tela.
- **Certo ou não** (`confere`, em `src/vozTreino.ts`): outro valor, outro lugar ou uma conta que já existe também valem. Só faltar a categoria não é erro (no uso normal, um toque no cartão resolve). Escrevendo, a correção só aparece quando a pessoa para de digitar.
- **As frases com nome** passam antes pelo leitor de verdade; a que ele não entende (conta chamada "Casa", por exemplo) dá lugar à frase comum. Quem é novo vê as frases sem nome.
- **Módulo guardado ou trancado com o PIN** não entra na lista. Só "Nota" aparece sempre, porque é onde cai o que não couber.
- **Link "Não era uma nota?"**: só quando a frase falada virou nota sem começar com "nota" ou "anotar".
- **Código:** `src/vozTreino.ts` (frases e conferência, com testes), `src/vozCartao.ts` (as linhas do cartão, saíram de `VozMais.tsx`), `src/modules/VozTreino.tsx` (as telas, carregadas só ao abrir), `src/TreinoHost.tsx` e `src/vozHold.ts` (abrir de qualquer lugar).
- **Palavra ou frase nova na voz:** atualizar também a lista e as dicas em `vozTreino.ts`.

## M89. Entrada já cadastrada (feito, v0.377.0, 29/12)
- **Frases:** "caiu o salário", "o salário caiu ontem na conta Mercado Pago", "salário recebido", "marcar salário como recebido", "recebi 3200 de salário", "recebi o décimo terceiro". Começar com **Entrada** continua criando uma nova.
- **Qual marca:** pelo nome da entrada; se nenhuma se chama assim, pela fonte. Entre as que faltam, a de data mais perto: até 31 dias atrás e, à frente, 10 dias (a que se repete) ou 31 (a avulsa).
- **Valor dito:** vale o dito, com "(era R$ …)" no cartão. Menos da metade ou mais de uma vez e meia do previsto é outra entrada: cria uma nova.
- **Já recebida** nos últimos 10 dias: avisa e vira nota, para não marcar a do mês que vem.
- **Desfazer** devolve também a previsão dos meses seguintes. Regras em `src/falarMarcar.ts` (`ouvirEntrada`), testes em `src/falarMarcar.test.ts`.

## C49. Falar no iPhone (feito, v0.392.0, 30/12)
> Leonardo: "No iPhone, a opção de acionar o comando de voz tá muito ruim, não sei porquê". Tamanho M, sem prévia. **Testado só com microfone simulado; falta o iPhone de verdade.** O que vem abaixo é do código do MyKhaos, do código aberto do Safari (WebKit) e de relatos de outros programadores.

**Do lado do iPhone (não dá para consertar daqui)**
- Relatos de a fala parar de responder no iOS 26 e 27, no Safari e no app da tela inicial, sem erro nenhum; num deles, depois de tocar um som na página ([WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436); a página não abriu daqui, situação de hoje não conferida).
- Relatos, no iOS 18, de o texto recomeçar do zero depois de uma pausa de uns 2 segundos ([fórum da Apple](https://developer.apple.com/forums/thread/762952)). São de apps comuns; o Safari usa o mesmo reconhecimento.
- A permissão do microfone é guardada por página aberta, então pode voltar a ser pedida.

**Do lado do MyKhaos (`src/VozMais.tsx`)**
| Antes | Como ficou |
|---|---|
| "Pode falar…" aparece ao segurar, antes de o microfone abrir: as primeiras palavras se perdem | "Abrindo o microfone…" até ele abrir de fato (`onaudiostart`), depois "Pode falar…" |
| O sinal de que começou é a vibração, e o iPhone não vibra por site | Sinal na tela: o microfone cresce e muda de cor |
| `onresult` troca o texto inteiro pela lista nova: "gastei 35 (pausa) no mercado" vira "no mercado" se o iPhone recomeçar | Guardar o que já foi dito quando o texto recomeça |
| Numa pausa, reabre o microfone até 5 vezes; relatos de que, no iOS 27, só a 1ª escuta funciona | No iPhone, não reabrir sozinho |
| `service-not-allowed` diz "Microfone bloqueado", mas também acontece com a fala do iPhone indisponível | Aviso próprio, citando também o Ditado (Ajustes › Geral › Teclado) |
| O iPhone não ouve e não avisa: "Não ouvi nada" e acabou | Abrir **Escreva qualquer coisa…** com o que já foi ouvido e a dica do microfone do teclado |

**Detalhes**
- Regras em `src/falaIPhone.ts` (com testes). O texto só conta como recomeçado depois de 1 segundo de pausa e quando é outro pedaço da frase; correção do que foi ouvido continua trocando o texto. Se o pedaço novo começar com a mesma palavra do antigo, conta como correção.
- O iPhone parou sozinho com o dedo no +: a tela avisa e espera soltar. O microfone não abriu e a pessoa soltou: **Cancelar · Escrever**, sem ficar preso.
- No Android e no computador muda só o sinal do microfone; a escuta segue igual.

**Teste no iPhone de verdade (Leonardo, 30/12):** ele permite o microfone, o ícone de microfone do iPhone acende no alto e nenhuma fala chega ao app. É o mesmo quadro do [WebKit 321436](https://bugs.webkit.org/show_bug.cgi?id=321436) (relatos no iOS 26.6 e 27.0). Lá, o gatilho é tocar um som na página; o MyKhaos não toca nenhum ao abrir. Sem contorno confirmado.

**Parte 2 (feita, v0.402.0, 31/12):** no iPhone, segurar o + **não tenta mais ouvir**: ao soltar, abre o **Escreva qualquer coisa…** com o teclado, para tocar no microfone dele e falar.
- Some o pedido de permissão e a espera; o balão, o tutorial e o Treinar a voz passam a ensinar o microfone do teclado no iPhone.
- O teclado abrir sozinho depende do iPhone; se não abrir, é um toque no campo.
- Android e computador não mudam. O código da parte 1 fica, desligado no iPhone por `OUVE_NO_IPHONE` (`src/falaIPhone.ts`), para religar se a Apple corrigir.
- **Não fazer:** transcrever no próprio app (baixaria um modelo grande) ou por serviço pago.

**Pelo teclado, sempre dá:** + › **Escreva qualquer coisa…** e o **microfone do teclado do iPhone**. As frases e o cartão são os mesmos, e não passa pelo reconhecimento do site.

**Ligações:** só o botão + e Treinar a voz (`modules/VozTreino.tsx`). Sem aviso, widget ou Jornada. Notas em áudio usam outro caminho (gravação) e não mudam.

## 2. Notas em áudio
- Em **Notas › + › Nota em áudio** (e pelo + segurado, sem internet): gravar, pausar, ouvir antes de salvar.
- A nota mostra o player (tocar, avançar, velocidade 1x, 1,5x, 2x), a duração e um título (você escreve ou o app sugere a data e a hora).
- **Transcrição (parte 2, revista em 27/12): só no computador**, com um botão **Transcrever** na nota, que serve também para os áudios gravados no celular (a testar antes de prometer). No celular a nota guarda só o áudio: há relatos de que o Chrome do Android não grava e reconhece a fala ao mesmo tempo (o áudio sai mudo; sem confirmação oficial), e o reconhecimento a partir de um áudio pronto (`start(audioTrack)`) não aparece como suportado lá. Para texto no celular, segurar o + e dizer "anotar…".

### Transcrever (M56.3, v0.369.0, 27/12)
- Botão **Transcrever** embaixo do áudio, só na nota (Notas, Ideias e Arquivados), **só no Chrome e no Edge do computador, versão 135 ou mais nova**. No Android o navegador só ouve o microfone, então o botão não aparece (nem em tablet).
- O áudio toca em silêncio para o reconhecimento de fala do navegador: **leva o tempo do áudio**. O texto vai surgindo; **Parar aqui** fica com o que já saiu. No fim, corrigir e **Colocar na nota**: entra no fim, sem mexer no que já estava (nas caixinhas, cada linha vira um item). O áudio continua.
- Se o reconhecimento para no meio (pausa longa ou limite dele), o áudio espera e segue do mesmo ponto. Se der erro, o texto que já saiu fica na tela. Fechar com texto pergunta antes.
- O áudio passa pelo serviço de fala do navegador (no Chrome, o do Google), como ao segurar o +. A janela avisa.
- Código: `src/transcrever.ts` (regras, com teste), `src/transcreverAudio.ts` (quem ouve), `src/modules/Transcrever.tsx` (janela), `src/motorFala.ts`.
- **Falta conferir de verdade no computador:** aqui o som chega ao reconhecimento, mas as palavras foram simuladas. O texto costuma sair com pouca pontuação.

### Como ficou (v0.362.0)
- **Um** áudio por nota e por registro do Diário; **vários**, com nome, por página de notebook (cartão **Áudios desta página**, ⋮ para mudar o nome ou tirar).
- Fechar com algo gravado e não salvo pergunta antes (✕, voltar do celular, toque fora e puxar para baixo). Enquanto pergunta, a gravação fica pausada.
- Aos 10 minutos, para sozinho e abre a conferência. A tela fica acesa enquanto grava. Se uma ligação toma o microfone, guarda o que já foi gravado.
- Nos dados, só a referência: `audios: { id, name, type, size, secs, wave }[]`, em nota, registro e página. É **sempre lista** porque o `sync.ts` só percebe exclusão de itens de lista. O arquivo segue o caminho das fotos (`files.ts`, `attachments.ts`, `cloud.ts`): apagar a nota, o registro ou o áudio apaga nos dois lugares. Não vai no arquivo de backup.
- Formato: WebM/Opus a 32 kbps (uns 2,5 MB em 10 min); no iPhone, MP4. O Chrome grava sem a duração no arquivo, então o player mede ao abrir para dar para avançar.
- Código: `src/audio.ts` (regras, com teste), `src/modules/Audio.tsx` (gravador, player, cartões), `src/useAwake.ts` (tela acesa, que saiu das práticas). Endereço do gravador: `#/arquivo/audio`.
- **Falta conferir no celular de verdade:** o microfone, a gravação com a tela bloqueada e a subida para o Drive (aqui foi testado com microfone simulado).
- **Onde ficam os áudios:** no aparelho, como as fotos do Diário, e vão para o **Google Drive** pela sincronização (N9). Limite de 10 minutos por nota, para não pesar.
- Também dá para gravar áudio **no Diário** (desabafo do dia) e **numa página de notebook** (explicar com as próprias palavras).

## Já funciona hoje, sem construir nada
O microfone do teclado do Google (🎤 no teclado) já escreve por voz em qualquer campo do app: nota, diário, descrição de despesa.

## Privacidade
- O app só ouve enquanto você segura o + ou o botão de gravar. Nunca em segundo plano.
- O navegador pede a permissão do microfone na primeira vez.
- O reconhecimento de fala do navegador envia o áudio para o serviço do Google para virar texto (como o teclado). Os áudios das notas ficam só no aparelho e no seu Drive.

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| ~~M56.1~~ feito (v0.362.0) | Notas em áudio: gravar, ouvir, guardar no aparelho e no Drive, no Diário e nos notebooks | M |
| ~~M56.2~~ feito (v0.290.0) | Comandos por voz no + com o cartão "o que entendi" (despesa, receita, tarefa, compromisso, água, lista, nota) | M |
| ~~M56.3~~ feito (v0.369.0) | Comandos das Rotinas e das práticas, transcrição das notas em áudio | M |
