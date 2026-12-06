from art import *
def coroa():
  c=Cv(32,32)
  body=U(rect(4,11,27,22),poly([(4,16),(3,6),(9,12)]),poly([(9,14),(11,5),(14,11)]),poly([(13,12),(16,2),(19,12)]),poly([(18,11),(21,5),(23,14)]),poly([(23,12),(29,6),(28,16)]))
  c.L(body,GOLD,'g',gain=1.2)
  c.L(rect(4,21,27,23),GOLD[:5],'gb',gain=.6)
  c.P([(x,16) for x in range(5,27)],GOLD[4],'g'); c.P([(x,20) for x in range(5,27)],GOLD[1],'g')
  for gx,col in ((8,GEM),(15,GEM),(22,GEM)):
    c.L(ell(gx+1.5,18.5,2,1.8),col,'gm'+str(gx),gain=1.4); c.P([(gx+1,17)],'#ffffff','s')
  c.P([(3,6),(16,2),(29,6),(11,5),(21,5)],GOLD[5],'g')
  c.spec([(6,15),(7,15),(12,8),(16,5),(16,6)],'g')
  c.finish(); return c
def tunica():
  c=Cv(32,32)
  c.L(poly([(9,6),(23,6),(26,9),(25,28),(7,28),(6,9)]),PURP,'t',gain=1.1)
  c.L(U(poly([(6,9),(2,22),(6,23),(9,13)]),poly([(26,9),(30,22),(26,23),(23,13)])),PURP,'a',gain=1)
  c.L(U(ell(7.5,8.5,4,3),ell(24.5,8.5,4,3)),STEEL,'sh',gain=1.2)
  c.L(U(thick((16,6),(16,28),1.6),thick((12,6),(16,10),1.4),thick((20,6),(16,10),1.4),thick((7,27.5),(25,27.5),1.4)),GOLD,'gt',gain=.5,rim=False)
  c.L(rect(7,19,25,20),LEATH,'b',gain=.4,rim=False); c.L(rect(15,18,17,21),GOLD,'bk',gain=.8)
  for y in (12,15): c.P([(14,y),(18,y)],GOLD[3],'gt')
  c.L(U(rect(2,21,6,23),rect(26,21,30,23)),GOLD,'cf',gain=.6)
  c.P([(10,14),(11,22),(21,13),(22,24)],PURP[1],'t'); c.spec([(9,8),(10,9)],'t')
  c.finish(); return c
def botas():
  c=Cv(32,32)
  for ox,oy,z in ((11,2,'b2'),(3,6,'b1')):
    c.L(U(rect(ox+3,oy+4,ox+11,oy+19),ell(ox+12,oy+19.5,6,3.5),rect(ox+2,oy+18,ox+16,oy+22)),BOOT,z,gain=1.1)
    c.L(rect(ox+2,oy+3,ox+13,oy+6),BOOT[1:],z+'c',gain=.8)
    c.L(rect(ox+3,oy+11,ox+12,oy+12),LEATH,z+'s',gain=.3,rim=False)
    c.L(rect(ox+7,oy+10,ox+9,oy+13),STEEL,z+'k',gain=.8)
    c.P([(ox+x,oy+22) for x in range(2,18)]+[(ox+x,oy+23) for x in range(2,17)],'#3a1e10',z+'so')
    c.P([(ox+4,oy+8),(ox+4,oy+9),(ox+5,oy+15),(ox+13,oy+18)],BOOT[4],z)
  c.finish(); return c
def ampulheta():
  c=Cv(32,32)
  c.L(U(rect(6,3,25,6),rect(6,25,25,28)),WOOD,'w',gain=1)
  c.L(U(rect(7,7,9,24),rect(22,7,24,24)),GOLD,'p',gain=1.1)
  glass=U(poly([(10,7),(21,7),(21,9),(17,15),(17,16),(21,22),(21,24),(10,24),(10,22),(14,16),(14,15),(10,9)]))
  c.L(glass,GLASS,'gl',gain=.6)
  c.L(U(poly([(12,10),(19,10),(16,14),(15,14)]),poly([(15,17),(16,17),(16,20),(15,20)]),poly([(11,24),(20,24),(18,21),(13,21)])),SAND,'sd',gain=.9)
  c.P([(11,8),(11,9),(12,11),(11,22)],'#ffffff','s'); c.P([(x,4) for x in range(7,25,3)],GOLD[3],'w')
  c.finish(); return c
