from art import *
class Cs(Cv):
  def L(s,f,*a,**k): return Cv.L(s,lambda x,y: f(x,y-2),*a,**k)
  def P(s,pts,*a,**k): return Cv.P(s,[(x,y+2) for x,y in pts],*a,**k)
def cat():
  c=Cs(46,40)
  O=ORNG
  # rabo erguido à esquerda
  c.L(U(thick((11,24),(5,15),5.5),thick((5,15),(6,7),5),ell(7.5,5,3,3)),O,'tl',gain=.9)
  for y,(a,b) in zip((9,13,17,21),((3,8),(2,8),(3,9),(6,11))): c.P([(x,y) for x in range(a,b)]+[(x,y+1) for x in range(a+1,b-1)],O[1],'tl')
  # patas de trás (longe)
  c.L(U(rect(9,27,13,34),rect(15,28,18,34)),O[:5],'lgb',gain=.5)
  # corpo
  c.L(ell(18,23,12.5,8.5),O,'b',gain=.9)
  for x in (10,14,18): c.L(thick((x,16),(x-1.5,25),1.6),O[:3],'s'+str(x),gain=.2,rim=False,sel=False)
  c.L(U(ell(13,32,3.4,2),ell(18,32.5,3,1.8)),CREAM,'pwb',gain=.4)
  # patas da frente e peito
  c.L(U(rect(22,28,26,34),rect(30,28,34,34)),O,'lgf',gain=.6)
  c.P([(23,31),(24,31),(25,31),(31,31),(32,31),(33,31)],O[1],'lgf')
  c.L(U(ell(24,34.5,3.4,2.2),ell(32,34.5,3.4,2.2)),CREAM,'pwf',gain=.4)
  c.P([(23,35),(25,35),(31,35),(33,35)],CREAM[1],'pwf')
  c.L(ell(28,25,6,5),CREAM,'ch',gain=.5,sel=False)
  # orelhas
  c.L(U(poly([(17,12),(18,0),(25,6)]),poly([(39,12),(39,0),(32,6)])),O,'ear',gain=.9)
  c.P([(19,4),(19,5),(20,5),(20,6),(21,7),(38,4),(38,5),(37,5),(37,6),(36,7)],PINK[1],'ein'); c.P([(19,6),(38,6)],PINK[2],'ein')
  # cabeça grande
  c.L(U(ell(28.5,14.5,12.5,10),ell(17,17,2.5,3),ell(40,17,2.5,3)),O,'hd',gain=.7)
  for x,h in ((25,4),(28,5),(31,4)): c.P([(x,5+i) for i in range(h)],O[1],'hd'); c.P([(x+1,5),(x+1,6)],O[1],'hd')
  c.P([(16,15),(17,15),(18,16),(16,18),(17,18),(39,15),(40,15),(41,15),(40,18),(41,18)],O[1],'hd')
  c.L(U(ell(26.5,20.5,3,2.2),ell(30.5,20.5,3,2.2)),CREAM,'mz',gain=.3,sel=False)
  # olhos grandes com brilho
  for ex in (20,32):
    pts=[(ex+i,11+j) for i in range(5) for j in range(6) if not ((i in (0,4)) and (j in (0,5)))]
    c.P(pts,'#1a1018','ey')
    c.P([(ex+i,13+j) for i in range(1,4) for j in range(3)],'#4a2a12','ey'); c.P([(ex+2,15),(ex+3,15)],'#7a4a20','ey')
    c.P([(ex+1,12),(ex+2,12),(ex+1,13),(ex+2,13)],'#ffffff','ey'); c.P([(ex+3,15)],'#f4e6d4','ey')
  c.P([(27,18),(28,18),(29,18),(30,18),(28,19),(29,19)],PINK[0],'n'); c.P([(28,18)],PINK[2],'n')
  c.P([(28,20),(29,20),(27,21),(26,21),(30,21),(31,21)],'#5a2014','m')
  c.P([(18,20),(19,20),(38,20),(39,20)],PINK[2],'bl')
  c.finish(); return c
k=cat()
import json
d=json.load(open('hero.json')); d['cat']=k.data(); json.dump(d,open('hero.json','w'))
from PIL import Image
k.img(10).save('cat2.png')
