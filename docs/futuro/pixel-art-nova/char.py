import json,math
from pp import *
SK={'tan':['#7a4a28','#b9804f','#d9a066','#ecc08e','#f6d8b0'],'claro':['#b97f62','#dda485','#f2c7a5','#fbe0c8','#fff1e3'],'escuro':['#3e2213','#5a331c','#7a4a28','#965f35','#b07548']}
HR={'preto':['#0f0d0c','#1f1a17','#2f2622','#463830','#5e4a3f'],'castanho':['#3b1f10','#5c3218','#7c4a26','#9c6538','#b98250'],'loiro':['#8a5a12','#b8801f','#e0aa3e','#f5cf6b','#fde9a8']}
R=dict(
 cloth=['#57534e','#a8a29e','#d6d3d1','#f5f5f4'], pants=['#1e1b4b','#312e81','#3f3d8f','#5b5bb0'], shoe=['#2a160a','#4a2a14','#6b3e1e','#8c5a32'],
 beige=['#6b5232','#9c7d4f','#c9a874','#e6cf9c','#f5e6c4'], rope=['#5c3d1a','#a07040','#d4a464'], wood=['#3b2410','#6b4320','#94612f','#b98249'],
 leather=['#2e170a','#4f2a12','#74401c','#99592a','#b8743c'], hood=['#1f2a16','#33451f','#4d6a2c','#6b8f3d','#8db357'],
 iron=['#1e293b','#475569','#64748b','#94a3b8','#cbd5e1','#f1f5f9'], purple=['#1e0b4b','#3b0f80','#5b21b6','#7c3aed','#a78bfa'], gold=['#7a4f0b','#b7791f','#f5c542','#fde68a'],
 crys=['#0e4a6b','#0e7490','#22b8cf','#67e8f9','#cffafe','#ffffff'], white=['#94a3b8','#cbd5e1','#e2e8f0','#ffffff'], steel=['#334155','#94a3b8','#e2e8f0','#ffffff'], red=['#7f1d1d','#b91c1c','#ef4444'])
CX=26
head=ell(CX,17,11,11); torso=poly([(17,30),(35,30),(34,43),(18,43)])
armL=thick((16.5,32),(13.5,44),5.4); armR=thick((35.5,32),(38.5,44),5.4)
legL=rect(19,43,24,54); legR=rect(28,43,33,54); feetL=ell(21.5,57,4.2,2.6); feetR=ell(30.5,57,4.2,2.6)
def body(c,skin,hair,long=False):
  if long: c.layer(U(ell(CX,20,13,12),rect(14,20,37,31)),HR[hair],'hb',r=12)
  c.layer(U(legL,legR),R['pants'],'p',r=8)
  c.layer(U(feetL,feetR),R['shoe'],'f',r=4)
  c.layer(torso,R['cloth'],'t',r=9)
  c.layer(U(armL,armR),R['cloth'],'a',r=9)
def hands(c,skin): c.layer(U(ell(13.5,46.5,2.7,2.7),ell(38.5,46.5,2.7,2.7)),SK[skin],'hd',r=3)
def face(c,skin,hair,eye='#2b1a0e',hairstyle=True):
  c.layer(rect(23,26,28,30),SK[skin],'n',r=4,bias=-.4)
  c.layer(head,SK[skin],'s',r=11)
  c.layer(U(ell(14.6,18,1.8,2.6),ell(37.4,18,1.8,2.6)),SK[skin],'s',r=3)  # orelhas
  for ex in (20,29):
    c.px([(ex,17),(ex+1,17),(ex+2,17)],'#1a0f08','e'); c.px([(ex,15),(ex+1,15)] if ex>25 else [(ex+1,15),(ex+2,15)],HR_LINE,'br')
    c.px([(ex,18),(ex+1,18),(ex,19),(ex+1,19),(ex,20),(ex+1,20)],eye,'e')
    c.px([(ex,18)],'#ffffff','e'); c.px([(ex+1,20)],'#6b4a2e','e'); c.px([(ex+2,18),(ex+2,19)],'#fbf7ef','e')
  c.px([(26,21),(25,22)],SK[skin][1],'s')
  c.px([(24,24),(25,25),(26,25),(27,24)],'#7a2e22','m')
  c.px([(18,22),(19,22),(32,22),(33,22)],'#e48f78','s')
  if hairstyle:
    c.layer(U(D(ell(CX,13,12.5,9.5),poly([(14,16),(18,12),(22,14),(26,11),(30,14),(34,12),(38,16),(38,30),(14,30)])),ell(CX,8,9,4)),HR[hair],'h',r=10)
