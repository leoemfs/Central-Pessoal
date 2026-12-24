# Esquilo (N2.22): sentado em 3/4, rabo curvo e peludo, noz nas patas. Luz do alto à esquerda, 4 tons por cor.
# Rodar dentro de pets2/: python3 esquilo.py (escreve esquilo.json e s-esquilo.png); depois, exportar.py em v3/.
import json, math, sys
sys.path.insert(0,'..')
OL='#141020'
W,H=54,50
def vec(a,b): return (b[0]-a[0],b[1]-a[1])
L=(-.55,-.68,.49)
class Tela:
    def __init__(s): s.g={}; s.reg={}
    def put(s,x,y,c,reg=None):
        s.g[x,y]=c
        if reg: s.reg[x,y]=reg
    def px(s,pts,c,reg=None):
        for p in pts: s.put(*p,c,reg)
def tom(v,T,cut=(.16,.46,.80)):              # luz -> um dos 4 tons (fundo, sombra, base, luz)
    return T[0] if v<cut[0] else T[1] if v<cut[1] else T[2] if v<cut[2] else T[3]
def bola(t,cx,cy,rx,ry,T,reg,n=2.0,cut=(.16,.46,.80),dy=0,only=None,k=1):
    for y in range(H):
        for x in range(W):
            u,v=(x+.5-cx)/rx,(y+.5-cy)/ry
            d=abs(u)**n+abs(v)**n
            if d<=1 and (not only or only(x,y)):
                z=math.sqrt(max(0,1-min(1,u*u+v*v)))
                t.put(x,y,tom(max(0,(u*L[0]+v*L[1])*k+z*L[2]+.12+dy),T,cut),reg)
def spline(P,n=26):
    out=[]
    Q=[P[0]]+P+[P[-1]]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for k in range(n):
            u=k/n
            out.append(tuple(.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u**3) for j in range(len(b))))
    out.append(P[-1]); return out
def rabo(t,P,T,tip):
    S=spline(P); N=len(S)
    acc=[0]
    for i in range(1,N): acc.append(acc[-1]+math.dist(S[i][:2],S[i-1][:2]))
    tot=acc[-1]
    for y in range(H):
        for x in range(W):
            best=None
            for i,(a,b,r) in enumerate(S):
                d=math.hypot(x+.5-a,y+.5-b)
                if best is None or d/r<best[0]: best=(d/r,i,d)
            q,i,d=best; a,b,r=S[i]
            i0,i1=max(0,i-2),min(N-1,i+2)
            tx,ty=vec(S[i0],S[i1]); m=math.hypot(tx,ty) or 1; tx/=m; ty/=m
            ox,oy=x+.5-a,y+.5-b; side=(ox*-ty+oy*tx)/r
            s=acc[i]
            # tufos: a borda avança em dentes, inclinados para a ponta do rabo
            dente=((s/4.6+(0 if side>0 else .5))%1)
            if q>.90+.20*dente: continue
            z=math.sqrt(max(0,1-min(1,q*q)))
            v=(ox/r*L[0]+oy/r*L[1])*.95+z*L[2]+.13
            # mechas em V, seguindo o rabo
            f=((s-abs(side)*4.2)/4.6)%1
            v+=.13 if f<.30 else -.13 if f>.74 else 0
            t.put(x,y,tom(max(0,v),tip if s>tot*.86 else T),'rabo')

