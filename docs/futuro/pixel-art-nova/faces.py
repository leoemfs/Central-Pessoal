import json, math
from PIL import Image
N=48
def ell(cx,cy,rx,ry): return lambda x,y: ((x-cx)/rx)**2+((y-cy)/ry)**2<=1
def rect(x0,y0,x1,y1): return lambda x,y: x0<=x<=x1 and y0<=y<=y1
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
class C:
  def __init__(s): s.g=[[None]*N for _ in range(N)]; s.m=[[None]*N for _ in range(N)]
  def layer(s,f,ramp,cx,cy,r,mat,bias=0.0):
    ins=lambda X,Y: f(X+.5,Y+.5)
    mid=(len(ramp)-1)/2
    for y in range(N):
      for x in range(N):
        if ins(x,y):
          l=((cx-x-.5)*0.55+(cy-y-.5)*0.85)/(r*1.6)+bias
          k=mid+0.4+l*0.7
          # volume: borda de baixo-direita mais escura, de cima-esquerda mais clara
          if not ins(x+1,y+1) or not ins(x+2,y+2): k-=1
          if not ins(x+3,y+3): k-=.5
          if not ins(x-1,y-1): k+=.8
          k=int(round(max(0,min(len(ramp)-1,k))))
          s.g[y][x]=ramp[k]; s.m[y][x]=mat
  def px(s,pts,col,mat='d'):
    for x,y in pts:
      if 0<=x<N and 0<=y<N: s.g[y][x]=col; s.m[y][x]=mat
  def outline(s,col,inner):
    g=[r[:] for r in s.g]
    for y in range(N):
      for x in range(N):
        if s.g[y][x] is None:
          if any(0<=x+dx<N and 0<=y+dy<N and s.g[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]=col
        else:
          for dx,dy in((1,0),(0,1)):
            X,Y=x+dx,y+dy
            if X<N and Y<N and s.m[Y][X] and s.m[Y][X]!=s.m[y][x] and (s.m[y][x],s.m[Y][X]) in inner:
              g[Y][X]=inner[(s.m[y][x],s.m[Y][X])]
    s.g=g
SKIN_TAN=['#8a5a35','#b9804f','#d9a066','#ecc08e','#f6d8b0']
SKIN_LT=['#b97f62','#dda485','#f2c7a5','#fbe0c8','#fff1e3']
SKIN_DK=['#3e2213','#5a331c','#7a4a28','#965f35','#b07548']
def eyes(c,y,lx,rx,iris,dark,lid,white='#fbf7ef'):
  for ex in (lx,rx):
    c.px([(ex,y),(ex+1,y),(ex+2,y)],white,'eye')
    c.px([(ex+1,y),(ex+1,y+1)],iris,'eye'); c.px([(ex,y+1),(ex+2,y+1)],white,'eye')
    c.px([(ex+1,y)],dark,'eye'); c.px([(ex+1+(0 if ex==lx else 0),y)],dark,'eye')
    c.px([(ex+2,y)],white,'eye')
    c.px([(ex-1,y-1),(ex,y-1),(ex+1,y-1),(ex+2,y-1),(ex+3,y)],lid,'eye')
def lume():
  c=C(); robe=['#2e1065','#4c1d95','#6d28d9','#8b5cf6','#a78bfa']; gold=['#7a4f0b','#b7791f','#f5c542','#fde68a']
  hair=['#6b7280','#9ca3af','#cbd5e1','#e5e7eb','#ffffff']
  c.layer(U(ell(24,9,6,5),ell(24,22,13,15),poly([(11,22),(37,22),(39,40),(9,40)])),hair,22,14,16,'h')     # coque + cabelo longo
  c.layer(poly([(4,48),(8,38),(17,35),(31,35),(40,38),(44,48)]),robe,24,40,16,'r')
  c.layer(poly([(17,35),(24,44),(31,35),(29,35),(24,41),(19,35)]),gold,24,38,8,'g')
  c.layer(rect(21,31,26,36),SKIN_TAN,24,30,8,'s',-.3)
  c.layer(ell(24,22,9,11),SKIN_TAN,22,18,11,'s')
  c.layer(U(poly([(14,20),(15,13),(20,10),(28,10),(33,13),(34,20),(31,15),(26,13),(22,13),(17,15)])),hair,22,11,10,'h') # franja
  c.layer(poly([(15,14),(33,14),(33,15),(15,15)]),gold,22,13,10,'g')                       # tiara
  c.px([(23,13),(24,13),(23,12),(24,12)],'#67e8f9','gem'); c.px([(23,12)],'#e0ffff','gem')
  c.px([(16,24),(17,28),(32,22),(31,27),(15,32),(33,33)],'#ffffff','h')
  eyes(c,21,19,26,'#d97706','#3b1d06','#5b3a1e')
  c.px([(24,24),(23,25)],'#b9804f','n'); c.px([(22,28),(23,29),(24,29),(25,28)],'#9a4a3a','m')
  c.px([(18,25),(30,25)],'#e9a27a','b')
  c.px([(24,43),(23,44),(25,44),(24,45)],'#22d3ee','gem'); c.px([(24,44)],'#ecfeff','gem')
  c.px([(5,6),(42,10),(40,4),(7,15)],'#fde68a','sp'); c.px([(41,10),(43,10),(42,9),(42,11)],'#f5c542','sp')
  c.outline('#1a1026',{('h','s'):'#6b7280',('s','h'):'#6b7280',('r','s'):'#2e1065',('s','r'):'#7a4a28'}); return c
def nina():
  c=C(); hair=['#5a1d0a','#7c2d12','#a3441c','#c2622d','#df8a4f']; scarf=['#14532d','#15803d','#22c55e','#86efac']
  vest=['#14532d','#166534','#16a34a','#4ade80']; shirt=['#a8a29e','#d6d3d1','#f5f0e6','#ffffff']
  c.layer(U(ell(24,21,12,13),ell(36,32,4,8)),hair,22,16,14,'h')                 # cabelo + rabo
  c.layer(poly([(4,48),(8,38),(17,35),(31,35),(40,38),(44,48)]),shirt,24,40,16,'w')
  c.layer(U(poly([(4,48),(8,38),(17,35),(20,48)]),poly([(44,48),(40,38),(31,35),(28,48)])),vest,24,38,16,'v')
  c.layer(rect(21,31,26,37),SKIN_LT,24,30,8,'s',-.3)
  c.layer(ell(24,23,9,10),SKIN_LT,22,19,10,'s')
  c.layer(U(ell(24,14,12,6),poly([(12,15),(36,15),(35,18),(13,18)])),scarf,22,11,10,'k')  # lenço
  c.px([(36,14),(37,15),(38,16),(37,17),(39,17),(38,18),(39,19)],'#15803d','k')
  c.px([(17,17),(16,18),(16,19),(31,17),(32,18),(32,19)],'#a3441c','h')
  eyes(c,22,19,26,'#15803d','#052e16','#5a1d0a')
  c.px([(18,25),(20,26),(19,24),(29,24),(28,26),(30,25)],'#d9825e','f')       # sardas
  c.px([(24,25)],'#dda485','n'); c.px([(21,28),(22,29),(23,29),(24,29),(25,29),(26,28)],'#9f3a2e','m'); c.px([(23,30),(24,30)],'#e98c7f','m')
  c.px([(14,25),(14,26),(13,26),(15,26),(14,27)],'#f5c542','g')                # brinco de moeda
  c.px([(24,40),(24,42),(24,44)],'#f5c542','g')
  c.outline('#1c120c',{('h','s'):'#5a1d0a',('s','h'):'#5a1d0a',('k','s'):'#14532d',('k','h'):'#14532d',('v','w'):'#14532d',('w','v'):'#14532d'}); return c
def tork():
  c=C(); hair=['#0c0a09','#1c1917','#292524','#3f3a36','#57534e']; leather=['#3b1d0c','#5c2e12','#7c3f17','#9a5524','#b86f35']
  mail=['#334155','#64748b','#94a3b8','#cbd5e1']
  bumps=U(ell(24,16,14,11),*[ell(24+13*math.cos(a),15-10*math.sin(a),3.2,3.2) for a in [i*math.pi/7 for i in range(8)]])
  c.layer(bumps,hair,20,8,14,'h')
  c.px([(14,9),(15,8),(19,6),(20,5),(27,6),(12,14),(30,8)],'#44403c','h')
  c.layer(poly([(2,48),(6,37),(17,34),(31,34),(42,37),(46,48)]),mail,24,40,16,'c')
  c.layer(U(ell(9,40,8,6),ell(39,40,8,6)),leather,16,36,12,'l')
  c.px([(5,38),(9,36),(13,38),(35,38),(39,36),(43,38)],'#cbd5e1','rv')
  c.layer(rect(19,30,28,36),SKIN_DK,24,30,9,'s',-.3)
  c.layer(ell(24,22,10,11),SKIN_DK,22,18,11,'s')
  c.layer(U(ell(24,30,7,4),poly([(15,24),(16,29),(32,29),(33,24),(33,30),(15,30)])),hair,22,24,8,'b')  # barba
  c.px([(19,19),(20,19),(21,19),(22,18),(26,18),(27,19),(28,19),(29,19)],'#0c0a09','br') # sobrancelhas
  eyes(c,21,19,26,'#5b3417','#1c0f05','#2a160a','#efe6da')
  c.px([(29,16),(30,17),(30,18)],'#b07548','sc')                                # cicatriz
  c.px([(23,24),(24,25),(25,25)],'#5a331c','n'); c.px([(21,28),(22,28),(23,28),(24,28),(25,28),(26,28)],'#2a160a','m'); c.px([(22,29),(23,29),(24,29),(25,29)],'#3e2213','m')
  c.outline('#0a0806',{('s','b'):'#0c0a09',('h','s'):'#0c0a09',('l','c'):'#1e293b',('c','l'):'#3b1d0c'}); return c
out={}
for name,fn in [('lume',lume),('nina',nina),('tork',tork)]:
  g=fn().g; cols=sorted({v for r in g for v in r if v}); keys='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  pal={keys[i]:c for i,c in enumerate(cols)}; inv={c:k for k,c in pal.items()}
  out[name]={'n':N,'rows':[''.join(inv[v] if v else '.' for v in r) for r in g],'pal':pal}
  im=Image.new('RGBA',(N,N),(0,0,0,0))
  for y,r in enumerate(g):
    for x,v in enumerate(r):
      if v: im.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
  im.resize((N*8,N*8),Image.NEAREST).save(name+'.png')
json.dump(out,open('faces.json','w'))
S=Image.new('RGBA',(3*400,400),(59,42,99,255))
for i,n in enumerate(['lume','nina','tork']):
  im=Image.open(n+'.png'); S.paste(im,(i*400+8,8),im)
S.save('sheet.png')
