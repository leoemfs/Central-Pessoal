from flat import *
import json,sys,math; sys.path.insert(0,'../ref')
from sheet import sheet
GO=['#8a5a10','#d09020','#f5c838','#fff4a0']; RD=['#7a1020','#c02030','#f04050','#ff98a0']
def star(cx,cy,R,r,rot=-math.pi/2):
  return poly([(cx+(R if i%2==0 else r)*math.cos(rot+i*math.pi/5),cy+(R if i%2==0 else r)*math.sin(rot+i*math.pi/5)) for i in range(10)])
def moeda():
  c=F(18,18); c.fill(ell(9,9,8,8),GO,'c',tex=0); c.fill(ell(9,9,5,5),[GO[0],GO[1],GO[1],GO[2]],'in',shade=0,light=False,tex=0)
  c.fill(ell(9,9,4,4),GO,'in2',tex=0); c.px([(8,6),(8,7),(8,8),(8,9),(8,10),(8,11),(9,6),(9,11)],GO[0]); c.px([(5,4),(4,5)],'#ffffff'); return c.finish()
def ficha():
  c=F(18,18); P=['#3a1a6a','#6a30b0','#9a58e0','#c890ff']; c.fill(ell(9,9,8,8),P,'c',tex=0)
  for a in range(8): c.px([(round(9+7*math.cos(a*math.pi/4)-.5),round(9+7*math.sin(a*math.pi/4)-.5))],'#ffffff')
  c.fill(star(9,9.5,4.5,2),GO,'s',tex=0,light=False); return c.finish()
def cristal():
  c=F(16,20); C=['#1a6a9a','#30a8e0','#80e0ff','#e0ffff']
  c.fill(poly([(8,1),(15,7),(8,19),(1,7)]),C,'g',tex=0)
  c.px([(x,7) for x in range(2,15)],C[1]); c.px([(8,y) for y in range(2,18)],C[2]); c.px([(5,4),(4,5),(6,3)],'#ffffff'); return c.finish()
def chama():
  c=F(16,22); c.fill(poly([(8,0),(12,6),(15,11),(14,17),(10,21),(5,21),(1,17),(1,11),(4,7),(5,11),(7,6)]),['#8a1a08','#d03010','#ff6a20','#ffa040'],'f',tex=0)
  c.fill(poly([(8,7),(11,12),(12,16),(9,20),(6,20),(4,16),(5,12),(7,13)]),['#d06010','#ff9a20','#ffd040','#fff080'],'f2',shade=0,tex=0)
  c.fill(ell(8,17,2.2,2.6),['#fff080','#fff8c0','#ffffff','#ffffff'],'f3',shade=0,light=False,tex=0); return c.finish()
def estrela():
  c=F(18,18); c.fill(star(9,9.6,8.5,3.8),GO,'s',tex=0); c.px([(8,4),(8,5),(6,8)],'#ffffff'); return c.finish()
def coracao():
  c=F(16,14); c.fill(U(ell(4.5,4.5,4,4),ell(11.5,4.5,4,4),poly([(0.6,5.5),(15.4,5.5),(8,13.5)])),RD,'h',tex=0); c.px([(3,2),(2,3),(3,3)],'#ffffff'); return c.finish()
def bandeira():
  c=F(16,18); c.fill(rect(2,1,3,17),['#3a2010','#6a4020','#8a5a30','#b07a48'],'pole',tex=0)
  c.fill(poly([(4,1),(15,3),(12,6),(15,9),(4,9)]),RD,'f',tex=0); c.fill(ell(2.5,1,1.5,1.5),GO,'top',tex=0,light=False)
  c.fill(rect(0,16,6,17),['#3a3040','#5a5068','#7a7088','#a098b0'],'base',tex=0); return c.finish()
