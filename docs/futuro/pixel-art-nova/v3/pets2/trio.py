from flat import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
CR=['#c8a880','#f0d8b8','#fff4e0','#ffffff']
def esquilo(T,C=CR):
  c=F(38,40)
  c.fill(U(ell(9,18,7,11),ell(8,7,5.5,5),thick((14,32),(9,24),5)),T,'tail')
  c.fill(I(ell(9,18,4.5,9),lambda x,y:x<10),[T[1],T[1],T[2],T[3]],'tin',shade=0,light=False)
  for y in range(4,30,3): c.px([(5+(y%2),y),(6+(y%2),y+1)],T[1])
  c.px([(10,y) for y in range(8,26)],T[3])
  c.fill(ell(22,31,8,7.5),T,'body')
  c.fill(ell(23,32,4.5,5),C,'belly',shade=1)
  c.fill(U(poly([(15,13),(16,5),(20,11)]),poly([(29,13),(30,5),(25,11)])),T,'ear',light=False)
  c.px([(16,8),(16,9),(17,10),(29,8),(29,9),(28,10)],'#f08aa0')
  c.fill(ell(22.5,17,9,7.5),T,'head')
  c.edge('head','body',T[1])
  c.fill(ell(22.5,21,4.2,2.6),C,'mz',shade=0)
  eye(c,17,14,3,4,iris='#6a3a1a'); eye(c,25,14,3,4,iris='#6a3a1a')
  c.px([(22,19),(23,19)],'#3a2028'); c.px([(21,21),(22,22),(23,22),(24,21)],OL)
  c.fill(ell(22.5,29,3,2.6),['#5a3010','#8a5020','#b07038','#d09050'],'nut')
  c.fill(rect(20,26,25,26),['#3a2010','#6a4020','#8a5a30','#a87040'],'cap',shade=0,light=False)
  c.fill(U(ell(18,30,2,1.8),ell(27,30,2,1.8)),T,'paw',light=False)
  c.fill(U(ell(17,38,3.5,1.6),ell(28,38,3.5,1.6)),T,'feet')
  return c.finish()
def sapo(T,B):
  c=F(38,30)
  c.fill(U(ell(7,24,5,3.5),ell(31,24,5,3.5)),T,'legs')
  c.fill(ell(19,18,14,9.5),T,'body')
  c.fill(ell(19,22,9,5),B,'belly',shade=1)
  c.fill(U(ell(11,9,5.2,5.2),ell(27,9,5.2,5.2)),T,'eyeb')
  for ex in (11,27):
    c.fill(ell(ex,9,3.4,3.4),['#d0d0e0','#e8e8f4','#ffffff','#ffffff'],'w%d'%ex,shade=1,light=False)
    c.px([(ex+i,8+j) for i in (-1,0,1) for j in (0,1,2)],'#24122c'); c.px([(ex-1,8)],'#ffffff')
  c.px([(x,16+abs(x-19)//5) for x in range(12,27)],OL)
  c.px([(10,17),(11,17),(27,17),(28,17)],'#f08aa0')
  for x,y in ((14,13),(23,12),(8,19),(30,18),(24,15)): c.px([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],T[0]); c.px([(x,y)],T[1])
  c.fill(U(ell(13,27,3,1.6),ell(25,27,3,1.6)),T,'feet')
  return c.finish()
def beija(T,throat,belly=('#a8c8c0','#d0ece4','#f0fff8','#ffffff')):
  c=F(42,32)
  c.fill(poly([(4,26),(13,19),(16,22),(9,30)]),[T[0],T[0],T[1],T[2]],'tail')
  c.fill(ell(19,19,9,6.5),T,'body')
  c.fill(ell(19,22,6,3.2),belly,'belly',shade=1)
  c.fill(ell(27,12,6.5,6),T,'head')
  c.fill(ell(28,17,3.6,2),throat,'thr',shade=0)
  c.fill(rect(33,12,41,12),['#24122c']*4,'beak',shade=0,light=False)
  c.fill(U(ell(15,8,4.5,8),poly([(13,1),(8,0),(11,6)])),['#6a90b0','#a8d0ec','#e0f4ff','#ffffff'],'wing')
  c.px([(14,6),(15,9),(16,12)],'#a8d0ec')
  eye(c,27,10,3,3)
  for y in range(14,24,3): c.px([(x,y+(x%2)) for x in range(13,24,3)],T[1])
  c.px([(14,4),(15,7),(16,10),(13,9)],'#6a90b0')
  return c.finish()
P={'esquilo':('Esquilo',{'Ruivo':esquilo(['#7a3010','#c05818','#e88030','#ffb060']),'Cinza':esquilo(['#4a4a5a','#7a7a8c','#a8a8b8','#d0d0dc'],['#b8b8c8','#e0e0ec','#ffffff','#ffffff']),'Dourado':esquilo(['#8a5a10','#d09020','#f0c040','#fff080'])}),
'sapo':('Sapinho do pântano',{'Verde':sapo(['#2a5a20','#4a9030','#70c048','#a0e870'],['#b0b060','#e0e090','#f8f8c0','#ffffff']),'Azul-veneno':sapo(['#1a2a7a','#2a50c0','#4a80f0','#80b8ff'],['#60a0c0','#a0d8f0','#d0f4ff','#ffffff']),'Dourado':sapo(['#8a5a10','#d09020','#f0c040','#fff080'],['#c0a060','#f0d898','#fff4c8','#ffffff'])}),
'beija':('Beija-flor',{'Esmeralda':beija(['#145a34','#2a9050','#40c070','#80f0a8'],['#a01848','#e0306a','#ff6090','#ffa0c0']),'Safira':beija(['#142a7a','#2a5ac0','#4a88f0','#88c0ff'],['#1a6a8a','#30b0d0','#60e0ff','#b0f8ff']),'Ametista':beija(['#3a147a','#6a2ac0','#9a50f0','#c890ff'],['#a01880','#e030b0','#ff60d0','#ffa0e8'])})}
for k,(n,v) in P.items():
  json.dump(v,open(k+'.json','w')); sheet([(p,'',d) for p,d in v.items()],f's-{k}.png',f'{n}: pelagens ({len(v)})',z=5,cols=3,cell=260)
from PIL import Image
ims=[Image.open(f's-{k}.png') for k in P]; o=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims))); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.save('trio.png')
