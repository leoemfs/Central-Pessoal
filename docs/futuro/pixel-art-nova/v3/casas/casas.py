from flat import *
import json,sys; sys.path.insert(0,'..')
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
  c.fill(rect(7,24,22,62),ST,'wall',tex=0)
  c.fill(rect(5,22,24,25),ST2,'ring',tex=0)
  for x in range(5,25,3): c.px([(x,21),(x+1,21)],ST2[2])
  c.fill(poly([(3,23),(15,0),(27,23)]),roof,'roof',tex=0)
  c.px([(15,3),(14,8),(16,13),(13,18)],'#fff4a0')
  tijolos(c,8,21,28,61,ST[1],ST[3]); telhas(c,6,25,6,22,roof[1])
  c.px([(7,58),(8,57),(8,59),(9,60),(21,50),(22,51)],'#4aa040')
  grama(c,3,26,62)
  c.px([(x,y) for x in range(12,18) for y in range(31,37)],'#ffd060'); c.px([(12+i,31) for i in range(6)]+[(12,y) for y in range(31,37)],'#fff4c0')
  c.px([(14,31),(15,31),(14,32),(15,32)]+[(x,34) for x in range(12,18)]+[(15,y) for y in range(31,37)],OL)
  c.fill(U(rect(11,50,18,61),ell(14.5,50,3.5,3)),WD,'door',shade=1,tex=0)
  c.px([(x,y) for x in (13,16) for y in range(48,62)],WD[0]); c.px([(x,53) for x in range(11,19)]+[(x,58) for x in range(11,19)],'#5a5a6a')
  c.px([(17,56)],'#f0c040'); bandeira(c,15,-5,['#a08010','#f0c040','#ffe080','#fff8c8'])
  return c.finish()
def castelo():   # N2.20: mais estreito (cabe inteiro na cena), ainda o maior de todos
  c=F(72,88); OY=16; RF=['#14306a','#2a5ab0','#4a88e0','#80b8ff']; GD=['#a08010','#f0c040','#ffe080','#fff8c8']; VM=['#801828','#d03040','#ff6070','#ffa0a8']
  TORRES=((9,24+OY,7),(62,24+OY,7),(35,11+OY,9))
  c.fill(rect(12,36+OY,59,68+OY),ST,'wall',tex=0)
  for x in range(17,57,5): c.fill(rect(x,33+OY,x+2,35+OY),ST,'cren',light=False,tex=0)
  for cx,top,w in TORRES:
    c.fill(rect(cx-w,top,cx+w,68+OY),ST,'tw%d'%cx,tex=0)
    for x in range(cx-w-1,cx+w+1,3): c.px([(x,top-1),(x+1,top-1)],ST2[1])
    c.fill(poly([(cx-w-1.5,top),(cx+.5,top-19),(cx+w+2.5,top)]),RF,'roof%d'%cx,tex=0)
    c.px([(cx,top-19+k) for k in (5,9)],GD[2]); bandeira(c,cx,top-25,VM)
    if cx!=35: janela(c,cx-1,top+7,4,5); janela(c,cx-1,top+22,4,5)
    else: janela(c,cx-1,top+8,4,5)
  c.edge('wall','tw9',ST2[0]); c.edge('wall','tw62',ST2[0]); c.edge('wall','tw35',ST2[0])
  tijolos(c,17,55,39+OY,68+OY,ST[1],ST[3])
  for cx,top,w in TORRES: tijolos(c,cx-w+1,cx+w-1,top+4,68+OY,ST[1],ST[3]); telhas(c,cx-w,cx+w+1,top-13,top,RF[1])
  for cx,top,w in TORRES:                       # as janelas voltam por cima dos tijolos
    if cx!=35: janela(c,cx-1,top+7,4,5); janela(c,cx-1,top+22,4,5)
    else: janela(c,cx-1,top+8,4,5)
  grama(c,0,71,69+OY)
  c.px([(17,66+OY),(18,65+OY),(19,67+OY),(53,64+OY),(54,65+OY),(28,67+OY),(43,66+OY)],'#4aa040')
  c.fill(U(rect(30,50+OY,40,67+OY),ell(35.5,50+OY,5.5,6)),WD,'gate',shade=1)
  c.px([(x,y) for x in (32,35,38) for y in range(45+OY,68+OY)],WD[0]); c.px([(x,y) for x in range(30,41) for y in (53+OY,62+OY)],'#5a5a6a'); c.px([(39,58+OY)],'#f0c040')
  for x in (20,49): c.fill(rect(x,41+OY,x+2,51+OY),VM,'ban%d'%x,shade=1); c.px([(x+1,45+OY),(x+1,46+OY)],GD[1])
  c.px([(35,29+OY),(34,30+OY),(35,30+OY),(36,30+OY),(35,31+OY)],GD[1])
  return c.finish()
