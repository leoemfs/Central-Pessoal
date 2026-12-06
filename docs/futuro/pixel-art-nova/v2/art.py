import colorsys, math, json
from PIL import Image
OUT='#141020'
def hx(c): return tuple(int(c[i:i+2],16)/255 for i in (1,3,5))
def tohex(r,g,b): return '#%02x%02x%02x'%tuple(max(0,min(255,round(v*255))) for v in (r,g,b))
def hmove(h,target,amt):
  d=((target-h+0.5)%1)-0.5; return (h+max(-amt,min(amt,d)))%1
def ramp(base,n=5,dark=0.55,light=0.6):
  h,s,v=colorsys.rgb_to_hsv(*hx(base)); out=[]
  for i in range(n):
    t=i/(n-1)*2-1
    if t<0: hh=hmove(h,0.72,0.07*-t); vv=v*(1+t*dark); ss=min(1,s*(1-t*0.25)+0.05*-t)
    else: hh=hmove(h,0.14,0.05*t); vv=v+(1-v)*t*light; ss=s*(1-t*0.4)
    out.append(tohex(*colorsys.hsv_to_rgb(hh,ss,vv)))
  return out
def ell(cx,cy,rx,ry): return lambda x,y: ((x-cx)/rx)**2+((y-cy)/ry)**2<=1
def rect(x0,y0,x1,y1): return lambda x,y: x0<=x<x1+1 and y0<=y<y1+1
def poly(p):
  def f(x,y):
    c=False
    for i in range(len(p)):
      (a,b),(cc,d)=p[i],p[(i+1)%len(p)]
      if (b>y)!=(d>y) and x<(cc-a)*(y-b)/(d-b)+a: c=not c
    return c
  return f
def U(*f): return lambda x,y: any(g(x,y) for g in f)
def D(a,b): return lambda x,y: a(x,y) and not b(x,y)
def thick(p0,p1,w):
  (x0,y0),(x1,y1)=p0,p1; dx,dy=x1-x0,y1-y0; L=dx*dx+dy*dy
  def f(x,y):
    t=max(0,min(1,((x-x0)*dx+(y-y0)*dy)/L)); return math.hypot(x-x0-t*dx,y-y0-t*dy)<=w/2
  return f
class Cv:
  def __init__(s,w,h): s.w,s.h=w,h; s.g=[[None]*w for _ in range(h)]; s.m=[[None]*w for _ in range(h)]; s.z={}; s.r={}; s.n=0
  def L(s,f,rp,mat,gain=1.0,rim=True,cx=None,cy=None,r=None,bias=0.0,sel=True):
    s.n+=1; s.z[mat]=s.n; s.r[mat]=rp if sel else None
    ins=lambda X,Y: 0<=X<s.w and 0<=Y<s.h and f(X+.5,Y+.5)
    pts=[(x,y) for y in range(s.h) for x in range(s.w) if ins(x,y)]
    if not pts: return
    xs=[p[0] for p in pts]; ys=[p[1] for p in pts]
    if cx is None: cx=sum(xs)/len(xs)
    if cy is None: cy=sum(ys)/len(ys)
    if r is None: r=max(3,(max(xs)-min(xs)+max(ys)-min(ys))/4)
    mid=(len(rp)-1)/2
    for x,y in pts:
      l=((cx-x-.5)*0.6+(cy-y-.5)*0.8)/r+bias
      k=mid+0.2+l*gain
      if rim:
        if not ins(x+1,y+1): k-=1
        if not ins(x-1,y-1): k+=0.7
      k=int(round(max(0,min(len(rp)-2 if len(rp)>4 else len(rp)-1,k))))
      s.g[y][x]=rp[k]; s.m[y][x]=mat
  def P(s,pts,col,mat='d'):
    for x,y in pts:
      if 0<=x<s.w and 0<=y<s.h: s.g[y][x]=col; s.m[y][x]=mat
  def spec(s,pts,mat):
    rp=s.r.get(mat); 
    if rp: s.P(pts,rp[-1],mat)
  def finish(s,outer=True):
    g=[r[:] for r in s.g]
    for y in range(s.h):
      for x in range(s.w):
        if s.g[y][x] is None:
          if outer and any(0<=x+dx<s.w and 0<=y+dy<s.h and s.g[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]=OUT
        else:
          a=s.m[y][x]; ra=s.r.get(a)
          if not ra: continue
          for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
            X,Y=x+dx,y+dy
            if 0<=X<s.w and 0<=Y<s.h and s.m[Y][X] and s.m[Y][X]!=a and s.r.get(s.m[Y][X]) and s.z.get(s.m[Y][X],0)>s.z.get(a,0):
              g[y][x]=ra[0]; break
    s.g=g
  def img(s,scale=1):
    im=Image.new('RGBA',(s.w,s.h),(0,0,0,0))
    for y,r in enumerate(s.g):
      for x,v in enumerate(r):
        if v: im.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
    return im.resize((s.w*scale,s.h*scale),Image.NEAREST)
  def data(s):
    cols=sorted({v for r in s.g for v in r if v}); keys=[chr(c) for c in range(33,127) if chr(c) not in '."\\\'`']
    pal={keys[i]:c for i,c in enumerate(cols)}; inv={c:k for k,c in pal.items()}
    return {'w':s.w,'h':s.h,'rows':[''.join(inv[v] if v else '.' for v in r) for r in s.g],'pal':pal}
# paletas com mudança de matiz
GOLD=ramp('#e8a820',6); PURP=ramp('#7a2fd0',6); NAVY=ramp('#2a2f5c',5); BOOT=ramp('#8a4e24',6); SKIN=ramp('#d4935a',6)
HAIR=ramp('#2a2433',5,dark=.7,light=.35); WOOD=ramp('#7a4a22',5); GEM=ramp('#2f8cf0',6); STEEL=ramp('#8a96b0',6); LEATH=ramp('#6a3a1a',5)
ORNG=ramp('#f08a24',6); CREAM=ramp('#f2d4a0',5); PINK=ramp('#f0909a',4); GLASS=ramp('#bfe6f2',5); SAND=ramp('#f2c43a',5)
RED=ramp('#c43a2c',6); WALL=ramp('#e6d6b0',5); TIMB=ramp('#6a4222',5); STONE=ramp('#8c8a96',5); LEAF=ramp('#3fa040',6); GRASS=ramp('#52b04a',6)
