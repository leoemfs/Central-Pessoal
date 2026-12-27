# Você (perfil e sugestões)

> **Status: IMPLEMENTADO na v0.12** (entrevista, página Você e sugestões). Diferenças em relação a este texto:
> - as sugestões de **caixinha** chegaram na v0.13 ("Criar caixinha" cria a caixinha em Finanças com o plano de R$ 100 por semana);
> - sugestões de Agenda criam os próximos compromissos (a Agenda ainda não tem repetição); as rotinas semanais, como "Revisar os gastos todo domingo", viram hábitos;
> - "Mostrar de novo as dispensadas" fica no fim da lista de sugestões, em Você, e não em Configurações.
> - código: `src/profile.ts` (regras, com testes em `profile.test.ts`) e `src/modules/Voce.tsx` (telas).

Uma página onde a pessoa conta quem é, o que quer e o que atrapalha. O app usa essas respostas para **sugerir hábitos, trocas de hábito, práticas, compromissos na Agenda e caixinhas**. Funciona **sem a Jornada**. Com a Jornada ligada, a entrevista da Mestra Lume já começa com estas respostas (ver `modulo-rpg.md`, Anexo D).

## Primeira abertura: a entrevista
Na primeira vez que o app abre, aparece **"Vamos nos conhecer?"**: 7 perguntas rápidas (uns 2 minutos), uma por tela.
- **Dois caminhos, os dois valem:**
  - **"Pular e usar o app":** para quem quer só o prático. O app funciona inteiro, sem perfil, e não insiste;
  - **"Começar":** para quem quer se engajar. Quanto mais a pessoa conta, melhores as sugestões.
- **As 7 perguntas:**
  1. nome e horários de acordar e dormir;
  2. dia a dia e tempo livre por dia;
  3. o que quer melhorar, em ordem de prioridade;
  4. uma meta para os próximos meses e uma para daqui a um ano ou mais, com exemplos de um toque;
  5. dinheiro: como está hoje e se quer juntar para algo (e quanto, opcional);
  6. hábitos que quer largar ("sem julgamento");
  7. limitações e preferências.
- **Cada pergunta tem "Pular"**, e o topo tem "Voltar", a barra de progresso e **"Terminar depois"**, que guarda o que já foi respondido.
- **No fim:** "Pronto, Ana!", quantas sugestões o app preparou e as 3 principais. Nada é adicionado sem a pessoa tocar.
- **Quem pulou ou parou no meio** vê no Início o cartão **"Conte um pouco sobre você"**, com o anel de % e "Responder agora" (ou "Continuar", com quantas perguntas faltam). "Agora não" esconde o cartão por 7 dias. Depois de 2 dispensas, ele só volta pela página Você.
- **Em Você,** o botão "Responder a entrevista", "Continuar a entrevista" ou "Refazer a entrevista" abre as mesmas perguntas, já preenchidas.
- **Quem já usa o app** (atualização) não vê a entrevista na abertura, só o cartão no Início.

## Onde fica
- **Mais › Você**, e também pelo botão redondo com a inicial no topo de todas as telas.
- **Início › "Para você":** as 2 sugestões mais importantes, com o botão "Ver todas".
- **Núcleo › Rotina › "Sugeridos para você":** só as sugestões de hábito.
- **Indicador de perfil completo** (anel com %): incentiva a preencher, mas nada é obrigatório. Conta 9 partes: nome, dia a dia, áreas, metas curtas, metas longas, dinheiro, hábitos a largar, limitações e preferências.

