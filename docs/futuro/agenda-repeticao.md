# M5 · Agenda que repete

> Situação: **pronto (v0.297.0, 23/12)**, pacote 2H. Prévia simples aprovada: `docs/previas/m5-agenda-que-repete.png`.
> Tamanho: **M**. Aniversários ficam em Pessoas (N17.2).

## Decidido com o Leonardo (23/12)
- **Repetir** na folha do compromisso: Não repete · Toda semana · Todo mês · Todo ano.
- **Termina:** Nunca (padrão) ou Em uma data.
- **Mudar ou excluir:** o app pergunta **Só este dia** ou **Este e os próximos**. Os dias antes ficam como estão. Mudar a própria repetição (tipo ou fim) só vale para "Este e os próximos".
- **Tarefas** ganharam a repetição delas depois (M77, v0.378.0): ver o fim deste documento.
- **Escreva do seu jeito e voz no +:** "toda segunda 19h", "todo dia 5", "todo ano 20/11", "toda semana". "Todo dia" (diário) não entra.
- Dia 31 em mês curto cai no último dia; 29/02 cai em 28/02.
- Compromissos criados por outros módulos ou por notas não têm Repetir.

## Como funciona
- `src/repete.ts` (regras, com testes). A série fica em `eventSeries`; cada dia é um compromisso normal em `events`, com id fixo (série + dia), `serie`, `serieDay` (dia original) e `solo` (mudado sozinho).
- Os dias são criados até **12 meses** à frente ao abrir o app (`materializeEvents`, em `store.tsx`); folhear o calendário para longe cria até 36 meses. Repetição com início antigo cria só o último ano.
- "Este e os próximos" sem mudar o dia nem o tipo altera os próximos no lugar e **não mexe nos dias mudados sozinhos**. Mudando o dia ou o tipo, a série antiga termina e começa outra.
- Mudar a data pelo sino ou o 🔔 em Próximos vale só para aquele dia.

## Ligações
- **Google Agenda:** um evento por dia nos próximos 60 dias, com os avisos de sempre (véspera e 30 min antes).
- **Sino:** hoje e próximos 3 dias, como os outros compromissos.
- **Listas curtas** (Próximos compromissos, Próximos com a pessoa) e **Busca**: cada repetição uma vez. A tela **Próximos** mostra todos os dias dos 30 dias.
- **Sincronização e backup:** a série vai junto; dia excluído num aparelho não volta pelo outro.
- **Jornada e widgets:** nada novo.

---

# M77 · Tarefas que se repetem

> Situação: **pronto (v0.378.0, 29/12)**, pacote 2 dos Próximos. Prévia simples aprovada: `docs/previas/m77-tarefas-que-se-repetem.png`.
> Tamanho: **M**.

## Decidido com o Leonardo (29/12)
- **A próxima data conta do prazo**, não do dia em que concluiu. Atraso grande pula as datas que já passaram (a de hoje ainda vale).
- **Repetir** na folha da tarefa: Não repete · Toda semana · Todo mês · Todo ano, e **Termina**. Precisa de prazo.
- **Todo dia fica de fora** (papel de Hábitos e Rotinas), e as tarefas criadas por uma rotina também: já voltam sozinhas.
- **Mudar o prazo ou excluir:** pergunta **Só desta vez** ou **Esta e as próximas**. Mudar o resto (título, observações, etiqueta) não pergunta: passa para as próximas. Desde a v0.401.1, a pergunta abre no menu pequeno colado no Salvar ou no Excluir (`EscopoMenu`), com a data da próxima vez.
- Adiar pelo sino, pela Metamorfose ou pelo Google vale só desta vez.
- **Google Tarefas:** aparece só a tarefa da vez; concluir lá cria a próxima quando o app sincroniza; **excluir lá para de repetir**.

## Como funciona
- `src/repeteTarefa.ts` (regras, com testes). Só existe a tarefa da vez; ela leva a regra em `repeat` (`serie`, `freq`, `start`, `until`, `day` = dia combinado, `next` = id da próxima).
- `rollTasks` roda em toda gravação e em toda junção de dados (`store.tsx`): por isso vale para qualquer lugar que conclua. Tela nova não precisa fazer nada; para dizer a data no aviso, usar `nextText`.
- Id da próxima é fixo (`rep-<série>-<dia>`): dois aparelhos não criam duas. **Só letras, números e hífen**, porque vai na marca do Google Tarefas (o `~` dos compromissos quebraria a ligação e duplicaria).
- Parou de repetir = `repeat: null`, e não campo ausente: a junção de aparelhos traria de volta.
- Reabrir a concluída tira a próxima se ninguém mexeu nela; se mexeu, ficam as duas e a reaberta não repete mais.
- A próxima leva tudo (observações, prioridade, etiqueta, 🔔, objetivo, menor passo do Destravar), menos a ligação com o **combinado de reunião**, que se conclui uma vez só.

## Ligações
- **Escreva do seu jeito, voz e + do Início:** "tarefa pagar a internet todo dia 5", "toda terça", "todo ano 20/11".
- **Sino, Início, folha do dia, Destravar, Evolução, Jornada:** concluem como sempre; o aviso diz para quando ficou a próxima (na Jornada, aparece o da missão).
- **Google Agenda (🔔):** cada tarefa nova leva o próprio aviso às 9h do prazo.
- **Busca:** de cada repetição, só a aberta (ou a última feita, se acabou).
- **Widgets e avisos novos:** nenhum.
