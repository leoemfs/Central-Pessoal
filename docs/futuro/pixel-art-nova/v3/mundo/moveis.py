# Móveis da sala (N2.23), cada um já no tamanho em que aparece no app (1 pixel aqui = 1 pixel do desenho).
# O mundo.py junta com o resto (prefixo "m:"). Folha para olhar: python3 moveis.py folha.png
from kit import *
from objetos import quadro,tapete
MAD=['#3a1c12','#6e3f22','#a8683a','#d69a5c']
FERRO=['#25283d','#47587a','#7da0c4','#cadcf2']
ESCURO=['#0c0710','#1a0f16','#2b1720']
FOGO='#ffea79'; BRASA='#f27f22'; FOLHA='#3db841'; PAG='#fff6dc'
def linha(x0,x1,y): return [(x,y) for x in range(x0,x1+1)]
def col(x,y0,y1): return [(x,y) for y in range(y0,y1+1)]
def bloco(x0,y0,x1,y1): return [(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]
def chama(c,x,y):   # chama de vela: 2 de largura, 6 de altura; (x,y) = canto de cima, à esquerda
    c.px([(x+1,y),(x+1,y+1)]+bloco(x,y+2,x+1,y+3),FOGO); c.px([(x,y+2)],'#fffbe0'); c.px(linha(x,x+1,y+4),BRASA); c.px([(x,y+5)],'#24121a')
def lareira():
    c=T(79,82)
    c.layer(rect(12,0,66,24),PEDRA,'chamine',r=44)
    c.layer(rect(5,24,73,77),PEDRA,'corpo',r=48)
    for i,y in enumerate((6,13,20)):
        c.px(linha(13,66,y),PEDRA[1])
        for x in range(20+(i%2)*7,66,14): c.px(col(x,y+1,min(y+6,22)),PEDRA[1])
    for x in range(27,66,14): c.px(col(x,1,5),PEDRA[1])
    for i,y in enumerate(range(37,77,8)):
        c.px(linha(6,15,y)+linha(63,72,y),PEDRA[1])
        k=(i%2)*4; c.px(col(9+k,y+1,min(y+7,75))+col(66+k,y+1,min(y+7,75)),PEDRA[1])
    c.layer(U(rect(19,45,59,76),ell(39.5,45,20.5,12)),ESCURO,'boca',r=26)
    c.layer(D(U(rect(16,45,62,76),ell(39.5,45,23.5,15)),U(rect(19,45,59,77),ell(39.5,45,20.5,12))),['#575468','#8b8798','#c2bfc9','#e6e4ee'],'arco',r=30)
    c.layer(rect(1,24,77,30),MAD,'prat',r=46); c.px(linha(8,30,27)+linha(38,64,28),MAD[1])
    c.layer(rect(1,76,77,81),PEDRA,'base',r=46)
    c.layer(U(ell(39.5,65,13.4,9.6),poly([(26,66),(30,50),(35.5,59),(39.5,41),(45,58),(50,49),(53,66)])),LAR,'fogo',r=13,rim=False)
    c.layer(U(ell(39.5,67,8.6,6.8),poly([(32.5,67),(37,58),(39.5,51),(43.5,59),(46.5,67)])),['#f5b027','#ffea79','#fffbe0'],'fogo2',r=9,rim=False)
    c.layer(U(thick((24,73.5),(54,70.5),5),thick((25,70.5),(55,74),5)),MARR,'lenha',r=16)
    c.px(bloco(23,73,24,74)+bloco(54,73,55,74),'#e0a04c'); c.px([(34,72),(35,72),(44,73),(45,73)],MARR[0])
    c.px([(28,46),(48,44),(34,42)],BRASA)
    c.layer(rect(13,14,16,23),NEVE,'vela',r=5); chama(c,14,8)
    c.layer(rect(58,16,63,23),AZUL,'vaso',r=6); c.layer(rect(57,15,64,16),AZUL,'boca2',r=6,bias=.3)
    c.px(col(60,8,14)+col(61,10,14)+[(58,12),(59,13),(63,11),(62,12),(58,11),(63,10)],FOLHA)
    for x,y in ((59,5),(56,9),(63,7)): c.px([(x+1,y),(x,y+1),(x+2,y+1),(x+1,y+2)],'#ff9aa0'); c.px([(x+1,y+1)],FOGO)
    return c.end()
def livros(c,x,fim,y,k,plano):   # fila de livros em pé: (largura, altura) de cada um; y = linha de baixo
    CORES=[VERM,OURO,VERDE,AZUL,ROSA,ROXO,AGUA]
    for w,h in plano:
        if x+w-1>fim: break
        C=CORES[k%7]; k+=3; t=y-h+1
        c.px(bloco(x,t,x+w-1,y),C[2]); c.px(col(x,t,y),C[3]); c.px(col(x+w-1,t,y),C[1]); c.px(linha(x,x+w-2,t),C[3])
        if h%2: c.px(linha(x,x+w-1,t+3),'#ffe9a0'); c.px(linha(x,x+w-1,y-2),'#ffe9a0')
        else: c.px(bloco(x+1,t+3,x+w-2,t+5),'#ffe9a0')
        x+=w
    return x
def estante():
    c=T(62,92)
    c.layer(rect(0,4,60,91),MAD,'e',r=52); c.layer(rect(0,0,60,6),MAD,'t',r=34,bias=.3)
    for i,y in enumerate((10,31,52)): c.layer(rect(6,y,54,y+17),['#1c0d0c','#2d1610','#3d1f16'],'v%d'%i,r=28,rim=False)
    livros(c,7,54,27,0,[(4,14),(3,12),(4,13),(4,11),(3,14)]); livros(c,27,54,27,4,[(4,13),(3,11),(4,15),(4,14),(3,12),(4,13)])
    c.px([(25,y) for y in range(20,28)]+[(26,y) for y in range(15,20)],AGUA[2])   # livro encostado
    livros(c,7,29,48,5,[(4,15),(4,13),(3,14),(4,12),(3,13)]); livros(c,45,54,48,2,[(4,14),(3,12),(3,13)])
    c.layer(ell(36,39,6.6,6.6),AZUL,'globo',r=7); c.px([(32,37),(33,36),(33,37),(34,36),(34,37),(34,38),(33,38),(37,40),(38,40),(39,40),(38,41),(39,41),(38,42),(37,34),(38,35),(39,35)],FOLHA)
    c.px(bloco(35,46,36,46)+linha(33,38,47)+linha(32,39,48),OURO[2]); c.px(linha(32,39,48),OURO[1]); c.px([(33,47)],OURO[3])
    livros(c,7,38,69,3,[(3,12),(4,14),(4,13),(3,11),(4,15),(4,12),(3,14),(4,13)])
    c.layer(ell(47,64.5,5.8,5.2),LAR,'pote',r=6); c.px(linha(45,49,59),LAR[1]); c.px([(47,58),(47,57),(46,56),(48,56),(44,57),(50,57),(45,58),(49,58),(47,55),(43,56),(51,56)],FOLHA)
    for y in (49,28,70): c.px(linha(6,55,y),MAD[3]); c.px(linha(6,55,y+1),MAD[1])
    c.layer(rect(6,75,28,87),MAD,'p1',r=16,bias=.15); c.layer(rect(32,75,54,87),MAD,'p2',r=16,bias=.15)
    c.px([(9,78),(9,79),(35,78),(35,79)]+linha(9,12,78)+linha(35,38,78),MAD[3]); c.px(bloco(25,80,26,82)+bloco(35,80,36,82),'#ffd84a'); c.px([(26,82),(36,82)],OURO[1])
    return c.end()
def poltrona():
    c=T(58,58)
    for x in (8,43): c.layer(rect(x,51,x+5,56),MARR,'pe%d'%x,r=5)
    c.layer(U(rect(10,11,46,38),ell(28.5,11.5,18.6,10.7)),VERDE,'enc',r=30)
    c.layer(rect(10,34,46,44),['#1a592e','#3db841','#6fe04a','#a8ff70'],'ass',r=26,bias=.05)
    c.layer(rect(6,43,50,51),VERDE,'saia',r=30)
    c.layer(U(ell(6.5,30,6.4,6.3),rect(1,30,11,50)),VERDE,'b1',r=15,bias=.1); c.layer(U(ell(50.5,30,6.4,6.3),rect(45,30,55,50)),VERDE,'b2',r=15)
    c.px(col(20,6,32)+col(28,4,32)+col(36,6,32),VERDE[1]); c.px([(20,12),(28,12),(36,12),(20,21),(36,21)],VERDE[0])
    c.layer(poly([(19,25),(34,21.5),(37,35),(22,38)]),OURO,'alm',r=11); c.px([(28,28),(27,29),(29,29),(28,30)],'#fffbe0'); c.px([(24,28),(32,26),(25,33),(33,31)],OURO[1])
    return c.end()
def mesinha():
    c=T(42,42)
    c.layer(rect(18,18,22,35),MAD,'p',r=11); c.layer(U(thick((20.5,34),(7,40),4),thick((20.5,34),(34,40),4)),MAD,'pp',r=14)
    c.px(linha(18,22,25),MAD[1])
    c.layer(ell(20.5,16.4,19.6,4.8),MAD,'t',r=22,bias=.25); c.px(linha(10,18,17)+linha(24,32,18),MAD[1])
    c.layer(rect(8,11,21,14),VERM,'l1',r=10); c.layer(rect(10,6,20,9),AZUL,'l2',r=10); c.px(bloco(20,12,21,13)+bloco(19,7,20,8),PAG)
    c.layer(rect(28,8,31,14),NEVE,'v',r=5); chama(c,29,2)
    return c.end()
def cavaleiro():   # armadura de pé, para o canto
    c=T(46,88)
    c.layer(rect(4,80,38,86),MAD,'base',r=20); c.px(linha(8,34,83),MAD[1])
    c.layer(thick((38,12),(38,79),3),MARR,'cabo',r=38); c.layer(poly([(38.5,0),(43.5,10),(38.5,18),(33.5,10)]),FERRO,'lanca',r=9); c.px(col(38,4,14),FERRO[3])
    for x in (11,23): c.layer(rect(x,54,x+7,79),FERRO,'pn%d'%x,r=15); c.px(linha(x,x+7,65),FERRO[0]); c.px(linha(x+1,x+5,66),FERRO[3]); c.px(linha(x,x+7,76),FERRO[0])
    c.layer(poly([(8,29),(35,29),(31,56),(12,56)]),FERRO,'t',r=19); c.layer(poly([(16,29),(27,29),(25,55),(18,55)]),VERM,'faixa',r=17)
    c.px([(21,34),(20,35),(21,35),(22,35),(19,36),(20,36),(21,36),(22,36),(23,36),(20,37),(21,37),(22,37),(21,38)],OURO[2]); c.px([(20,35),(19,36)],OURO[3])
    c.layer(rect(4,36,10,52),FERRO,'br1',r=11); c.layer(rect(32,36,38,50),FERRO,'br2',r=11); c.px(linha(4,10,45)+linha(32,38,44),FERRO[0])
    c.layer(ell(8.5,31,6.7,6.5),FERRO,'o1',r=8); c.layer(ell(34.5,31,6.7,6.5),FERRO,'o2',r=8)
    c.layer(rect(10,52,32,55),OURO,'cinto',r=13); c.px(bloco(20,53,22,54),'#fffbe0')
    c.layer(U(ell(21.5,18,9.2,9.8),rect(13,18,29,26)),FERRO,'elmo',r=12); c.px(bloco(15,18,28,19),OUT); c.px(col(21,20,26)+col(22,20,26),FERRO[0]); c.px([(17,23),(17,25),(26,23),(26,25)],FERRO[0])
    c.layer(poly([(19.5,9),(16.5,2),(24,-1),(30.5,3.5),(26.5,9)]),VERM,'pluma',r=8); c.px([(21,4),(22,3),(23,3),(22,6)],VERM[3])
    return c.end()
def relogio():
    c=T(33,92,pad=6)
    c.layer(U(rect(3,6,29,25),poly([(1,7),(16,-4),(17,-4),(32,7)])),MAD,'c',r=19); c.layer(rect(6,25,26,77),MAD,'m',r=36); c.layer(rect(2,77,30,89),MAD,'b',r=19)
    c.px(bloco(15,-1,17,1),OURO[2]); c.px([(15,-1)],OURO[3])
    c.layer(ell(16.5,16,9.4,9.4),OURO,'aro',r=10); c.layer(ell(16.5,16,7.8,7.8),NEVE,'f',r=10,bias=.2)
    c.px(col(16,11,16)+linha(16,20,16),'#24121a'); c.px([(16,9),(16,22),(10,16),(22,16)],OURO[1])
    c.layer(rect(10,30,22,71),ESCURO,'v',r=26,rim=False); c.px(col(16,30,58),OURO[2]); c.px(col(17,30,58),OURO[1]); c.layer(ell(16.5,60,4.6,4.6),OURO,'p',r=5); c.px([(14,58),(15,58),(14,59)],'#fffbe0')
    c.px(linha(6,26,82),MAD[1]); c.px(linha(7,26,83),MAD[3])
    return c.end()
def planta():
    c=T(37,54); K=1.15
    for a,b,w in (((16,32),(5,14),5),((16,32),(27,12),5),((16,32),(16,4),6),((16,32),(2,24),4.4),((16,32),(30,23),4.4),((16,30),(10,8),4.6),((16,30),(22,7),4.6)):
        a=(a[0]*K,a[1]*K); b=(b[0]*K,b[1]*K); w*=K
        c.layer(U(thick(a,b,w*.55),ell(b[0],b[1],w*.72,w*1.05),ell((a[0]+b[0])/2,(a[1]+b[1])/2,w*.62,w*.9)),VERDE,'f%s'%(b,),r=12.6)
    c.layer(poly([(7,36),(30,36),(26.5,52),(10.5,52)]),LAR,'v',r=14); c.layer(rect(4,32,31,37),LAR,'vb',r=15,bias=.15)
    c.px([(12,43),(13,44),(14,45),(15,44),(16,43),(17,44),(18,45),(19,44),(20,43),(21,44),(22,45),(23,44),(24,43)],'#ffd9a8')
    return c.end()
def cama():   # cama de gente, de lado
    c=T(78,46)
    c.layer(rect(2,8,8,45),MAD,'cab',r=22); c.layer(rect(1,6,9,9),MAD,'topo',r=8,bias=.2); c.layer(rect(69,20,75,45),MAD,'pe',r=16); c.layer(rect(6,35,71,41),MAD,'est',r=36); c.px(linha(12,64,38),MAD[1])
    c.layer(U(rect(9,25,68,35),ell(12,30,4,5)),NEVE,'col',r=34); c.layer(ell(18,23,9.4,5.4),NEVE,'trav',r=9,bias=.2)
    c.layer(U(rect(28,21,69,37),ell(29,29,4,8)),ROXO,'cob',r=26); c.layer(rect(26,21,32,37),['#8c4feb','#b285ff','#e0ccff','#ffffff'],'dob',r=9)
    for x,y in ((39,25),(50,30),(60,25),(43,34),(64,33)): c.px([(x,y-1),(x-1,y),(x,y),(x+1,y),(x,y+1)],'#ffd84a'); c.px([(x,y)],'#fffbe0')
    for x,y in ((45,24),(55,27),(37,31),(56,35)): c.px([(x,y)],'#e0ccff')
    return c.end()
def trofeus():   # prateleira de parede com três prêmios
    c=T(51,29)
    c.layer(rect(0,21,49,24),MAD,'p',r=27,bias=.2); c.px(bloco(7,25,8,26)+[(7,27)]+bloco(42,25,43,26)+[(43,27)],MAD[1])
    c.layer(U(poly([(3,4),(17,4),(13,14),(7,14)]),rect(9,13,10,17),rect(6,17,13,20)),OURO,'c1',r=10); c.px([(7,7),(7,8),(8,7),(8,9),(8,8)],'#fffbe0'); c.px([(2,6),(1,7),(1,8),(2,9),(3,10),(17,6),(18,7),(18,8),(17,9),(16,10)],OURO[1])
    c.layer(poly([(25,1),(31,8),(29,21),(21,21),(19,8)]),['#1f6f8a','#3fb0c0','#8ff0f4','#e8ffff'],'cr',r=10); c.px(col(25,4,10)+[(24,11),(23,12),(27,12),(26,11)],'#e8ffff')
    c.layer(U(ell(41,12.4,6.2,7),rect(36,16,45,20)),PEDRA,'ovo',r=8); c.px([(38,9),(39,10),(38,10),(43,13),(43,14),(39,16),(40,16),(42,8)],ROXO[2])
    return c.end()
def lustre():
    c=T(58,31)
    for y in range(0,13): c.px([(28,y),(29,y)],OURO[1 if y%3==2 else 2]); c.px([(28,y)],OURO[1 if y%3==2 else 3])
    c.layer(D(ell(29,17,23,8),ell(29,14,20.6,6.6)),OURO,'a',r=24); c.layer(ell(29,22.4,5,4.4),OURO,'b',r=5); c.px([(28,27),(29,27),(28,28),(29,28)],'#67e8f9'); c.px([(28,27)],'#e8ffff'); c.px([(28,29)],'#3fb0c0')
    for x,y in ((7,11),(17,15),(29,17),(41,15),(51,11)):
        c.layer(rect(x-2,y,x+1,y+5),NEVE,'v%d'%x,r=4); c.px(linha(x-3,x+2,y+6),OURO[3]); chama(c,x-1,y-6)
    return c.end(linha=False)
MOVEIS={'m:estante':estante,'m:lareira':lareira,'m:quadro':quadro,'m:trofeus':trofeus,'m:cavaleiro':cavaleiro,'m:relogio':relogio,'m:poltrona':poltrona,'m:planta':planta,'m:cama':cama,'m:tapete':tapete,'m:mesinha':mesinha,'m:lustre':lustre}
if __name__=='__main__': mostra({k:f() for k,f in MOVEIS.items()},sys.argv[1],5,6)
