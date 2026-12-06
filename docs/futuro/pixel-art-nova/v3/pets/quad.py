import json,sys,math; sys.path.insert(0,'../ref'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, rect, poly, thick, U, D
from recolor import R
G4=lambda c,**k: R(c,4,**k)
def eyes(c,y=12,xs=(18,28),iris='#7a4210'):
  for ex in xs:
    for j,row in enumerate(('.MMM.','MMMOM','MNMMM','.MMM.')):
      for i,ch in enumerate(row):
        if ch!='.': c.P([(ex+i,y+j)],{'M':'#24122c','O':'#ffffff','N':iris}[ch],'eye')
def face(c,nose='#24122c',mouth='#5c1800',y=17,blush=None):
  c.P([(23,y),(24,y)],nose,'nose')
  c.P([(21,y+2),(22,y+3),(23,y+2),(24,y+2),(25,y+3),(26,y+2)],mouth,'mouth')
  if blush: c.P([(16,y+1),(17,y+1),(31,y+1),(32,y+1)],blush,'bl')
def quad(W,H,fur,cream,ears=None,tail=None,snout=True,extra=None,iris='#7a4210',nose='#24122c',ox=0,ears_front=None,strokes=True,seed=1):
  c=Cv(W,H)
  if tail: tail(c,fur)
  c.L(U(rect(8+ox,25,11+ox,31),rect(14+ox,26,17+ox,31)),fur[:3]+[fur[2]],'lb',gain=.5)
  c.L(ell(19+ox,22,12,8),fur,'body',gain=.9,bias=.2)
  c.L(U(rect(21+ox,26,25+ox,31),rect(28+ox,26,32+ox,31)),fur,'lf',gain=.6,bias=.2)
  c.L(U(ell(23+ox,31.5,2.6,1.6),ell(30+ox,31.5,2.6,1.6)),cream,'paw',gain=.4,bias=.3)
  c.L(ell(26+ox,24,5,4),cream,'chest',gain=.4,bias=.3,rim=False,sel=False)
  if ears: ears(c,fur)
  c.L(ell(24+ox,13,11,8.5),fur,'head',gain=.8,bias=.25)
  if strokes:
    import random; random.seed(seed)
    for i in range(26):
      x=random.randrange(8,36); y=random.randrange(6,28)
      m=c.m[y][x] if 0<=y<H and 0<=x<W else None
      if m in ('body','head') and c.g[y][x]!=fur[0]:
        c.P([(x,y),(x+1,y+1)] if i%2 else [(x,y),(x,y+1)],fur[1],m)
  if ears_front: ears_front(c,fur)
  if snout: c.L(ell(24+ox,18.3,5.6,3.4),cream,'mz',gain=.3,bias=.3,rim=False,sel=False)
  if extra: extra(c,fur)
  eyes(c,xs=(17+ox,27+ox),iris=iris); 
  c.P([(23+ox,17),(24+ox,17)],nose,'nose'); c.P([(21+ox,19),(22+ox,20),(23+ox,19),(24+ox,19),(25+ox,20),(26+ox,19)],'#3a2028','mouth')
  c.finish(); return c
