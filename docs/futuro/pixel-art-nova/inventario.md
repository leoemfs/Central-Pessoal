# Inventário da pixel art — Central Pessoal › Jornada

Lista de **tudo o que é desenhado em pixel art** no app hoje, com o tamanho de cada peça, para definir um **padrão visual único**. Levantada direto do código em 06/12/2026.

## O que é o app (contexto para quem vai desenhar)
- **Central Pessoal** é um app pessoal no celular (tela de ~412 px de largura, tema escuro: fundo preto, cartões cinza-escuros, destaque verde).
- A **Jornada** é a parte de jogo: um RPG que transforma hábitos reais em XP, ouro, baús e itens. Tem personagem que veste equipamentos, pet, casa, campanha com chefões, Codex (coleção), loja e mini games.
- As artes são **grades de pixels escritas em código** (cada letra = uma cor da paleta), convertidas em SVG com blocos alinhados (`shape-rendering: crispEdges`).
- Muitas artes foram desenhadas pequenas e depois **dobradas automaticamente** (um filtro duplica cada pixel e acrescenta contorno e sombra). Elas aparecem nítidas, mas sem detalhe novo. A coluna **Origem** diz isso.

**Legenda da Origem:** **Redesenhado** = desenhado à mão já com o dobro de pixels · **Dobrado** = desenho antigo dobrado pelo filtro (o desenho real tem metade do tamanho) · **Original** = sem dobrar.

**Tamanho** = grade de pixels atual (largura × altura). **Na tela** = tamanho de exibição base, antes de o app ampliar com CSS.

## Pedido ao Gemini
Com base neste inventário e nas referências de estilo (pixel art moderna de RPG indie, estilo Stardew Valley / Sea of Stars), proponha **um padrão visual único** para a Jornada:
1. **Tamanho de grade por categoria** (ícone de item, pet, personagem, rosto, chefão, casa, região do mapa, cenário, ícones pequenos de interface), mantendo a proporção entre personagem, pet e casa na mesma cena.
2. **Paleta mestra** (cores com 4 tons cada: sombra, base, luz e brilho), com sombras puxando para roxo/azul e luzes para amarelo.
3. **Contorno** (cor do externo, uso de contorno interno colorido), **direção da luz** e **proporção chibi** do personagem e dos pets.
4. **Molduras** de ícone por raridade (Comum, Raro, Épico, Místico) e fundo do ícone.
5. Uma **ordem de redesenho** (o que refazer primeiro para o app parecer novo mais rápido).

**Anexe junto:** a imagem de referência do estilo desejado (rei arqueiro de coroa com o gato laranja, casa, árvore e ícones em molduras escuras).

## Regras já combinadas (proposta atual, pode ser revista)
- Ícones de inventário: **32×32**, centralizados em moldura escura `#231b38` com cantos arredondados.
- Personagem e pets: **48 a 64 px**; personagem principal testado em **64 px**. Pets **de 4 patas** (não em pé), cabeça grande, olhos grandes com brilho branco no canto superior esquerdo.
- Cenário: **160×90** (16:9), em 4 camadas (céu e sol · colinas · casa e árvore · chão e caminho).
- Contorno externo `#141020` (nunca preto puro); contorno interno um tom mais escuro da própria cor; luz do topo-esquerda; no mínimo 4 tons por cor; sem desfoque nem degradê suave.
- Raridades e cores atuais: Comum `#a1a1aa` · Raro `#60a5fa` · Épico `#c084fc` · Místico `#fde047`.

## 1. Personagem principal
- **Corpo vestido (avatar):** 64×60 (na tela 32×30). Origem: **Redesenhado** (corpo) + roupas encaixadas por cima. Visto de frente.
- **Variações:** gênero homem ou mulher · pele: clara, média, escura · cabelo: castanho, preto, loiro, ruivo.
- **Espaços de equipamento que aparecem no corpo:** elmo, roupa, botas, arma (espada, cajado ou arco com aljava), colar. Botas aladas ganham asas. Anéis e artefatos não aparecem no corpo.
- Aparece em: tela principal da Jornada (cena), tela cheia do personagem, Arsenal (provador), Campanha (mapa), entrada da Jornada e Início do app.

## 2. Itens do Arsenal (todos)
Total: **49 itens**. Ícone de cada um no Arsenal, na loja, nos baús e no Codex.

