import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, rect, poly, thick, U, D
from recolor import R
G4=lambda c,**k: R(c,4,**k)
GO=G4('#f5b027'); ST=G4('#a8b4c8',dark=.6); WD=G4('#9a5428')
out={}
def anel(band,gem):
  c=Cv(32,32)
  c.L(D(ell(16,19,10,8.5),ell(16,19,6.6,5.2)),band,'b',gain=1,bias=.3)
  if gem:
    c.L(ell(16,10,4.4,4.4),band,'set',gain=.8,bias=.3); c.L(ell(16,10,3,3),gem,'g',gain=1,bias=.4); c.spec([(15,9)],'g')
  c.finish(); return c.data()
def bracelete(band,gem,coin=False):
  c=Cv(32,32)
  c.L(D(ell(16,16,12,10),ell(16,16,8.4,6.6)),band,'b',gain=1,bias=.3)
  c.L(D(ell(16,16,12,10),ell(16,16,11,9)),[band[0]],'rim',gain=0,rim=False,sel=False)
  for a in (200,270,340):
    x=16+math.cos(math.radians(a))*10.2; y=16+math.sin(math.radians(a))*8.3
    c.L(ell(x,y,2.2,2.2),gem,'g%d'%a,gain=.9,bias=.4)
  if coin: c.L(ell(16,25,3.2,3.2),GO,'coin',gain=.8,bias=.4); 
  c.finish(); return c.data()
out['anel-ferro']=('Anel de ferro','Comum',anel(ST,None))
out['anel-foco']=('Anel do foco','Raro',anel(GO,G4('#4ab0f0')))
out['anel-aurora']=('Anel da aurora','Místico',anel(G4('#ffd0f0'),G4('#e060ff')))
out['bracelete-tita']=('Bracelete do titã','Raro',bracelete(ST,G4('#c43a2c')))
out['bracelete-mercador']=('Bracelete do mercador','Épico',bracelete(GO,G4('#3db841'),coin=True))
# ---------- colares ----------
def colar(chain,pend):
  c=Cv(32,32)
  pts=[(16+math.cos(math.radians(a))*11,9+math.sin(math.radians(a))*11) for a in range(10,171,12)]
  for i,(x,y) in enumerate(pts): c.L(ell(x,y,1.3,1.3),chain,'c%d'%i,gain=.6,bias=.3,sel=False)
  pend(c); c.finish(); return c.data()
out['amuleto-gota']=('Amuleto da gota','Raro',colar(GO,lambda c: (c.L(U(ell(16,23,4.2,4.2),poly([(16,14),(19.5,21),(12.5,21)])),G4('#4ab0f0'),'p',gain=1,bias=.4),c.spec([(14,21),(15,20)],'p'))))
out['coracao-cristal']=('Coração de cristal','Místico',colar(ST,lambda c: (c.L(U(ell(13.3,21,3.6,3.6),ell(18.7,21,3.6,3.6),poly([(9.8,22),(22.2,22),(16,29)])),G4('#ff60a0'),'p',gain=1,bias=.5),c.spec([(12,19),(13,19)],'p'))))
def perolas(c):
  for i,a in enumerate(range(20,161,20)):
    x=16+math.cos(math.radians(a))*11; y=9+math.sin(math.radians(a))*11; c.L(ell(x,y,2,2),['#a8a0b0','#e0d8e8','#f8f4ff','#ffffff'],'pe%d'%i,gain=.8,bias=.4)
  c.L(ell(16,23.5,3.2,3.2),['#a8a0b0','#e0d8e8','#f8f4ff','#ffffff'],'big',gain=.9,bias=.4)
out['colar-perola']=('Colar de pérola','Raro',colar(['#3a3048','#5a5068','#7a7088','#9a90a8'],perolas))
out['colar-lobo']=('Colar de dente de lobo','Épico',colar(G4('#6a3a1a'),lambda c: [c.L(poly([(x-1.8,18),(x+1.8,18),(x,18+L)]),['#a89880','#e0d0a8','#f8ecc8','#ffffff'],'t%d'%x,gain=.8,bias=.4) for x,L in ((11,6),(16,9),(21,6))]))
# ---------- artefatos ----------
def pena(cols,glow=None):
  c=Cv(32,32); A=0.78
  def rot(x,y): return ((x-16)*math.cos(A)-(y-16)*math.sin(A)+16,(x-16)*math.sin(A)+(y-16)*math.cos(A)+16)
  vane=lambda x,y: (lambda X,Y: ell(16,13,4.2,12)(X,Y) and not (X>16.5 and int(Y)%5==0 and Y<20) and not (X<15.5 and int(Y+2)%6==0 and Y<19))(*rot(x,y))
  c.L(vane,cols,'f',gain=1,bias=.35)
  c.L(lambda x,y: (lambda X,Y: abs(X-16)<0.7 and 3<Y<30)(*rot(x,y)),[cols[3]],'q',gain=0,rim=False,sel=False)
  c.finish(); return c.data()
