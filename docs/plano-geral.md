# Plano geral: tudo o que falta (22/12/2026, conferido em 29/12)

> Lista única do que está documentado e ainda não foi feito, na ordem recomendada. **A Jornada e a pixel art ficam por último** (Leonardo, 22/12).
> O detalhe de cada item continua na `CENTRAL.md` (procure pelo código) e em `futuro/`. Terminou um item: marque aqui e mova na Central.

**Situação:** ✅ aprovado, pode construir · 👀 prévia ou texto pronto, falta o seu OK · 💡 ideia, falta detalhar · ❓ falta uma resposta sua

## Placar (29/12)
**Dos 41 pacotes: 33 prontos, 4 começados e 4 por começar.**

| Etapa | Prontos | Começados | Por começar |
|---|---|---|---|
| 1. Correções | 6 de 6 | – | – |
| 2. Já aprovados | 8 de 8 | – | – |
| 3. Prontos para o seu OK | 9 de 9 | – | – |
| 4. Ideias para detalhar | 5 de 10 | 4E, 4F, 4I | 4D, 4J |
| 5. Estudos, cursos e Android | 2 de 3 | – | 5C |
| 6. Jornada | 3 de 5 | 6E | 6C |

**Próximos, aprovados em 29/12, na ordem** (situação na Fila aprovada da `CENTRAL.md`): ~~1) pequenos juntos (M89, N2.31, E77 do 4F e E54 do 4I)~~ ✔️ v0.377.0 → ~~2) M77 tarefas que se repetem~~ ✔️ v0.378.0 → 3) N4 app Android, parte 1 (5C) → ~~4) N15 servidor de avisos (4D)~~ ⏸️ pausado em 29/12 → 5) E78 texturas avançadas, em 2 partes (4F; aprovado em 30/12) → 6) N7 Estudos na Jornada (6C).

## Como seguir
1. Um **pacote** por vez, na ordem. Cada pacote vira um PR; pacotes P podem ir juntos.
2. Antes de construir: perguntar o uso do dia (regra dos 10%) e pedir o OK do que não está ✅.
3. Pacote G, ou conversa longa: sessão nova. Mensagem: **"Siga o `docs/plano-geral.md`: próximo pacote"**.
4. Antes de mexer, conferir com `grep` se o item já não foi feito por outro caminho.

## Etapa 1. Correções
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| ~~**1A Correções rápidas**~~ | **C25** editar valor soma os números ao antigo (campos de dinheiro) · **C28** toque do sono diz "Bom dia!" à noite · **C29** "Faltam 1 dia" · **C27** dica "puxe" encosta nas abas · **C30** lista aberta repete o nome e tem ícones soltos | P | ✔️ feito (v0.285.1, 22/12) |
| **1B Agenda em dia** | ~~**I1** entrega marcada em Tarefas continua na Agenda até reabrir o app~~ (feito, v0.296.1) · ~~**I4** Revisão com Saúde e Carreira~~ (feito, v0.298.0) | P | ✔️ feito |
| **1C Confirmar no estilo do app** | **C26** e parte do **M20**: trocar a janela do navegador ao excluir (39 lugares) pela do app | M | ✔️ feito (v0.300.0, 23/12) |
| ~~**1D Telas**~~ | ~~Nota aberta fica estreita no computador~~ (feito, v0.299.0) · ~~**E76** fichas de escolha quebrando linha~~ e ~~**M25** avisar preço fora do normal~~ (feitos, v0.298.0) · ~~widget **Para hoje** vira **Leitura do dia**~~ e ~~opções cortadas em Currículo › Exportar em PDF~~ (feitos, v0.296.1) · ~~**toque perdido** ao abrir o app~~ (feito, v0.299.0) | P/M | ✔️ feito |
| **1E App leve** | ~~**C7** gravar só o que mudou (= I2)~~ (feito, v0.301.0) · ~~**C6** sequência de hábitos lenta~~ e ~~**C8** faturas numa passada só~~ (feitos, v0.298.0) · **M18** Início mais leve (medido e adiado em 23/12: ganho pequeno) · ~~**M19** carregar módulos só ao abrir~~ (feito, v0.299.0) · resto do **M20** (dividir arquivos grandes; medido e adiado em 23/12: sem ganho visível) | G, em 3 | encerrado: M18 e resto do M20 adiados |
| **1F Segurança** | ~~**C9** conferir links~~ (v0.299.0), ~~**C33** bloqueio por PIN~~ (v0.304.0 e v0.305.0), ~~**C9** política de conteúdo e backup com senha~~ (v0.306.0) | M | ✔️ feito |