## O que a pessoa preenche
| Seção | Campos | Tipo |
|---|---|---|
| Sobre você | Como quer ser chamada(o); horário em que acorda e em que dorme | texto, hora |
| Meu dia a dia | Trabalho sentado, Trabalho em pé, Estudo, Cuido de alguém, Trabalho à noite | vários |
| Tempo livre por dia | 10 min, 20 min, 30 min, 1 hora | um |
| Prefiro | Ao ar livre, Em casa, Sozinho, Em grupo | vários |
| O que quero melhorar | Corpo e saúde, Rotina e organização, Mente e estudo, Dinheiro, Largar hábitos, Bem-estar e calma. **A ordem do toque é a prioridade** (1, 2, 3…) | vários, ordenado |
| Metas de curto prazo | até 3 meses: texto + prazo opcional | lista |
| Metas de longo prazo | 1 ano ou mais: texto + prazo opcional | lista |
| Dinheiro | Como está hoje: Contas atrasando, Gasto mais do que devia, Não sei quanto entra e sai, Está sob controle. Quero juntar para: Viagem, Reserva de emergência, Casa, Carro, Estudo, Nada agora. Quanto, mais ou menos (opcional) | um, um, valor |
| Hábitos que quero largar | Redes sociais à noite, Doce, Cigarro, Refrigerante, Procrastinar, Roer unha (+ "Outro", escrito) | vários |
| Limitações e cuidados | Dor no joelho, Dor nas costas, Pouco tempo, Ansiedade, Sono ruim, Sem academia perto, Orçamento apertado | vários |
| Algo mais | observações livres (ex.: "tenho dois filhos pequenos") | texto |

## Motor de sugestões
- **Regras fixas, sem internet e sem IA.** Cada regra lê o perfil e, se combinar, gera uma sugestão.
- **Toda sugestão diz o porquê,** citando o que a pessoa contou: "Você marcou **dor nas costas**. A sequência Lombar tem 6 minutos e é leve."
- **Cada sugestão tem um tipo** (Hábito, Prática, Ritual, Troca, Abandonar, Agenda, Finanças, Dica) e **uma ação de um toque:**
  - "Adicionar ao Núcleo" cria o hábito já com dias e horário;
  - "Pôr na Agenda" cria os compromissos;
  - "Criar caixinha" cria a caixinha com a meta (ver `caixinhas.md`);
  - "Anotado", para as dicas.
- **"Agora não"** esconde a sugestão para sempre. No fim da lista, "Mostrar de novo as dispensadas" traz todas de volta.
- **Não repete:** some quando o hábito já existe, quando os compromissos já estão na Agenda ou quando a caixinha já foi criada.
- **Ordem:** pela prioridade das áreas escolhidas; depois, pela ordem padrão.
- **Pouco tempo livre** (10 min ou "Pouco tempo") encurta as sugestões: meditar 3 min, treino de 10 min.

### Regras da primeira versão
| Se o perfil tem… | Sugestão |
|---|---|
| Trabalho sentado | Alongar pescoço e ombros às 15h (seg a sex), ligado ao alongamento "Pescoço e ombros" |
| Dor nas costas | Alongamento da lombar 3× por semana, ligado ao alongamento "Lombar" |
| Ansiedade | Respiração 4-7-8 vinte minutos antes de dormir |
| Sono ruim | Desligar as telas 30 min antes de dormir |
| Corpo + dor no joelho | Bike ou natação 3× por semana |
| Corpo + sem academia ou prefere casa | Treino em casa 3× por semana |
| Corpo (demais casos) | Academia 3× por semana com as fichas A, B e C |
| Meta com "correr" ou "5 km" | Agendar 3 corridas leves na semana (ou caminhadas rápidas, se tiver dor no joelho) |
| Bem-estar, sem hábito de meditar | Meditar 5 min ao acordar |
| Bem-estar | Três coisas boas do dia, à noite (vai para o Diário) |
| Mente, sem hábito de ler | Ler 10 min antes de dormir |
| Rotina | Planejar o dia em 5 min no horário em que acorda |
| Dinheiro + meta com "R$", "juntar", "guardar" ou "viagem" | Criar a caixinha da meta. O valor sai do texto ("R$ 3.000", "R$ 10 mil") |
| Dinheiro + orçamento apertado, ou "Gasto mais do que devia" | Revisar os gastos todo domingo (Agenda) |
| "Contas atrasando" | Conferir as contas do mês todo dia 1º (Agenda) |
| "Não sei quanto entra e sai" | Anotar os gastos do dia, por 2 semanas (hábito) |
| "Quero juntar para…" | Criar a caixinha (ex.: "Reserva de emergência"). Com o valor, diz o prazo: "guardando R$ 100 por semana, você chega a R$ 6.000 em uns 14 meses" |
| Largar redes sociais à noite | Celular fora do quarto às 22h30; trocar o scroll por 10 min de leitura |
| Largar doce | Fruta depois do almoço |
| Largar cigarro | Respirar 1 minuto quando der vontade (ligado à respiração) |
| Largar refrigerante | Garrafa de água por perto (hábito "Beber 2 L de água", com quantidade) |
| Largar procrastinação | Primeira tarefa do dia antes de abrir o celular |
| Largar roer unha | Bolinha antiestresse por perto |
| Pouco tempo | Dica: comece por um hábito só |
| Cuido de alguém | Bloquear 15 min só seus por dia (Agenda) |

