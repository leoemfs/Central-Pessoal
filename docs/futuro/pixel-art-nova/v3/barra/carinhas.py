from flat import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
def cao(T,E,C=('#c8a070','#f0d8b0','#fff0d8','#ffffff')):
  c=F(38,36)
  c.fill(ell(19,17,13.5,12.5),T,'head')
  c.fill(U(ell(5.5,19,4.6,9.5),ell(32.5,19,4.6,9.5)),E,'ear')
  c.edge('ear','head',E[0])
  c.fill(ell(19,7.5,2.4,3.5),C,'blaze',shade=0,tex=0)
  c.fill(ell(19,25,7.5,5.5),C,'muz',tex=0)
  eye(c,10,12,4,5,iris='#6a3a1a'); eye(c,24,12,4,5,iris='#6a3a1a')
  c.fill(ell(19,21.5,3,2),['#140c14','#24122c','#3a2a40','#6a5a78'],'nose',shade=1,tex=0)
  c.px([(18,21)],'#8a7a98')
  c.px([(19,24),(19,25),(17,26),(16,25),(18,26),(20,26),(21,26),(22,25)],OL)
  c.px([(18,27),(19,27),(20,27),(19,28)],'#f07090'); c.px([(19,27)],'#ff9ab0')
  c.px([(8,19),(9,19),(28,19),(29,19)],'#f08aa0')
  return c.finish()
CA=['#6a3a14','#a86428','#d08c44','#f0b468']; CE=['#3a1e0c','#5a3018','#7a4424','#9a5a34']
d=cao(CA,CE)
json.dump(d,open('cao_carinha.json','w'))
B=json.load(open('barra.json')); gato=json.load(open('/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v3/gatinho-carinha.json'))
sheet([('Gatinho','',gato),('Raposa','',B['Pet']),('Cãozinho','',d)],'s-carinhas.png','Carinhas do pet na barra',z=6,cols=3,cell=300)
