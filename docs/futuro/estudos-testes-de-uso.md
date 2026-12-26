# N11.5: testes de uso de Estudos

> Situação: **pronto (v0.347.0)**. Um robô usou Estudos como uma pessoa, do começo ao fim, num **celular** (Pixel 7) e num **computador** (1280 px), com o relógio do app avançando de um dia para o outro.
> O documento original com os 7 cenários não está no repositório. Os 7 abaixo foram montados pelo caminho atual do módulo (`estudos-definitivo.md`): escolher, estudar, explicar, lembrar, praticar, anotar e levar.

| # | Cenário | O que a pessoa faz | Celular | Computador |
|---|---|---|---|---|
| 1 | Escolher | Abre Estudos vazio, importa um curso, começa | ✅ | ✅ |
| 2 | Estudar | Estudar agora, 25 min de Foco, monta a rotina da semana, vê na Agenda | ✅ | ✅ |
| 3 | Explicar | Conclui o tópico, explica, responde o questionário | ✅ | ✅ |
| 4 | Lembrar | No dia seguinte o sino avisa; responde as revisões | ✅ | ✅ |
| 5 | Praticar | Prova da trilha, projeto (chega à Carreira), termina o curso | ✅ | ✅ |
| 6 | Anotar | Notebook livre: página, subpágina, texto formatado, material, mapa; abre a mesma página no outro tamanho de tela | ✅ | ✅ |
| 7 | Levar | Exporta, importa em outro aparelho, texto diferente dos dois lados, desfaz | ✅ | ✅ |

**Resultado final:** todos os passos e todas as conferências certos, sem erro no console.

## O que os testes acharam (tudo corrigido na v0.347.0)
1. **Importar Estudos mostrava "Algo deu errado"** (sério; veio na v0.346.0): em Chrome novo, depois de tocar em **Importar** os dados entravam certos, mas a tela caía e o **Desfazer** sumia. Causa: a rolagem automática até "Conferir" devolve uma promessa no Chrome novo.
2. **O curso parava no fim da 1ª trilha** (sério): curso que chega com ciclo só da 1ª trilha (os do app e os feitos com o nosso prompt) não tinha **Concluí este tópico** nas trilhas seguintes, e a bolinha mandava tocar num botão Começar que não existia. Agora, ao estudar, marcar ou concluir, a trilha do tópico entra sozinha num ciclo (`markCourseTopic` em `src/curso.ts`).
3. **Material criado dentro da página não ficava ligado a ela:** voltava desmarcado, e Salvar guardava a página sem ele. Agora volta marcado.
4. **Leitor de tela em inglês** nas caixinhas do texto. Agora diz, por exemplo, "Passagem: a fazer".
5. **Nomes antigos:** "Fontes" virou **Materiais** em todas as telas de Estudos (o resto do módulo já dizia assim desde o M71b); os textos do notebook vazio e do Começar o curso dizem o que acontece de verdade.

## O que não foi testado
Envio para o Drive, voz, livros em PDF e os cursos grandes do app (o curso de teste tem 2 trilhas e 4 tópicos). Tela de toque de verdade: o celular é simulado.

## Para repetir
`npm run build && node scripts/simulacao/estudos.cjs` (cerca de 1 minuto). Detalhes em `scripts/simulacao/README.md`.
