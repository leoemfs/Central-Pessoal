import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from pix import img
from art import Cv, ell, thick, U, D, poly
from PIL import Image
d=json.load(open('hero_v2.json')); pal=d['pal']; R=[list(r) for r in d['rows']]; H=len(R); W=len(R[0])
inv={v:k for k,v in pal.items()}
def key(c):
  if c not in inv:
    k=[chr(i) for i in range(97,123) if chr(i) not in pal][0]; pal[k]=c; inv[c]=k
  return inv[c]
SKIN={'#e69c6a','#c67451','#f2b383','#a85e41'}
# limpa a faixa do cajado/aljava (fora a mão)
for y in range(18,H):
  for x in range(0,13):
    c=pal.get(R[y][x])
    if c is None: continue
    if 38<=y<=48 and c in SKIN: continue
    if x>=10 and y<36: continue
    R[y][x]='.'
WD=['#3a1a0e','#6a3418','#9a5428','#c47c3e']; LE=['#3a1e10','#6a3a1a','#8c5236','#b07e60']; FE=['#a89880','#e8dcc0','#ffffff']
# restos da aljava perto da cabeça
for y in range(18,37):
  for x in range(8,16):
    c=pal.get(R[y][x])
    if c in ('#883f1e','#5f2517','#491f26','#854d43','#6a352d','#391016','#a85e41','#4a2414','#7a3e1c','#a8602c','#c8844a','#3a1e10','#6a3a1a','#8c5236','#b07e60','#3a1a0e','#6a3418','#9a5428','#c47c3e','#a89880','#e8dcc0','#ffffff','#141020') and not (x>=14 and y>=30): R[y][x]='.'
for y in range(18,37):
  for x in range(0,13):
    if pal.get(R[y][x]) in ('#231d3a','#2f3449','#141020','#15102d'): R[y][x]='.'
PU=['#3c0863','#631892','#8934bd','#a860e0']; GD=['#b3540d','#e18517','#fbce12','#fcec9d']
a=Cv(W,H); a.L(thick((15,35),(10,41.5),4.6),PU,'arm',gain=.9); a.L(thick((8.5,41.5),(12,43.5),1.8),GD,'cuff',gain=.5,rim=False); a.finish(outer=False)
for y in range(H):
  for x in range(W):
    if a.g[y][x] and x<17 and (R[y][x]=='.' or pal.get(R[y][x])=='#141020'): R[y][x]=key(a.g[y][x])
SK=['#a85e41','#c67451','#e69c6a','#f2b383']
h=Cv(W,H); h.L(U(ell(7,44,3.4,2.8),ell(9.5,45,2,2.2)),SK,'hand',gain=.8); h.P([(5,43),(6,43),(7,43),(8,43)],SK[1],'hand'); h.finish()
for y in range(H):
  for x in range(W):
    if h.g[y][x] and x<13: R[y][x]=key(h.g[y][x])
# sem arco: tira madeira e corda à direita, fora a manga e a mão
KEEP={'#e69c6a','#f2b383','#c67451'}
for y in range(H):
  for x in range(38,W):
    c=pal.get(R[y][x])
    if c is None: continue
    hand=39<=y<=47 and 43<=x<=53
    sleeve=36<=y<=46 and x<=44 and c not in('#e8dcc0',)
    if hand:
      if c not in KEEP and c!='#141020' and x>=46: R[y][x]=key('#e69c6a')
      continue
    if sleeve and y>=38: continue
    R[y][x]='.'
ol=key('#141020')
for y in range(H):
  for x in range(W):
    if R[y][x]=='.' and any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): R[y][x]=ol
d['rows']=[''.join(r) for r in R]; d['pal']=pal
json.dump(d,open('hero_v4.json','w'))