## Etapa 2. Já aprovados
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| ~~**2A Metamorfose A**~~ | **N13.2 A** Quem eu quero ser + carta · O que se perdeu no tempo · Primeiro passo hoje | M/G | ✔️ feito (v0.286.0, 22/12) |
| ~~**2B Metamorfose B**~~ | **N13.2 B** Recomeçar menor, retomadas, votos "Eu sou alguém que…", carta no encerramento | M/G | ✔️ feito (v0.287.0, 22/12) |
| ~~**2C Tornar lembrete**~~ | **N14 parte 2** toque do dia vira lembrete, com horários e Google Agenda | M | ✔️ feito (v0.288.0, 22/12) |
| ~~**2D Widgets que faltam**~~ | **E81** Rotina de agora · Vagas (a Missão do dia fica na Etapa 6) | M | ✔️ feito (v0.289.0, 22/12) |
| ~~**2E Voz no +**~~ | **M47** segurar o + e falar (6 tipos) · junto, se você quiser, **M27** escrever "dentista sexta 15h" e **M56.2** | M | ✔️ feito, com M27 e M56.2 (v0.290.0, 22/12) |
| ~~**2F Anexos**~~ | **N9.3b + M14** PDF e imagem em Estudos, reuniões (slides) e vagas, no Drive · **N9.4** exportar para o Drive | M + M | ✔️ feito (v0.291.0 e v0.292.0, 22/12) |
| ~~**2G Treino próprio**~~ | **M6** suas fichas de treino (v0.296.0) | M | feito |
| ~~**2H Agenda que repete**~~ | **M5** toda semana, mês ou ano (aniversários já foram feitos em Pessoas) | M | ✔️ feito (v0.297.0, 23/12) |

## Etapa 3. Prontos para o seu OK
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| ~~**3A**~~ | **E62** escolher as ferramentas da barra de cada módulo | M | ✔️ feito (v0.307.0, 24/12) |
| **3B** | **E71** listas longas em grade: ~~parte 1 (Treino e Mente)~~ ✔️ v0.308.0 (24/12) · ~~parte 2 (Metas, Pessoas, Meus notebooks)~~ ✔️ v0.309.0 (24/12) | M + M | ✔️ feito |
| **3C** | ~~**E87** notificações em coluna fixa no computador~~ (feito, v0.293.0); ~~E88~~ completo (partes 3 e 4, v0.294.0 e v0.295.0) | M + M | ✔️ feito |
| **3D** | **M34** Listas: filmes e séries ✔️ v0.310.0 (24/12) | M | ✔️ feito |
| **3E** | **M35** Caminhada e corrida 2.0: M35.1 preparar, modos e meta ✔️ v0.311.0 (24/12) · M35.2 GPS com a tela ligada e meta de distância ✔️ v0.312.0 (24/12) | M + M | ✔️ feito |
| **3F** | ~~**M62** Seu retrato: a) humor e hábitos · b) conquistas · c) desejado × vivido~~ (v0.357.0 e v0.360.0) | G, em 3 | ✔️ feito |
| **3G** | **M53** app mais inteligente: ~~M53.0 Você ampliado~~ (v0.352.0; as perguntas de carreira ficaram para decidir no M53.3) · ~~M53.1 perfil de uso~~ (v0.353.0) · ~~M53.2 sugestões da rotina~~ (v0.354.0) · ~~M53.3 sugestões de Notas, Finanças e Hábitos~~ (v0.355.0) | G, em 4 | ✔️ feito |
| **3H** | ~~**M56.1** notas em áudio~~ (v0.362.0) · ~~**M56.3** voz nas Rotinas e transcrição~~ (v0.369.0) | M + M | ✔️ feito |
| ~~**3I**~~ | **M38** excluir e arquivar no próprio curso (já estava no app desde a v0.124; conferido em 24/12) | M | ✔️ feito |

