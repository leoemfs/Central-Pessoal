# Integrações entre módulos (análise de 05/12, v0.154.1)

> Pedido do Leonardo (05/12): ver as ligações que existem hoje, achar gargalos, sobreposições e o que falta, preparando o app para o **APK** (celular) sincronizado com o **site** (PC).
> **Afeta:** Agenda, Tarefas, Carreira, Saúde, Núcleo, Diário, Notas, Estudos, Finanças, Revisão, Sincronização (N9), App Android (N4).

## Como as ligações funcionam hoje
- **Tudo mora num arquivo só** (`src/data.ts`). Um módulo "entrega" para outro de dois jeitos:
  1. **Leitura na hora** (sem copiar): Próximos (`upcoming.ts`), Tarefas num lugar só (`afazeres.ts`), Revisão (`review.ts`), Busca, Início. Sempre atualizados.
  2. **Cópia automática** na Agenda: Carreira (`syncCareerEvents`), Saúde (`syncHealthEvents`) e, desde o M48, o cronograma de Estudos (`syncStudyEvents`) criam compromissos com `origin` (tocar abre a ficha de origem).
- **Hábito ligado**: Saúde (água, remédios), Mente e Corpo marcam o hábito do Núcleo; Jornada marca hábito, tarefa ou conta.
- **Google**: Agenda (contas, compromissos, tarefas com 🔔, remédios) e Google Tarefas (ida e volta), pela sincronização do Drive.

## Testes feitos (diretos e rápidos)
- `npm test`: **427 de 427** passaram.
- Teste de carga com **1 ano de uso** (600 gastos, 300 tarefas, 400 registros no Diário, 200 notas, 200 compromissos; arquivo de 1,4 MB):

| Ligação | Tempo |
|---|---|
| Próximos | 0,1 ms |
| Tarefas num lugar só | 0,04 ms |
| Revisão da semana | 0,25 ms |
| Cópias de Carreira e Saúde na Agenda | 0,04 ms |
| Registrar alteração (sincronização) | 0,4 a 0,8 ms |
| Juntar dados de dois aparelhos | 5 ms |
| Copiar o banco inteiro para gravar | 2 ms (3 anos: 3 ms, 3 MB) |

**Conclusão:** as regras são rápidas; o gargalo não é conta, é **quando** e **quanto** se grava e sincroniza.

## Gargalos encontrados
| # | Problema | Teste | Recomendação | Tamanho |
|---|---|---|---|---|
| I1 | **Entrega marcada em Tarefas continua na Agenda** até reabrir o app. As cópias na Agenda só se atualizam dentro do módulo de origem ou ao abrir o app. Vale para tudo que muda Carreira, Saúde ou o cronograma de Estudos por fora (Tarefas, Jornada, sincronização de outro aparelho já está coberta). | Confirmado (entrega feita: ainda na Agenda) | Rodar as três cópias (Carreira, Saúde, Estudos) em toda alteração, num lugar só (a loja). Custo medido: 0,04 ms. | P |
| I2 | **Grava e sobe o arquivo inteiro a cada toque** (C7). Hoje 1,4 MB por ano; com celular e PC sincronizando, cada toque sobe tudo para o Drive. | Medido | Fazer o **C7** (gravar por parte) e subir para o Drive só as partes que mudaram, **antes do APK**. | M |
| I3 | **Doc do Android desatualizado:** diz "nenhuma chamada de rede", mas desde a v0.40 o app entra na conta Google. Dentro de um app Capacitor (WebView) o **login do Google é bloqueado** pelo próprio Google: a sincronização PC × celular pararia. | Conferido no código (`cloud.ts` usa o login do navegador) | Ver "Recomendação para o APK". | — |
| I4 | **Revisão da semana não mostra Saúde** (sono, água, remédios) nem Carreira (reuniões, entregas). | Conferido em `review.ts` | Somar Saúde e Carreira na Revisão. | P |

