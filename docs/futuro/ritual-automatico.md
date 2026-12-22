# Ritual no automático

> **Status: FEITO na v0.280.0 (22/12/2026).** Aprovado em 21/12 ("gostei muito, aprovado"). Item **M76** da Central. Tamanho **M**.

## A ideia (Leonardo, 21/12)
Hábito que virou ritual (66 dias feitos) já acontece sozinho na vida da pessoa. Então deve pedir **menos manutenção**: diminuir a marcação.

## Cuidado
66 dias é uma **média** (há quem leve 20, há quem leve 250), e um ritual pode se perder numa fase ruim. Por isso a marcação **diminui, mas não some**.

## Como fica
- **Ritual no automático:** sai da lista de marcar de todo dia (Hoje do Núcleo, Início, Missões de hoje) e **conta como feito** nos dias programados.
- **Conferência semanal** na **Revisão semanal**: *"Ler 10 min: ainda está firme?"*
  - **Firme**: segue no automático;
  - **Falhei uns dias**: fica anotado (os dias da semana passam a contar como não feitos? decidir na construção: o mais simples é só anotar);
  - **Perdi o ritmo**: volta a ser **hábito de marcar todo dia** (`construir`), sem perder o histórico.
- **Liga/desliga por ritual** ("Marcar todo dia"), para quem prefere continuar marcando. Padrão: automático ligado ao virar ritual (`graduate`) e para os rituais que já existem.
- **Jornada:** o ritual dá XP **uma vez por semana**, na conferência, em vez de todo dia.

## Ligações
- **Núcleo:** Hoje não lista o ritual no automático; detalhe do ritual mostra "No automático · conferido em DD/MM" e o liga/desliga.
- **Revisão semanal:** cartão novo "Rituais no automático" com as 3 respostas.
- **Jornada:** Missões de hoje sem esses rituais; XP na conferência.
- **Rotinas:** bloco ligado a ritual no automático continua aparecendo (o bloco é de horário, não de marcação).
- **Início:** sai da lista de marcar.
- **Avisos:** se a conferência da semana ficou sem resposta, aviso no sino ("Confira seus rituais").
- **Dados:** campo novo em `Habit` (ex.: `auto: boolean`, `autoChecks: { week: string; answer: 'firme' | 'falhei' | 'perdi' }[]`), com padrão no `normalize()`.
- **Design:** sem tela nova; sem prévia.

## Como ficou (v0.280.0)
- **Dados:** `Habit.auto` (períodos de/até, como as pausas) e `Habit.autoChecks` (`week`, `answer`, `at`). Os dias no automático não entram em `checks`: contam como feitos por `isDone`/`doneDays` (`src/habits.ts`).
- **Rituais que já existiam** entram no automático no dia em que o app abre nesta versão. Sugestões do app (Perfil, entrevista da Jornada) que nascem como ritual começam em "Marcar todo dia".
- **Ligados à Água ou aos Remédios:** fora do automático, porque quem marca é o registro da Saúde.
- **Conferência:** abre no domingo; dá para trocar a resposta, menos "Perdi o ritmo". **"Falhei uns dias" só anota** (decidido em 22/12).
- **Perdi o ritmo:** o histórico fica, mas a contagem para virar ritual recomeça (senão já apareceria "Pronto!"). Dá para transformar em ritual de novo quando quiser, nos detalhes.
- **Jornada:** 30 XP · 15 ouro por ritual conferido, igual para qualquer resposta (não premia mentir). Os atributos também sobem uma vez por semana.
- **Aviso** de terça a sábado (domingo e segunda já têm "Hora da revisão semanal"); some ao responder.
- **Regras** em `src/rituais.ts`, testes em `src/rituais.test.ts`.
