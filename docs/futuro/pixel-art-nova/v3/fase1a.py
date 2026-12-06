# Fase 1a: cenário 160x90, árvore e gatinho 28x24, com a paleta do padrão visual (Gemini)
import sys, json, random; sys.path.insert(0,'../v2')
from art import *
# paleta mestra (sombra, base, luz, brilho)
G_PURP=['#2a1147','#562796','#8c4feb','#b285ff']; G_GOLD=['#733e0c','#b36b19','#f5b027','#ffea79']
G_ORNG=['#5c1800','#bd420b','#f27f22','#ffb56e']; G_BRWN=['#2d1610','#532c1b','#8c5236','#b07e60']
G_METL=['#25283d','#47587a','#7da0c4','#cadcf2']; G_GREN=['#0e301d','#1a592e','#3db841','#87f542']
# cores que completam a paleta (mesma regra)
G_CREM=['#8c5a48','#d9a87a','#f5d9a8','#fff4d6']; G_PINK=['#8a3050','#d9607a','#f59aa8','#ffd0d4']
G_SKY=['#3a6fd0','#4f93e6','#78b8f2','#a8daf8','#d4f0ff']; G_FAR=['#4a5a9a','#5e78b4','#7896c8']
G_HILL=['#1a4a3a','#2a7044','#3f9448']; G_DIRT=['#5a3420','#9a6a3c','#c8985c','#e8c486']

def cat():
  c=Cv(28,24)
  O=G_ORNG
  # rabo erguido atrás, à esquerda
  c.L(U(thick((6,14),(3,8),3.4),thick((3,8),(4.5,3),3.2)),O,'tl',gain=.9)
  c.P([(2,6),(3,6),(2,10),(3,10),(4,10)],O[0],'tl')
  # patas de trás (longe), corpo, patas da frente
  c.L(U(rect(5,17,7,21),rect(9,18,11,21)),O,'lgb',gain=.4)
  c.L(ell(11,15.5,7.5,5),O,'b',gain=.9)
  for x in (7,10): c.P([(x,11),(x,12),(x-1,13),(x-1,14)],O[0],'b')
  c.L(U(rect(13,18,15,21),rect(18,18,20,21)),O,'lgf',gain=.5)
  c.L(U(rect(12,21,15,22),rect(17,21,20,22)),G_CREM,'pw',gain=.3)
  c.P([(14,22),(19,22)],G_CREM[1],'pw')
  c.L(ell(16.5,18.3,3,2.4),G_CREM,'ch',gain=.4,rim=False,sel=False)
  # orelhas pontudas
  c.L(U(poly([(10,7),(10.5,1),(15,4)]),poly([(24,7),(24,1),(19.5,4)])),O,'ear',gain=.9)
  c.P([(11,4),(12,4),(11,5),(23,4),(22,4),(23,5)],G_PINK[1],'ein')
  # cabeça grande, olhando para quem vê
  c.L(U(ell(17,10,7.5,5.8),ell(10.2,11.5,1.6,2),ell(23.8,11.5,1.6,2)),O,'hd',gain=.8)
  c.P([(15,5),(15,6),(17,4),(17,5),(19,5),(19,6)],O[0],'hd')
  c.L(ell(17,14.6,3.2,1.6),G_CREM,'mz',gain=.3,rim=False,sel=False)
  for ex in (12,19):
    c.P([(ex+i,9+j) for i in range(3) for j in range(4)],'#24122c','ey')
    c.P([(ex+1,11),(ex+2,11),(ex+1,12),(ex+2,12)],'#8a4a14','ey'); c.P([(ex+2,12)],'#c87a2a','ey')
    c.P([(ex,9),(ex+1,9),(ex,10)],'#ffffff','ey')
  c.P([(16,13),(17,13)],G_PINK[1],'n'); c.P([(15,15),(16,14),(17,14),(18,15)],'#5c1800','m')
  c.P([(11,13),(12,13),(22,13),(23,13)],G_PINK[2],'bl')
  c.finish(); return c

class Sc(Cv):
  # desenha a mesma forma numa grade maior (sem pixel dobrado)
  def __init__(s,w,h,k): Cv.__init__(s,round(w*k),round(h*k)); s.k=k
  def L(s,f,*a,**kw): return Cv.L(s,lambda x,y: f(x/s.k,y/s.k),*a,**kw)
  def P(s,pts,*a,**kw):
    out=set()
    for x,y in pts:
      for i in range(int(x*s.k),int((x+1)*s.k)):
        for j in range(int(y*s.k),int((y+1)*s.k)): out.add((i,j))
    return Cv.P(s,sorted(out),*a,**kw)
