# Análise profunda do app (novembro de 2026)

> Feita em 10/11/2026 sobre a versão **0.25.1** (23,6 mil linhas, 136 testes). **Nada foi alterado no app**: só leitura, testes e simulações.
> Os itens de correção estão na Central (`docs/CENTRAL.md`) como C3 a C9 e M18 a M20, aguardando aprovação.

## Resumo
| Área | Situação | Comentário |
|---|---|---|
| Código quebrado | **Nenhum encontrado** | Compila sem erros, 136 testes passam, nenhuma tela dá erro com dados normais |
| Segurança | **Boa** | Sem dependências vulneráveis, sem código perigoso, nada sai do aparelho. Faltam 3 proteções (abaixo) |
| Resistência a dados ruins | **Ponto fraco nº 1** | Um único registro defeituoso deixa a **tela em branco**, sem saída pelo app |
| Velocidade | Boa hoje; **cai com anos de uso** | Com 1 ano de dados, tudo abaixo de 0,2 s. Com 5 anos, marcar um hábito leva 0,4 s num celular médio |
| Limpeza | **Boa** | 12 funções sem uso, 8 estilos sem uso, 5 arquivos grandes demais |
| Pronto para Android | **Quase** | 6 pontos precisam de adaptação (ver `futuro/app-android.md`) |

## 1. O que precisa de correção (por prioridade)

### C3. Um registro defeituoso deixa o app em branco (alta)
> **Corrigido na v0.30** (`src/sanitize.ts`, `src/ErrorScreen.tsx`, Desfazer importação em Configurações).

- **Teste:** coloquei no banco uma despesa incompleta (só com o identificador). Resultado: **Início e Finanças em branco**. O mesmo acontece com cartão, receita e nota incompletos. Tarefa, compromisso, hábito, caixinha, lista, Carreira e Estudos aguentaram.
- **Por quê:** ao abrir os dados (`normalize` em `src/data.ts`), despesas, cartões, receitas, séries, notas, diário, tarefas e compromissos são aceitos só por terem um identificador, sem conferir os campos. E o app não tem uma "rede de proteção" para erros de tela: qualquer erro derruba tudo.
- **Quando pode acontecer:** backup editado à mão, arquivo corrompido, ou um defeito de uma versão futura. É raro, mas o efeito é o pior possível: a pessoa não consegue nem chegar em Configurações para restaurar.
- **Correção proposta:**
  1. conferir os campos de cada registro ao abrir (descartar ou consertar o que estiver incompleto);
  2. tela de erro com saída: "Algo deu errado" + **Exportar backup** + **Recarregar** + **Abrir Configurações**;
  3. antes de **importar** um backup, guardar uma cópia dos dados atuais, com "Desfazer importação".

### C4. Salvamento de reserva pode perder dados em silêncio (média)
> **Corrigido na v0.50.3** (`src/db.ts`, `src/reserva.ts`, aviso em `src/App.tsx`).

- Em `src/db.ts`, se a gravação no banco falhar (por exemplo, espaço cheio), o app grava num lugar reserva e **não avisa**. Na próxima abertura, ele lê o banco principal (antigo) e ignora a reserva: as últimas mudanças somem.
- **Correção proposta:** se a gravação principal falhar, mostrar o aviso que já existe ("Não foi possível salvar. Exporte um backup"); ao abrir, comparar as duas cópias e usar a mais nova.

### C5. Publicação sem rodar os testes (média)
> **Corrigido na v0.29.1** (`.github/workflows/testes.yml` e `npm test` no deploy).

- O GitHub publica o app a cada merge rodando só a compilação. Os 136 testes **não rodam** na publicação nem nos PRs.
- **Correção proposta:** rodar `npm test` antes de publicar e em todo PR. Custo zero para o uso do Claude.

### C6. Sequência de hábitos fica lenta para quem nunca falha (média)
> **Corrigido na v0.298.0:** 25 hábitos com 5 anos sem falha caíram de 41 ms para 8 ms na primeira conta e quase zero nas seguintes. O teto de 10 anos foi mantido, para não mudar nenhum resultado.

- **Teste:** 25 hábitos sem nenhuma falha. Calcular as sequências leva 26 ms com 1 ano, 50 ms com 3 anos e **86 ms com 5 anos** (no computador; no celular, de 4 a 6 vezes mais). Esse cálculo roda toda vez que o Início ou o Núcleo é desenhado.
- É o caso curioso em que **quanto mais disciplinada a pessoa, mais lento o app**.
- **Correção proposta:** calcular com contas de dias (sem criar uma data por dia) e guardar o resultado enquanto o hábito não muda. Também tirar o teto de 3.700 dias (10 anos).

