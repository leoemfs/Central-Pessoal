# Ritual no automático

> **Status: APROVADO em 21/12/2026** ("gostei muito, aprovado"). Item **M76** da Central. Tamanho **M**.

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
