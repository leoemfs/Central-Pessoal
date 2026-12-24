# Personagem vestido em camadas (N2.19, Fase 1): corpo-base do rei arqueiro sem a coroa + roupas, botas, elmos, armas e colares.
# Cada camada sai com letras de papel (pele, cabelo, tecido, enfeite, bota, calça); o app troca as cores (src/jornada/heroi.ts).
# Rodar nesta pasta: python3 heroi.py -> heroi.json
import json,sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
from pp import Cv,ell,rect,poly,U,D,thick
W,H,OX,OY=60,86,5,10      # quadro final; (OX,OY) = onde o corpo-base entra
OUT='#141020'
base=json.load(open('../final/personagem.json')); R=base['rows']; P=base['pal']
# letras de papel
PELE={'c':'a','E':'b','W':'c','S':'d','K':'d','D':'c','N':'d'}
TEC={'k':'t','H':'s','T':'r','A':'q','a':'q','V':'q','M':'q','X':'q','I':'v','D':'k','E':'w','c':'w','W':'k','S':'k','e':'w','b':'q','Y':'O','O':'O'}
ENF={'C':'x','U':'w','P':'v','L':'v','J':'u','R':'u','B':'u'}
CINTO={'G':'1','N':'2','F':'2','K':'3','Q':'1','B':'3','S':'3','d':'1','f':'1'}
BOTA={'G':'E','N':'F','F':'F','Q':'D','B':'G','S':'H','K':'G','W':'I','E':'I','P':'I'}
def sem(x,y,c):
    if c=='.' : return None
    if c in 'YO': return 'O'
    if y<17: return None                         # coroa vira peça separada
    if 17<=y<=31 and not (y>=31 and (x<14 or x>28)):
        if c in 'ab': return 'h'
        if c=='d': return 'e'
        if c in 'fh': return 'i'
        if c in 'eg': return 'W'
        if c=='i': return 'l'
        return PELE.get(c,'b')
    if y>=61: return BOTA.get(c,'O' if c in 'aVd' else 'F') if c not in 'aV' else 'P'
    if (x<=8 and y>=41) or (x<=5 and y>=37) or (x>=41 and 38<=y<=48 and c in 'EWcSKYO'): return PELE.get(c,'b')
    if y>=55 and c in 'aVb': return 'Q' if c=='V' else 'P'
    if y>=49 and 22<=x<=26 and c in 'aS': return 'P'
    if 32<=y<=34 and 17<=x<=25 and c in 'QSK': return 'd'
    if c in ENF: return ENF[c]
    if c in CINTO: return CINTO[c]
    return TEC.get(c,'r')
g=[[None]*W for _ in range(H)]
for y,r in enumerate(R):
    for x,c in enumerate(r): 
        v=sem(x,y,c)
        if v and y>=17: g[y+OY][x+OX]=v
def cel(x,y,v): g[y+OY][x+OX]=v
for y in (37,38,39):                            # pontinhos soltos da imagem em volta das mãos
    for x in range(0,6): cel(x,y,None)
for x in range(0,3): cel(x,48,None)
for x in range(44,50): cel(x,48,None)
cel(0,47,None); cel(9,47,'O')
for x in range(1,8): cel(x,47,'O')
for x in range(42,50): cel(x,47,'O')
crown=[[None]*W for _ in range(H)]
for y,r in enumerate(R[:17]):
    for x,c in enumerate(r):
        if c!='.': crown[y+OY][x+OX]=c
def lay(fn,out=OUT,inner=None):
    c=Cv(W,H,OY); 
    # x do corpo-base começa em OX
    s=type('S',(),{})()
    s.c=c
    s.f=lambda f,ramp,mat,**k: c.layer(lambda x,y: f(x-OX,y),ramp,mat,**({**k,**({'cx':k['cx']+OX} if 'cx' in k else {})}))
    s.p=lambda pts,col,mat='d': c.px([(x+OX,y) for x,y in pts],col,mat)
    fn(s)
    if out: c.outline(out,inner)
    return c.g
def crop(g):
    ys=[y for y in range(H) if any(g[y])]; xs=[x for x in range(W) if any(g[y][x] for y in range(H))]
    return min(xs),min(ys),[r[min(xs):max(xs)+1] for r in g[min(ys):max(ys)+1]]
