from quad import *
import json,sys,math,random; sys.path.insert(0,'../ref')
from sheet import sheet
def bigeyes(c,xs,y,iris='#7a4210'): eyes(c,y=y,xs=xs,iris=iris)
def mouth(c,x,y): c.P([(x-2,y),(x-1,y+1),(x,y),(x+1,y),(x+2,y+1),(x+3,y)],'#3a2028','m')
# ---- coelho (sentado, orelhas longas)
def coelho(fc,cr='#fff4f0',inner='#f59aa8'):
  f=G4(fc,dark=.7); c=Cv(36,38); C=G4(cr)
  c.L(ell(7,29,3.4,3.2),C,'tail',gain=.5,bias=.4)
  c.L(ell(15,29,10,7.5),f,'body',gain=.9,bias=.3)
  c.L(U(ell(10,35,4,2),ell(21,35.5,3.4,1.8)),f,'feet',gain=.5,bias=.3)
  c.L(U(ell(14,8,2.8,7.5),ell(23,7,2.8,7.5)),f,'ears',gain=.8,bias=.3)
  c.L(U(ell(14,9,1.2,5),ell(23,8,1.2,5)),G4(inner),'ein',gain=.3,bias=.3,rim=False,sel=False)
  c.L(ell(19,19,10,8),f,'head',gain=.8,bias=.3)
  c.L(ell(19,23,4.5,2.8),C,'mz',gain=.3,bias=.3,rim=False,sel=False)
  c.L(ell(20,29,4.5,4),C,'belly',gain=.3,bias=.3,rim=False,sel=False)
  bigeyes(c,(12,22),17); c.P([(18,22),(19,22)],'#f07090','n'); mouth(c,18,23)
  c.finish(); return c.data()
# ---- coruja
def coruja(fc,face='#f2dcb4',iris='#f5b027'):
  f=G4(fc,dark=.7); c=Cv(34,36); FC=G4(face)
  c.L(U(ell(17,21,12,13),poly([(6,10),(9,3),(13,9)]),poly([(28,10),(25,3),(21,9)])),f,'body',gain=.9,bias=.3)
  c.L(U(ell(8,23,4,8),ell(26,23,4,8)),G4(fc,dark=.85),'wing',gain=.6,bias=.2)
  c.L(U(ell(12,14,5.5,5.5),ell(22,14,5.5,5.5)),FC,'face',gain=.3,bias=.4,rim=False)
  c.L(ell(17,27,6,6),FC,'belly',gain=.3,bias=.3,rim=False,sel=False)
  for x,y in ((15,25),(19,25),(17,28),(14,29),(20,29)): c.P([(x,y),(x+1,y)],G4(face)[1],'belly')
  for ex in (12,22):
    c.L(ell(ex,14,3.4,3.4),['#24122c'],'e%d'%ex,gain=0,rim=False,sel=False); c.L(ell(ex,14.3,2.2,2.2),G4(iris),'i%d'%ex,gain=.4,bias=.4,rim=False,sel=False)
    c.P([(ex,14),(ex+1,14),(ex,15),(ex+1,15)],'#24122c','p'); c.P([(ex-1,13)],'#ffffff','p')
  c.L(poly([(15.5,17),(18.5,17),(17,20.5)]),G4('#f5b027'),'beak',gain=.5,bias=.3)
  c.L(U(ell(13,34,2.4,1.4),ell(21,34,2.4,1.4)),G4('#f5b027'),'feet',gain=.4,bias=.3)
  c.finish(); return c.data()
# ---- beija-flor
def beija(fc,belly='#e8f8f0',throat='#e03a6a'):
  f=G4(fc,dark=.7); c=Cv(40,30)
  c.L(poly([(3,10),(14,15),(12,19),(2,16)]),G4(fc,dark=.85),'wingb',gain=.6,bias=.3)
  c.L(poly([(10,26),(17,20),(19,22),(14,29)]),G4(fc,dark=.85),'tail',gain=.6,bias=.3)
  c.L(ell(19,18,8.5,6),f,'body',gain=.9,bias=.3)
  c.L(ell(19,21,5.5,3),G4(belly),'belly',gain=.3,bias=.3,rim=False,sel=False)
  c.L(ell(26,12,6,5.5),f,'head',gain=.8,bias=.3)
  c.L(ell(27,16.5,3.2,1.8),G4(throat),'thr',gain=.5,bias=.3,rim=False,sel=False)
  c.L(thick((31,12),(39,13),1.2),['#24122c'],'beak',gain=0,rim=False)
  c.L(U(ell(13,8,3.6,7),poly([(11,2),(7,0),(9,6)])),['#4a6a8a','#8ab8d8','#c8e8ff','#f4fcff'],'wing',gain=.7,bias=.4)
  bigeyes(c,(26,),10)
  c.finish(); return c.data()