### Elmos (cabeça) (4)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Capuz de couro | Comum | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Elmo de ferro | Raro | 32×30 | 16×15 | Dobrado (original 16 px) | — |
| Chapéu de mago | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Coroa de cristal | Místico | 32×24 | 16×12 | Dobrado (original 16 px) | — |

### Roupas e armaduras (9)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Túnica de aprendiz | Comum | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Gibão de couro | Comum | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Cota de malha | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Manto arcano | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Armadura de placas | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Armadura de cristal | Místico | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Manto da floresta | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | só na campanha: Floresta da Rotina |
| Armadura da montanha | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | só na campanha: Montanha da Disciplina |
| Armadura da arena | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | só na campanha: Arena de Ferro |

### Botas (5)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Sapatos simples | Comum | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Botas de couro | Comum | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Botas de ferro | Raro | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Botas aladas | Místico | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Botas do pântano | Épico | 32×26 | 16×13 | Dobrado (original 16 px) | só na campanha: Pântano das Tentações |

### Armas (13)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Espada de madeira | Comum | 32×32 | 16×16 | Redesenhado | espada |
| Espada de ferro | Raro | 32×32 | 16×16 | Redesenhado | espada |
| Lâmina rubi | Épico | 32×32 | 16×16 | Redesenhado | espada |
| Espada da aurora | Místico | 32×32 | 16×16 | Redesenhado | espada |
| Cajado de galho | Comum | 32×32 | 16×16 | Redesenhado | cajado |
| Cajado de cristal | Raro | 32×32 | 16×16 | Redesenhado | cajado |
| Cajado estelar | Místico | 32×32 | 16×16 | Redesenhado | cajado |
| Cajado do saber | Épico | 32×32 | 16×16 | Redesenhado | cajado; só na campanha: Torre do Saber |
| Lâmina da ordem | Místico | 32×32 | 16×16 | Redesenhado | espada; só na campanha: Castelo do Caos |
| Arco curto | Comum | 32×38 | 16×19 | Redesenhado | arco |
| Arco longo de teixo | Raro | 32×38 | 16×19 | Redesenhado | arco |
| Arco élfico | Épico | 32×38 | 16×19 | Redesenhado | arco |
| Arco do vento | Místico | 32×38 | 16×19 | Redesenhado | arco |

### Anéis (5)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Bracelete do titã | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Bracelete do mercador | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | só na campanha: Mercado de Ouro |
| Anel de ferro | Comum | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Anel do foco | Raro | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Anel da aurora | Místico | 32×26 | 16×13 | Dobrado (original 16 px) | — |

### Colares (4)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Amuleto da gota | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Coração de cristal | Místico | 32×26 | 16×13 | Dobrado (original 16 px) | — |
| Colar de pérola | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Colar de dente de lobo | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | — |

### Artefatos (itens mágicos) (9)
| Item | Raridade | Tamanho | Na tela | Origem | Observação |
|---|---|---|---|---|---|
| Pena do vento | Raro | 32×32 | 16×16 | Dobrado (original 16 px) | — |
| Grimório | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Lanterna da sabedoria | Raro | 32×28 | 16×14 | Dobrado (original 16 px) | — |
| Ampulheta | Raro | 32×30 | 16×15 | Dobrado (original 16 px) | — |
| Olho do oráculo | Místico | 32×32 | 16×16 | Dobrado (original 16 px) | — |
| Pena da fênix | Místico | 32×32 | 16×16 | Dobrado (original 16 px) | — |
| Estrela polar | Místico | 32×30 | 16×15 | Dobrado (original 16 px) | — |
| Lanterna da calma | Épico | 32×28 | 16×14 | Dobrado (original 16 px) | só na campanha: Jardim da Calma |
| Grimório das estrelas | Místico | 32×28 | 16×14 | Dobrado (original 16 px) | — |

## 3. Pets
Total: **16 pets**, cada um com várias pelagens (cores). Aparecem na cena, no Bichinho virtual, no Codex e nos mini games.

