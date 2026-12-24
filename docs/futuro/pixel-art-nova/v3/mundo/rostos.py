# Rostos 50×50 da Mestra Lume e da Nina, no mesmo quadro roxo do Tork (v3/rostos/tork.json). Usado por mundo.py.
from kit import *
import json
TORK=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','rostos','tork.json')))
N=50
def quadro():
    g=[[TORK['pal'].get(c) for c in r] for r in TORK['rows']]; o=[[None]*N for _ in range(N)]
    for y in range(N):
        for x in range(N):
            if 4<=x<=45 and 4<=y<=45: o[y][x]='#4a277a'; continue
            Y=12 if 6<=y<=43 else y      # os ombros do Tork cobrem a moldura: repete um trecho limpo
            o[y][x]=g[Y][x]
            if y in (2,3) and 7<=x<=42: o[y][x]='#15042d' if y==2 else '#3f2460'
            if y in (46,47) and 5<=x<=44: o[y][x]='#3f2460' if y==46 else '#15042d'
    # luz de fundo suave atrás da cabeça
    for y in range(4,46):
        for x in range(4,46):
            d=((x-25)/17)**2+((y-20)/18)**2
            if d<1 or (d<1.35 and (x+y)%2==0): o[y][x]='#5c3492'
    return o
class R(T):
    def __init__(s): super().__init__(N,N,0)
    def moldura(s):
        q=quadro(); s.end()
        for y in range(N):
            for x in range(N):
                dentro=3<=x<=46 and 3<=y<=46
                if not (dentro and s.g[y][x]): s.g[y][x]=q[y][x]
        return s
def olhos(c,y,lx,rx,iris,claro,pest):
    for k,x in ((0,lx),(1,rx)):                       # 5 de largura: cílio, branco, íris de 2, brilho
        c.px([(x+i,y) for i in range(5)],pest); c.px([(x-1 if k==0 else x+5,y+1)],pest)
        c.px([(x+i,y+j) for i in range(5) for j in (1,2,3)],'#fff8f0'); c.px([(x+i,y+1) for i in range(5)],'#d8c8dc')
        ix=x+1+k*0; c.px([(ix+i,y+j) for i in (0,1,2) for j in (1,2,3)],iris); c.px([(ix+1,y+1),(ix+1,y+2),(ix,y+1),(ix+2,y+1)],'#1a0f1e'); c.px([(ix+1,y+3),(ix+2,y+3)],claro); c.px([(ix,y+1)],'#ffffff')
        c.px([(x+i,y+4) for i in range(1,4)],pest if False else '#00000000')
