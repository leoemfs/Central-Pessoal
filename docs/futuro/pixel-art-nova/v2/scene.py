from art import *
import random
def scene():
  W,H=160,90; c=Cv(W,H); random.seed(7)
  sky=['#5aa8e8','#6cb6ee','#82c4f2','#9ad2f6','#b4e0f8']
  for y in range(56):
    k=min(4,y*5//52)
    for x in range(W): c.g[y][x]=sky[k]; c.m[y][x]='sky'
  c.r['sky']=None
  # sol com raios
  c.L(ell(112,14,8,8),ramp('#f8d03a',5),'sun',gain=.7,sel=False)
  for dx,dy in ((0,-12),(0,12),(-12,0),(12,0),(-9,-9),(9,-9),(-9,9),(9,9)):
    c.P([(112+dx,14+dy),(112+dx+(1 if dx>0 else -1 if dx<0 else 0),14+dy+(1 if dy>0 else -1 if dy<0 else 0))],'#f8e070','ray')
  # nuvens em blocos
  for cx,cy,w in ((22,12,1),(70,8,.8),(150,20,.7)):
    f=U(rect(cx-10*w,cy,cx+10*w,cy+4*w),rect(cx-6*w,cy-3*w,cx+5*w,cy),rect(cx-2*w,cy-6*w,cx+3*w,cy-3*w))
    c.L(f,['#c8dcf0','#e4eff9','#ffffff'],'cl'+str(cx),gain=.8,sel=False)
  # colinas distantes (pouco contraste)
  c.L(U(ell(20,62,50,14),ell(95,64,45,12),ell(160,60,40,14)),['#7cb890','#8cc49c','#9ccfa8'],'far',gain=.3,rim=False,sel=False)
  c.L(U(ell(60,66,70,10),ell(150,66,60,9)),['#5aa860','#68b46c','#78c07a'],'mid',gain=.3,rim=False,sel=False)
  # chão
  c.L(rect(0,62,W,H),GRASS,'g',gain=.5,cy=50,r=40,rim=False,sel=False)
  for i in range(140):
    x,y=random.randrange(W),random.randrange(64,H)
    c.P([(x,y)],GRASS[1] if i%2 else GRASS[4],'g')
  # caminho
  c.L(poly([(58,90),(102,90),(86,62),(74,62)]),ramp('#c8a46a',5),'path',gain=.4,rim=False,sel=False)
  for i in range(30):
    x,y=random.randrange(62,98),random.randrange(64,90)
    if poly([(58,90),(102,90),(86,62),(74,62)])(x,y): c.P([(x,y)],'#a88450' if i%2 else '#dcbc84','path')
  # casa (enxaimel)
  c.L(rect(10,44,46,64),WALL,'w',gain=.6)
  c.L(rect(36,26,40,40),STONE,'ch',gain=.7)
  c.L(poly([(5,46),(28,26),(51,46)]),RED,'r',gain=1)
  for y in range(31,46,3):
    for x in range(5,52):
      if poly([(5,46),(28,26),(51,46)])(x+.5,y+.5) and (x+y//3)%4==0: c.P([(x,y),(x,y+1)],RED[1],'r')
    c.P([(x,y) for x in range(5,52) if poly([(5,46),(28,26),(51,46)])(x+.5,y+.5)],RED[1],'r')
  c.L(U(rect(10,44,46,45),rect(10,52,46,52),rect(27,45,28,64),rect(10,45,11,64),rect(45,45,46,64)),TIMB,'tb',gain=.4,rim=False)
  c.L(rect(24,54,31,64),TIMB,'d',gain=.7); c.P([(30,59)],GOLD[4],'d')
  for wx in (14,36): c.L(rect(wx,55,wx+6,60),GLASS,'wi'+str(wx),gain=.5); c.P([(wx+3,y) for y in range(55,61)]+[(x,57) for x in range(wx,wx+7)],TIMB[2],'wi'+str(wx))
  c.L(rect(8,64,48,66),STONE,'st',gain=.6)
  # árvore em camadas
  c.L(U(rect(134,52,140,74),poly([(130,76),(144,76),(140,70),(134,70)])),ramp('#7a4a26',5),'tr',gain=.8)
  for cx,cy,r in ((137,38,13),(126,46,8),(148,46,8),(137,28,8),(129,34,6),(145,33,6)):
    c.L(ell(cx,cy,r,r*.85),LEAF,'lf'+str(cx)+str(cy),gain=1)
  # flores e pedras
  for i in range(18):
    x,y=random.randrange(2,158),random.randrange(68,88)
    if poly([(54,90),(106,90),(88,60),(72,60)])(x,y): continue
    c.P([(x,y)],['#f472b6','#fde047','#ffffff','#a78bfa'][i%4],'fl'); c.P([(x,y+1)],GRASS[0],'fl')
  c.finish(outer=False); return c
s=scene()
import json; json.dump(s.data(),open('scene.json','w')); s.img(5).save('scene.png')
