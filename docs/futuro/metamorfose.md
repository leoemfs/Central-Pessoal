# Metamorfose (N13): evento anual de transformação pessoal

> Situação: **construindo**. Pacote **1a feito na v0.204.0** (dados, abertura automática, convite no sino e no Início, chave Eventos especiais, casa do evento com histórico). Pacote **1b feito na v0.205.0** (entrevista e diagnóstico). Pacote **2a feito na v0.206.0** (proposta e aceite). Pacote **2b feito na v0.207.0** (compromisso assinado, edição ativa, barra Histórico · Metamorfose · Compromisso). Pacote **2c feito na v0.208.0** (N10.2 objetivos grandes; os objetivos da proposta viram objetivos grandes). Tamanho **G**, em pacotes (projeto, como o Enxuto).

## Conceito
"Não se trata de começar de novo. Trata-se de decidir o que você deseja se tornar e construir, aos poucos, o caminho até lá."

- **Evento especial**, esporádico, fora do comum do app (como um evento de jogo). Opcional, só com aceite.
- Não é curso, desafio de produtividade nem competição: é um **compromisso da pessoa com ela mesma**.
- Primeira edição: **planejamento anual**. Abre em dezembro (ex.: dez/2026 → Metamorfose 2027) e acompanha o ano todo.
- **Nome:** Metamorfose. "Ciclos" foi descartado porque já existe em Estudos (ciclos de estudo); "Temporada" fica reservada para a Jornada (temporadas depois da campanha).

## Princípios (valem para tudo)
1. **Estrutura fixa, conteúdo de cada pessoa:** convite → entrevista → proposta → compromisso → acompanhamento → encerramento; o que entra em cada parte vem da entrevista e do histórico.
2. **Sem IA:** a personalização é feita por **regras**, como no Você (`profile.ts`), sempre dizendo o porquê.
3. **Não sobrecarregar (sustentabilidade):** a Metamorfose não aumenta a carga sozinha. Não cria hábito sem olhar a rotina atual, não transforma tudo em meta, não pune dia improdutivo, permite reduzir, pausar e abandonar. Continuidade antes de intensidade. Se já há muitos hábitos, a proposta **começa sugerindo pausar ou abandonar**.
4. **Não duplicar:** a Metamorfose conduz e decide; cada coisa mora no módulo dela (hábito no Núcleo, caixinha em Finanças, ciclo em Estudos, água e sono na Saúde, rotina em Rotinas, metas em Objetivos). Ela guarda só as respostas, o compromisso, as ligações e a "foto" do ano.
5. **Mudar de objetivo não é fracassar.** O compromisso pode ser revisto.
6. **Funciona com a Jornada desligada.** Pet, chefe e missões aparecem só para quem usa a Jornada.

## Partes
### 1. Convite (dezembro)
- Abre sozinho pela data (regra pura, sem mexer no código a cada ano): **de 1º/12 a 31/01**, convite para o ano seguinte. Também dá para começar fora de época pelo ⋮.
- Aparece como **aviso no sino** e **cartão especial no Início** (regra E69), com contagem regressiva ("fecha em 21 dias").
- Rascunho do Leonardo: selo "Evento especial", "METAMORFOSE 2027", imagem de borboleta saindo do casulo, "Um novo ano. Novas possibilidades. Uma nova versão de você.", botões **Iniciar minha Metamorfose** e **Agora não**.
- Recomendações: texto enxuto ("Pronto para a sua Metamorfose 2027?"); "Agora não" **adia** alguns dias; "Não participar este ano" fica no ⋮. **A foto da referência tem crédito de outro site e não pode ir para o app**: usar imagem própria (pixel art da borboleta, gerada para nós ou de licença livre).
- Visual próprio: tela cheia, sem a barra de baixo, fundo escuro com brilho verde, entrada animada, apresentação mais editorial.

