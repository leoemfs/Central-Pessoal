# kit "flat": formas cheias, sombra de 1-2 px embaixo/direita, contorno #141020 grosso
import math
OL='#141020'
class F:
  def __init__(s,w,h,oy=0): s.w,s.h,s.oy=w,h,oy; s.g=[[None]*w for _ in range(h)]; s.reg=[[None]*w for _ in range(h)]
  def fill(s,test,tones,reg,shade=1,light=True,tex=.07,seed=1):
    # tones=[fundo, sombra, base, luz]; luz do topo-esquerda, sombra em degraus embaixo-direita
    import random; rnd=random.Random(seed)
    pts=[(x,y) for y in range(s.h) for x in range(s.w) if test(x+.5,y+.5-s.oy)]
    S=set(pts)
    for x,y in pts:
      c=tones[2]
      if shade:
        if (x+1,y+1) not in S or (x+1,y) not in S or (x,y+1) not in S: c=tones[0]
        elif any((x+k,y+k) not in S for k in (2,3)) or (x+2,y) not in S: c=tones[1]
      if light and c==tones[2] and len(tones)>3:
        if (x-1,y-1) not in S or (x,y-1) not in S: c=tones[3]
        elif ((x-2,y-2) not in S) and rnd.random()<.5: c=tones[3]
      if tex and c==tones[2] and rnd.random()<tex: c=tones[1]
      s.g[y][x]=c; s.reg[y][x]=reg
  def px(s,pts,c,reg=None):
    for x,y in [(a,b+s.oy) for a,b in pts]:
      if 0<=x<s.w and 0<=y<s.h: s.g[y][x]=c; s.reg[y][x]=reg or s.reg[y][x] or 'd'
  def line(s,pts,c=OL): s.px(pts,c)
  def edge(s,a,b,c=OL):
    # linha interna onde a região a encosta na região b (desenhada no lado de a)
    out=[]
    for y in range(s.h):
      for x in range(s.w):
        if s.reg[y][x]==a and any(0<=x+dx<s.w and 0<=y+dy<s.h and s.reg[y+dy][x+dx]==b for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): out.append((x,y))
    for x,y in out: s.g[y][x]=c
  def finish(s,pad=1):
    g=s.g; H,W=s.h,s.w
    N=[[None]*(W+2*pad) for _ in range(H+2*pad)]
    for y in range(H):
      for x in range(W): N[y+pad][x+pad]=g[y][x]
    H2,W2=len(N),len(N[0]); O=[r[:] for r in N]
    for y in range(H2):
      for x in range(W2):
        if N[y][x] is None and any(0<=x+dx<W2 and 0<=y+dy<H2 and N[y+dy][x+dx] not in (None,) for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): O[y][x]=OL
    # recorta
    ys=[y for y in range(H2) if any(O[y])]; xs=[x for x in range(W2) if any(O[y][x] for y in range(H2))]
    O=[r[min(xs):max(xs)+1] for r in O[min(ys):max(ys)+1]]
    pal={}; rows=[]
    keys='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    inv={}
    for r in O:
      row=''
      for c in r:
        if c is None: row+='.'; continue
        if c not in inv: inv[c]=keys[len(inv)]; pal[inv[c]]=c
        row+=inv[c]
      rows.append(row)
    return {'w':len(O[0]),'h':len(O),'rows':rows,'pal':pal}
def ell(cx,cy,rx,ry): return lambda x,y: ((x-cx)/rx)**2+((y-cy)/ry)**2<=1
def rect(x0,y0,x1,y1): return lambda x,y: x0<=x<=x1+1 and y0<=y<=y1+1
def U(*f): return lambda x,y: any(g(x,y) for g in f)
def M(a,b): return lambda x,y: a(x,y) and not b(x,y)
def I(a,b): return lambda x,y: a(x,y) and b(x,y)
def poly(P):
  def t(x,y):
    c=False; n=len(P)
    for i in range(n):
      (x1,y1),(x2,y2)=P[i],P[(i+1)%n]
      if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
  return t
def thick(a,b,r):
  (x1,y1),(x2,y2)=a,b
  def t(x,y):
    dx,dy=x2-x1,y2-y1; L=dx*dx+dy*dy or 1; u=max(0,min(1,((x-x1)*dx+(y-y1)*dy)/L))
    return (x-x1-u*dx)**2+(y-y1-u*dy)**2<=r*r
  return t
def eye(c,x,y,w=3,h=4,col='#24122c',hl='#ffffff',iris=None):
  pts=[(x+i,y+j) for i in range(w) for j in range(h) if not ((i in(0,w-1)) and (j in(0,h-1)) and w>3 and h>3)]
  c.px(pts,col)
  if iris: c.px([(x+i,y+h-1) for i in range(1,w)]+[(x+w-1,y+h-2)],iris)
  c.px([(x,y),(x+1,y)] if w>3 else [(x,y)],hl); c.px([(x+w-1,y+h-1 if not iris else y+1)],'#d8d0f0')
def tufts(c,pts,col):
  for x,y in pts: c.px([(x,y),(x+1,y-1)],col)
