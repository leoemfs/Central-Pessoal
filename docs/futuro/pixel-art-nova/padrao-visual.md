# Padrão visual da Jornada (pixel art "Hi-Bit")

Proposto pelo Gemini a partir do `inventario.md` e trazido pelo Leonardo em 06/12/2026. **Situação: aguardando aprovação** para virar regra (aí substitui a regra dos "24 pixels" no `CLAUDE.md`).
Imagem de referência do estilo: `referencia.jpg` (rei arqueiro, gato gordinho, cenário e ícones em molduras escuras).

## 1. Tamanho da grade por categoria

| Categoria | Grade (px) | Enquadramento |
|---|---|---|
| Ícones de itens e recompensas | 32 × 32 | centralizados, margem de 2 a 3 px |
| Barra de navegação da Jornada | 32 × 32 | desenhos próprios para os 10 botões |
| Personagem principal (vestido) | 64 × 64 | detalhe de roupa e elmo como o rei da referência |
| Rostos dos NPCs (falas) | 48 × 48 | retratos ao lado do texto |
| Pets e criaturas | 48 × 48 | todos na mesma grade |
| Chefões da campanha | 64 × 64 | porte de chefe, também em silhueta |
| Casas (moradias) | 64 × 64 | todas na mesma grade |
| Regiões do mapa | 48 × 48 | pontos do mapa |
| Cenário de fundo (16:9) | 160 × 90 | imagem única de pixel art (sai o céu e o chão de CSS) |
| Objetos do Bichinho | 16 × 16 a 32 × 16 | itens pequenos |

Na cena 160×90: personagem e pet com os pés no chão, na frente da casa; a casa um pouco maior e ao fundo.

## 2. Paleta mestra (4 tons, com mudança de matiz)

Sombras puxam para roxo/azul frio; luzes puxam para amarelo quente.

| Cor | Sombra | Base | Luz | Brilho |
|---|---|---|---|---|
| Roxo (túnicas, detalhes) | `#2a1147` | `#562796` | `#8c4feb` | `#b285ff` |
| Dourado (coroas, destaques) | `#733e0c` | `#b36b19` | `#f5b027` | `#ffea79` |
| Laranja (fogo, pets, raposa) | `#5c1800` | `#bd420b` | `#f27f22` | `#ffb56e` |
| Marrom (couro, troncos) | `#2d1610` | `#532c1b` | `#8c5236` | `#b07e60` |
| Metal/ferro (espadas, elmos) | `#25283d` | `#47587a` | `#7da0c4` | `#cadcf2` |
| Verde (folhagem, campos) | `#0e301d` | `#1a592e` | `#3db841` | `#87f542` |

## 3. Linha, luz e proporção

- **Contorno externo:** sempre, `#141020` (nunca preto puro).
- **Contorno interno (sel-out):** um tom mais escuro que a cor vizinha, para separar partes sem pesar.
- **Luz:** do topo-esquerda (10h); brilho no canto de cima à esquerda, sombra embaixo à direita.
- **Personagem chibi:** cabeça com ~40% da altura, olhos grandes, braços e pernas curtos com mãos e pés visíveis.
- **Pets de 4 patas:** de perfil ou diagonal, olhando um pouco para quem vê; patas e cauda curtas, olhos enormes com brilho, formas redondas e simpáticas.

## 4. Molduras por raridade

Base de todas: moldura escura arredondada `#231b38`, cantos sombreados `#1c152a`.

| Raridade | Cor | Moldura |
|---|---|---|
| Comum | `#a1a1aa` | metal fosco, sem brilho |
| Raro | `#60a5fa` | cantos reforçados de prata, leve brilho azul por dentro |
| Épico | `#c084fc` | ornamentada, cantos pontudos, chispas roxas |
| Místico | `#fde047` | ouro reluzente, joias azuis nas pontas, partículas douradas |

## 5. Ordem de redesenho

1. **Fase 1, a cena:** cenário 160×90, personagem vestido 64×64, as 6 casas 64×64, gatinho 48×48 e árvore.
2. **Fase 2, navegação e riquezas:** 10 botões da barra 32×32, 4 baús (fechado e aberto) 32×32, moedas, cristais e recompensas.
3. **Fase 3, arsenal:** os 49 itens 32×32 e as molduras.
4. **Fase 4, falas e mundo:** 3 rostos 48×48, mapa da campanha e 8 chefões 64×64.
5. **Fase 5, o resto:** os outros 15 pets, mini games e objetos do Bichinho.

## Observações do Claude (para decidir antes de construir)

1. **Pet do tamanho certo na cena:** pet 48 e personagem 64 deixam o pet com 3/4 da altura do herói; na referência o gato tem menos da metade. Proposta: a grade do pet é 48×48, mas o corpo ocupa **~36 px de altura** dentro dela (o resto é margem e cauda).
2. **Objetos do Bichinho:** com o pet em 48, a caminha, a banheira e o tapete precisam crescer junto (cerca de 40×14), senão ficam pequenos demais perto dele. Proposta: objetos de **16×16 a 48×16**.
3. **Cores que faltam na paleta:** pele (3 tons de pessoa), cabelos, vermelho (telhado, rubi), azul (pedras, água, céu), creme/branco (barriga dos pets, paredes) e cinza de pedra. Proposta: completar seguindo a mesma regra de 4 tons.
4. **Fase 1 é grande (G):** o personagem vestido envolve **35 peças que vão no corpo** (4 elmos, 9 roupas, 5 botas, 13 armas, 4 colares). Proposta: Fase 1 em partes: a) cenário + árvore + gatinho; b) corpo-base + roupas iniciais; c) as 6 casas; d) o resto das peças do corpo.
