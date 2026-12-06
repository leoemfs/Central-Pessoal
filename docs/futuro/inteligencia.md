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

## Nível 2: assistente com IA (M55, depois)
- Um botão **"Perguntar ao assistente"** em lugares certos: montar uma rotina, resumir a semana, planejar estudos, sugerir receitas com o que tem na lista.
- Usa o **Claude** pela API. Precisa de uma chave da API da Anthropic (paga por uso, alguns centavos por conversa) guardada só no seu aparelho.
- **Privacidade:** antes de enviar, o app mostra o que vai mandar (ex.: "os seus hábitos e a rotina desta semana, sem valores de dinheiro"). Nada é enviado sem você tocar em Enviar.
- O app continua funcionando sem o assistente.

## Divisão
| Parte | O que entra | Tam. |
|---|---|---|
| M53.1 | Perfil de uso (horários reais, o que mais faz, o que pula, humor por atividade) e a tela Configurações › Inteligência | M |
| M53.2 | Cartão Sugestões no Início + sugestões de Rotinas (horário, troca de dia, bloco novo) | M |
| M53.3 | Sugestões dos outros módulos (Notas, Finanças, Hábitos) e "O que o app percebeu" na Revisão | M |
| M55 | Assistente com IA (Claude), opcional | G (dividir) |