### C7. O banco inteiro é regravado a cada mudança (média, cresce com o tempo)
> **Corrigido na v0.301.0:** cada parte tem a sua gaveta e só a que mudou é gravada. Com 4,9 MB, um toque grava 0,36 MB.

- Cada toque que muda algo regrava **todos** os dados (despesas, diário, notas…). Com 1 ano (1 MB), não se nota. Com 5 anos (4,6 MB), cada gravação custa uns 30 ms no computador e de 150 a 250 ms no celular.
- **Correção proposta:** gravar por coleção (despesas, diário, hábitos… cada uma na sua gaveta) e só a que mudou. O app já sabe o que mudou, então a mudança é pequena e segura. Ajuda também o app Android e a futura sincronização (N9).

### C8. Faturas recalculadas do zero (baixa)
> **Corrigido na v0.298.0:** as compras são separadas por fatura numa passada só (`src/finance.ts`).

- Início, Agenda e Próximos percorrem **todas as compras do cartão para cada mês de fatura**. Com 5 anos e 1 cartão: 6 ms; com 10 anos: 24 ms; multiplica por cartão.
- **Correção proposta:** agrupar as compras por fatura numa passada só.

### C9. Proteções de segurança que faltavam (feitas até a v0.306.0)
| Proteção | Para quê |
|---|---|
| **Política de conteúdo (CSP)** no `index.html` | Impede que qualquer código de fora rode dentro do app, mesmo se um dia entrar um link ou texto malicioso |
| **Conferir links** (feito, v0.299.0) digitados (Estudos, Carreira) | Aceitar só `http` e `https` ao abrir um link salvo |
| **Bloqueio do app** (PIN ou digital) | Finanças e Diário ficam abertos para quem pegar o celular desbloqueado. No Android dá para usar a digital |
| **Backup com senha** (opcional) | O arquivo de backup é texto puro: quem abrir lê tudo. Opção de exportar protegido por senha |

## 2. Testes de gargalo

### Regras (no computador, em milissegundos)
| Medida | 1 ano | 3 anos | 5 anos | 10 anos |
|---|---|---|---|---|
| Registros (despesas / diário / tarefas) | 973 / 250 / 600 | 2.883 / 738 / 1.800 | 4.765 / 1.224 / 3.000 | 9.516 / 2.442 / 6.000 |
| Tamanho do backup | 0,95 MB | 2,8 MB | 4,6 MB | 9,3 MB |
| Abrir (ler e conferir os dados) | 6,5 | 13,7 | 26,2 | 52,7 |
| Salvar (cópia inteira) | 6,0 | 18,7 | 31,7 | 77,7 |
| Finanças do mês | 0,2 | 0,4 | 0,2 | 0,8 |
| Contas a vencer do Início | 0,7 | 2,2 | 5,7 | 23,8 |
| Próximos (Agenda) | 0,6 | 2,4 | 6,9 | 24,6 |
| Núcleo (sequências e risco) | 3,2 | 5,1 | 12,7 | 16,8 |
| Revisão semanal | 1,6 | 7,5 | 15,3 | 55,6 |
| Relatórios | 2,5 | 1,9 | 3,0 | 6,4 |

Dados simulados de uso pesado: 2,6 despesas por dia, diário 2 dias em cada 3, 25 hábitos com 80% dos dias marcados.

### App no navegador (tempo até a tela responder, em milissegundos)
| Ação | 1 ano, celular médio | 5 anos, computador | 5 anos, celular médio |
|---|---|---|---|
| Abrir o app | 582 | 401 | **1.664** |
| Marcar hábito no Início | 42 | 69 | **406** |
| Ir para Finanças | 201 | 111 | **579** |
| Ir para Núcleo | 88 | 80 | 434 |
| Marcar ritual no Núcleo | 20 | 43 | 223 |
| Ir para Agenda | 90 | 38 | 153 |
| Ir para Próximos | 117 | 66 | 405 |
| Ir para Diário | 106 | 33 | 98 |
| Voltar ao Início | 168 | 164 | **749** |

"Celular médio" = processador 4 vezes mais lento que o computador de teste. Acima de 100 ms um toque já parece lento; acima de 300 ms, travado.

