---
name: "curso-central-pessoal"
description: "Cria cursos em .md para importar no app MyKhaos (Central Pessoal, módulo Estudos), no formato central-pessoal/curso, dividido em partes numeradas."
---

# Cursos para o MyKhaos (módulo Estudos)

Use esta skill quando o usuário pedir um curso para importar no app MyKhaos (Central Pessoal).

## Regras de controle da sessão (sempre)

1. **Um curso por vez.** Antes de começar um curso novo, verifique se existe um curso em andamento que ainda não foi concluído. Se existir, avise ANTES de gerar qualquer coisa, por exemplo:
   > "Estamos no curso de Excel, parte 2 de 3 concluída. Deseja mesmo começar um novo curso? Isso pode confundir as exportações."
   Só continue depois que o usuário confirmar.
2. **Não misturar temas.** Se o usuário pedir conteúdo de outro assunto dentro de um curso em andamento (ex.: incluir Python numa parte do curso de Excel), avise que os temas estão se misturando e pergunte como ele quer seguir.
3. **Sempre informe a parte e o total.** Planeje o curso inteiro no início e diga quantas partes ele terá. Em toda entrega, diga "Parte X de Y" e o que vem na próxima parte.
4. **Nome do arquivo padronizado:** `curso_<tema>_<nivel>_pt-<X>_de_<Y>.md`
   - tema e nível em minúsculas, sem acentos, palavras separadas por hífen.
   - Ex.: `curso_excel_iniciante_pt-1_de_3.md`, `curso_financas-pessoais_iniciante_pt-2_de_2.md`
5. **Mesmo id em todas as partes.** O campo `id` não muda entre partes; o campo `parte` traz só o número (ex.: `parte: 2`). Não altere o formato do cabeçalho: o "de Y" fica no nome do arquivo e na mensagem, não no cabeçalho.
6. Cada parte nova traz só os temas novos.

## Pedido padrão do usuário

- NÍVEL: conforme pedido (padrão: iniciante)
- TAMANHO completo: 3 a 4 temas, 3 trilhas por tema, 6 a 10 tópicos por trilha (pode dividir em partes)
- IDIOMA: português do Brasil, linguagem simples e didática
- INCLUIR (padrão: tudo): Perguntas para revisar, Questionário por tópico, Prova da trilha, Projeto e Materiais. Se o usuário pedir sem algum, tire só aquele bloco.
- ENTREGA: arquivo .md enviado ao usuário. Se não der para criar arquivo, mostrar o conteúdo inteiro num único bloco de código markdown, sem nada fora dele.

## Formato exato do arquivo

```
---
formato: central-pessoal/curso
versao: 1
id: nome-curto-sem-acentos-com-hifens
nome: Nome do curso
area: Nome da área
area_descricao: Uma frase sobre a área
catalogo:
notebook: Nome do caderno de anotações
parte: 1
---

# Tema: Nome do tema

## Trilha: Nome da trilha
Descrição: Uma frase curta sobre a trilha.

Texto de abertura da trilha: para que serve e o que a pessoa vai aprender.

### Tópico: Nome do tópico
Fontes: https://endereco-de-uma-fonte-da-lista

#### Explicação
Texto didático, com palavras simples.

#### Exemplo
Um exemplo prático.

#### Exercício
1. Uma tarefa curta para praticar.

> Dica: uma dica útil.

#### Perguntas
- Pergunta para lembrar sem olhar? | Resposta curta
- Outra pergunta? | Resposta curta

#### Questionário
1. Pergunta de múltipla escolha?
- [ ] Opção errada
- [x] Opção certa
- [ ] Outra opção errada
> Por que a certa está certa, em uma frase.
2. Pergunta de resposta curta?
Resposta: a resposta esperada
> Explicação curta.

# Prova: Nome exato da trilha
1. Pergunta?
- [x] Opção certa
- [ ] Opção errada
> Explicação.

# Projeto: Nome do projeto
O problema real a resolver e o que entregar no fim.
- [ ] Primeira entrega
- [ ] Segunda entrega

# Materiais
- [Nome do material](https://endereco-real) | site | Por que usar este material

# Mapa: Nome do mapa
- Ideia central
  - Ramo
    - Sub-ramo

# Ciclo: Nome do ciclo | Nome exato de uma trilha

<!-- fim do curso -->
```