Novas regras entram como dados (uma lista), sem mudar as telas.

## Privacidade
- Tudo fica **só no aparelho**, como o resto do app, e entra no backup.
- O perfil nunca é enviado para lugar nenhum. A página diz isso logo no topo.
- Limitações de saúde servem só para **evitar sugestões ruins** (ex.: corrida com dor no joelho). O app não diagnostica nada.

## Com a Jornada
- A entrevista da Mestra Lume abre **já preenchida** com as áreas, as prioridades, o hábito a largar e o horário. A pessoa só confirma ou ajusta.
- O que mudar na entrevista também muda em Você (é o mesmo dado).
- Metas de curto prazo podem virar objetivos da campanha; metas de longo prazo aparecem no mapa como o "destino final".

## Dados
```ts
interface Profile {
  name: string;
  wake: string;                // "06:30"
  sleep: string;               // "23:00"
  day: string[];               // 'sentado' | 'empe' | 'estudo' | 'cuido' | 'noite'
  free: 10 | 20 | 30 | 60;
  likes: string[];             // 'fora' | 'casa' | 'sozinho' | 'grupo'
  areas: string[];             // em ordem de prioridade
  shortGoals: Goal[];
  longGoals: Goal[];
  quits: string[];             // chaves fixas ou texto livre
  limits: string[];
  notes: string;
  money: { challenge: '' | 'atraso' | 'gasto' | 'naosei' | 'ok'; saveFor: string; amount: number | null };
  onboarding: { state: 'novo' | 'pulou' | 'feito'; step: number; askHiddenUntil: string | null; askDismissals: number };
  dismissed: string[];         // ids de sugestões dispensadas
  updatedAt: string;
}
interface Goal { id: string; text: string; when: string; doneAt: string | null; }
```
- Fica em `AppData.profile`, criado vazio na migração. Quem já usa o app entra com `onboarding.state = 'pulou'`, para não ver a entrevista de surpresa.
- O motor é uma função pura `suggestions(profile, data)`, testada como o resto da lógica.
- Hábitos criados por sugestão guardam `link` (ex.: `alongamento:lombar`), usado pelo Núcleo para marcar o hábito sozinho quando a prática termina (ver `nucleo-mente-corpo.md`).

