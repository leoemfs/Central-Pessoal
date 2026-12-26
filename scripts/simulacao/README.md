# Robôs que usam o app

Dois robôs: o da **simulação de 2 semanas** (C24, logo abaixo) e o de **Estudos** (N11.5, no fim).

# Robô da simulação de uso (C24)

Um robô que usa o app como uma pessoa fictícia (Marina), dia a dia, num celular simulado
(Pixel 7, português, fuso de São Paulo). Ele **só testa e anota**: não muda o código do app.

## Como rodar
```
npm run build
node scripts/simulacao/robo.cjs 15          # dias 1 a 15 (o número é o último dia)
node scripts/simulacao/robo.cjs 15 --de=8   # recomeça no dia 8, com os dados do fim do dia 7
```
Leva uns 5 minutos para 15 dias (dá para rodar em partes: `robo.cjs 5`, depois `robo.cjs 10 --de=6`…).
Cada rodada apaga a `saida/` da anterior. O `--de=N` usa o que ficou guardado em `scripts/simulacao/estados/`
(fora do Git) na última rodada que passou pelo dia N-1: serve para ajustar um dia sem refazer os anteriores. O resultado fica em `scripts/simulacao/saida/` (fora do Git):
- `log.txt`: cada passo (✓ deu certo, ✗ falhou) e cada conta (`=` bateu, `≠` não bateu);
- `relatorio.json`: o mesmo, organizado por dia, com os erros do console;
- `capturas/`: fotos da tela (`dia-NN-*.jpg`), inclusive de cada passo que falhou.

## Como funciona
- `robo.cjs`: sobe o `vite preview`, abre o celular simulado e muda o relógio do app para cada
  dia (só a data e a hora; o resto do navegador segue normal). Os dados ficam guardados de um dia
  para o outro, como num celular de verdade. Também guarda os erros do console e as confirmações
  do app (`r.confirmar()` toca no "sim"); se surgir uma janela do navegador, ela entra como erro.
- `rotina.cjs`: quem é a pessoa, o que ela faz em cada dia e as conferências. Ela leva um
  **caderno** com o que espera ver (despesas, receitas, caixinhas, hábitos, dias de uso) e o robô
  compara com a tela e com os dados gravados no aparelho.
- O dia 1 é **28/12/2026** (segunda): a virada do mês cai no dia 5. No dia 3 a pessoa "esquece"
  o app (não abre).

## Para mudar ou continuar
- Dia novo: acrescente em `DIAS` (em `rotina.cjs`) com `n`, `titulo`, `hora` e `passos`.
- Passo novo: `['nome', (r) => acao(r, ...)]`. As ações prontas ficam no começo de `rotina.cjs`.
- Se uma tela do app mudar de nome ou de botão, o passo falha com captura; ajuste a ação.
- Dias 8 a 14 (parte 2): sino de avisos e toques do dia, tarefa, compra no dia do fechamento do cartão,
  backup, **celular novo** (um segundo aparelho vazio que importa o backup), apagar tudo e desfazer,
  e a Jornada. O dia 15 é extra: mostra que só abrir o app não conta e a Jornada abrindo.
- `r.hora('11:00')` avança o relógio no mesmo dia e recarrega a página (o sino só recalcula a cada minuto).
- `r.outroCelular()` abre um segundo aparelho vazio com o mesmo relógio do dia.

# Robô de Estudos (N11.5)

Usa Estudos do começo ao fim em **7 cenários**, no celular (Pixel 7) e no computador ao mesmo tempo. Resultado e achados em `docs/futuro/estudos-testes-de-uso.md`.
```
npm run build
node scripts/simulacao/estudos.cjs               # tudo, cerca de 1 minuto
node scripts/simulacao/estudos.cjs celular 1     # só o celular, cenários 1 a 5
node scripts/simulacao/estudos.cjs computador 6  # só o computador, cenários 6 e 7
```
- Cenários **1 a 5** são a mesma pessoa em dois dias (escolher, estudar, explicar, lembrar, praticar); **6 e 7** são outra pessoa, com dois aparelhos (anotar, levar).
- A saída fica em `saida/estudos/` (fora do Git): `log.txt` e uma foto por passo.
- Um passo que falha para aquele cenário, com foto; tela de "Algo deu errado" também conta como falha.
- O curso de teste está no começo do arquivo (`CURSO`): no celular ele chega com o ciclo da 1ª trilha; no computador, sem ciclo.