## Sobreposições (a mesma coisa em mais de um lugar)
| # | O quê | Onde aparece | Recomendação |
|---|---|---|---|
| S1 | **Entrega de projeto com data** | Tarefas (para marcar), Agenda (compromisso "Entrega: …") e Próximos | Entrega vira só **tarefa com prazo**: sai da Agenda como compromisso e aparece no dia como as outras tarefas. Resolve o I1 para entregas. |
| S2 | Tarefa com 🔔 | Google Tarefas + aviso no Google Agenda | Intencional (o aviso é o lembrete). Manter. |
| S3 | Água | Saúde + hábito do Núcleo | Intencional (o número mora no hábito). Manter. |
| S4 | Onde escrever uma ideia ou anotação | Notas (ideias), Diário, Cadernos de Estudos, notas da reunião | Manter os lugares, mas ligar (ver I7). |

## Ligações que faltam (por ordem de recomendação)
| # | Ligação | Para quê | Tamanho |
|---|---|---|---|
| I5 | **Abrir pelo aviso**: todo item com data (tarefa, conta, consulta, dose) com endereço de origem, como já têm Carreira e Saúde | No APK, tocar na notificação abre a ficha certa | P |
| I6 | ~~Estudos → Agenda~~: **feito no M48** (cronograma de estudos, aba Semana) | — | — |
| I7 | **"Virar tarefa / compromisso"** a partir de nota, ideia, registro do Diário e combinado de reunião | Menos digitação; tudo nasce de onde se pensou | P |
| I8 | ~~Resumo do dia no Diário~~: **feito na v0.319.0** ("Seu dia", E79 sessão 5) | Diário como "visão do dia" de todos os módulos | M |
| I9 | ~~**Receber do celular** (compartilhar link ou texto de outro app)~~ **feito no M81 (v0.361.0)**, já no app instalado pelo Chrome: Nota, Tarefa, Lista ou Filme ou série (Estudos ficou de fora) | Imersão no APK: o app aparece no "Compartilhar" do Android | P |
| I10 | ~~Treino e sono no Humor~~: **feito na v0.319.0** (fichas marcadas pelo app, E79 sessão 5) | Ligar Saúde ao Humor | P |

## Recomendação para o APK (PWA no celular + site no PC)
- **Substituído em 23/12: o Leonardo escolheu o Capacitor** (ver `futuro/app-android.md`). A recomendação antiga era:
- **Recomendo APK do tipo TWA** (o site "empacotado" pelo Chrome, gerado pelo PWABuilder/Bubblewrap) **em vez de Capacitor**:
  - mesmo código e **mesma atualização automática** do site (sem APK novo a cada versão);
  - **login do Google funciona** (no Capacitor é bloqueado), então a sincronização pelo Drive continua igual entre PC e celular;
  - aparece como app de verdade (ícone, tela cheia, voltar do celular, "Compartilhar" do I9).
  - Perde: avisos exatos sem internet e Health Connect. Os avisos já vão pelo Google Agenda; Health Connect fica para um Capacitor no futuro, se valer.
- **Antes do APK, nesta ordem:** I1 (P) → I2/C7 (M) → I5 (P). Depois do APK: I9 e I7.
- Comparação completa em `futuro/app-android.md` ("Revisão de 05/12"). **Decidido em 23/12:** Capacitor.

## Especificação dos itens (prontos para aprovar)

### I1 Cópias na Agenda sempre em dia (P)
- **Feito na v0.296.1** (23/12), sem o S1: a entrega **aberta** com data continua como compromisso na Agenda. O S1 segue como ideia, a decidir.
- **O que muda para você:** marcou uma entrega em Tarefas, concluiu uma missão na Jornada ou mexeu no cronograma por outra tela: a Agenda e o Próximos mudam na hora, sem reabrir o app.
- **Como:** a loja (`src/store.tsx`, função `update`) passa a rodar as três cópias (`syncCareerEvents`, `syncHealthEvents`, `syncStudyEvents`) depois de toda alteração; os módulos deixam de chamar cada um a sua. Custo medido: 0,04 ms por toque.
- **Junto (S1):** entrega de projeto **sai da Agenda como compromisso**; aparece no dia como tarefa (Tarefas e Próximos já mostram). O prazo do projeto continua na Agenda.
- **Testes:** regra pura com `node:test` (entrega marcada fora da Carreira some da Agenda; consulta feita fora da Saúde some); no celular: marcar entrega em Tarefas e abrir a Agenda.
- **Afeta:** Agenda, Tarefas, Carreira, Saúde, Estudos, Jornada.