**Leitura:** hoje e no próximo ano o app está rápido. O limite aparece entre 3 e 5 anos de uso. As correções C6, C7 e C8, mais dividir o Início (abaixo), resolvem com folga.

### Outros pontos de velocidade
- **O Início redesenha tudo a cada toque:** qualquer mudança em qualquer dado redesenha todas as telas abertas, porque todos os dados vivem num bloco só. Melhoria (M18): cada cartão do Início só recalcula quando o seu pedaço dos dados muda.
- **Tamanho do app:** 738 KB de código (202 KB compactado) carregados de uma vez. Estudos (catálogo de 45 trilhas), Carreira e a Jornada entram mesmo para quem não usa. Melhoria (M19, feita na v0.299.0): carregar cada módulo só ao abrir. No Android isso pesa menos (os arquivos ficam no aparelho).
- **Notas e Diário** mostram todos os registros de uma vez (1.523 elementos com 300 notas). Aceitável; se passar de ~1.000 notas, mostrar por partes.
- **Voltar ao app sem mudar nada não regrava nem redesenha** (conferido: as 6 rotinas de abertura devolvem os mesmos dados). Certo como está.

## 3. Segurança: o que foi conferido
| Verificação | Resultado |
|---|---|
| Dependências com falha conhecida (`npm audit`) | 0 |
| Código que executa texto como programa (`eval`, `innerHTML`…) | Nenhum |
| Dados enviados para fora do aparelho | Nenhum (o app não faz nenhuma chamada de rede) |
| Backup malicioso tentando alterar o funcionamento do app ("poluição de protótipo") | Testado: sem efeito |
| Links externos | Abrem em nova aba, isolados (`noopener noreferrer`) |
| Dependências do app | Só 2 (React). Superfície de ataque mínima |
| Rede de proteção para erros de tela | **Não tem** (C3) |
| Política de conteúdo (CSP) | Feito (C9, v0.306.0) |
| Bloqueio do app e backup com senha | Feito (C33, v0.304.0 e v0.305.0; C9, v0.306.0) |

Testei 19 formatos de dados ruins (nulo, texto, listas, versões desconhecidas, registros incompletos, datas inválidas, categorias apagadas, protótipo). 15 passaram; os 4 que falharam são os do item C3.

## 4. Limpeza de código
- **Funções exportadas sem nenhum uso (12):** `toggleHabit` (actions), `parseMoney` (utils), `daysLeftInMonth` (vouchers), `Card` (ui), `areaIcon` e `openNotebook` (Estudos), `RARITY`, `homeIcon`, `treeIcon`, `avatarIcon`, `ARTIFACT_ROWS` e `recentAttributes` (Jornada). As da Jornada esperam a Jornada completa; as outras 6 podem sair.
- **Estilos sem uso (8 de 496 classes):** `balance-rows`, `count-badge`, `ev-origin`, `feed-head`, `fin-links`, `new-entry`, `quick-grid`, `stat-value`.
- **Arquivo de estilos:** 5.372 linhas num arquivo só, com blocos acrescentados por versão ("v0.16", "v0.17"…). Funciona, mas regras antigas são sobrescritas mais abaixo. Melhoria (M20): dividir por módulo.
- **Arquivos grandes demais:** `Listas.tsx` (1.470 linhas), `Carreira.tsx` (991), `Habitos.tsx` (850), `Praticas.tsx` (688), `Voce.tsx` (634). Dividir em arquivos menores facilita manutenção e gasta menos uso do Claude a cada mudança (ele lê menos).
- **Confirmações do navegador:** 22 usos de `confirm()` ("Excluir…?"). Funcionam, mas têm a cara do sistema, não do app. Trocar por uma confirmação com o visual do app (necessário também para o Android ficar com boa aparência).
- **Pontos positivos:** nenhum `any`, nenhum `console.log` esquecido, nenhum "TODO" pendente, tipagem estrita ligada, regras separadas das telas e cobertas por testes.

## 5. Ressalvas (não são defeitos, mas é bom saber)
- **Duas abas abertas ao mesmo tempo:** vale a última que salvar. Sem risco no celular; no computador, evitar editar em duas abas.
- **Atualização do app:** a versão nova só aparece ao fechar e abrir. Não há aviso "nova versão disponível". Os arquivos de versões antigas ficam guardados no aparelho até uma troca maior (ocupam alguns MB com o tempo).
- **Dados só neste aparelho:** se o navegador limpar os dados do site (ou o celular for trocado) sem backup, perde-se tudo. O aviso de backup a cada 30 dias existe; no Android, backup automático numa pasta resolve.
- **Testes de tela:** as regras têm 136 testes, mas os testes de navegador são feitos à mão a cada versão e não ficam guardados no projeto. Guardar um roteiro automático das telas principais evitaria regressões.
- **A primeira abertura regrava os dados uma vez** mesmo sem mudança. Inofensivo.