### 2. Entrevista: conhecer antes de propor
- Primeiro mostra **"o que a Central já sabe de você"**, tirado dos dados: Diário (sentimentos, acontecimentos), hábitos (constância, abandonos), tarefas e Agenda (pendências, disponibilidade), Finanças, Corpo, Estudos, **Saúde (sono e água)**, **Rotinas**, Você (entrevista, Conte sobre você, Sua história em `ficha.ts`) e Metamorfoses anteriores.
- Depois pergunta **só o que falta** (uma pergunta por tela, como em Conte sobre você): o que mais gostaria de mudar, o que consome sua energia, o que está negligenciando, quanto tempo tem para você, mudanças pequenas ou projetos estruturados, o que tentou várias vezes e não manteve.
- Inclui a **retrospectiva** do ano que termina (conquistas, o que não saiu como planejado, o que aprendeu, o que quer deixar para trás) e a **organização** (pendências abertas com atalho para o registro original: resolver, adiar ou deixar ir).
- Resultado: **diagnóstico de contexto** (não clínico) que alimenta a proposta.

### 3. Proposta: a programação inicial
- "Sua Metamorfose 2027": poucos **objetivos principais**, **1 a 3 hábitos pequenos**, **tarefas semanais e/ou diárias**, **lembretes** em horários adequados e as revisões. Uma direção de por onde começar, sem pressão.
- **Base fixa: sono · água · rotina** (pedido de 10/12). Antes de qualquer objetivo a proposta confere esses três: sono ruim vira prioridade e a proposta acrescenta menos; água entra como meta da Saúde (já existe); a rotina ganha um **modelo de dia da Metamorfose** em Rotinas, com os hábitos encaixados no tempo livre. Sono e água **não contam como carga extra**.
- **Regra de carga:** limite calculado pelo tempo livre informado, pela intensidade e pelo que já está ativo.
- Tudo pode ser editado, trocado ou recusado antes do aceite definitivo.
- **Hábitos e ciclos atuais:** para cada um, **Manter · Pausar · Integrar** (integrar = entra na Metamorfose). Pausar e arquivar hábito já existem (`habits.ts`); pausar ciclo de estudo precisa ser conferido.
- Objetivos grandes usam o **N10.2** (Objetivos, v0.208.0): nome, prazo, prioridade, critério de conclusão, observações e metas ligadas de qualquer módulo. Faz o papel de "projeto". O campo opcional "faz parte de" nas tarefas da Agenda ficou **para depois** (decidido em 11/12; caixa de entrada da Central).

### 4. Compromisso
- Texto assinado (nome e data), exemplo:
  > "Eu reconheço que minha evolução não será linear. Comprometo-me a dedicar atenção ao meu desenvolvimento, respeitar meus limites, rever minhas escolhas e continuar construindo aquilo que considero importante. Não preciso fazer tudo. Preciso reconhecer o que realmente importa."
- Não vira cobrança. Pode ser revisto.

### 5. Acompanhamento e revisões
| Quando | O quê |
|---|---|
| Semanal | Na **Revisão semanal que já existe** (um bloco da Metamorfose, não uma segunda revisão): o que deu certo, o que não funcionou, o que está pesando, ajustar ou **abandonar hábitos**; sono e água da semana; Diário incluso sem obrigar a escrever todo dia |
| A cada 3 meses | Relembra o compromisso (aviso no sino); objetivos ainda fazem sentido? rotina sustentável? |
| 6 meses | Revisão mais profunda: rever prioridades, abandonar o que perdeu sentido, novos rumos |
| 1 ano | Encerramento: retrospectiva completa, intenção × realidade, evolução registrada e convite para a próxima |

### 6. Jornada do evento (só com a Jornada ligada)
- **Pet borboleta**, exclusivo do evento: **ovo → lagarta → casulo → borboleta**, uma fase por etapa. Acompanha a **presença** (revisões feitas, Diário, sono), não a produtividade; reage às missões; na pausa descansa, nunca fica triste. **Segue a pixel art moderna (N2.19, `pixel-art-nova/padrao-visual.md`):** paleta de 4 tons com sombras para roxo/azul e luzes para amarelo, contorno de fora `#141020`, contorno interno colorido, luz de cima-esquerda, escala dos pets pequenos pela base do gatinho (38×34). A imagem do lobinho verde (10/12) foi **só referência de estilo**.
- **Chefe** exclusivo: o grande desafio que a pessoa escolhe superar (símbolo, não inimigo de acumular tarefas). Confrontos nas revisões de 3 e 6 meses e final em dezembro. Usa a estrutura de chefes da campanha (`jornada/campaign.ts`).
- **Missões** do evento, além das do dia e da semana (`jornada/missions.ts`): construção (criar um hábito), organização (resolver pendência), reflexão (Diário), evolução (concluir objetivo), manutenção (preservar uma conquista). **Algumas premiam fazer menos** (abandonar um compromisso desnecessário conclui a missão).
- Ideia: **item raro do ano**, só conseguido no evento.

