# Ícones de roupas e botas do Arsenal (N2.20): cada peça tem o próprio desenho, com as cores e os detalhes da roupa no corpo
# (src/jornada/heroi.ts). Escreve por cima das 14 peças em ars1.json. Rodar nesta pasta: python3 vestir.py (depois, ../exportar.py).
import json,os,sys
AQUI=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(AQUI,'..','mundo'))
from kit import T,ell,rect,poly,U,D,thick,OUT
P=lambda s: ['#'+c for c in s.split()]
OURO=P('9f4b05 d08a1c f5b027 ffea79'); FUNDO='#1d1730'
e=lambda f: (lambda x,y: f(32-x,y))      # espelho no meio do quadro (x=16)
def nova(): return T(32,32,pad=0)
def par(c,f,ramp,mat,**k):               # peça dos dois lados, com a mesma luz (do alto, à esquerda)
    c.layer(f,ramp,mat+'1',**k); c.layer(e(f),ramp,mat+'2',**k)
def lados(pts): return pts+[(31-x,y) for x,y in pts]
def cinto(c,x0,x1,y,cor=P('391016 5f2517 854d43'),fivela=OURO):
    c.px([(x,y) for x in range(x0,x1+1)],cor[1]); c.px([(x,y+1) for x in range(x0,x1+1)],cor[0])
    c.px([(14,y),(15,y),(16,y),(17,y)],fivela[3]); c.px([(14,y+1),(17,y+1)],fivela[2]); c.px([(15,y+1),(16,y+1)],cor[0])
def gola(c,cor,fundo=FUNDO):             # decote em V com a borda na cor do enfeite
    c.px([(x,3) for x in range(13,19)]+[(x,4) for x in range(13,19)]+[(x,5) for x in range(14,18)]+[(15,6),(16,6)],fundo)
    c.px([(12,3),(12,4),(13,5),(14,6),(15,7)],cor[3]); c.px([(19,3),(19,4),(18,5),(17,6),(16,7)],cor[2])
# ---------- roupas de pano ----------
def aprendiz():
    c=nova(); TE=P('502e23 77543c 987b57 b4a075'); EN=P('6b4423 8b5a2b b8a77e e8dcb8')
    par(c,poly([(10,3),(3,8),(1.5,15),(6.5,17),(10,12)]),TE,'m',r=7)
    c.px([(2,14),(3,15),(4,15),(5,16),(6,16)],EN[2]); c.px([(29,14),(28,15),(27,15),(26,16),(25,16)],EN[1])
    c.layer(poly([(9,19),(23,19),(26,29),(6,29)]),TE,'s',r=10)
    c.layer(poly([(10,3),(22,3),(23.5,8),(22.5,19),(9.5,19),(8.5,8)]),TE,'t',r=9)
    gola(c,EN); c.px([(15,9),(16,11),(15,13)],EN[3]); c.px([(16,9),(15,11),(16,13)],EN[1]); c.px([(15,8),(16,8)],TE[0])
    cinto(c,9,22,18)
    c.px([(11,y) for y in range(23,28)]+[(20,y) for y in range(22,28)],TE[0]); c.px([(12,24),(12,25),(12,26)],TE[3])
    c.px([(x,28) for x in range(7,25)],EN[1]); c.px([(x,28) for x in range(7,16)],EN[2])
    return c.end()
def gibao():
    c=nova(); TE=P('511a15 783d2a 9a6443 b58c61'); EN=P('6b3410 a0661c c98a3a f0c878')
    for x0,x1 in ((6,11),(11,16),(16,21),(21,26)): c.layer(poly([(x0+(2 if x0==6 else 0),20),(x1-(2 if x1==26 else 0),20),(x1,28),(x0,28)]),TE,'f%d'%x0,r=6)
    c.px([(x,27) for x in range(6,26)],EN[1]); c.px([(x,27) for x in (7,9,12,14,17,19,22,24)],EN[3])
    c.layer(poly([(10,3),(22,3),(23.5,9),(22,14),(23,20),(9,20),(10,14),(8.5,9)]),TE,'t',r=9)
    par(c,poly([(10.5,3),(5,4.5),(3,9),(4.5,12),(9.5,11)]),TE,'o',r=5)
    c.px(lados([(4,10),(6,10),(8,9)]),EN[3])
    c.px([(x,2) for x in range(12,20)]+[(12,3),(19,3)],TE[1]); c.px([(x,3) for x in range(13,19)]+[(x,4) for x in range(14,18)]+[(15,5),(16,5)],FUNDO)
    c.px([(15,y) for y in range(6,19)]+[(16,y) for y in range(6,19)],TE[0])
    for y in (7,11,15): c.px([(13,y),(18,y),(14,y+1),(17,y+1),(15,y+1),(16,y+1),(14,y+2),(17,y+2),(13,y+3),(18,y+3)],EN[2]); c.px([(13,y),(18,y)],EN[3])
    cinto(c,9,22,19)
    return c.end()
