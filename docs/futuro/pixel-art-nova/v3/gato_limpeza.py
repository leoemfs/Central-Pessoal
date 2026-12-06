import json
from PIL import Image
from collections import Counter
im=Image.open('q40.png').convert('RGB'); W,H=im.size
px=[[im.getpixel((x,y)) for x in range(W)] for y in range(H)]
dark=lambda c: sum(c)<170
# 1) fundo: inundação a partir das bordas, parando no contorno escuro
bg=[[False]*W for _ in range(H)]
st=[(x,y) for x in range(W) for y in (0,H-1)]+[(x,y) for y in range(H) for x in (0,W-1)]
while st:
  x,y=st.pop()
  if not(0<=x<W and 0<=y<H) or bg[y][x]: continue
  c=px[y][x]
  if dark(c): continue
  r,g,b=c
  # fundo é verde, bege do caminho ou marrom do cajado; o gato é laranja
  if not (g>r or (r-b<90 and r<235) or (r<200 and g<150)): continue
  bg[y][x]=True; st+= [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
# remove contorno escuro solto que só encosta no fundo (cajado, sombra)
for y in range(H):
  for x in range(W):
    if dark(px[y][x]) and not bg[y][x]:
      nb=[(x+dx,y+dy) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
      if all(not(0<=X<W and 0<=Y<H) or bg[Y][X] or dark(px[Y][X]) for X,Y in nb) and sum(1 for X,Y in nb if 0<=X<W and 0<=Y<H and not bg[Y][X] and not dark(px[Y][X]))==0:
        bg[y][x]=True
# 2) paleta: laranja e creme do padrão + rosa, olhos
PAL={'o0':'#8a2a08','o1':'#bd420b','o2':'#e8701c','o3':'#f5922c','o4':'#ffb56e',
     'c1':'#e8a868','c2':'#f5cf96','c3':'#ffe6b8','p1':'#d9607a','p2':'#f59aa8',
     'ol':'#141020','in':'#5c1800','ey':'#24122c','eb':'#7a4210','wh':'#ffffff'}
hx=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
def near(c):
  return min(PAL,key=lambda k: sum((a-b)**2*w for a,b,w in zip(c,hx(PAL[k]),(3,4,2))))
g=[[None if bg[y][x] else near(px[y][x]) for x in range(W)] for y in range(H)]
# 3) limpeza de pixels soltos no pelo
for y in range(1,H-1):
  for x in range(1,W-1):
    k=g[y][x]
    if k and k[0] in 'oc':
      nb=[g[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))]
      if None not in nb and k not in nb:
        m=Counter(n for n in nb if n[0] in 'oc').most_common(1)
        if m and m[0][1]>=3: g[y][x]=m[0][0]
# 4) contorno externo #141020 de 1 px
for y in range(H):
  for x in range(W):
    if g[y][x] and g[y][x] in('in','ey','eb'):
      if any(0<=x+dx<W and 0<=y+dy<H and g[y+dy][x+dx] is None for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]='ol'
G=[[None]*(W+2) for _ in range(H+2)]
for y in range(H):
  for x in range(W): G[y+1][x+1]=g[y][x]
W2,H2=W+2,H+2
add=[(x,y) for y in range(H2) for x in range(W2) if G[y][x] is None and any(0<=x+dx<W2 and 0<=y+dy<H2 and G[y+dy][x+dx] not in(None,'ol') for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))]
for x,y in add: G[y][x]='ol'
# recorta
ys=[y for y in range(H2) if any(G[y])]; xs=[x for x in range(W2) if any(G[y][x] for y in range(H2))]
G=[r[min(xs):max(xs)+1] for r in G[min(ys):max(ys)+1]]
keys=list(PAL); ch={k:chr(65+i) for i,k in enumerate(keys)}
d={'w':len(G[0]),'h':len(G),'rows':[''.join(ch[v] if v else '.' for v in r) for r in G],'pal':{ch[k]:PAL[k] for k in keys}}
json.dump(d,open('cat40.json','w')); print(d['w'],d['h'])
o=Image.new('RGBA',(d['w'],d['h']),(0,0,0,0))
for y,r in enumerate(G):
  for x,v in enumerate(r):
    if v: o.putpixel((x,y),hx(PAL[v])+(255,))
S=Image.new('RGBA',(d['w']*12+d['w']*3+30,d['h']*12),(61,184,65,255)); S.paste(o.resize((d['w']*12,d['h']*12),Image.NEAREST),(0,0)); s3=o.resize((d['w']*3,d['h']*3),Image.NEAREST); S.paste(s3,(d['w']*12+15,d['h']*9),s3); S.save('cat40.png')