| Pet | Raridade | Tamanho | Na tela | Origem | Pelagens |
|---|---|---|---|---|---|
| Gatinho | Comum | 24×20 | 12×10 | Redesenhado | Cinza, Laranja, Preto, Branco, Siamês, Galáctico |
| Cãozinho | Comum | 24×20 | 12×10 | Redesenhado | Caramelo, Preto, Chocolate, Dourado, Malhado, Brasa |
| Coelho | Raro | 24×24 | 12×12 | Redesenhado | Branco, Cinza, Marrom |
| Coruja | Raro | 24×24 | 12×12 | Redesenhado | Parda, Das neves, Da noite |
| Beija-flor | Raro | 28×20 | 14×10 | Redesenhado | Esmeralda, Safira, Ametista |
| Esquilo | Raro | 28×24 | 14×12 | Redesenhado | Ruivo, Cinza, Dourado |
| Tartaruga | Raro | 30×16 | 15×8 | Redesenhado | Da mata, Do mar, Da areia |
| Raposa | Raro | 24×20 | 12×10 | Redesenhado | Vermelha, Do ártico, Prateada |
| Cavalinho | Raro | 48×38 | 24×19 | Redesenhado | Alazão, Tordilho, Preto |
| Lobo filhote | Épico | 24×20 | 12×10 | Redesenhado | Cinzento, Da neve, Sombra |
| Sapinho do pântano | Épico | 24×18 | 12×9 | Redesenhado | Verde, Azul-veneno, Dourado |
| Golem de pedra | Épico | 24×24 | 12×12 | Redesenhado | Pedra, Lava, Cristal |
| Fênix filhote | Épico | 24×24 | 12×12 | Redesenhado | Chama, Chama azul |
| Dragãozinho | Místico | 32×26 | 16×13 | Redesenhado | Esmeralda, Rubi, Noite, Dourado |
| Grifo | Místico | 32×26 | 16×13 | Redesenhado | Real, Tempestade |
| Unicórnio | Místico | 48×42 | 24×21 | Redesenhado | Pérola, Aurora |

- **Gatinho do Bichinho virtual** (desenho maior, próprio): frente e costas 24×20, de lado 28×18. Redesenhado.
- **Observação:** os pets têm tamanhos diferentes entre si (de 24×18 a 48×42); o padrão novo deve fixar uma grade.

## 4. Casas (moradias)
| Casa | Raridade | Tamanho | Na tela | Origem |
|---|---|---|---|---|
| Barraca de viajante | Comum | 44×28 | 22×14 | Redesenhado |
| Casinha | Comum | 48×38 | 24×19 | Redesenhado |
| Casa de pedra | Raro | 48×38 | 24×19 | Redesenhado |
| Torre do mago | Épico | 28×64 | 14×32 | Redesenhado |
| Castelinho | Épico | 60×48 | 30×24 | Redesenhado |
| Castelo | Místico | 88×72 | 44×36 | Redesenhado |

Cada casa muda as cores conforme o céu (manhã, tarde, noite, chuva).

## 5. Cenário (fundo da Jornada)
- **Cena principal:** faixa de **210 px de altura** na largura da tela. Céu em **degradê de CSS** (não é pixel art) + nuvens de CSS + chão de CSS; por cima, peças de pixel art: casa, árvore, sol ou lua, estrelas, personagem e pet.
- **Céus:** manha, tarde, noite, chuva (cada um com paleta própria de céu, chão, grama, folhas e nuvens). Estrelas à noite (uma por dia registrado), arco-íris depois da chuva.
- **Sol:** 24×24 (na tela 12×12). Redesenhado.
- **Lua:** 24×24 (na tela 12×12). Redesenhado.
- **Árvore:** 20×30 (na tela 10×15). Redesenhado.
- **Estrela:** 5×5. Original.
- **Tela cheia do personagem:** a mesma cena ocupando a tela toda, com relógio e escolha do céu.
- **Quartos do Bichinho** (quarto, banheiro, lá fora): paredes e chão feitos com **padrões de CSS** conforme a casa (barraca, casinha, pedra, torre, castelinho, castelo). Lá fora = cena da Jornada.
- **Observação:** hoje o fundo não é uma imagem única de pixel art; a proposta é um cenário 160×90 inteiro em pixel art.

## 6. Modo Campanha
### Regiões do mapa
| Região | Tamanho | Na tela | Origem |
|---|---|---|---|
| Vila do Começo | 48×38 | 24×19 | Redesenhado (casa) |
| Floresta da Rotina | 34×32 | 17×16 | Dobrado |
| Arena de Ferro | 40×24 | 20×12 | Dobrado |
| Mercado de Ouro | 36×24 | 18×12 | Dobrado |
| Pântano das Tentações | 40×18 | 20×9 | Dobrado |
| Torre do Saber | 28×64 | 14×32 | Redesenhado (casa) |
| Jardim da Calma | 36×34 | 18×17 | Dobrado |
| Montanha da Disciplina | 40×22 | 20×11 | Dobrado |
| Castelo do Caos | 88×72 | 44×36 | Redesenhado (casa) |

