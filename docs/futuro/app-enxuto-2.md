# Projeto Enxuto 2.0: menos módulos, mais abrangentes

> **Status: APROVADO, em construção por pacotes.** **Corpo e mente + E84: feito na v0.239.0 (15/12). Evolução: feito na v0.240.0 (15/12). Tempo e Eventos: feito na v0.244.0 (15/12). E85 (Listas em Notas): feito na v0.245.0 (15/12).** Projeto concluído: 11 módulos. Nome "Evolução" confirmado; Memórias no Diário com tela "Em breve" até ser especificada (com prévia).
> **Retorno da prévia (15/12):** o Leonardo gostou de tudo, **menos de juntar Diário e Notas** (continuam separados). A prévia ainda mostra "Escritos"; vale o que está aqui.
> Prévia simples: https://claude.ai/artifact/HNZPAL4eH87TkUDaKVWKFZ
> Prévia do menu (capturas do app real): https://claude.ai/artifact/4w8N1VLsZLna6ZZtNpKB9n
> Prévia navegável, hoje × enxuto lado a lado: https://claude.ai/artifact/VNWwefwcnKM2P1TmF9kXCo
> Prévia 2, telas por dentro: https://claude.ai/artifact/R1zbyY9YPVFE9NjUWqRpqV (abas, telas internas, menu do + e o caminho de quem já usa: aviso único, favoritos trocados sozinhos, endereços antigos)

## Pedido do Leonardo (15/12)
Juntar mais coisas: verificar repetições e criar módulos mais abrangentes. Ele gosta de itens separados, mas está "um pouco extasiado de funções".

**Princípio:** juntar portas, não itens. Cada coisa continua separada numa **aba própria**, com os mesmos dados. Diminui só o número de entradas no menu.

## Repetições encontradas e fusões propostas
| Fusão | Repetição de hoje | Abas sugeridas |
|---|---|---|
| **Núcleo + Saúde → Corpo e mente** (a mais forte) | Água, sono e remédios da Saúde marcam hábitos do Núcleo; corpo e rotina nos dois | Hoje (rotina) · Hábitos · Treino · Saúde |
| ~~Diário + Notas → Escritos~~ **(recusado, 15/12)** | Os dois são texto seu; o editor único (E82) já vai unir as ferramentas; "Três coisas boas" (Mente) já vira registro do Diário | Diário · Notas · Humor |
| **Objetivos + Você + Revisão → Evolução** | Metas em Objetivos, Você (já movidas no E5), Carreira e desafios da Metamorfose; revisões na Revisão semanal, no Diário e na Metamorfose | Metas (com selo de origem) · Revisões · Perfil |

## Pacote extra: Listas entra em Notas (E85, ideia do Leonardo, 15/12)
Prévia simples: https://claude.ai/artifact/P19Vt9z8pUSg7tFoHQNAfD
- "Listas como módulo separado está sobrando": Notas e Listas oferecem quase a mesma coisa e podem trabalhar juntas.
- Na barra de Notas, **Arquivados** sai (vai para o ⋮ de Notas) e o espaço vira **Listas**, com as fichas das categorias.
- Listas sai do menu principal (de 12 para 11 módulos).
- **Decidido na prévia (15/12, aprovado):** Compras e Preços viram **abas** dentro de Listas (**Listas · Compras · Preços**, com fichas das categorias); Receitas no ⋮ de Listas; o nome no menu continua só **Notas**. Construir depois de Tempo e Eventos, numa sessão própria. Ligações a conferir: Finanças (despesa "Mercado · loja"), Corpo e mente (receitas da dieta, compras da semana), Início (listas fixadas), Busca, favorito Listas e endereços antigos.

## Trocas de lugar (pedido do Leonardo, 15/12)
- **Tempo vira atalho da gaveta:** a tela continua igual; sai da lista de módulos. O uso diário fica no widget do Início e no aviso de chuva do sino.
- **Eventos sobe a módulo:** a Metamorfose dura o ano todo (missões mensais, revisões de 3 e 6 meses, chefe). Abas: Em andamento · Anteriores. Metas da Metamorfose continuam aparecendo em Evolução, com o selo.