## Chave "Eventos especiais" (pedido de 10/12)
- Em **Configurações › Ajustes dos módulos**, logo abaixo do **Modo Jornada** (mesmo tipo de ajuste: liga ou desliga uma experiência do app). Ligada por padrão.
- Embaixo dela, a lista de eventos (hoje só **Metamorfose · anual · abre em 1º de dezembro**), para ajustes de cada um no futuro.
- **Desligada:** o convite não aparece no Início nem no sino; uma Metamorfose em andamento e o histórico continuam no menu, só para consulta.
- Entra na busca de ajustes (`SETTING_ITEMS` em `src/settingsPages.ts`) com as palavras "eventos", "metamorfose", "convite". Campo novo em `settings` com padrão em `normalize()`.

## Prévia
Simples (imagens paradas, 10/12): https://claude.ai/artifact/BoJrexXtCQfBg6GP9Jt9ab. 7 telas: convite no Início, abertura com as 4 fases, Conhecer você, Proposta, Compromisso, Durante o ano e Configurações.

## Pixel art (prévia de 10/12, aprovada pelo Leonardo)
Folha: `docs/futuro/pixel-art-nova/metamorfose/folha.png`; desenhos (PNG e JSON de grade) e o script `metamorfose.py` na mesma pasta, com o pincel `pp.py` do padrão Hi-Bit (N2.19). Peças: **ovo** 22×26, **lagarta** 44×24, **casulo** 22×38, **borboleta** 46×38 e **borboleta descansando** (olhos fechados), **chefe "O Excesso"** 60×58 (pilha de papéis e relógio), **item raro "Asa de 2027"** 32×32 (moldura Mística), **4 selos** 48×48 e **cena do convite** 160×90 (galho com casulos e a borboleta saindo; substitui a foto da referência).

## Ligações (regra de 10/12)
- **Jornada:** pet borboleta, chefe e missões do evento; XP como hoje; item raro do ano. Só com a Jornada ligada.
- **Widgets:** cartão do convite (dezembro) e, durante o ano, cartão com a fase do pet e a próxima parada.
- **Avisos e notificações:** convite; revisão da semana; lembrete do compromisso (3 meses); revisão de 6 meses; encerramento.
- **Barra e subabas:** Histórico · **Metamorfose** · Compromisso (prévia, tela "Durante o ano"). Entrevista, proposta e compromisso em tela cheia, sem barra.
- **Outros módulos:** ver "Afeta" (lê e cria pelos módulos de origem, sem duplicar).
- **Design:** prévia simples aprovada em 10/12.

## Dados
- `Metamorfose.proposal` (2a): hábitos novos, escolhas (id → manter/pausar/integrar), objetivos, o que o aceite criou e a data do aceite; `null` em dados antigos.
- Lista nova `metamorfoses` em `AppData` (padrão `[]` em `normalize()`); backup e sincronização funcionam sozinhos (itens com `id`).
- Cada edição é um registro próprio, nunca sobrescrito: tipo (ano) e período (2027), situação (convidado, adiado, recusado, em andamento, ativa, encerrada), datas, intensidade, respostas da entrevista, **foto congelada dos números do ano**, intenções, ligações com objetivos/hábitos/ciclos, compromisso (texto, assinatura, revisões), registro das mudanças importantes, estado do pet e do chefe.

