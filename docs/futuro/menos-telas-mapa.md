# E114: mapa de todas as telas (levantamento de 01/01)

Onde cada regra do [E114](menos-telas.md) se aplica, conferido no código (`SECTIONS`, `navStack.ts`, `PageHeader`, `Path`). Nada construído. **Este mapa vale mais que a tabela resumida do outro documento.**

**Como ler o voltar:** **Início** = é aba; a seta ‹ vai ao Início e o título é só o módulo. **Nível** = é item aberto; mantém o caminho e volta um nível, para a mesma altura da lista.

## Abas e telas de dentro (voltar = Início)
| Módulo | Abas | Telas de dentro | Mês ou semana | Filtros |
|---|---|---|---|---|
| Finanças | Mês · Caixinhas · Controle · Contas | Mês: Despesas · Entradas. Controle: Orçamento · Relatórios. Contas: Contas · Cartões | Mês em Mês e Controle (acima); em Cartões, abaixo | nenhum |
| Diário | Registros · Humor · Memórias | nenhuma | Mês em Registros | Etiquetas |
| Agenda | Calendário · Tarefas · Próximos | nenhuma | um mês para as três | Tarefas: Pendentes · Hoje e atrasadas · Concluídas |
| Corpo e mente | Hoje · Hábitos · Rotinas · Saúde | Hábitos: Meus hábitos · Práticas · Progresso. Rotinas: Hoje · Semana · Modelos. Saúde: Dieta · Remédios · Consultas · Medidas | semana no cartão da Saúde, dentro de Progresso | nenhum |
| Estudos | Painel · Biblioteca · Ciclos · Revisar | Biblioteca: Cursos · Livros · Materiais · Aprender. Ciclos: Semana · Ciclos | semana em Ciclos › Semana (abaixo) | Biblioteca: categorias e situação |
| Notas | Minhas notas · Ideias · Listas | Listas: Listas · Compras · Preços | nenhum | Etiquetas; categorias em Listas |
| Evolução | Metas · Revisões · Perfil | Metas: Ativas · Grandes · Concluídas | semana em Revisões | Metas: área |
| Pessoas | Todas · Aniversários · Visitas | nenhuma | nenhum | Grupo |
| Carreira | Trabalho · Currículo · Vagas | nenhuma | nenhum | Vagas: o funil é o filtro |
| Eventos | Eventos · Desafios · Compromisso | Eventos: Em andamento · Anteriores | nenhum | Desafios: grupo |
| Crescer | Para hoje · Métodos · Biblioteca | nenhuma | nenhum | Métodos: tipo. Biblioteca: tema |
| Destravar | Agora · Despejar · Travas | nenhuma | Mês em Travas | nenhum |

## Onde o caminho fica (voltar = nível)
| Onde | Caminho |
|---|---|
| **Estudos** (o mais fundo) | Painel › Meus notebooks › Notebook › Página (ou Exportar) · Painel › Mapas mentais › Mapa · Painel › Foco, Músicas, Exportar e importar · Biblioteca › Área › Tema › Nível › Trilha · Biblioteca › Curso › Trilha · Biblioteca › Importar curso · Ciclos › Ciclo |
| **Notas** | Notas › Arquivados · Listas › Lista |
| **Finanças** | Caixinhas › Desafio de poupar |
| **Crescer** | Biblioteca › Texto · Métodos › Método |
| **Evolução** | Perfil › Conte sobre você, O que o app sabe, Seu retrato, Seu personagem, Sua história |
| **Configurações** | Configurações › Tema › Barra do módulo |
| **Como usar o app** | Como usar › Treinar a voz |

**Abrem por cima, sem caminho (como hoje):** nota e registro do Diário em tela cheia, pessoa, caixinha, meta, vaga, hábito, conta e cartão (janela), treino e práticas. O voltar fecha.

## Não entram no padrão de abas
Início · Jornada (barra e abas próprias) · Configurações · Guardados · Como usar o app · Tempo · telas cheias (treino, práticas, entrevistas, jogos).

## O que o levantamento corrigiu
- **Memórias existe** desde a v0.251.0 (o Mapa dos módulos da Central ainda diz "em breve"): fica como 3ª aba do Diário.
- **Saúde tem 4 partes** (Dieta, Remédios, Consultas, Medidas); água e sono moram em Hoje. Os registros da semana vão para Hábitos › Progresso.
- **Biblioteca de Estudos** tem 4 partes e hoje só se chega por dentro de Estudos: vira aba.
- **Até 4 telas de dentro**, só nesses dois casos. Cabem a 393 px; num celular de 360 px podem rolar um pouco. "Quero aprender" encurta para Aprender.
- **Receitas** se chama **Entradas** no app desde a v0.241.0.

Total: **39 abas**, nenhum módulo com mais de 4.

## Cuidados na construção
1. **Voltar à altura da lista:** o `Segmented` hoje sobe a tela ao trocar de aba (`src/ui.tsx`, `pick`). É o ponto a mudar.
2. **Lembrar a última tela (E63):** tocar num módulo hoje abre onde parou. Na barra Fixa, recomendado abrir sempre na 1ª aba; os Recentes continuam abrindo onde parou.
3. **Confirmação do voltar (E50)** hoje só vale na casa do módulo (`asksBeforeHome`): estender a todas as abas.
4. **Calendário grande (E45):** deslizar nele troca o mês hoje. Recomendado manter; fora dele, o deslize troca de aba.
5. **Fotos da altura (E97):** `src/abrirTela.ts` já guarda a altura ao abrir um cartão; usar a mesma memória, não criar outra.
6. **Endereços antigos** (`#/humor`, `#/controle`, `#/grandes`…) continuam valendo e abrem a aba certa: avisos, busca, widgets, Jornada e links salvos dependem deles.
7. **PIN por módulo** (`gateOf`, `src/trancados.ts`): conferir que a tela juntada continua trancada.
8. **Computador:** a linha do caminho (E109) e as Guias (E110) mostram só o módulo nas abas.

## Ordem de construção (os 6, em sequência; um por sessão)
- **A.** Barra Fixa (opção em Configurações, desligada de início) + peças do topo (abas, mês em pílula, telas de dentro, recolher, deslizar, lembrar a altura, voltar) + Agenda.
- **B.** Finanças e Diário. **C.** Corpo e mente. **D.** Notas e Evolução. **E.** Estudos (o mais delicado, pelo caminho).
- **F.** Pessoas, Carreira, Eventos, Crescer, Destravar + tutorial, montagem e guias; só aqui a Fixa vira padrão de quem começa.
- Enquanto um módulo não foi convertido, na Fixa os atalhos dele ficam no ⋮ (`toolsOffBar` já faz isso).

**A confirmar com o Leonardo no começo do A** (sugestões do Claude, ainda sem resposta): tracinho e dica de puxar a barra; tocar num módulo abre na 1ª aba; mês no título ao recolher. E também: na barra Dinâmica, as telas juntadas valem ou ela segue como hoje? (Ele quer a Dinâmica sem mudança.)
