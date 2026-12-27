# Móveis da casa (prévia N2.23): só rascunho, ainda fora do mundo.py e do app. Na construção, desenhar cada um já no tamanho final, sem ESC.
# Rodar em outra pasta: grava um PNG por móvel e a folha mostra.png onde for chamado.
import sys,json
import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from kit import *
from objetos import quadro,tapete
_T=T; ESC=1.0
class T(_T):   # desenha na escala ESC, com contorno e luz no tamanho normal
    def __init__(s,w,h,pad=4): s.S=ESC; super().__init__(math.ceil(w*s.S),math.ceil(h*s.S),pad)
    def layer(s,f,ramp,mat,**k):
        S=s.S
        if 'r' in k: k['r']*=S
        for q in ('cx','cy'):
            if q in k: k[q]*=S
        super().layer(lambda x,y: f(x/S,y/S),ramp,mat,**k)
    def px(s,pts,col,mat='d'):
        S=s.S; out=set()
        for x,y in pts:
            x,y=int(x),int(y)
            for X in range(round(x*S),max(round(x*S)+1,round((x+1)*S))):
                for Y in range(round(y*S),max(round(y*S)+1,round((y+1)*S))): out.add((X,Y))
        super().px(list(out),col,mat)
def esc(f,k):
    def g():
        global ESC; ESC=k
        try: return f()
        finally: ESC=1.0
    return g