## Etapa 4. Ideias para detalhar
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| ~~**4A Menos para preencher**~~ | **E79** ~~levantamento (P)~~ ✔️ feito (24/12), ver [`menos-para-preencher.md`](futuro/menos-para-preencher.md) · depois, uma sessão cada: ~~**1)** Corpo e mente A, marcar uma vez só (M)~~ ✔️ v0.313.0 (24/12) · ~~**2)** Corpo e mente B, Saúde em 1 toque (M, com parte do M64)~~ ✔️ v0.314.0 (24/12) · ~~**3)** Início (P)~~ ✔️ v0.315.0 · ~~**4)** Finanças (P)~~ ✔️ v0.316.0 · ~~**5)** Diário e Humor (M, com I8 e I10)~~ ✔️ v0.319.0 (24/12) · ~~**6)** Listas (P)~~ ✔️ v0.321.0 · ~~**7)** Agenda e Pessoas (P)~~ ✔️ v0.322.0 · ~~**8)** Carreira, Estudos e Jornada (P)~~ ✔️ v0.324.0 | P + várias | ✔️ feito (24/12) |
| ~~**4B Saúde**~~ | ~~**M64** Plano de sono~~ (feito, v0.342.0) · ~~remédio com ciclo e pausa (21 dias sim, 7 não)~~ · ~~estoque de remédios~~ (feitos, v0.341.0) · ~~hábitos "Seguir a dieta" e "dormir no horário"~~ ✔️ v0.314.0 · ~~lembrete das refeições~~ (feito, v0.341.0) | M | ✔️ v0.342.0 |
| ~~**4C Ligações**~~ | ~~**I7** virar tarefa ou compromisso a partir de nota, ideia ou Diário~~ (feito, v0.299.0) · ~~**I8** resumo do dia no Diário · **I10** sono no Humor~~ (feitos, v0.319.0) · ~~"faz parte de" (tarefa ligada a objetivo grande)~~ (feito, v0.338.0) | P/M | ✔️ feito |
| **4D Notificações** | **N15** push com o app fechado (2 partes) · **N3.1** número no ícone · **N3.2** resumo do dia · **N3.3** níveis · 🔔 por conta | G | 💡 ❓ |
| **4E Tempo, Agenda e Pessoas** | ~~chuva junto com o compromisso~~ (feito, v0.338.0) · **falta** nome do bairro · busca de lugares · ~~**N17** Fotos juntos~~ (feito, v0.341.0) | P/M | 💡 |
| **4F Visual** | ~~**E77** abas e seletores arredondados~~ ✔️ v0.377.0 · **E78** texturas avançadas (aprovado em 30/12, em 2 partes) | P + M | ✅ |
| ~~**4G Ajuda**~~ | **E43** ~~guias "Como usar" de Carreira e Evolução~~ (feitos, v0.299.0) · Saúde e Você já estão nos guias de Corpo e mente e de Evolução · ~~o de Notas~~ (feito, v0.338.0) | P | ✔️ feito |
| ~~**4H Sincronizar**~~ | ~~aviso "Sincronizar agora" no topo quando o acesso do Google vence~~ | P | ✔️ feito (v0.338.0, 24/12) |
| **4I A confirmar** | ~~**E54** botão "Recaí" no Início~~ ✔️ v0.377.0 · **M26** mesma caixa de adicionar em todas as listas | P | ❓ |
| **4J Mais à frente** | **M55** assistente com IA · **M45** banco de ideias ligado ao Claude · **N5** código de barras e nota fiscal | G | 💡 |
| **4K Rapidão e estudar com o Claude** | ~~**M81** escrever numa linha no +, atalhos no ícone e Compartilhar para o app~~ ✔️ v0.361.0 (27/12) · ~~**M82** explicar, criar perguntas e corrigir com o Claude, sem chave paga~~ ✔️ v0.373.0 (28/12) | M + M | ✔️ feito |

## Etapa 5. Estudos, cursos e Android
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| **5A Estudos** ✔️ | ~~**M73** organizar Meus notebooks~~ (feito, v0.343.0) · ~~**M78** índice flutuante no Notebook~~ (feito, v0.344.0) · ~~**M37b** exportar em Word~~ (feito, v0.345.0) · ~~**N11.4** exportar e importar só Estudos~~ (feito, v0.346.0) · ~~**N11.5** 7 testes de uso~~ (feito, v0.347.0) · ~~**N11.7** textos da Biblioteca~~ (encerrado em 25/12: o catálogo do app saiu da Biblioteca na v0.260.0, e os textos vêm dos cursos completos, 5B) | M cada | ✔️ feito |
| **5B Cursos** | **M75** "Como o MyKhaos foi feito" refeito, as 3 partes ✔️ (v0.369.1 a v0.369.3; substitui o que faltava do **M31**) · **M32** Claude ✔️ (v0.347.2 e v0.348.2) · **M33** GitHub ✔️ (v0.348.1 e v0.348.4) · ~~**M39** Excel (partes 2 a 5)~~ ✔️ (v0.313.1 a v0.318.2) · ~~**M79** Inglês Completo, para todos (7 partes)~~ ✔️ (v0.321.1 a v0.340.0). **Feitas as 18 sessões.** Ordem: Excel, Inglês, Claude, GitHub, Central Pessoal; ver [`cursos-completos.md`](futuro/cursos-completos.md) | uma parte por sessão (18) | ✅ feito |
| **5C Android** | antes: C7 (Etapa 1; o I1 já foi feito) (o **I5** abrir pelo aviso já foi feito, v0.298.0) · **N4** o app · depois: ~~**I9** receber do "Compartilhar"~~ (feito sem o APK, no M81, v0.361.0) · **N4.1** gasto pela notificação do banco · **M35.3** caminhada com a tela apagada · Saúde do Google | G | ❓ |