## Resultado
De **14 para 12** módulos: Finanças, Agenda, Listas, Estudos, Carreira, Pessoas, Jornada, Diário, Notas, Eventos, Corpo e mente, Evolução.
**Ficam como estão:** Finanças, Agenda, Listas, Estudos, Carreira, Pessoas, Jornada, Diário e Notas (assunto próprio, sem repetição).

## Decidido na prévia navegável (15/12)
- **Revisão sai do Diário** e vai para Evolução › Revisões.
- **Progresso + Registros viram uma tela só** em Corpo e mente (hábitos, água, sono, treino, peso).
- **Diário, 3º espaço da barra: Memórias** (Humor · Diário · Memórias). Ideia do Leonardo: rever registros daquele dia em outros anos e os registros com fotos. **A especificar** (com prévia) no pacote Evolução, quando a Revisão sair. O Buscar não vai para a barra: já está no ⋮.
- **Construção aprovada e liberada**, começando pelo pacote Corpo e mente.
- **Menu (prévia aprovada):** grade 3 × 3 (Corpo e mente · Listas · Estudos / Carreira · Evolução · Notas / Pessoas · Eventos · Jornada) + 3 favoritos na barra; atalhos Ajustes · Como usar · Sincronizar · Você · Tempo.

## E84: segurar e arrastar no menu (aprovado 15/12)
Prévia: https://claude.ai/artifact/XqHUV1M7CDNeDBdYCQUVFZ
- Segurar meio segundo um módulo ou atalho solta o item; arrastar faz os outros abrirem espaço deslizando; soltar fixa a posição.
- **Sem tremer**, sem mudar tamanho ou cor: só a posição. Módulos entre si, atalhos entre si.
- Toque rápido abre, como hoje; rolar o menu continua funcionando (mexer o dedo antes do meio segundo é rolagem).
- O lápis fica só para escolher os favoritos da barra; as setas de ordem saem. A ordem vai para os dados (com padrão no `normalize()`).