## Conte sobre você (M61, feito na v0.195.0)
> **Desde a v0.352.0 (M53.0):** mais duas partes, **Meu ritmo** e **Corpo e descanso**, e a tela **O que o app sabe sobre você** (`#/voce/sabe`). Detalhe em [`inteligencia.md`](inteligencia.md), "Você ampliado". Desde a v0.353.0 (M53.1), **O app percebeu** tem 5 grupos, com chaves em Configurações › Inteligência.
> **Como ficou:** tela `#/voce/conte` (partes em cartões) e perguntas em tela cheia (`src/modules/VoceConte.tsx`). Dados em `profile.about` (`checks` com uma linha por dia, `notes`, `routine`, `enjoys`, `wishes`, `works`, `story`), com padrão em `normalizeAbout`. No estresse, 5 = muito (laranja a partir de 4); nos outros, laranja em 1 e 2. Sono da Saúde: média das noites de 2 semanas vira nota (7h30+ = 5, 7h = 4, 6h = 3, 5h = 2). Regras novas: sono ≤ 2 → Desligar as telas (cita as telas à noite se a rotina disser); estresse ≥ 4 → Respiração de 2 min no almoço (com caminhada, se gosta de caminhar); energia ≤ 2 → Caminhar de manhã; saúde ≤ 2 → dica de consulta; finanças ≤ 2 → Revisar os gastos no domingo; desejo → "Transformar em meta" (cria em Objetivos › Você); lembrete à noite → Planejar o amanhã à noite; metas pequenas → sugestões mais curtas; desafios → dica de 7 dias; música + mente → música com atenção.
Parte **adicional** do Você, como uma biografia e um manual do usuário para o app aprender sobre a pessoa. A entrevista continua igual. Prévia: https://claude.ai/artifact/GvxKLpcTMwUbFBsmdoh9Th
- **Como estou agora:** sono, estresse, saúde, energia e finanças, de 1 a 5, com nota opcional. Refazer todo mês guarda o histórico e mostra a evolução. O sono pode vir pronto da Saúde.
- **Minha rotina hoje:** manhã, tarde e noite, em texto curto.
- **Do que eu gosto** e **O que quero trazer para a minha vida:** fichas com "+ outro" (desejos podem virar metas em Objetivos).
- **O que funciona comigo:** metas pequenas, lembrete à noite, desafios etc.
- **Minha história:** texto livre.
- Uma pergunta por tela, tudo opcional; cartão no Você com o termômetro (laranja = precisa de atenção) e "Como estou hoje" para atualizar só as notas.
- **Uso:** as respostas entram nas regras de sugestão de `src/profile.ts` (sem IA, sem internet), sempre dizendo o porquê.
- Afeta: Você, Início ("Para você"), Núcleo (sugeridos), Saúde (sono), Objetivos, `data.ts` (`normalize()`).

## Seu retrato: um analista de você (M62, ideia de 08/12; feito: M62a na v0.357.0, M62b e M62c na v0.358.0)
> **Como ficou o M62a (v0.357.0, 27/12).** Prévia: `docs/previas/m62a-seu-retrato.png` (substitui a de 08/12 nessa parte).
> - **Onde:** cartão **Seu retrato** em Evolução › Perfil, abaixo do nome (até 3 frases, as mais fortes, com pelo menos uma de cada bloco; sem frase, não aparece), e a tela `#/voce/retrato`, com **Humor** e **Hábitos**. Regras em `src/retrato.ts` (com teste), tela em `src/modules/VoceRetrato.tsx`.
> - **Janela:** últimos 3 meses (`RETRATO_DAYS`), ou desde "Esquecer o que percebeu".
> - **Dia da semana:** 21 dias com humor, 3 ou mais daquele dia, 0,5 de diferença contra os outros dias e a maioria deles acima (ou abaixo) da média.
> - **Noites curtas:** 5 dias difíceis (humor 1 ou 2) com o sono anotado, 60% depois de noite com menos de 6 h, e isso acontecer bem mais do que nos outros dias (quem dorme pouco sempre não ganha a frase).
> - **Gasto:** só o do dia a dia (`avulsa`), 5 dias difíceis e 10 comuns, R$ 20 e 30% a mais por dia, também sem contar o dia mais caro. "Quase sempre em" só com a categoria em 7 de cada 10 daqueles dias e metade da diferença.
> - **Virou costume:** semana a semana, de segunda a domingo: 4 semanas ou mais, nenhuma abaixo de 60% e 80% no total. Quem já era firme antes dos 3 meses não "virou". Ritual só vale se teve uma fase sem fazer.
> - **Parou:** 14 dias ou mais sem fazer e 3 faltas, depois de 4 semanas em que era frequente. Pausado, arquivado e no automático ficam fora; prática com hábito ligado fala só pelo hábito; sem nenhum registro no app há 2 semanas, não fala nada.
> - **Fora, de propósito:** hábito mais firme e humor por atividade (já estão em O app percebeu); hora em que mais conclui (hábito com um toque não guarda a hora); o motivo de ter parado (o app não sabe).
> - **Ligações:** só lê Humor, Sono, Finanças, hábitos e práticas; sem aviso no sino, widget ou Jornada. Valem as chaves de Inteligência (Humor; O que você mais faz; O que fica para trás; Sugestões das finanças, para o gasto) e módulo guardado ou trancado não aparece. "Não é bem assim" guarda o id em `profile.notSo`, com o começo `retrato:`.

