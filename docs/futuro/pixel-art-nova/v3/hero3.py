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
c=Cv(W,H)
# aljava atrás do ombro, com penas
c.L(poly([(9,24),(14,22),(17,34),(12,36)]),LE,'qv',gain=.9)
for x0 in (9,11.5,14):
  c.L(poly([(x0,17),(x0+2.2,17),(x0+2.2,21),(x0+1.1,22.5),(x0,21)]),FE,'f%d'%int(x0*2),gain=.8)
# cajado: haste grossa e nó retorcido no alto
c.L(thick((7,31),(6,74),3.2),WD,'sh',gain=.9)
c.L(D(ell(6.5,26,4.6,5),ell(6.5,26,2.2,2.6)),WD,'kn',gain=1)
c.L(thick((3,22),(1.5,18),2),WD,'k2',gain=.8); c.L(thick((10,23),(11.5,19.5),1.8),WD,'k3',gain=.8)
c.P([(5,40),(6,40),(5,52),(6,52),(6,64),(5,64)],WD[0],'sh')
c.finish()
for y in range(H):
  for x in range(W):
    v=c.g[y][x]
    if v and (R[y][x]=='.' or (pal.get(R[y][x])=='#141020' and x<13)): R[y][x]=key(v)
SK=['#a85e41','#c67451','#e69c6a','#f2b383']
h=Cv(W,H); h.L(U(ell(7,44,3.4,2.8),ell(9.5,45,2,2.2)),SK,'hand',gain=.8); h.P([(5,43),(6,43),(7,43),(8,43)],SK[1],'hand'); h.finish()
for y in range(H):
  for x in range(W):
    if h.g[y][x] and x<13: R[y][x]=key(h.g[y][x])
ol=key('#141020')
for y in range(H):
  for x in range(W):
    if R[y][x]=='.' and any(0<=x+dx<W and 0<=y+dy<H and R[y+dy][x+dx] not in('.',ol) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): R[y][x]=ol
d['rows']=[''.join(r) for r in R]; d['pal']=pal
json.dump(d,open('hero_v3.json','w'))
