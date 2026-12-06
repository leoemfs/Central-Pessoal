from flat import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
OR=['#a04010','#e07020','#f5a040','#ffd080']
def golem(S,Gl):
  c=F(40,40)
  c.fill(U(ell(7,23,4.5,7.5),ell(33,23,4.5,7.5)),S,'arm')
  c.fill(U(rect(11,31,17,37),rect(23,31,29,37)),S,'leg')
  c.fill(poly([(9,15),(31,15),(33,32),(7,32)]),S,'body')
  c.fill(poly([(11,2),(29,2),(31,15),(9,15)]),S,'head')
  c.edge('head','body',S[0]); c.edge('arm','body',S[0]); c.edge('leg','body',S[0])
  for ex in (14,23): c.fill(rect(ex,7,ex+2,9),Gl,'e%d'%ex,shade=0)
  c.px([(x,12) for x in range(16,25)],S[0])
  c.fill(poly([(17.5,19),(22.5,19),(23.5,23),(20,27.5),(16.5,23)]),Gl,'core')
  c.px([(12,18),(13,19),(13,20),(14,21),(28,18),(27,19),(27,20),(12,4),(12,5),(13,6),(27,26),(26,27)],S[0])
  c.px([(5,29),(7,30),(9,29),(31,29),(33,30),(35,29)],S[0])
  c.px([(12,24),(13,24),(26,13),(27,13),(28,24),(15,5),(25,4)],'#4aa040'); c.px([(13,23),(27,12)],'#7ad060')
  return c.finish()
def fenix(F4,crest):
  c=F(40,38)
  c.fill(U(poly([(10,26),(2,34),(9,31),(7,37),(14,31),(15,36),(18,30)])),[F4[0],F4[1],F4[2],crest[3]],'tail')
  c.fill(ell(20,24,9.5,8.5),F4,'body')
  c.fill(ell(22,27,5.5,4.5),[F4[2],F4[3],'#fff4c0','#ffffff'],'belly',shade=1)
  c.fill(poly([(14,21),(4,13),(7,21),(3,24),(13,27)]),[F4[0],F4[1],F4[2],crest[3]],'wing')
  c.fill(U(poly([(19,10),(16,1),(22,7)]),poly([(23,9),(25,0),(26,8)]),poly([(26,11),(32,4),(29,12)])),crest,'crest',light=False)
  c.fill(ell(25,15,7.5,6.8),F4,'head')
  c.fill(poly([(31,14),(37,16),(31,18)]),OR,'beak',light=False)
  eye(c,26,12,3,4,iris='#a04010')
  for y in range(19,30,3): c.px([(x,y) for x in range(14,27,3)],F4[1])
  for x,y in ((8,15),(6,22),(10,18)): c.px([(x,y),(x+1,y+1),(x+2,y+2)],F4[1])
  c.px([(23,17),(24,17)],crest[3])
  c.fill(U(rect(17,32,18,33),rect(23,32,24,33)),OR,'feet',shade=0,light=False)
  return c.finish()
