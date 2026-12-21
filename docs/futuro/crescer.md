# N20 Crescer + N21 Eventos modulares (ideia, 21/12)

> Só anotado. Especificar quando for a vez (itens G: sessão nova para cada um, com prévia).

## O que o Leonardo pediu
- Métodos de melhoria e alta performance: **Kaizen**, **Modo Caverna**, **Estoicismo** e outros; psicologia útil.
- Um lugar para **ensinar**: autocuidado, alta performance, dicas financeiras, como criar rotinas.
- **Feed diário** girando em torno desses temas.
- **Biblioteca** de assuntos para estudar, ler e aprender.
- **Área de desafios**: desafio aceito vira evento; evento ativo gera rotinas; rotinas geram tarefas e marcações na agenda.
- **Eventos modulares**: ligar e desligar eventos; desafios como peças dentro deles.
- **Trava de sobrecarga**: o app percebe hábitos e eventos demais e não deixa aceitar desafios que não dá para cumprir.

## N20 Crescer (área de desenvolvimento pessoal)
- **Feed diário:** 1 cartão por dia (dica, reflexão ou mini-lição), rodando entre os temas; dá para salvar.
- **Biblioteca:** textos curtos por tema. Conferir antes se cabe na Biblioteca de conteúdos (M71), para não ter duas.
- **Métodos:** cada método com resumo, "como aplicar" em passos e **Virar desafio**.
- **Desafios:** catálogo; aceitar envia para Eventos (N21). Conferir junto com o banco de desafios da Metamorfose (N13.1), para ser um banco só.
- Conteúdo escrito e guardado no app (sem IA).

## N21 Eventos modulares e trava de sobrecarga
- Evento **ativo · pausado** (pausar não apaga nada).
- Desafios entram e saem do evento como peças.
- Cadeia: desafio → evento → rotina → tarefas e compromissos na Agenda (usa o M74).
- **Carga:** cada hábito, rotina e desafio tem um peso; acima do limite, o app **não aceita** e mostra o que pausar. Começar pela regra de carga da Metamorfose (N13).

## N21A pronto (v0.276.0, 21/12)
- Lista `eventos` (eventos próprios: nome, duração em dias ou sem fim, `pause`, `pieces`); a Metamorfose ganhou `pause`.
- **Decidido em 21/12:** pausar o evento **pausa junto** os hábitos das peças (guarda quais pausou; só esses voltam ao religar; a pausa que a própria pessoa fez continua). O banco da Metamorfose (`metaChallenges`) é o **banco único**.
- Peças: pôr (hábito ou tarefa), trocar (no mesmo lugar) e tirar (arquiva o hábito; tarefa aberta sai, feita fica). Excluir o evento deixa hábitos e tarefas soltos.
- Hábitos "Parar de" não pausam (não cobram dia). Metamorfose pausada esconde o Desafio do mês; missões, pet e chefe seguem como estão (rever no N21C).
- Ligações: sem aviso nem widget nesta parte; Jornada fica para depois.

## N21B (21/12): a cadeia em 2 partes
- **N21B.1 pronto (v0.277.0):** Rotina → Agenda (parte 1 do M74; ver `rotinas.md`).
- **N21B.2 pronto (v0.278.0, #634):** cada peça **Todo dia** vira bloco "quando der" num modelo do evento em Rotinas (`rot-evt-<id>`, `DayModel.evento`), que entra em todo dia com rotina (como o "Todos os dias") e não aparece na escolha do modelo do dia. "Parar de" e "Uma vez" não viram bloco. Pôr, trocar e tirar peças atualizam o modelo (`syncEventoModel`); o que a pessoa mudou nos blocos fica; sem blocos, o modelo sai. Desafio do mês **Todo dia** aceito entra no Dia da Metamorfose (`addToMetaModel`). **Pausado** = `DayModel.off`: blocos fora do dia, e o `syncRoutineAgenda` tira as tarefas abertas (feitas ficam); religar esquece o `made` de hoje desses blocos, e as tarefas voltam. Eventos antigos ganham o modelo no `normalize`. Ligações: sem aviso nem widget novos; Jornada segue pelos hábitos.
- **N21C pronto (v0.279.0):** carga em pontos (1 por hábito ativo fora a base, rotina em uso na semana, desafio "uma vez" aberto e evento ativo; pausado não conta), **limite 10** (`src/carga.ts`). Trava só o que aumenta a carga: pôr peça, criar e religar evento (e a Metamorfose) e aceitar o Desafio do mês (`useCargaGuard` em `src/modules/Carga.tsx`); abre **Pause algo antes** com a lista e **Pausar** (eventos e hábitos). Medidor **Carga** em Eventos › Em andamento. Ficou de fora: a proposta da Metamorfose (regra própria do N13), criar hábito em Corpo e mente, e missões/pet/chefe com a Metamorfose pausada.

## A decidir ao especificar
- Crescer é módulo próprio ou entra em Eventos/Estudos (menu enxuto, PE2)?
- Como medir o limite de carga (tempo por dia? quantidade?).
- Ligações (padrão do app): Jornada, widgets, avisos, barra, Mapa dos módulos, prévia.
