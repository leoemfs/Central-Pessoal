import json,sys; sys.path.insert(0,'.')
from pix import img, hx
from PIL import Image
d=json.load(open('out/10-personagem.json'))
inv={v:k for k,v in d['pal'].items()}
SK=['#7a3e24','#b8714a','#e0a070','#f5c89a']; GO=['#733e0c','#b36b19','#f5b027','#ffea79']; ME=['#25283d','#47587a','#7da0c4','#cadcf2']
for a,b in zip(SK,GO):
  if b not in inv: n=chr(65+len(d['pal'])); d['pal'][n]=b; inv[b]=n
R=[list(r) for r in d['rows']]
for y in range(len(R)):
  for x in range(len(R[0])):
    c=d['pal'].get(R[y][x])
    if y<12 and c in SK: R[y][x]=inv[GO[SK.index(c)]]
    if y<12 and x<17 and c in ME+['#ffffff']: R[y][x]='.'
# contorno solto / reabre
ol=inv['#141020']; H,W=len(R),len(R[0])
for y in range(H):
  for x in range(W):
    if R[y][x]==ol and not any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx in(-1,0,1) for dy in(-1,0,1)): R[y][x]='.'
for y in range(H):
  for x in range(W):
    if R[y][x]=='.' and any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): R[y][x]=ol
d['rows']=[''.join(r) for r in R]; json.dump(d,open('out/10-personagem.json','w'))
# sol: raios 2x2
s=json.load(open('out/sol.json'))
R=[list(r) for r in s['rows']]; ray=[k for k,v in s['pal'].items()]
for y in range(len(R)):
  for x in range(len(R[0])):
    pass
# cena para conferir proporção
bgd=json.load(open('../v2/fase1a.json'))['bg']; cat=json.load(open('../cat3/cat40f.json'))
bg=img(bgd)
L=lambda n: img(json.load(open(f'out/{n}.json')))
# apaga o sol antigo do fundo pintando o céu por cima
from PIL import ImageDraw
tr=L('09-arvore'); c1=L('05-casa-enxaimel'); h=L('10-personagem'); su=L('sol'); k=img(cat)
dr=ImageDraw.Draw(bg)
for y in range(0,30):
  for x in range(112,145):
    bg.putpixel((x,y),bg.getpixel((105,y)))
bg.paste(su,(40,1),su)
bg.paste(c1,(4,76-c1.height+4),c1)
bg.paste(tr,(160-tr.width-2,78-tr.height),tr)
bg.paste(h,(64,89-h.height),h)
bg.paste(k,(28,88-k.height),k)
bg.resize((800,450),Image.NEAREST).save('cena.png')
