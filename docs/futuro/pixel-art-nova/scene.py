import json,random
from pp import *
W,H=192,108
def scene(night=False):
  c=Cv(W,H); random.seed(4)
  sky=['#1e1b4b','#27235e','#312e81','#3b3a8f'] if night else ['#7cc4f0','#93d0f4','#acdcf7','#c8e8fa']
  for y in range(62):
    t=y/62*(len(sky)-1); k=int(t); fr=t-k
    for x in range(W):
      kk=k+1 if (fr>0.5 and (x+y)%2==0) or fr>0.75 else k
      c.g[y][x]=sky[min(len(sky)-1,kk)]; c.m[y][x]='sky'
  if night:
    for i in range(40):
      x,y=random.randrange(W),random.randrange(50); c.g[y][x]='#fef9c3' if i%4 else '#ffffff'
    c.layer(ell(112,18,9,9),['#cbd5e1','#e2e8f0','#f8fafc'],'moon',r=9); c.layer(ell(108,15,2,2),['#cbd5e1'],'cr',rim=False); c.layer(ell(115,21,1.5,1.5),['#cbd5e1'],'cr',rim=False)
  else:
    c.layer(ell(112,18,13,13),['#fde68a','#fef3c7'],'glow',rim=False); c.layer(ell(112,18,9,9),['#f59e0b','#fbbf24','#fde047','#fef08a'],'sun',r=9)
    for cx,cy,s in [(40,20,1),(168,14,.8),(80,34,.6)]:
      c.layer(U(ell(cx,cy,14*s,5*s),ell(cx-7*s,cy+1,8*s,4*s),ell(cx+5*s,cy-3*s,8*s,5*s)),['#c7dff0','#e8f3fb','#ffffff'],'cl',r=8)
  far=['#2c4a3a','#35584a'] if night else ['#5b9a74','#6fae84','#82c093']
  c.layer(U(ell(30,72,60,18),ell(110,74,55,16),ell(180,70,50,18)),far,'far',r=30,rim=False)
  near=['#1c3a24','#244a2c','#2c5934','#356a3d'] if night else ['#3f8f3a','#4ea544','#62bb4f','#7dd162','#9be27a']
  c.layer(U(rect(0,70,W,H),ell(60,74,80,10),ell(160,72,70,10)),near,'g',cy=60,r=40,rim=False)
  # caminho
  path=['#8a6d47','#a8875a','#c4a373','#d9bc8e'] if not night else ['#4a3d2c','#5c4b36','#6e5a41']
  c.layer(poly([(84,108),(122,108),(104,76),(98,76)]),path,'path',r=20)
  for y in range(78,108,4): c.px([(100+(y*7)%9-4,y),(101+(y*5)%7-3,y+1)],path[0],'path')
  # árvore
  tr=['#3b2410','#5c3a1a','#7d5228','#9c6a36']; lf=['#14532d','#1e6b34','#2a8a3f','#3fa84d','#62c463'] if not night else ['#0c2a17','#123a20','#1a4a2a','#235a33']
  c.layer(U(rect(150,58,155,84),poly([(146,86),(159,86),(155,80),(150,80)])),tr,'tr',r=10)
  c.layer(U(ell(152,44,16,13),ell(141,52,10,8),ell(164,51,10,8),ell(152,34,10,8)),lf,'lf',r=16)
  for p in [(146,40),(158,45),(150,52),(162,40),(140,50)]: c.px([p,(p[0]+1,p[1]),(p[0],p[1]+1)],lf[-1],'lf')
  if not night:
    for p in [(144,46),(159,53),(152,38)]: c.px([p],'#ef4444','fr'); c.px([(p[0]+1,p[1])],'#fca5a5','fr')
  # casa
  wall=['#a8987a','#cdbb98','#e6d6b4','#f5ead2']; roof=['#6b1d1d','#8f2424','#b33030','#d14848','#e86a6a']; wood=['#3b2410','#5c3a1a','#7d5228','#9c6a36']
  c.layer(rect(28,58,64,84),wall,'wall',r=20)
  c.layer(rect(54,36,59,52),['#57534e','#78716c','#a8a29e'],'ch',r=6)
  c.layer(poly([(22,60),(46,36),(70,60)]),roof,'roof',r=18)
  for y in range(42,60,4):
    for x in range(22,71):
      if poly([(22,60),(46,36),(70,60)])(x+.5,y+.5): c.px([(x,y)],roof[1],'roof')
  for y in range(42,60,4):
    for x in range(24+(y%8),70,6):
      if poly([(22,60),(46,36),(70,60)])(x+.5,y+2.5): c.px([(x,y+1),(x,y+2),(x,y+3)],roof[1],'roof')
  c.layer(rect(41,68,50,84),wood,'door',r=8); c.px([(48,76)],'#fde047','kn'); c.px([(45,y) for y in range(69,85)],wood[0],'door')
  winc=['#fde68a','#fef3c7'] if night else ['#5b8fb0','#8ec5e0','#cbe8f5']
  for wx in (31,54): c.layer(rect(wx,64,wx+7,71),winc,'win',r=5); c.px([(wx+4,y) for y in range(64,73)]+[(x,68) for x in range(wx,wx+9)],wood[1],'wf')
  c.layer(rect(26,84,66,87),['#57534e','#78716c','#a8a29e','#d6d3d1'],'base',r=20)
  if not night:
    for i,(x,y) in enumerate([(60,30),(62,24),(59,18)]): c.layer(ell(x,y,2.5+i*.6,2+i*.4),['#cbd5e1','#e2e8f0','#f8fafc'],'smoke',r=3)
  # tufos e flores
  for i in range(60):
    x,y=random.randrange(W),random.randrange(78,106)
    if poly([(80,108),(126,108),(105,74),(97,74)])(x,y) or (26<=x<=67 and y<=88): continue
    c.px([(x,y),(x-1,y-1),(x+1,y-1)],near[-1] if i%3 else near[0],'tuft')
    if i%5==0 and not night: c.px([(x,y-2)],['#f472b6','#fde047','#ffffff'][i%3],'fl')
  if night:
    for y in range(H):
      for x in range(W):
        if c.m[y][x] in ('wall','roof','door','base','tr','ch','wf','path'):
          v=c.g[y][x]; r,g,b=(int(v[i:i+2],16) for i in (1,3,5)); c.g[y][x]='#%02x%02x%02x'%(int(r*.5),int(g*.5),int(b*.62+30))
  c.outline('#0f1a14',None,auto=False)
  return c
out={}
for n,ni in [('dia',False),('noite',True)]:
  c=scene(ni); out[n]=c.data(); c.save('cena_'+n+'.png',5)
json.dump(out,open('scene.json','w'))
