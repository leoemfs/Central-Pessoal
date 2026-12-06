from art import *
def hero():
  c=Cv(64,64)
  # cajado e aljava atrás
  c.L(thick((11.5,62),(12,20),2.6),WOOD,'stf',gain=.6)
  c.L(U(ell(12,17,3.6,3.6),thick((9,14),(15,20),2)),WOOD,'stk',gain=1)
  c.P([(11,16),(12,15)],WOOD[4],'stk')
  c.L(poly([(17,22),(23,20),(26,37),(20,39)]),LEATH,'qv',gain=.9)
  for x,y in ((17,15),(20,13),(23,14)):
    c.L(thick((x+1,y+3),(x+2,y+9),1.2),WOOD,'ar'+str(x),gain=.3,rim=False)
    c.L(poly([(x,y),(x+3,y),(x+3,y+4),(x+1.5,y+5),(x,y+4)]),ramp('#e8e0d0',4),'fe'+str(x),gain=.8)
  # arco
  bow=lambda x,y: D(ell(47,37,10,23.5),ell(45.5,37,9,22))(x,y) and x>=47
  c.L(bow,WOOD,'bow',gain=.8)
  c.L(U(rect(54,35,57,39)),GOLD,'bg',gain=.8); c.P([(50,15),(51,15),(50,59),(51,59)],STEEL[3],'bow')
  c.P([(47,y) for y in range(14,61)],'#e8e2d4','str')
  # pernas e botas
  c.L(U(rect(24,47,30,55),rect(34,47,40,55)),NAVY,'pn',gain=.9)
  c.L(U(rect(23,52,31,60),ell(26,60.5,5.2,2.6),rect(33,52,41,60),ell(38,60.5,5.2,2.6)),BOOT,'bt',gain=1)
  c.L(U(rect(22,51,32,53),rect(32,51,42,53)),BOOT[1:],'cuff',gain=.6)
  c.P([(x,y) for x in range(24,30) for y in (56,)]+[(x,56) for x in range(35,41)],LEATH[1],'bt')
  c.P([(27,55),(28,55),(27,57),(28,57),(37,55),(38,55),(37,57),(38,57)],STEEL[2],'bt'); c.P([(27,56),(37,56)],STEEL[4],'bt')
  c.P([(x,62) for x in range(21,32)]+[(x,62) for x in range(33,44)],'#3a1e10','sole')
  # túnica
  c.L(U(poly([(21,33),(43,33),(42,46),(22,46)]),poly([(22,45),(42,45),(44,51),(20,51)])),PURP,'t',gain=1.1)
  c.L(U(poly([(20,34),(24,36),(17,43),(12,40)]),poly([(44,34),(40,36),(47,43),(52,40)])),PURP,'a',gain=1)
  c.L(U(ell(20.5,34.5,4.5,3.2),ell(43.5,34.5,4.5,3.2)),PURP[:5],'pd',gain=1.2)
  c.L(U(thick((16.5,36.8),(24.5,36.5),1.2),thick((39.5,36.5),(47.5,36.8),1.2)),GOLD,'pdg',gain=.4,rim=False)
  c.L(thick((32,34),(32,51),1.7),GOLD,'pl',gain=.5,rim=False)
  c.L(U(thick((27,33),(32,38),1.4),thick((37,33),(32,38),1.4)),GOLD,'col',gain=.5,rim=False)
  for y in (39,42): c.L(U(thick((28,y),(31,y),1.3),thick((33,y),(36,y),1.3)),GOLD,'fr'+str(y),gain=.3,rim=False)
  c.L(thick((20.5,50.5),(43.5,50.5),1.3),GOLD,'hem',gain=.3,rim=False)
  c.L(rect(22,45,42,46),LEATH,'belt',gain=.4,rim=False); c.L(rect(30,44,34,47),GOLD,'bk',gain=.9)
  c.L(U(thick((13,39),(15.5,42.5),2.2),thick((51,39),(48.5,42.5),2.2)),GOLD,'cf',gain=.4,rim=False)
  c.P([(25,40),(25,41),(26,43),(39,40),(39,41),(38,43),(24,48),(40,48)],PURP[1],'t'); c.spec([(23,36),(24,37),(42,36)],'t')
  # mãos
  c.L(U(ell(12.5,42,3.2,3),ell(50.5,42,3.2,3)),SKIN,'hd',gain=.8)
  # cabeça
  c.L(rect(29,30,35,34),SKIN,'nk',gain=.4,bias=-.8)
  c.L(U(ell(21.2,22.5,1.8,2.6),ell(42.8,22.5,1.8,2.6)),SKIN,'ear',gain=.6)
  head=U(D(ell(32,20,10.5,10.5),rect(0,22,64,64)),poly([(21.5,20),(42.5,20),(42,26),(38,30.5),(34,32),(30,32),(26,30.5),(22,26)]))
  c.L(head,SKIN,'s',gain=.25,bias=.3)
  for x in range(40,43):
    for y in range(23,30):
      if head(x+.5,y+.5) and c.m[y][x]=='s': c.g[y][x]=SKIN[2]
  # olhos
  for ex,side in ((25,-1),(35,1)):
    c.P([(ex+i,19) for i in range(-1 if side<0 else 0,5 if side>0 else 4)],'#1c1018','e')
    c.P([(ex+i,20+j) for i in range(3) for j in range(3)],'#2a160e','e'); c.P([(ex+i,22) for i in range(3)],'#5a3418','e')
    c.P([(ex,20)],'#ffffff','e'); c.P([(ex+3,20),(ex+3,21)] if side<0 else [(ex-1,20),(ex-1,21)],'#f4ece0','e')
  c.P([(24,17),(25,16),(26,16),(27,16),(28,17),(25,17),(26,17)],'#1c1018','br'); c.P([(40,17),(39,16),(38,16),(37,16),(36,17),(39,17),(38,17)],'#1c1018','br')
  c.P([(32,23),(32,24),(31,25)],SKIN[2],'s'); c.P([(29,28),(30,28),(31,28),(32,28),(33,28),(34,27)],'#7a3020','m')
  # cabelo
  spikes=U(poly([(21,22),(18,13),(24,15)]),poly([(22,14),(23,7),(28,11)]),poly([(27,10),(31,5),(34,10)]),poly([(33,9),(39,6),(38,12)]),poly([(37,12),(44,10),(42,18)]),poly([(41,17),(46,16),(43,24)]))
  cap=D(U(ell(32,15,11.5,8),spikes),poly([(22,20),(24,16),(27,18),(30,15),(33,18),(36,15),(39,18),(42,16),(42,30),(22,30)]))
  c.L(U(cap,poly([(20.5,16),(23,17),(22.5,26),(20.5,24)]),poly([(43.5,16),(41,17),(41.5,26),(43.5,24)])),HAIR,'h',gain=1)
  c.P([(25,12),(26,11),(30,9),(29,10),(35,10)],HAIR[4],'h')
  # coroa
  cr=U(rect(22,7,42,12),poly([(22,8),(21,0),(26,5)]),poly([(26,6),(28,1),(30,6)]),poly([(29,6),(32,-2),(35,6)]),poly([(34,6),(36,1),(38,6)]),poly([(38,5),(43,0),(42,8)]))
  c.L(cr,GOLD,'cr',gain=1.2)
  c.P([(x,8) for x in range(23,42)],GOLD[4],'cr'); c.P([(x,12) for x in range(22,43)],GOLD[1],'cr')
  for gx in (25,31,37): c.P([(gx,9),(gx+1,9),(gx,10),(gx+1,10)],GEM[2],'gm'); c.P([(gx,9)],'#ffffff','gm'); c.P([(gx+1,10)],GEM[1],'gm')
  c.P([(32,1),(32,2)],GOLD[5],'cr'); c.P([(31,4),(32,4),(32,5),(31,5)],GEM[3],'gm')
  for y in range(13,15):
    for x in range(22,43):
      if c.m[y][x]=='s': c.g[y][x]=SKIN[2]
  c.finish(); return c