## Decisões
- **Tomadas (10/12):** nome Metamorfose; pet é a borboleta (lobinho só referência); sono, água e rotinas são essenciais e entram na base; pausar/incluir hábitos e ciclos atuais ao aceitar; revisões semanal, trimestral (compromisso), semestral e anual.
- **Confirmadas (10/12, "pode começar"):** **Eventos é atalho na gaveta** (como Você e Guardados; aparece com a chave ligada ou com alguma edição guardada), não módulo fixo; começar **só anual**, com dados prontos para semestral depois; **3 níveis de intensidade** (Leve · Equilibrada · Intensa), **Leve como padrão**.
- **Confirmadas (12/12, pacote 4):** a fase do pet muda pelos marcos (ovo ao assinar (desde a v0.286.0, com o primeiro passo feito), lagarta aos 3 meses, casulo aos 6, borboleta aos 9; nunca volta); a presença (revisão, Diário, sono nos últimos 7 dias) muda só o jeito: ativo ou descansando.
- **Confirmadas (13/12, pacote 6):** o avanço vira dano pela **média das metas ligadas** aos objetivos grandes da edição; vence com **25% / 50% / 75%** (3 meses, 6 meses, dezembro); prêmio XP + ouro por confronto e o item raro **Asa de 2027** no final.
- **Confirmadas (14/12, pacote 7):** o encerramento abre em **1º/12** (junto com o confronto final do chefe e o convite da próxima), aviso no sino até 31/01; sem prévia nova (segue o visual da entrevista).
- **Confirmadas (13/12, pacote 5):** as missões do evento dão **XP como as de hoje** (20 XP · 10 ouro cada); o **chefe (pacote 6) fica ligado aos objetivos grandes reais** (o avanço neles é o que vence o chefe nas revisões de 3, 6 meses e dezembro).