O mapa liga as regiões por um caminho; a bandeira marca onde o personagem está. O fundo do mapa é de CSS.

### Chefões
| Chefão (região) | Tamanho | Na tela | Origem |
|---|---|---|---|
| Lobo da Preguiça (Floresta da Rotina) | 32×30 | 16×15 | Dobrado (original 16 px) |
| Ogro do Sofá (Arena de Ferro) | 32×32 | 16×16 | Dobrado (original 16 px) |
| Goblin dos Juros (Mercado de Ouro) | 32×30 | 16×15 | Dobrado (original 16 px) |
| Serpente do Vício (Pântano das Tentações) | 32×30 | 16×15 | Dobrado (original 16 px) |
| Guardião do Esquecimento (Torre do Saber) | 32×30 | 16×15 | Dobrado (original 16 px) |
| Sombra da Ansiedade (Jardim da Calma) | 32×32 | 16×16 | Dobrado (original 16 px) |
| Gigante da Desordem (Montanha da Disciplina) | 32×28 | 16×14 | Dobrado (original 16 px) |
| Senhor do Caos (Castelo do Caos) | 32×28 | 16×14 | Dobrado (original 16 px) |

Aparecem em silhueta escura até serem vencidos, com barra de vida na luta.

### Personagens que falam (NPCs)
| Personagem | Tamanho | Na tela | Origem |
|---|---|---|---|
| Mestra Lume (mentora; entrada, entrevista e campanha) | 32×32 | 16×16 | Dobrado; **os três usam o mesmo rosto**, só muda a cor |
| Nina, a mercadora (loja, Mercado de Ouro) | 32×32 | 16×16 | Dobrado; **os três usam o mesmo rosto**, só muda a cor |
| Tork, o ferreiro (Arena de Ferro, Montanha) | 32×32 | 16×16 | Dobrado; **os três usam o mesmo rosto**, só muda a cor |

Já existe prévia aprovada de rostos novos em 48×48, um diferente para cada personagem.

## 7. Baús
| Baú | Tamanho | Na tela | Origem |
|---|---|---|---|
| Baú de bronze (fechado e aberto) | 32×26 | 16×13 | Dobrado (original 16 px) |
| Baú de prata (fechado e aberto) | 32×26 | 16×13 | Dobrado (original 16 px) |
| Baú de dourado (fechado e aberto) | 32×26 | 16×13 | Dobrado (original 16 px) |
| Baú de cristal (fechado e aberto) | 32×26 | 16×13 | Dobrado (original 16 px) |

## 8. Moedas, recompensas e ícones pequenos
| Peça | Tamanho | Na tela | Origem | Onde aparece |
|---|---|---|---|---|
| Moeda de ouro | 16×16 | 8×8 | Dobrado | ouro dos hábitos, loja |
| Ficha (mini games) | 16×16 | 8×8 | Dobrado | moeda do Bichinho |
| Cristal | 16×14 | 8×7 | Dobrado | forja dos itens místicos |
| Chama (sequência) | 16×20 | 8×10 | Dobrado | dias seguidos |
| Estrela | 16×14 | 8×7 | Dobrado | Codex, festa de nível |
| Coração | 14×12 | 7×6 | Dobrado | Bichinho, humor |
| Bandeira (mapa) | 16×16 | 8×8 | Dobrado | campanha |
| Pote de moedas (caixinha) | 24×28 | 12×14 | Dobrado | caixinhas de Finanças |
| Medalha de título | 20×24 | 10×12 | Dobrado | títulos (6 cores; cinza se não conquistada) |
| Troféu (conquistas dos jogos) | 24×18 | 24×18 | Redesenhado | Codex dos mini games |
| Bigorna (forja) | 16×9 | 16×9 | Original | forja |
| Martelo (forja) | 8×8 | 8×8 | Original | forja |