def pote():
  c=F(24,28); B=['#5a2a14','#8a4420','#b8622c','#d8844a']
  c.fill(U(ell(12,18,10,9),rect(6,6,17,10)),B,'pot',tex=0); c.fill(rect(5,6,18,8),[B[0],B[1],B[2],B[3]],'lip',tex=0)
  for x,y in ((8,4.5),(16,4.5),(12,3.5),(10,1.5),(14,1.5)):
    e=ell(x,y,2.8,1.7); c.fill(e,GO,'co',tex=0)
    c.px([(X,Y) for Y in range(0,8) for X in range(3,22) if e(X+.5,Y+.5) and not e(X+.5,Y+1.5)],GO[0])
  c.px([(x,15) for x in range(4,21)],B[0]); c.px([(x,16) for x in range(5,20,3)],B[3]); c.px([(6,12),(5,13)],'#ffffff'); return c.finish()
def medalha():
  c=F(20,26); c.fill(U(poly([(3,0),(9,0),(11,11),(7,11)]),poly([(17,0),(11,0),(9,11),(13,11)])),['#1a3a8a','#2a5ac0','#4a88f0','#88c0ff'],'rib',tex=0)
  c.px([(x,y) for y in range(0,10) for x in range(9,11)],RD[1])
  c.fill(ell(10,17.5,7,7),GO,'m',tex=0); c.fill(star(10,18,4.2,1.9),[GO[0],GO[1],GO[2],'#ffffff'],'s',tex=0,light=False); return c.finish()
def trofeu():
  c=F(26,24); c.fill(U(ell(4.5,7,3.5,4),ell(21.5,7,3.5,4)),GO,'hand',tex=0)
  c.fill(M(U(ell(4.5,7,3.5,4),ell(21.5,7,3.5,4)),U(ell(4.5,7,1.7,2.2),ell(21.5,7,1.7,2.2))),GO,'h2',tex=0)
  for x,y in ((4,6),(4,7),(5,7),(21,6),(21,7),(22,7)): c.g[y][x]=None
  c.fill(U(poly([(5,1),(21,1),(19,11),(15,14),(11,14),(7,11)])),GO,'cup',tex=0)
  c.fill(rect(11,14,14,17),GO,'stem',tex=0); c.fill(rect(7,18,18,22),['#3a2010','#6a4020','#8a5a30','#b07a48'],'base',tex=0)
  c.fill(rect(9,19,16,20),GO,'plate',shade=0,light=False,tex=0); c.px([(8,3),(8,4),(9,6)],'#ffffff'); c.fill(star(13,6.5,3.4,1.5),[GO[0],GO[0],GO[1],GO[2]],'st',tex=0,light=False); return c.finish()
def bigorna():
  c=F(26,16); S=['#2a2a36','#4a4a5a','#7a7a8c','#b4b4c4']
  c.fill(U(poly([(0,1),(7,1),(9,3),(24,3),(24,6),(9,6),(4,4)]),rect(9,6,18,9),rect(6,10,21,14)),S,'a',tex=0)
  c.px([(x,4) for x in range(10,23)],S[3]); return c.finish()
def martelo():
  c=F(16,16); W=['#3a2010','#6a4020','#8a5a30','#b07a48']; S=['#2a2a36','#4a4a5a','#7a7a8c','#b4b4c4']
  c.fill(thick((3,14),(10,7),1.3),W,'cabo',tex=0); c.fill(thick((7.5,2),(14,8.5),2.4),S,'cab',tex=0); c.px([(8,2),(9,2)],'#ffffff'); return c.finish()
I={'Moeda de ouro':moeda(),'Ficha':ficha(),'Cristal':cristal(),'Chama':chama(),'Estrela':estrela(),'Coração':coracao(),'Bandeira (mapa)':bandeira(),'Pote de moedas':pote(),'Medalha de título':medalha(),'Troféu':trofeu(),'Bigorna':bigorna(),'Martelo':martelo()}
json.dump(I,open('icones.json','w'))
sheet([(k,'',v) for k,v in I.items()],'s-icones.png','Ícones pequenos (12)',z=6,cols=4,cell=230)
