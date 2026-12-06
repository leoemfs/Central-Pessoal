import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, thick, poly, U
WD=['#3a1a0e','#6a3418','#9a5428','#c47c3e']; ME=['#25283d','#47587a','#7da0c4','#cadcf2']; CR=['#a89880','#e0d0a8','#f8ecc8']
LE=['#2d1610','#532c1b','#8c5236','#b07e60']
c=Cv(32,32)
# arco em pé, levemente inclinado, como na imagem: madeira curva à direita, corda reta à esquerda
A=(12,3); B=(12,29)      # pontas
ROT=math.radians(-20); CX,CY=16,16
def rot(x,y): return (CX+(x-CX)*math.cos(ROT)-(y-CY)*math.sin(ROT), CY+(x-CX)*math.sin(ROT)+(y-CY)*math.cos(ROT))
def arc(t): # t 0..1 ao longo do arco
  y=A[1]+(B[1]-A[1])*t; x=A[0]+math.sin(math.pi*t)**0.7*9.5
  # pontas viradas para fora (recurvo)
  x+= -1.6*math.exp(-((t-0.03)/0.05)**2) -1.6*math.exp(-((t-0.97)/0.05)**2)
  return rot(x,y)
pts=[arc(i/200) for i in range(201)]
bow=lambda x,y: min((x-px)**2+(y-py)**2 for px,py in pts)<=1.35**2
c.L(thick(arc(0.02),arc(0.98),1.0),CR,'str',gain=.2,rim=False)
c.L(bow,WD,'bow',gain=.9,bias=.4)
gx,gy=arc(0.5)
c.L(ell(gx,gy,2.0,2.8),LE,'grip',gain=.7,bias=.3)
for t in (0.3,0.7):
  px,py=arc(t); c.L(ell(px,py,1.7,1.3),ME,'m%d'%int(t*10),gain=.8,bias=.4)
for t in (0.02,0.98):
  px,py=arc(t); c.L(ell(px,py,1.7,1.7),ME,'tip%d'%int(t*100),gain=.8,bias=.4)
c.finish()
d=c.data(); json.dump(d,open('final/arco.json','w'))
from card import card; card('Arco',d,'itens/07-arco-e-capa.png','final/c-arco.png',z=10)