def malha():
    c=nova(); TE=P('4a4b66 747c97 95a2b9 cadcf2'); EN=P('6b2a20 8f3d1d b15429 d77647')
    par(c,poly([(10,3),(4,7),(1,17),(7,19),(10,12)]),TE,'m',r=8)
    c.layer(poly([(10,3),(22,3),(23.5,8),(23,18),(25,29),(7,29),(9,18),(8.5,8)]),TE,'t',r=12)
    for y in range(4,29):                                   # anéis da malha
        for x in range(1,31):
            if c.m[y][x] and c.m[y][x][0] in 'tm' and y%2==0 and (x+(y//2)%2*2)%4<2: c.px([(x,y)],TE[0] if (x+(y//2)%2*2)%4==0 else TE[3])
    c.px([(1,16),(2,17),(3,17),(4,18),(5,18),(6,18)],EN[2]); c.px([(30,16),(29,17),(28,17),(27,18),(26,18),(25,18)],EN[1])
    gola(c,EN); c.px([(14,7),(17,7),(15,8),(16,8)],EN[2])
    cinto(c,9,22,18)
    c.px([(15,y) for y in range(22,29)]+[(16,y) for y in range(22,29)],FUNDO); c.px([(14,y) for y in range(22,29)],EN[2]); c.px([(17,y) for y in range(22,29)],EN[1])
    c.px([(x,28) for x in range(7,15)],EN[2]); c.px([(x,28) for x in range(17,25)],EN[1])
    return c.end()
def robe(TE,EN,enfeite):                 # manto comprido, com a faixa do meio
    c=nova()
    par(c,poly([(10.5,3),(4.5,7),(.8,19),(7,21.5),(10.5,13)]),TE,'m',r=8)
    c.px([(1,18),(2,19),(3,19),(4,20),(5,20),(6,21)],EN[2]); c.px([(30,18),(29,19),(28,19),(27,20),(26,20),(25,21)],EN[1])
    c.layer(poly([(10,3),(22,3),(23,9),(22.5,15),(27,30),(5,30),(9.5,15),(9,9)]),TE,'t',r=14)
    c.px([(10,20),(9,23),(9,26),(22,20),(23,24),(23,27),(12,25),(20,26)],TE[0])
    c.px([(x,y) for y in range(8,30) for x in (15,16)],EN[2]); c.px([(14,y) for y in range(8,30)],EN[1]); c.px([(17,y) for y in range(8,30)],EN[1])
    c.px([(x,29) for x in range(5,27)],EN[2]); c.px([(x,29) for x in range(6,27,3)],EN[3])
    gola(c,EN); cinto(c,10,21,15); enfeite(c); return c.end()
def arcano():
    def est(c):
        for x,y in ((10,21),(20,19),(21,26)): c.px([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],'#ffea79'); c.px([(x,y)],'#ffffff')
        c.px([(12,11),(20,10),(8,26),(4,14),(27,13),(12,27)],'#ffea79')
    return robe(P('071074 1c3fac 3873cf 589bdc'),OURO,est)
def floresta():
    def fol(c):
        for x,y in ((9,20),(20,20),(10,25),(21,25),(4,14),(26,13)): c.px([(x,y),(x+1,y),(x+1,y-1),(x+2,y-1)],'#ecdc94'); c.px([(x,y+1),(x+1,y+1)],'#185026')
        c.px([(11,10),(12,9),(20,11),(21,10)],'#a0d468')
    return robe(P('185026 2d7733 4c9847 73b465'),P('6b5a1c 9a8a3a bca75c ecdc94'),fol)
# ---------- armaduras: peito, ombreiras em duas placas e quatro placas na cintura, como no corpo ----------
def armadura(ME,EN,TE,antes=None,depois=None,pedra=False):
    c=nova()
    if antes: antes(c)
    c.layer(poly([(9.5,18),(22.5,18),(22,26),(10,26)]),TE,'pano',r=9)
    for i,(x0,x1,y0,y1) in enumerate(((4.4,9.6,20,27),(9.6,15.4,20.5,29),(16.6,22.4,20.5,29),(22.4,27.6,20,27))):        # cintura
        c.layer(poly([(x0,y0),(x1,y0),(x1,y1-1.6),((x0+x1)/2,y1),(x0,y1-1.6)]),ME,'s%d'%i,r=7,bias=.1)
    c.px([(x,23) for x in range(5,27) if c.m[23][x] and c.m[23][x][0]=='s'],ME[1]); c.px([(x,24) for x in range(5,27) if c.m[24][x] and c.m[24][x][0]=='s'],ME[3])
    c.layer(poly([(9,4),(12.5,4),(16,7),(19.5,4),(23,4),(24.5,8),(24,14),(21.5,19.4),(10.5,19.4),(8,14),(7.5,8)]),ME,'p',r=9,bias=.1)
    c.px([(16,y) for y in range(9,19)],ME[0]); c.px([(15,y) for y in range(8,19)],ME[3])                      # vinco do peito
    c.px([(10,14),(11,15),(12,15),(13,16),(14,16),(21,14),(20,15),(19,15),(18,16),(17,16)],ME[0]); c.px([(10,15),(11,16),(12,16)],ME[3])
    c.px([(x,3) for x in range(12,20)]+[(x,4) for x in range(13,19)]+[(x,5) for x in range(14,18)],FUNDO)
    c.px([(12,4),(13,5),(14,6),(12,3)],EN[3]); c.px([(19,4),(18,5),(17,6),(19,3)],EN[2]); c.px([(15,7),(16,7)],EN[2]); c.px([(15,8),(16,8)],EN[1])
    cx=[(x,y) for x in range(10,22) for y in (19,20)]
    c.px(cx,EN[1]); c.px([(x,19) for x in range(10,19)],EN[2]); c.px([(14,19),(15,19)],EN[3]); c.px([(x,20) for x in range(18,22)],EN[0])
    if pedra:                                                                                                  # blocos de rocha
        par(c,poly([(2,4.5),(6,2.5),(10,4.5),(10.6,9.5),(8,13.5),(2.5,13),(.6,9)]),ME,'o',r=6)
    else:
        par(c,poly([(2,10),(9.6,10),(9,14.4),(5,15.4),(1.6,13.4)]),ME,'u',r=5)                                 # placa de baixo
        par(c,poly([(1,10),(1.4,6.4),(4,3.6),(8,3),(10.4,5),(10.8,10)]),ME,'o',r=6)                            # placa de cima
        c.px([(x,10) for x in range(1,11)],EN[2]); c.px([(1,10),(2,10),(3,10)],EN[3]); c.px([(x,10) for x in range(21,31)],EN[1])
    if depois: depois(c)
    return c.end()
def placas():
    return armadura(P('3f4b72 6782a9 9dc6d9 e8f4fb'),OURO,P('1d1f3b 2b3a78 3f56a8 6782c9'))
def cristal():
    ME=P('2f7fb0 67dcf2 aef4fb ffffff'); EN=P('9a3a9a d060c8 f59be8 ffd9fa')
    def a(c):
        for i,Q in enumerate(([(1,8),(1.2,2),(2.4,1),(4.6,7)],[(4.4,6),(6,1.4),(7.6,.6),(9.6,7)])): par(c,poly(Q),P('45a6ce 67dcf2 b2fbff ffffff'),'k%d'%i,r=4)
    def d(c):
        c.px([(15,10),(14,11),(15,11),(14,12),(15,12),(15,13)],EN[3]); c.px([(16,10),(17,11),(16,11),(17,12),(16,12),(16,13)],EN[1]); c.px([(15,14),(16,14)],EN[0]); c.px([(13,11),(13,12),(18,11),(18,12)],EN[0])
    return armadura(ME,EN,P('1c3a6a 235b8b 45a6ce 67dcf2'),a,d)
def montanha():
    ME=P('4a4540 7a746c a8a295 d0cbbd'); EN=P('3a5b2f 4d7c32 6aa040 a0d468')
    def d(c):
        c.px([(2,5),(3,4),(4,4),(5,3),(6,3),(7,3),(8,4),(4,5),(7,4),(3,6),(8,5),(24,4),(25,3),(26,3),(27,4),(28,5),(26,4),(23,4),(9,9),(9,10),(10,10),(22,7),(22,8),(21,8),(6,24),(6,25),(7,25),(20,27),(20,28)],'#5d9c3c')
        c.px([(4,3),(5,2),(3,5),(6,4),(25,4),(26,2),(9,8),(22,6),(6,23),(20,26)],'#a0d468')
        c.px([(5,7),(5,8),(6,9),(7,9),(7,10),(26,6),(26,7),(25,8),(25,9),(24,10),(12,10),(12,11),(13,12),(19,11),(19,12),(20,12),(12,23),(13,24),(24,22),(23,23)],ME[0]); c.px([(6,8),(8,10),(13,11),(27,7),(26,8)],ME[3])
    return armadura(ME,EN,P('3a302c 503e38 776559 988a78'),None,d,True)
def arena():
    TE=P('72091a a91f1e cb503a e88a60')
    def a(c):                                                                                                  # capa vermelha atrás
        c.layer(poly([(5,5),(27,5),(31,29),(27,31),(23,29.6),(9,29.6),(5,31),(1,29)]),TE,'capa',r=15,bias=-.1)
        c.px([(3,19),(3,22),(2,25),(4,27),(28,18),(28,22),(29,25),(27,27)],TE[0])
    def d(c):
        c.px([(x,y) for x in (15,16) for y in range(21,28)],TE[2]); c.px([(16,y) for y in range(21,28)],TE[1])
    return armadura(P('7a3a10 c0701c f0b040 ffe9a0'),TE,TE,a,d)
# ---------- botas: um par virado para o mesmo lado, a de trás um pouco mais alta ----------
def desl(f,dx,dy): return lambda x,y: f(x-dx,y-dy)
def dupla(fn,dx=14,dy=-3):
    c=nova()
    for i,(ox,oy) in enumerate(((dx,dy),(0,0))): fn(c,ox,oy,'ab'[i])
    return c.end()
def bota(TO,SO,det,topo=8,larg=8,fim=16.5,bico=0):
    # cano + pé (bico para a esquerda) + sola
    def f(c,ox,oy,k):
        q=lambda pts: [(x+ox,y+oy) for x,y in pts]
        x1=fim; x0=x1-larg; b=x0+bico
        c.layer(desl(U(poly([(x0,topo),(x1,topo),(x1-.3,20),(x1,27),(x0+1,27),(x0+.6,18)]),poly([(x0+1,19),(b-3,21.5),(b-6,23.5),(b-6.8,25.5),(b-6.8,27),(x1,27)])),ox,oy),TO,'t'+k,r=8)
        c.layer(desl(rect(b-7,27,x1-1,28),ox,oy),SO,'s'+k,r=20,rim=False); c.px(q([(x,28) for x in range(int(b-6.5),int(x1))]),SO[0])
        det(lambda pts,cor,m='d': c.px(q(pts),cor,m),lambda g,tons,m,**kk: c.layer(desl(g,ox,oy),tons,m+k,**kk))
    return f
def sapatos():
    TO=P('41211d 613224 905f40 c7ac78'); SO=P('241018 32110f 4a2a1a 613224')
    def f(c,ox,oy,k):
        q=lambda pts: [(x+ox,y+oy) for x,y in pts]
        c.layer(desl(poly([(1,25),(2,22),(6,20),(10,17.5),(12,14),(19.5,13),(20.5,17),(20.5,26),(1,26)]),ox,oy),TO,'t'+k,r=8)
        c.px(q([(x,14) for x in range(13,19)]),FUNDO); c.px(q([(12,14),(12,13),(13,13)]),TO[3])
        c.layer(desl(rect(1,26,19.5,27),ox,oy),SO,'s'+k,r=20,rim=False); c.px(q([(x,27) for x in range(1,21)]),SO[0]); c.px(q([(x,26) for x in range(1,17)]),'#7a4a2a')
        c.px(q([(8,20),(9,21),(10,18),(11,19),(12,16),(13,17)]),'#fff0d0'); c.px(q([(9,19),(11,17)]),TO[0])
        c.px(q([(5,21),(5,22),(6,23),(6,24),(6,25)]),TO[0]); c.px(q([(17,y) for y in range(17,26)]),TO[1])
    return dupla(f,10,-9)
def couro():
    TO=P('391016 6a352d 883f1e c67451'); SO=P('1c0c10 2d1610 491f26 6a352d')
    def d(p,l):
        l(rect(7.5,6,16.5,10),P('6a352d a85e41 c98a5a e6b483'),'c',r=6)
        p([(x,20) for x in range(8,17)],TO[0]); p([(x,19) for x in range(8,17)],P('491f26')[0]); p([(9,18),(12,18),(9,21),(12,21),(9,19),(9,20),(12,19),(12,20),(10,18),(11,18),(10,21),(11,21)],OURO[2]); p([(9,18),(10,18)],OURO[3]); p([(10,19),(11,19),(10,20),(11,20)],TO[0])
        p([(4,24),(5,24),(5,25),(6,26)],TO[0])
    return dupla(bota(TO,SO,d))
def ferro():
    TO=P('3f4b72 6782a9 9dc6d9 e8f4fb'); SO=P('1d1f3b 2b2c42 3f4b72 6782a9')
    def d(p,l):
        l(ell(11.8,7.5,5.4,4),TO,'j',r=5); p([(x,8) for x in range(8,16)],TO[1]); p([(x,11) for x in range(9,16)],TO[0])
        for y in (15,19): p([(x,y) for x in range(9,16)],TO[0]); p([(x,y+1) for x in range(9,13)],TO[3])
        p([(7,21),(7,22),(8,23),(8,24),(8,25),(8,26)],TO[0]); p([(4,23),(4,24),(5,25),(5,26)],TO[0])
        p([(14,13),(14,17),(14,22)],'#ffffff')
    return dupla(bota(TO,SO,d,topo=8))
def aladas():
    TO=P('b98a2a e8c860 fff0c0 ffffff'); SO=P('8a5a10 b98a2a e8c860 f8e8a0')
    def d(p,l):
        l(rect(5.5,9,12.5,11),OURO,'c',r=6)
        p([(x,21) for x in range(6,13)],OURO[1]); p([(8,20),(8,21),(8,22),(7,21),(9,21)],'#4ab0f0'); p([(8,20)],'#bfeaff')
        p([(3,24),(3,25),(4,26)],TO[0])
        # asa presa atrás do cano: três penas para cima e para trás
        l(U(poly([(10,20),(11,14),(18.6,6),(17.6,11),(18.8,11.4),(16.4,15),(17.4,15.6),(13.5,20.4)]),),P('8aa0c8 cadcf2 ffffff ffffff'),'w',r=9)
        p([(14,13),(15,12),(16,11),(13,17),(14,16),(15,15)],'#8aa0c8')
    return dupla(bota(TO,SO,d,topo=10,larg=6,fim=12.5,bico=1),13,-3)
def pantano():
    TO=P('1e3d1c 3a5b2f 5d7c48 9cb468'); SO=P('241810 3a2818 543c22 7a5a34')
    def d(p,l):
        l(rect(7,4,17,6),P('3a5b2f 5d7c48 85a069 b2b87b'),'c',r=6)
        p([(8,7),(9,7),(9,8),(12,7),(14,7),(14,8),(14,9),(15,7)],'#87c552')          # musgo pendurado
        p([(x,24) for x in (3,4,6,9,10,13)]+[(x,25) for x in range(2,17)]+[(x,26) for x in range(2,17)],'#6a4a2a'); p([(3,25),(4,25),(6,25),(9,25),(10,25)],'#8a6238')   # lama
        p([(10,15),(10,14),(11,14),(11,13),(12,13),(13,12),(12,12),(13,13)],'#b2e070'); p([(12,14),(11,15)],'#87c552'); p([(9,16)],'#b2e070')   # folha
        p([(x,19) for x in range(9,16)],TO[0])
    return dupla(bota(TO,SO,d,topo=6,larg=9),13,-2)
PECAS={'tunica-aprendiz':aprendiz,'gibao-couro':gibao,'cota-malha':malha,'manto-arcano':arcano,'armadura-placas':placas,'armadura-cristal':cristal,'manto-floresta':floresta,'armadura-montanha':montanha,'armadura-arena':arena,
 'sapatos-simples':sapatos,'botas-couro':couro,'botas-ferro':ferro,'botas-aladas':aladas,'botas-pantano':pantano}
if __name__=='__main__':
    saida=sys.argv[1] if len(sys.argv)>1 else os.path.join(AQUI,'ars1.json')
    A=json.load(open(os.path.join(AQUI,'ars1.json')))
    for k,f in PECAS.items(): A[k]['d']=f().data()
    json.dump(A,open(saida,'w')); print(len(PECAS),'peças ->',saida)
    sys.path.insert(0,os.path.join(AQUI,'..')); from sheet import sheet
    for nome,titulo,ks in (('s-roupas.png','Roupas e armaduras',list(PECAS)[:9]),('s-botas.png','Botas',list(PECAS)[9:])):
        sheet([(A[k]['nome'],A[k]['rar'],A[k]['d']) for k in ks],os.path.join(AQUI,nome),titulo,z=4,cols=5,cell=170)