def gatoface():
  c=Cv(32,32)
  c.L(U(poly([(4,14),(6,3),(13,10)]),poly([(28,14),(26,3),(19,10)])),ORNG,'e',gain=1)
  c.P([(7,7),(7,8),(8,8),(8,9),(25,7),(25,8),(24,8),(24,9)],PINK[1],'ein')
  c.L(U(ell(16,18,13,10),rect(3,22,29,31)),ORNG,'h',gain=1)
  for x in (13,16,19): c.P([(x,9),(x,10),(x,11)],ORNG[1],'st')
  c.P([(3,16),(4,16),(3,19),(4,19),(28,16),(27,16),(28,19),(27,19)],ORNG[1],'st')
  c.L(ell(16,22,5,3.2),CREAM,'mz',gain=.6)
  for ex in (8,20):
    c.P([(ex+i,15+j) for i in range(4) for j in range(4)],'#2a1a14','ey'); c.P([(ex+1,16),(ex+2,16),(ex+1,17),(ex+2,17)],'#3fa060','ey'); c.P([(ex+1,15)],'#ffffff','ey'); c.P([(ex+2,18)],'#a8e8b8','ey')
  c.P([(15,20),(16,20),(17,20),(16,21)],PINK[0],'n'); c.P([(16,22),(15,23),(14,23),(17,23),(18,23)],'#5a2014','m')
  c.L(U(ell(9,30,4,2.5),ell(23,30,4,2.5)),CREAM,'pw',gain=.6)
  c.finish(); return c
def casa():
  c=Cv(32,32)
  c.L(rect(24,4,27,13),STONE,'ch',gain=.8); c.P([(25,1),(26,2),(25,3),(27,0)],'#c8c8d4','sm')
  c.L(rect(5,15,26,27),WALL,'w',gain=.8)
  c.L(poly([(1,16),(9,6),(23,6),(31,16)]),RED,'r',gain=1.1)
  for y in (9,12,15):
    c.P([(x,y) for x in range(1,31) if poly([(1,16),(9,6),(23,6),(31,16)])(x+.5,y+.5)],RED[1],'r')
    for x in range(3+(y%2)*2,31,4):
      if poly([(1,16),(9,6),(23,6),(31,16)])(x+.5,y-1): c.P([(x,y-1),(x,y-2)],RED[1],'r')
  c.L(rect(13,19,18,27),TIMB,'d',gain=.8); c.P([(17,23)],GOLD[4],'d')
  for wx in (7,21): c.L(rect(wx,18,wx+3,21),GLASS,'wi'+str(wx),gain=.6); c.P([(wx+2,y) for y in range(18,22)]+[(x,20) for x in range(wx,wx+4)],TIMB[2],'wi'+str(wx))
  c.L(rect(4,27,27,29),STONE,'st',gain=.7); c.P([(x,28) for x in range(6,27,4)],STONE[1],'st')
  c.finish(); return c
out={}
ims=[]
for n,f in [('coroa',coroa),('tunica',tunica),('botas',botas),('ampulheta',ampulheta),('gato',gatoface),('casa',casa)]:
  c=f(); out[n]=c.data(); ims.append(c.img(8))
json.dump(out,open('icons.json','w'))
S=Image.new('RGBA',(3*272,2*272),(20,16,32,255))
for i,im in enumerate(ims):
  from PIL import ImageDraw
  x,y=(i%3)*272,(i//3)*272; ImageDraw.Draw(S).rounded_rectangle((x+4,y+4,x+268,y+268),24,fill=(26,22,38,255)); S.paste(im,(x+8,y+8),im)
S.save('icons.png')