> **Como ficaram o M62b e o M62c (v0.358.0, 27/12).** Prévia: `docs/previas/m62bc-seu-retrato.png`. Regras em `src/retratoVivido.ts` (com teste).
> - **Conquistas** (desde o começo, ou desde "Esquecer"): metas alcançadas, caixinhas completas e estudos terminados, os mesmos de Sua história (`conquests` em `src/ficha.ts`). A lista e os totais ficam só lá, com o botão **Ver em Sua história**. Três frases, cada uma com 3 ou mais:
>   - **Tempo até a meta:** o do meio, se 60% levam entre metade e o dobro dele. Meta criada no dia em que ficou pronta não conta.
>   - **No prazo:** metas e caixinhas com prazo; a que passou da data sem ficar pronta entra na conta. Só fala com 60% ou mais a tempo (abaixo disso, fica quieto).
>   - **Período mais forte:** mês com 3 ou mais, em 2 dias ou mais, sem empate e com outro mês para comparar.
> - **Desejado × vivido** (3 meses): até 3 frases das áreas, na ordem da pessoa, e até 2 dos desejos escritos.
>   - **Áreas:** Corpo (práticas e hábitos de movimento), Calma (meditação, respiração, yoga), Mente (Estudos e hábitos de leitura ou estudo), Rotina (tarefas e blocos feitos), Dinheiro (dias com gasto anotado, sem a conta fixa) e Largar (dias sem recaída, a partir de 14; recaída não vira frase).
>   - **Fez:** 8 dos últimos 30 dias (12 em Rotina e Dinheiro).
>   - **Não fez** (laranja): 3 semanas ou mais sem, de quem tinha feito em 4 dias ou mais nos 3 meses. Fica quieto se Hábitos já disse que parou (ou a pessoa tirou essa frase), se há hábito da área pausado ou no automático, se algum módulo usado está guardado ou trancado, ou sem nenhum registro no app há 2 semanas.
>   - **Desejo escrito:** só com meta ou estudo do mesmo assunto (`sameSubject`: as palavras de um cabem no outro, sem contar "aprender", "curso", "mais"…). Meta alcançada, 3 dias ou mais de estudo, ou passos feitos.
> - **Cartão do Perfil:** até 3 frases, no máximo 1 de cada assunto.
> - **Ligações:** só lê; sem aviso, widget ou Jornada. Chaves de Inteligência: **O que você mais faz** (conquistas e o que fez), **O que fica para trás** (o que não fez) e **Sugestões das finanças** (gastos).

