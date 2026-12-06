# limpeza genérica: recorte -> grade -> paleta -> fundo fora -> contorno #141020
from PIL import Image
from collections import Counter
hx=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5))
def grid(src,W,ncol=28,darkmin=8):
  q=src.quantize(colors=ncol,method=Image.MEDIANCUT,dither=Image.Dither.NONE).convert('RGB')
  H=round(W*src.height/src.width); bw=src.width/W; bh=src.height/H
  g=[]
  for y in range(H):
    row=[]
    for x in range(W):
      box=[q.getpixel((min(src.width-1,int(x*bw+i*bw/5+bw/10)),min(src.height-1,int(y*bh+j*bh/5+bh/10)))) for i in range(5) for j in range(5)]
      cnt=Counter(box); dark=[c for c in cnt if sum(c)<150]; dk=sum(cnt[c] for c in dark)
      row.append(max(dark,key=lambda c:cnt[c]) if dk>=darkmin else cnt.most_common(1)[0][0])
    g.append(row)
  return g
def flood(g,isbg):
  H,W=len(g),len(g[0]); bg=[[False]*W for _ in range(H)]
  st=[(x,y) for x in range(W) for y in (0,H-1)]+[(x,y) for y in range(H) for x in (0,W-1)]
  while st:
    x,y=st.pop()
    if not(0<=x<W and 0<=y<H) or bg[y][x] or not isbg(g[y][x]): continue
    bg[y][x]=True; st+=[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
  return bg
def mappal(g,bg,PAL):
  near=lambda c:min(PAL,key=lambda k: sum((a-b)**2*w for a,b,w in zip(c,hx(PAL[k]),(3,4,2))))
  return [[None if bg[y][x] else near(g[y][x]) for x in range(len(g[0]))] for y in range(len(g))]
def outline(G,pad=1,dark=('ol',)):
  H,W=len(G),len(G[0])
  for y in range(H):
    for x in range(W):
      if G[y][x] and G[y][x]!='ol' and G[y][x] in dark[1:] and any(not(0<=x+dx<W and 0<=y+dy<H) or G[y+dy][x+dx] is None for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): G[y][x]='ol'
  N=[[None]*(W+2*pad) for _ in range(H+2*pad)]
  for y in range(H):
    for x in range(W): N[y+pad][x+pad]=G[y][x]
  H2,W2=len(N),len(N[0])
  add=[(x,y) for y in range(H2) for x in range(W2) if N[y][x] is None and any(0<=x+dx<W2 and 0<=y+dy<H2 and N[y+dy][x+dx] not in(None,'ol') for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))]
  for x,y in add: N[y][x]='ol'
  # contorno solto
  for y in range(H2):
    for x in range(W2):
      if N[y][x]=='ol' and not any(0<=x+dx<W2 and 0<=y+dy<H2 and N[y+dy][x+dx] not in(None,'ol') for dx in(-1,0,1) for dy in(-1,0,1)): N[y][x]=None
  return N
def trim(N):
  ys=[y for y,r in enumerate(N) if any(r)]; xs=[x for x in range(len(N[0])) if any(r[x] for r in N)]
  return [r[min(xs):max(xs)+1] for r in N[min(ys):max(ys)+1]]
def todata(N,PAL):
  keys=[k for k in PAL if any(k in r for r in N)]; ch={k:chr(65+i) for i,k in enumerate(keys)}
  return {'w':len(N[0]),'h':len(N),'rows':[''.join(ch[v] if v else '.' for v in r) for r in N],'pal':{ch[k]:PAL[k] for k in keys}}
def img(d,bg=(0,0,0,0)):
  o=Image.new('RGBA',(d['w'],d['h']),bg)
  for y,r in enumerate(d['rows']):
    for x,c in enumerate(r):
      if c!='.': o.putpixel((x,y),hx(d['pal'][c])+(255,))
  return o
def show(d,path,z=12,bg=(35,27,56,255)):
  o=img(d); S=Image.new('RGBA',(d['w']*z+d['w']*3+30,d['h']*z),bg); S.paste(o.resize((d['w']*z,d['h']*z),Image.NEAREST),(0,0),o.resize((d['w']*z,d['h']*z),Image.NEAREST)); s3=o.resize((d['w']*3,d['h']*3),Image.NEAREST); S.paste(s3,(d['w']*z+15,d['h']*(z-3)),s3); S.save(path)
CAT={'o0':'#8a2a08','o1':'#bd420b','o2':'#e8701c','o3':'#f5922c','o4':'#ffb56e','c1':'#e8a868','c2':'#f5cf96','c3':'#ffe6b8','p1':'#d9607a','p2':'#f59aa8','ol':'#141020','in':'#5c1800','ey':'#24122c','eb':'#7a4210','wh':'#ffffff'}