## 9. Barra de navegação da Jornada
Barra própria do jogo, em **duas fileiras de 5** ícones, com nome embaixo em fonte de pixel. Hoje os ícones **reaproveitam outras artes**:
| Botão | Arte usada hoje | Tamanho |
|---|---|---|
| Jornada (início) | Barraca de viajante | 44×28 |
| Campanha | Castelo | 88×72 |
| Arsenal | Espada | 32×32 |
| Baús | Baú de bronze | 32×26 |
| Ficha (do personagem) | Grimório | 32×28 |
| Pet | pet escolhido | 24×20 (varia) |
| Casa | casa atual | varia |
| Codex | Olho do oráculo | 32×32 |
| Mini games | controle (próprio) | 16×9 |
| Loja | sacola (própria) | 14×12 |

- Cadeado (item bloqueado): 8×9. Original.
- **Observação:** os ícones da barra têm tamanhos e estilos diferentes entre si; o padrão novo deve definir ícones próprios para a barra, todos do mesmo tamanho.

## 10. Bichinho virtual (quarto do pet)
Objetos pequenos que aparecem no quarto, no banheiro e na loja do pet. Todos **originais** (sem dobrar):
| Objeto | Tamanho |
|---|---|
| Caminha | 20×7 |
| Caminha real | 20×7 |
| Janela | 12×9 |
| Bolinha | 8×8 |
| Pote de comida (cheio e vazio) | 10×5 |
| Bandeira (castelo) | 8×10 |
| Tocha | 5×7 |
| Petisco | 8×6 |
| Banheira | 20×6 |
| Toalha | 6×7 |
| Sabonete | 7×5 |
| Escova de dente | 5×7 |
| Patinho de borracha | 8×7 |
| Flores | 5×6 |
| Ratinho de brinquedo | 10×6 |
| Novelo | 9×6 |
| Tapete | 24×5 |
| Quadro | 10×8 |
| Lacinho | 7×5 |
| Chapéu | 8×5 |
| Cachecol | 12×5 |
| Casinha do pet | 12×10 |
| Escova | 8×5 |

## 11. Mini games
| Peça | Tamanho | Origem |
|---|---|---|
| Peixe (Pescaria: comum, raro, dourado) | 24×10 | Redesenhado |
| Ícone do Sudoku | 24×24 | Redesenhado |
| Ícone do Pulo nas nuvens | 24×24 | Redesenhado |
| Plataformas do Pulo (galho, pedra, nuvem) | largura variável × 6 | Redesenhado |
| Moeda do Pulo | 8×8 | Original |
| Mola do Pulo | 8×8 | Original |

Os outros jogos (Corrida do pet, Memória, Respira com o pet) usam o pet e os ícones de itens.

## 12. Telas que juntam essas artes
- **Início do app:** cartão da Jornada com a cena pequena (personagem, pet, casa).
- **Entrada da Jornada:** animação de portal em pixels (degraus com borda dourada e roxa) e a cena.
- **Tela principal da Jornada:** cena, sequência (chama), baús para abrir, missões do dia.
- **Arsenal:** personagem vestido + grade de ícones dos itens com moldura na cor da raridade.
- **Baús, Loja, Codex** (coleção com silhuetas do que falta), **Ficha** (atributos e medalhas), **Campanha** (mapa, chefões, falas), **Bichinho** e **Mini games**.

## Resumo dos tamanhos de hoje
| Categoria | Tamanho atual | Quantidade |
|---|---|---|
| Personagem vestido | 64×60 | 1 corpo, 2 gêneros, 3 peles, 4 cabelos |
| Ícones de itens | 32×28 a 32×32 (dobrados de 16) | 49 |
| Pets | 24×18 a 48×42 (variam) | 16 (cada um com várias pelagens) |
| Casas | 44×28 a 48×38 | 6 |
| Chefões | ~32×32 (dobrados de 16) | 8 |
| Regiões do mapa | 34×32 a 48×38 | 9 |
| Rostos dos NPCs | 32×32 (mesmo rosto) | 3 |
| Baús | 32×26 | 4 tipos × fechado/aberto |
| Ícones pequenos (moeda, cristal, chama…) | 14×12 a 24×28 | 12 |
| Objetos do Bichinho | 5×5 a 24×7 | 23 |
| Ícones dos mini games | 24×24 | 6 |
| Barra da Jornada | reaproveita artes (tamanhos variados) | 10 botões |
| Cenário | céu e chão em CSS + peças | 4 céus |