## 6. Como reproduzir
Os roteiros ficaram fora do projeto (pasta temporária da sessão). Se for útil, viram a pasta `tools/auditoria/`:
- gerador de dados de 1 a 10 anos e medição das regras;
- pior caso de sequências;
- 19 casos de dados ruins;
- medição no navegador com processador mais lento;
- simulação das notificações (em `futuro/notificacoes.md`).

## M18: medição e especificação (23/12, v0.306.0)

**Medição.** Marcar um hábito no Início, dados fictícios, 23 widgets ligados (pior caso), Chromium com processador 4x mais lento. Tempo do toque até a tela responder, em ms (mediana de 9 toques; entre parênteses, a faixa das repetições). Não foi medido em celular de verdade.

| Versão | 1 ano | 5 anos |
|---|---|---|
| Hoje | 52 a 58 | 91 a 103 |
| Protótipo do M18 (cartões separados) | 46 | 70 a 85 |
| Só guardar o cálculo das contas a vencer | 55 | 81 a 83 |
| Os dois juntos | 44 | 63 a 64 |

Os 406 ms da tabela de novembro são de antes do C6, C7, C8 e M19 e vieram de outro roteiro de medição: servem de ordem de grandeza, não de comparação exata.

**Onde o tempo vai (5 anos):** contas a vencer cerca de 20 (calculadas até 3 vezes por toque: Início, sino e widget), sino cerca de 17, resumo do "Seu dia" cerca de 12, Objetivos cerca de 15 (lê os hábitos de verdade, então continua recalculando).

**Como seria (M):**
1. Uma moldura em volta de cada widget (`WidgetGrid.tsx`) anota sozinha quais partes dos dados ele leu e só redesenha quando uma delas muda. Sem lista feita à mão, que poderia ficar errada e mostrar dado velho.
2. A moldura também redesenha quando vira o minuto e houver qualquer mudança (hoje, "há pouco" e horários).
3. **PIN:** ela fica por dentro do `Trancado`: recebe a cópia já sem os módulos trancados, e trancar ou destrancar conta como mudança. Teste obrigatório: trancar com o Início aberto esconde os cartões na hora.
4. Guardar o resultado das contas a vencer enquanto despesas e cartões forem os mesmos (`openBills`).
5. Testes: marcar hábito, água, tarefa e despesa com o cartão ligado atualiza todos os widgets que dependem deles; PIN; pilha de widgets.

**Risco:** widget mostrando dado velho, se algum ler dados por fora da moldura.

**Decisão (Leonardo, 23/12):** adiado. O ganho é de cerca de 10 ms com 1 ano e 30 ms com 5 anos (os dois juntos), abaixo do que se percebe. Retomar se o Início parecer lento no celular do Leonardo.

## M20: medição e divisão em partes (23/12)

**Medição.** `src/styles.css` tem 19.992 linhas. Cada regra foi ligada ao módulo pelas classes que só ele usa (conta aproximada, sem comentários): Jornada cerca de 4.000 linhas, em 28 pedaços; Estudos cerca de 2.700, em 39; outros módulos, somados, cerca de 4.700; uso comum do app cerca de 7.300.

**Partes (M cada, um PR por parte):**
1. **`Listas.tsx` e `Saude.tsx`** por assunto. Listas: mercado, receitas, preços e listas simples. Saúde: água e sono, dieta, remédios, consultas e corpo. Risco baixo: o código só muda de lugar.
2. **Estilos da Jornada e de Estudos** em arquivos próprios.
3. **Estilos dos outros módulos.** O que é comum continua junto.

**Risco (partes 2 e 3):** juntar os pedaços de um módulo muda a ordem das regras, e a ordem decide qual vale. Comparar as telas antes e depois, no celular e no computador, nos dois temas.
**Cuidado:** `src/styles.test.ts` e `src/theme.test.ts` leem o `styles.css` direto; ajustar junto.

**Decisão (Leonardo, 23/12):** adiado. O ganho é só de organização e a busca já acha o trecho certo. Se retomar, começar pela parte 1.
