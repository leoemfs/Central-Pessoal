# N19 Desafios de Economia (Finanças)

> **Status: pronto. Partes A a E feitas (v0.270.0 a v0.274.0, 20/12).** Aprovado em 20/12. Decisões do Leonardo: o rendimento **conta para a meta**. Prévia simples aprovada: https://claude.ai/artifact/3TMp1g21NmzKKZK8T55Enb (tela do desafio, Guardar, Criar, Atualizar saldo).
> **Afeta:** Finanças (caixinhas, contas, balanço do mês), Início (widget Guardar hoje), sino (avisos), Jornada (missões e marcos), Revisão semanal, Objetivos (N10).

## A ideia
Um jeito visual de juntar dinheiro para um objetivo: a pessoa define a meta e o app gera uma **grade de quadradinhos** com valores variados que somam exatamente a meta. A cada depósito, marca os quadradinhos correspondentes, em qualquer ordem.

**O desafio é uma camada em cima da caixinha**, não um controle paralelo: o dinheiro continua só nos movimentos da caixinha (`SavingsBox.moves`), e a caixinha continua presa a uma conta (`accountId`, M59).

## Regras
- **Criar:** nome, meta, prazo (opcional; dá para pôr ou tirar depois), frequência (dia, semana, mês), mínimo e máximo dos quadradinhos, passo (5 ou 10), rendimento, conta e caixinha (existente, nova pelo fluxo atual, ou "Transformar em desafio" numa caixinha). Se a caixinha já tem saldo, perguntar se conta como guardado.
- **Guardado no desafio** = depósitos − retiradas da caixinha desde o início (+ saldo inicial, se escolhido) + rendimento identificado.
- **Crédito** = guardado em depósitos − soma dos quadradinhos marcados. Depósito parcial vira crédito (quadradinho "meio cheio").
- **Retirada:** consome o crédito; se não bastar, desmarca quadradinhos. Histórico sempre fica.
- **Rendimento conta para a meta** (decisão de 20/12): os quadradinhos marcam depósitos; quando o saldo com rendimento chega à meta, os que faltam podem ser marcados **"cobertos pelo rendimento"** (outra cor).
- **Sem dívida:** período sem depósito não acumula; dá para adiar, pular, trocar o valor sugerido e guardar extra.

## Geração dos quadradinhos
1. Escada de valores "redondos" entre mínimo e máximo, nos múltiplos do passo.
2. Com prazo: N períodos → mirar em ~N quadradinhos de média meta/N; se impossível (N × máximo < meta), avisar antes de criar.
3. Sortear da escada até sobrar menos que o máximo; o último fecha a conta exata; sobra menor que o mínimo soma num anterior que caiba no máximo, ou divide em dois. **Soma sempre = meta.**
4. A grade fica guardada. "Sortear de novo" e mudar a meta só mexem nos quadradinhos abertos.
5. Ao guardar R$ X, propor a combinação de quadradinhos abertos que soma X (ex.: 150 = 100 + 50); sem combinação exata, marca o que cabe e o resto vira crédito. A pessoa pode trocar tocando.

## Lembretes
PWA sem servidor não garante notificação com o app fechado. O lembrete aparece ao abrir o app: **sino** ("Dia de guardar R$ 100 na Viagem"), widget **Guardar hoje** e **missões da Jornada**. Ações: Guardei · Outro valor · Adiar · Pular.
Valor sugerido: com prazo, o que falta ÷ períodos restantes, arredondado ao quadradinho aberto mais próximo; sem prazo, um quadradinho aberto médio, sem cobrança.

## Rendimento e simulação
- **Saldo informado:** a pessoa digita o saldo do banco; o app mostra a diferença e pergunta: rendimento, depósito de fora ou outro ajuste. Nunca classifica sozinho.
- **Mudança na caixinha (Parte C):** tipos novos de movimento **`rendimento`** e **`ajuste`**: mudam o saldo da caixinha, **não** tiram da conta, não contam como "guardado no mês". Afeta `accounts.ts`, `savedInMonth`, Revisão semanal e missões da Jornada.
- **Taxas:** sem busca na internet. A pessoa informa a taxa ao ano (CDI ou fixa) ou ao mês (poupança), e o app mostra a data em que foi informada.
- **Conta:** cada depósito rende desde a própria data, juros compostos `(1 + taxa × %CDI)^(dias/365)`; IR regressivo por depósito (22,5% até 180 dias, 20% até 360, 17,5% até 720, 15% depois); poupança e "isento" sem IR; IOF fora, com nota.
- **Tela:** "Estimativa bruta R$ X · líquida R$ Y", sempre com "estimativa, não garantida", separada do rendimento real.

