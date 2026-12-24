# C24: Simulação de uso de 2 semanas

Um robô usa o app como uma pessoa fictícia, dia a dia, num celular simulado (Pixel 7, português,
fuso de São Paulo), com o relógio do app avançando. **Só testa e relata**: nada foi corrigido.
Cada achado virou um item na Central.

**Situação: C24 concluída (13/12).** Achados: C25 a C30.

- Robô: `scripts/simulacao/` (manual em `scripts/simulacao/README.md`). Para repetir tudo:
  `npm run build && node scripts/simulacao/robo.cjs 15` (uns 15 minutos).
- Capturas e registro completo: `docs/simulacao/parte1/` (dias 1 a 7) e `docs/simulacao/parte2/`
  (dias 8 a 15; o `log.txt` de lá tem a rodada inteira, dias 1 a 15).
- **Parte 1 (13/12, v0.215.0):** dias 1 a 7. **Parte 2 (13/12, v0.216.0):** dias 8 a 14 (avisos, lembretes,
  backup e restaurar, Jornada) + um dia 15 extra para ver a Jornada abrir.

## Resultado final (rodada inteira, dias 1 a 15)
**271 conferências, todas bateram. 102 passos, todos deram certo. Nenhum erro no console.**
As contas de dinheiro, os dados gravados, o backup e a restauração estão certos.
Achados novos da parte 2: **C28, C29 e C30** (todos de texto ou visual, nenhum de conta errada).
O C27 foi **revisto** (ver abaixo).

## A pessoa
**Marina Duarte (fictícia)**, 31 anos, designer, mora sozinha, recebe o salário no fim do mês, tem
um cartão de crédito e quer juntar dinheiro para uma viagem. O dia 1 é **segunda, 28/12/2026**;
a virada do mês cai no dia 5.

## O que ela fez (dias 1 a 7)
| Dia | Data | O que fez |
|---|---|---|
| 1 | seg 28/12 | Pulou a montagem do app; humor (Bem); salário R$ 5.200 (já entrou); aluguel R$ 1.800 como conta fixa (vence dia 5); padaria R$ 18,50 no Pix; caixinha Viagem (meta R$ 3.000, R$ 150 por semana); hábito "Beber 2 litros de água" e marcou o dia |
| 2 | ter 29/12, 19h | Cadastrou o cartão (fecha dia 5, vence dia 12); mercado R$ 236,40 no cartão; lista "Mercado da semana" (4 itens); preço do arroz 5 kg no Super Bom (R$ 27,90); nota de presentes; dentista dia 4/1 às 10h com lembrete; marcou o hábito |
| 3 | qua 30/12 | **Esqueceu do app** (não abriu) |
| 4 | qui 31/12, 22h | Humor (Ótimo); diário "Último dia do ano"; guardou R$ 150 na Viagem; **corrigiu** a padaria para R$ 21,50; marcou o hábito |
| 5 | sex 01/01 | Ano novo; farmácia R$ 42 no débito; lançou uma despesa por engano e **apagou**; marcou o hábito |
| 6 | sáb 02/01, 15h | Notebook "Inglês para viagem" em Estudos; arroz 5 kg no Mercado Central (R$ 25,49); freela R$ 800 a receber dia 10; nota de filmes; marcou o hábito |
| 7 | dom 03/01, 20h | **Pagou o aluguel adiantado**; tirou R$ 40 da Viagem; diário; marcou o hábito; balanço |

## Resultado da parte 1 (dias 1 a 7)
**106 conferências, todas bateram. 54 passos, todos deram certo. Nenhum erro no console.**

O que foi conferido (na tela e nos dados gravados no aparelho):
- **Finanças, Despesas** (total, já pago, em aberto) em dezembro e janeiro, nos dias 1, 2, 4, 5 e 7.
  Em janeiro: R$ 2.078,40 no total (aluguel R$ 1.800 + fatura do cartão R$ 236,40 + farmácia R$ 42),
  R$ 1.842 pagos e R$ 236,40 em aberto. A compra no cartão de 29/12 caiu certinho na fatura de janeiro.
- **Receitas** (previsto, já entrou, a receber): dezembro R$ 5.200 recebidos; janeiro R$ 800 a receber.
- **Caixinhas**: R$ 150 guardados, R$ 40 tirados, total R$ 110.
- **Editar e apagar**: a padaria corrigida mudou o total de dezembro; a despesa apagada sumiu da tela,
  dos totais e dos dados.
- **Hábito**: os 6 dias marcados estão gravados; a sequência mostra 🔥 4 (31/12 a 03/01), certo,
  porque o dia 30 ficou sem marcar.
- **Dias de uso da Jornada**: 6 de 14 (o dia esquecido não conta), igual na tela e nos dados.
- **Preços**: R$ 5,58/kg no Super Bom; depois R$ 5,10/kg no Mercado Central, que passou a ser o mais barato.
- **Dados gravados**: lista, 2 notas, 2 registros no diário, compromisso, humor de 2 dias,
  notebook e 2 preços.
