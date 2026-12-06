import json
from pp import *
P=dict(orange=['#9a3412','#c2410c','#ea7a1c','#f59e42','#fbbf72'],cream=['#c8a27a','#e8cfa8','#f8ead2','#fffaf0'],white=['#a8a29e','#d6d3d1','#f5f5f4','#ffffff'],
 brown=['#4a2a14','#6b3e1e','#8c5a32','#ad7a4a','#c99a68'],tan=['#8c6239','#b9874f','#d9aa70','#ecc998','#f6e0bc'],fox=['#8a2c0b','#b9410f','#e05a17','#f47a2e','#fb9d5a'],
 dark=['#1c1917','#3b2418','#5a3624'],pink=['#d9607a','#f08aa0','#ffc2d0'],yellow=['#b7791f','#f5c542','#fde68a'])
def far(r): return r[:-2] if len(r)>3 else r[:-1]
def eyes(c,lx,rx,y,col='#2a140a',h=4):
  for ex in (lx,rx):
    c.px([(ex+i,y+j) for i in range(3) for j in range(h)],col,'e')
    c.px([(ex,y),(ex+1,y)],'#ffffff','e'); c.px([(ex+2,y+h-1)],'#d6c4b0','e')
def mouth(c,x,y): c.px([(x,y),(x-1,y+1),(x-2,y+1),(x+1,y+1),(x+2,y+1)],'#3b1d10','m')
def blush(c,y): c.px([(8,y),(9,y),(26,y),(27,y)],'#f4a1a1','b')
def legs(c,col,paw,pawmat='paw'):
  c.layer(U(rect(40,36,43,44),rect(23,37,26,45)),far(col),'lf',r=6)          # patas de trás (longe)
  c.layer(U(ell(41.8,45.3,2.6,1.6),ell(24.8,46.2,2.6,1.6)),far(paw),pawmat+'f',r=3)
  return lambda: (c.layer(U(rect(34,37,37,45),rect(16,37,19,46)),col,'ln',r=6),
                  c.layer(U(ell(35.8,46.2,2.6,1.6),ell(17.8,47,2.6,1.6)),paw,pawmat,r=3))
def gato():
  c=Cv(48,48); o=P['orange']; near=legs(c,o,P['cream'])
  c.layer(U(thick((42,33),(45,22),4),thick((45,22),(42,15),4)),o,'tl',r=8)
  for y in (19,24,29): c.px([(43,y),(44,y),(45,y)],o[0],'st')
  c.layer(ell(30,33,13,8),o,'b',r=12)
  for x in (28,33,38): c.px([(x,26),(x,27),(x+1,28)],o[0],'st')
  c.layer(ell(19,34,7,6),P['cream'],'ch',r=6); near()
  c.layer(U(poly([(7,16),(8,4),(15,10)]),poly([(29,16),(28,4),(21,10)])),o,'ear',r=8)
  c.px([(9,8),(9,9),(10,9),(10,10),(27,8),(27,9),(26,9),(26,10)],P['pink'][1],'ein')
  c.layer(ell(18,20,12.5,10.5),o,'h',r=12)
  for x0 in (15,18,21): c.px([(x0,10),(x0,11),(x0,12)],o[0],'st')
  c.layer(ell(18,25,5.5,3.6),P['cream'],'mz',r=5)
  eyes(c,10,23,18); c.px([(17,23),(18,23),(19,23),(18,24)],P['pink'][0],'n'); mouth(c,18,25); blush(c,24)
  c.outline('#2a1408'); return c
def cao():
  c=Cv(48,48); b=P['tan']; near=legs(c,b,P['cream'])
  c.layer(thick((41,31),(45,22),3.6),b,'tl',r=6)
  c.layer(ell(30,33,13,8),b,'b',r=12); c.layer(ell(33,30,5,4),P['brown'][1:],'spot',r=5)
  c.layer(ell(19,34,7,6),P['cream'],'ch',r=6); near()
  c.layer(ell(18,20,12,10.5),b,'h',r=12)
  c.layer(U(ell(6,22,3.8,7.5),ell(30,22,3.8,7.5)),P['brown'],'ear',r=6)
  c.layer(ell(22,14,4,3.5),P['brown'][1:],'spot',r=4)
  c.layer(ell(18,26,6,4),P['cream'],'mz',r=5)
  eyes(c,10,23,18); c.layer(ell(18,23.5,2.2,1.5),['#1c1917','#292524','#44403c'],'n',r=2,rim=False)
  c.px([(18,25),(18,26),(17,27),(19,27),(16,27),(20,27)],'#3b1d10','m'); c.px([(18,28),(19,28),(18,29),(19,29)],P['pink'][1],'tg')
  c.layer(rect(12,30,25,31),[P['pink'][0],'#dc2626','#ef4444'],'col',r=6,rim=False); c.px([(18,32),(17,32),(18,33)],P['yellow'][1],'tag')
  blush(c,24); c.outline('#2a1408'); return c
def raposa():
  c=Cv(48,48); f=P['fox']; near=legs(c,f,P['dark'])
  c.layer(U(ell(41,27,6,11)),f,'tl',r=10); c.layer(ell(42,18,4.5,5),P['white'],'tw',r=5)
  c.layer(ell(29,33,12,8),f,'b',r=12)
  c.layer(poly([(12,28),(25,28),(23,42),(16,42)]),P['white'],'ch',r=7); near()
  c.layer(U(poly([(6,17),(7,2),(15,10)]),poly([(29,17),(28,2),(21,10)])),f,'ear',r=8)
  c.px([(7,3),(7,4),(8,4),(28,3),(28,4),(27,4)],'#3b1608','tip'); c.px([(9,9),(9,10),(10,11),(26,9),(26,10),(25,11)],P['cream'][1],'ein')
  c.layer(ell(18,19,12.5,10),f,'h',r=12)
  c.layer(U(poly([(2,23),(10,21),(18,27),(26,21),(32,23),(26,29),(18,30),(10,29)]),ell(18,27,5,3)),P['white'],'chk',r=8)
  eyes(c,10,23,16); c.px([(17,23),(18,23),(19,23),(18,24)],'#1c1917','n'); mouth(c,18,25); blush(c,22)
  c.outline('#2a1006'); return c
pets=json.load(open('pets.json'))
for n,fn in [('gato',gato),('cao',cao),('raposa',raposa)]:
  c=fn(); pets[n]=c.data(); c.save(n+'4.png',6)
json.dump(pets,open('pets.json','w'))
from PIL import Image
S=Image.new('RGBA',(3*300,300),(30,26,48,255))
for i,k in enumerate(['gato','cao','raposa']): im=Image.open(k+'4.png'); S.paste(im,(i*300+6,6),im)
S.save('pets4.png')
