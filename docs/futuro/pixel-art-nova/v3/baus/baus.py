from flat import *
import json,sys; sys.path.insert(0,'..')
from sheet import sheet
def rr(x0,y0,x1,y1,r):  # retângulo de cantos arredondados (em pixels inteiros)
  def t(x,y):
    if not (x0<=x<x1+1 and y0<=y<y1+1): return False
    cx=min(max(x,x0+r),x1+1-r); cy=min(max(y,y0+r),y1+1-r)
    return (x-cx)**2+(y-cy)**2<=r*r
  return t
def bau(WD,MT,LK,aberto=False,inside=('#1a1028','#2a1a3a','#3a2650','#4a3466'),tesouro=('#a06a10','#f0b020','#ffe060','#fff8c0'),gema=None):
  c=F(38,32)
  if aberto:
    # tampa aberta (lado de dentro), atrás
    c.fill(rr(3,0,34,9,2),MT,'lidout',light=False)
    c.fill(rect(5,2,32,8),[WD[0],WD[0],WD[1],WD[1]],'lidin',shade=0,light=False,tex=0)
    for y in (4,6): c.px([(x,y) for x in range(5,33)],WD[0])
    # abertura com tesouro
    c.fill(rect(2,9,35,12),inside,'boca',shade=0,light=False,tex=0)
    c.fill(U(ell(12,12,5,3),ell(20,11.5,6,3.5),ell(27,12,5,3)),tesouro,'ouro',shade=1,tex=0)
    c.px([(10,10),(19,9),(26,10),(15,11)],tesouro[3])
    for x,y in ((8,4),(18,1),(30,5),(24,3)): c.px([(x,y-1+0),(x,y+1)],'#fff4a0'); c.px([(x-1,y),(x+1,y)],'#fff4a0') if False else None
  else:
    c.fill(rr(1,1,36,13,3),MT,'lid')
    c.fill(rect(3,3,34,11),WD,'lidw',tex=0)
    for y in (6,9): c.px([(x,y) for x in range(3,35)],WD[0]); c.px([(x,y+1) for x in range(3,35,1) if x%7==2],WD[3])
  y0=12 if aberto else 13
  c.fill(rr(1,y0,36,y0+17,1),MT,'body')
  c.fill(rect(3,y0+3,34,y0+15),WD,'bodyw',tex=0)
  for y in (y0+7,y0+11): c.px([(x,y) for x in range(3,35)],WD[0]); c.px([(x,y+1) for x in range(3,35) if x%6==4],WD[3])
  c.fill(rect(1,y0,36,y0+1),MT,'band',light=True,tex=0)
  # rebites
  for x,y in ((2,y0+1),(35,y0+1),(2,y0+16),(35,y0+16))+(((2,2),(35,2)) if not aberto else ()): c.px([(x,y)],MT[3])
  # fechadura
  ly=(8 if not aberto else y0+1)
  c.fill(rr(14,ly,23,ly+9,2),LK,'lock',tex=0)
  if gema: c.fill(ell(18.5,ly+4.5,2.4,2.6),gema,'gem',shade=1,tex=0); c.px([(17,ly+3)],'#ffffff')
  else:
    c.px([(18,ly+3),(19,ly+3),(18,ly+4),(19,ly+4),(18,ly+5),(19,ly+5),(18,ly+6),(19,ly+6)],'#24122c'); c.px([(17,ly+4),(20,ly+4)],'#24122c')
  c.px([(15,ly+1)],LK[3])
  return c.finish()
WOOD=['#5a2a14','#8a4420','#b8622c','#d8844a']
T={
 # Bronze e Prata (N2.20): o corpo inteiro muda de cor, não só a borda
 'Bronze':dict(WD=['#4a1c10','#7a3218','#a84a22','#cf6e36'],MT=['#5a2e0c','#a8621c','#e09238','#ffc878'],LK=['#5a2e0c','#a8621c','#e8a040','#ffe0a0']),
 'Prata':dict(WD=['#2c3450','#46536f','#66768f','#93a5ba'],MT=['#4a5068','#8a96ac','#ccd6e2','#ffffff'],LK=['#8a6010','#d0a020','#f5c838','#fff0a0']),
 'Dourado':dict(WD=['#4a1a3a','#7a2a5a','#a8407a','#d06aa0'],MT=['#8a5a10','#d09020','#f5c838','#fff4a0'],LK=['#8a5a10','#d09020','#f5c838','#fff4a0'],gema=['#8a1020','#d02030','#ff5060','#ffb0b8']),
 'Cristal':dict(WD=['#2a5a8a','#4a90c8','#80c8f0','#c8f0ff'],MT=['#4a4a7a','#9a9ad0','#d0d0f8','#ffffff'],LK=['#7a3a9a','#b060d0','#e090f8','#ffd0ff'],gema=['#a02080','#e040b0','#ff80d8','#ffd0f0']),
}
B={}
for n,kw in T.items():
  B[n+' fechado']=bau(**kw)
  k2=dict(kw)
  if n=='Cristal': k2['tesouro']=('#2a6a9a','#60b0f0','#a0e8ff','#ffffff')
  B[n+' aberto']=bau(aberto=True,**k2)
json.dump(B,open(sys.argv[1] if len(sys.argv)>1 else 'baus.json','w'))
rar={'Bronze':'Comum','Prata':'Raro','Dourado':'Épico','Cristal':'Místico'}
sheet([(k,rar[k.split()[0]],v) for k,v in B.items()],'s-baus.png','Baús (4 × fechado e aberto)',z=5,cols=4,cell=230)
