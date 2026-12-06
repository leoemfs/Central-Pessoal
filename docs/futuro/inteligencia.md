# App mais inteligente (M53 + M55)

> Situação: **ideia especificada (06/12)**, aguardando aprovação. Pedido do Leonardo: "o app deve ir conhecendo o usuário, ajustando-se de acordo com os hábitos que ele mais faz e mais gosta. Eu gostaria de trazer uma inteligência maior para o app."
> **Afeta:** todos os módulos (lê os dados), Início (cartão Sugestões), Rotinas (M54), Revisão semanal, Configurações (privacidade).

## Dois níveis de inteligência
| | Nível 1: o app aprende com você (M53) | Nível 2: assistente com IA (M55) |
|---|---|---|
| O que é | Regras e contas feitas **no próprio celular** a partir dos seus dados | Conversar com o Claude sobre os seus dados ("monte uma rotina para mim") |
| Internet e custo | Não precisa. De graça | Precisa de internet e de uma chave da API (alguns centavos por conversa) |
| Privacidade | Nada sai do aparelho | Só o que você pedir é enviado, na hora que pedir |
| Quando | **Primeiro** | Depois do Nível 1, se você quiser |

**Recomendação:** começar pelo Nível 1. Ele já resolve "ir conhecendo e se ajustando", sem custo e sem mandar nada para fora. O Nível 2 vem depois, como um extra.

## Nível 1: o que o app aprende
O app guarda um **perfil de uso** calculado dos seus próprios registros (nunca precisa preencher):
- **Horários reais:** a que horas você costuma meditar, estudar, caminhar, jantar (pelas práticas e marcações).
- **O que você mais faz:** hábitos e práticas com mais constância.
- **O que você mais gosta:** práticas que você repete por vontade, notas que dá (filmes, receitas), humor dos dias com cada atividade ("dias com caminhada têm humor melhor").
- **O que não está funcionando:** blocos sempre pulados, hábitos esquecidos, horários que nunca batem.
- **Ritmo da semana:** dias mais cheios e mais leves.

### Como ele se ajusta
- **Sugere, você aceita com um toque.** Nada muda sozinho sem você ver. Exemplos:
  - "Você medita mais às 22:00 do que às 17:45. Mudar o bloco?"
  - "Estudos foi pulado 3 vezes nas segundas. Trocar segunda para Dia de caminhada?"
  - "Você caminhou 4 vezes este mês e o humor nesses dias foi melhor. Pôr um bloco de caminhada na quinta?"
  - "Você sempre lança 'Mercado' às sextas. Lembrar na sexta?"
- **Ajustes pequenos automáticos (opcional):** em Configurações › Inteligência, "Ajustar sozinho o que é pequeno" (ordem dos cartões do Início pelo uso, sugestões de autocompletar, horário padrão das práticas). Desligado por padrão.
- **"Agora não" ensina também:** se você recusa a mesma sugestão 2 vezes, ela não volta por 30 dias.

### Onde aparece
- **Início:** cartão **Sugestões** (no máximo 2 por dia, para não incomodar), com **Aceitar · Agora não**.
- **Dentro do módulo:** a sugestão daquele assunto (ex.: em Rotinas, a sugestão de horário).
- **Revisão semanal:** "O que o app percebeu nesta semana", com 3 a 5 observações.
- **Configurações › Inteligência:** ver o que o app aprendeu, apagar, e ligar ou desligar cada tipo de sugestão.

### Regras das sugestões (do M53, já anotadas)
Nota com lista de compras → "Levar para Listas?"; nota com data → "Criar compromisso?"; gasto que se repete todo mês → "Virar conta fixa?"; hábito esquecido 3 dias → lembrete gentil; categoria acima do normal → aviso.

## Você ampliado: mais formas de o app conhecer você (M53.0, 06/12)
Pedido do Leonardo: "expandir o Você e dar mais opções para o app aprender sobre o usuário". Regra: **nada de entrevista longa** e **nenhuma pergunta repetida** (o Você já tem nome, horário de acordar e dormir, como é o dia, tempo livre, gostos, áreas, metas, o que quer largar, limitações, dinheiro e anotações).

