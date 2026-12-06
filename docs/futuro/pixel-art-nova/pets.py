import json
from pp import *
from PIL import Image
P=dict(orange=['#9a3412','#c2410c','#ea7a1c','#f59e42','#fbbf72'],cream=['#c8a27a','#e8cfa8','#f8ead2','#fffaf0'],white=['#a8a29e','#d6d3d1','#f5f5f4','#ffffff'],
 brown=['#4a2a14','#6b3e1e','#8c5a32','#ad7a4a','#c99a68'],tan=['#8c6239','#b9874f','#d9aa70','#ecc998'],fox=['#8a2c0b','#b9410f','#e05a17','#f47a2e','#fb9d5a'],
 dark=['#1c1917','#292524','#44403c'],owl=['#3d2a1a','#5c4027','#7d5a38','#9c7a52','#bb9a6e'],green=['#14532d','#166534','#22a04b','#4ade80','#9af0b5'],
 frog=['#1f5c1a','#2f7d24','#46a832','#72cf4f','#a6eb7d'],horn=['#a08050','#d9c08a','#f5e6c0','#fffbe8'],pink=['#d9607a','#f08aa0','#ffc2d0'],yellow=['#b7791f','#f5c542','#fde68a'])
def eyes(c,lx,rx,y,col='#1c1208',h=4):
  for ex in (lx,rx):
    c.px([(ex+i,y+j) for i in range(3) for j in range(h)],col,'e')
    c.px([(ex,y),(ex+1,y)],'#ffffff','e'); c.px([(ex+2,y+h-1)],'#ffffff','e')
def mouth(c,x,y):
  c.px([(x,y),(x-1,y+1),(x-2,y+1),(x+1,y+1),(x+2,y+1)],'#3b1d10','m')
def blush(c,y): c.px([(14,y),(15,y),(33,y),(34,y)],'#f4a1a1','b')
def gato():
  c=Cv(48,48); o=P['orange']
  c.layer(thick((32,40),(41,30),4),o,'tl',r=8); c.layer(ell(41,28,2.4,2.6),o,'tl',r=3)
  c.layer(ell(24,35,10,9),o,'b',r=10); c.layer(ell(24,37,6,6),P['cream'],'bl',r=6)
  c.layer(U(poly([(11,16),(13,3),(21,10)]),poly([(37,16),(35,3),(27,10)])),o,'ear',r=8)
  c.px([(14,8),(14,9),(15,9),(15,10),(34,8),(34,9),(33,9),(33,10)],P['pink'][1],'ein')
  c.layer(ell(24,19,14,11),o,'h',r=12)
  for x0 in (21,24,27): c.px([(x0,9),(x0,10),(x0,11)],o[0],'st')
  c.px([(11,20),(12,20),(11,22),(12,22),(36,20),(35,20),(36,22),(35,22)],o[1],'st')
  c.layer(ell(24,24,5.5,3.6),P['cream'],'mz',r=5)
  eyes(c,16,29,17); c.px([(23,22),(24,22),(25,22),(24,23)],P['pink'][0],'n'); mouth(c,24,24); blush(c,23)
  c.layer(U(ell(19,43,3.6,2.4),ell(29,43,3.6,2.4)),P['cream'],'paw',r=3)
  c.outline('#2a1408'); return c
def cao():
  c=Cv(48,48); b=P['tan']
  c.layer(thick((33,39),(40,33),3.5),b,'tl',r=6)
  c.layer(ell(24,35,10,9),b,'b',r=10); c.layer(ell(24,37,6,6),P['cream'],'bl',r=6)
  c.layer(ell(24,19,13,11),b,'h',r=12)
  c.layer(U(ell(10,20,4,8),ell(38,20,4,8)),P['brown'],'ear',r=6)
  c.layer(ell(29,15,5,4),P['brown'][1:],'spot',r=5)
  c.layer(ell(24,25,6,4),P['cream'],'mz',r=5)
  eyes(c,16,29,17); c.layer(ell(24,22.5,2.2,1.5),P['dark'],'n',r=2,rim=False); c.px([(23,22)],'#78716c','n')
  c.px([(24,24),(24,25),(23,26),(25,26),(22,26),(26,26)],'#3b1d10','m'); c.px([(24,27),(25,27),(24,28),(25,28)],P['pink'][1],'tg')
  c.layer(rect(17,30,30,31),P['pink'][:2]+['#ef4444'],'col',r=6,rim=False); c.px([(24,32),(23,32),(24,33)],P['yellow'][1],'tag')
  c.layer(U(ell(19,43,3.6,2.4),ell(29,43,3.6,2.4)),P['cream'],'paw',r=3); blush(c,23)
  c.outline('#2a1408'); return c
def raposa():
  c=Cv(48,48); f=P['fox']
  c.layer(ell(37,33,6,10),f,'tl',r=10); c.layer(ell(40,25,3.5,4),P['white'],'tw',r=4)
  c.layer(ell(23,35,9,9),f,'b',r=10); c.layer(ell(23,37,5,6),P['white'],'bl',r=6)
  c.layer(U(poly([(10,17),(11,1),(20,10)]),poly([(36,17),(35,1),(26,10)])),f,'ear',r=8)
  c.px([(11,2),(11,3),(12,3),(35,2),(35,3),(34,3)],'#2a1408','tip'); c.px([(13,8),(13,9),(14,10),(33,8),(33,9),(32,10)],P['cream'][1],'ein')
  c.layer(ell(23,18,13,10),f,'h',r=12)
  c.layer(poly([(10,20),(23,29),(36,20),(30,23),(23,25),(16,23)]),P['white'],'ch',r=8)
  c.layer(U(ell(17,23,6,3.5),ell(29,23,6,3.5),ell(23,26,4,3)),P['white'],'ch',r=6)
  eyes(c,15,28,16); c.px([(22,23),(23,23),(24,23),(23,24)],'#1c1917','n'); mouth(c,23,25); blush(c,22)
  c.layer(U(ell(18,43,3.4,2.4),ell(28,43,3.4,2.4)),P['dark'],'paw',r=3)
  c.outline('#2a1006'); return c