## Etapa 6. Jornada (por último)
| Pacote | Itens | Tam. | Situação |
|---|---|---|---|
| ~~**6A Pequenos**~~ | ~~missão "Começar 5 coisas com 2 minutos" (Destravar)~~ · ~~widget Missão do dia (E81)~~ · ~~pet Golem sem o "em breve"~~ (feitos, v0.318.0; os 4 pets de região agora chegam ao vencer o chefe) · ~~**N2.21** topo da Jornada menor e texto "em breve" da entrevista~~ (v0.325.0) · ~~as 3 imagens~~ (N2.22, v0.331.0: esquilo redesenhado; Mestra Lume e Nina ficam) | P | ✔️ feito |
| ~~**6B Campanha**~~ | **N2.10c** entrada animada de cada região e pote da caixinha na cena | M | ✔️ feito (v0.318.0, 24/12) |
| **6C Estudos × Jornada** | **N7** o que sobrou depois do M72d (selos, Coruja, missões) | M | 💡 |
| ~~**6D Remasterização da pixel art (N2.19)**~~ | As 5 fases de uma vez: cena, personagem, casas, 16 pets, barra, baús, moedas, 49 itens, rostos, mapa, chefões, Bichinho e mini games. Sem desenhos provisórios desde a v0.331.0 (N2.22: esquilo redesenhado; Mestra Lume e Nina ficaram) | G | ✔️ feito (v0.318.0, 24/12) |
| **6E Depois da remasterização** | ~~**N2.20** redesenhar 5 pontos: botas, roupas com formato próprio, baús de bronze e prata, casa de pedra e castelo~~ ✔️ v0.320.0 (24/12) · movimento nos botões da barra (💡) · pet laranja inspirado no Claude (💡) · ~~**N2.23** entrar na casa e decorar com móveis~~ ✔️ v0.363.0 (27/12) · **N2.24** mais interação com o bichinho (parte 1, brincar com o dedo ✔️ v0.364.0, 27/12; parte 2 ✅ aprovada) · **N2.25** mais 4 mini games (parte 1, Chuva de petiscos e Pega o ratinho ✔️ v0.366.0; parte 2, Siga o brilho e Trio de cristais ✔️ v0.368.0, 27/12) · ~~**N2.26** segurar para mudar a ordem dos jogos~~ ✔️ v0.366.0 (27/12) · ~~**N2.27** 2048~~ ✔️ v0.367.0 (27/12) · temporadas: uma região nova por estação (💡) | M | ✅ em parte |

## O que preciso que você responda
- ~~**N4 Android:** TWA ou app independente?~~ Respondido em 23/12: **Capacitor** (ver `futuro/app-android.md`).
- ~~**N15 Push:** o Google Agenda continua como opção?~~ Respondido em 29/12: **sim**, é ele que avisa no iPhone e no computador; o servidor ficou pausado.
- **M26** (mesma caixa de adicionar em todas as listas): ainda quer? (O **E54** foi aprovado em 29/12.)
- ~~**6A:** o que incomodou no topo da Jornada?~~ Respondido em 24/12: **o tamanho** (N2.21).

## Conferência de PRs e branches (22/12)
- **PRs:** nenhum aberto. De todos, só o **#378** (M58, áudio guiado) foi fechado sem mesclar, e o recurso **entrou depois** (v0.197.0).
- **Branches:** 8 têm commits fora do `main`:

| Branch | O que tem | Situação |
|---|---|---|
| `ccr-03c33bd9-crtus0` | E75, cartão das Recentes | já no app (v0.203.0) |
| `ccr-1bdc6d85-ladtff` | M58, áudio guiado (#378) | já no app (v0.197.0) |
| `claude/cool-cannon-4f59zu` | E81, desenho por tamanho | já no app |
| `claude/kind-meitner-4g3upe` | espaço do cartão Próximo aniversário | já no app |
| `ccr-7d047f28-9zmvix` | documento da versão PC | já feito (E35) |
| `ccr-0b26c90e-ee2rqv` | decisões do Android de 15/11 | trocadas pelo estudo de 05/12; ver a pergunta acima |
| `ccr-e98ace2e-nqqsq6` | ideia "Sincronizar agora" | **estava perdida**; virou o 4H, feito (v0.338.0) |
| `claude/beautiful-wozniak-qfup0f` | prévia do E87 (22/12) | **não entrou**; E87 já feito (v0.293.0) |

- **Nenhum código ficou perdido.** Os branches antigos podem ser apagados quando o Leonardo quiser (não é necessário).
