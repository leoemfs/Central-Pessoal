from flat import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
from recolor import recolor,R,fam
ST=['#5a4838','#8a7660','#b8a488','#ddd0b8']; ST2=['#40342c','#6a5a4a','#968470','#bcac94']
STG=['#5a5068','#8a8098','#b8b0c0','#dcd6e2']
WD=['#3a2010','#6a3a1c','#8a5428','#b07438']; GL=['#2a4a7a','#4a80c0','#80c0f0','#d0f0ff']
def janela(c,x,y,w=3,h=4):
  c.px([(x+i,y+j) for i in range(w) for j in range(h)],GL[1]); c.px([(x,y)],GL[3]); c.px([(x+i,y+h//2) for i in range(w)]+[(x+w//2,y+j) for j in range(h)],OL)
def bandeira(c,x,y,col):
  c.px([(x,y+j) for j in range(6)],'#3a3040'); c.fill(poly([(x+1,y),(x+6,y+1.5),(x+1,y+3.5)]),col,'flag',shade=1,light=False)
def torre_mago(roof=('#3a1a6a','#6a30b0','#9a58e0','#c890ff'),glow='#ffe066'):
  c=F(30,72,oy=7)
  c.fill(rect(7,24,22,62),ST,'wall')
  c.fill(rect(5,22,24,25),ST2,'ring')
  for x in range(5,25,3): c.px([(x,21),(x+1,21)],ST2[2])
  c.fill(poly([(3,23),(15,0),(27,23)]),roof,'roof')
  c.px([(15,3),(14,8),(16,13),(13,18)],'#fff4a0')
  tijolos(c,8,21,28,61,ST[1],ST[3]); telhas(c,6,25,6,22,roof[1])
  c.px([(7,58),(8,57),(8,59),(9,60),(21,50),(22,51)],'#4aa040')
  grama(c,3,26,62)
  c.px([(x,y) for x in range(12,18) for y in range(31,37)],'#ffd060'); c.px([(12+i,31) for i in range(6)]+[(12,y) for y in range(31,37)],'#fff4c0')
  c.px([(14,31),(15,31),(14,32),(15,32)]+[(x,34) for x in range(12,18)]+[(15,y) for y in range(31,37)],OL)
  c.fill(U(rect(11,50,18,61),ell(14.5,50,3.5,3)),WD,'door',shade=1)
  c.px([(x,y) for x in (13,16) for y in range(48,62)],WD[0]); c.px([(x,53) for x in range(11,19)]+[(x,58) for x in range(11,19)],'#5a5a6a')
  c.px([(17,56)],'#f0c040'); bandeira(c,15,-5,['#a08010','#f0c040','#ffe080','#fff8c8'])
  return c.finish()
def castelo():
  c=F(88,86); OY=10; RF=['#14306a','#2a5ab0','#4a88e0','#80b8ff']; GD=['#a08010','#f0c040','#ffe080','#fff8c8']
  c.fill(rect(14,34+OY,73,70+OY),ST,'wall')
  for x in range(14,74,6): c.fill(rect(x,30+OY,x+3,33+OY),ST,'cren',light=False)
  for cx,top,w in ((10,24+OY,9),(78,24+OY,9),(44,12+OY,11)):
    c.fill(rect(cx-w,top,cx+w,70+OY),ST,'tw%d'%cx)
    for x in range(cx-w-1,cx+w+1,3): c.px([(x,top-1),(x+1,top-1)],ST2[1])
    c.fill(poly([(cx-w-2,top),(cx,top-20),(cx+w+2,top)]),RF,'roof%d'%cx)
    c.px([(cx,top-20+k) for k in (4,8)],GD[2]); bandeira(c,cx,top-27,['#801828','#d03040','#ff6070','#ffa0a8'])
    janela(c,cx-2,top+7,4,5); 
    if cx!=44: janela(c,cx-2,top+22,4,5)
  c.edge('wall','tw10',ST2[0]); c.edge('wall','tw78',ST2[0])
  tijolos(c,15,73,37+OY,70+OY,ST[1],ST[3])
  for cx,w,top in ((10,9,24+OY),(78,9,24+OY),(44,11,12+OY)): tijolos(c,cx-w+1,cx+w,top+4,70+OY,ST[1],ST[3]); telhas(c,cx-w,cx+w+1,top-14,top,RF[1])
  grama(c,0,87,71+OY)
  c.px([(15,68+OY),(16,67+OY),(17,69+OY),(70,66+OY),(71,67+OY),(36,69+OY),(52,68+OY)],'#4aa040')
  c.fill(U(rect(38,50+OY,50,69+OY),ell(44,50+OY,6,6)),WD,'gate',shade=1)
  c.px([(x,y) for x in range(39,50,3) for y in range(46+OY,70+OY)],WD[0]); c.px([(x,y) for x in range(38,51) for y in (54+OY,63+OY)],'#5a5a6a'); c.px([(47,59+OY)],'#f0c040')
  for x in (24,62): c.fill(rect(x,40+OY,x+4,50+OY),['#801828','#d03040','#ff6070','#ffa0a8'],'ban%d'%x,shade=1); c.px([(x+2,44+OY),(x+2,45+OY)],GD[1])
  c.px([(44,30+OY),(43,31+OY),(44,31+OY),(45,31+OY),(44,32+OY)],GD[1])
  return c.finish()
def telhas(c,x0,x1,y0,y1,tone):
  for y in range(y0,y1,3):
    for x in range(x0+(y//3)%2*2,x1,4):
      for X in (x,x+1):
        Y=y+c.oy
        if 0<=Y<c.h and 0<=X<c.w and (c.reg[Y][X] or '').startswith('roof') and c.g[Y][X] not in (OL,): c.g[Y][X]=tone
def tijolos(c,x0,x1,y0,y1,dark,lite):
  for y in range(y0,y1,4):
    for x in range(x0+(2 if (y//4)%2 else 0),x1,5): c.px([(x,y),(x+1,y),(x+2,y)],dark); c.px([(x,y-1)],lite)
def grama(c,x0,x1,y):
  G=['#1e4a24','#2e7a34','#4aa040','#7ad060']
  c.fill(lambda X,Y: x0<=X<=x1 and y<=Y<=y+3,G,'grass',tex=.2)
  for x in range(x0,x1,3): c.px([(x,y-1)],G[2]); c.px([(x+1,y-2)],G[3]) if x%2 else None
def own2(n): return json.load(open(n+'_flood.json'))
casinha=own2('casa'); tenda=own2('tenda'); castelinho=own2('castelo')
pedra=recolor(casinha,{'skin':STG[1:]+['#eeeaf2'],'brown':['#3a3448','#504860','#6a6080'],'gold':['#8a90a8']})
C={'Barraca de viajante':tenda,'Casinha':casinha,'Casa de pedra':pedra,'Torre do mago':torre_mago(),'Castelinho':castelinho,'Castelo':castelo()}
rar={'Barraca de viajante':'Comum','Casinha':'Comum','Casa de pedra':'Raro','Torre do mago':'Épico','Castelinho':'Épico','Castelo':'Místico'}
json.dump(C,open('casas.json','w'))
sheet([(k,rar[k],v) for k,v in C.items()],'s-casas.png','Casas (6)',z=3,cols=3,cell=300)