def casa_pedra():   # N2.20: parede de pedra de verdade, telhado de ardósia e porta de madeira
  c=F(52,54,oy=7)
  PD=['#565064','#8b8798','#b9b5c2','#e2dfe8']; TL=['#1c2544','#2f3d68','#4a5f94','#7f9acb']; CH=['#40342c','#6a5a4a','#968470','#bcac94']; FU=['#8a8a9a','#b8b8c4','#dcdce6','#ffffff']
  c.fill(U(ell(38.5,-4,3.6,2.2),ell(42.5,-5.4,3.4,1.8)),FU,'fum',shade=1,tex=0); c.fill(rect(34,1,38,14),CH,'chm',tex=0); c.fill(rect(33,-1,39,1),CH,'cht',tex=0)
  c.fill(rect(6,22,45,42),PD,'wall',tex=0)
  tijolo(c,7,45,25,42,PD)
  c.fill(rect(4,40,47,43),['#40384e','#6b6678','#8b8798','#b9b5c2'],'base',tex=0); c.px([(x,y) for x in range(9,47,7) for y in (40,41,42,43)],'#40384e')
  c.fill(poly([(0,25),(12,5.5),(40,5.5),(52,25)]),TL,'roof',tex=0)
  telhas(c,2,50,9,24,TL[1]); c.px([(x,24) for x in range(1,51)],TL[0]); c.px([(x,6) for x in range(13,39)],TL[3])
  c.px([(x,25) for x in range(6,46)],PD[0])
  for x in (10,35):                             # janelas com moldura de madeira
    c.px([(X,y) for X in range(x-1,x+8) for y in range(28,37)],WD[1]); c.px([(X,28) for X in range(x-1,x+8)]+[(x-1,y) for y in range(28,36)],WD[2])
    c.px([(X,y) for X in range(x,x+7) for y in range(29,35)],GL[1]); c.px([(x,29),(x+1,29),(x,30),(x+4,29),(x+5,29),(x+4,30)],GL[3]); c.px([(x+3,y) for y in range(29,35)]+[(X,32) for X in range(x,x+7)],WD[0]); c.px([(X,36) for X in range(x-2,x+9)],WD[3])
  c.fill(U(rect(21,31,30,42),ell(26,31,5,4.5)),PD,'arco',shade=0,light=True,tex=0)
  c.fill(U(rect(22,32,29,42),ell(26,32,4,4)),WD,'door',shade=1,tex=0)
  c.px([(x,y) for x in (24,27) for y in range(29,43)],WD[0]); c.px([(x,y) for x in range(22,30) for y in (34,40)],'#5a5a6a'); c.px([(28,37)],'#f0c040')
  c.px([(7,38),(8,37),(7,36),(8,39),(9,39),(6,39),(44,39),(43,38),(44,37),(45,38)],'#4aa040'); c.px([(7,37),(44,38)],'#7ad060')
  return c.finish()
def tijolo(c,x0,x1,y0,y1,T):   # pedras de tamanhos diferentes, com junta escura
  for i,y in enumerate(range(y0,y1,4)):
    c.px([(x,y+3) for x in range(x0-1,x1+1)],T[1]); x=x0+(3 if i%2 else 0); k=0
    while x<=x1:
      c.px([(x,y+j) for j in range(3)],T[1]); c.px([(x+1,y),(x+2,y)],T[3]); x+=(7,5,6)[(i+k)%3]; k+=1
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
def own2(n): return json.load(open('../pets2/'+n+'_flood.json'))
casinha=own2('casa'); tenda=own2('tenda'); castelinho=own2('castelo')
pedra=casa_pedra()
C={'Barraca de viajante':tenda,'Casinha':casinha,'Casa de pedra':pedra,'Torre do mago':torre_mago(),'Castelinho':castelinho,'Castelo':castelo()}
rar={'Barraca de viajante':'Comum','Casinha':'Comum','Casa de pedra':'Raro','Torre do mago':'Épico','Castelinho':'Épico','Castelo':'Místico'}
json.dump(C,open(sys.argv[1] if len(sys.argv)>1 else 'casas.json','w'))
sheet([(k,rar[k],v) for k,v in C.items()],'s-casas.png','Casas (6)',z=3,cols=3,cell=300)
