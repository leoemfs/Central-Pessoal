# Pixel art nova (N2.19): desenhos das prévias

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