# ---- esquilo
def esquilo(fc,cr='#fff0d8'):
  f=G4(fc,dark=.72); c=Cv(38,36); C=G4(cr)
  c.L(U(ell(9,15,6.5,10),ell(6,6,4.5,4.5),thick((14,27),(10,20),5)),f,'tail',gain=.9,bias=.25)
  c.L(lambda x,y: ell(9,15,6.5,10)(x,y) and x<7,G4(fc,dark=.85)[1:],'tailin',gain=.2,rim=False,sel=False)
  c.L(ell(21,26,8,7.5),f,'body',gain=.9,bias=.3)
  c.L(ell(23,28,4,4.5),C,'belly',gain=.3,bias=.3,rim=False,sel=False)
  c.L(U(ell(17,34,3.4,1.8),ell(26,34,3.4,1.8)),f,'feet',gain=.5,bias=.3)
  c.L(U(poly([(17,10),(18,3),(22,8)]),poly([(31,10),(31,3),(27,8)])),f,'ears',gain=.8,bias=.3)
  c.L(ell(24,15,8.5,7),f,'head',gain=.8,bias=.3)
  c.L(ell(24,19,4,2.6),C,'mz',gain=.3,bias=.3,rim=False,sel=False)
  c.L(ell(24,27,2.4,2.2),G4('#9a5a28'),'nut',gain=.6,bias=.3)
  bigeyes(c,(18,26),13); c.P([(23,18),(24,18)],'#3a2028','n'); mouth(c,23,19)
  c.finish(); return c.data()
# ---- tartaruga
def tartaruga(shell,skin):
  c=Cv(42,30); S=G4(shell,dark=.7); K=G4(skin,dark=.7)
  c.L(U(ell(10,26,3.4,2.6),ell(28,26,3.4,2.6),ell(5,21,2.6,1.6)),K,'legs',gain=.5,bias=.3)
  c.L(ell(33,15,7,6),K,'head',gain=.8,bias=.3)
  c.L(lambda x,y: ell(18,20,13,11)(x,y) and y<=23,S,'shell',gain=1,bias=.3)
  c.L(rect(5,22,31,24),G4(skin,dark=.85),'rim',gain=.3,rim=False)
  for x,y in ((13,13),(21,13),(17,18),(9,18),(25,18)): c.L(ell(x,y,3,2.4),[S[0],S[1],S[2],S[3]][::-1][1:],'hx%d%d'%(x,y),gain=.3,bias=.3,rim=False)
  bigeyes(c,(32,),12); c.P([(35,17),(36,17),(37,16)],'#3a2028','m')
  c.finish(); return c.data()