## Divisão em pacotes (proposta)
| Pacote | O que entra | Tam. |
|---|---|---|
| Prévia | convite, entrevista, proposta, compromisso (simples ou navegável, a escolher) | P |
| 1a | ~~Base: dados, abertura automática, convite (sino e Início), chave, casa do evento e histórico~~ (**v0.204.0**). Código: `src/metamorfose.ts` (regras), `src/modules/Metamorfose.tsx` (cartão e tela `#/eventos`) | M/G |
| 1b | ~~Entrevista e diagnóstico ("o que a Central já sabe", perguntas só do que falta, retrospectiva e organização)~~ (**v0.205.0**). Código: `src/metaEntrevista.ts` (regras), `src/modules/MetaEntrevista.tsx` (telas). Perguntas que os dados já respondem saem: tempo livre (entrevista do Você feita), o que mudar (áreas do Você), estilo ("metas pequenas" no Conte sobre você). Pendências = tarefas atrasadas ou sem prazo há mais de 60 dias | M |
| 2a | ~~Proposta: regra de carga, base sono/água/rotina, Leve · Equilibrada · Intensa, Manter · Pausar · Integrar, hábitos pequenos, objetivos (texto) e aceite~~ (**v0.206.0**). Código: `src/metaProposta.ts` (regras), `src/modules/MetaProposta.tsx` (tela). Carga = hábitos e ciclos que seguem + hábitos novos (sono e água fora); limite Leve 3 · Equilibrada 5 · Intensa 7, −2 com até 15 min livres, −1 com até 30 min, +1 com 2 h, −1 com sono ruim, mínimo 1. Ciclo de estudo ganhou `pausedAt` (Pausar ciclo em Estudos; pausado sai do cronograma). Aceite: hábitos no Núcleo, pausas, modelo "Dia da Metamorfose" em Rotinas nos dias sem modelo | M/G |
| 2b | ~~Compromisso assinado (nome e data, rever), edição vira "ativa", barra Histórico · Metamorfose · Compromisso~~ (**v0.207.0**). Código: `signCommitment`/`eventBarOn` em `src/metamorfose.ts`, telas em `src/modules/MetaCompromisso.tsx`; a barra só aparece com edição ativa (`App.tsx`) | M |
| 2c | ~~N10.2 objetivos grandes; os objetivos da proposta viram objetivos grandes~~ (**v0.208.0**). Código: `src/grandes.ts` (`withMetaGoals`, chamado no aceite e no `normalize()`), tela em `src/modules/Objetivos.tsx` | M |
| 3 | ~~Acompanhamento: bloco na Revisão semanal, avisos de 3 e 6 meses~~ (**v0.209.0**). Código: `src/metaAcompanhamento.ts` (regras: `activeEdition`, `metaHabits`, `metaWeek`, `marks`, `markFor`), bloco em `src/modules/Revisao.tsx`, aviso em `src/notices.ts`. Decidido em 12/12: o bloco só aparece com a edição **Ativa**; sem prévia nova. Marcos aos 3, 6 e 9 meses de 1º/01 (ou da assinatura, se depois), 14 dias no sino; "Deixar ir" arquiva o hábito (com Desfazer); "O que está pesando?" entra na reflexão | M |
| 4 | ~~Pet borboleta (pixel art moderna)~~ (**v0.210.0**). Código: `src/metaPet.ts` (regras: `metaPet`, `phaseOn`, `petLine`), cartão `src/modules/MetaPet.tsx` na aba principal da Jornada (depois da Campanha); imagens em `src/assets/meta-pet-*.png`. Só com edição Ativa e Eventos especiais ligados; tocar abre `#/eventos` | M |
| 5 | ~~Missões do evento~~ (**v0.215.0**). Código: `src/metaMissoes.ts` (regras: `metaMissions`, `metaMissionsOf`, `metaMonths`, `metaMissionsXp`), cartão `MetaMissionsCard` em `src/modules/JornadaMissoes.tsx` (Jornada, depois das Missões da semana), XP em `src/journey.ts` (fonte "Missões da Metamorfose"). 5 missões **por mês**, do mês do começo da contagem a dezembro: Construção (hábito da Metamorfose em 12 dias), Organização (pendência antiga resolvida **ou** hábito arquivado/pausado: premia fazer menos), Reflexão (Diário em 4 dias, sem revisões), Evolução (objetivo grande concluído), Manutenção (sono anotado ou água batida em 20 dias). 20 XP · 10 ouro cada, somando os meses de toda edição assinada. Só com Jornada, edição Ativa e Eventos especiais ligados | M |
| 6 | ~~Chefe do evento "O Excesso"~~ (**v0.216.0**). Código: `src/metaChefe.ts` (regras: `metaBoss`, `fightWindows`, `fightBoss`, `metaBossXp`, `metaWings`), cartão `src/modules/MetaChefe.tsx` na Jornada (depois do pet), imagens `src/assets/meta-chefe-excesso.png` e `meta-asa.png`, confrontos guardados em `Metamorfose.bossFights` (padrão `[]` no `normalize()`). Vida = 100 − avanço médio dos objetivos grandes da edição (`source` = `metamorfose:<id>`). Confrontos: 3 meses (25%, 60 XP · 30 ouro), 6 meses (50%, 100 XP · 50 ouro) e final de 1º/12 a 31/12 (75%, 150 XP · 75 ouro + **Asa de AAAA**); cada um aberto até o próximo, botão Enfrentar, pode repetir; passou sem vencer = "escapou", nada se perde. Edição assinada tarde: confronto que cairia em dezembro não acontece. A Asa é **lembrança do ano no cartão** (não é equipamento vestível) | M |
| 7 | ~~Encerramento anual~~ (**v0.220.0**). Código: `src/metaEncerramento.ts` (regras: `closingEdition`, `closingNotice`, `retrospective`, `closeEdition`, `finalFightOpen`), tela `src/modules/MetaEncerramento.tsx` (cartão na casa do evento e tela cheia; edição encerrada abre só para ler pelo Histórico), aviso em `src/notices.ts`, campo `Metamorfose.closing` (padrão `null` no `normalize()`). Abre em **1º/12** do ano da edição (com o confronto final e o convite da próxima); aviso no sino até 31/01; depois disso, ainda dá para encerrar pela casa. Retrospectiva: números do ano (do começo da contagem a 31/12), intenção × realidade e evolução registrada; "O que levo deste ano" opcional. Encerrar congela tudo (nunca recalcula nem sobrescreve); com o confronto final ainda aberto, a tela avisa que encerrar fecha o chefe | M |

Para valer já em 2027, bastam a prévia e os pacotes 1 e 2 até janeiro; o resto chega ao longo do ano.

