import json
from pp import *
from PIL import Image
W,H=84,104
R=dict(
 skin=['#6e3f22','#9a5f36','#c4844f','#dca06a','#ecbd8a','#f7d8b0'],
 hair=['#0b0a10','#16141f','#22202e','#33303f','#4a4659'],
 purple=['#22093f','#3a0f6b','#5317a0','#6d28c9','#8b4fe0','#a97ff0'],
 gold=['#5e3a06','#94600f','#c98f1e','#f0bd3a','#fde07a','#fff6c8'],
 navy=['#0d0f22','#171a36','#22284d','#303a66','#46527f'],
 boot=['#2a1408','#4a2610','#6e3a1a','#925327','#b06c38','#c98a55'],
 belt=['#1f0f06','#3b1f0e','#5c3317','#7a4a24'],
 wood=['#2b1608','#4e2c12','#74441e','#96602d','#b67d41'],
 gem=['#0b3d6e','#1565c0','#3b9cf0','#9fd4ff','#ffffff'],
 white=['#6b7280','#9ca3af','#d1d5db','#f3f4f6','#ffffff'],
 iron=['#1b2433','#334155','#4b5d78','#7487a3','#a3b3c9','#dbe4f0'],
 cloth=['#6b6458','#948b7c','#bdb3a1','#ddd5c4','#f4efe4'],
 robe=['#160b3d','#24136a','#36209a','#4a32c4','#6b55e0','#9886f0'],
 red=['#5c0f14','#8f1a22','#c42a33','#e5545b'],
)
LINE0={'s':'#5a2e16','h':'#05040a','t':'#1a0533','a':'#1a0533','g':'#4a2c04','p':'#080914','f':'#1a0b04','b':'#140a04','w':'#1e0f05','gm':'#0a2a4d','e':'#120806','c':'#3e3a32','i':'#111827','r':'#0c0528','cr':'#4a2c04'}
OUT='#0a0610'
class _L(dict):
  def __contains__(s,k): return True
  def get(s,k,d=None): return '#0a0610'
LINE=_L()
def outline2(c):
  g=[r[:] for r in c.g]
  for y in range(c.h):
    for x in range(c.w):
      if c.g[y][x] is None:
        nb=[c.m[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1)) if 0<=x+dx<c.w and 0<=y+dy<c.h and c.g[y+dy][x+dx]]
        if nb: g[y][x]=OUT
      else:
        a=c.m[y][x]
        for dx,dy in((0,-1),(-1,0)):
          X,Y=x+dx,y+dy
          if 0<=X and 0<=Y and c.m[Y][X] and c.m[Y][X]!=a and a in LINE and c.m[Y][X].split('_')[0]!=a.split('_')[0]:
            if c.z.get(a,0)>c.z.get(c.m[Y][X],0) and not (a in ('e','m','br','g','g3','gm','pdg') or c.m[Y][X] in ('e','m','br')): g[Y][X]=OUT
  c.g=g
class Cz(Cv):
  def __init__(s,*a):
    super().__init__(*a); s.z={}; s.n=0
  def L(s,f,ramp,mat,**k):
    s.n+=1; s.z[mat]=s.n; k.setdefault('gain',1.1); s.layer(f,ramp,mat,**k)
CX=42
head=U(D(ell(CX,30,15.5,15),rect(0,33,99,99)),poly([(26.5,30),(57.5,30),(57,38),(52,44),(46,46.5),(38,46.5),(32,44),(27,38)]))
torso=poly([(27,50),(57,50),(55,73),(29,73)])
armL=poly([(24,50),(31,51),(26,70),(18,68)]); armR=poly([(60,50),(53,51),(58,70),(66,68)])
handL=poly([(17,68),(26,69),(26,75),(23,77),(18,76)]); handR=poly([(67,68),(58,69),(58,75),(61,77),(66,76)])
legL=rect(31,72,39,90); legR=rect(45,72,53,90)
def bootshape(x0): return U(rect(x0,85,x0+9,95),ell(x0+4.5,96,6.2,3.4))
def base_body(c,pants='navy'):
  c.L(U(legL,legR),R[pants],'p',r=10)
  c.L(U(bootshape(30),bootshape(44)),R['boot'],'f',r=8)
  for x0 in (30,44):
    c.px([(x,y) for x in range(x0-1,x0+11) for y in (85,86)],R['boot'][4],'f'); c.px([(x,87) for x in range(x0-1,x0+11)],R['boot'][1],'f')
    c.px([(x,91) for x in range(x0,x0+10)],R['belt'][1],'f'); c.px([(x0+6,90),(x0+7,90),(x0+6,91),(x0+7,91),(x0+6,92),(x0+7,92)],R['iron'][4],'f')
    c.px([(x0+6,91)],R['iron'][2],'f')
