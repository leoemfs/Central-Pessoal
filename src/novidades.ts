/**
 * Novidades (17/12): o que mudou em cada versão, para o cartão "Novidades" do Início.
 * A cada item terminado, acrescente uma entrada NO TOPO (a mais nova primeiro), em linguagem simples.
 */
export type Novidade = { version: string; date: string; items: string[] };

export const NOVIDADES: Novidade[] = [
  { version: '0.286.0', date: '22/12', items: ['**Metamorfose, uma nova versão de mim:** em Eventos, diga **quem você quer ser** ("Eu sou alguém que…"), escreva uma **carta** para você e veja **o que ficou pelo caminho** (hábitos, estudos, caixinhas, metas e tarefas parados): **Retomar menor** ou **Deixar ir**. Se a sua Metamorfose já começou, é um cartão opcional.', '**Primeiro passo hoje:** ao assinar o compromisso, cada escolha vira uma ação de **até 5 minutos**. O **ovo da borboleta** só nasce com o primeiro passo feito.'] },
  { version: '0.285.1', date: '22/12', items: ['**Corrigir valor ficou fácil:** nos campos de dinheiro, **tocar no valor seleciona tudo** e o primeiro número já substitui o antigo.', '**Listas:** dentro de uma lista, **Fixar no Início** e **Editar lista** agora ficam no **⋮**, e o nome não aparece mais repetido no celular.', '**Pequenos acertos:** o toque do sono não diz mais "Bom dia" à noite, a **Jornada** bloqueada explica que conta o dia em que você **registra algo**, e a dica **puxe** do sino saiu de cima das abas.'] },
  { version: '0.285.0', date: '22/12', items: ['**Fazer junto, no Destravar:** durante os 2 minutos, o seu **pet** fica lendo ao lado do cronômetro. **Tocar nele** troca pelo seu **personagem**; sem a Jornada, aparece um **bonequinho**. Para tirar, use o **⋮** do Destravar. Em **Travas**, dois resumos do mês: **O que mais travou** e **Quando você mais começa** (manhã, tarde ou noite). Só informação, sem nota.'] },
  { version: '0.284.0', date: '22/12', items: ['**Novo módulo Destravar**, para **começar**: ele mostra **uma coisa só** da sua Agenda, você escolhe o **primeiro passo bem pequeno** e toca em **Começar 2 min**. Começar já vale: **10 XP e 3 ouro** na Jornada, até 3 vezes por dia. Se travar, **Não agora** pergunta o motivo sem cobrança e sugere um jeito. Em **Despejar**, tire tudo da cabeça e depois cada linha vira **tarefa**, **nota** ou **agora**. Fica no menu (puxe a barra) e tem o widget **Agora só isso** para o Início.', '**Destravar e Crescer juntos:** no fim de um texto do Crescer, **Fazer agora** leva a ideia para **Agora só isso**. Em **O que travou?**, **Ler 1 min** abre um texto sobre aquilo. E o método **GTD** ganhou o atalho **Despejar a cabeça**.'] },
  { version: '0.283.0', date: '22/12', items: ['**Crescer no Início:** novo widget **Para hoje**, com o texto do dia, nos tamanhos **P, M e G**. Para pôr: Personalizar cartões › **+ Adicionar widget** › Crescer. A **Busca** agora acha os **textos e métodos**. Na **Jornada**, marcar o texto do dia como lido dá **+1 de Sabedoria**, uma vez por dia. E em Configurações › Notificações dá para ligar o toque **Ler o texto do dia** (começa desligado).'] },
  { version: '0.282.0', date: '22/12', items: ['**Métodos viram desafio:** em Crescer › Métodos, abra um método e toque em **Virar desafio**. Já vêm **peças prontas** para marcar, a duração (**7, 21, 30 dias ou sem fim**) e a sua **carga** antes e depois. **Aceitar desafio** cria o evento com os hábitos e as tarefas; se passar de 10, o app pede para pausar algo antes. O método em uso aparece em **Aplicando agora** na casa do Crescer e com o selo **Aplicando** na lista.'] },
  { version: '0.281.0', date: '22/12', items: ['**Crescer, módulo novo:** um **texto curto por dia** sobre foco, rotina, mente, autocuidado e dinheiro, com **Ler tudo** e **Salvar**. Na barra dele, a **Biblioteca** junta os **30 textos** por tema (com **Salvos** e **Lido**) e **Métodos** explica seis jeitos de se organizar: **Kaizen, Hábitos atômicos, Modo Caverna, Pomodoro, Estoicismo e GTD**. Abra pelo menu (puxe a barra para cima).'] },
  { version: '0.280.0', date: '22/12', items: ['**Ritual no automático:** hábito que virou ritual sai da lista de marcar e **conta como feito** (os rituais que você já tinha também). A partir do **domingo**, a **Revisão semanal** pergunta **Ainda está firme?**: **Firme**, **Falhei uns dias** (só anota) ou **Perdi o ritmo** (volta a ser hábito de marcar, com o histórico guardado). Na **Jornada**, cada conferência dá **30 XP e 15 ouro**, seja qual for a resposta. Prefere marcar? Abra o ritual em Corpo e mente › Hábitos e ligue **Marcar todo dia**.'] },
  { version: '0.279.0', date: '21/12', items: ['**Trava de sobrecarga:** em Eventos › Em andamento, o medidor **Carga** soma **1 ponto** por hábito, rotina em uso, desafio aberto e evento ativo (sono e água não contam; pausado também não). O limite é **10**: acima dele, o app **não deixa** pôr peça, criar ou religar evento, nem aceitar o Desafio do mês, e mostra **Pause algo antes** com a lista do que dá para pausar ali mesmo.'] },
  { version: '0.278.0', date: '21/12', items: ['**Eventos montam a sua rotina:** cada desafio **todo dia** de um evento vira um bloco **quando der** num modelo com o nome do evento, em Rotinas, que entra **em todo dia** junto com o modelo do dia. O **Desafio do mês** aceito na Metamorfose entra no **Dia da Metamorfose**. **Pausou o evento**, os blocos saem do dia e as **tarefas abertas** que eles criaram saem da Agenda (as feitas ficam); religou, tudo volta.'] },
  { version: '0.277.0', date: '21/12', items: ['**Rotinas preenchem a Agenda:** em Rotinas › Modelos, cada bloco ganhou **Gera na Agenda**: **Tarefa** (com subtarefas, ex.: limpeza de domingo → **Lavar banheiro** e **Trocar lençóis**) ou **Compromisso** (no horário do bloco). Elas aparecem **no dia**, e o **feito vale nos dois lugares**: concluir as tarefas marca o bloco, e marcar o bloco conclui as tarefas. Pulou o bloco ou o dia, as abertas saem.'] },
  { version: '0.276.0', date: '21/12', items: ['**Eventos do seu jeito:** pelo **+** de Eventos, crie um evento (ex.: **Modo Caverna · 30 dias**) e ponha **desafios do banco como peças**: tocar na peça **troca** ou **tira**, sem refazer o evento. Cada evento, e a Metamorfose também, ganhou a **chave ativo · pausado**: pausar pausa os hábitos dele juntos e **não apaga nada**; ao religar, eles voltam.'] },
  { version: '0.275.0', date: '20/12', items: ['**Cards de vídeo:** link do **YouTube** ou **YT Music** vira card com capa em **Materiais** e nas fontes do notebook (com **Assistir no YouTube** e **✓ Vista**). No editor, **cole o link** e escolha **Inserir como card**. Nova tela **Músicas de estudo** (⋮ de Estudos) para guardar playlists, e o **Foco** ganhou **Tocar playlist**. Tocar abre no app do YouTube.'] },
  { version: '0.274.0', date: '20/12', items: ['**Desafios de Economia ligados ao resto do app:** cada desafio aparece em **Objetivos** como uma meta (e dá para criar um pelo + de lá); a **Revisão semanal** mostra quanto cada desafio guardou e rendeu na semana; e na **Jornada** chegar a **25, 50, 75 e 100%** da meta dá **30 XP e 15 ouro** em cada marco.'] },
  { version: '0.273.0', date: '20/12', items: ['**Desafios de Economia, previsão e simulação:** a tela do desafio ganha o cartão **Previsão**: a data em que você chega à meta no seu ritmo (e se fica dentro do prazo). Em **Editar**, informe como a caixinha rende (**CDI**, **poupança** ou **taxa fixa**) e o cartão mostra o rendimento estimado **bruto e líquido** (depois do IR), até hoje e na meta. É uma **estimativa, não garantida**.'] },
  { version: '0.272.0', date: '20/12', items: ['**Desafios de Economia, saldo e rendimento:** no ⋮ do desafio, **Atualizar saldo**: digite o saldo do banco, o app mostra a diferença e pergunta o que ela é: **rendimento** (conta para a meta, sem sair da conta), **dinheiro de fora** ou **outro ajuste**. Quando o rendimento completa a meta, os quadradinhos que faltam ficam **azuis**, cobertos pelo rendimento.'] },
  { version: '0.271.0', date: '20/12', items: ['**Desafios de Economia, lembretes:** o **Dia de guardar** aparece no sino, no widget **Guardar hoje** e nas missões da Jornada (guardar no período dá a mesma recompensa do plano da caixinha). Na tela do desafio: **Guardei · Outro valor · Adiar · Pular**, sem dívida (o que não foi guardado não acumula). O valor sugerido segue o prazo (o que falta ÷ as vezes até lá) ou, sem prazo, um quadradinho médio; em **Editar** dá para pôr ou tirar o prazo e escolher o valor sugerido.'] },
  { version: '0.270.0', date: '20/12', items: ['**Desafios de Economia:** em Finanças › Caixinhas, o **+ › Desafio de economia** (ou **Transformar em desafio** numa caixinha) cria uma **grade de quadradinhos** com valores variados que somam a meta. Ao **Guardar**, o app marca os quadradinhos que o valor fecha (dá para trocar tocando); o que sobra vira **crédito**. Tirar dinheiro desmarca só o necessário. No ⋮: Editar, Sortear de novo, Retirar, Pausar, Concluir, Arquivar e Histórico.'] },
  { version: '0.269.0', date: '17/12', items: ['**Dia livre:** ligado, vira uma **barra fininha** que vai enchendo até o fim do dia. Depois de usar, o convite "Hoje eu chuto o balde" descansa 72h; arrastado para o lado, volta amanhã. Nesses casos, chute o balde pelo **⋮ do Início**.'] },
  { version: '0.268.0', date: '17/12', items: ['**Novidades no Início:** a cada atualização, este cartão mostra o que mudou. Todas ficam em ⋮ › Novidades.'] },
  { version: '0.267.0', date: '16/12', items: ['**Estudos › Livros:** anexe PDF ou EPUB e leia no app, com marca de página e "continuar de onde parou".'] },
  { version: '0.266.0', date: '16/12', items: ['**Estudos › Materiais:** as Fontes viraram uma aba da Biblioteca (sites, vídeos e PDFs de apoio).'] },
  { version: '0.265.0', date: '16/12', items: ['**Estudos:** novo "Como usar" em 5 passos e casa mais limpa, com o cartão **Hoje**.'] },
  { version: '0.264.0', date: '16/12', items: ['**Estudos na Jornada:** concluir tópicos, revisar e fazer provas agora dão XP e atributos.'] },
  { version: '0.263.0', date: '16/12', items: ['**Estudos › Importar:** escolha o que vem no curso (perguntas, questionário, prova, projeto, materiais).'] },
  { version: '0.262.0', date: '16/12', items: ['**Estudos › Explicar e Revisar:** ao concluir um tópico, explique com suas palavras; as perguntas voltam para revisar com o tempo.'] },
  { version: '0.261.0', date: '16/12', items: ['**Estudos › Página do curso:** progresso, "Começar o curso" e tudo do curso num lugar só.'] },
  { version: '0.260.0', date: '16/12', items: ['**Estudos › Biblioteca:** abas Cursos · Livros · Materiais, cada curso importado vira um cartão nas prateleiras.'] },
];

/** A versão mais nova com novidade. */
export const LATEST = NOVIDADES[0].version;

/** Versão de quem já usava o app antes do cartão (vê as novidades de Estudos). */
export const BEFORE_NEWS = '0.259.1';

/** Compara versões "a.b.c": negativo se a < b, 0 se iguais, positivo se a > b. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((n) => Number(n) || 0);
  const pb = b.split('.').map((n) => Number(n) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** Novidades ainda não vistas (mais novas que `seen`), da mais nova para a mais antiga. */
export function pendingNews(seen: string, list: Novidade[] = NOVIDADES): Novidade[] {
  return list.filter((n) => compareVersions(n.version, seen) > 0);
}
