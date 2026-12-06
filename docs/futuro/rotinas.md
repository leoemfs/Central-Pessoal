# Rotinas: o dia montado em blocos (M54)

> Situação: **ideia especificada (06/12)**, aguardando a aprovação. **Prévia (06/12):** https://claude.ai/artifact/Dn1TDGtV6NWvNEEsEEBW4R Tamanho **G**, dividido em partes.
> **Afeta:** Núcleo (Rituais viram Rotinas; hábitos e práticas ligados), Início (cartão "Agora"), Estudos (cronograma M48), Listas (Filmes e séries M34, Cozinha), Saúde (sono, água), Agenda (blocos aparecem no dia), Jornada (missões e XP), Revisão semanal, backup.

## O problema (palavras do Leonardo)
"Hoje eu tenho várias ferramentas, mas não tenho organização para usá-las." O app já tem alongamento, meditação, caminhada, estudos, hábitos, sono e listas, mas cada um mora no seu canto. Falta **o roteiro do dia** que diz "agora é hora disto" e abre a ferramenta certa.

## A ideia
Transformar **Núcleo › Rituais** em **Rotinas**: modelos de dia feitos de **blocos com horário**. Cada bloco pode abrir uma ferramenta do app e marcar o hábito ligado.

### 1. Modelos de dia
Você cria "tipos de dia" e não tenta fazer tudo num dia só:
- **Dia de estudos**, **Dia de cozinhar**, **Dia de relaxar**, **Dia de caminhada**, **Noite de trabalho**…
- Cada dia da semana recebe um modelo (ex.: seg e qua = estudos, ter = caminhada, qui = cozinhar, sex = relaxar). Dá para **trocar o modelo de hoje** com um toque ("hoje virou dia de relaxar").

### 2. Blocos com horário
Cada bloco tem início, fim, nome e, se quiser, uma **ligação**:
| Ligação | Exemplo | O que o bloco faz |
|---|---|---|
| Prática do Núcleo | Alongamento, Meditação guiada, Caminhada (M35) | Botão **Começar** abre a prática; ao concluir, o bloco e o hábito ligado são marcados |
| Hábito | Beber água | Mostra a meta e o "+" |
| Estudos | Cronograma (M48) | Abre o tópico do dia, sem pressão |
| Lista | Filmes e séries (M34), Cozinha | Abre a lista ("o que assistir hoje?") |
| Saúde | Sono | "Preparar para dormir": lembra de guardar o celular e conta para o sono |
| Livre | Tempo livre, comer, celular | Só o horário, sem cobrar nada |

Blocos "livres" contam como descanso: **não existe falha** em tempo livre.

### 3. Fechamento com opções
O fim do dia pode ter **duas (ou mais) opções** e você escolhe na hora:
- **Opção 1, noite longa:** 22:00 série, filme ou celular → 23:00 preparar para dormir → 23:30 sem celular → 00:00 dormir.
- **Opção 2, noite curta:** 22:00 preparar para dormir → 23:00 dormir.

O app pergunta por volta das 21:30: "Como vai ser a noite?".

### 4. O controle do dia a dia
- **Início, cartão "Agora":** o bloco atual com o tempo que falta e o botão da ferramenta, mais o próximo bloco. Ex.: "17:45 a 18:00 · Meditação para relaxar · **Começar**" e "Depois: tempo livre".
- **Linha do dia** em Núcleo › Rotinas: os blocos de hoje, com feito ✓, pulei e agora.
- **Fim do dia:** "Hoje: 5 de 7 blocos", sem culpa. Na Revisão semanal: quais blocos funcionam e quais você sempre pula, para ajustar a rotina.
- **Começo leve:** nos primeiros dias, o app sugere manter só 2 ou 3 blocos "âncora" (ex.: meditação e preparar para dormir) e ir acrescentando.

## A rotina do Leonardo como modelo pronto (exemplo)
**Dia de estudos** (para alguns dias da semana):
| Horário | Bloco | Ligação |
|---|---|---|
| 17:30–17:45 | Alongamento | Prática: alongamento |
| 17:45–18:00 | Meditação guiada para relaxar a mente | Prática: meditação |
| 18:00–18:30 | Tempo livre: comer, beber água, me organizar | Hábito: água |
| 18:30–20:00 | Estudos, pesquisas, sem pressão | Estudos: cronograma |
| 20:00–21:30 | Descanso: comer, mexer no celular | Livre |
| 21:30–22:00 | Tomar banho | Livre |
| Noite | **Opção 1** (longa) ou **Opção 2** (curta) | Filmes e séries · Sono |

Os outros modelos (cozinhar, relaxar, caminhada, noite de trabalho) nascem copiando este e trocando o bloco das 18:30.

## E os Rituais e Hábitos de hoje?
- **Rituais com horário** viram blocos num modelo "Todos os dias" (nada se perde; a migração é feita no `normalize`).
- **Hábitos** continuam iguais (sequência, meta, construir e abandonar). O bloco só os marca quando você faz a prática ligada.
- **Agenda:** os blocos de hoje aparecem no dia da Agenda (como os horários do cronograma de estudos), sem virar compromissos.
- **Jornada:** blocos feitos entram nas Missões de hoje.

## Decidido (06/12, Leonardo: "rotinas com cartão especial em início")
- O nome é **Rotinas**, no Núcleo (no lugar de Rituais). A ferramenta "Rotina" da Saúde volta a se chamar **"Hoje"**.
- No Início, um **cartão especial** da rotina (não um cartão comum): o bloco de agora em destaque, com a cor do bloco, o tempo que falta numa barra, o botão da ferramenta (Começar, Abrir lista, Marcar) e o próximo bloco. À noite, vira a escolha "Como vai ser a noite?". Sem rotina no dia, o cartão some.
- Lembretes no começo de cada bloco ficam para depois, com as Notificações (N3).

## Perguntas antes de construir (respondidas acima)
1. **Nome:** "Rotinas" no Núcleo (no lugar de Rituais)? A Saúde já tem uma ferramenta chamada "Rotina" (água, sono e remédios do dia); a proposta é ela voltar a se chamar **"Hoje"**, para não ter duas "Rotina".
2. **Lembretes:** avisar no começo de cada bloco depende das Notificações (N3). No começo, só o cartão "Agora" no Início. Ok?

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| M54.0 | Prévia visual: modelos de dia, linha do dia, cartão "Agora" e a escolha da noite | M |
| M54.1 | Modelos de dia, blocos com horário e ligações, semana (qual modelo em cada dia), trocar o de hoje, migração dos Rituais | M |
| M54.2 | Cartão "Agora" no Início, Começar abre a ferramenta, marcar feito/pulei, linha do dia | M |
| M54.3 | Fechamento com opções, resumo do dia, Revisão semanal e Missões da Jornada | M |
| M54.4 | Lembretes no começo de cada bloco (com o N3) | com o N3 |
