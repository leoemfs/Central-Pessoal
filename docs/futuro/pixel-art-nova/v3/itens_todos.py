import sys,json; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from pix import *
from art import ramp
R4=lambda c,**k: [x for i,x in enumerate(ramp(c,5,**k)) if i!=2]
M={}
def add(n,cols):
  for i,c in enumerate(cols): M[f'{n}{i}']=c
add('pu',['#2a1147','#562796','#8c4feb','#b285ff']); add('go',['#733e0c','#b36b19','#f5b027','#ffea79'])
add('or',['#5c1800','#bd420b','#f27f22','#ffb56e']); add('br',['#2d1610','#532c1b','#8c5236','#b07e60'])
add('me',['#25283d','#47587a','#7da0c4','#cadcf2']); add('gr',['#0e301d','#1a592e','#3db841','#87f542'])
add('cr',['#8c6a50','#d9b88a','#f2dcb4','#fff6e0']); add('sk',['#7a3e24','#b8714a','#e0a070','#f5c89a'])
add('re',['#5a1018','#a02424','#d84a30','#f28060']); add('st',['#3a3848','#6a6878','#9a98a8','#cac8d4'])
add('bl',['#14306a','#2a5ec8','#4ab0f0','#a8e8ff']); add('hr',['#141020','#2a2440','#3e3658'])
add('wd',['#3a1e0e','#6a3a1a','#9a5a2a','#c88a4a']); add('nv',['#141838','#232a58','#36407a'])
add('sn',['#a87a20','#e8c040','#ffe680','#fff8c8']); M['wh']='#ffffff'; M['ol']='#141020'
def make(name,W=None,H=None,box=None,mode='dark',canvas=None,thr=None,keep=1,pal=None,frac=0.5,skyfix=False):
  thr=thr or (110 if mode=='dark' else 200)
  src=Image.open(f'itens/{name}.png').convert('RGB')
  if box: src=src.crop(box)
  if H and not W: W=round(H*src.width/src.height)
  g=grid(src,W,ncol=32)
  if isinstance(mode,tuple):
    import cv2, numpy as np
    a=cv2.cvtColor(np.array(src),cv2.COLOR_RGB2BGR); mk=np.zeros(a.shape[:2],np.uint8)
    bgm=np.zeros((1,65),np.float64); fgm=np.zeros((1,65),np.float64)
    x0,y0,x1,y1=mode; cv2.grabCut(a,mk,(x0,y0,x1-x0,y1-y0),bgm,fgm,6,cv2.GC_INIT_WITH_RECT)
    fg=((mk==1)|(mk==3))
    Hh=len(g); bw=src.width/W; bh=src.height/Hh
    q=np.array(src.quantize(colors=32,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB'))
    bg=[[True]*W for _ in range(Hh)]
    from collections import Counter
    for y in range(Hh):
      for x in range(W):
        ys,ye,xs,xe=int(y*bh),max(int(y*bh)+1,int((y+1)*bh)),int(x*bw),max(int(x*bw)+1,int((x+1)*bw))
        m=fg[ys:ye,xs:xe]
        if m.mean()>=frac:
          cols=[tuple(int(v) for v in c) for c in q[ys:ye,xs:xe][m]]
          cnt=Counter(cols); dk=[c for c in cnt if sum(c)<150]
          g[y][x]=max(dk,key=lambda c:cnt[c]) if sum(cnt[c] for c in dk)>len(cols)*0.3 else cnt.most_common(1)[0][0]
          bg[y][x]=False
    isbg=None
  elif callable(mode):
    isbg=mode
  elif mode=='dark':
    isbg=lambda c: sum(c)<thr and c[2]>=c[0]-4
  else:
    isbg=lambda c: sum(c)>=thr
  if isbg: bg=flood(g,isbg)
  # fica só o maior pedaço (tira restos de cajado, gato etc.)
  Hh,Ww=len(g),len(g[0]); lab=[[0]*Ww for _ in range(Hh)]; comps=[]
  for y in range(Hh):
    for x in range(Ww):
      if not bg[y][x] and not lab[y][x]:
        st=[(x,y)]; lab[y][x]=len(comps)+1; pts=[]
        while st:
          a,b=st.pop(); pts.append((a,b))
          for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            X,Y=a+dx,b+dy
            if 0<=X<Ww and 0<=Y<Hh and not bg[Y][X] and not lab[Y][X]: lab[Y][X]=len(comps)+1; st.append((X,Y))
        comps.append(pts)
  comps.sort(key=len,reverse=True)
  keepset=set(p for i,c in enumerate(comps[:keep]) for p in c if i==0 or len(c)>=25)
  for y in range(Hh):
    for x in range(Ww):
      if (x,y) not in keepset: bg[y][x]=True
  if skyfix:
    sky=flood(g,lambda c: c[2]>c[0]+25 and sum(c)>300)
    bg=[[bg[y][x] or sky[y][x] for x in range(Ww)] for y in range(Hh)]
  PM={k:v for k,v in M.items() if pal is None or k=='ol' or any(k.startswith(p) for p in pal)}
  G=mappal(g,bg,PM)
  # pixels quase pretos viram contorno
  for y in range(Hh):
    for x in range(Ww):
      if G[y][x] in('hr0',): G[y][x]='ol'
  N=trim(outline(G))
  if canvas:
    cw,ch=canvas; C=[[None]*cw for _ in range(ch)]; w,h=len(N[0]),len(N)
    ox,oy=(cw-w)//2,(ch-h)//2 if ch>=h else 0
    for y in range(min(h,ch)):
      for x in range(min(w,cw)): C[oy+y][ox+x]=N[y][x]
    N=C
  d=todata(N,M); json.dump(d,open(f'out/{name}.json','w')); return d
import os; os.makedirs('out',exist_ok=True)
J={}
# ícones 32x32 (desenho até ~28 px)
J['coroa']=make('01-coroa',W=28,box=(15,50,215,170),canvas=(32,32),pal=['go','bl','me','wh','hr'])
J['tunica']=make('02-tunica',H=28,box=(20,20,225,225),canvas=(32,32),pal=['pu','go','me','br','hr','st'])
J['botas']=make('03-botas',W=28,box=(20,40,215,200),canvas=(32,32),pal=['br','wd','me','hr','st'])
J['ampulheta']=make('04-ampulheta',H=29,box=(30,10,200,240),canvas=(32,32),pal=['go','wd','sn','bl','me','wh','cr','hr'])
J['arco']=make('07-arco-e-capa',H=30,mode=(2,2,208,433),canvas=(32,32),pal=['wd','br','me','st','hr','go','cr'],frac=0.25)
# casas 64 de largura
J['casa1']=make('05-casa-enxaimel',W=60,box=(0,0,250,255),mode=(1,1,249,254),canvas=(64,56),pal=['cr','wd','br','st','re','bl','me','hr'],skyfix=True)
J['casa2']=make('06-casa-telhado-vermelho',W=60,box=(10,15,235,230),canvas=(64,56),pal=['cr','wd','br','st','re','bl','me','hr','wh'])
# cenário
J['sol']=make('08-sol',W=26,mode=lambda c: not(c[0]>200 and c[1]>170 and c[2]<170),keep=9)
J['arvore']=make('09-arvore',H=76,box=(0,0,170,270),mode=(2,2,168,268),pal=['gr','br','wd','hr'])
J['heroi']=make('10-personagem',H=74,mode=(8,4,428,600),keep=3,pal=['pu','go','sk','hr','nv','br','wd','me','bl'],frac=0.35,skyfix=True)
for k,d in J.items(): print(k,d['w'],d['h'],len(d['pal']))
# folha de conferência
sheet=[(k,img(d)) for k,d in J.items()]
z=5; Wt=sum(i.width*z+20 for _,i in sheet[:5]); 
S=Image.new('RGBA',(1100,900),(35,27,56,255)); x=y=10; rowh=0
for k,i in sheet:
  b=i.resize((i.width*z,i.height*z),Image.NEAREST)
  if x+b.width>1090: x=10; y+=rowh+15; rowh=0
  S.paste(b,(x,y),b); x+=b.width+15; rowh=max(rowh,b.height)
S.save('allsheet.png')
# --- feitos à mão: sol e arco (o recorte automático não serviu) ---
import math
from art import Cv, ell, thick, U
def sol():
  c=Cv(26,26); SN=[M['go1'],M['go2'],M['sn2'],M['sn3']]
  c.L(ell(13,13,7.5,7.5),SN,'s',gain=.8,sel=False)
  for a in range(8):
    t=a*math.pi/4; x=13+math.cos(t)*11; y=13+math.sin(t)*11
    c.P([(int(x),int(y)),(int(x)+(1 if a in(0,1,7) else 0),int(y)+(1 if a in(1,2,3) else 0))],M['sn2'],'r')
  c.finish(outer=False); return c
def arco():
  c=Cv(32,32)
  m=(16.5,15.5); n=(0.725,-0.689); R=17.1; C=(m[0]-n[0]*10.1,m[1]-n[1]*10.1)
  side=lambda x,y: (x-m[0])*n[0]+(y-m[1])*n[1]>=-0.3
  ring=lambda x,y: side(x,y) and R-1.4<=math.hypot(x-C[0],y-C[1])<=R+1.4
  c.L(thick((7,6),(26,25),1.1),[M['cr1'],M['cr2'],M['cr3']],'str',gain=.2,rim=False)
  c.L(ring,[M['wd0'],M['wd1'],M['wd2'],M['wd3']],'bow',gain=.9)
  gx,gy=C[0]+n[0]*R,C[1]+n[1]*R
  c.L(ell(gx,gy,2.6,2.6),[M['br0'],M['br1'],M['br2'],M['br3']],'grip',gain=.6)
  c.P([(int(gx)-1,int(gy)-2),(int(gx)+1,int(gy)+1)],M['go2'],'grip')
  for ex,ey in ((7,6),(26,25)): c.L(ell(ex,ey,1.8,1.8),[M['me0'],M['me1'],M['me2'],M['me3']],'tip%d'%ex,gain=.8)
  c.finish(); return c
def cvdata(c):
  d=c.data(); return d
for k,f in (('sol',sol),('arco',arco)):
  J[k]=cvdata(f()); json.dump(J[k],open(f'out/{k}.json','w'))
# personagem: tira a pena branca solta
d=J['heroi']
J['heroi']=d
sheet=[(k,img(d)) for k,d in J.items()]
S=Image.new('RGBA',(1100,900),(35,27,56,255)); x=y=10; rowh=0
for k,i in sheet:
  b=i.resize((i.width*5,i.height*5),Image.NEAREST)
  if x+b.width>1090: x=10; y+=rowh+15; rowh=0
  S.paste(b,(x,y),b); x+=b.width+15; rowh=max(rowh,b.height)
S.save('allsheet.png')