def head_face(c,hair=True,crownless=True):
  c.L(rect(38,42,46,49),R['skin'],'s',r=5,bias=-.9)
  c.L(U(ell(26.5,31,2.6,4),ell(57.5,31,2.6,4)),R['skin'],'s',r=4,gain=0.5)
  c.L(head,R['skin'],'s',r=13,gain=0.5)
  # olhos grandes
  for ex in (32,46):
    c.px([(ex+i,25) for i in range(-1,6)],'#0a0610','e'); c.px([(ex+i,26) for i in range(0,5)],'#0a0610','e')
    for j in range(3):
      for i in range(1,4): c.px([(ex+i,27+j)],['#1a0c05','#3a200e','#55311a'][j],'e')
    c.px([(ex,27),(ex,28),(ex+4,27),(ex+4,28)],'#efe6d8','e'); c.px([(ex+1,27)],'#ffffff','e')
    c.px([(ex+i,30) for i in range(0,5)],R['skin'][2],'s')
  c.px([(29,21),(30,21),(31,21),(32,21),(33,22),(34,22),(35,22),(36,23),(30,22),(31,22),(32,22),(33,23),(34,23),(35,23)],'#0a0610','br')
  c.px([(55,21),(54,21),(53,21),(52,21),(51,22),(50,22),(49,22),(48,23),(54,22),(53,22),(52,22),(51,23),(50,23),(49,23)],'#0a0610','br')
  c.px([(43,29),(43,30),(43,31),(43,32),(42,33),(43,33),(41,34),(42,34),(43,34)],R['skin'][1],'s'); c.px([(40,34)],R['skin'][2],'s')
  c.px([(38,38),(39,38),(40,38),(41,38),(42,38),(43,38),(44,38),(45,37)],'#4a1f14','m'); c.px([(39,39),(40,39),(41,39),(42,39),(43,39)],R['skin'][2],'m')
  for y in range(34,46): 
    for x in range(52,58):
      if head(x+.5,y+.5) and c.m[y+c.oy][x]=='s': c.g[y+c.oy][x]=R['skin'][1]
  c.px([(x,44) for x in range(37,48)]+[(x,45) for x in range(38,47)],R['skin'][2],'s')
  if hair:
    spikes=U(poly([(26,24),(21,12),(30,16)]),poly([(28,15),(28,3),(36,11)]),poly([(34,11),(39,0),(43,10)]),poly([(41,10),(50,1),(49,12)]),poly([(47,12),(58,5),(54,17)]),poly([(53,16),(62,13),(57,25)]))
    cap=D(U(ell(CX,22,16.5,11.5),spikes),poly([(27,24),(30,19),(34,23),(38,18),(42,22),(46,18),(50,23),(54,19),(57,24),(58,40),(26,40)]))
    c.L(U(cap,poly([(25,20),(30,22),(28,37),(25,33)]),poly([(59,20),(54,22),(56,37),(59,33)])),R['hair'],'h',r=14)
    c.px([(33,13),(34,12),(38,10),(39,9),(45,10),(31,16)],R['hair'][4],'h')
  shade_under(c,('h','hm','cr','hat','hb'),2)