L={}
def put(name,g): L[name]=g
face=ell(21.5,26,9.3,8.2)
# ---------- cabelo ----------
CAB=['j','h','h','J']
def cabelo_m(s):
    s.f(D(U(ell(21.5,19.5,12.2,11.5),rect(10,17,12,22),rect(31,17,32,24)),U(rect(13,21,30,40),poly([(15,22),(18,19.4),(24,19.4),(29,20.4),(30,22)]))),CAB,'c',r=9)
    s.p([(15,12),(16,11),(17,11),(18,10),(14,13),(20,12),(21,11),(22,11)],'J')
    s.p([(24,9),(25,10),(26,12),(27,14),(28,17)],'j'); s.p([(13,16),(14,17),(17,16),(18,17)],'j')
def cabelo_f(s):
    s.f(D(U(ell(21.5,19.5,13,12),poly([(8.6,18),(14,18),(14,36),(12,41),(7.5,40),(7.6,28)]),poly([(29.4,18),(34.6,18),(35.6,28),(35.8,40),(31,41),(29.2,36)])),
        U(rect(14,21,28,45),poly([(14,23),(17,20.2),(21,19.4),(26,20),(29,23)]))),CAB,'c',r=11)
    s.p([(15,11),(16,10),(17,10),(18,9),(14,12),(20,11),(21,10),(9,24),(9,25),(9,26),(9,29),(9,30)],'J')
    s.p([(24,9),(25,10),(26,12),(27,14),(28,17),(12,28),(12,29),(12,33),(31,27),(31,28),(33,31),(33,32),(32,36)],'j')
put('cabeloM',lay(cabelo_m)); put('cabeloF',lay(cabelo_f))
# rosto feminino: sobrancelha fina, cílios, boca e bochecha rosada
def rosto_f(s):
    s.p([(x,21) for x in range(14,20)]+[(x,21) for x in range(24,30)],'b')
    s.p([(15,20),(16,20),(17,20),(18,20),(25,20),(26,20),(27,20),(28,20)],'h')
    s.p([(12,23),(13,22),(30,22),(31,23)],'e'); s.p([(20,28),(23,28)],'b'); s.p([(21,29),(22,29),(20,29)],'l')
    s.p([(14,27),(15,27),(27,27),(28,27)],'z')
put('rostoF',lay(rosto_f,None))
def topo_rosto(s):   # testa por baixo do cabelo (o corpo-base tem cabelo reto ali)
    s.p([(x,y) for y in (17,18,19) for x in range(12,31)],'h')
put('testa',lay(topo_rosto,None))
# ---------- roupas ----------
TE=['q','r','s','t']; TR=['u','v','w','x']; ME=['m','n','o','y']
def manto(s):
    s.f(poly([(11.5,49),(33,49),(36,68),(32,70),(21.5,70.5),(12,70),(7.5,68)]),TE,'t',r=14,bias=-.05)
    s.p([(14,55),(14,58),(13,61),(13,64),(12,67),(18,56),(18,60),(17,63),(17,66),(28,56),(29,60),(29,63),(30,66)],'q')
    s.p([(x,y) for y in range(49,71) for x in (22,23,24)],'v'); s.p([(22,y) for y in range(49,71)],'w'); s.p([(24,y) for y in range(49,71)],'u')
    s.p([(x,69) for x in range(10,34)],'v'); s.p([(x,69) for x in range(10,34,3)],'x')
put('manto',lay(manto))
def estrelas(s): s.p([(16,57),(30,58),(15,64),(31,65),(18,40),(28,42),(19,67),(27,54)],'x')
put('estrelas',lay(estrelas,None))
def folhas(s):
    for x,y in [(15,58),(29,56),(16,65),(30,64),(18,40),(28,43)]: s.p([(x,y),(x+1,y-1)],'x'); s.p([(x+1,y)],'q')
put('folhas',lay(folhas,None))
def ombros(s):
    s.f(ell(9.2,36,5.6,4.6),ME,'a',r=5); s.f(ell(33.8,36,5.6,4.6),ME,'a',r=5)
    s.p([(5,38),(6,39),(7,39),(8,40),(9,40),(10,40),(11,39),(12,39)],'v'); s.p([(30,39),(31,39),(32,40),(33,40),(34,40),(35,39),(36,39),(37,38)],'v')
    s.p([(9,35),(33,35)],'x'); s.p([(9,36),(33,36)],'u')
