import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, rect
SN=['#e8a020','#f5c838','#ffe066','#fff6b0']
c=Cv(30,30)
c.L(ell(15,15,8.5,8.5),SN,'s',gain=.9,bias=.4,sel=False)
for a in range(8):
  t=a*math.pi/4; x=round(15+math.cos(t)*12.5-1); y=round(15+math.sin(t)*12.5-1)
  c.P([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],SN[2],'r')
c.P([(11,10),(12,10),(11,11)],SN[3],'s')
c.finish(outer=False)
d=c.data(); json.dump(d,open('final/sol.json','w'))
from card import card; card('Sol',d,'itens/08-sol.png','final/c-sol.png',z=8)