def poly(P):
    def f(x,y):
        c=False;n=len(P);x+=.5;y+=.5
        for i in range(n):
            (x1,y1),(x2,y2)=P[i],P[(i+1)%n]
            if (y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1: c=not c
        return c
    return f
def forma(t,f,c,reg):
    for y in range(H):
        for x in range(W):
            if f(x,y): t.put(x,y,c(x,y) if callable(c) else c,reg)
def borda(t,a,b,c):                          # linha interna, onde a peça a encosta na b
    R=t.reg; out=[(x,y) for (x,y),r in R.items() if r==a and any(R.get((x+i,y+j))in b for i,j in((1,0),(-1,0),(0,1),(0,-1)))]
    for p in out: t.g[p]=c
def desenha(T,C,ROSA=('#c8506e','#f08aa0')):
    t=Tela(); F,D,B,Z=T
    # rabo: sobe por trás, abre e enrola para fora; a ponta é creme
    rabo(t,[(23,38.5,2.6),(16,38,4.4),(10.8,33,6),(10.4,25.5,6.9),(13,17.6,7),(12.4,10.2,6.4),(7.6,7,5),(4,10,3.9),(5.6,13.4,2.4)],T,(D,B,Z,C[2]))
    # corpo, barriga e coxa
    bola(t,28,32,7,9.4,T,'corpo')
    bola(t,29.8,33.6,4.8,7.4,C,'barriga',cut=(.0,.34,.66))
    bola(t,22.8,36.6,5,4.9,T,'coxa',dy=.06)
    # orelhas curtas, com tufo na ponta e rosa por dentro
    forma(t,poly([(21,12),(20.8,7),(21.4,4),(23,4),(25.4,7),(27,11)]),B,'or1'); forma(t,poly([(33,11),(34.8,7),(37,4),(38.6,4),(39.2,7),(39,12)]),D,'or2')
    t.px([(21,5),(21,6),(21,7),(21,8),(21,9)],Z,'or1')
    t.px([(22,7),(23,7),(22,8),(23,8),(23,9),(24,9)],ROSA[1]); t.px([(22,9),(22,10)],ROSA[0])
    t.px([(37,7),(36,7),(37,8),(36,8),(36,9),(35,9)],ROSA[1]); t.px([(37,9),(37,10)],ROSA[0])
    t.px([(20,2),(21,3),(20,3)],D,'or1'); t.px([(39,2),(38,3),(39,3)],F,'or2')
    # cabeça redonda com bochechas cheias
    bola(t,30,16,9.8,7.4,T,'cab',n=2.2,dy=.07)
    bola(t,30,18.6,10.6,5.6,T,'cab',n=2.3,dy=.1,only=lambda x,y:y>=17 and t.reg.get((x,y))!='cab')
    # focinho pequeno e bochechas creme
    bola(t,30.6,20.8,4.4,2.9,C,'foc',cut=(-.3,.2,.45))
    # olhos grandes
    for ex in (23,34):
        t.px([(ex+i,14+j) for i in range(4) for j in range(5) if not(i in(0,3) and j in(0,4))],'#24122c')
        t.px([(ex+2,14),(ex+2,15)],'#ffffff'); t.px([(ex+1,15)],'#d8d0f0'); t.px([(ex+1,17),(ex+2,17)],'#7a4210')
    t.px([(23,20),(24,20),(37,20),(38,20)],ROSA[1])
    # nariz, boca e dentinhos
    t.px([(29,19),(30,19),(31,19),(30,20)],'#3a2028'); t.px([(28,21),(29,22),(30,21),(31,22),(32,21)],'#3a2028')
    # noz
    bola(t,30.2,32.6,3.4,3.6,('#5a3010','#8a5020','#b8783a','#e0a860'),'noz')
    forma(t,lambda x,y: (27<=x<=33 and 28<=y<=29) or (28<=x<=32 and y==27),lambda x,y:'#8a5a30' if (x+y)%2 else '#5a3010','cup')
    t.px([(30,26)],'#3a2010','cup')
    # patas da frente e pés
    bola(t,26.2,31.6,2.5,2,T,'p1',dy=.12); bola(t,34.2,31.6,2.1,1.9,T,'p2',dy=.02)
    bola(t,24.4,41,4.4,1.8,T,'pe1',dy=.14); bola(t,33.4,41,3.8,1.8,T,'pe2',dy=.06)
    borda(t,'coxa',('corpo','barriga'),D); borda(t,'corpo',('cab',),F); borda(t,'corpo',('p1',),D)
    borda(t,'pe1',('coxa','barriga','corpo'),D); borda(t,'pe2',('barriga','corpo'),D)
    borda(t,'or1',('cab',),D); borda(t,'or2',('cab',),F); borda(t,'rabo',('cab','corpo','coxa','or1'),OL)
    return t
def fecha(t):
    g=dict(t.g)
    for (x,y) in list(t.g):
        for i,j in((1,0),(-1,0),(0,1),(0,-1)):
            if (x+i,y+j) not in t.g: g[x+i,y+j]=OL
    xs=[p[0] for p in g]; ys=[p[1] for p in g]; x0,y0=min(xs),min(ys)
    ks='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefgh'; inv={}; rows=[]
    for y in range(y0,max(ys)+1):
        r=''
        for x in range(x0,max(xs)+1):
            c=g.get((x,y))
            if c is None: r+='.'; continue
            if c not in inv: inv[c]=ks[len(inv)]
            r+=inv[c]
        rows.append(r)
    return {'w':len(rows[0]),'h':len(rows),'rows':rows,'pal':{k:c for c,k in inv.items()}}
CR=('#c89a78','#f0d0a8','#fff0d8','#ffffff')
PEL={'Ruivo':(('#7a2a18','#b84c18','#e87c28','#ffb458'),CR),'Cinza':(('#46425c','#706e86','#a2a2b4','#d2d2de'),('#a8a4bc','#d4d2e2','#f2f2fa','#ffffff')),'Dourado':(('#8a4e14','#c88a1c','#f0c040','#fff08a'),CR)}
if __name__=='__main__':
    from sheet import sheet
    O={k:fecha(desenha(T,C)) for k,(T,C) in PEL.items()}
    json.dump(O,open('esquilo.json','w'))
    sheet([(k,'',d) for k,d in O.items()],'s-esquilo.png','Esquilo: pelagens (3)',z=5,cols=3,cell=260)