### 0. Duas entrevistas, cada uma no seu lugar (06/12, Leonardo)
- **Entrevista inicial (ao abrir o app pela primeira vez): só o mais necessário.** Nome, o que quer organizar (módulos), horário de acordar e dormir e o tempo livre. Em torno de 1 minuto, tudo pulável. O resto o app aprende com o uso.
- **Entrevista completa, no Você (quando a pessoa quiser):** botão **"Fazer a entrevista completa"** que passa por todas as seções abaixo, uma de cada vez, com "Parar aqui" a qualquer momento (o que foi respondido fica salvo). Também dá para abrir **só uma seção** pelo cartão dela.
- O que já foi respondido na inicial **não é perguntado de novo**; aparece preenchido para conferir.
- Mudança na entrevista inicial de hoje (E4, Projeto Enxuto): ver o que sai dela e passa para o Você antes de construir.

### 1. Novas seções no Você (todas opcionais, cada uma com 3 a 5 perguntas rápidas)
| Seção | O que pergunta | Para que o app usa |
|---|---|---|
| **Seu ritmo** | Você rende mais de manhã, à tarde ou à noite? Que horas chega em casa nos dias de trabalho? Que dias são mais cheios? | Horários das Rotinas, ordem dos blocos, dias leves |
| **Energia e descanso** | O que te relaxa (série, música, caminhar, cozinhar, celular…)? Quanto sono você precisa para ficar bem? Dorme melhor sem celular? | Bloco de descanso, fechamento da noite, Sono |
| **O que te motiva** | Prefere metas pequenas ou desafios? Gosta de ver números ou só de seguir? Recompensas da Jornada te animam? | Tom das sugestões, quantas metas mostrar, Jornada |
| **Gostos** | Gêneros de filmes e séries, comidas preferidas e as que evita, músicas para foco, assuntos que quer aprender | Filmes e séries, Cozinha, Estudos, Foco |
| **Corpo e saúde** | Atividade física que curte, nível de condicionamento, dores frequentes | Caminhada, treinos, alongamentos sugeridos |
| **Como quer ser lembrado** | Gentil ou direto? Quantas sugestões por dia? Horário de "não perturbe" | Cartão Sugestões e, depois, notificações |

O Você mostra a porcentagem do perfil ("Seu perfil: 60%") e sugere uma seção por vez, no máximo uma vez por semana.

### 2. Perguntas no momento certo (aprender sem formulário)
- Depois de uma prática: **"Gostou?" 👍 · 👎** (um toque, opcional). Ex.: depois da meditação guiada, da caminhada, de uma receita.
- Depois de um filme ou série marcado como visto: a nota (já prevista no M34).
- No fim do dia da rotina: **"O dia foi: leve · ok · pesado"**.
- No máximo **1 pergunta por dia**, e "não perguntar mais isso" sempre disponível.

### 3. "O que o app sabe sobre você"
Uma tela no Você com tudo o que foi **respondido** e tudo o que foi **aprendido** (Nível 1), separado e com a origem:
- "Você rende mais à noite" (respondido em 06/12)
- "Medita mais às 22:00" (aprendido: 12 de 15 meditações)
- "Dias com caminhada têm humor melhor" (aprendido: 8 semanas)

Cada linha dá para **corrigir** ("não é bem assim") ou **apagar**. Corrigir também ensina o app.

### Dados (rascunho)
`profile.more` (novas respostas, padrões vazios em `normalize()`), `feedback` (gostei/não por prática, receita, filme) e `learned` (o que o Nível 1 calculou, com a origem e a data). Tudo fica no aparelho e no backup.

## Nível 2: assistente com IA (M55, depois)
- Um botão **"Perguntar ao assistente"** em lugares certos: montar uma rotina, resumir a semana, planejar estudos, sugerir receitas com o que tem na lista.
- Usa o **Claude** pela API. Precisa de uma chave da API da Anthropic (paga por uso, alguns centavos por conversa) guardada só no seu aparelho.
- **Privacidade:** antes de enviar, o app mostra o que vai mandar (ex.: "os seus hábitos e a rotina desta semana, sem valores de dinheiro"). Nada é enviado sem você tocar em Enviar.
- O app continua funcionando sem o assistente.

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| M53.0 | Você ampliado: novas seções, perguntas no momento certo (👍 👎, como foi o dia) e "O que o app sabe sobre você" | M |
| M53.1 | Perfil de uso (horários reais, o que mais faz, o que pula, humor por atividade) e a tela Configurações › Inteligência | M |
| M53.2 | Cartão Sugestões no Início + sugestões de Rotinas (horário, troca de dia, bloco novo) | M |
| M53.3 | Sugestões dos outros módulos (Notas, Finanças, Hábitos) e "O que o app percebeu" na Revisão | M |
| M55 | Assistente com IA (Claude), opcional | G (dividir) |