out['pena-vento']=('Pena do vento','Raro',pena(G4('#a8e0f0')))
out['pena-fenix']=('Pena da fênix','Místico',pena(['#8a1a08','#e04010','#ff9a20','#ffe066']))
def livro(cover,deco):
  c=Cv(32,32)
  c.L(poly([(6,8),(25,6),(27,24),(8,27)]),cover,'cv',gain=.9,bias=.2)
  c.L(poly([(8,26),(27,23),(27,25),(9,28)]),['#c8b088','#f2dcb4'],'pg',gain=.3,rim=False)
  deco(c); c.finish(); return c.data()
out['grimorio']=('Grimório','Raro',livro(G4('#7a2a3a'),lambda c: c.L(ell(16.5,16,4,4),GO,'d',gain=.7,bias=.4)))
def stars(c):
  for x,y,big in ((16,15,1),(11,11,0),(21,21,0),(21,10,0)):
    pts=[(x,y),(x-1,y),(x+1,y),(x,y-1),(x,y+1)]+([(x-2,y),(x+2,y),(x,y-2),(x,y+2)] if big else [])
    c.P(pts,'#ffe066','cv'); c.P([(x,y)],'#ffffff','cv')
out['grimorio-estrelas']=('Grimório das estrelas','Místico',livro(G4('#2a2a7a'),stars))
def lanterna(glass,light):
  c=Cv(32,32)
  c.L(D(ell(16,5,3.5,3),ell(16,5,1.8,1.4)),ST,'hk',gain=.6)
  c.L(rect(9,8,22,10),G4('#4a4a5a'),'top',gain=.6)
  c.L(rect(10,10,21,24),glass,'gl',gain=.5,bias=.6)
  c.L(U(rect(10,10,11,24),rect(20,10,21,24)),G4('#4a4a5a'),'bars',gain=.4,rim=False)
  c.L(U(ell(15.5,18,3.2,4.4),poly([(13,17),(18,17),(15.5,11)])),light,'fl',gain=.7,bias=.5,sel=False)
  c.L(rect(8,24,23,27),G4('#4a4a5a'),'base',gain=.6); c.finish(); return c.data()
out['lanterna-sabedoria']=('Lanterna da sabedoria','Raro',lanterna(['#8a6a20','#e8c040','#ffe680','#fff8c8'],['#ff9a20','#ffd040','#fff0a0','#ffffff']))
out['lanterna-calma']=('Lanterna da calma','Épico',lanterna(['#2a6a7a','#5ac0d0','#a8f0f0','#e8ffff'],['#3a9ad0','#7ad0f0','#c8f4ff','#ffffff']))
out['ampulheta']=('Ampulheta','Raro',json.load(open('final/ampulheta.json')))
def olho():
  c=Cv(32,32)
  c.L(ell(16,16,13,8),['#c8b8d8','#e8e0f0','#ffffff','#ffffff'],'w',gain=.6,bias=.3)
  c.L(ell(16,16,6,6),G4('#8a3ae0'),'ir',gain=1,bias=.3)
  c.L(ell(16,16,2.6,3.6),['#141020'],'pu',gain=0,rim=False,sel=False); c.P([(14,13),(15,13),(14,14)],'#ffffff','pu')
  for a in range(0,360,45):
    x=16+math.cos(math.radians(a))*15; y=16+math.sin(math.radians(a))*11
    if 2<x<30 and 1<y<31: c.P([(int(x),int(y))],'#ffe066','rays')
  c.finish(); return c.data()
out['olho-oraculo']=('Olho do oráculo','Místico',olho())
def estrela():
  c=Cv(32,32)
  c.L(thick((16,1),(16,31),1.2),['#fff6c0'],'r1',gain=0,rim=False,sel=False); c.L(thick((1,16),(31,16),1.2),['#fff6c0'],'r2',gain=0,rim=False,sel=False)
  pts=[(16+math.cos(-math.pi/2+i*math.pi/4)*(11 if i%2==0 else 3.6),16+math.sin(-math.pi/2+i*math.pi/4)*(11 if i%2==0 else 3.6)) for i in range(8)]
  c.L(poly(pts),['#c89a20','#f5c838','#ffe680','#ffffff'],'st',gain=.9,bias=.5)
  c.finish(); return c.data()
out['estrela-polar']=('Estrela polar','Místico',estrela())
json.dump({k:{'nome':n,'rar':r,'d':d} for k,(n,r,d) in out.items()},open('ars/ars3.json','w'))
from sheet import sheet
sheet([v for k,v in out.items() if k.startswith(('anel','bracelete'))],'ars/s-aneis.png','Anéis e braceletes (5)')
sheet([v for k,v in out.items() if k.startswith(('amuleto','coracao','colar'))],'ars/s-colares.png','Colares (4)')
sheet([v for k,v in out.items() if k.startswith(('pena','grimorio','lanterna','ampulheta','olho','estrela'))],'ars/s-artefatos.png','Artefatos (9)')
