# Pixel art nova (N2.19): os desenhos da Jornada

**No app desde a v0.318.0.** O que o app usa sai daqui:

| Quero mudar | Mexer em | Depois rodar (dentro de `v3/`) |
|---|---|---|
| Chefão, região, rosto, objeto do Bichinho, peça de jogo | `v3/mundo/` (`chefes.py`, `regioes.py`, `rostos.py`, `objetos.py`; pincel em `kit.py`) | `cd mundo && python3 mundo.py && cd .. && python3 exportar.py` |
| Móvel da sala (N2.23) | `v3/mundo/moveis.py`, já no tamanho final; móvel novo também entra em `FURNITURE` (`src/jornada/catalog.ts`) e ganha frase em `lore.ts` | `cd mundo && python3 mundo.py && cd .. && python3 exportar.py` |
| Personagem, roupa, botas, elmo ou arma no corpo | `v3/heroi/` | `cd heroi && python3 heroi.py && cd .. && python3 exportar.py` |
| Ícone de roupa ou de botas no Arsenal | `v3/arsenal/vestir.py` (uma função por peça; as cores seguem `src/jornada/heroi.ts`) | `cd arsenal && python3 vestir.py && cd .. && python3 exportar.py` |
| Baú, casa de pedra, torre ou castelo | `v3/baus/baus.py` ou `v3/casas/casas.py`; casa com janela em outro lugar: acertar `WINDOWS` em `src/jornada/imagens.ts` | rodar o script na pasta dele e depois `python3 exportar.py` |
| Esquilo | `v3/pets2/esquilo.py`; mudou a pose ou o tamanho: acertar `FACES` (olhos, boca, chapéu, laço, cachecol e rosto) em `src/jornada/imagens.ts` | `cd pets2 && python3 esquilo.py && cd .. && python3 exportar.py` |
| Outro item do Arsenal, pet, casa, barra, moedas | o `.json` da peça em `v3/arsenal`, `pets`, `pets2`, `pets3`, `casas`, `baus`, `barra` ou `icones` | `python3 exportar.py` |
| Céu, chão, pote, quarto, mapa, plataformas, entradas das regiões | direto no app: `src/jornada/cenario.ts`, `arteMapa.ts`, `arteJogos.ts`, `entradas.ts` | nada |

`exportar.py` escreve `src/jornada/arteData.ts` e `arteHeroi.ts` (gerados: não editar à mão). Mudou qualquer desenho: rodar também `catalogo/catalogo.py` (refaz o catálogo com tudo o que o app usa) e publicar de novo no mesmo endereço: https://claude.ai/artifact/VYBzGRmR8cG6eya5K2vETo

**Nenhum desenho é provisório** desde a v0.331.0 (N2.22): Mestra Lume e Nina (`v3/mundo/rostos.py`) ficaram como estavam e o esquilo foi redesenhado.

## Scripts das primeiras prévias (histórico)

Scripts em Python (Pillow) que desenham as artes das prévias, guardados para a construção reaproveitar.
Cada um gera PNGs e um JSON com `rows` (grade de letras) e `pal` (cor de cada letra), o mesmo jeito das grades da Jornada.

- `pp.py`: pincel comum (formas, luz de cima-esquerda, borda de volume, contorno).
- `char.py`: personagem 56×72 (corpo-base + 5 conjuntos: aprendiz, caçador, guerreiro, mago, lendário).
- `pets.py`: 6 pets 48×48 (gato, cão, raposa, coruja, dragão, sapinho).
- `pets4.py`: gato, cão e raposa de 4 patas, em 3/4 (pedido de 06/12; substituem os sentados). Rodar depois do `pets.py`.
- `char96.py`: personagem 84×104 (96 px de altura): rei arqueiro, guerreiro, mago e corpo-base (decidido em 06/12).
- `scene.py`: fundo 192×108, dia e noite.
- `faces.py`: rostos 48×48 da Mestra Lume, Nina e Tork.

Rodar: `python3 char.py` (dentro desta pasta).
