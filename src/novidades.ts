/**
 * Novidades (17/12): o que mudou em cada versão, para o cartão "Novidades" do Início.
 * A cada item terminado, acrescente uma entrada NO TOPO (a mais nova primeiro), em linguagem simples.
 */
export type Novidade = { version: string; date: string; items: string[] };

export const NOVIDADES: Novidade[] = [
  { version: '0.409.0', date: '01/01', items: [
    '**Barra de baixo Fixa (opcional):** os mesmos 3 módulos em todas as telas, sem mudar ao entrar num deles. Ligue em **Configurações › Barras e navegação › Barra de baixo**. Quem não mexer continua com a **Dinâmica**, igual a hoje.',
    '**Agenda na barra Fixa:** **Calendário, Tarefas e Próximos** viram abas no topo, com **um mês só** para as três. Cada aba volta à altura em que você parou. Nos outros módulos, as ferramentas ficam no **⋮** por enquanto.',
  ] },
  { version: '0.408.0', date: '31/12', items: [
    '**Guias no computador e no tablet deitado:** as telas abertas ficam no topo, como num navegador, uma por módulo e cada uma **onde você parou**. O **×** (ou o botão do meio do mouse) fecha, e **Alt + 1 a 8** troca. Começa desligado: ligue em **Configurações › Barras e navegação › Guias**.',
  ] },
  { version: '0.407.0', date: '31/12', items: [
    '**Ajustes por aparelho:** o **computador** agora guarda os dele, e o **celular e o tablet**, os deles: **Tema**, **Texturas avançadas**, ver em **grade ou lista** e **Som das práticas**. Mudar num não muda o outro.',
    '**Um Início para cada um:** arrume os widgets no computador (quais, ordem, tamanho, cor e pilhas) sem mexer no Início do celular, e vice-versa. O conteúdo dos widgets continua o mesmo.',
    '**Configurações no computador** não mostram mais o que só serve no celular, como a barra de baixo e o GPS da caminhada.',
  ] },
  { version: '0.406.0', date: '31/12', items: [
    '**Telas do computador sem lado vazio:** em **Metas, Perfil, Humor, Travas, Carreira, Visitas, Preços** e nas **Configurações**, os cartões pequenos ficam em cima e a lista comprida vai embaixo, na largura toda, em colunas. No **Diário**, "Esta semana" virou uma faixa em cima e os registros ficam em 2 colunas. Em **Rotinas**, "Durante o dia" fica ao lado e acompanha a rolagem.',
    '**Caminho sempre à vista no computador:** "Início › Evolução" e o **⋮** ficam presos no topo ao rolar.',
    '**Botões e abas no computador** ficam do tamanho do texto, e os textos falam em **clicar**.',
  ] },
  { version: '0.405.0', date: '31/12', items: [
    '**Sincronização mais rápida:** com o app aberto nos dois aparelhos, o que você muda em um aparece no outro **em menos de meio minuto** (antes, até 5 minutos). Fotos e Google Agenda vão logo depois, sem segurar o resto.',
    '**Listas:** nas listas de **compras** e nas **listas comuns**, a caixa de adicionar agora fica **no topo** e continua à vista ao rolar, como na lista de mercado.',
  ] },
  { version: '0.404.0', date: '31/12', items: [
    '**Ordem das contas em Finanças:** em **Contas por vencimento**, a **flecha** no canto do título troca a ordem da data: **↑** mais cedo primeiro, **↓** mais tarde primeiro. O app lembra a sua escolha.',
  ] },
  { version: '0.403.0', date: '31/12', items: [
    '**Botões pequenos mais fáceis de acertar no celular:** concluir tarefa, marcar hábito e item de lista, **Semana · Mês** da Agenda e os **Ver todas** aceitam o toque um pouco em volta deles. O desenho não mudou.',
    '**Cartões pequenos do Início:** em celular estreito, nome comprido não sai mais cortado no meio da letra (Confirmações, Remédios, Guardar hoje e Estudos hoje).',
    '**Notificações:** sumiu o **fio verde** nos cantos dos avisos; ele só aparece ao arrastar.',
  ] },
  { version: '0.402.2', date: '31/12', items: [
    '**No iPhone, barra de cima mais baixa:** os botões do topo ganharam um respiro da hora e não ficam mais **embaçados**. Vale também para a nota aberta, o Diário e as telas cheias.',
  ] },
  { version: '0.402.1', date: '31/12', items: [
    '**Tarefa que se repete:** ao mudar o prazo ou excluir, **Só desta vez** ou **Esta e as próximas** abre no **menu colado no botão**, como na Agenda, e mostra a data da próxima vez. Para desistir, toque fora.',
  ] },
  { version: '0.402.0', date: '31/12', items: [
    '**No iPhone, janelas no lugar:** o topo não fica mais cortado, o formulário **não desliza para o lado** e, com o teclado aberto, a janela termina em cima dele, com o **Salvar** à vista.',
    '**No iPhone, menu firme:** abrir ou recolher o menu não puxa mais a tela de trás, e a **barra de baixo** ficou mais perto da borda.',
    '**No iPhone, falar com o app:** segure o **+** e solte: o teclado abre no **Escreva qualquer coisa…**. Toque no **microfone do teclado** e diga a frase.',
    '**Ícone do iPhone:** fundo preto e **K verde**. Ele só muda reinstalando o app na tela inicial; antes, confira **Tudo salvo no Google**.',
  ] },
  { version: '0.401.0', date: '31/12', items: [
    '**Mais menus pequenos:** 8 janelas grandes viraram o **menu colado no botão**: mudar ou excluir o que se repete (**Agenda** e **Finanças**), **horário de estudo**, **bloco da rotina**, excluir em **Estudos**, produto **sem preço**, **meta da semana**, **plano de dieta** e **Tempo livre** e **Dinheiro** no Perfil.',
    '**Em Vidro também:** com **Texturas avançadas** em **Vidro**, eles abrem no mesmo vidro do **⋮**. Para desistir, toque fora.',
  ] },
  { version: '0.400.0', date: '31/12', items: [
    '**Recolher as Notificações no computador:** na coluna da direita, cada parte tem a **sua seta**. Recolhida, **Notificações** vira uma linha com o número de avisos, e **Sempre à vista** fica com o espaço todo; e vice-versa. O **»** continua recolhendo a coluna inteira, e o app lembra a sua escolha.',
  ] },
  { version: '0.399.1', date: '31/12', items: [
    '**Cartões pequenos (P) do Início:** em telas estreitas, o texto dos botões cabe inteiro, e o **valor em dinheiro** fica numa linha só. No P de **Estudos hoje**, com revisões, os botões são **Abrir** e **Revisar**.',
  ] },
  { version: '0.399.0', date: '31/12', items: [
    '**Início no computador:** com o menu e as Notificações abertos, os cartões não saem mais cortados: **Jornada**, **Água**, **Agenda**, **Rotina de agora** e **Estudos hoje** mostram tudo.',
    '**Notebook:** o menu **Estilo** não passa mais do pé da tela; o que não couber rola dentro dele.',
    '**Textos arrumados:** a saudação usa só o **primeiro nome**, "Restaurar padrão" virou **Voltar ao padrão**, "falta 1 dia" no lugar de "faltam 1 dias", e os exemplos dentro dos campos ficaram mais curtos.',
  ] },
  { version: '0.398.0', date: '30/12', items: [
    '**Caixinhas nas Notas:** **+ Item** e o Enter voltaram a criar a linha nova, já com o cursor nela. Se você sair sem escrever, a linha some.',
  ] },
  { version: '0.397.0', date: '30/12', items: [
    '**Nada passa da borda no celular:** no iPhone, o valor em dinheiro não quebra mais no meio. Quando não cabe, a **letra diminui um pouco**, só naquele valor.',
    '**Títulos inteiros:** o título da **nota**, os itens com caixinha e o resumo do **Diário** quebram em mais linhas, em vez de sumir pela direita.',
    '**Também arrumados:** nome na **barra de baixo**, **Fatura** e **Balanço** em Finanças, **Estudos hoje** no Início, **Quase lá** na Jornada, Medidas, Preços, Materiais e a folha de **Exportar**.',
  ] },
  { version: '0.396.0', date: '30/12', items: [
    '**3 pontinhos em todas as telas:** o ⋮ agora está sempre no canto do topo, com pelo menos **Como usar** o módulo e a **busca**.',
    '**Grade ou lista:** em **⋮ › Ver em grade**, mude Contas, Cartões, Caixinhas, Listas, Grandes, Ciclos e Vagas. Cada tela guarda a sua escolha; até você mudar, tudo segue em lista.',
    '**Barra de baixo que arrasta:** com **Texturas avançadas** em **Vidro**, encoste no ícone escolhido e **arraste para o lado**. Ao soltar, a tela troca e o nome aparece rapidinho. Para cima, continua abrindo o menu.',
    '**Guia novo:** Como usar **Eventos**, em 5 passos.',
  ] },
  { version: '0.395.0', date: '30/12', items: [
    '**Diário em tela cheia:** no celular, escrever e editar um registro agora é como na nota: só o **título e o texto**, com a data apagadinha no alto e a cor pintando a tela toda.',
    '**Sair já guarda:** a seta e o voltar do celular salvam sozinhos. Registro em branco não é criado.',
    '**O resto fica no ⋮:** fotos, áudio, com quem foi o dia, resumo e cor. Ao editar, **toque na data** para mudar o dia e a hora.',
  ] },
  { version: '0.394.0', date: '30/12', items: [
    '**Selos de Estudos:** em **Jornada › Codex › Estudos**, cada área que você estuda ganha um selo. Ele é **comum** no 1º tópico explicado, **raro** na 1ª trilha inteira e **épico** no 1º curso inteiro.',
    '**Coruja por dois caminhos:** com 80 registros no **Diário** ou com **1 curso concluído** em Estudos.',
    '**Torre do Saber:** estudar no app agora conta na Campanha (tópico explicado, revisão ou 10 minutos de Foco), e cada tópico explicado é um golpe no **Guardião do Esquecimento**.',
  ] },
  { version: '0.393.0', date: '30/12', items: [
    '**Abas com toque e arraste:** com **Texturas avançadas** em **Vidro**, encoste na aba escolhida e **arraste para o lado**. Ela vira vidro, segue o dedo e a tela só troca quando você solta.',
    '**Tocar em outra aba:** a marca desliza até ela. Vale também para as opções lado a lado dentro das janelas. Deslizar a tela para trocar de aba continua igual.',
  ] },
  { version: '0.392.2', date: '30/12', items: [
    '**Listas com ícone de lista:** saiu o carrinho e entraram as **linhas com ✓**, na barra, no + e na busca. O carrinho ficou só no que é compra, como a categoria **Mercado**.',
    '**Transformar uma nota em lista:** cada categoria aparece com o **ícone dela**, em vez de todas com o carrinho.',
  ] },
  { version: '0.392.1', date: '30/12', items: [
    '**Recentes no tema claro:** o título, os nomes dos módulos e a dica do pé ficaram fáceis de ler também no **sólido** e no **Vidro fosco**.',
  ] },
  { version: '0.392.0', date: '30/12', items: [
    '**Falar segurando o + no iPhone:** uma pausa no meio da frase não apaga mais o começo, e o aviso certo aparece quando a fala falha.',
    'Se o iPhone não ouvir, abre sozinho o **Escreva qualquer coisa…**, com o que já foi ouvido e a dica do **microfone do teclado**, que entende as mesmas frases.',
    '**Em qualquer celular:** o microfone só fica **verde e grande** quando está ouvindo de verdade. Antes disso, a tela diz **Abrindo o microfone…**',
  ] },
  { version: '0.391.0', date: '30/12', items: [
    '**Mais peças em vidro:** com **Texturas avançadas** em **Vidro**, o aviso rápido (ex.: **Sincronizando…**), as miniaturas de **Recentes** e os menus **Estilo** e **Cor** da barra de edição ganham o contorno brilhante e cantos maiores.',
    '**O acesso ao Google venceu:** o botão agora diz só **Sincronizar** e, no Vidro, o aviso tem contorno laranja e o **X num círculo**.',
    '**Recentes no tema claro:** no Vidro, o título, os nomes e a dica do pé ficaram fáceis de ler.',
  ] },
  { version: '0.390.0', date: '30/12', items: [
    '**Listas de escolha no jeito do app:** em vez da lista do celular, abre o mesmo menu de Finanças, colado no campo e com a escolhida à vista. Vale em **Tarefas** (Faz parte de), **Rotinas** (Modelo de cada dia), **Preços** (Unidade), **Cartões e vales** (dias), **Memórias** e **Estudos**.',
    'Segue o seu jeito em **Texturas avançadas**: sólido, Vidro fosco ou Vidro. Horário e data continuam os do celular.',
    '**Tema automático no claro:** a etiqueta roxa (ex.: **Hábitos** nas sugestões) ficou fácil de ler.',
  ] },
  { version: '0.389.0', date: '30/12', items: [
    '**Janelas em vidro:** com **Texturas avançadas** em **Vidro**, formulários, detalhes e perguntas ficam soltos da borda, com contorno brilhante e o **X num círculo**. Salvar continua igual.',
    '**Menu inteiro** com o mesmo contorno das abas; no **lápis**, os 3 espaços da barra seguem o jeito dos outros.',
    '**Dia da Agenda:** nos três botões do pé, o ícone fica em cima e o nome embaixo. **Compromisso** não passa mais das bordas.',
    '**Diário:** o botão **Publicar atualização** agora vem na cor de destaque, como os outros de salvar.',
    '**Tema claro:** a lua do toque do sono, no **sino**, ficou fácil de ver.',
  ] },
  { version: '0.388.0', date: '30/12', items: [
    '**Notificações em vidro:** com **Texturas avançadas** em **Vidro**, no celular, cada aviso do **sino** vira uma peça solta sobre a tela desfocada. Perto do pé, os avisos vão se empilhando.',
    '**X redondo no pé:** limpa e fecha num toque só, com **Desfazer** na tela de trás. Conta vencida continua lá até você pagar.',
    '**Grupo recolhido** mostra os 3 primeiros avisos em uma linha cada, com o número no ícone.',
    'No sólido, no Vidro fosco e no computador, as notificações continuam como eram.',
  ] },
  { version: '0.387.0', date: '30/12', items: [
    '**Menu do +** com o mesmo jeito dos **3 pontinhos**: um painel só, bem arredondado, sem linhas entre as opções.',
    '**Vidro nos menus:** com **Texturas avançadas** em **Vidro** (Configurações › Aparência › Efeitos), os menus do +, dos 3 pontinhos e o **menu inteiro** também viram vidro. No Vidro fosco e no sólido, o menu inteiro continua como era.',
    '**Categoria da despesa e fonte da entrada:** a lista agora abre **flutuando**, colada no campo; o formulário e o botão Salvar não saem do lugar.',
  ] },
  { version: '0.386.0', date: '30/12', items: [
    '**Texturas avançadas:** a chave **Vidro fosco** ganhou nome novo, em **Configurações › Aparência › Efeitos**. Ligada, você escolhe entre **Vidro fosco** (o de sempre) e **Vidro**. Desligada, tudo fica sólido.',
    '**Vidro, o novo:** as barras de cima e de baixo viram **peças soltas**, mais transparentes e com brilho; o nome da tela fica numa **pílula** com a seta; abas, mês e filtros também flutuam.',
    'Para você **nada muda sozinho**: o app continua como estava até você escolher.',
  ] },
  { version: '0.385.0', date: '29/12', items: [
    '**Ajustes de cada módulo num lugar só:** em **Configurações › Ajustes dos módulos** entraram os **tempos do Pomodoro**, **peso e medidas** e, da caminhada, o **GPS**, **guardar o caminho** e o **aquecimento**. Eles continuam também nas telas de antes.',
    '**Atalho direto:** em Corpo e mente, Estudos, Tempo e Jornada, os **3 pontinhos** ganharam **Ajustes de…**, que abre no bloco daquele módulo.',
    '**Buscar ajuste** agora acha tudo isso: tente pomodoro, peso, GPS ou corpo.',
  ] },
  { version: '0.384.0', date: '29/12', items: [
    '**As mesmas palavras no app todo:** **Excluir** some de vez, **Tirar** só sai daquele lugar, **Arquivar** guarda e **Desarquivar** traz de volta. Saíram Apagar, Remover e Restaurar dos botões.',
    '**Um jeito só de perguntar antes de excluir**, dizendo o que acontece depois: contas, produtos dos Preços, notebooks e páginas, materiais, músicas, trilhas, ciclos, mapas e temas.',
    '**Foco:** excluir uma sessão do histórico agora pergunta antes.',
    '**Destravar:** depois de abrir **Coisa para agora** pelo **+**, o voltar do celular responde no primeiro toque.',
  ] },
  { version: '0.383.0', date: '29/12', items: [
    '**Voltar do celular corrigido:** ao abrir algo pelo **+** (nova despesa, novo notebook, nova lista…), um toque no voltar **fecha só a janela**. Antes, ele também saía da tela.',
    '**Menus pequenos em mais lugares:** opções de um **aviso do sino** (com a hora em que ele volta), destino de cada linha no **Despejar** e **Trocar o de hoje** nas Rotinas.',
    '**A pergunta antes de excluir** aparece no próprio menu dos **3 pontinhos** em livros, áudios da página, fichas de treino e combinados. Excluir fica sempre por último, em vermelho.',
    '**Tocar fora de um menu só fecha o menu.** Antes, o toque podia acertar o botão que estava embaixo.',
  ] },
  { version: '0.382.0', date: '29/12', items: [
    '**Categorias, uma janela só** em Finanças, Listas, Notas, Músicas, Notebooks, Cursos e Livros. Nos **3 pontinhos** de cada uma: renomear, **mudar a ordem** e excluir.',
    '**Criar categoria sem sair do formulário:** toque em **+ Nova** ao guardar um livro, uma música, um notebook ou uma lista.',
    '**Listas:** agora dá para excluir uma categoria com listas dentro. Você escolhe para qual categoria elas vão.',
    '**Biblioteca:** as categorias dos cursos e dos livros ficam no **+**, por último, como no resto do app.',
  ] },
  { version: '0.381.0', date: '29/12', items: [
    'No celular, **abrir crescendo do cartão** chegou em **Listas** e em **Estudos** (notebooks, mapas, cursos, áreas e trilhas): a tela cresce do cartão tocado e volta para ele ao sair, no ponto em que você estava.',
    '**Listas:** o voltar de dentro de uma lista agora leva para **Listas** (antes pulava direto para Notas).',
  ] },
  { version: '0.380.2', date: '29/12', items: [
    '**Nota aberta, no celular:** o botão **⋮** (e o da etiqueta) fica **aceso** enquanto o menu dele está aberto, e volta à cor normal ao fechar. Vale também na barra das notas marcadas.',
  ] },
  { version: '0.380.1', date: '29/12', items: [
    '**Nada mais some com um toque:** o app **pergunta antes** de apagar remédio, consulta, check-up, plano de dieta, medição do corpo, peça de evento e desafio do banco, e diz o que acontece depois.',
    'No que é pequeno, tem **Desfazer** no aviso: noite de sono, cochilo, combinado e entrega do trabalho, item da lista, preço anotado, opção do Humor, motivo de Quero aprender e categoria das músicas.',
  ] },
  { version: '0.380.0', date: '29/12', items: [
    '**Etiquetas em Notas**, no lugar das categorias: a nota pode ter **mais de uma**, e a lista é a mesma de **Notas** e **Ideias**. As suas categorias viraram etiquetas, sem perder nada.',
    '**Nota aberta mais limpa:** a etiqueta virou um **ícone** no topo, e a data ("Editada 14:03") ficou ao lado da seta.',
    '**Menus pequenos** no lugar das janelas grandes: etiquetas, lembrar, cor, **Transformar em…** e a pergunta antes de excluir abrem coladas no topo. Dá para **criar uma etiqueta** ali mesmo.',
    'O **menu ⋮** do app todo ganhou visual novo: cantos bem redondos, sem linhas. Com **Vidro fosco** ligado, a cor de trás aparece nele.',
    'No celular, a nota **abre crescendo do cartão** e volta para ele ao sair. A nota nova cresce do **+**.',
    'Arquivou, excluiu ou transformou sem querer? Agora tem **Desfazer**.',
  ] },
  { version: '0.378.1', date: '29/12', items: [
    '**Atalhos do menu** mais folgados: 3 por linha, com o ícone ao lado do nome e todos do **mesmo tamanho**, com ou sem Guardados.',
    '**Menu sem rolagem:** ao puxar a barra, ele sobe até aparecer inteiro. Com **Multijanelas**, subir de novo já mostra as janelas.',
  ] },
  { version: '0.378.0', date: '29/12', items: [
    '**Tarefas que se repetem:** em **Agenda › Tarefas**, o campo **Repetir** (toda semana, todo mês ou todo ano). Concluiu, a **próxima aparece sozinha**, com a data contada do prazo. O **Desfazer** volta tudo.',
    'Vale também **escrever ou falar**: "tarefa pagar a internet todo dia 5".',
    'Ao mudar o prazo ou excluir, você escolhe **Só desta vez** ou **Esta e as próximas**.',
    'No **Google Tarefas** aparece a tarefa da vez. Concluiu por lá, a próxima é criada quando o MyKhaos abrir e sincronizar.',
  ] },
  { version: '0.377.0', date: '29/12', items: [
    '**"Caiu o salário"**, falando ou escrevendo no **+**, marca como recebida a entrada que já está prevista, sem criar outra. Vale também "recebi 3200 de salário".',
    '**Botão Recaí** no cartão grande de **Hábitos de hoje**, no Início, com pergunta antes e Desfazer. A lista **Deixando** agora fica sempre à vista, e tocar no nome abre o hábito.',
    '**Como usar a Jornada:** um guia de 6 passos, no menu **⋮** da Jornada e em **Como usar o app**.',
    '**Abas e botões de escolha arredondados**, no app todo.',
  ] },
  { version: '0.376.0', date: '28/12', items: [
    '**Treinar a voz**, em **Como usar o app**: segure o **+**, fale e veja o que o app entendeu. **Nada é salvo.** Sem microfone ou sem internet, dá para treinar escrevendo.',
    '**Frases que eu entendo:** a lista por assunto, com os nomes das suas contas, cartões, remédios e hábitos. Toque numa frase para treinar com ela.',
    'Falou e virou **nota** sem querer? O cartão tem um link para as frases que o app entende.',
    '**Quem é novo** aprende a falar com o app no tutorial da barra.',
  ] },
  { version: '0.375.0', date: '28/12', items: [
    '**Jornada com o menu ⋮** no topo, em todas as telas dela: **Mudar aparência**, **Refazer a entrevista**, ligar ou desligar a **chuva**, **Pausar a Jornada** e **Buscar em tudo**. Antes, ficavam no fim da **Ficha**.',
    '**Pausar a Jornada** agora pergunta antes, para não pausar sem querer.',
  ] },
  { version: '0.374.0', date: '28/12', items: [
    '**Voz mais esperta**, falando ou escrevendo no **+**: ela conhece suas contas e cartões pelo nome. "Compra farmácia no débito conta Mercado Pago 27,50", "compra crédito PicPay roupas 3x de 47,50".',
    '**"Paguei a luz"** marca como paga a conta que já está cadastrada, sem criar outra. Vale também "paguei a fatura do Nubank".',
    '**Água, remédio e hábito** pela fala: "água 250", "meta de água", "remédio 6:30", "tomei o remédio", "marcar leitura".',
    'Faltou só a **categoria** do gasto? Toque nela ali mesmo, no cartão, e salve.',
    '**Cancelar a fala** ficou fácil: **deslize o dedo um pouco para o lado** e solte. Não precisa mais ir até o **✕**.',
  ] },
  { version: '0.373.0', date: '28/12', items: [
    '**Estudar com o Claude**, sem chave paga: em cada tópico de **Estudos**, embaixo do texto, há 3 botões. O app monta o pedido, você confere, copia, cola no Claude e traz a resposta de volta.',
    '**Explicar mais fácil:** a explicação simples vai para o fim do texto do tópico.',
    '**Criar perguntas:** você marca quais quer, e elas entram no **Revisar**. Agora cabem **6 perguntas por tópico** (eram 3).',
    '**Corrigir minha explicação:** mostra o que está certo e o que faltou. Fica na folha **Concluí** e aparece no **Revisar**.',
  ] },
  { version: '0.372.0', date: '28/12', items: [
    '**Nota em tela cheia**, no celular: ela preenche a tela, com a cor dela. Categoria, lembrete e data ficam no fim do texto.',
    '**Segure uma nota** para marcar e fixar, lembrar, trocar a cor ou a categoria, arquivar ou excluir. Toque em outras para marcar mais.',
    '**Segure e arraste** para pôr as notas na sua ordem. Editar uma nota não a leva mais para o topo.',
    '**Barra de edição** em **Notas** e no **Diário**: só aparece digitando, em uma linha, presa no teclado. Sem digitar, cor, caixinhas e Transformar ficam no **⋮** da nota.',
    '**Virar tarefa** e **Pôr na Agenda** agora ficam em **Transformar em…**.',
    '**Livros:** o ⋮ de cada livro abre um menu pequeno, colado no botão.',
  ] },
  { version: '0.371.1', date: '28/12', items: [
    '**Importar curso:** o botão verde mostra o nome inteiro do curso, mesmo quando ele é comprido.',
  ] },
  { version: '0.371.0', date: '28/12', items: [
    '**Música nos mini games:** em **Jornada › Mini games**, cada jogo ganhou a sua, baixinha e no clima dele: animada na Corrida, travessa no Ratinho, calma no Sudoku. A da **Chuva de petiscos** acelera junto com o jogo.',
    '**Respira com o pet:** um som suave que abre quando você inspira e fecha quando solta o ar.',
    '**Silenciar** agora fica no topo de **todos** os mini games.',
  ] },
  { version: '0.370.0', date: '28/12', items: [
    '**Piano do pet**, em **Jornada › Mini games**: toque nas teclas que descem e **faça a música**. Escolha entre Brilha, brilha, estrelinha, Ode à Alegria e Für Elise; ela vai acelerando. O primeiro erro tem **segunda chance**.',
    '**Siga o brilho com som:** cada cristal tem a sua nota, e a sequência vira uma melodia.',
    '**Botão de silenciar** no topo dos jogos com som. Vale para todos, e o app lembra. O volume é o de **mídia** do celular.',
  ] },
  { version: '0.369.0', date: '27/12', items: [
    '**Voz nas Rotinas:** segure o **+** e diga "pular o bloco de estudos", "terminei a leitura" ou "atrasar tudo 30 minutos". Você confere antes de salvar.',
    '**Voz nas práticas:** "começar meditação", "fazer alongamento da lombar" ou "começar caminhada" abrem a prática direto. Vale também no **Escreva qualquer coisa…**.',
    '**Transcrever, no computador:** embaixo do áudio, em **Notas**, a fala vira texto (Chrome ou Edge). Leva o tempo do áudio; você corrige e coloca na nota.',
  ] },
  { version: '0.368.1', date: '27/12', items: [
    '**2048 no computador:** arrastar com o **mouse** em cima de uma peça agora move o tabuleiro. Antes, só as setas do teclado funcionavam bem.',
  ] },
  { version: '0.368.0', date: '27/12', items: [
    '**Siga o brilho**, em **Jornada › Mini games**: os cristais acendem em ordem e você repete. A sequência cresce a cada acerto, e o primeiro erro tem **segunda chance**.',
    '**Trio de cristais:** arraste uma pedra para o lado e junte **3 iguais**. São 20 jogadas, sem tempo; o que cai e junta sozinho **multiplica os pontos**.',
    '**4 conquistas novas** no Codex: Olho de cristal, Sem piscar, Joalheiro e Reação em cadeia.',
    '**Corrida do pet:** agora anda na mesma velocidade em qualquer celular. Em telas de 120 Hz ela corria o dobro.',
  ] },
  { version: '0.367.2', date: '27/12', items: [
    '**Dia de fliperama não se apaga mais:** a conquista dos 30 minutos num dia, em **Codex › Jogos**, sumia depois de muitas partidas. Agora, conquistou, fica.',
  ] },
  { version: '0.367.1', date: '27/12', items: [
    '**Fichas dos mini games corrigidas:** depois de **600 partidas**, as fichas das mais antigas sumiam da carteira. Agora ficam guardadas, e as novas voltam a somar para quem estava preso no zero.',
  ] },
  { version: '0.367.0', date: '27/12', items: [
    '**2048 com peças da Jornada**, em **Jornada › Mini games**: deslize o dedo e junte duas iguais. O biscoito vira osso, o osso vira coxinha, e assim **até a coroa**.',
    '**Sem tempo:** saia quando quiser e toque em **Continuar partida** outro dia. São **3 desfazer** por partida, e depois da coroa dá para seguir jogando.',
    '**Fichas:** 1 a cada 1.000 pontos, até 5 por partida, nos 30 minutos do dia.',
    '**2 conquistas novas** no **Codex › Jogos**: Mestre das somas (peça 512) e Coroa do 2048.',
  ] },
  { version: '0.366.0', date: '27/12', items: [
    '**Dois mini games novos**, em **Jornada › Mini games**. **Chuva de petiscos:** arraste o dedo e o seu pet pega o que cai. A estrela vale 5; a pedra tira 2 e deixa ele tonto por um instante.',
    '**Pega o ratinho:** toque nos ratinhos que saem das tocas. O que leva **queijo** vale 3. No **ouriço**, não: ele tira 2.',
    '**Seus jogos favoritos em cima:** **segure um cartão** dos Mini games e **arraste** para mudar a ordem.',
    '**4 conquistas novas** no **Codex › Jogos**: Boca cheia, Nem um arranhão, Patinha rápida e Amigo do ouriço.',
  ] },
  { version: '0.365.0', date: '27/12', items: [
    '**O bichinho agora tem vontade própria**, em **Jornada › Mini games › Bichinho virtual**: ele anda, senta, se espreguiça e mexe no brinquedo sozinho.',
    '**Ele pede num balão** o que quer (petisco, brincar, dormir, banho, carinho). Toque no balão ou atenda com o dedo. Se não der agora, tudo bem: o balão some.',
    '**Amizade:** cada pet tem a sua. Cuidar aumenta, atender um pedido aumenta mais, e ela **nunca desce**.',
    '**Truques:** com a amizade ele aprende a **sentar, girar, dar a patinha e fingir de morto**. Ficam no botão **Truques**, no Quarto e em Lá fora. Na patinha, toque nele para bater!',
    '**4 conquistas novas** no **Codex › Jogos**. E o botão **Escovar** foi para o **Banheiro**.',
  ] },
  { version: '0.364.0', date: '27/12', items: [
    '**Brinque com o seu bichinho usando o dedo**, em **Jornada › Mini games › Bichinho virtual**. **Passe o dedo** nele: cabeça, barriga e costas reagem cada uma do seu jeito.',
    '**Petisco na boca:** arraste do botão até ele. Se soltar longe, o petisco volta e **nenhuma ficha é gasta**.',
    '**Banho de verdade:** arraste o **sabonete** e esfregue, tire a espuma com o **chuveirinho** e seque com a **toalha**.',
    '**Jogue a bolinha** em **Lá fora** (ou o brinquedo do **Quarto**): ele corre, pega, às vezes no ar, e traz de volta.',
    'Os **botões continuam**: tocar neles faz tudo sozinho, como antes.',
  ] },
  { version: '0.363.0', date: '27/12', items: [
    '**Entre na sua casa:** na **Jornada**, toque no personagem e depois na **casa** (ou em **Casa › Entrar**). A sala abre com você, o seu pet e **9 lugares** para decorar.',
    '**Móveis na Loja:** são **12**, comprados com ouro, em **Loja › Móveis**. Dá para ver como fica na sua casa antes de comprar. São só enfeite, sem bônus, e vão junto quando você muda de casa.',
    'Na sala, **toque num lugar para trocar** o móvel e **segure** para ir à Loja. Os móveis também aparecem no **Codex**.',
    '**Pet Fênix corrigido:** ganhar o pet marcava também a **Pena da fênix** como sua, com o efeito dela. Agora são separados: quem forjou a pena continua com ela; os outros voltam a ver a pena na **Forja**.',
  ] },
  { version: '0.362.0', date: '27/12', items: [
    '**Notas em áudio**, no **+** de **Notas:** grave até 10 minutos, pause, ouça antes de salvar e escolha título e categoria. Na nota, dá para avançar e ouvir em **1x**, **1,5x** ou **2x**, e escrever embaixo.',
    '**Também no Diário e nos notebooks:** no registro, **Gravar áudio** fica embaixo das fotos; na página do notebook, em **Áudios desta página**, cabem vários, cada um com nome.',
    '**Segurou o + sem internet?** Em vez de só avisar, o app oferece gravar uma nota em áudio.',
    'Os áudios ficam no aparelho e no seu **Google Drive**, como as fotos. Fechar sem salvar pergunta antes.',
  ] },
  { version: '0.361.0', date: '27/12', items: [
    '**Escrever pelo +:** todo menu do **+** começa com **Escreva qualquer coisa…** Digite "32 mercado", "dentista sexta 15h" ou "comprar leite e ovos": o app mostra o que entendeu enquanto você escreve, e é só **Salvar**. **Trocar** muda o tipo, **Corrigir** abre a janela completa, e depois ainda dá para **Desfazer**.',
    '**Jeito curto:** "uber 18,50", "salário 3000" e "500 ml de água" agora são entendidos sem "gastei" nem "reais", escrevendo ou falando no **+**.',
    '**Segure o ícone do app** no celular (Android): atalhos **Escrever**, **Gasto** e **Fechar o dia**. Podem levar alguns dias para aparecer, até o celular atualizar o app.',
    '**Compartilhar › MyKhaos** agora pergunta onde guardar: **Nota**, **Tarefa**, **Lista** ou **Filme ou série**. O mais provável já vem marcado, e o app lembra a sua última escolha em cada site.',
  ] },
  { version: '0.360.2', date: '27/12', items: [
    '**Banheiro do bichinho arrumado:** em **Jornada › Mini games › Bichinho virtual**, a banheira não esconde mais o pet. Ele fica na frente dela e, ao tocar em **Banho**, pula para dentro com o rosto acima da espuma. A **sombra** dele também voltou para o lugar.',
  ] },
  { version: '0.360.1', date: '27/12', items: [
    '**Menu do celular:** com **Guardados** à mostra, os nomes dos atalhos não quebram mais no meio (Sincronizar e Guardados).',
    '**Início:** ao guardar um módulo em **Configurações › Ajustes dos módulos**, todos os widgets dele somem do Início. Voltou o módulo, eles voltam no mesmo lugar.',
  ] },
  { version: '0.360.0', date: '27/12', items: [
    '**Seu retrato ganhou 2 cartões**, em **Evolução › Perfil › Ver o retrato**. **Conquistas:** quanto tempo você leva para alcançar uma meta, quantas ficam prontas no prazo e o seu período mais forte. A lista completa continua em **Sua história**.',
    '**Desejado × vivido:** o que você contou na entrevista e em **Conte sobre você**, comparado com o que fez nos últimos 3 meses. Um desejo escrito por você só ganha frase se houver uma **meta** ou um **estudo** com nome parecido.',
    '**No Perfil**, o cartão mostra até 3 frases, agora **no máximo 1 de cada assunto**.',
  ] },
  { version: '0.359.0', date: '27/12', items: [
    '**Quero aprender**, em **Estudos** e na **Biblioteca:** uma lista para guardar temas soltos, separados pelo motivo: **Curiosidade**, **Profissional**, **Pessoal** ou um que você criar. Só o nome é preciso; livro e link são opcionais.',
    '**Quando quiser começar**, abra o tema: **criar um curso** com o pedido já pronto, **abrir um notebook** ou **marcar um horário na Semana**. Terminou? Toque em **Já aprendi**. Nenhum tema gera aviso.',
    '**Já vem com sugestões** das suas imagens: Geopolítica, Neuroplasticidade, Epigenética, Vendas e Educação financeira. Toque em **Guardar todos** ou escolha só alguns.',
  ] },
  { version: '0.357.0', date: '27/12', items: [
    '**Seu retrato**, em **Evolução › Perfil:** frases que explicam os seus padrões dos últimos 3 meses. No **Humor**, seus melhores dias da semana, as noites curtas antes dos dias difíceis e o gasto a mais nesses dias. Nos **Hábitos**, o que **virou costume** e o que **parou**, e desde quando.',
    '**Só aparece com registro suficiente:** sem nenhuma frase, o cartão não aparece. Não concorda com uma? No **⋮** dela, em **Ver o retrato**, toque em **Não é bem assim**. As chaves de **Configurações › Inteligência** também valem aqui.',
  ] },
  { version: '0.356.0', date: '27/12', items: [
    '**7 métodos novos em Crescer › Métodos:** **Matriz de Eisenhower**, **Coma o sapo**, **3/3/3**, **Blocos de tempo**, **Tomada de decisão**, **Metacognição** e **P.A.R.A.** Todos podem **virar desafio**.',
    '**Ficha nova, Aprender:** junta os métodos para estudar e organizar ideias, com atalho para o **Revisar**, as **Notas** e os seus **notebooks**.',
    '**4 textos novos na Biblioteca do Crescer:** **Flow** e **Lei de Parkinson**, em Foco; **Viés cognitivo** e **Anti-visão**, em Mente. Eles entram também no texto do dia.',
  ] },
  { version: '0.355.2', date: '27/12', items: [
    '**Menos aviso do Google:** a faixa **O acesso ao Google venceu** agora aparece só no **Início**, no máximo **uma vez por dia**. Fechou no **X**, só volta amanhã. Para sincronizar a qualquer hora, puxe a barra de baixo para cima e toque em **Sincronizar**.',
  ] },
  { version: '0.355.0', date: '26/12', items: [
    '**Sugestões em mais lugares:** em **Notas**, uma nota curta como "Dentista terça 15h" pode ir para a **Agenda**, e uma lista de compras, para **Listas**. Em **Finanças › Despesas**, o gasto que se repete 3 meses pode virar **conta fixa**, e a categoria acima do normal, ganhar um **limite**. Em **Corpo e mente › Hábitos**, dá para **tirar o dia que não dá certo** ou **pausar por 1 semana**. Nada muda sem você tocar, e dá para **Desfazer**.',
    '**No Início**, continuam no máximo 2 por dia. O que tem dia marcado vem primeiro; depois, uma de cada assunto.',
    '**O que o app percebeu**, na **Revisão da semana:** a semana comparada com o seu normal, em hábitos, práticas, gastos e sono. Sem nada diferente, o cartão não aparece.',
    '**Para desligar um assunto**, vá em **Configurações › Inteligência › Sugestões**.',
  ] },
  { version: '0.354.0', date: '26/12', items: [
    '**Sugestões para a sua rotina:** o app compara o que está na rotina com o que você faz e sugere **mudar um horário**, **trocar o dia**, empurrar um **bloco pulado** ou pôr um **bloco novo**. Cada uma mostra como vai ficar. Nada muda sem você tocar, e dá para **Desfazer**.',
    '**Onde ficam:** no **Início**, no cartão **Para você** (no máximo 2 sugestões por dia, somando com as do perfil), e todas em **Corpo e mente › Rotinas › Semana**. Na **Revisão da semana** fica só o caminho até lá.',
    '**Agora não:** a sugestão da rotina some por 7 dias. Na segunda vez, por 30. Para desligar todas, **Configurações › Inteligência › Sugestões da rotina**.',
  ] },
  { version: '0.353.0', date: '26/12', items: [
    '**O app percebeu mais coisas sobre você:** em **Evolução › Perfil › O que o app sabe sobre você**, agora ele mostra a que horas você costuma praticar, estudar e dormir, o que você **mais faz**, o que **fica para trás** e como fica o seu **humor** com cada atividade. Cada frase diz de onde saiu, e só aparece quando há registro suficiente.',
    '**Configurações › Inteligência:** escolha **o que o app pode observar**, com uma chave para cada assunto. **Esquecer o que percebeu** faz a conta recomeçar hoje, sem apagar nada seu.',
    '**Gostou desta prática?** Para o app voltar a perguntar (ou parar), a chave agora fica em **Configurações › Inteligência**.',
  ] },
  { version: '0.352.0', date: '26/12', items: [
    '**Conte sobre você ganhou duas partes:** **Meu ritmo** (quando você rende melhor, dias mais cheios e a hora que chega em casa) e **Corpo e descanso** (o que te descansa e como anda o corpo). As sugestões de **Para você** passam a cair no dia, na hora e no tamanho certos. Fica em **Evolução › Perfil**.',
    '**O que o app sabe sobre você:** tela nova, no cartão do seu nome em **Evolução › Perfil**. Mostra o que o app **percebeu** nos seus registros e o que você **contou**, com o uso de cada resposta. No **⋮** da linha dá para corrigir ou apagar.',
    '**Gostou desta prática?** No fim de uma prática, o app pergunta **uma vez só**, no máximo uma por dia. Com **👎 Não é para mim**, ela sai das sugestões.',
  ] },
  { version: '0.351.0', date: '26/12', items: [
    '**No tablet deitado e no computador, treino e práticas em dois lados:** em **Corpo e mente › Treino** e **Mente**, a figura fica grande de um lado, e o tempo, a explicação e os botões do outro. Vale para treino em casa, alongamento, yoga, caminhada, respiração e meditação.',
    '**Ficha de treino:** o **descanso** fica grande ao lado dos exercícios, com quantas séries você já fez e qual exercício vem a seguir.',
    '**Treino em casa:** antes de começar, toque num exercício para ver como fazer e o vídeo **ao lado da lista**. **Respiração:** a contagem agora fica dentro do círculo.',
  ] },
  { version: '0.350.0', date: '26/12', items: [
    '**No computador e no tablet deitado, texto mais fácil de ler:** os textos e métodos do **Crescer**, as **notas** e o **Notebook** ficam com a linha mais curta. No Crescer, **Marcar como lido** e **Para fazer hoje** vão para o lado do texto; no Notebook, recolha o índice e os materiais também vão.',
    '**Listas abertas em duas partes:** no **mercado**, os itens de um lado e **Quanto vai sair**, **Concluir compra** e **No carrinho** do outro; na **receita**, o preparo ao lado dos ingredientes. **Trilha, ciclo e Foco** seguem o mesmo jeito.',
    '**Exportar:** as opções ficam à vista enquanto você rola a prévia. **Nova lista de mercado:** itens em duas colunas e **fichas por corredor**.',
  ] },
  { version: '0.349.0', date: '26/12', items: [
    '**Teclado no computador:** **N** abre o +, **← e →** trocam o mês ou a semana, **Ctrl + Enter** salva a janela aberta e **?** mostra a lista de atalhos. As letras não valem enquanto você escreve. O **Tab** agora fica dentro da janela aberta.',
    '**Tablet:** todo botão pequeno ficou **mais fácil de acertar com o dedo**, sem mudar o desenho, e nenhum fica com o **fundo aceso** depois do toque.',
    '**Lista de mercado:** o cartão **Quanto vai sair** não aparece mais com o pé cortado.',
  ] },
  { version: '0.348.4', date: '26/12', items: [
    '**Cursos:** importar um curso de novo também **troca as perguntas dos questionários** que foram melhoradas. As que você editou ficam como estão, e o que já foi feito continua feito.',
  ] },
  { version: '0.348.3', date: '26/12', items: [
    '**Cursos:** o texto do **Projeto**, no fim da página do curso, agora aparece **formatado**, com negrito e listas no lugar dos asteriscos.',
  ] },
  { version: '0.348.1', date: '26/12', items: [
    '**Cursos:** importar um curso de novo também **conserta os links** dos materiais que mudaram de endereço, sem repetir nada e sem mexer no que você escreveu.',
  ] },
  { version: '0.348.0', date: '26/12', items: [
    '**No computador e no tablet deitado:** abrir uma **vaga, reunião, projeto, pessoa, meta, remédio ou consulta** agora mostra um **painel pela direita**. A lista continua à vista: clique em outro item e o painel troca. Se houver algo não salvo, ele pergunta antes.',
    '**Compromisso, tarefa, despesa e remédio novo** abrem em **duas colunas**, com menos rolagem.',
    '**Menu do +** abre **colado no +**, como no celular. No tablet deitado, o + foi para o **pé da coluna de Notificações** e não tapa mais os cartões.',
  ] },
  { version: '0.347.0', date: '25/12', items: [
    '**Estudos revisado de ponta a ponta:** no **curso**, dá para seguir para a próxima trilha e tocar em **Concluí este tópico** sem precisar incluir nada no ciclo antes.',
    '**Importar Estudos:** a tela não mostra mais **"Algo deu errado"** depois de importar, e o **Desfazer** aparece.',
    '**Materiais da página:** o material que você cria ali já volta marcado. "Fontes" agora se chama **Materiais** em todo o módulo.',
  ] },
  { version: '0.346.0', date: '25/12', items: [
    '**Exportar e importar Estudos:** em **Estudos › ⋮**, baixe um arquivo só com os seus estudos e traga para outro aparelho. Ele **junta** com o que já está lá, sem apagar nada; onde o texto é diferente nos dois lados, você escolhe com qual ficar (ou com os dois). Dá para **desfazer**.',
  ] },
  { version: '0.345.0', date: '25/12', items: [
    '**Exportar em Word:** no notebook, em **⋮ › Exportar (PDF ou Word)**, escolha **Word** e baixe um arquivo que dá para mudar. Vai com capa, sumário com as páginas, listas, caixinhas de marcar, imagens, mapas e fontes. Vale também para os **cursos**.',
  ] },
  { version: '0.344.0', date: '24/12', items: [
    '**Índice no notebook:** ao lado do texto aparecem as **páginas** e os **títulos**, com um traço em **onde você está**. Toque para pular até o trecho. Vale também nos textos dos **cursos**.',
    'No computador ele fica à esquerda e dá para recolher; no tablet, é o botão **Índice**; no celular, fica em **⋮ › Índice**. Os títulos vêm do menu **Estilo**, na barra do texto.',
  ] },
  { version: '0.343.0', date: '24/12', items: [
    '**Capa do notebook:** em **Estudos › Meus notebooks**, abra um notebook e toque em **⋮ › Editar notebook** para escolher a **cor** e o **ícone** da capa.',
    '**Categorias dos notebooks:** no **+** de **Meus notebooks**, crie categorias. Cada uma vira uma prateleira que abre e fecha, e os notebooks dos **cursos** ficam separados dos seus.',
  ] },
  { version: '0.342.0', date: '24/12', items: [
    '**Meta de sono:** no cartão **Sono**, em **Corpo e mente › Hoje**, a noite e os **cochilos** enchem a mesma barra. A meta muda no fim da tela.',
    '**Plano de sono:** no **+** de **Corpo e mente**, programe horários de dormir e cochilar por alguns dias. O **sino** lembra meia hora antes, e no fim você vê o **planejado** e o **registrado**.',
  ] },
  { version: '0.341.0', date: '24/12', items: [
    '**Remédio com pausa:** em **Corpo e mente › Saúde › Remédios**, escolha **Com pausa** para a cartela de 21 dias com 7 de descanso. Na pausa, nada é cobrado.',
    '**Estoque de remédios:** anote **quantos ainda tem**. Cada **Tomei** desconta sozinho, e o **sino** avisa 7 dias antes de faltar.',
    '**Fotos juntos:** no perfil de cada pessoa, em **Pessoas**, aparecem as fotos do **Diário** em que ela foi marcada.',
    '**Hora da refeição:** ligue **Refeições** em **Configurações › Notificações** para o sino lembrar nos horários do seu plano de **Dieta**.',
    '**Como usar o app:** o número de passos de cada guia agora está certo.',
  ] },
  { version: '0.340.0', date: '24/12', items: ['**Inglês Completo está completo (C2):** a última parte. A **palavra exata**, **ironia e humor**, escrever com a **sua voz**, entender **sotaques** da Escócia à Nigéria, ser a **pessoa do meio** entre duas línguas e **ler contos e poemas**. São **68 aulas** e **7 provas**, e um projeto no fim: **30 dias vivendo em inglês**. Em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar parte nova**; o que você já fez fica igual.'] },
  { version: '0.339.0', date: '24/12', items: ['**Inglês Completo, parte nova (C1):** inglês avançado. As formas que dão **ênfase**, as **expressões** que o nativo usa sem perceber, **apresentar sem roteiro**, ler **textos longos** e responder a eles, e as provas de **Cambridge, IELTS e TOEFL**, com um plano de oito semanas. São **62 aulas** e **5 provas**. Em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar parte nova**; o que você já fez fica igual.'] },
  { version: '0.338.0', date: '24/12', items: [
    '**Sincronizar agora, no topo:** quando o acesso do Google vence, uma faixa aparece em **qualquer tela**. Um toque volta a sincronizar; o **X** fecha.',
    '**Tarefa que faz parte de um objetivo:** na tarefa, escolha em **Faz parte de**. Ela aparece no objetivo, em **Evolução › Grandes**, sem mudar o progresso dele.',
    '**Chuva junto com o compromisso:** o aviso **Hoje vai chover** agora diz qual compromisso cai no mesmo período.',
    '**Parte nova do Inglês:** quem já tem o curso recebe um aviso no **sino**. Tocar nele abre **Importar curso**.',
    '**Como usar Notas:** guia de 6 passos, no **⋮** de Notas e em **Como usar o app**.',
  ] },
  { version: '0.337.0', date: '24/12', items: ['**MyKhaos também nos cursos:** em **Estudos**, os cursos sobre o app, o Claude e o GitHub agora dizem **MyKhaos**, até os que você já importou. Seu progresso e suas anotações continuam iguais.'] },
  { version: '0.336.0', date: '24/12', items: ['**Ícone novo do MyKhaos:** um **K** no fundo verde. A haste reta é a ordem, e o laço é o caos. No celular, ele pode demorar um pouco para aparecer.'] },
  { version: '0.334.0', date: '24/12', items: ['**Nome novo: MyKhaos**, meu caos organizado. Mudou no app inteiro, no **Compartilhar** do celular, no arquivo de backup e na sua **agenda e lista do Google**, que são renomeadas sozinhas. Seus dados continuam iguais. **Feche e abra o app em todos os aparelhos.** O nome embaixo do ícone pode demorar um pouco para mudar.'] },
  { version: '0.333.0', date: '24/12', items: ['**Humor do dia fica no Início com o Diário trancado:** com o PIN no **Diário**, o widget mostra só os **5 rostos**, para marcar num toque. Depois ele diz só **Anotado**, com **Mudar** e **Desfazer**. O humor marcado, a semana e a média aparecem quando você digita o PIN.'] },
  { version: '0.332.0', date: '24/12', items: ['**Inglês Completo, parte nova (B2):** trabalhar em inglês. Conduzir uma **reunião**, discordar com jeito, **negociar**, apresentar slides, entender **podcasts e palestras**, e escrever **e-mails e relatórios**. Na gramática, o que podia ter sido, recontar conversas e os verbos do escritório. São **53 aulas** e **4 provas**. Em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar parte nova**; o que você já fez fica igual.'] },
  { version: '0.331.0', date: '24/12', items: ['**Esquilo de cara nova:** na **Jornada**, ele ganhou **rabo curvo e peludo**, rosto maior e uma **noz** nas patas, nas 3 cores (**Ruivo**, **Cinza** e **Dourado**). O nome que você deu e a cor que escolheu continuam iguais.'] },
  { version: '0.330.0', date: '24/12', items: ['**Inglês Completo, parte nova (B1):** contar o que você já viveu, falar com **"se"**, ler uma vaga, montar o currículo e **ensaiar a entrevista de emprego**, entender podcasts, conversar por dez minutos e escrever um artigo. São **48 aulas** e **4 provas**. Em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar parte nova**; o que você já fez fica igual.'] },
  { version: '0.328.0', date: '24/12', items: ['**Inglês Completo, parte nova (A2):** contar o que aconteceu, falar de planos, **resolver problemas em viagem, lojas e na farmácia**, falar ao telefone, convidar, opinar e escrever um e-mail. São **43 aulas** e **4 provas**. Em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar parte nova**; o que você já fez fica igual.'] },
  { version: '0.327.0', date: '24/12', items: ['**Expandir as Notificações:** no computador, a seta ao lado do **»** abre as **Notificações** na coluna inteira, e **Sempre à vista** vira uma linha embaixo. Toque de novo, ou nessa linha, para voltar. O app lembra a sua escolha.'] },
  { version: '0.326.0', date: '24/12', items: ['**Uma largura só no computador e no tablet:** todas as telas agora ocupam o mesmo espaço, e o título e o **+** não pulam mais de lugar ao trocar de tela.', '**Diário em duas partes:** em tela grande, os registros ficam à esquerda e **Esta semana** à direita. **Tarefas**, **Próximos**, **Rotinas**, **Tempo**, **Configurações** e outras listas aparecem em **2 colunas**.', '**Menu recolhido alinhado:** os ícones voltaram ao centro da faixa. Em **Como usar o app**, a lista de guias voltou ao visual do app.'] },
  { version: '0.325.0', date: '24/12', items: ['**Topo da Jornada menor:** a faixa com o seu rosto, nível, 🔥, **ouro** e **cristais** agora tem **uma linha só**, metade da altura, e sobra mais tela para o jogo. O número do **XP** passou para a **Ficha**.'] },
  { version: '0.324.0', date: '24/12', items: ['**Estudou, está marcado:** com **10 minutos de Foco**, o horário do dia em **Estudos › Ciclos › Semana** fica feito, o tempo entra na **meta da semana** e o bloco **Estudos** da rotina é concluído. **Concluir um tópico** em qualquer lugar também marca.', '**Hábito de estudar sozinho:** edite o hábito e, em **Ligado a uma prática**, escolha **Estudos**.', '**Reunião que se repete:** em **Carreira**, a próxima aparece sozinha quando o dia passa, com os **combinados** em aberto. Combinado que virou **tarefa** é concluído junto com ela.', '**Vagas com menos digitação:** avançar a etapa tira o passo que já passou, e encerrar como **Contratado** abre o **Novo emprego** já preenchido, com a opção de ir para o **Currículo**.'] },
  { version: '0.323.0', date: '24/12', items: ['**Inglês Completo, o primeiro curso do app:** em **Estudos › Biblioteca › ⋮ › Importar curso**, toque em **Adicionar**. Ele começa do zero e já vai até o **A1**: como estudar, os sons para quem fala português, gramática em uso, vocabulário por situação, ouvir, falar, ler e escrever, com **perguntas para revisar** e **provas**. Quando sair uma parte nova, o cartão avisa, e o que você já fez fica igual.'] },
  { version: '0.322.0', date: '24/12', items: ['**Com quem foi o dia já conta como Vi:** no **Diário**, marcou a pessoa no registro, o encontro fica anotado em **Pessoas** no dia dele (com **Desfazer**). O sino não pergunta de novo, e ela aparece na **Revisão da semana**.', '**Encontro marcado segura o aviso:** com um compromisso com a pessoa na **Agenda**, o sino e o widget **Faz tempo que não vê** esperam.', '**Escreva do seu jeito nos widgets:** no **+ Tarefa** e no **+ Compromisso** do **Início**, escreva **"dentista sexta 15h"** ou **"pagar a internet sexta"** e o app preenche o dia, a hora e o resto.'] },
  { version: '0.321.0', date: '24/12', items: ['**Lista de mercado com o preço certo:** escreva do seu jeito (**"arroz 5 kg"**, **"leite 1 L"**) e o item já entra ligado ao produto que você tem em **Preços**, com quantidade, corredor e preço. Se não for ele, toque em **Desfazer**.', '**Qual é?:** quando há mais de um possível (Arroz branco e Arroz integral), a pergunta aparece embaixo do item: um toque escolhe, e o app lembra da resposta. Itens **já na lista** só ganham a sugestão. Para trocar depois, toque no item e veja **Produto em Preços**.'] },
  { version: '0.320.0', date: '24/12', items: ['**Roupas e botas com desenho próprio:** no **Arsenal**, na **Loja** e no **Codex** da **Jornada**, cada ícone agora parece com o que você veste. As **armaduras** têm cara de armadura, e as **5 botas** são diferentes umas das outras.', '**Baús, casa e castelo:** o **baú de prata** ficou todo prateado, a **Casa de pedra** ganhou porta de madeira e telhado azul, e o **Castelo** aparece inteiro na cena.'] },
  { version: '0.319.1', date: '24/12', items: ['**Filtros numa linha só:** as fichas de filtro voltaram a ocupar **uma linha**, e sobra tela para o conteúdo. **Deslize para o lado** para ver as outras. Vale no **Codex** e no **Arsenal** da Jornada, em **Tarefas**, **Metas**, **Pessoas**, **Crescer**, **Saúde** e **Estudos**.'] },
  { version: '0.319.0', date: '24/12', items: ['**Fechar o dia:** uma folha só para a noite, com o **humor**, uma linha ou **Três coisas boas**, e o resumo **Seu dia** pronto (hábitos, tarefas, treino, sono, água e gastos). Escolher o rosto e tocar em **Fechar o dia** já basta. Abra pelo aviso das **21:30**, pelo **+** do **Diário** ou, das 20h às 4h, pelo widget **Humor do dia**. No **domingo**, ela leva à **Revisão da semana**.', '**Fichas marcadas sozinhas:** no **Humor**, **Exercício** entra nos dias com treino ou caminhada, e **Sono**, quando você dormiu menos de 7h, mais de 9h ou acordou cansado. Toque para tirar: ela não volta naquele dia.', '**Seu dia no Diário:** o resumo aparece no registro mais recente de cada dia, inclusive nos antigos.'] },
  { version: '0.318.0', date: '24/12', items: ['**Jornada de cara nova:** personagem, roupas, pets, casas, cenário, baús, mapa e chefões foram **redesenhados**, com mais detalhe e tudo na mesma proporção. Seus itens, cores, nível e ouro continuam iguais.', '**Cada região com a sua entrada:** ao abrir a Jornada, a animação muda conforme a região da **Campanha** em que você está. O **pote da caixinha** aparece na cena e enche conforme a meta.', '**Vencer o chefe dá o pet:** Lobo (Floresta), Sapinho (Pântano), Golem (Montanha) e Dragãozinho (Castelo). Já venceu um deles? O pet está esperando.', '**Missão do dia no Início:** o widget **Jornada** cumpre a missão com **um toque** e leva aos baús. Na semana, missão nova: **começar 5 coisas** no **Destravar** (+25 XP).'] },
  { version: '0.317.0', date: '24/12', items: ['**Desligar o "Chutar o balde":** não quer mais ver o convite todo dia? Em **Configurações › Início**, desligue **Dia livre (Chutar o balde)**. Ele some do **Início** e do **⋮**; dá para ligar de novo quando quiser.'] },
  { version: '0.316.0', date: '24/12', items: ['**Despesa com menos toques:** no **+ › Despesa**, a **categoria do último gasto** já vem marcada, logo abaixo do valor, e a **descrição** é opcional: vazia, a despesa entra com o nome da categoria. É digitar o valor e tocar em **Salvar despesa**. Em **Conta fixa** e **Parcelada**, a descrição continua obrigatória.'] },
  { version: '0.315.0', date: '24/12', items: ['**Hábitos e remédios no Início:** se você já usa os dois, o **Início** mostra o cartão **Marcar com 1 toque**. Toque em **Pôr no Início** no que quiser, e o widget entra perto da **Água** e do **Sono**. **Agora não** fecha o cartão, e ele não volta a sugerir o mesmo.'] },
  { version: '0.314.0', date: '24/12', items: ['**Saúde em 1 toque:** em **Corpo e mente › Hoje**, **Segui tudo hoje** marca as refeições que faltam (depois, mude só as exceções), **Tomei os das 08:00** marca os remédios da mesma hora, **Foi assim** confirma os horários do sono e **Bati a meta** completa a água. Todos com **Desfazer**.', '**No Início e na rotina:** os widgets **Água**, **Sono** e **Remédios** ganharam os mesmos botões, e os remédios já podem ser marcados na linha deles em **Rotinas**.', '**Hábitos que se marcam sozinhos:** ligue o hábito da **dieta** em **Corpo e mente › Saúde › Dieta** (dia todo respondido, com até 1 exceção) e o de **dormir no horário** no fim da aba **Hoje** (15 minutos de tolerância).'] },
  { version: '0.313.1', date: '24/12', items: ['**Curso importado de novo:** quando um curso ganha **perguntas, questionários e provas**, importe outra vez em **Estudos** e eles entram nos tópicos que você já tem, sem mexer nas suas anotações. Nos tópicos **já concluídos**, as perguntas vão direto para o **Revisar**.'] },
  { version: '0.313.0', date: '24/12', items: ['**Marcar uma vez só:** marcou o **hábito**, o bloco dele na **rotina** já fica feito, e vice-versa; desfazer também vale nos dois. A **água** entra junto: bater a meta conclui o bloco, e **Feito** no bloco completa a água do dia. **Vou dormir** conclui o bloco do **sono**.', '**Já treinei hoje:** em **Corpo e mente › Treino**, um toque conta o treino da semana sem abrir a ficha e marca o hábito e o bloco. Marcar o hábito ligado a **Treino** faz o mesmo.', '**Fiz tudo:** na ficha de treino, marca **todas as séries** de uma vez. Desmarque o que não fez e toque em **Terminar treino**.'] },
  { version: '0.312.0', date: '24/12', items: ['**Caminhada com GPS:** na tela **Preparar**, ligue **Medir com GPS** para ver os **km** e o **ritmo** enquanto anda, e escolha uma **meta em km** se quiser. Funciona com a **tela acesa**; na esteira, deixe desligado.', '**Desenho do caminho:** o resumo mostra por onde você passou e avisa se faltou sinal; dá para **corrigir os km**. O desenho só fica salvo se você ligar **Guardar o caminho**; depois, veja em **Corpo e mente › Treino › Ver caminho**.'] },
  { version: '0.311.0', date: '24/12', items: ['**Caminhada e corrida do seu jeito:** em **Corpo e mente › Treino**, tocar em Caminhada abre a tela **Preparar**, e nada conta antes de você começar. Escolha **Caminhada**, **Com trote** (o celular vibra na hora de trocar) ou **Corrida**, com **meta de tempo** e **aquecimento** se quiser.', '**Durante e no fim:** contagem **3, 2, 1**, tela sempre acesa e **segure 1 segundo para parar**. No resumo, anote os km para ver o **ritmo** e toque em **Salvar e alongar** para o alongamento de 5 minutos.'] },
  { version: '0.310.0', date: '24/12', items: ['**Filmes e séries em Listas:** toque no **+ › Filme ou série** para guardar o que quer ver, com **onde assistir**, link, nota e quem indicou. Em série, o **+1 ep** marca onde você parou. Para abrir a lista: **⋮ › Filmes e séries**.', '**Compartilhar para o app:** no Android, com o app instalado, toque em **Compartilhar › MyKhaos** no Instagram, no TikTok ou no YouTube, e o link já vem preenchido. Se o MyKhaos não aparecer lá, espere um dia ou **instale o app de novo**.'] },
  { version: '0.309.0', date: '24/12', items: ['**Metas, Pessoas e Meus notebooks em grade:** agora com **2 cartões por linha**, e o nome aparece inteiro. Prefere como era? No **⋮** de cada tela, toque em **Ver em lista**; cada uma guarda a sua escolha.'] },
  { version: '0.308.0', date: '24/12', items: ['**Treino e Mente em grade:** em **Corpo e mente**, as **fichas de treino**, os **alongamentos**, as aulas de **yoga**, as **meditações** e as **respirações** aparecem em **2 cartões por linha**. Prefere como era? No **⋮** da tela, toque em **Ver em lista**; vale para as duas abas.'] },
  { version: '0.307.0', date: '24/12', items: ['**Barra de cada módulo do seu jeito:** em **Configurações › Barras e navegação › Barra do módulo**, escolha o que fica à **esquerda** e à **direita** da casa do módulo (ex.: **Cartões** ou **Caixinhas** em Finanças, **Biblioteca** em Estudos). No celular, a ferramenta que sair da barra fica no **⋮** do módulo. **Voltar ao padrão** desfaz.'] },
  { version: '0.306.0', date: '23/12', items: ['**Backup com senha:** em **Configurações › Backup**, ligue **Proteger com senha**. Ao exportar, você cria a senha (e uma **dica**, se quiser), e o arquivo só abre com ela; vale também em **Exportar para o Drive**. **Guarde bem a senha:** sem ela, aquele arquivo não abre mais. Backups antigos continuam abrindo.', '**App mais protegido:** o app só roda o **próprio código** e o login do Google.'] },
  { version: '0.305.0', date: '23/12', items: ['**PIN só em alguns módulos:** em **Configurações › Segurança e privacidade**, com o PIN ligado, escolha **Só módulos** e marque quais (ex.: **Finanças** e **Diário**). O conteúdo deles também some do **Início**, da **Agenda**, da **Busca** e dos **avisos** até você digitar o PIN.'] },
  { version: '0.304.0', date: '23/12', items: ['**PIN para abrir o app:** em **Configurações › Segurança e privacidade**, crie um PIN de **4 números**. Vale só para o aparelho em que você ligar, e você escolhe quando ele volta a pedir: **na hora, 1, 5 ou 30 minutos** fora do app. Esqueceu? Entre com a **mesma conta Google** e crie outro.'] },
  { version: '0.303.0', date: '23/12', items: ['**Endereço em Pessoas:** em **Editar**, abaixo do telefone, anote o endereço (texto ou link do Google Maps). No perfil, o cartão **Contato** mostra o endereço e o botão **Ver no mapa**. A **Busca** também acha a pessoa por ele.'] },
  { version: '0.302.0', date: '23/12', items: ['**Sincronizar gasta menos internet:** com a **conta Google** ligada, a cada mudança sobe para o Drive **só a parte que mudou**, e não mais tudo. O outro aparelho também baixa só isso. A **cópia inteira** continua lá, renovada uma vez por dia, e um aparelho ainda na versão antiga segue sincronizando.'] },
  { version: '0.301.0', date: '23/12', items: ['**App mais leve ao salvar:** a cada toque, o aparelho grava **só a parte que mudou**, e não mais tudo. Seus dados passam sozinhos para o jeito novo na primeira abertura, com uma **cópia de reserva** do que havia antes. **Backups antigos** continuam abrindo.', '**Tarefa da rotina com data nova:** mudou o dia pelo **Google Tarefas** ou por **adiar 1 semana** na **Metamorfose**, ela **não some mais** na virada do dia.'] },
  { version: '0.300.0', date: '23/12', items: ['**Confirmação com a cara do app:** ao **excluir**, no lugar da janela cinza do navegador, sobe uma janela do próprio app, com o que acontece depois e o **botão vermelho**. Para desistir: **Cancelar**, tocar fora ou **voltar**.', '**Tarefa da rotina adiada pelo sino:** ao escolher outra data no aviso, ela **não some mais** no dia seguinte.'] },
  { version: '0.299.1', date: '23/12', items: ['**Novidades menores:** este cartão mostra só as **3 mais novas**, em poucas linhas. O resto fica em **Ver todas** e no **⋮ › Novidades**.', '**Tarefa criada pela rotina:** ao **editar**, ela continua ligada ao bloco da rotina (feita num lugar, feita no outro). Se você mudar o **prazo para outro dia**, ela vira uma tarefa comum e não some na virada do dia.'] },
  { version: '0.299.0', date: '23/12', items: ['**Virar tarefa e Pôr na Agenda:** no **⋮** de uma **nota**, de uma **ideia**, de um registro do **Diário** e de um **combinado de reunião**. O título já vem preenchido, e a tarefa ou o compromisso guarda o **link de volta**.', '**Como usar Carreira e Evolução:** dois guias novos, no **⋮** de cada módulo e em **Como usar o app**.', '**Nota larga no computador:** a nota aberta ocupa a largura toda; em **monitor grande**, fica ao lado da lista.', '**Primeiro toque:** tocar logo ao abrir o app agora vale de primeira.', '**Links conferidos:** os links dos seus textos e das vagas só abrem endereços **http** e **https**.'] },
  { version: '0.298.0', date: '23/12', items: ['**Revisão com Saúde e Carreira:** em **Evolução › Revisões**, a semana mostra o **sono médio**, os dias na **meta de água**, os dias com **todos os remédios**, as **consultas** feitas, as **reuniões** e as **entregas**. Só aparece o que você usou.', '**Confere o preço?** Ao anotar um preço **3 vezes acima ou abaixo** do normal daquele produto, o app avisa e mostra o valor de costume. Dá para salvar assim mesmo.', '**Do aviso para o app:** cada aviso no **Google Agenda** ganhou o link **Abrir no app**, que abre direto a conta, a tarefa, o compromisso ou o remédio.', '**Opções todas à mostra:** nos formulários, as fichas de escolher (loja, forma de pagamento, categoria, etiqueta) **quebram linha**, sem precisar rolar para o lado. Os filtros das listas seguem numa linha só.'] },
  { version: '0.297.0', date: '23/12', items: ['**Compromisso que se repete:** na **Agenda**, ao criar ou editar um compromisso, escolha em **Repetir**: toda semana, todo mês ou todo ano, com ou sem data para acabar. Ao mudar ou excluir, o app pergunta se vale **só este dia** ou **este e os próximos**.', '**Escreva do seu jeito** (e a voz no **+**) agora entende **"academia toda segunda 19h"**, **"todo dia 5"** e **"todo ano 20/11"**.'] },
  { version: '0.296.1', date: '23/12', items: ['**Agenda em dia na hora:** marcou uma **entrega** em **Tarefas**, ela sai da Agenda e dos Próximos **sem reabrir o app**; desmarcou, ela volta. Vale também para o que vem de **Saúde** e de **Estudos**.', '**Currículo em PDF no celular:** as opções **Clássico, Resumido e Moderno** não aparecem mais cortadas.', '**Leitura do dia:** é o novo nome do widget **Para hoje**, do Crescer.'] },
  { version: '0.296.0', date: '23/12', items: ['**Suas fichas de treino:** em **Corpo e mente**, toque no **+ › Ficha de treino** e monte a sua, **em branco** ou **copiando uma pronta**, com exercícios, séries, repetições, carga e descanso. Elas ficam na aba **Treino**, acima das prontas; no **⋮** da ficha dá para **editar, duplicar ou excluir**.'] },
  { version: '0.295.0', date: '23/12', items: ['**Mais telas na largura toda:** no **computador** com as colunas recolhidas (**«** e **»**), em monitor grande e no **tablet**, também mostram os cartões em **2 colunas**: **Humor, Memórias, Listas, Compras, Preços, Evolução, Eventos, Estudos, Ciclos, Carreira, Vagas, Pessoas, Crescer e Métodos**. A ordem de **Personalizar cartões** vale nas duas. No celular nada muda.'] },
  { version: '0.294.0', date: '23/12', items: ['**Módulos na largura toda:** no **computador** com as colunas recolhidas (**«** e **»**), em monitor grande e no **tablet**, **Finanças, Contas, Controle, Agenda, Corpo e mente e Progresso** mostram os cartões em **2 colunas**. A ordem de **Personalizar cartões** vale nas duas. No celular nada muda.'] },
  { version: '0.293.0', date: '22/12', items: ['**Notificações sempre à vista:** no **computador** e no **tablet deitado**, os avisos e os toques do dia ficam numa **coluna à direita**. O **»** recolhe a coluna numa faixa, e o **sino** de lá abre de novo. No tablet, abrir o menu recolhe a coluna.', '**Início em telas maiores:** no **notebook** com os menus abertos e no **tablet em pé**, os widgets voltam ao **tamanho certo**, em 4 colunas. No celular nada muda.'] },
  { version: '0.292.0', date: '22/12', items: ['**Exportar para o Drive:** em **Configurações › Backup** e em **Carreira › Currículo › Exportar em PDF**, um toque salva o arquivo na pasta **Central Pessoal** do seu Google Drive, que você vê e pode compartilhar. O currículo vai em **PDF pronto**, no modelo escolhido; salvar de novo **atualiza o mesmo arquivo**. Na primeira vez, o Google pede a sua permissão.'] },
  { version: '0.291.0', date: '22/12', items: ['**Anexar PDF e imagem:** na página do notebook (**Arquivos desta página**), na **reunião** (slides) e na **vaga** (**Currículo e arquivos enviados**). Até **20 MB** cada. Toque no arquivo para **abrir no app**, aumentar, compartilhar ou baixar. Com a conta Google ligada, eles vão para o seu Drive e aparecem nos outros aparelhos. Não entram no arquivo de backup.'] },
  { version: '0.290.0', date: '22/12', items: ['**Segure o + e fale:** "gastei 35 no mercado", "dentista sexta às 15h", "tarefa pagar o IPVA", "nota ideia de presente", "bebi meio litro de água" ou "comprar leite e ovos". **Soltou**, o app mostra **O que entendi** e você escolhe **Salvar**, **Corrigir** ou **Cancelar**; **Trocar** muda o tipo. Para desistir, arraste até o **✕**. Tocar no + continua abrindo o menu. Precisa de internet, e na primeira vez o celular pede para liberar o microfone.', '**Escreva do seu jeito:** no topo de **novo compromisso** e **nova tarefa**, escreva **"dentista sexta 15h"** e o app preenche título, data, hora e local.'] },
  { version: '0.289.0', date: '22/12', items: ['**Rotina de agora virou widget** do Início, nos tamanhos **P, M e G**: mostra o bloco de agora com **Feito** e **Pulei** num toque (com Desfazer) e, no G, os próximos. Ele entra **no topo**; **segure** para mudar o lugar, o tamanho ou tirar. À noite, pergunta **como vai ser a noite**.', '**Widget Vagas:** suas vagas em andamento, com **Etapa ›** para avançar num toque. Para pôr no Início: **⋮ › Personalizar › + Adicionar widget › Carreira**.'] },
  { version: '0.288.0', date: '22/12', items: ['**Tornar lembrete:** no sino, cada **Toque do dia** (sono, água, Diário…) pode virar **lembrete**: escolha o **texto**, os **dias** (só hoje, todo dia, dias úteis ou os seus) e os **horários**. Com o Google Agenda ligado, **o celular avisa com o app fechado**. Os lembretes aparecem em **Agenda › Próximos** e mudam também em Configurações › Notificações. O que você já fez no dia não é lembrado.'] },
  { version: '0.287.0', date: '22/12', items: ['**Metamorfose, tentar de novo sem culpa:** em Eventos, com o compromisso assinado, um hábito que **parou há 7 dias ou mais** ganha **Recomeçar menor** (ou **Pausar** e **Deixar ir**), e o app conta **quantas vezes você voltou a tentar**.', '**Eu sou alguém que…:** cada dia vivido é um **voto** na sua frase. O app conta sozinho pelos treinos, gastos, sono, tarefas e outros; se ele não viu, **toque na frase**. No **encerramento**, você lê a sua **carta** antes da retrospectiva, que agora mostra as retomadas e os votos.'] },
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