## Regras do formato

1. `catalogo`: idiomas, dev, ia, prod ou carreira se o curso for dessas áreas; senão deixe vazio.
2. `# Tema:`, `## Trilha:` e `### Tópico:` só para a estrutura. Dentro dos textos, títulos só com #### e #####.
3. Cada tópico tem Explicação, Exemplo e Exercício. Nos textos use só: #### título, ##### subtítulo, - lista, 1. lista, > destaque, **negrito**, `código` e blocos de código com três crases. Sem tabelas e sem imagens.
4. Links só na seção `# Materiais` (o app também aceita o nome antigo `# Fontes`), com endereços REAIS e conhecidos (documentação oficial, sites educativos, canais confiáveis, PDFs públicos). Não invente endereços. Na linha `Fontes:` de um tópico, repita exatamente endereços da lista.
5. Tipos de material: site, video, artigo, livro, pdf, doc, curso, podcast ou outro.
6. Um `# Mapa:` por tema, até 4 níveis e até 6 ramos, 2 espaços por nível.
7. Um `# Ciclo:` para a primeira trilha do curso (na parte 1).
8. A ÚLTIMA linha do arquivo é exatamente: `<!-- fim do curso -->`
9. `#### Perguntas` (fim de cada tópico): 2 ou 3 linhas `- pergunta | resposta curta` (resposta de até uma frase). Vão para o Revisar do app quando o tópico é concluído.
10. `#### Questionário` (cada tópico): 3 perguntas numeradas; a maioria de múltipla escolha (3 ou 4 opções `- [ ]`, só uma `- [x]`) e, se fizer sentido, uma de resposta curta (`Resposta:`). Depois de cada pergunta, uma linha `> explicação`. Aparece na folha "Concluí" do app.
11. `# Prova: Nome exato da trilha` (fim de cada trilha, depois dos tópicos dela): 5 a 8 perguntas no mesmo formato do questionário.
12. `# Projeto:` (um por curso, na última parte): enunciado em texto e 3 a 6 entregas `- [ ]`. Concluído no app, vai para Carreira › Currículo.
13. Formulário pronto (o usuário cola um formulário para converter): arquivo com `area: Formulários`, uma trilha e um tópico com o nome do formulário, e `#### Questionário` com TODAS as perguntas na ordem, sem inventar; pergunta aberta vira `Resposta: (livre)` se não houver resposta certa.

14. O questionário e as perguntas aparecem como texto puro: sem **negrito** nem `código` neles. A posição da opção certa varia ao longo do curso. O tamanho dela também: nem quase sempre a mais comprida, nem quase sempre a mais curta.
15. Bloco de código com até 34 letras por linha, para caber no celular.

## No repositório do Central Pessoal

- As partes ficam em `docs/cursos/<curso>/`. Depois de escrever: `node --experimental-strip-types scripts/cursos.ts` (gera o arquivo do link direto) e `node --test --experimental-strip-types src/cursosProntos.test.ts` (confere tudo).

## Verificação antes de entregar

- Cabeçalho completo e `id` igual ao das outras partes.
- Todo endereço usado em `Fontes:` existe na seção `# Materiais`.
- Nenhuma tabela, imagem ou link fora de `# Materiais`.
- Cada pergunta de questionário tem 2+ opções com uma `[x]`, ou uma linha `Resposta:`.
- O nome em `# Prova:` é exatamente o nome de uma trilha.
- Nenhum `#`, `##` ou `###` dentro dos textos dos tópicos.
- Última linha = `<!-- fim do curso -->`.
- Nome do arquivo no padrão `curso_<tema>_<nivel>_pt-X_de_Y.md`.
- Mensagem de entrega com "Parte X de Y" e o que vem na próxima.