# Pincel das peças do mundo (chefões, regiões, objetos): o do pp.py, com a linha de dentro (sel-out) automática.
import sys,os,math
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
from pp import Cv,ell,rect,poly,U,D,thick
OUT='#141020'
CINZA=['#25283d','#47587a','#7b8aa8','#b4c0d4']; OSSO=['#7a6a8a','#b9a9b0','#e6dbc6','#fff6dc']
VERDE=['#0e301d','#1a592e','#3db841','#87f542']; MUSGO=['#17301a','#2f5a2c','#5d8a3a','#9cc455']
VERM=['#4a0a1c','#8c1a26','#cf3a34','#f58a62']; ROXO=['#2a1147','#562796','#8c4feb','#b285ff']; ROXOE=['#120a22','#26124a','#43237c','#6a3fb0']
OURO=['#733e0c','#b36b19','#f5b027','#ffea79']; MARR=['#2d1610','#532c1b','#8c5236','#b07e60']; LAR=['#5c1800','#bd420b','#f27f22','#ffb56e']
AZUL=['#10204a','#1f4a94','#3a86d8','#8fd0ff']; PEDRA=['#2e2a3a','#575468','#8b8798','#c2bfc9']; AREIA=['#6e4a2a','#a87c48','#d8b478','#f6e2b0']
ROSA=['#6a1a4a','#b03a7a','#f080b0','#ffc8de']; PRETO=['#0a0814','#181428','#2c2644','#4c4470']; AGUA=['#0f3a52','#1f6f8a','#3fb0c0','#a8f0e8']; NEVE=['#8fa4c8','#c0d2ea','#eaf4ff','#ffffff']
class T(Cv):
    # PAD: folga em volta para o contorno nunca sair cortado (o exportador apara o que sobra)
    def __init__(s,w,h,pad=4): super().__init__(w+2*pad,h+2*pad); s.dark={}; s.pad=pad
    def layer(s,f,ramp,mat,**k):
        s.dark[mat]=ramp[0]; p=s.pad
        for q in ('cx','cy'):
            if q in k: k[q]+=p
        super().layer(lambda x,y: f(x-p,y-p),ramp,mat,**k)
    def px(s,pts,col,mat='d'): super().px([(int(x)+s.pad,int(y)+s.pad) for x,y in pts],col,mat)
    def cola(s,d,ox,oy,mat='z'):   # cola um desenho pronto (rows/pal) por cima
        for y,r in enumerate(d['rows']):
            for x,ch in enumerate(r):
                if ch!='.' and d['pal'].get(ch): s.px([(x+ox,y+oy)],d['pal'][ch],mat)
    def both(s,f,ramp,mat,ax,**k):   # espelhado no eixo ax
        s.layer(f,ramp,mat+'1',**k); s.layer(lambda x,y: f(2*ax-x,y),ramp,mat+'2',**k)
    def bpx(s,pts,col,ax): s.px(pts,col); s.px([(int(2*ax-1-x),y) for x,y in pts],col)
    def end(s,out=OUT,linha=True):
        g=[r[:] for r in s.g]
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] is None:
                    if out and any(0<=x+dx<s.w and 0<=y+dy<s.h and s.g[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))): g[y][x]=out
                elif linha and s.m[y][x]!='d':
                    for dx,dy in((1,0),(0,1)):
                        X,Y=x+dx,y+dy
                        if X<s.w and Y<s.h and s.m[Y][X] not in (None,'d',s.m[y][x]) and s.m[Y][X] in s.dark: g[Y][X]=s.dark[s.m[Y][X]] if s.dark[s.m[Y][X]]!=s.g[Y][X] else OUT
        s.g=g; return s
def olho(c,x,y,w=3,h=3,cor='#24121a',luz='#ffffff',iris=None):
    c.px([(x+i,y+j) for i in range(w) for j in range(h)],cor)
    if iris: c.px([(x+i,y+h-1) for i in range(1,w)],iris)
    c.px([(x,y)],luz)
def bonito(c,x,y,branco='#ffffff',iris='#f5b027',pup='#141020',w=4,h=4):   # olho com branco, íris e pupila
    c.px([(x+i,y+j) for i in range(w) for j in range(h)],branco); c.px([(x+i,y+j) for i in range(1,w-1) for j in range(1,h)],iris)
    c.px([(x+w//2-1+i,y+j) for i in range(1) for j in range(1,h)],pup); c.px([(x+1,y+1)],'#ffffff')
def mostra(pecas,fn,S=4,n=5,bg=(74,68,104,255)):
    from PIL import Image
    ims=[]
    for k,c in pecas.items():
        im=Image.new('RGBA',(c.w,c.h),(0,0,0,0))
        for y,r in enumerate(c.g):
            for x,v in enumerate(r):
                if v: im.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
        ims.append(im)
    w=max(i.width for i in ims)+4; h=max(i.height for i in ims)+4; rows=(len(ims)+n-1)//n
    o=Image.new('RGBA',(w*n,h*rows),bg)
    for k,i in enumerate(ims): o.alpha_composite(i,((k%n)*w+(w-i.width)//2,(k//n)*h+h-i.height-2))
    o.resize((o.width*S,o.height*S),0).convert('RGB').save(fn)