Não é revisão nem barra de progresso: são **frases** que explicam a pessoa a partir dos dados do app (regras fixas, sem IA). Só aparece frase quando há dados suficientes (ex.: 3 semanas).
1. **Humor:** "Seus melhores dias costumam ser sábado e terça"; "Nos dias em que caminhou, o humor foi melhor em 7 de 10"; "Noites com menos de 6 h vieram antes de 4 dos seus 5 piores dias"; humor × gastos.
2. **O que está funcionando:** "Ler 10 min é seu hábito mais firme: 41 dias em 2 meses"; "Você conclui mais à noite, entre 20h e 22h"; "Treino caiu depois de 12/11".
3. **Conquistas:** metas alcançadas, caixinhas completas, cursos terminados, numa linha do tempo ("sua história no app").
4. **Desejado × vivido:** o que contou na entrevista e no M61 comparado aos dados ("Você quis cuidar do dinheiro: anotou gastos em 22 de 30 dias").
5. **Seu jeito:** manhã ou noite, constância, o que costuma largar e depois de quanto tempo.
Prévia: https://claude.ai/artifact/FrUbmGJ9PF6FEuHiTNLfpw
Partes: M62a humor + hábitos · M62b conquistas · M62c desejado × vivido (todas feitas).
Afeta: Você, Diário, Núcleo, Saúde, Finanças, Objetivos, Estudos.

## Atalhos na barra: Seu personagem · Você · Sua história (M63; parte 1 feita na v0.195.0)
> **Parte 1 (v0.195.0):** barra `voce` em `src/moduleBar.ts` (telas `personagem` e `historia`, `src/modules/VocePersonagem.tsx`); casa com Cliques rápidos no lugar dos cartões grandes. Ativar a Jornada pelo convite tira a Jornada dos guardados e, se já desbloqueada, liga o Modo Jornada; senão abre a contagem de dias. **Parte 2 (v0.196.0):** ficha técnica abaixo, feita (`fichaTecnica` em `src/ficha.ts`, com teste). Ordem dos blocos confirmada: Você · Carreira e dinheiro · Saúde · Rotina · Mente · Conquistas · Jornada. Rendas e gastos = média dos meses fechados (até 12); sono só das noites; linha do tempo mostra 6 e "Ver tudo". Em Conte sobre você as fichas ficam todas à mostra (`.chips.wrap`).
Troca a ideia de duas abas: o Você ainda não tem atalhos de módulo, então usa a barra de baixo (`barItems` em `src/moduleBar.ts`).
- **Você (casa, no meio):** nome e anel de %, entrevista (completar ou refazer), **cliques rápidos** (horários, tempo livre, áreas, limitações, dinheiro: fichas que mudam com um toque), Conte sobre você (M61) e "Para você".
- **Seu personagem (esquerda):** o seu eu virtual da Jornada, evoluindo com o seu uso. Com a Jornada desligada, uma tela-convite que mostra o modo Jornada e deixa a pessoa curiosa, com "Ativar a Jornada".
- **Sua história (direita): ficha técnica geral.** Nada para preencher; o app lê todos os módulos. Cada número diz de onde veio; o que não tem dado não aparece.
  - **Você:** desde quando usa o app, dias de uso, áreas que quer melhorar.
  - **Carreira e dinheiro:** cargo, salário declarado (Carreira), rendas por mês (Receitas), caixinhas e quanto juntou, gasto médio por mês.
  - **Saúde:** sono médio e horários, água média e dias na meta, treinos e práticas (Núcleo).
  - **Rotina:** tarefas concluídas, hábitos feitos, sequência mais longa, compromissos.
  - **Mente:** estudos e cursos terminados, horas de foco, registros do Diário, humor médio.
  - **Conquistas:** metas alcançadas e linha do tempo; nível da Jornada, se ligada.
  - Depois ganha o Seu retrato em frases (M62) e Desejado × vivido.
- Tamanho **G em 2 partes**: 1) atalhos + casa + Conte sobre você (M61); 2) ficha técnica.
- Construir junto com o M61. Prévia: https://claude.ai/artifact/GTdAUVXt7CL6znR6tJSpBy