## Dados
Lista nova `desafios` em `AppData` (entra sozinha no backup), com valor padrão em `normalize()`; o movimento da caixinha ganha `desafioId` opcional.
```ts
interface Desafio {
  id: string; boxId: string; nome: string; meta: number; prazo: string | null;
  frequencia: 'dia' | 'semana' | 'mes'; min: number; max: number; passo: 5 | 10;
  quadrados: { id: string; valor: number; moveId: string | null; por: 'deposito' | 'rendimento' | null }[];
  contarSaldoInicial: boolean; pulados: string[]; adiadoAte: string | null; valorSugerido: number | null;
  rendimento: { tipo: 'nenhum' | 'cdi' | 'poupanca' | 'fixa' | 'outro'; pct?: number; taxaAno?: number; taxaInformadaEm?: string; isentoIR: boolean };
  saldosInformados: { data: string; valor: number }[];
  situacao: 'ativo' | 'pausado' | 'concluido' | 'cancelado' | 'arquivado';
  criadoEm: string; inicio: string;
}
```

## Telas
- Finanças › Caixinhas: "Transformar em desafio" na caixinha; **+** ganha "Desafio de economia".
- Tela do desafio (modelo: print do Leonardo de 20/12): topo com guardado, meta, barra, % e quanto falta; **grade no centro**; caixinha e conta, próximo depósito, rendimento. ⋮: Editar, Pausar, Atualizar saldo, Retirar, Concluir, Arquivar, Histórico. Caminho "Finanças / Nome".

## Ligações
- **Jornada:** guardar no período dá a recompensa do plano (igual às caixinhas); marcos 25/50/75/100% do desafio.
- **Widgets:** Guardar hoje passa a mostrar os desafios.
- **Avisos:** "Dia de guardar" no sino.
- **Barra e abas:** sem aba nova; dentro de Caixinhas.
- **Outros módulos:** Objetivos (meta do desafio), Revisão semanal (guardado e rendimento da semana).
- **Design:** prévia simples antes da Parte A.

## Partes (uma sessão nova cada)
| Parte | O que entra | Tam. |
|---|---|---|
| A | Dados, geração, criar/transformar, tela com grade, guardar marcando, crédito, retirada, pausar, arquivar, testes | M+ (**feito, v0.270.0**) |
| B | Lembretes (sino, Guardar hoje, Jornada), adiar, pular, trocar valor, pôr/tirar prazo | M (**feito, v0.271.0**) |
| C | Saldo informado, movimentos `rendimento`/`ajuste`, ajuste nas contas | M (**feito, v0.272.0**) |
| D | Simulação bruta e líquida, previsão de conclusão | M (**feito, v0.273.0**) |
| E | Objetivos, Revisão, marcos da Jornada, Novidades, README | P (**feito, v0.274.0**) |

## Como ficou a Parte E (v0.274.0)
- **Objetivos** (`src/objetivos.ts`): tipo de meta `desafio` (ativo, pausado ou concluído; arquivado e cancelado ficam fora): "Finanças › Desafios", `guardado` ÷ meta, prazo do desafio, concluída na meta ou ao Concluir; abre `financas/desafio/<id>`. A caixinha com desafio em andamento sai da lista (uma coisa em um lugar só); a meta do desafio leva `alias` = `caixinha:<id>`, e o objetivo grande que ligava a caixinha segue ligado (`src/grandes.ts`). "Faltam R$ X" no widget de Objetivos. O + de Objetivos ganhou **Desafio de economia**.
- **Revisão semanal** (`semanaDesafios`, em `src/review.ts` como `desafios`): uma linha por desafio que mexeu na semana, no cartão "Autocuidado e dinheiro guardado": guardado (depósitos − retiradas) e "rendeu R$ X".
- **Jornada** (`marcosAlcancados`/`marcosDesafios`, recompensa `marcoDesafio` em `src/journey.ts`): marcos de 25, 50, 75 e 100% pelo guardado (depósitos + rendimento) dia a dia; vale o maior já alcançado, então retirada não tira marco. **30 XP · 15 ouro por marco** (aprovado em 20/12). Aparece em "Como ganhar XP e ouro" (Finanças). +1 teste.