- **Agenda**: o dentista aparece no dia 4; a fatura no dia 12; o aluguel pago some do dia 5.

## Achados (viraram itens na Central)
1. **C25 · Ao editar um valor, os números se somam ao valor antigo** (média). No campo de dinheiro,
   tocar e digitar acrescenta os números ao que já estava: a padaria de R$ 18,50, corrigida
   digitando "2150", virou **R$ 185.021,50**. É preciso apagar tudo com ⌫ antes. Num lançamento
   novo isso não acontece (o campo começa zerado). Risco: salvar um valor absurdo sem perceber.
2. **C26 · Confirmação de excluir na janela padrão do navegador** (baixa). Excluir despesa,
   receita, caixinha, registro da caixinha, categoria, vale e cartão usa a caixinha cinza do
   navegador ("Excluir 'Teste errado'?"), fora do visual do app (preto, verde, cartões).
3. **C27 · Dica "puxe" do sino nunca sai se a pessoa não puxar** (baixa). Em 7 dias a dica ficou
   em todas as telas, pequena, encostando nas abas logo abaixo (ver `dia-07-despesas-2027-01.jpg`).
   Sugestão: sumir sozinha depois de alguns dias ou ao abrir os avisos tocando.

**Não são problemas** (o robô errou primeiro e foi ajustado): "Tirar" da caixinha fica desligado
quando ela está vazia (certo); o app lembra a última aba de Finanças; com um mercado já cadastrado,
é preciso tocar em "+ Novo" para escrever outro; produto já conhecido já vem com o pacote escolhido.

## O que ela fez (dias 8 a 15)
| Dia | Data | O que fez |
|---|---|---|
| 8 | seg 04/01, 7h50 | Abriu o sino antes do dentista; marcou o hábito **pelo sino** ("Fiz"); humor (Bem); voltou às 11h |
| 9 | ter 05/01, 8h10 | Dia de fechar o cartão: Uber R$ 32 no cartão **no próprio dia do fechamento** |
| 10 | qua 06/01, 21h | Tarefa "Renovar a CNH" para sexta; restaurante R$ 64,90 no Pix; **esqueceu o hábito**; olhou o sino às 21h e às 21h40 |
| 11 | qui 07/01, 12h30 | Diário; guardou R$ 150 na Viagem; voltou ao hábito |
| 12 | sex 08/01, 18h | Concluiu a tarefa **pelo sino** ("Feita"); **exportou o primeiro backup**; hábito pelo sino |
| 13 | sáb 09/01, 10h | **Celular novo**: abriu o app vazio e importou o backup; no celular de sempre, **apagou tudo por engano e desfez**; na lista, marcou o café (anotando o preço) e o leite |
| 14 | dom 10/01, 20h | Freela caiu ("Sim" no sino); **pagou a fatura pelo sino** ("Paguei"); balanço; Jornada |
| 15 | seg 11/01, 8h (extra) | Só abriu o app; depois marcou o hábito; a **Jornada desbloqueou** |

## Resultado da parte 2 (dias 8 a 15)
**165 conferências, todas bateram. 48 passos, todos deram certo. Nenhum erro no console.**

- **Sino (avisos).** Cada aviso apareceu e saiu na hora certa:
  - dentista "hoje às 10:00" às 7h50 e fora do sino às 11h; revisão semanal na segunda e no domingo;
  - fatura do Cartão Roxo (R$ 236,40) a partir de 05/01, 7 dias antes do vencimento (12/01), contando os dias;
  - tarefa "em 2 dias", depois "hoje"; com "Feita" ela some e fica concluída nos dados;
  - "Logo da padaria caiu?" no dia 10/01; com "Sim" a receita passa para "já entrou" (R$ 800);
  - "Paguei" na fatura: janeiro fica todo pago (R$ 2.143,30) e a fatura fica paga nos dados;
  - hábito com "Fiz" no sino: grava o dia, igual a marcar na tela;
  - "Você ainda não fez um backup" ficou do dia 8 até o primeiro backup (dia 12) e saiu logo depois;
  - aluguel já pago e freela ainda futuro **não** aparecem (certo).
- **Toques do dia** (lembretes leves): sono e água chegam no horário; o do Diário chega às 21h30.
  Ver C28 (o do sono diz "Bom dia!" à noite).
- **Me lembrar** do dentista fica gravado como ligado. Ele só avisa pelo **Google Agenda** (como diz
  o guia da Agenda); sem conta Google, o lembrete do app é o aviso do sino. Não dá para testar o
  aviso do celular no robô.
- **Cartão:** a compra no dia do fechamento (Uber, 05/01) foi para a fatura de **fevereiro**, como manda
  a regra. Fevereiro mostra R$ 1.832 (aluguel fixo R$ 1.800 que se repete + Uber R$ 32).