def grifo(Hd,Bd,W):
  c=F(52,46)
  c.fill(U(thick((10,30),(4,22),1.5),ell(4,20,2.5,3)),Bd,'tail')
  c.fill(poly([(22,24),(13,8),(21,10),(25,4),(30,20)]),[W[0],W[0],W[1],W[2]],'wingb')
  c.fill(U(rect(12,34,15,41),rect(30,34,33,41)),[Bd[0],Bd[0],Bd[1],Bd[2]],'legb')
  c.fill(ell(22,31,13,8),Bd,'body')
  c.fill(U(rect(17,34,20,42),rect(34,33,37,42)),Bd,'leg')
  c.edge('leg','body',Bd[0])
  c.fill(U(ell(18.5,43,2.6,1.4),ell(35.5,43,2.6,1.4)),OR,'claw',light=False)
  c.fill(poly([(26,25),(29,7),(35,2),(40,8),(42,17),(36,27)]),W,'wing')
  for y in (11,15,19): c.px([(x,y+(x-31)//3) for x in range(31,40)],W[0])
  c.fill(U(ell(38,15,7,6.5),ell(38,23,6,5)),Hd,'head')
  c.fill(poly([(43,12),(50,15),(47,20),(43,18)]),OR,'beak',light=False)
  eye(c,36,11,3,4,iris='#a06010')
  for x,y in ((34,18),(37,20),(40,18),(35,23),(39,24)): c.px([(x,y),(x+1,y+1)],Hd[1])
  for x in range(14,32,4): c.px([(x,29),(x+1,30)],Bd[1])
  c.px([(36,10),(37,10),(38,10),(39,11)],Hd[0])
  return c.finish()
def cavalo(T,M,hoof=('#2a2028','#4a3434','#6a5050','#8a7070'),spots=None,horn=None):
  c=F(72,64)
  c.fill(U(ell(9,40,5,9),ell(7,49,4,5)),M,'tail')
  c.fill(U(rect(15,42,21,57),rect(40,42,46,57)),[T[0],T[0],T[1],T[2]],'legb')
  c.fill(ell(30,39,19,12),T,'body')
  c.fill(U(rect(22,44,28,58),rect(47,42,53,58)),T,'leg')
  c.edge('leg','body',T[1])
  c.fill(U(rect(14,57,21,61),rect(21,58,29,62),rect(39,57,46,61),rect(46,58,54,62)),hoof,'hoof',light=False)
  c.fill(poly([(38,36),(44,20),(56,20),(54,40)]),T,'neck')
  c.fill(U(poly([(43,9),(44,0),(48,6)]),poly([(55,6),(58,0),(58,8)])),T,'ears',light=False)
  c.fill(U(ell(51,17,10,9),ell(58,23,8.5,6.5)),T,'head')
  c.edge('neck','body',T[1])
  if spots:
    for x,y,r in spots: c.fill(ell(x,y,r,r*.8),[T[2],T[3],T[3],T[3]],'sp',shade=0,light=False)
  c.fill(U(ell(43,14,5,7),ell(41,26,5,9),ell(40,36,4,5),ell(49,8,5,3.6)),M,'mane')
  c.fill(ell(60,25,6,3.6),[T[0],T[1],T[1],T[2]],'muz',shade=0,light=False)
  c.px([(62,24),(63,24),(62,26),(63,26)],'#3a2028'); c.px([(57,28),(58,29),(59,29),(60,28)],OL)
  if horn: c.fill(poly([(50,7),(55,-8),(54,8)]),horn,'horn',light=False); c.px([(53,0),(52,3),(54,-4)],'#ffffff')
  eye(c,52,13,4,5,iris='#5a3018')
  for x0 in (38,41,44,47): c.px([(x0+(y%3==0),y) for y in range(8,40,2)],M[1])
  for y in (40,44,48,52): c.px([(6+(y%3),y),(7+(y%3),y+1)],M[1])
  return c.finish()
R={
'golem':('Golem de pedra',{'Pedra':golem(['#3a3a4a','#6a6a7a','#9a9aa8','#c0c0cc'],['#1a8ab0','#40c0e8','#80f0ff','#e0ffff']),'Lava':golem(['#1e1414','#3a2a2a','#5a4040','#7a5a5a'],['#c03010','#ff7020','#ffb040','#fff080']),'Cristal':golem(['#2a4a70','#4a7aa8','#7ab0d8','#b0e0ff'],['#b03090','#ff60c0','#ff a0e0'.replace(' ',''),'#ffe0f8'])}),
'fenix':('Fênix filhote',{'Chama':fenix(['#8a1a08','#e04010','#ff8a20','#ffd060'],['#c03010','#ff7020','#ffb040','#fff080']),'Chama azul':fenix(['#1a2a8a','#2a6ae0','#50a8ff','#a0e0ff'],['#2a40b0','#4a90f0','#80d0ff','#e0ffff'])}),
'grifo':('Grifo',{'Real':grifo(['#b0a8b8','#e0dce8','#f8f6fc','#ffffff'],['#8a5a20','#c08840','#e0b060','#f8d890'],['#4a2a14','#7a4a24','#a8703c','#d09858']),'Tempestade':grifo(['#7a8498','#b0b8c8','#d8e0ec','#f4f8ff'],['#2a3450','#4a5a7a','#6a7a9a','#8a9ab8'],['#1a2240','#2a3a60','#3a5288','#5a74a8'])}),
'cavalo':('Cavalinho',{'Alazão':cavalo(['#6a2a10','#a04a20','#c86a30','#e89050'],['#2a1008','#4a2010','#6a3418','#8a4c28']),'Tordilho':cavalo(['#5a5a6a','#8a8a9a','#b4b4c4','#dcdce8'],['#24242e','#3a3a48','#54546a','#70708a'],spots=[(20,34,3.4),(32,36,3),(26,43,2.6),(38,44,2.4)]),'Preto':cavalo(['#14101c','#26202e','#3a3444','#544c60'],['#0a0810','#14101c','#24202e','#3a3444'],hoof=('#4a4a56','#7a7a88','#a8a8b4','#d0d0dc'))}),
'unicornio':('Unicórnio',{'Pérola':cavalo(['#a8a0c0','#dcd8ec','#f6f4fc','#ffffff'],['#7050b0','#a080e0','#c8b0f8','#e8dcff'],hoof=('#8a70a8','#b8a0d0','#d8c8e8','#f0e8f8'),horn=['#c09020','#f0c040','#ffe080','#fff8c8']),'Aurora':cavalo(['#c0a0b8','#f0d8ec','#fff0fa','#ffffff'],['#a02880','#e050b8','#ff88d8','#ffc8f0'],hoof=('#a06890','#d098c0','#f0c0e0','#fff0f8'),horn=['#2080a0','#40c0e0','#a0f0ff','#e8ffff'])}),
}
for k,(n,v) in R.items():
  json.dump(v,open(k+'.json','w')); sheet([(p,'',d) for p,d in v.items()],f's-{k}.png',f'{n}: pelagens ({len(v)})',z=3 if k in('cavalo','unicornio') else 4,cols=3,cell=260)
from PIL import Image
ims=[Image.open(f's-{k}.png') for k in R]; o=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims))); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.thumbnail((900,3000)); o.save('rest.png')