## Depois dos 7 pacotes
- **N13.1 Desafios da Metamorfose** (**v0.221.0**, decidido em 15/12: na Proposta e no desafio do mês, sem prévia). Código: `src/metaDesafios.ts` (banco `AppData.metaChallenges`, padrão = 25 sugestões no `normalize()`; `MetaProposal.quits`/`once`; `Metamorfose.monthly`), telas `src/modules/MetaDesafios.tsx`. Banco de desafios editável (25 ideias do print do Leonardo como ponto de partida), cada um "todo dia" (hábito) ou "uma vez" (tarefa), em grupos; a Proposta sugere a partir dele sem passar da carga. Ver a Central.
- **N13.2 "Uma nova versão de mim"** (15/12, ideia do Leonardo): Metamorfose como ação prática que reengaja: quem eu quero ser (frases "Eu sou alguém que…"), o que se perdeu no tempo (Retomar menor · Deixar ir), o que quero encarar (metas + desafios), primeiro passo hoje (o ovo nasce com ele), tentar de novo sem culpa (retomadas contam) e carta para a nova versão (lida no encerramento). Ver a Central.
  - **Decidido em 15/12 (pacote A):** a "Nova versão de mim" é um **passo próprio** na casa do evento: Convite → **Nova versão de mim** (Quem eu quero ser + carta; O que se perdeu no tempo, com Retomar menor · Deixar ir) → Entrevista → Proposta → Compromisso → **Primeiro passo hoje** (ação de até 5 min por escolha; o ovo do pet só nasce com o primeiro passo feito). **Edição já começada ou Ativa:** cartão **opcional** "Nova versão de mim" na casa, para fazer quando quiser; o pet que já existe não volta a ser ovo. Cada edição guarda o seu registro, nunca sobrescrito. **Feito na v0.286.0 (22/12).** Código: `src/metaVersao.ts` (regras: `lostItems`, `smallerHabit`, `finishSelf`, `firstSteps`, `toggleStep`, `hatched`), telas `src/modules/MetaVersao.tsx`, campos `Metamorfose.self` e `Metamorfose.firstSteps` (padrão `null` no `normalize()`; `null` = pet já nascido). Retomar menor: hábito com metade da quantidade ou do número do nome, ou menos dias (o tempo arquivado vira pausa); ciclo religado; caixinha com meio plano (ou R$ 10 por semana); meta com mais 3 meses; tarefa para 7 dias. Deixar ir: hábito arquivado, ciclo pausado, caixinha sem meta (o dinheiro fica), meta e tarefa saem. A carta só fica guardada e editável; a leitura no encerramento é do **pacote B**.
  - **Pacote B, feito na v0.287.0 (22/12).** Código: `src/metaAno.ts` (`stoppedHabits`, `restartSmaller`, `undoRestart`, `comebacks`, `phraseVotes`, `toggleVote`), tela `src/modules/MetaAno.tsx`, campos `Metamorfose.restarts` (`[]`) e `Metamorfose.votes` (`{}`, só os marcados à mão). Vale com a edição **Ativa** e sem pausa.
    - **Recomeçar menor:** hábito ativo com 7 dias ou mais e 3 dias da rotina sem marcar (fora: pausado, no automático, de abandonar, água e remédios); no máximo 3 cartões, o parado há menos tempo primeiro. Usa a mesma versão menor do pacote A e dá novo prazo. Sem aviso no sino, para não virar cobrança.
    - **Retomadas:** o que retomou no começo + Recomeçar menor + voltas naturais depois de uma parada, desde a assinatura; a mesma parada conta uma vez.
    - **Votos:** um por dia e por frase, desde a assinatura. Frase pronta lê os módulos (`SOURCES`); frase escrita pela pessoa conta só o toque. Limite conhecido: Pessoas guarda os últimos 30 dias de "Vi hoje" e "Falei hoje" de cada pessoa, então a frase da família conta no máximo isso por pessoa.
    - **Carta:** abre o encerramento, antes da retrospectiva, e fica no fim dela depois de encerrar. Retomadas e votos entram na "Evolução registrada" e são congelados.

## Afeta
Novo módulo (`App.tsx`, `moduleBar.ts`, menu, guia "Como usar"), Início (cartão), sino (`notices.ts`), Objetivos (N10.2), Núcleo (hábitos, Rotinas), Saúde (sono e água), Estudos (ciclos), Agenda (tarefas), Diário, Finanças, Você (entrevista, `ficha.ts`), Revisão semanal, Jornada (pet, chefe, missões), `types.ts`/`data.ts` (`normalize()`).