def lume():
    c=R(); PELE=['#6e3a2c','#a3654a','#cf9068','#efbf94','#fbdcb8']; H=['#4c4868','#7f7d9e','#b7b8d0','#e6e6f2','#ffffff']
    RB=['#2a1147','#562796','#8c4feb','#b285ff']
    c.layer(U(ell(25,7.5,6.6,5)),H,'coque',r=7); c.layer(rect(20,11,29,12),OURO,'fitaq',r=6)
    c.layer(U(ell(25,21,14,13.5),poly([(11,20),(39,20),(42,38),(37,44),(13,44),(8,38)])),H,'tras',r=17)
    c.layer(poly([(1,50),(4,40),(14,34.5),(36,34.5),(46,40),(49,50)]),RB,'manto',r=19)
    c.layer(rect(21,30,28,37),PELE,'pesc',r=8,bias=-.55)
    c.layer(poly([(14,35),(19,33),(25,41.5),(31,33),(36,35),(28,46),(22,46)]),OURO,'gola',r=12)
    c.layer(poly([(20,35),(30,35),(25,41)]),PELE,'colo',r=8,bias=-.2)
    c.layer(ell(25,45,2.6,2.6),AGUA,'broche',r=2.4); c.px([(24,44)],'#ffffff')
    c.layer(U(ell(25,20.5,9.6,9),ell(25,24.5,8.4,8.4)),PELE,'rosto',r=12,bias=.12)
    # franja repartida e mechas do lado
    c.layer(D(U(ell(25,16,11.8,9),ell(25,14,11.4,8)),U(ell(20.5,22,6.4,8.6),ell(30,22,6.2,8.4),rect(17,23,33,40))),H,'franja',r=11)
    c.layer(poly([(13,17),(16,18),(15.5,26),(17,34),(13,38),(10,33),(11,24)]),H,'me',r=9); c.layer(poly([(37,17),(34,18),(34.5,26),(33,34),(37,38),(40,33),(39,24)]),H,'md',r=9)
    c.px([(25,10),(24,11),(24,12),(23,13),(22,14),(27,11),(28,12),(29,13),(30,14)],H[1]); c.px([(12,24),(12,28),(13,31),(38,24),(38,28),(37,31),(21,6),(23,5),(27,8),(28,9)],H[1])
    # sobrancelhas, olhos, óculos
    c.px([(18,17),(19,16),(20,16),(21,16),(22,17),(28,17),(29,16),(30,16),(31,16),(32,17)],H[1])
    for x in (18,28):
        c.px([(x+i,20) for i in range(4)],'#3a1c1c'); c.px([(x,21),(x+3,21),(x,22),(x+3,22)],'#fff6ee'); c.px([(x+1,21),(x+2,21),(x+1,22),(x+2,22)],'#c06a18'); c.px([(x+1,21)],'#2a1010'); c.px([(x+2,22)],'#2a1010'); c.px([(x+1,21)],'#ffffff'); c.px([(x+2,21)],'#2a1010'); c.px([(x+1,22)],'#7a3a10')
        c.px([(x+i,18) for i in range(-0,4)]+[(x+i,24) for i in range(0,4)]+[(x-2,y) for y in (20,21,22)]+[(x+5,y) for y in (20,21,22)]+[(x-1,19),(x+4,19),(x-1,23),(x+4,23)],OURO[2]); c.px([(x,18),(x+1,18),(x-1,19),(x-2,20)],OURO[3]); c.px([(x+4,23),(x+5,22),(x+3,24)],OURO[1])
    c.px([(24,20),(25,20),(15,20),(34,20),(35,20)],OURO[2])
    # nariz, rugas gentis, boca
    c.px([(25,24),(26,24),(26,25)],PELE[1]); c.px([(24,25),(24,24)],PELE[4]); c.px([(18,26),(19,27),(31,27),(32,26)],PELE[1]); c.px([(18,25),(19,25),(31,25),(32,25)],'#e89a80')
    c.px([(22,28),(23,29),(24,29),(25,29),(26,29),(27,29),(28,28)],'#8c3a3a'); c.px([(24,30),(25,30),(26,30)],'#d98068'); c.px([(24,32),(25,32),(26,32)],PELE[1])
    c.px([(15,28),(15,29)],OURO[2]); c.px([(35,28),(35,29)],OURO[2]); c.px([(15,30),(35,30)],'#4af0e0')
    c.px([(8,42),(12,40),(40,41),(43,44),(7,45),(36,44),(13,44)],'#ffea79')
    return c.moldura()