## Ligações: pacote Corpo e mente + E84 (15/12)
Núcleo + Saúde viram **um módulo só**, com o id interno `nucleo` (para não mexer nos dados: hábitos, `health`, favoritos e ordem do menu seguem iguais). O nome na tela vira **Corpo e mente**.
1. **Jornada:** nada muda. Hábitos dão XP e atributos como hoje (`jornada/missions.ts`); água na meta e remédios em dia seguem dando +3 RES. Missões que levam ao Núcleo ou à Saúde passam a abrir Corpo e mente. Funciona com a Jornada desligada.
2. **Widgets:** os mesmos do Início ("Saúde (água e sono)", "Hábitos de hoje", "Práticas da semana", "Sequência"); só o destino do toque muda para Corpo e mente (aba certa). O cartão "Saúde" passa a pertencer ao módulo Corpo e mente (some se ele for desligado).
3. **Avisos e notificações:** os mesmos (hábito em risco, toques de água e sono, doses de remédio, consultas e check-ups). Só o link "Abrir" muda de lugar; nada novo no sino.
4. **Barra e subabas:** barra **Rotinas · Corpo e mente · Progresso**. Casa com abas **Hoje · Hábitos · Mente · Treino · Saúde** (a aba Saúde mantém as partes Dieta · Remédios · Consultas · Medidas). **Hoje** junta "Rotina de hoje" com o Hoje da Saúde (água, sono, remédios, consulta). **Progresso + Registros numa tela só**: o Progresso ganha a parte de Saúde (água, sono, remédios, dieta, peso) que estava nos Registros. Menu do + único: primeiro **Registrar** (água, sono, dose, treino feito), depois **Criar** (hábito, rotina, remédio, consulta, ficha de treino) e, separado, Categorias.
5. **Outros módulos:** usa Você (hábitos sugeridos, horários de sono) e Listas (receitas da dieta); entrega para Agenda (hábitos, consultas e check-ups), Revisão (cartão "Núcleo" vira "Corpo e mente"), Humor (dias com treino), Google Agenda (doses), Busca (hábitos, remédios, consultas, agora sob "Corpo e mente"). **Endereços antigos** (`#/saude`, `#/saudehoje`, `#/saudereg`, `#/saudedia`, `#/saudehist`, `#/nucleo/mente`, `#/nucleo/corpo`) levam à aba certa. **Favorito "Saúde"** vira "Corpo e mente" sozinho (sem repetir); Saúde desligada na montagem não desliga o Corpo e mente. Aviso único no Início, uma vez: "Núcleo e Saúde viraram Corpo e mente. Nada foi perdido." Atualizar o Mapa dos módulos.
6. **Design:** prévias aprovadas: navegável hoje × enxuto (https://claude.ai/artifact/VNWwefwcnKM2P1TmF9kXCo) e telas por dentro (https://claude.ai/artifact/R1zbyY9YPVFE9NjUWqRpqV).

**Como ficou (v0.239.0):** Progresso + Registros viraram as partes **Hábitos · Saúde** do Progresso (uma tela, duas partes; a visão Semana/Mês/Ano da prévia ficou para depois, se o Leonardo quiser). "Ficha de treino" não entrou no + (as fichas são criadas dentro da aba Treino).

**E84 (junto):** a gaveta e a barra lateral passam a mostrar Corpo e mente no lugar de Núcleo e Saúde (13 módulos até o pacote Evolução). Segurar meio segundo e arrastar troca a ordem (mesma ordem guardada hoje, `cards['mais']` e `cards['mais-atalhos']`), reaproveitando o arrastar dos cartões do Início (`src/cardDrag.tsx`). O lápis fica só para os favoritos da barra; as setas saem.

## Ligações: pacote Evolução (15/12)
Objetivos + Você + Revisão viram **um módulo só**, com o id interno `objetivos` (dados, favoritos e ordem do menu seguem iguais). O nome na tela vira **Evolução**. Os dados não mudam: metas em `career.goals` e nos outros módulos, perfil em `profile`, revisões continuam salvas como registro do Diário (tag "Revisão").
1. **Jornada:** nada muda. Revisão salva segue dando 40 XP · 20 ouro (conta pelos registros "Revisão"); a missão "Concluir um objetivo grande" da Metamorfose segue abrindo Grandes. Funciona com a Jornada desligada.
2. **Widgets:** os mesmos ("Objetivos", "Hora da revisão", "Para você"). O cartão "Hora da revisão" passa a pertencer a Evolução (antes, ao Diário) e leva a Evolução › Revisões; "Objetivos" leva a Evolução › Metas.
3. **Avisos e notificações:** nada novo no sino; os links que abriam Objetivos, Você ou a Revisão abrem a aba certa de Evolução.
4. **Barra e subabas:** barra **Grandes · Evolução · Concluídas**. Casa com abas **Metas · Revisões · Perfil**. **Metas** = a tela de Objetivos de hoje (fichas de área com contagem = selo de origem: Você, Carreira, Finanças…). **Revisões** = a Revisão semanal (linha da semana, calendário, salvar). **Perfil** = o Você (perfil, Conte sobre você, Para você), com atalhos para Personagem e História. Menu do +: Meta pessoal · Meta de carreira · Objetivo grande · Fazer a revisão da semana; Categorias não se aplica.
5. **Outros módulos:** **Diário** perde a Revisão da barra (o 3º espaço vira Memórias, a especificar com prévia). **Carreira** segue com "Metas" abrindo Evolução › Metas filtrada em Carreira. **Corpo e mente, Agenda, Finanças** seguem usando o perfil (sugestões). **Busca**: "Objetivos › …" vira "Evolução › …". **Gaveta**: Objetivos vira Evolução; o atalho **Você** abre Evolução › Perfil. **Endereços antigos** (`#/revisao`, `#/voce`, `#/voce/conte`, `#/voce/sugestoes`) levam à aba certa; Personagem e História continuam com o mesmo endereço, agora sob Evolução. Aviso único no Início, uma vez: "Objetivos, Você e Revisão viraram Evolução. Nada foi perdido." Atualizar o Mapa dos módulos.
6. **Design:** prévias aprovadas (https://claude.ai/artifact/VNWwefwcnKM2P1TmF9kXCo e https://claude.ai/artifact/R1zbyY9YPVFE9NjUWqRpqV, seção Evolução).

**Como ficou (v0.240.0):** igual às Ligações. Memórias entrou no Diário como tela "Em breve" (pedido do Leonardo). O Você saiu da lista de módulos da montagem (o perfil mora em Evolução).

## Ligações: pacote Tempo e Eventos (15/12)
**Tempo** sai da lista de módulos e vira **atalho da gaveta** (a tela `#/tempo` continua igual). **Eventos** entra na lista de módulos com o id `eventos` (dados da Metamorfose em `metamorfoses` não mudam). De 13 para **12 módulos**.
1. **Jornada:** nada muda. Missões do mês (20 XP · 10 ouro), chefe O Excesso e asas seguem iguais; o bichinho da Metamorfose (Jornada) continua abrindo Eventos. Funciona com a Jornada desligada.
2. **Widgets:** os mesmos. "Tempo" continua no Início e abre a tela do Tempo; deixa de depender de módulo ligado (sai pelo Personalizar cartões). "Convite da Metamorfose" passa a pertencer ao módulo Eventos (some se ele for desligado).
3. **Avisos e notificações:** os mesmos. Aviso de chuva no sino abre o Tempo (liga e desliga na lista Avisos e widgets). Avisos da Metamorfose (missões, revisões, encerramento) abrem Eventos.
4. **Barra e subabas:** casa de Eventos com abas **Em andamento · Anteriores**. **Em andamento** = a tela de hoje (convite, passos, missões do mês, proposta, diagnóstico; fora da época, "Nenhum evento agora" e o resumo do último). **Anteriores** = edições passadas, com a retrospectiva. Barra **Histórico · Eventos · Compromisso**, agora **sempre** (antes só com o compromisso assinado). ⋮: Banco de desafios e as ações de participar/recusar, como hoje. Menu do +: o do Início (Eventos não cria nada).
5. **Outros módulos:** **Configurações**: a chave "Eventos especiais" vira o liga/desliga do módulo Eventos (um lugar só; desligado vai para Guardados, com o histórico guardado). Quem tinha a chave desligada fica com Eventos guardado. "Cidade do Tempo" fica sempre à vista. **Gaveta**: Eventos entra na grade; **Tempo** entra nos atalhos (Ajustes · Como usar · Sincronizar · Você · Tempo); o atalho Eventos sai. **Favoritos**: Eventos pode ir para a barra; Tempo favorito é trocado pelo próximo da lista. **Montagem**: Tempo sai da lista, Eventos entra. **Busca**: "Eventos especiais" leva ao liga/desliga do módulo. **Evolução**: metas da Metamorfose seguem com o selo. **Computador**: Eventos vai para Planejamento e Tempo para Geral. **Endereços** iguais (`#/eventos`, `#/metahist`, `#/compromisso`, `#/tempo`). Aviso único no Início, uma vez: "Eventos virou módulo e o Tempo virou atalho na gaveta. Nada foi perdido." Atualizar o Mapa dos módulos.
6. **Design:** prévia aprovada (https://claude.ai/artifact/R1zbyY9YPVFE9NjUWqRpqV, seção Eventos e "Quem já usa").

**Decidido (15/12):** o Histórico da barra repetia a aba Anteriores; o espaço virou **Desafios** (o Banco de desafios saiu do ⋮): barra **Desafios · Eventos · Compromisso**.

**Como ficou (v0.244.0):** igual às Ligações. Desafios é uma tela com as fichas dos grupos e o + cria um desafio. `#/metahist` abre Anteriores. Eventos entra ligado na montagem de quem começa. Na casa, fora da época: "Nenhum evento agora" e, se houver, a retrospectiva do último.

## Ligações: pacote E85, Listas em Notas (15/12)
Listas sai da lista de módulos e passa a morar em **Notas** (id interno `arquivo`). As telas `listas`, `compras` e `precos` passam a ser de Notas; os dados não mudam (listas, categorias, produtos, lojas, preços, compras). De 12 para **11 módulos**. O nome no menu continua **Notas**.
1. **Jornada:** nada muda (Listas não dá XP nem tem missão). Funciona com a Jornada desligada.
2. **Widgets:** o mesmo "Listas fixadas" no Início; passa a pertencer a Notas (some se Notas for guardado) e o "ver todas" abre Notas › Listas.
3. **Avisos e notificações:** nada novo no sino; Listas não gera aviso hoje.
4. **Barra e subabas:** barra de Notas **Ideias · Notas · Listas** (Arquivados sai da barra). **Listas** tem abas **Listas · Compras · Preços** num bloco preso (abas → fichas): Listas com as fichas das categorias (com contagem), Compras e Preços iguais a hoje (Preços com as fichas dele). A barra marca **Listas** nas três abas e dentro de uma lista. **⋮ de Notas:** **Arquivados** (antes da busca); a tela `#/notasarq` continua, com a barra marcando Notas. **⋮ de Listas:** **Receitas** (abre Listas na categoria de receitas) e Como usar Listas. Menu do + em Listas: o de hoje (Nova lista · Nova receita · Categorias); em Notas e Ideias, o de Notas.
5. **Outros módulos:** **Finanças**: a despesa "Mercado · loja" e o link "ver a lista" continuam (`#/listas/<id>`). **Corpo e mente**: receitas da dieta e compras da semana continuam abrindo a lista. **Busca**: o grupo vira "Notas › Listas" (listas e produtos em Preços). **Gaveta**: Listas sai da grade; **favorito Listas vira Notas** sozinho (sem repetir), como Saúde virou Corpo e mente; o mesmo nos atalhos "Sempre à vista" do computador. **Montagem**: Listas sai da lista; a área "Casa e compras" liga Notas. Quem tinha **Listas à vista e Notas guardado** fica com Notas à vista. **Computador**: a barra lateral segue com Listas, Compras e Preços em Organização pessoal. **Endereços antigos** (`#/listas`, `#/listas/<id>`, `#/listas/receitas`, `#/compras`, `#/precos`) levam à aba certa. Aviso único no Início, uma vez: "Listas agora mora em Notas. Nada foi perdido." Atualizar o Mapa dos módulos e o README.
6. **Design:** prévia aprovada (https://claude.ai/artifact/P19Vt9z8pUSg7tFoHQNAfD).

**Como ficou (v0.245.0):** igual às Ligações. As três abas são três telas (`#/listas`, `#/compras`, `#/precos`), com o título "Notas / Listas"; o ⋮ (Receitas, Como usar Listas) aparece nas três. O + de Compras e Preços abre o + de Listas. Diferente da prévia: o favorito "Listas" vira **Notas** (não um atalho direto para Listas), para não repetir o que já está na barra de Notas. Correção junto: a barra de baixo passou a marcar a ferramenta certa nas telas que são abas de outra (Compras e Preços marcam Listas; Arquivados marca Notas).

## Antes de construir
- Tamanho **G**, em pacotes de uma sessão cada (Corpo e mente; Evolução; Tempo e Eventos).
- Cada pacote com a seção **"Ligações"** (`padrao-do-app.md`): Jornada, widgets, avisos, barra e subabas, Busca, Mapa dos módulos.
- **Nada se perde:** dados continuam (`normalize()`), endereços antigos levam ao lugar novo, favoritos antigos são trocados pelo módulo novo.
- Confirmar os nomes (Corpo e mente, Evolução) com o Leonardo.