def tree(k=1.35):
  c=Sc(44,56,k)
  T=G_BRWN
  c.L(U(rect(19,34,25,52),poly([(14,54),(30,54),(26,48),(18,48)]),thick((22,40),(13,32),2.6),thick((23,38),(31,31),2.4)),T,'tr',gain=.8)
  c.P([(21,y) for y in range(37,47)]+[(23,y) for y in range(42,51)],T[0],'tr'); c.P([(20,y) for y in range(36,44)],T[3],'tr')
  random.seed(3)
  for i,(cx,cy,r) in enumerate(((22,9,8),(12,16,8),(32,16,8),(22,20,10),(8,27,7),(36,27,7),(16,31,8),(29,31,8),(22,27,7))):
    f=lambda x,y,cx=cx,cy=cy,r=r: abs(x-cx)/r+abs(y-cy)/(r*.9)<=1.25 and ((x-cx)/r)**2+((y-cy)/(r*.9))**2<=1
    c.L(f,G_GREN,'lf%d'%i,gain=1.1)
  # tufos de folha em blocos (menos redondo)
  for i in range(int(70*k*k)):
    x,y=random.randrange(2,c.w-2),random.randrange(1,int(38*k))
    if c.m[y][x] and c.m[y][x].startswith('lf') and c.g[y][x]!=G_GREN[0]:
      t=G_GREN.index(c.g[y][x]); Cv.P(c,[(x,y),(x+1,y)] if i%2 else [(x,y)],G_GREN[min(3,t+1)] if (x+y)%3 else G_GREN[max(0,t-1)],c.m[y][x])
  c.finish(); return c

def scene():
  W,H=160,90; c=Cv(W,H); random.seed(7)
  bands=[0,16,28,38,46]
  for y in range(64):
    k=sum(1 for b in bands if y>=b)-1
    for x in range(W):
      col=G_SKY[k]
      if k<4 and y==bands[k+1]-1 and (x+y)%2: col=G_SKY[k+1]
      c.g[y][x]=col; c.m[y][x]='sky'
  c.r['sky']=None
  # sol
  c.L(ell(128,14,7,7),G_GOLD[1:]+['#fff6c0'],'sun',gain=.6,sel=False)
  for dx,dy in ((0,-11),(0,11),(-11,0),(11,0),(-8,-8),(8,-8),(-8,8),(8,8)): c.P([(128+dx,14+dy)],G_GOLD[3],'ray')
  # nuvens em blocos, com sombra lilás embaixo
  for cx,cy in ((24,12),(76,7),(150,28)):
    f=U(rect(cx-11,cy,cx+11,cy+4),rect(cx-7,cy-3,cx+6,cy),rect(cx-3,cy-6,cx+3,cy-3))
    c.L(f,['#b4c4ec','#e4eefb','#ffffff'],'cl%d'%cx,gain=.8,sel=False)
  # camada 1: montanhas longe
  mt=lambda x,y: y>40+abs(((x+10)%46)-23)*.9 and y<70
  c.L(mt,G_FAR,'far',gain=.3,rim=False,sel=False)
  for x in range(W):
    for y in range(36,70):
      if mt(x+.5,y+.5) and not mt(x+.5,y-.5) and y<46: c.P([(x,y),(x,y+1)],'#e4eefb','snow')
  # camada 2: colinas
  c.L(U(ell(20,66,48,12),ell(100,68,52,11),ell(165,64,30,12)),G_HILL,'mid',gain=.4,rim=False,sel=False)
  # camada 3: chão
  c.L(rect(0,68,W,H),G_GREN[1:],'g',gain=.5,cy=58,r=40,rim=False,sel=False)
  for x in range(W):
    if x%3: c.P([(x,68)],G_GREN[3] if x%5 else G_GREN[2],'g')
  for i in range(120):
    x,y=random.randrange(W),random.randrange(70,H)
    c.P([(x,y),(x+1,y-1)] if i%3==0 else [(x,y)],G_GREN[1] if i%2 else G_GREN[3],'g')
  # caminho de terra
  pth=poly([(60,90),(130,90),(104,68),(92,68)])
  c.L(pth,G_DIRT,'path',gain=.4,rim=False,sel=False)
  for i in range(40):
    x,y=random.randrange(60,130),random.randrange(69,90)
    if pth(x,y): c.P([(x,y)],G_DIRT[1] if i%2 else G_DIRT[3],'path')
  for i in range(22):
    x,y=random.randrange(2,158),random.randrange(72,89)
    if pth(x+.5,y+.5): continue
    c.P([(x,y)],['#ff8fb8','#ffea79','#ffffff','#b285ff'][i%4],'fl'); c.P([(x,y+1)],G_GREN[0],'fl')
  c.finish(outer=False); return c

def paste(base,spr,ox,oy):
  for y,r in enumerate(spr.g):
    for x,v in enumerate(r):
      if v and 0<=ox+x<base.w and 0<=oy+y<base.h: base.g[oy+y][ox+x]=v

s=scene(); t=tree(); k=cat()
out={'bg':s.data(),'tree':t.data(),'cat':k.data()}
json.dump(out,open(sys.argv[1] if len(sys.argv)>1 else 'fase1a.json','w'))