def shade_under(c,mats,n):
  for y in range(c.h-1,0,-1):
    for x in range(c.w):
      if c.m[y][x] in ('s',) and c.g[y][x] in R['skin']:
        if any(y-d>=0 and c.m[y-d][x] in mats for d in range(1,n+1)):
          c.g[y][x]=R['skin'][max(0,R['skin'].index(c.g[y][x])-2)]
def royal(c):
  base_body(c)
  c.L(poly([(22,40),(29,38),(33,60),(27,62)]),R['wood'],'qv',r=10)
  for x,y in [(23,36),(26,34),(29,35)]: c.L(poly([(x,y),(x+3,y-1),(x+4,y+4),(x+1,y+5)]),R['white'][1:],'fe',r=3)
  # túnica real
  c.L(U(torso,poly([(29,72),(55,72),(57,80),(27,80)])),R['purple'],'t',r=14)
  c.L(U(armL,armR),R['purple'],'a',r=10)
  c.L(U(ell(27,53,7,5),ell(57,53,7,5)),R['iron'],'pd',r=7)
  c.L(U(thick((21,56),(32,54),1.6),thick((52,54),(63,56),1.6)),R['gold'],'pdg',r=6,rim=False)
  c.L(thick((32,51),(52,71),2.4),R['belt'],'strap',r=10,rim=False)
  # acabamentos dourados
  c.L(U(thick((42,50),(42,80),2.2),thick((29,79),(55,79),2),thick((36,50),(42,58),2),thick((48,50),(42,58),2)),R['gold'],'g',r=18,rim=False)
  for y in (59,64,69): c.px([(39,y),(40,y),(45,y),(44,y)],R['gold'][4],'g'); c.px([(39,y+1),(45,y+1)],R['gold'][1],'g')
  c.L(U(thick((21,64),(24,65),3),thick((60,65),(63,64),3)),R['gold'],'g2',r=6,rim=False)
  c.L(rect(29,71,55,74),R['belt'],'b',r=10,rim=False); c.L(rect(39,70,45,75),R['gold'],'g3',r=4)
  c.px([(41,72),(42,72),(43,72),(41,73),(43,73)],R['belt'][1],'g3')
  for x,y in [(33,60),(34,64),(50,60),(51,65),(31,76),(53,76)]: c.px([(x,y),(x,y+1),(x+1,y+2)],R['purple'][1],'t')
  for x,y in [(32,59),(49,59)]: c.px([(x,y),(x,y+1)],R['purple'][5],'t')
  # arco na mão esquerda (atrás)
  c.L(D(ell(66,64,8,27),ell(68.5,64,7,25)),R['wood'],'w',r=14,rim=False)
  c.L(U(rect(58,61,61,66),rect(58,62,61,63)),R['gold'],'wg',r=3)
  c.px([(64,y) for y in range(38,91)],'#ece4d4','str')
  c.L(U(handL,handR),R['skin'],'hd',r=4)
  head_face(c)
  # coroa
  cr=U(rect(28,13,56,19),poly([(27,15),(27,2),(34,10)]),poly([(33,12),(36,3),(39,9)]),poly([(37,11),(42,-3),(47,11)]),poly([(45,9),(48,3),(51,12)]),poly([(50,10),(57,2),(57,15)]))
  c.L(cr,R['gold'],'cr',r=10); shade_under(c,('cr',),2)
  c.px([(x,14) for x in range(29,56)],R['gold'][4],'cr'); c.px([(x,19) for x in range(28,57)],R['gold'][1],'cr')
  for gx in (32,41,50):
    c.px([(gx+i,15+j) for i in range(3) for j in range(3)],R['gem'][2],'gm'); c.px([(gx,15),(gx+1,15)],R['gem'][3],'gm'); c.px([(gx,15)],R['gem'][4],'gm'); c.px([(gx+2,17),(gx+1,17)],R['gem'][1],'gm')
  c.px([(41,2),(42,1),(42,2)],R['gold'][5],'cr'); c.px([(41,6),(42,6),(41,7),(42,7)],R['red'][2],'gm'); c.px([(41,6)],'#ffb3b8','gm')