def nina():
    c=R(); PELE=['#8a4a3c','#cf8a6c','#f4c09c','#ffe0c4','#fff2e2']; H=['#3a1012','#7a2c1c','#b9532e','#ea8b4e']
    c.layer(U(ell(25,20,13.6,13.4),poly([(12,20),(38,20),(38,32),(12,32)])),H,'tras',r=15)
    c.layer(U(thick((37,24),(40,33),7),thick((40,32),(38,41),6),thick((38,40),(35,46),4)),H,'tranca',r=12)      # trança no ombro
    c.layer(poly([(1,50),(4,41),(14,35.5),(36,35.5),(46,41),(49,50)]),['#8f7f96','#c9bccb','#f2ebe6','#ffffff'],'blusa',r=19)
    c.layer(poly([(4,50),(8,39),(15,35),(21,50)]),VERDE,'ce',r=12); c.layer(poly([(46,50),(42,39),(35,35),(29,50)]),VERDE,'cd',r=12)
    c.layer(rect(21,30,28,37),PELE,'pesc',r=8,bias=-.5); c.layer(poly([(19,36),(31,36),(25,43)]),PELE,'colo',r=8,bias=-.1)
    c.layer(U(thick((37,24),(40,33),6.4),thick((40,32),(38,41),5.4),thick((38,40),(35,45),3.4)),H,'tranca2',r=11)
    for x,y in ((38,28),(40,32),(40,36),(38,40)): c.px([(x-2,y),(x-1,y+1),(x,y+1),(x+1,y),(x+2,y-1)],H[0])
    c.layer(rect(35,43,38,44),VERDE,'laco',r=3)
    c.layer(U(ell(25,20.5,9.6,9),ell(25,24.8,8.2,8.2)),PELE,'rosto',r=12,bias=.15)
    # cabelo da frente e lenço verde com moedas
    c.layer(poly([(14,16),(24,15),(19,20),(17,25),(15.5,30),(13,26)]),H,'fe',r=8); c.layer(poly([(36,16),(27,15),(32,19),(33.5,25),(35,29),(37,25)]),H,'fd',r=8)
    c.layer(U(D(ell(25,15,13.6,11.4),rect(0,16,50,50)),poly([(11.4,14),(38.6,14),(38.2,18.4),(25,15.4),(11.8,18.4)])),['#0e301d','#1f7a3c','#3fbe52','#a5f07a'],'lenco',r=13)
    c.px([(17,8),(18,8),(19,7),(26,6),(27,6),(31,9),(32,10),(22,10),(23,10),(14,12),(35,13)],'#1f7a3c')
    for i,(x,y) in enumerate(((13,16),(16,15),(19,14),(22,14),(25,14),(28,14),(31,14),(34,15),(37,16))): c.px([(x,y),(x,y+1)],OURO[2]); c.px([(x,y)],OURO[3])
    c.layer(poly([(37,12),(44,9),(43,14),(46,18),(39,17)]),['#0e301d','#1f7a3c','#3fbe52','#a5f07a'],'no',r=6)
    # sobrancelhas, olhos vivos, sardas
    c.px([(18,18),(19,17),(20,17),(21,18),(29,18),(30,17),(31,17),(32,18)],H[1])
    for x in (18,28):
        c.px([(x+i,20) for i in range(5)],'#3a1012'); c.px([(x-1,21) if x==18 else (x+5,21)],'#3a1012')
        c.px([(x+i,y) for i in range(5) for y in (21,22,23)],'#fffaf4'); c.px([(x+i,y) for i in (1,2,3) for y in (21,22,23)],'#1f8a44'); c.px([(x+2,21),(x+2,22),(x+3,21)],'#08200f'); c.px([(x+1,21)],'#ffffff'); c.px([(x+2,23),(x+3,23)],'#6ae07a'); c.px([(x,23),(x+4,23)],PELE[2]); c.px([(x+i,24) for i in (1,2,3)],PELE[1])
    c.px([(17,26),(19,25),(20,27),(31,27),(32,25),(33,26),(18,27),(32,27)],'#d98a5e'); c.px([(18,26),(19,26),(31,26),(32,26)],'#f5a58c')
    c.px([(25,25),(26,25)],PELE[1]); c.px([(24,24),(24,25)],PELE[4])
    c.px([(21,27),(22,28),(28,28),(29,27)],'#8c2a30'); c.px([(23,28),(24,28),(25,28),(26,28),(27,28)],'#ffffff'); c.px([(23,29),(24,29),(25,29),(26,29),(27,29)],'#b03a40'); c.px([(24,30),(25,30),(26,30)],'#e88a7a')
    c.px([(14,27),(13,28),(13,29),(14,30),(15,29),(15,28)],OURO[2]); c.px([(14,27),(13,28)],OURO[3])
    c.px([(25,44),(25,47)],OURO[1]); c.px([(24,44),(24,47)],OURO[3])
    return c.moldura()
def tork():
    c=R(); c.g=[[TORK['pal'].get(ch) for ch in r] for r in TORK['rows']]; return c
ROSTOS={'lume':lume,'nina':nina,'tork':tork}
if __name__=='__main__': mostra({k:f() for k,f in ROSTOS.items()},sys.argv[1],8,3)
