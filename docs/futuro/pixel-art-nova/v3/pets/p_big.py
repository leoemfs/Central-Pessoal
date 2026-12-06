from quad import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
def bigeyes(c,xs,y,iris='#7a4210'): eyes(c,y=y,xs=xs,iris=iris)
# ---- dragãozinho 48x44
def dragao(fc,belly,wing,horn='#f4e8c8',iris='#f5b027'):
  c=Cv(48,44); F=G4(fc,dark=.7); B=G4(belly); W=G4(wing,dark=.7); H=G4(horn)
  c.L(U(thick((14,34),(6,30),3.6),thick((6,30),(3,22),2.6),poly([(1,22),(3,15),(6,21)])),F,'tail',gain=.8,bias=.3)
  c.L(poly([(20,22),(8,6),(13,8),(16,4),(20,10),(24,9),(26,20)]),W,'wingb',gain=.6,bias=.3)
  c.L(U(ell(17,40,3.6,2.4),ell(30,40,3.6,2.4)),F,'legs',gain=.5,bias=.3)
  c.L(ell(23,32,10,8.5),F,'body',gain=.9,bias=.3)
  c.L(ell(25,34,5,6),B,'belly',gain=.3,bias=.3,rim=False,sel=False)
  for y in (31,34,37): c.P([(x,y) for x in range(22,29)],B[1],'belly')
  c.L(poly([(26,22),(34,4),(37,10),(42,8),(41,18),(35,24)]),W,'wing',gain=.7,bias=.3)
  c.L(U(poly([(23,12),(20,3),(26,9)]),poly([(32,11),(35,2),(30,9)])),H,'horn',gain=.6,bias=.4)
  c.L(U(ell(28,17,9,7.5),ell(35,21,5,3.4)),F,'head',gain=.8,bias=.3)
  c.L(ell(35,22.5,3.6,1.6),B,'snout',gain=.3,bias=.3,rim=False,sel=False)
  c.P([(36,20),(38,20)],F[0],'n'); bigeyes(c,(23,31),15,iris=iris)
  c.finish(); return c.data()