## Como ficou a Parte D (v0.273.0)
- **Taxa** (`rendimento` do desafio; campo novo `taxaMes` para a poupança, padrão em `normalizeDesafio`): CDI = `taxaAno` (CDI ao ano) × `pct` (% do CDI, padrão 100); fixa = `taxaAno`; poupança = `taxaMes`, sempre sem IR; `isentoIR` para LCI/LCA. `definirRendimento` anota `taxaInformadaEm` quando a taxa muda. O tipo `outro` (sem uso na tela) conta como fixa.
- **Conta** (`src/desafios.ts`): `fator` = `(1 + taxa)^(dias/365)` (poupança: `(1 + taxa ao mês)^(meses)`); `lotes` = depósitos do desafio (e o saldo inicial, se conta), cada um com a própria data; **retirada sai dos mais antigos**; rendimento real e ajuste não viram lote. `estimar` dá bruto e líquido, com `aliquotaIR` por lote.
- **Previsão** (`previsao`): parte do guardado de hoje (com o rendimento real) e soma um depósito do **ritmo** a cada período (o de agora, se ainda não guardou nem pulou), rendendo pela taxa, até chegar à meta (limite de 50 anos). **Ritmo** (`ritmo`): com 2 ou mais períodos desde o início, a média real (depositado ÷ períodos); antes, o valor sugerido. Sem ritmo, mas com taxa e saldo, a data só pelo rendimento.
- **Tela**: cartão **Previsão** (desafio ativo ou pausado, abaixo da meta) com a data, o ritmo e a ficha "dentro do prazo / depois do prazo"; com taxa, "Até hoje" e "Na meta" (bruta · líquida), o rendimento real se houver e a nota "Estimativa, não garantida", a taxa e a data em que foi informada, IR e IOF fora. Sem taxa, botão **Informar o rendimento** (abre Editar). Editar ganha **Rendimento** (fichas Não rende · CDI · Poupança · Taxa fixa e os campos de cada um). +3 testes.

## Como ficou a Parte C (v0.272.0)
- **Caixinha** (`src/boxes.ts`): `BoxMove.kind` ganha `rendimento` e `ajuste` (ajuste aceita valor negativo) e o campo `fora` (guardou ou tirou com dinheiro que não passou pela conta). Ajudantes `signedMove`, `isSaving`, `touchesAccount`, `moveLabel` e `addAdjust`. Rendimento, ajuste e `fora` **não** entram no saldo da conta (`accounts.ts`) nem em `savedInMonth`; a Revisão semanal só conta guardar/tirar; a missão do desafio na Jornada e `vezesGuardadas` não contam rendimento.
- **Desafio** (`src/desafios.ts`): `depositado` (marca quadradinhos e dá o crédito) + `rendido` = `guardado` (vai para a meta). Ajuste não conta para a meta. `cobrir`: com o guardado na meta, os abertos viram `por: 'rendimento'`; abaixo, reabrem (roda depois de guardar, tirar, apagar e atualizar saldo).
- **Atualizar saldo** (`atualizarSaldo`, ⋮ do desafio): anota em `saldosInformados` (60 últimos) e lança a diferença como a pessoa escolheu: diferença positiva → Rendimento · Dinheiro de fora · Outro ajuste; negativa → Dinheiro de fora · Outro ajuste. Sem diferença, "Está certo" só anota.
- Tela: "R$ X de rendimento" no topo; legenda azul "N quadradinhos cobertos pelo rendimento"; Histórico mostra Rendimento, Ajuste de saldo, Depósito de fora e Saiu por fora. `Chips` ganhou `wrap` (fichas de escolha quebram linha).

## Como ficou a Parte B (v0.271.0)
- Regras em `src/desafios.ts`: `periodoDe` (dia; semana contada do início; mês do calendário), `valorSugerido`, `lembrete`/`lembretes`, `adiar`, `pular`, `trocarValor`, `vezesGuardadas`.
- Lembrete só com o desafio **ativo** (pausado não lembra), período sem depósito, sem pular e sem adiar. Adiar = amanhã (`adiadoAte`); Pular = o período (`pulados`, guarda os 60 últimos).
- Sino: aviso `desafio` ("Dia de guardar R$ X em Nome"), Guardei guarda o sugerido; dispensar ou adiar usam o próprio sino.
- Guardar hoje: desafios entram com id `dz:<id>`; Guardei com Desfazer (volta caixinha e desafio).
- Jornada: missão do dia (leva à tela do desafio) e cada período com depósito soma na recompensa "caixinha".
- Tela: cartão "Dia de guardar" (Guardei · Outro valor · Adiar · Pular) ou "Próximo depósito". Editar: Tirar o prazo e Valor sugerido (vazio = automático).

## Como ficou a Parte A (v0.270.0)
- Regras em `src/desafios.ts` (testes em `src/desafios.test.ts`); tela em `src/modules/financas/Desafio.tsx` (rota `#/financas/desafio/<id>`, `#/financas/novo-desafio` abre o formulário).
- Campo extra além do modelo: **`saldoInicial`** (quanto a caixinha tinha ao virar desafio; conta só com `contarSaldoInicial`). O saldo inicial marca quadradinhos com `moveId: 'inicial'`.
- Guardado = saldo inicial (se conta) + depósitos − retiradas com `desafioId`. O Guardar/Tirar da caixinha comum e do Início entram no desafio da caixinha.
- Uma caixinha tem no máximo um desafio em andamento (ativo, pausado ou concluído); arquivado libera a caixinha e aparece em "Desafios encerrados", com Desarquivar.
- Pausar ainda deixa guardar (os lembretes da Parte B é que param). "Atualizar saldo" fica para a Parte C.
