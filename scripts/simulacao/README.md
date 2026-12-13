# Robô da simulação de uso (C24)

Um robô que usa o app como uma pessoa fictícia (Marina), dia a dia, num celular simulado
(Pixel 7, português, fuso de São Paulo). Ele **só testa e anota**: não muda o código do app.

## Como rodar
```
npm run build
node scripts/simulacao/robo.cjs 7     # dias 1 a 7 (o número é o último dia)
```
Leva uns 8 minutos para 7 dias. O resultado fica em `scripts/simulacao/saida/` (fora do Git):
- `log.txt`: cada passo (✓ deu certo, ✗ falhou) e cada conta (`=` bateu, `≠` não bateu);
- `relatorio.json`: o mesmo, organizado por dia, com os erros do console;
- `capturas/`: fotos da tela (`dia-NN-*.jpg`), inclusive de cada passo que falhou.

## Como funciona
- `robo.cjs`: sobe o `vite preview`, abre o celular simulado e muda o relógio do app para cada
  dia (só a data e a hora; o resto do navegador segue normal). Os dados ficam guardados de um dia
  para o outro, como num celular de verdade. Também guarda os erros do console e as confirmações
  do navegador.
- `rotina.cjs`: quem é a pessoa, o que ela faz em cada dia e as conferências. Ela leva um
  **caderno** com o que espera ver (despesas, receitas, caixinhas, hábitos, dias de uso) e o robô
  compara com a tela e com os dados gravados no aparelho.
- O dia 1 é **28/12/2026** (segunda): a virada do mês cai no dia 5. No dia 3 a pessoa "esquece"
  o app (não abre).

## Para mudar ou continuar
- Dia novo: acrescente em `DIAS` (em `rotina.cjs`) com `n`, `titulo`, `hora` e `passos`.
- Passo novo: `['nome', (r) => acao(r, ...)]`. As ações prontas ficam no começo de `rotina.cjs`.
- Se uma tela do app mudar de nome ou de botão, o passo falha com captura; ajuste a ação.
- A parte 2 (dias 8 a 14: Jornada, avisos, backup) roda os dias 1 a 14 de uma vez.