MAD=['#3a1c12','#6e3f22','#a8683a','#d69a5c']
FERRO=['#25283d','#47587a','#7da0c4','#cadcf2']
def lareira():
    c=T(60,62)
    c.layer(rect(9,0,50,20),PEDRA,'chamine',r=34)
    c.layer(rect(4,18,55,58),PEDRA,'corpo',r=36)
    # pedras
    for y in range(4,18,6):
        c.px([(x,y) for x in range(10,50)],PEDRA[1])
        for x in range(14+(y//6%2)*5,50,11): c.px([(x,y+k) for k in range(1,6)],PEDRA[1])
    for y in range(28,58,6):
        for x0,x1 in ((5,13),(46,55)):
            c.px([(x,y) for x in range(x0,x1)],PEDRA[1])
        k=(y//6)%2; c.px([(8+k*2,y+j) for j in range(1,6)]+[(49+k*2,y+j) for j in range(1,6)],PEDRA[1])
    c.layer(U(rect(14,34,45,57),ell(30,34,15.6,9)),['#0c0710','#1a0f16','#2b1720'],'boca',r=20)
    c.layer(D(U(rect(12,34,47,57),ell(30,34,17.8,11.2)),U(rect(14.6,34,44.4,58),ell(30,34,15.4,8.8))),['#575468','#8b8798','#c2bfc9','#e6e4ee'],'arco',r=22)
    c.layer(rect(1,17,58,22),MAD,'prat',r=34)
    c.layer(rect(1,57,58,61),PEDRA,'base',r=34)
    # fogo
    c.layer(U(ell(30,49,10,7.4),poly([(20,50),(23,38),(27,45),(30,31),(34,44),(38,37),(40,50)])),LAR,'fogo',r=10,rim=False)
    c.layer(U(ell(30,51,6.4,5),poly([(25,51),(28,44),(30,39),(33,45),(35,51)])),['#f5b027','#ffea79','#fffbe0'],'fogo2',r=7,rim=False)
    c.layer(U(thick((18,55),(41,53),4),thick((19,53),(42,56),4)),MARR,'lenha',r=12); c.px([(18,55),(42,56)],PAO3)
    # em cima: vela, vaso
    c.layer(rect(9,10,12,16),NEVE,'vela',r=4); c.px([(10,7),(11,7),(10,8),(11,8),(11,6)],'#ffea79'); c.px([(10,9),(11,9)],'#f27f22')
    c.layer(rect(43,10,47,16),AZUL,'vaso',r=5); c.px([(45,9),(45,8),(44,7),(46,7),(45,6),(43,8),(47,8)],'#3db841'); c.px([(43,6),(44,6),(43,5),(47,6),(47,5),(46,5),(45,4),(45,5)],'#ff9aa0')
    return c.end()
PAO3='#e0a04c'
def estante():
    c=T(44,66)
    c.layer(rect(0,3,43,65),MAD,'e',r=36); c.layer(rect(0,0,43,4),MAD,'t',r=24,bias=.3)
    cores=[VERM,VERDE,AZUL,ROXO,OURO,ROSA,AGUA]
    import random; R=random.Random(7)
    for i,y in enumerate((7,22,37)):
        c.layer(rect(4,y,39,y+12),['#1c0d0c','#2d1610','#3d1f16'],'v%d'%i,r=20,rim=False)
        x=5; k=i*3
        while x<37:
            if i==1 and 20<=x<32:
                if x<=22:   # globo na prateleira do meio
                    c.layer(ell(26.5,y+6,4.6,4.6),AZUL,'globo',r=5); c.px([(24,y+4),(25,y+4),(25,y+5),(27,y+7),(28,y+7),(28,y+6)],'#3db841'); c.px([(25,y+11),(26,y+11),(27,y+11),(28,y+11),(24,y+12),(29,y+12),(28,y+12),(25,y+12),(26,y+12),(27,y+12)],OURO[2])
                x=32; continue
            if i==2 and x>=27:
                c.layer(ell(33,y+9,4,3.6),LAR,'pote',r=4); c.px([(31,y+4),(33,y+2),(35,y+4),(32,y+5),(34,y+5),(33,y+4)],'#3db841'); break
            w=R.choice((2,3,3)); h=R.choice((8,9,10,11)); C=cores[k%7]; k+=R.choice((1,2,3))
            c.px([(x+a,y+12-b) for a in range(w) for b in range(h)],C[2]); c.px([(x,y+12-b) for b in range(h)],C[3]); c.px([(x+w-1,y+12-b) for b in range(h)],C[1]); c.px([(x+a,y+12-h+3) for a in range(w)],'#ffe9a0')
            x+=w+ (1 if R.random()<.25 else 0)
        c.px([(x,y+13) for x in range(4,40)],MAD[3]); c.px([(x,y+14) for x in range(4,40)],MAD[1])
    # portas embaixo
    c.layer(rect(4,53,20,62),MAD,'p1',r=12,bias=.15); c.layer(rect(23,53,39,62),MAD,'p2',r=12,bias=.15); c.px([(18,57),(18,58),(25,57),(25,58)],'#ffd84a')
    return c.end()
def poltrona():
    c=T(46,46)
    for x in (6,35): c.layer(rect(x,41,x+4,45),MARR,'pe%d'%x,r=4)
    c.layer(U(rect(8,8,37,30),ell(23,9,15.2,8.4)),VERDE,'enc',r=24)
    c.layer(rect(8,27,37,35),['#1a592e','#3db841','#6fe04a','#a8ff70'],'ass',r=20,bias=.05)
    c.layer(rect(5,34,40,41),VERDE,'saia',r=24)
    c.layer(U(ell(5.5,24,5.4,4.8),rect(1,24,9,40)),VERDE,'b1',r=12,bias=.1); c.layer(U(ell(40.5,24,5.4,4.8),rect(36,24,44,40)),VERDE,'b2',r=12)
    c.px([(x,y) for x in (17,23,29) for y in range(6,26)],VERDE[1])
    c.layer(poly([(15,20),(27,17),(30,28),(18,30)]),OURO,'alm',r=9); c.px([(22,22),(23,23),(22,24),(21,23)],'#fffbe0')
    return c.end()
def mesinha():
    c=T(34,34)
    c.layer(rect(15,14,19,29),MAD,'p',r=9); c.layer(U(thick((17,28),(6,33),3.4),thick((17,28),(28,33),3.4)),MAD,'pp',r=12)
    c.layer(U(ell(17,13.4,16,3.8)),MAD,'t',r=18,bias=.25)
    c.layer(rect(7,8,18,11),VERM,'l1',r=8); c.layer(rect(8,4,17,7),AZUL,'l2',r=8); c.px([(18,9),(18,10),(17,5),(17,6)],'#fff6dc')
    c.layer(rect(23,6,26,11),NEVE,'v',r=4); c.px([(24,3),(25,3),(24,4),(25,4),(25,2)],'#ffea79'); c.px([(24,5),(25,5)],'#f27f22')
    return c.end()
def armadura():   # armadura em pé, para o canto
    c=T(34,66)
    c.layer(rect(4,60,29,65),MAD,'base',r=16)
    c.layer(thick((29,8),(29,60),2.6),MARR,'cabo',r=30); c.layer(poly([(29,0),(33,8),(29,13),(25,8)]),FERRO,'lanca',r=7)
    for x in (9,18): c.layer(rect(x,42,x+6,60),FERRO,'pn%d'%x,r=11)
    c.layer(U(poly([(6,22),(27,22),(24,43),(9,43)])),FERRO,'t',r=15); c.layer(poly([(12,22),(21,22),(19,42),(14,42)]),VERM,'faixa',r=13)
    c.layer(ell(6.5,24,5,5),FERRO,'o1',r=6); c.layer(ell(26.5,24,5,5),FERRO,'o2',r=6)
    c.layer(rect(3,28,8,40),FERRO,'br1',r=8); c.layer(rect(25,28,30,38),FERRO,'br2',r=8)
    c.layer(rect(8,40,25,43),OURO,'cinto',r=10)
    c.layer(U(ell(16.5,14,7,7.4),rect(10,14,23,20)),FERRO,'elmo',r=9); c.px([(x,14) for x in range(12,22)]+[(x,15) for x in range(12,22)],'#141020'); c.px([(16,y) for y in range(16,20)]+[(17,y) for y in range(16,20)],FERRO[0])
    c.layer(poly([(15,7),(13,1),(19,-1),(23,3),(20,7)]),VERM,'pluma',r=6)
    return c.end()
def planta():
    c=T(32,46)
    for a,b,w in (((16,32),(5,14),5),((16,32),(27,12),5),((16,32),(16,4),6),((16,32),(2,24),4.4),((16,32),(30,23),4.4),((16,30),(10,8),4.6),((16,30),(22,7),4.6)):
        c.layer(U(thick(a,b,w*.55),ell(b[0],b[1],w*.72,w*1.05),ell((a[0]+b[0])/2,(a[1]+b[1])/2,w*.62,w*.9)),VERDE,'f%s'%(b,),r=11)
    c.layer(poly([(6,31),(26,31),(23,45),(9,45)]),LAR,'v',r=12); c.layer(rect(4,28,27,32),LAR,'vb',r=13,bias=.15); c.px([(10,37),(12,39),(14,37),(16,39),(18,37),(20,39),(22,37)],'#ffd9a8')
    return c.end()
def lustre():
    c=T(48,26)
    c.px([(23,y) for y in range(0,10)]+[(24,y) for y in range(0,10)],OURO[1]); c.px([(23,y) for y in range(0,10,2)],OURO[3])
    c.layer(D(ell(24,14,19,6.6),ell(24,11.6,17,5.4)),OURO,'a',r=20); c.layer(ell(24,18.6,4,3.6),OURO,'b',r=4); c.px([(24,23),(24,24)],'#67e8f9')
    for x in (6,15,24,33,42):
        y=9 if x in (6,42) else 11
        c.layer(rect(x-1,y,x+1,y+4),NEVE,'v%d'%x,r=3); c.px([(x-1,y-2),(x,y-2),(x-1,y-1),(x,y-1),(x,y-3)],'#ffea79'); c.px([(x-1,y-1)],'#f27f22')
    return c.end(linha=False)
def trofeus():   # prateleira de parede com três prêmios
    c=T(46,26)
    c.layer(rect(0,19,45,22),MAD,'p',r=24,bias=.2); c.px([(6,23),(6,24),(7,23),(39,23),(39,24),(38,23)],MAD[1])
    c.layer(U(poly([(3,4),(15,4),(12,12),(6,12)]),rect(8,12,10,16),rect(5,16,13,18)),OURO,'c1',r=9); c.px([(8,7),(9,7),(8,8),(9,8)],'#fffbe0')
    c.layer(poly([(23,2),(28,7),(26,18),(20,18),(18,7)]),['#1f6f8a','#3fb0c0','#8ff0f4','#e8ffff'],'cr',r=9)
    c.layer(U(ell(37,11,5.4,6),rect(33,14,40,18)),PEDRA,'ovo',r=7); c.px([(35,8),(39,11),(36,13),(38,7)],ROXO[2])
    return c.end()
def relogio():
    c=T(24,66)
    c.layer(U(rect(2,4,21,18),poly([(1,5),(12,-3),(22,5)])),MAD,'c',r=14); c.layer(rect(4,18,19,56),MAD,'m',r=26); c.layer(rect(1,56,22,65),MAD,'b',r=14)
    c.layer(ell(12,12,6.6,6.6),NEVE,'f',r=8,bias=.1); c.px([(11,y) for y in range(8,13)]+[(12,12),(13,12),(14,12)],'#24121a'); c.px([(11,6),(12,6),(11,17),(12,17),(6,11),(6,12),(17,11),(17,12)],OURO[1])
    c.layer(rect(7,22,16,52),['#0c0710','#1a0f16','#2b1720'],'v',r=20,rim=False); c.px([(12,y) for y in range(22,42)],OURO[2]); c.layer(ell(12,44,3.4,3.4),OURO,'p',r=3.4)
    return c.end()
def cama():   # cama de gente, de lado
    c=T(78,46)
    c.layer(rect(2,8,8,45),MAD,'cab',r=22); c.layer(rect(70,20,76,45),MAD,'pe',r=16); c.layer(rect(6,34,72,41),MAD,'est',r=36)
    c.layer(U(rect(9,24,69,35),ell(12,29,4,5)),NEVE,'col',r=34); c.layer(ell(17,22,9,5),NEVE,'trav',r=9,bias=.2)
    c.layer(U(rect(27,21,70,37),ell(28,29,4,8)),ROXO,'cob',r=26); c.layer(rect(25,21,31,37),['#8c4feb','#b285ff','#e0ccff','#ffffff'],'dob',r=9)
    for x,y in ((38,26),(48,29),(58,26),(43,33),(53,34),(64,31)): c.px([(x,y),(x+1,y),(x,y+1),(x+1,y+1)],'#ffd84a')
    return c.end()
P={'lareira':lareira,'estante':estante,'poltrona':poltrona,'mesinha':mesinha,'armadura':armadura,'planta':planta,'lustre':lustre,'trofeus':trofeus,'relogio':relogio,'cama':cama,'quadro':quadro,'tapete':tapete}
for k,v in dict(estante=1.4,lareira=1.32,armadura=1.3,relogio=1.36,poltrona=1.25,mesinha=1.2,planta=1.15,cama=1.2,trofeus=1.1,lustre=1.2).items(): P[k]=esc(P[k],v)
if __name__=='__main__':
    from PIL import Image
    mostra({k:f() for k,f in P.items()},'mostra.png',5,6)
    W={}
    for k,f in P.items():
        c=f(); im=Image.new('RGBA',(c.w,c.h),(0,0,0,0))
        for y,r in enumerate(c.g):
            for x,v in enumerate(r):
                if v: im.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
        im=im.crop(im.getbbox()); im.save(k+'.png'); W[k]=im.size
    print(W)