### I2 Gravar e sincronizar só o que mudou (= C7, M)
- **No aparelho: feito na v0.301.0** (23/12). **No Drive: feito na v0.302.0** (23/12, item **C32**).
- **Como ficou no Drive** (`src/nuvemPartes.ts`): `parte-<nome>` (nunca alterada: mudou, sobe arquivo novo) e `partes.json` (a lista do que vale, com o resumo do conteúdo de cada parte; gravada por último; parte pequena vai dentro dela). Parte com o mesmo resumo não sobe nem desce.
- **Versão antiga:** só conhece o `dados.json`. Se ele mudou sem passar pela lista, um aparelho antigo salvou: o conteúdo é juntado e, por 1 dia, a cópia inteira sobe a cada mudança. Fora isso, ela é renovada 1 vez por dia; um antigo que volta pode abrir com até 1 dia de atraso e recebe o resto na sincronização seguinte, sem perder nada.
- **Faxina:** arquivo trocado é apagado depois de 1 hora; sobra de envio interrompido, na renovação do dia.
- **Como ficou no aparelho:** `parte:<nome>` para cada parte e `partes` (índice com o número da gravação), em `src/dados.ts`; separar, juntar e comparar em `src/partes.ts`. As datas de alteração (`stamps`, 0,6 MB em 5 anos) são divididas em pedaços. O registro único `data` fica como reserva e não é mais mexido; se uma versão antiga gravar nele, a abertura seguinte junta.
- **O que muda para você:** nada visível; o app fica leve com anos de dados e o celular gasta menos internet sincronizando com o PC.
- **Como:** no aparelho, cada parte (despesas, diário, notas…) é gravada separada, só a que mudou (a loja já sabe quais mudaram pelas datas de alteração de `sync.ts`). No Drive, o arquivo é dividido por partes e só as alteradas sobem. Backups antigos continuam abrindo (`normalize()`).
- **Cuidados:** migração na primeira abertura (o arquivo único vira partes, com reserva); teste de ida e volta PC × celular sem perder nada.
- **Afeta:** todos os módulos (só a gravação), sincronização (N9).

### I4 Revisão com Saúde e Carreira (P)
- **Feito na v0.298.0** (23/12). A entrega não guarda o dia em que foi feita: o bloco conta as entregas **com data na semana** (feitas de quantas) e as atrasadas.
- Na Revisão da semana, um bloco **Saúde** (sono médio, dias na meta de água, dias com todos os remédios, consultas feitas) e um **Carreira** (reuniões, entregas feitas e atrasadas). Só aparece o que você usa.
- **Afeta:** Revisão, Saúde, Carreira.

### I5 Abrir pelo aviso (P)
- **Feito na v0.298.0** (23/12), em `src/avisoLink.ts`. Conta, fatura, tarefa e compromisso abrem a ficha; a dose abre a ficha do remédio (`#/saude/abrir-m-<id>`); bloco da rotina abre Rotinas e toque do dia abre a tela dele.
- Todo aviso no Google Agenda (conta, tarefa, compromisso, dose) leva no texto um **link que abre a ficha certa** no app (ex.: `…/#/financas/abrir-…`), como os itens de Carreira, Saúde e Estudos já fazem dentro do app.
- No APK, tocar no link do aviso abre o app direto na ficha.
- **Afeta:** Agenda, Finanças, Saúde, Google Agenda (`calendarSync.ts`).

### I7 "Virar tarefa ou compromisso" (P): feito na v0.299.0
- No ⋮ de uma nota, ideia, registro do Diário e combinado de reunião: **Virar tarefa** e **Pôr na Agenda**, com o título já preenchido e um link de volta para a origem.
- **Como ficou:** o original continua no lugar; a tarefa ou o compromisso guarda `from` (`src/veioDe.ts`) e mostra o link de volta. Combinado que virou tarefa aparece uma vez só em Tarefas; desde a v0.324.0 (E79), concluir a tarefa marca o combinado, e vice-versa.
- **Afeta:** Notas, Diário, Carreira, Agenda.
