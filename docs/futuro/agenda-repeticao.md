# M5 · Agenda que repete

> Situação: **pronto (v0.297.0, 23/12)**, pacote 2H. Prévia simples aprovada: `docs/previas/m5-agenda-que-repete.png`.
> Tamanho: **M**. Aniversários ficam em Pessoas (N17.2).

## Decidido com o Leonardo (23/12)
- **Repetir** na folha do compromisso: Não repete · Toda semana · Todo mês · Todo ano.
- **Termina:** Nunca (padrão) ou Em uma data.
- **Mudar ou excluir:** o app pergunta **Só este dia** ou **Este e os próximos**. Os dias antes ficam como estão. Mudar a própria repetição (tipo ou fim) só vale para "Este e os próximos".
- **Tarefas não repetem** por enquanto (M77, na Central).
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