def outline(c): c.outline('#140d0a',{('s','h'):HR_LINE,('h','s'):HR_LINE})
HR_LINE='#1a0f08'
def staff(c,top,crystal=False):
  c.layer(thick((39,60),(41.5,top+6),2.2),R['wood'],'w',r=12,rim=False)
  if crystal:
    c.layer(poly([(41.5,top-3),(45,top+3),(41.5,top+9),(38,top+3)]),R['crys'],'cr',r=4)
    c.layer(thick((38,top+8),(45,top+8),1.6),R['gold'],'g',r=4,rim=False)
  else: c.layer(ell(41.5,top+5,2.6,2.6),R['wood'],'w',r=3)
def sword(c):
  c.layer(poly([(38.2,44),(40.8,44),(40.8,22),(39.5,19),(38.2,22)]),R['steel'],'sw',r=10)
  c.layer(rect(35,44,43,45),R['gold'],'g',r=4); c.layer(rect(38.5,46,40,50),R['leather'],'gr',r=3); c.layer(ell(39.3,51.5,1.6,1.6),R['gold'],'g',r=2)
def bow(c):
  c.layer(D(ell(13,40,6,15),ell(15,40,5,13.5)),R['wood'],'w',r=10,rim=False)
  c.px([(11,y) for y in range(26,55)],'#e7e5e4','str')
SETS={}
def aprendiz(c,skin,hair):
  body(c,skin,hair); staff(c,22)
  c.layer(U(torso,poly([(18,42),(34,42),(36,50),(16,50)])),R['beige'],'t',r=10)
  c.layer(U(armL,armR),R['beige'],'a',r=9); c.layer(rect(18,41,34,42),R['rope'],'b',r=6,rim=False)
  c.px([(25,44),(25,45),(26,46),(24,47)],R['rope'][1],'b')
  c.layer(U(feetL,feetR),R['shoe'],'f',r=4); hands(c,skin); face(c,skin,hair)
def couro(c,skin,hair):
  body(c,skin,hair); bow(c)
  c.layer(U(torso,poly([(18,42),(34,42),(35,47),(17,47)])),R['leather'],'t',r=10)
  c.layer(U(armL,armR),R['leather'],'a',r=9)
  c.px([(26,y) for y in range(31,42)],'#2e170a','l'); c.px([(25,y) for y in range(32,42,3)]+[(27,y) for y in range(32,42,3)],'#d4a464','l')
  c.layer(rect(18,42,34,43),R['shoe'],'b',r=6,rim=False); c.px([(25,42),(26,42),(27,42),(25,43),(27,43)],R['gold'][2],'g')
  c.layer(U(rect(19,49,24,55),rect(28,49,33,55),feetL,feetR),R['leather'],'f',r=6); c.layer(U(rect(18,49,25,50),rect(27,49,34,50)),R['leather'][::-1][1:],'f2',r=4,rim=False)
  hands(c,skin); face(c,skin,hair,hairstyle=False)
  c.layer(D(U(ell(CX,15,14,13.5),poly([(14,22),(38,22),(40,33),(12,33)])),ell(CX,19,9.5,10)),R['hood'],'hood',r=13)
  c.layer(D(ell(CX,19,9.5,10),U(head,rect(0,22,60,64))),HR[hair],'h',r=8)
