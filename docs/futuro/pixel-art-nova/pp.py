import math
from PIL import Image
def ell(cx,cy,rx,ry): return lambda x,y: ((x-cx)/rx)**2+((y-cy)/ry)**2<=1
def rect(x0,y0,x1,y1): return lambda x,y: x0<=x<=x1+1 and y0<=y<=y1+1
def poly(pts):
  def f(x,y):
    c=False;n=len(pts)
    for i in range(n):
      (x1,y1),(x2,y2)=pts[i],pts[(i+1)%n]
      if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
    return c
  return f
def U(*fs): return lambda x,y: any(f(x,y) for f in fs)
def D(a,b): return lambda x,y: a(x,y) and not b(x,y)
def thick(p0,p1,w):
  (x0,y0),(x1,y1)=p0,p1; dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy)
  def f(x,y):
    t=max(0,min(1,((x-x0)*dx+(y-y0)*dy)/(L*L))); return math.hypot(x-x0-t*dx,y-y0-t*dy)<=w/2
  return f
class Cv:
  def __init__(s,w,h,oy=0): s.oy=oy; s.w,s.h=w,h; s.g=[[None]*w for _ in range(h)]; s.m=[[None]*w for _ in range(h)]
  def layer(s,f,ramp,mat,cx=None,cy=None,r=10,bias=0.0,rim=True,clip=None,gain=0.8):
    ins=lambda X,Y: f(X+.5,Y+.5-s.oy)
    pts=[(x,y) for y in range(s.h) for x in range(s.w) if ins(x,y) and (clip is None or clip(x+.5,y+.5-s.oy))]
    if not pts: return
    if cx is None: cx=sum(p[0] for p in pts)/len(pts)
    if cy is None: cy=sum(p[1] for p in pts)/len(pts)
    mid=(len(ramp)-1)/2
    for x,y in pts:
      l=((cx-x-.5)*0.55+(cy-y-.5)*0.85)/(r*1.6)+bias
      k=mid+0.3+l*gain
      if rim:
        if not ins(x+1,y+1) or not ins(x+2,y+2): k-=1
        if not ins(x-1,y-1): k+=.8
      k=int(round(max(0,min(len(ramp)-1,k))))
      s.g[y][x]=ramp[k]; s.m[y][x]=mat
  def px(s,pts,col,mat='d'):
    for x,y in pts:
      y+=s.oy
      if 0<=x<s.w and 0<=y<s.h: s.g[y][x]=col; s.m[y][x]=mat
  def outline(s,col,inner=None,auto=True):
    g=[r[:] for r in s.g]
    for y in range(s.h):
      for x in range(s.w):
        if s.g[y][x] is None:
          if any(0<=x+dx<s.w and 0<=y+dy<s.h and s.g[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]=col
        elif auto:
          for dx,dy in((1,0),(0,1)):
            X,Y=x+dx,y+dy
            if X<s.w and Y<s.h and s.m[Y][X] and s.m[Y][X]!=s.m[y][x]:
              a,b=s.m[y][x],s.m[Y][X]
              if inner and (a,b) in inner: g[Y][X]=inner[(a,b)]
    s.g=g
  def save(s,fn,scale=8):
    im=Image.new('RGBA',(s.w,s.h),(0,0,0,0))
    for y,r in enumerate(s.g):
      for x,v in enumerate(r):
        if v: im.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
    im.resize((s.w*scale,s.h*scale),Image.NEAREST).save(fn); return im
  def data(s):
    cols=sorted({v for r in s.g for v in r if v}); keys='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&*+-/:;<=>?@^_~'
    pal={keys[i]:c for i,c in enumerate(cols)}; inv={c:k for k,c in pal.items()}
    return {'w':s.w,'h':s.h,'rows':[''.join(inv[v] if v else '.' for v in r) for r in s.g],'pal':pal}
def sheet(ims,fn,bg=(30,26,48,255),pad=8):
  W=sum(i.width for i in ims)+pad*(len(ims)+1); H=max(i.height for i in ims)+2*pad
  S=Image.new('RGBA',(W,H),bg); x=pad
  for i in ims: S.paste(i,(x,pad),i); x+=i.width+pad
  S.save(fn)