put('ombros',lay(ombros))
def peito(s):
    s.f(U(poly([(15,36),(20,37.5),(23.5,39),(27,37.5),(30,36),(31,43),(28,47),(23.5,48),(18,47),(14.5,43)])),ME,'p',r=9)
    s.p([(23,y) for y in range(39,48)],'m'); s.p([(24,y) for y in range(39,48)],'y')
    s.p([(16,44),(17,45),(18,45),(29,44),(28,45),(27,45)],'m')
    s.p([(22,40),(23,40),(24,40),(25,40),(23,41),(24,41)],'v'); s.p([(23,40)],'x')
    for x0,x1 in ((12,16),(17,21),(26,30),(31,34)): s.f(poly([(x0,49.5),(x1+1,49.5),(x1+1,55),((x0+x1)/2+.5,57),(x0,55)]),ME,'s%d'%x0,r=4)
    # joelheiras
    s.f(ell(15.5,59.5,3.6,2.8),ME,'j1',r=3); s.f(ell(28.5,59.5,3.6,2.8),ME,'j2',r=3)
put('placa',lay(peito,OUT,{('p','s12'):'m'}))
def malha(s):
    s.p([(x,y) for y in range(36,55) for x in range(12,34) if (x+(y//2)*1)%3==0 and y%2==0],'q')
    s.p([(x,y) for y in range(37,46) for x in list(range(5,11))+list(range(33,40)) if (x+(y//2))%3==0 and y%2==0],'q')
put('malha',lay(malha,None))
def costura(s):
    s.p([(18,38),(18,40),(18,42),(18,44),(28,38),(28,40),(28,42),(28,44)],'w')
    s.p([(21,37),(25,38),(22,38),(24,37),(21,41),(25,42),(22,42),(24,41)],'x')
put('costura',lay(costura,None))
def cristais(s):
    for P_ in ([(5,33),(7,26),(9.5,33)],[(9,32),(12,27),(13,33)],[(31,33),(32,27),(35,32)],[(34,33),(37,26),(39,33)]): s.f(poly(P_),['n','o','y','y'],'k%d'%P_[0][0],r=4)
put('cristais',lay(cristais))
def musgo(s): s.p([(6,33),(7,32),(8,32),(9,33),(10,32),(7,33),(33,32),(34,32),(35,33),(36,33),(34,33),(17,37),(18,38),(28,46),(29,45)],'#5d9c3c'); s.p([(8,33),(33,33),(36,34),(6,34)],'#87c552')
put('musgo',lay(musgo,None))
def capa(s):
    s.f(poly([(12,33),(32,33),(38.5,66),(33,68),(27,66.5),(21.5,68.5),(15,66.5),(10,68),(5,66)]),['q','q','r','s'],'cp',r=20)
    s.p([(9,60),(9,62),(8,64),(35,58),(35,61),(36,64)],'O')
put('capa',lay(capa))
# ---------- botas ----------
def sapato(s):   # sapato baixo: a canela vira calça
    s.p([(x,y) for y in range(61,67) for x in range(11,18)],'P'); s.p([(x,y) for y in range(61,66) for x in range(26,32)],'P')
    s.p([(12,y) for y in range(61,66)]+[(13,y) for y in range(61,65)]+[(27,y) for y in range(61,65)],'Q')
put('canela',lay(sapato))
def asas(s):
    for sx in (0,1):
        f=(lambda x: x) if not sx else (lambda x: 43-x)
        s.p([(f(x),y) for x,y in [(9,62),(8,61),(7,60),(6,59),(5,58),(8,62),(7,61),(6,60),(9,63),(8,63),(7,62),(6,61),(5,60),(8,64),(7,63),(6,63),(9,64),(9,65),(8,65)]],'#ffffff')
        s.p([(f(x),y) for x,y in [(7,63),(8,64),(6,62),(9,65)]],'#9ab0d0')
put('asas',lay(asas))
# ---------- elmos (cores próprias) ----------
def capuz(s):
    COU=['#3b150f','#5b211a','#8c5236','#ae8259']
    s.f(D(U(ell(21.5,20,14.6,14.2),poly([(8,24),(35,24),(37,35),(30,37),(13,37),(6,35)]),poly([(19,8),(22,2.5),(26,7)])),ell(21.5,24.8,9.6,7.8)),COU,'c',r=12)
    s.p([(x,y) for x,y in [(12,20),(13,18),(15,17),(30,18),(31,20),(28,17)]],'#3b150f')
    s.p([(22,34),(22,35),(21,34)],'#d8994b')
put('capuz',lay(capuz))
def elmo(s):
    FE=['#5a5e7b','#8a96b0','#a5b5c8','#dfe8f2']; VE=['#7f0d1b','#c43a2c','#d67151']
    s.f(D(U(ell(21.5,20,13.4,13.4),rect(8,19,34,29),poly([(8,29),(13,29),(13.5,33),(11,33)]),poly([(30,29),(35,29),(32,33),(29.5,33)])),U(rect(13,21,29,45),)),FE,'f',r=11)
    s.f(rect(8,18,34,20),['#48506a','#6f748c','#8a96b0'],'b',r=10)
    s.p([(x,19) for x in (10,14,18,25,29,33)],'#dfe8f2')
    s.p([(21,21),(22,21),(21,22),(22,22),(21,23),(22,23),(21,24),(22,24)],'#8a96b0'); s.p([(21,21),(21,22),(21,23)],'#dfe8f2')
    s.f(poly([(19.5,8),(18,2),(20,-2),(25,-4),(31,-2),(34,3),(34,9),(31,5),(27,3),(24,4),(23.5,8)]),VE,'p',r=8)
put('elmo',lay(elmo))
def chapeu(s):
    RX=['#150635','#361972','#4a3ab0','#7b5dc8']; OU=['#9f4b05','#f5b027','#f8d951','#ffea79']
    s.f(poly([(10,18),(14,9),(17,1),(23,-6),(31,-8),(34,-4),(30,-3),(28,1),(30,9),(33,18)]),RX,'c',r=13)
    s.f(rect(10,13,33,16),OU,'b',r=9)
    s.f(ell(21.5,18.4,19,3.4),RX,'a',r=13)
    s.p([(20,5),(21,4),(22,5),(21,6),(21,5)],'#ffea79'); s.p([(26,9),(16,10)],'#ffea79'); s.p([(33,-6),(34,-6),(33,-5)],'#ffe066')
put('chapeu',lay(chapeu))
# ---------- colares ----------
def corrente(s,a,b):
    s.p([(16,34),(18,36),(20,37),(27,37),(29,36),(31,34)],a); s.p([(17,35),(19,37),(28,37),(30,35),(21,38),(26,38)],b)
def cgota(s): corrente(s,'#d8994b','#ffea79'); s.f(U(ell(23.6,42,2.4,2.4),poly([(23.5,37),(25.6,41.4),(21.6,41.4)])),['#1f519c','#2f7fd6','#4ab0f0','#bfeaff'],'g',r=3)
def ccoracao(s): corrente(s,'#7a7a8a','#dfe8f2'); s.f(U(ell(22,40,2,1.9),ell(25.2,40,2,1.9),poly([(20,40.6),(27.4,40.6),(23.6,45)])),['#a62d5f','#e04080','#ff6fa8','#ffc0dc'],'g',r=3)
def cperola(s): corrente(s,'#ffffff','#d8d0f0'); s.f(ell(23.6,40,2.2,2.2),['#b9a9c8','#e6dbf0','#ffffff'],'g',r=3)
def clobo(s): corrente(s,'#532c1b','#8c5236'); [s.f(poly([(x,38),(x+2.4,38),(x+1.2,43)]),['#b9a99a','#e6dbc6','#fff6dc'],'g%d'%x,r=3) for x in (20,23,26)]
for n,f in (('gota',cgota),('coracao',ccoracao),('perola',cperola),('denteLobo',clobo)): put('n_'+n,lay(f))
# ---------- armas (na mão direita de quem vê; a mão entra por cima) ----------
HX=46
def espada(lam,gu,ca,po,larg=2.6,aura=None):
    def f(s):
        if aura: s.f(poly([(HX-4.5,38),(HX-4.5,14),(HX+.5,5),(HX+5.5,14),(HX+5.5,38)]),aura,'z',r=30)
        s.f(poly([(HX+.5-larg,38),(HX+.5-larg,13),(HX+.5,8),(HX+.5+larg,13),(HX+.5+larg,38)]),lam[:3],'l',r=60,rim=False)
        w=int(larg)
        s.p([(HX-w+i,y) for i in range(0,w) for y in range(14,38)],lam[2]); s.p([(HX+i,y) for i in range(1,w+1) for y in range(14,38)],lam[1]); s.p([(HX,y) for y in range(10,38)],lam[3])
        s.f(rect(HX-5,38,HX+5,40),gu,'g',r=5); s.f(rect(HX-1,41,HX+1,50),ca,'c',r=6); s.f(ell(HX+.5,51.5,2.3,2.3),po,'p',r=2)
    return f
MAD=['#3c110a','#6a3a1a','#9a5428','#c8904a']; OUR=['#9f4b05','#d08a1c','#f5b027','#ffea79']; COU=['#200001','#451409','#6a3a1a','#976e3c']
put('a_madeira',lay(espada(['#6a3a1a','#976e3c','#c8904a','#d8b86b'],MAD,COU,MAD)))
put('a_espada',lay(espada(['#6f748c','#8d98ae','#bdcbd8','#f1f5f9'],['#3d3c50','#6f748c','#a8b4c8'],COU,['#3d3c50','#6f748c','#a8b4c8'])))
put('a_rubi',lay(espada(['#92193e','#a62d5f','#e04050','#ffb0b0'],OUR,COU,['#92193e','#e04050','#ff8086'],3.1)))
put('a_aurora',lay(espada(['#a67fa2','#e6a8d8','#ffd9ed','#ffffff'],OUR,['#150635','#371972','#7a3ab0'],['#2d75a6','#60e0ff','#c0ffff'],3.1,['#4b2a86','#6a3fb0'])))
put('a_laminaOrdem',lay(espada(['#4a7ae0','#6ca7e9','#edf6ff','#ffffff'],['#202d92','#4a7ae0','#6ca7e9'],['#0e0843','#1d1730','#2a3050'],['#9194a6','#ccc7c8','#ffffff'],3.3)))
def cajado(cabo,topo):
    def f(s):
        s.f(poly([(HX-1,18),(HX+2,18),(HX+2,73),(HX-1,73)]),cabo,'c',r=30,rim=False)
        s.p([(HX-1,y) for y in range(19,73)],cabo[2]); s.p([(HX+1,y) for y in range(19,73)],cabo[0]); s.p([(HX,y) for y in range(24,73,7)],cabo[0])
        topo(s)
    return f
PAU=['#451409','#641d0e','#9a5428','#b8864b']; ROX=['#150635','#361972','#4a3ab0','#7b5dc8']
def t_galho(s):
    s.f(U(thick((HX+.5,19),(HX-3,13),2.6),thick((HX+.5,19),(HX+5,14),2.4)),PAU,'g',r=6)
    s.f(U(ell(HX-3.5,11,3.6,2.8),ell(HX+5,12,3.2,2.6)),['#0e301d','#1b7831','#3db841','#8fe07a'],'f',r=4); s.f(ell(HX+1,8,2.8,2.6),['#1b7831','#3db841','#8fe07a'],'f2',r=3)
def t_cristal(s):
    s.f(U(thick((HX+.5,20),(HX-4,15),2.4),thick((HX+.5,20),(HX+5,15),2.4)),PAU,'g',r=6)
    s.f(poly([(HX+.5,3),(HX+4.5,9),(HX+3,17),(HX-2,17),(HX-3.5,9)]),['#1f519c','#4ab0f0','#8fe0f8','#eaffff'],'k',r=6)
def t_estrela(s):
    import math
    pts=[]
    for i in range(10):
        r=7.6 if i%2==0 else 3.3; a=-math.pi/2+i*math.pi/5; pts.append((HX+.5+r*math.cos(a),11.5+r*math.sin(a)))
    s.f(poly(pts),['#c07a10','#f5b027','#ffe066','#ffffff'],'e',r=6); s.p([(HX-7,5),(HX+8,17),(HX-6,17)],'#ffeb85')
def t_livro(s):
    s.f(rect(HX-5,6,HX+6,18),['#0d0635','#191f72','#3a5ab0','#5d8ac8'],'l',r=8); s.p([(x,17) for x in range(HX-4,HX+6)],'#f2dcb4')
    s.p([(HX,9),(HX+1,9),(HX,10),(HX+1,10),(HX-1,11),(HX+2,11),(HX,12),(HX+1,12)],'#f5b027'); s.p([(HX-4,7),(HX+5,7),(HX-4,15),(HX+5,15)],'#f8d951')
for n,c,t in (('galho',PAU,t_galho),('cajado',PAU,t_cristal),('estelar',ROX,t_estrela),('cajadoSaber',PAU,t_livro)): put('a_'+n,lay(cajado(c,t)))
def arco(mad,pont,corda,alto=26,bulge=8.5):
    import math
    def f(s):
        cy=44; pts=set()
        for i in range(-alto*4,alto*4+1):
            t=i/(alto*4); y=cy+t*alto; x=HX+2-bulge*(t*t)*1.0
            w=2 if abs(t)>.7 else 3
            for k in range(w): pts.add((int(x)+k,int(round(y))))
        top=min(y for x,y in pts); bot=max(y for x,y in pts)
        xs=min(x for x,y in pts if y==top)
        s.p([(xs,y) for y in range(top,bot+1)],corda,'q')
        for x,y in sorted(pts):
            left=(x-1,y) not in pts; right=(x+1,y) not in pts
            s.p([(x,y)],mad[3] if left and y<cy else mad[0] if right else mad[2] if left else mad[1],'m')
        s.p([(x,y) for x,y in pts if y<=top+2 or y>=bot-2],pont)
        s.p([(x,y) for x,y in pts if abs(y-(cy-13))<1 or abs(y-(cy+13))<1],pont)
    return f
put('a_arcoCurto',lay(arco(['#5a3418','#976e3c','#b07a40','#c8a662'],'#8a7a6a','#e0d0a8',20,7)))
put('a_arcoLongo',lay(arco(['#4f1309','#7a3e1c','#a2713e','#c08a55'],'#98c0d6','#e0d0a8',27)))
put('a_arcoElfico',lay(arco(['#163b2a','#2a5a3a','#4a9a4a','#8fd07a'],'#e0e8f0','#c8f0d8',27,10)))
put('a_arcoVento',lay(arco(['#172582','#3a6ac8','#5e9ad8','#b9f7ff'],'#f8d951','#ffffff',28,10)))
def aljava(s):
    s.f(thick((30,46),(37,30),6),['#3b150f','#5b211a','#8c5236','#ae8259'],'q',r=8)
    for x,y in ((34,26),(37,26),(39,28)): s.p([(x,y),(x,y-1),(x+1,y-2),(x,y-2)],'#f5f5f4'); s.p([(x,y+1),(x,y+2)],'#b07a40')
put('aljava',lay(aljava))
# mão que segura a arma (por cima dela)
mao=[[None]*W for _ in range(H)]
for y in range(38,49):
    for x in range(41,50):
        if g[y+OY][x+OX]: mao[y+OY][x+OX]=g[y+OY][x+OX]
put('mao',mao)
coroaPal={P[k]:v for k,v in {'C':'#ffffff','L':'#bfeaff','U':'#eafaff','P':'#7ab8dc','J':'#5a8eb0','R':'#3a6a8a','B':'#3a6a8a','F':'#22405a','G':'#22405a','Q':'#22405a','M':'#c03aa0','X':'#f070d0','I':'#ffc0f0','V':'#7a1a6a','a':'#22405a','Y':OUT,'O':OUT,'D':'#5a8eb0','E':'#5a8eb0','K':'#3a6a8a','N':'#3a6a8a','S':'#5a8eb0','W':'#7ab8dc','H':'#5a8eb0','T':'#3a6a8a','A':'#22405a','b':'#22405a'}.items()}
put('coroa',[[coroaPal.get(P.get(v),OUT) if v else None for v in r] for r in crown])
put('corpo',g)
json.dump({'w':W,'h':H,'layers':{k:dict(zip(('x','y','g'),crop(v))) for k,v in L.items()}},open('heroi.json','w'))
print(len(L),'camadas')