def ferro(c,skin,hair):
  body(c,skin,hair)
  c.layer(U(torso,poly([(18,42),(34,42),(35,47),(17,47)])),R['iron'],'t',r=10)
  for y in range(31,47):
    for x in range(17,36):
      if torso(x+.5,y+.5) and (x+y)%2==0 and c.g[y+c.oy][x]: c.g[y+c.oy][x]=R['iron'][max(0,R['iron'].index(c.g[y+c.oy][x])-1)] if c.g[y+c.oy][x] in R['iron'] else c.g[y+c.oy][x]
  c.layer(U(ell(17,32,5.5,4),ell(35,32,5.5,4)),R['iron'],'sh',r=6)
  c.layer(U(armL,armR),R['iron'][:5],'a',r=9,clip=lambda x,y:y>35)
  c.layer(rect(18,42,34,43),R['shoe'],'b',r=6,rim=False)
  c.layer(U(rect(19,48,24,55),rect(28,48,33,55),feetL,feetR),R['iron'],'f',r=6)
  sword(c); hands(c,skin); face(c,skin,hair,hairstyle=False)
  c.layer(D(U(ell(CX,14,13,11),rect(13,14,17,26),rect(35,14,39,26)),U(rect(18,15,34,30),ell(CX,22,8,7))),R['iron'],'helm',r=12)
  c.layer(rect(25,8,27,15),R['iron'][3:],'helm2',r=3,rim=False); c.layer(rect(17,14,35,15),R['iron'][1:4],'helm3',r=8,rim=False)
def mago(c,skin,hair):
  body(c,skin,hair,long=True); staff(c,14,crystal=True)
  c.layer(U(torso,poly([(18,40),(34,40),(38,59),(14,59)])),R['purple'],'t',r=12)
  c.layer(U(thick((16.5,32),(12.5,44),6.5),thick((35.5,32),(39.5,44),6.5)),R['purple'],'a',r=9)
  c.layer(U(poly([(25,30),(27,30),(27,59),(25,59)])),R['gold'],'g',r=8,rim=False)
  c.layer(U(rect(14,58,38,59)),R['gold'],'g2',r=10,rim=False); c.layer(U(rect(17,30,35,31)),R['gold'],'g3',r=10,rim=False)
  hands(c,skin); face(c,skin,hair)
  c.layer(U(ell(CX,9,16,3.2)),R['purple'],'hat',r=12)
  c.layer(poly([(16,8),(36,8),(30,-2),(33,-8),(24,-4)]),R['purple'],'hat2',r=10)
  c.layer(rect(17,6,35,7),R['gold'],'hb',r=10,rim=False); c.px([(28,1),(27,2),(28,2),(29,2),(28,3)],R['gold'][3],'st')
def cristal(c,skin,hair):
  body(c,skin,hair,long=True)
  c.layer(U(torso,poly([(18,42),(34,42),(36,48),(16,48)])),R['crys'],'t',r=10)
  c.layer(U(ell(17,32,6,4.5),ell(35,32,6,4.5)),R['white'],'sh',r=6)
  c.layer(U(armL,armR),R['crys'][:5],'a',r=9,clip=lambda x,y:y>36)
  c.layer(poly([(26,33),(29,37),(26,41),(23,37)]),R['gold'],'gem',r=4); c.px([(26,36),(26,37)],'#ffffff','gem')
  c.layer(U(rect(19,48,24,55),rect(28,48,33,55),feetL,feetR),R['white'],'f',r=6)
  c.layer(U(poly([(18,50),(12,46),(14,51),(11,52),(18,53)]),poly([(34,50),(40,46),(38,51),(41,52),(34,53)])),R['white'],'wing',r=4)
  hands(c,skin); face(c,skin,hair,eye='#0e7490')
  c.layer(U(poly([(16,9),(36,9),(36,5),(33,7),(31,1),(28,6),(26,-1),(24,6),(21,1),(19,7),(16,5)])),R['crys'],'crown',r=8)
  c.px([(26,4),(26,5)],'#ffffff','gem'); c.px([(45,24),(44,25),(45,25),(46,25),(45,26),(45,22),(45,28),(43,25),(47,25)],'#fde68a','star'); c.px([(45,25)],'#ffffff','star')
out={}; ims=[]
for name,fn,skin,hair in [('base',None,'tan','preto'),('aprendiz',aprendiz,'tan','preto'),('couro',couro,'claro','castanho'),('ferro',ferro,'escuro','preto'),('mago',mago,'tan','loiro'),('cristal',cristal,'claro','loiro')]:
  c=Cv(56,72,8)
  if fn is None: body(c,skin,hair); hands(c,skin); face(c,skin,hair)
  else:
    # sobe 4px para caber chapéu e coroa
    fn(c,skin,hair)
  outline(c); out[name]=c.data(); ims.append(c.save(name+'.png',6))
json.dump(out,open('char.json','w')); sheet([__import__('PIL.Image').Image.open(n+'.png') for n in out],'chars.png')