def coruja():
  c=Cv(48,48); o=P['owl']
  c.layer(U(poly([(11,10),(14,3),(18,9)]),poly([(37,10),(34,3),(30,9)])),o,'tuft',r=6)
  c.layer(ell(24,27,15,17),o,'b',r=15)
  c.layer(U(ell(10,30,4,10),ell(38,30,4,10)),o[:4],'w',r=8)
  c.layer(ell(24,34,8,8),P['cream'],'bl',r=8)
  for y in (31,35,39): c.px([(21,y),(24,y+1),(27,y)],P['cream'][0],'v')
  c.layer(U(ell(17.5,20,6.5,6.5),ell(30.5,20,6.5,6.5)),P['cream'],'disc',r=6)
  c.layer(U(ell(17.5,20,3.8,3.8),ell(30.5,20,3.8,3.8)),P['yellow'],'ir',r=4,rim=False)
  for ex in (16,29): c.px([(ex+i,19+j) for i in range(3) for j in range(3)],'#1c1208','e'); c.px([(ex,19)],'#ffffff','e')
  c.layer(poly([(22,24),(26,24),(24,28)]),P['yellow'][:2]+['#fbbf24'],'bk',r=3)
  c.layer(U(ell(20,44,3,1.8),ell(28,44,3,1.8)),P['yellow'],'ft',r=3)
  c.outline('#1f140a'); return c
def dragao():
  c=Cv(48,48); g=P['green']
  c.layer(thick((32,41),(43,35),4.5),g,'tl',r=8); c.layer(poly([(42,30),(47,33),(43,37)]),g,'tl2',r=3)
  c.layer(poly([(30,24),(44,14),(42,22),(46,24),(36,30)]),P['horn'],'wg',r=8)
  c.px([(37,20),(38,21),(39,22),(40,21),(41,18)],P['green'][1],'wg')
  c.layer(ell(23,35,10,9),g,'b',r=10); c.layer(ell(23,37,5.5,6.5),P['horn'],'bl',r=6)
  for y in (33,36,39): c.px([(20+i,y) for i in range(7)],P['horn'][0],'bl')
  c.layer(U(poly([(14,10),(10,2),(17,8)]),poly([(31,10),(36,2),(29,8)])),P['horn'],'hn',r=6)
  c.layer(ell(23,18,13,10.5),g,'h',r=12)
  c.layer(ell(23,25,7,4),g[1:],'snout',r=6); c.px([(20,24),(26,24)],g[0],'ns')
  for p in [(12,13),(14,11),(33,13),(31,11)]: pass
  c.px([(23,8),(23,9),(22,9),(24,9)],g[3],'sp')
  eyes(c,15,27,16,col='#1a2e05'); mouth(c,23,27); blush(c,22)
  c.layer(U(ell(18,43,3.6,2.4),ell(28,43,3.6,2.4)),g,'paw',r=3); c.px([(16,44),(18,44),(20,44),(26,44),(28,44),(30,44)],P['horn'][2],'cl')
  c.outline('#0a2412'); return c
def sapinho():
  c=Cv(48,48); f=P['frog']
  c.layer(ell(24,36,11,8),f,'b',r=10); c.layer(ell(24,38,7,5),['#c7d88a','#e3eeb0','#f6fbd8'],'bl',r=6)
  c.layer(U(ell(10,42,5,3),ell(38,42,5,3)),f,'leg',r=5)
  c.layer(ell(24,24,15,9),f,'h',r=13)
  c.layer(U(ell(15,15,6,6),ell(33,15,6,6)),f,'ey',r=6)
  c.layer(U(ell(15,15,4,4),ell(33,15,4,4)),P['white'],'ew',r=4)
  for ex in (14,32): c.px([(ex+i,14+j) for i in range(3) for j in range(3)],'#14240a','e'); c.px([(ex,14)],'#ffffff','e')
  c.px([(x,27) for x in range(15,34)]+[(14,26),(34,26)],'#123d10','m'); c.px([(x,28) for x in range(18,31)],'#c2415a','m')
  c.px([(12,24),(13,24),(14,25),(35,24),(34,24),(33,25)],P['pink'][1],'b'); c.px([(22,21),(26,21)],f[0],'n')
  c.layer(ell(24,9,4,2),['#be185d','#ec4899','#f9a8d4'],'fl',r=3); c.px([(24,9)],P['yellow'][1],'fl')
  c.outline('#0e2a0a'); return c
out={}; ims=[]
for n,fn in [('gato',gato),('cao',cao),('raposa',raposa),('coruja',coruja),('dragao',dragao),('sapinho',sapinho)]:
  c=fn(); out[n]=c.data(); ims.append(c.save(n+'.png',6))
json.dump(out,open('pets.json','w')); sheet(ims,'pets.png')
