# C24: Simulação de uso de 2 semanas

Um robô usa o app como uma pessoa fictícia, dia a dia, num celular simulado (Pixel 7, português,
fuso de São Paulo), com o relógio do app avançando. **Só testa e relata**: nada foi corrigido.
Cada achado virou um item na Central.

- Robô: `scripts/simulacao/` (manual em `scripts/simulacao/README.md`). Para repetir:
  `npm run build && node scripts/simulacao/robo.cjs 7`.
- Capturas e registro completo desta rodada: `docs/simulacao/parte1/` (22 capturas + `log.txt`).
- **Parte 1 (13/12, rodada na v0.215.0):** dias 1 a 7. **Parte 2:** dias 8 a 14 (Jornada, avisos, backup e restaurar).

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

## Resultado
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

## Para observar na parte 2
- Os avisos do sino foram de 3 para 7 em 5 dias sem a pessoa abri-los: ver se fazem sentido.
- Lembrete do dentista (dia 4/1), fatura do cartão (dia 12), freela a receber (dia 10).
- Jornada desbloqueia com 14 dias de uso: com o dia esquecido, chega a 13 no dia 14.