- **Hábito:** o dia esquecido (06/01) fica cinza e a sequência recomeça: 🔥 4 no dia 14 (07 a 10/01). Certo.
- **Backup:** o arquivo `mykhaos-backup-2027-01-08.json` tem exatamente o que está no aparelho
  (despesas, receitas, cartão, caixinha, hábito, notas, diário, agenda, tarefa, lista, preços,
  estudos, humor e dias de uso). A tela mostra "Último: 08/01/2027".
- **Celular novo:** importando o backup num aparelho vazio, tudo ficou igual ao arquivo, e Finanças de
  janeiro mostrou os mesmos R$ 2.143,30 (total) e R$ 1.906,90 (pago).
- **Apagar tudo e desfazer:** depois de apagar, 0 despesas; o botão **Desfazer "apagar tudo"** aparece
  em Configurações › Backup e devolve tudo, igual a antes (14 grupos de dados conferidos).
- **Lista com preço:** ao marcar o café, o app pergunta "Quanto custou aqui?" e grava o preço (3 preços
  no total); "Só marcar" no leite não grava preço.
- **Jornada:** no dia 14, **13 de 14** dias (por causa do dia esquecido), igual na tela e nos dados.
  No dia 15, **só abrir o app não conta** (segue 13); ao marcar o hábito vira 14 e a Jornada
  **desbloqueia** na hora, com a tela de festa (445 XP, nível 3, 223 de ouro). Certo pela regra
  ("um dia conta quando você registra algo"), mas ver C29.

## Achados da parte 2 (viraram itens na Central)
4. **C28 · Toque do sono diz "Bom dia!" à noite** (baixa). O toque "Registrar o sono" chega às 8h30 e
   fica até 22h; um dos textos é "Bom dia! Que tal anotar como você dormiu?", e ele apareceu às **20h**
   (dia 14) e às 21h40 (dia 10, outro texto). Ideia: o toque do sono só até o meio-dia, ou tirar o
   "Bom dia!" do texto. Ver `dia-14-sino-domingo.jpg`.
5. **C29 · Jornada: "Faltam 1 dia de uso" e "Use o app"** (baixa). Com 13 de 14, a tela diz
   "Faltam **1 dia**" (o certo é "Falta 1 dia"). E o título diz "Use o app em 14 dias", mas só abrir
   não conta (só conta registrar algo; isso aparece só mais abaixo, no calendário). Ideia: "Falta 1 dia"
   e "Registre algo em 14 dias…". Ver `dia-14-jornada.jpg`.
6. **C30 · Lista aberta repete o nome e tem ícones soltos no topo** (baixa). Dentro de "Mercado da
   semana", o nome aparece na barra de cima ("Listas / Mercado da semana") e de novo, grande, logo
   abaixo, com os botões de fixar e de editar soltos ao lado. Pela regra do app, no celular nada de
   caminho repetido e as ações extras vão para o ⋮. Ver `dia-13-lista.jpg`.

**C27 revisto.** A dica "puxe" do sino **some também ao abrir o sino tocando** (dia 8, primeira vez que
o robô abriu o sino). Na parte 1 ela ficou porque o robô nunca abriu o sino. O que sobra é só a dica
encostar nas abas enquanto a pessoa não abre o sino.

**Para pensar (não virou item):** a lista "Mercado da semana" tem "arroz 5 kg", mas o app não liga esse
item ao "Arroz branco 5 kg" de Preços (os nomes são diferentes), então ele aparece "sem preço" e em
"Outros". Para a pessoa é o mesmo arroz.

**Não são problemas** (o robô errou primeiro e foi ajustado): a conta fixa (aluguel) se repete todo
mês, então fevereiro já mostra R$ 1.800; o sino recalcula a cada minuto (o robô precisava recarregar
ao mudar a hora); o backup era de antes de marcar o hábito do dia 12, então o celular novo tinha um
dia a menos que o aparelho do dia 13 (certo: é o que estava no arquivo).

## Nova rodada em 23/12/2026 (v0.299.1)

O robô foi atualizado para as telas de hoje (Nova entrada, Hábito no +, aba Hábitos, editor único no
Diário, Exportar) e os **15 dias** rodaram em partes (`--de=N`). **Todas as contas bateram**, nenhum passo
falhou e nenhum erro no console, inclusive backup, celular novo, apagar tudo e desfazer, fatura paga pelo
sino e Jornada desbloqueada no 14º dia de uso.

- **Resolvidos desde dezembro (vistos na tela):** "Bom dia!" no toque do sono à noite (C28) e nome repetido dentro da lista (C30).
- **Continua:** confirmação na janela do navegador (C26, próximo item) e "arroz 5 kg" sem ligação com o preço do Arroz branco.