def guerreiro(c):
  base_body(c)
  c.L(U(torso,poly([(29,72),(55,72),(56,79),(28,79)])),R['iron'],'i',r=14)
  for y in range(52,79):
    for x in range(27,58):
      yy=y+c.oy
      if c.m[yy][x]=='i' and (x+y)%2==0: 
        v=c.g[yy][x]; c.g[yy][x]=R['iron'][max(0,R['iron'].index(v)-1)] if v in R['iron'] else v
  c.L(U(armL,armR),R['iron'][:5],'a',r=10)
  c.L(U(ell(26,53,7,5.5),ell(58,53,7,5.5)),R['iron'],'sh',r=7)
  c.L(rect(29,71,55,74),R['belt'],'b',r=10,rim=False); c.L(rect(39,70,45,75),R['gold'],'g3',r=4)
  c.L(U(bootshape(30),bootshape(44)),R['iron'],'f2',r=8)
  c.L(poly([(60,70),(64,70),(64,30),(62,25),(60,30)]),R['white'],'sw',r=14); c.px([(62,y) for y in range(30,69)],R['white'][1],'sw')
  c.L(rect(56,70,68,72),R['gold'],'gd',r=6); c.L(rect(61,73,63,79),R['belt'],'gr',r=3)
  c.L(U(handL,handR),R['skin'],'hd',r=4); head_face(c,hair=False)
  helm=D(U(ell(CX,24,17.5,15),rect(24,24,30,42),rect(54,24,60,42)),U(rect(31,25,53,46),ell(CX,35,11,10)))
  c.L(helm,R['iron'],'hm',r=16); shade_under(c,('hm',),2); c.L(rect(40,10,44,25),R['iron'][3:],'hm2',r=4,rim=False); c.L(rect(29,23,55,25),R['iron'][1:5],'hm3',r=10,rim=False)
  c.L(poly([(40,10),(44,10),(46,0),(41,3)]),R['red'],'plume',r=5)
def mago(c):
  base_body(c)
  c.L(U(torso,poly([(29,70),(55,70),(61,96),(23,96)])),R['robe'],'r',r=16)
  c.L(U(thick((27,52),(21,69),11),thick((57,52),(63,69),11)),R['robe'],'a',r=10)
  c.L(U(thick((42,50),(42,96),2.4),thick((23,95),(61,95),2.2),thick((29,51),(55,51),2)),R['gold'],'g',r=20,rim=False)
  for x,y in [(33,80),(51,84),(30,90),(48,64)]: c.px([(x,y),(x-1,y+1),(x,y+1),(x+1,y+1),(x,y+2)],R['gold'][4],'g')
  c.L(thick((63,99),(66,26),3),R['wood'],'w',r=16,rim=False)
  c.L(poly([(66,12),(71,20),(66,29),(61,20)]),R['gem'],'gm',r=6); c.px([(65,16),(65,17),(66,15)],'#ffffff','gm')
  c.L(U(handL,handR),R['skin'],'hd',r=4); head_face(c)
  c.L(ell(CX,18,22,4.5),R['robe'],'hat',r=16)
  c.L(poly([(26,17),(58,17),(50,4),(54,-6),(40,0)]),R['robe'],'hat2',r=12)
  c.L(rect(27,14,57,16),R['gold'],'hb',r=12,rim=False); shade_under(c,('hat','hb'),2); c.px([(46,7),(45,8),(46,8),(47,8),(46,9)],R['gold'][5],'hb')
def base(c):
  base_body(c)
  c.L(torso,R['cloth'],'c',r=14); c.L(U(armL,armR),R['cloth'],'a',r=10)
  c.L(rect(29,71,55,73),R['belt'],'b',r=10,rim=False)
  c.L(U(handL,handR),R['skin'],'hd',r=4); head_face(c)
out={}; ims=[]
for n,fn in [('rei',royal),('guerreiro',guerreiro),('mago',mago),('base',base)]:
  c=Cz(W,H,6); fn(c); outline2(c); out[n]=c.data(); ims.append(c.save('c96_'+n+'.png',5))
json.dump(out,open('char96.json','w')); sheet([Image.open('c96_'+n+'.png') for n in out],'c96.png')
