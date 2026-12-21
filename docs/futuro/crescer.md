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
- **N21B.2 (próximo):** evento ativo gera a rotina a partir das peças (modelo do evento, como o Dia da Metamorfose); desafio aceito entra no evento; **evento pausado tira as tarefas abertas** (as feitas ficam). Mexe em `eventos.ts` e `rotinas.ts`.

## A decidir ao especificar
- Crescer é módulo próprio ou entra em Eventos/Estudos (menu enxuto, PE2)?
- Como medir o limite de carga (tempo por dia? quantidade?).
- Ligações (padrão do app): Jornada, widgets, avisos, barra, Mapa dos módulos, prévia.