# ---- grifo 50x46 (corpo de leão, cabeça/asa de águia)
def grifo(head,body,wing):
  c=Cv(50,46); Hd=G4(head,dark=.75); Bd=G4(body,dark=.7); W=G4(wing,dark=.7)
  c.L(U(thick((10,30),(3,22),1.6),ell(3,20,2.4,3)),Bd,'tail',gain=.6,bias=.3)
  c.L(poly([(22,24),(12,8),(20,10),(24,4),(30,20)]),W,'wingb',gain=.6,bias=.3)
  c.L(U(rect(12,34,15,42),rect(30,34,33,42)),G4(body,dark=.8),'legb',gain=.5,bias=.3)
  c.L(ell(22,31,13,8),Bd,'body',gain=.9,bias=.3)
  c.L(U(rect(16,34,19,43),rect(33,33,36,43)),Bd,'leg',gain=.6,bias=.3)
  c.L(U(ell(17.5,43,2.6,1.4),ell(34.5,43,2.6,1.4)),G4('#f5b027'),'claw',gain=.4,bias=.3)
  c.L(poly([(26,24),(30,6),(36,2),(40,8),(42,16),(36,26)]),W,'wing',gain=.8,bias=.3)
  for i,y in enumerate((10,14,18)): c.P([(x,y+(x-31)//3) for x in range(31,40)],W[0],'wing')
  c.L(U(ell(37,15,7,6.5),ell(37,23,6,5)),Hd,'head',gain=.8,bias=.35)
  c.L(poly([(42,13),(48,15),(46,19),(42,18)]),G4('#f5b027'),'beak',gain=.5,bias=.3)
  c.P([(46,18),(45,19)],'#9a5a10','beak')
  bigeyes(c,(37,),12,iris='#f5b027')
  c.finish(); return c.data()
# ---- cavalinho 72x64
def cavalo(fc,mane,spots=None,horn=None,hoof='#4a3434'):
  c=Cv(72,64); F=G4(fc,dark=.7); M=G4(mane,dark=.7); Hf=G4(hoof); Fd=G4(fc,dark=.82)
  c.L(U(ell(9,40,5,9),ell(7,49,4,5)),M,'tail',gain=.7,bias=.3)
  c.L(U(rect(15,42,21,57),rect(40,42,46,57)),Fd,'legb',gain=.5,bias=.3)
  c.L(ell(30,39,19,12),F,'body',gain=.9,bias=.3)
  c.L(U(rect(22,44,28,58),rect(47,42,53,58)),F,'leg',gain=.6,bias=.3)
  c.L(U(rect(14,56,21,61),rect(21,57,29,62),rect(39,56,46,61),rect(46,57,54,62)),Hf,'hoof',gain=.3,bias=.3)
  c.L(poly([(38,36),(44,20),(56,20),(54,40)]),F,'neck',gain=.8,bias=.3)
  c.L(U(poly([(43,9),(44,0),(48,6)]),poly([(55,6),(58,0),(58,8)])),F,'ears',gain=.6,bias=.3)
  c.L(U(ell(51,17,10,9),ell(58,23,8.5,6.5)),F,'head',gain=.8,bias=.3)
  if spots:
    for x,y,r in spots: c.L(ell(x,y,r,r*.8),[F[2],F[3],F[3],'#ffffff'],'sp%d%d'%(x,y),gain=.3,bias=.4,rim=False,sel=False)
  c.L(U(ell(43,14,5,7),ell(41,26,5,9),ell(40,36,4,5),ell(49,8,5,3.6)),M,'mane',gain=.7,bias=.3)
  c.L(ell(60,25,6,3.6),Fd[1:],'muz',gain=.3,bias=.3,rim=False,sel=False)
  c.P([(62,24),(63,24),(62,26),(63,26)],'#3a2028','n'); c.P([(58,28),(59,28),(60,28)],'#3a2028','m')
  if horn: c.L(poly([(50,7),(55,-8),(54,8)]),G4(horn),'horn',gain=.7,bias=.4); [c.P([(x,y)],'#ffffff','horn') for x,y in ((53,0),(52,3))]
  bigeyes(c,(53,),15,iris='#4a2810')
  c.finish(); return c.data()
AUR=['#7a3aa8','#e060c0','#60c0ff','#ffe066']
P={
'dragao':('Dragãozinho',{'Esmeralda':dragao('#3aa85a','#e8e0a0','#2a7a8a'),'Rubi':dragao('#d03040','#ffd0a0','#8a2040'),'Noite':dragao('#3a3a70','#a0a8d8','#5a3a8a',iris='#60e0ff'),'Dourado':dragao('#e8b020','#fff4c8','#c06020',iris='#e04010')}),
'grifo':('Grifo',{'Real':grifo('#f4f0e8','#d8a050','#8a5a34'),'Tempestade':grifo('#c8d0e0','#6a7a9a','#3a4a70')}),
'cavalo':('Cavalinho',{'Alazão':cavalo('#b05a28','#5a2a14'),'Tordilho':cavalo('#a8a8b4','#4a4a5a',spots=[(20,34,3.4),(32,36,3),(26,43,2.6),(38,44,2.4)]),'Preto':cavalo('#3a3444','#1e1a28',hoof='#8a8a96')}),
'unicornio':('Unicórnio',{'Pérola':cavalo('#f4f0f8','#c0a0e8',horn='#ffe080',hoof='#c8b0d8'),'Aurora':cavalo('#fff0f8','#e060c0',horn='#a0f0ff',hoof='#e8b0d0')}),
}
json.dump({k:{'nome':n,'pel':v} for k,(n,v) in P.items()},open('p_big.json','w'))
for k,(n,v) in P.items(): sheet([(p,'',d) for p,d in v.items()],f's-{k}.png',f'{n}: pelagens ({len(v)})',z=3 if k in('cavalo','unicornio') else 4,cols=4 if k=='dragao' else 3,cell=230)
from PIL import Image
ims=[Image.open(f's-{k}.png') for k in P]; w=max(i.width for i in ims); o=Image.new('RGB',(w,sum(i.height for i in ims))); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height
o.thumbnail((900,3000)); o.save('all_big.png')