def cat():
  c=Cv(40,34)
  c.L(U(thick((9,24),(4,14),5),thick((4,14),(7,7),4.5)),ORNG,'tl',gain=1)
  for y in (11,15,19): c.P([(3,y),(4,y),(5,y),(6,y)],ORNG[1],'tl')
  c.L(U(rect(12,25,16,31),rect(27,25,31,31)),ORNG[:5],'lgf',gain=.6)
  c.L(ell(22,22,13,8.5),ORNG,'b',gain=1)
  for x in (26,30,34): c.P([(x,15),(x,16),(x+1,17)],ORNG[1],'b')
  c.L(ell(19,24,7,5),CREAM,'ch',gain=.6)
  c.L(U(rect(15,27,19,32),rect(24,27,28,32)),ORNG,'lg',gain=.6)
  c.L(U(ell(17,32,3,1.8),ell(26,32,3,1.8),ell(14,30.5,2.6,1.5),ell(29,30.5,2.6,1.5)),CREAM,'pw',gain=.6)
  c.L(U(poly([(9,10),(10,1),(15,6)]),poly([(28,10),(27,1),(22,6)])),ORNG,'ear',gain=1)
  c.P([(11,4),(11,5),(12,6),(26,4),(26,5),(25,6)],PINK[1],'ein')
  c.L(ell(18.5,12.5,11.5,8.5),ORNG,'hd',gain=.7)
  for x in (16,19,22): c.P([(x,5),(x,6)],ORNG[1],'hd')
  c.L(ell(18.5,16.5,4.2,2.6),CREAM,'mz',gain=.4)
  for ex in (11,23):
    c.P([(ex+i,10+j) for i in range(3) for j in range(4)],'#1c1018','ey'); c.P([(ex,10),(ex+1,10),(ex,11)],'#ffffff','ey'); c.P([(ex+2,13)],'#7a5a3a','ey')
  c.P([(18,14),(19,14),(18,15),(19,15)],PINK[0],'n'); c.P([(18,16),(19,16),(17,17),(16,17),(20,17),(21,17)],'#5a2014','m')
  c.P([(9,15),(10,15),(27,15),(28,15)],PINK[2],'bl')
  c.finish(); return c
h=hero(); k=cat()
json.dump({'hero':h.data(),'cat':k.data()},open('hero.json','w'))
from PIL import Image
a=h.img(6); b=k.img(6); S=Image.new('RGBA',(a.width+b.width+30,a.height+20),(60,120,70,255)); S.paste(a,(10,10),a); S.paste(b,(a.width+20,a.height-b.height+10),b); S.save('hero.png')