# ---- sapinho
def sapo(fc,belly='#f0f0b0'):
  f=G4(fc,dark=.7); c=Cv(38,30); B=G4(belly)
  c.L(U(ell(8,25,5,3.5),ell(30,25,5,3.5)),f,'legs',gain=.6,bias=.3)
  c.L(ell(19,19,13,9),f,'body',gain=.9,bias=.3)
  c.L(ell(19,23,8,4.5),B,'belly',gain=.3,bias=.3,rim=False,sel=False)
  c.L(U(ell(12,9,5,5),ell(26,9,5,5)),f,'eyeb',gain=.8,bias=.3)
  for ex in (12,26):
    c.L(ell(ex,9,3.3,3.3),['#ffffff','#ffffff'],'ew%d'%ex,gain=0,rim=False,sel=False); c.L(ell(ex,9.5,2.2,2.4),['#24122c'],'ep%d'%ex,gain=0,rim=False,sel=False); c.P([(ex-1,8)],'#ffffff','eh')
  c.P([(x,17+abs(x-19)//4) for x in range(13,26)],'#3a2028','m')
  c.P([(15,13),(23,13),(10,19),(28,19)],f[0],'body'); c.P([(16,18),(22,18)],'#f59aa8','bl')
  c.finish(); return c.data()
# ---- golem
def golem(st,glow):
  c=Cv(38,38); S=G4(st,dark=.65); Gl=G4(glow)
  c.L(U(ell(9,22,5,8),ell(29,22,5,8)),S,'arms',gain=.8,bias=.25)
  c.L(U(rect(12,28,17,35),rect(21,28,26,35)),S,'legs',gain=.7,bias=.25)
  c.L(poly([(10,14),(28,14),(30,30),(8,30)]),S,'body',gain=1,bias=.25)
  c.L(poly([(11,3),(27,3),(29,15),(9,15)]),S,'head',gain=.9,bias=.3)
  for x,y in ((14,7),(23,7)): c.L(rect(x,y,x+2,y+2),Gl,'e%d'%x,gain=.3,bias=.5,rim=False,sel=False)
  c.L(poly([(17,19),(21,19),(22,23),(19,26),(16,23)]),Gl,'core',gain=.6,bias=.5,sel=False)
  for (a,b) in (((12,18),(15,24)),((25,17),(23,22)),((14,5),(13,10))): c.L(thick(a,b,1),[S[0]],'cr%d'%a[0],gain=0,rim=False,sel=False)
  c.P([(15,11),(16,12),(17,12),(18,12),(19,12),(20,12),(21,12),(22,11)],S[0],'head')
  c.finish(); return c.data()
# ---- fênix filhote
def fenix(cols,crest):
  c=Cv(38,36); F=cols
  c.L(U(poly([(8,24),(2,33),(10,29),(9,35),(15,29)]),poly([(13,27),(12,35),(18,30)])),[F[0],F[1],F[2],crest[2]],'tail',gain=.7,bias=.3)
  c.L(ell(19,22,10,9),F,'body',gain=.9,bias=.3)
  c.L(poly([(12,19),(4,12),(6,20),(2,22),(11,25)]),[F[0],F[1],F[2],crest[3]],'wing',gain=.7,bias=.3)
  c.L(U(poly([(18,8),(16,0),(20,5)]),poly([(21,7),(23,0),(24,6)]),poly([(24,8),(29,3),(27,9)])),crest,'crest',gain=.7,bias=.4)
  c.L(ell(23,14,7.5,6.5),F,'head',gain=.8,bias=.35)
  c.L(ell(21,25,5,4.5),[F[2],F[3],F[3],'#ffffff'],'belly',gain=.3,bias=.4,rim=False,sel=False)
  c.L(poly([(29,14),(34,15.5),(29,17)]),G4('#f5b027'),'beak',gain=.4,bias=.3)
  bigeyes(c,(20,),12); c.P([(25,13),(26,13),(25,14),(26,14)],'#24122c','e2'); c.P([(25,13)],'#ffffff','e2')
  c.L(U(ell(17,31,1.6,1.4),ell(22,31,1.6,1.4)),G4('#f5b027'),'feet',gain=.4,bias=.3)
  c.finish(); return c.data()
FR=['#8a1a08','#e04010','#ff9a20','#ffe066']; FB=['#1a2a8a','#2a6ae0','#60c0ff','#c0f0ff']
P={
'coelho':('Coelho',{'Branco':coelho('#f4f0f4'),'Cinza':coelho('#9a9aaa',cr='#e8e8f0'),'Marrom':coelho('#9a6a44',cr='#f2dcc0')}),
'coruja':('Coruja',{'Parda':coruja('#8c5a34'),'Das neves':coruja('#e8eef4',face='#ffffff',iris='#f5c838'),'Da noite':coruja('#3a3460',face='#8a84b0',iris='#60e0ff')}),
'beija':('Beija-flor',{'Esmeralda':beija('#2aa860'),'Safira':beija('#2a6ae0',throat='#60e0ff'),'Ametista':beija('#8a3ae0',throat='#ff60c0')}),
'esquilo':('Esquilo',{'Ruivo':esquilo('#d0641c'),'Cinza':esquilo('#8a8a9a',cr='#f0f0f4'),'Dourado':esquilo('#e8a830',cr='#fff4c8')}),
'tartaruga':('Tartaruga',{'Da mata':tartaruga('#4a8a3a','#8ac060'),'Do mar':tartaruga('#2a7a9a','#7ac0b0'),'Da areia':tartaruga('#c89a50','#e0c890')}),
'sapo':('Sapinho do pântano',{'Verde':sapo('#4aa83a'),'Azul-veneno':sapo('#2a6ae0',belly='#a8e8ff'),'Dourado':sapo('#e8b020',belly='#fff4b0')}),
'golem':('Golem de pedra',{'Pedra':golem('#8a8a96','#60e0ff'),'Lava':golem('#4a3434','#ff8a20'),'Cristal':golem('#7ab0d0','#ff80e0')}),
'fenix':('Fênix filhote',{'Chama':fenix(FR,FR),'Chama azul':fenix(FB,FB)}),
}
json.dump({k:{'nome':n,'pel':v} for k,(n,v) in P.items()},open('p_small.json','w'))
for k,(n,v) in P.items(): sheet([(p,'',d) for p,d in v.items()],f's-{k}.png',f'{n}: pelagens ({len(v)})',z=4,cols=3,cell=200)
