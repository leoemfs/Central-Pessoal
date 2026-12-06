from flat import *
import json,sys; sys.path.insert(0,'../ref')
def coelho(T,P=('#c05070','#f08aa0','#f5b0c0','#ffd0dc'),nose='#f07090'):
  c=F(34,44)
  c.fill(U(ell(10.5,8,3.4,8.5),ell(22.5,8,3.4,8.5)),T,'ear')
  c.fill(U(ell(10.8,9,1.5,6.2),ell(22.2,9,1.5,6.2)),P,'ein',shade=0,light=False)
  c.fill(U(ell(16.5,34,9,7.5)),T,'body')
  c.fill(U(ell(16.5,23,12.5,8.5)),T,'head')
  c.edge('head','body',T[1])
  eye(c,9,19,3,4,iris='#5a3a7a'); eye(c,21,19,3,4,iris='#5a3a7a')
  c.px([(7,25),(8,25),(25,25),(26,25)],P[1])
  c.px([(16,24),(17,24)],nose); c.px([(14,25),(15,26),(16,25),(17,25),(18,26),(19,25)],OL)
  c.fill(ell(16.5,31,4.5,3.5),[T[1],T[2],T[3],T[3]],'chest',shade=0,light=False)
  tufts(c,[(14,33),(18,33),(16,34),(5,22),(28,22),(6,25),(27,25)],T[1])
  c.px([(9,14),(10,14),(22,14),(23,14)],T[1])
  c.fill(U(ell(12.5,33.5,2.4,2.2),ell(20.5,33.5,2.4,2.2)),T,'paw',shade=1)
  c.px([(11,35),(12,35),(13,35),(19,35),(20,35),(21,35)],T[0])
  c.fill(U(ell(10.5,41,3.8,1.8),ell(22.5,41,3.8,1.8)),T,'feet')
  c.px([(x,40) for x in range(8,14)]+[(x,40) for x in range(20,26)],T[1])
  c.px([(9,42),(11,42),(22,42),(24,42),(11,34),(13,34),(19,34),(21,34)],T[0])
  return c.finish()
W=['#8a80a0','#c8c0d8','#f4f2f8','#ffffff']
G=['#4a4860','#7a7890','#a8a6bc','#cccad8']
B=['#5a3424','#8a5838','#b07c54','#d0a078']
co={'Branco':coelho(W),'Cinza':coelho(G),'Marrom':coelho(B)}
json.dump(co,open('coelho.json','w'))
from sheet import sheet
sheet([(k,'',v) for k,v in co.items()],'s-coelho.png','Coelho: pelagens (3)',z=6,cols=3,cell=260)
