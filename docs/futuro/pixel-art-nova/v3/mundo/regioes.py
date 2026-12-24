# As 9 regiões do mapa da Campanha, no padrão novo. Usado por mundo.py.
from kit import *
import json
j=lambda f: json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..',f)))
def chao(c,cx,cy,rx,ry,ramp=VERDE,flor=True):
    c.layer(ell(cx,cy,rx,ry),ramp,'chao',r=rx,bias=.25)
    if flor:
        for i,(dx,dy) in enumerate(((-.7,.1),(-.45,.45),(.2,.55),(.62,.25),(.8,-.05))): c.px([(cx+rx*dx,cy+ry*dy)],('#ffea79','#ff9ac0','#ffffff')[i%3])
def tufo(c,x,y,cor='#87f542'): c.px([(x,y),(x+1,y-1),(x+2,y)],cor)
def vila():
    c=T(70,60); chao(c,35,53,34,7)
    c.cola(j('final/casa1.json'),3,3)
    for x in range(0,12,4): c.layer(poly([(x,48),(x+1.2,45),(x+2.6,48),(x+2.6,56),(x,56)]),MARR,'f%d'%x,r=4)
    c.layer(rect(0,50,11,51),MARR,'t1',r=5)
    c.layer(rect(62,44,63,57),MARR,'poste',r=4); c.layer(poly([(55,40),(66,40),(69,43),(66,46),(55,46)]),MARR,'placa',r=6); c.px([(58,43),(59,43),(61,43),(62,43),(64,43)],'#ffea79'); tufo(c,20,57); tufo(c,45,58); return c.end()
def pinheiro(c,x,y,k,n):
    R=['#0b2a24','#125240','#23875a','#6cc97a']
    c.layer(rect(x-2,y-9,x+1,y),MARR,'tr'+n,r=4)
    for i,(w,h0,h1) in enumerate(((15,6,22),(12.5,15,30),(9.5,24,40))): c.layer(poly([(x-w*k,y-h0*k),(x+w*k,y-h0*k),(x+2*k,y-h1*k),(x-2*k,y-h1*k)]),R,n+str(i),r=12*k)
def floresta():
    c=T(66,62); chao(c,33,54,33,7,['#0e301d','#1a592e','#2f9a45','#87f542'])
    pinheiro(c,17,50,1.05,'a'); pinheiro(c,50,49,1.1,'b'); pinheiro(c,33,57,1.25,'c')
    c.layer(rect(9,53,11,57),OSSO,'cg',r=3); c.layer(ell(10.5,52,4.6,3),VERM,'cog',r=4); c.px([(8,51),(12,52),(10,50)],'#ffffff')
    c.px([(46,55),(47,55),(49,57),(50,57),(52,56)],'#ffea79'); return c.end()
def arena():
    c=T(68,58); S=['#5a3a2a','#96683e','#cfa264','#f2d9a0']; chao(c,34,51,34,7,['#6e4a2a','#a87c48','#cfa264','#f2d9a0'],False)
    c.layer(U(rect(4,20,63,49),ell(34,20,30.5,7)),S,'muro',r=30); c.layer(ell(34,20,26,4.6),['#3a2018','#5a3424','#7a4a30'],'dentro',r=20); c.layer(poly([(4,24),(14,12),(20,16),(20,26),(4,30)]),S,'quebra',r=14)
    c.px([(x,30) for x in range(4,64)]+[(x,31) for x in range(4,64)],S[0]); c.px([(x,29) for x in range(4,64)],S[3])
    for y0,y1 in ((22,28),(34,47)):
        for x in (8,18,42,52): c.layer(U(rect(x,y0+2,x+5,y1),ell(x+3,y0+2.5,3,3)),['#1c1018','#33201e','#4a2e24'],'a%d%d'%(x,y0),r=6)
    c.layer(U(rect(28,33,39,49),ell(34,33.5,6,5.5)),MARR,'porta',r=9); c.px([(x,y) for x in (31,34,37) for y in range(32,50)],MARR[0]); c.px([(x,y) for y in (38,44) for x in range(28,40)],'#7b8aa8')
    for x,k in ((14,0),(34,-4),(54,0)): c.px([(x,y+k) for y in range(4,16)],MARR[1]); c.layer(poly([(x+1,4+k),(x+10,6+k),(x+1,10+k)]),VERM,'fl%d'%x,r=5)
    return c.end()
def mercado():
    c=T(68,60); chao(c,34,53,33,6.5,['#5b4a35','#9a7a50','#cfae78','#f0dcae'],False)
    c.layer(rect(8,18,59,36),['#3a2018','#5a3424','#7a4a30'],'fundo',r=20)
    c.layer(rect(12,24,55,25),MARR,'prat',r=16)
    for i,(x,R) in enumerate(((15,AZUL),(23,ROSA),(31,OURO),(39,VERDE),(47,ROXO))): c.layer(U(ell(x+2,21.5,2.8,2.8),rect(x+1,16,x+2,19)),R,'g%d'%i,r=3)
    c.both(rect(7,16,10,52),MARR,'mastro',34,r=9)
    c.layer(rect(5,36,62,52),MARR,'balcao',r=20); c.px([(x,y) for x in (16,27,40,51) for y in range(38,53)],MARR[0]); c.layer(rect(3,34,64,37),['#6a3a1a','#a86a34','#d8a05c','#f6d8a0'],'tampo',r=20)
    for i in range(8): 
        R=VERM if i%2==0 else ['#a89aa8','#ddd2d4','#fff6e8','#ffffff']; x=1+i*8.25
        c.layer(U(poly([(x+1.5,4),(x+8.6,4),(x+8.6,16),(x,16)]),ell(x+4.2,16,4.2,4)),R,'t%d'%i,r=9)
    c.layer(rect(3,2,64,4),MARR,'topo',r=20)
    c.layer(U(ell(17,32,3,3),ell(22,32,3,3),ell(19.5,29,3,3)),VERM,'maca',r=5); c.layer(U(ell(47,32,3,3),ell(52,32,3,3),ell(49.5,29,3,3)),LAR,'lar',r=5)
    c.layer(U(rect(30,31,37,33),rect(31,28,36,30),rect(32,26,35,27)),OURO,'moedas',r=5); c.px([(x,30) for x in range(31,37)]+[(x,27) for x in range(32,36)],OURO[0])
    c.layer(ell(34,45,5.4,5),OURO,'sel',r=5); c.px([(34,42),(33,43),(32,44),(33,45),(34,45),(35,46),(34,47),(33,48),(34,49),(35,43)],OURO[0])
    return c.end()
def pantano():
    c=T(70,60); M=['#1c2416','#3a4a22','#66793a','#a4b45c']; chao(c,35,49,35,10,M,False)
    c.layer(ell(36,50,26,6.5),['#123228','#1f5a3e','#3a8a52','#8ad07a'],'agua',r=22); c.px([(22,48),(23,48),(24,48),(44,53),(45,53),(46,53),(33,46),(34,46)],'#c8f0a0')
    # árvore seca torta
    T_=['#1e1820','#3a2e34','#5e4c4a','#8c7868']
    c.layer(U(thick((20,46),(17,26),8),thick((17,28),(26,12),5),thick((24,16),(35,8),3.4),thick((24,16),(20,4),3),thick((17,30),(6,20),3.6),thick((8,22),(3,12),2.6),poly([(12,48),(17,38),(24,38),(29,48)])),T_,'arv',r=20)
    c.px([(18,32),(19,32),(18,33),(19,33),(20,33),(18,34),(19,34)],OUT); c.px([(18,33),(20,34)],'#ffd84a')
    for x,y0,n in ((33,9,7),(28,12,5),(5,16,6),(9,22,5),(22,8,5)): c.px([(x,y0+i) for i in range(n)],'#6f8a3a'); c.px([(x+1,y0+n-3)],'#a4b45c')
    c.layer(ell(42,49,5,2.2),VERDE,'nen1',r=5); c.layer(ell(53,51,4,1.8),VERDE,'nen2',r=4); c.layer(ell(42,46.6,2.6,2.2),ROSA,'flor',r=2)
    for x,y,h in ((60,48,14),(63,49,10),(57,47,9)): c.px([(x,y-i) for i in range(h)],'#5d8a3a'); c.layer(rect(x-1,y-h-4,x,y-h),MARR,'tab%d'%x,r=3)
    for x,y in ((48,26),(54,20),(40,32),(59,30)): c.px([(x,y)],'#e8ff8a'); c.px([(x+1,y),(x-1,y),(x,y+1),(x,y-1)],'#7a9a3a')
    # placa de perigo
    c.layer(rect(49,36,50,47),MARR,'pp',r=4); c.layer(poly([(43,31),(55,30),(56,37),(44,38)]),MARR,'pl',r=6); c.px([(49,32),(50,32),(49,33),(50,33),(49,34),(49,36),(50,36)],'#ff5a4a')
    return c.end()
def torre():
    c=T(60,74); P=['#3a3350','#665c84','#9a90b4','#d4cce0']; chao(c,30,67,28,6.5)
    c.layer(rect(17,26,42,66),P,'torre',r=20); 
    for y in range(30,66,5):
        for x in range(18+(y//5%2)*3,42,7): c.px([(x,y),(x+1,y),(x+2,y)],P[1])
    c.layer(rect(13,23,46,27),P,'beiral',r=16); c.layer(D(ell(30,23,15.5,15),rect(0,23,60,60)),AZUL,'cup',r=14); c.layer(rect(14,22,45,24),OURO,'aro',r=14)
    c.layer(poly([(28,18),(34,4),(39,6),(35,20)]),['#3a2a10','#8a6420','#d8a83a','#ffe99a'],'luneta',r=8); c.layer(poly([(33,4),(40,7),(39,9),(32,6)]),['#1f4a94','#3a86d8','#c8ecff'],'lente',r=4)
    c.px([(20,14),(25,11),(41,16),(23,19)],'#ffea79')
    # livro aberto na fachada
    c.layer(poly([(21,34),(29.5,37),(29.5,46),(21,43)]),OSSO,'l1',r=7,bias=.3); c.layer(poly([(39,34),(30.5,37),(30.5,46),(39,43)]),OSSO,'l2',r=7,bias=.3); c.px([(23,38),(24,38),(25,39),(26,39),(23,40),(24,40),(25,41),(34,39),(35,39),(36,38),(37,38),(34,41),(35,41),(36,40)],'#9a8aa8')
    c.layer(U(rect(25,54,34,66),ell(30,54,5,5)),MARR,'porta',r=8); c.px([(30,y) for y in range(50,67)],MARR[0]); c.px([(32,60)],'#ffea79')
    for x in (20,37): c.layer(rect(x,49,x+3,54),['#b36b19','#f5b027','#ffea79'],'j%d'%x,r=4)
    c.layer(rect(6,58,14,61),VERM,'b1',r=5); c.layer(rect(7,55,15,58),VERDE,'b2',r=5); c.layer(rect(5,61,16,65),AZUL,'b3',r=5); c.px([(x,63) for x in range(6,17)]+[(x,60) for x in range(7,15)]+[(x,57) for x in range(8,16)],'#fff6dc')
    c.layer(ell(50,62,4.5,4),VERDE,'arb',r=4); return c.end()
def jardim():
    c=T(70,62); chao(c,35,53,35,8)
    c.layer(ell(48,53,14,4.6),AGUA,'lago',r=12); c.px([(42,52),(43,52),(52,55),(53,55),(54,55)],'#eaffff')
    c.layer(U(thick((21,52),(22,34),7),thick((22,38),(12,26),4),thick((22,36),(32,25),4),poly([(14,54),(19,46),(25,46),(30,54)])),MARR,'tr',r=14)
    F=['#8a2a6a','#d0609a','#f79ac0','#ffd6e6']
    for i,(x,y,rx,ry) in enumerate(((10,24,10,8),(34,23,11,8),(16,14,12,9),(29,12,12,9),(22,22,12,8))): c.layer(ell(x,y,rx,ry),F,'c%d'%i,r=9)
    for x,y in ((8,20),(14,10),(26,8),(33,18),(20,20),(38,22),(24,16),(12,27),(29,26)): c.px([(x,y),(x+1,y),(x,y+1)],F[3]); c.px([(x+3,y+3),(x+4,y+3)],F[1])
    for x,y in ((40,34),(45,40),(8,40),(36,44),(52,30),(4,48)): c.px([(x,y),(x+1,y)],'#ffb6d2')
    # ponte e lanterna de pedra
    c.layer(D(ell(48,54,15,10),U(ell(48,57,10,7),rect(30,55,66,70))),VERM,'ponte',r=12); c.px([(37,46),(37,45),(43,42),(43,43),(53,42),(53,43),(59,45),(59,46)],VERM[0])
    c.layer(rect(63,44,65,53),PEDRA,'lp',r=4); c.layer(rect(61,37,67,43),PEDRA,'lc',r=5); c.px([(63,39),(64,39),(65,39),(63,40),(64,40),(65,40),(63,41),(64,41),(65,41)],'#ffe066'); c.layer(poly([(59,37),(64.5,32),(70,37)]),PEDRA,'lt',r=5)
    c.layer(ell(45,54,3.4,1.6),VERDE,'nf',r=3); c.px([(45,52),(44,53),(46,53)],'#ffffff'); return c.end()
def montanha():
    c=T(74,62); R=['#2c2c44','#55587a','#858aa8','#b8bed4']; chao(c,37,55,37,6)
    c.layer(poly([(2,54),(18,24),(27,36),(40,54)]),R,'m2',r=20); c.layer(poly([(12,34),(18,22),(25,34),(21,32),(18,36),(15,32)]),NEVE,'n2',r=6)
    c.layer(poly([(16,55),(28,34),(33,26),(42,6),(47,12),(53,26),(60,36),(73,55)]),R,'m1',r=26)
    c.layer(poly([(33,26),(42,5),(47,11),(53,26),(49,24),(47,30),(43,25),(40,31),(37,25)]),NEVE,'n1',r=13)
    c.px([(46,34),(47,35),(48,37),(49,38),(36,38),(35,40),(34,42),(52,42),(53,44),(40,46),(39,48)],R[0]); c.px([(30,40),(29,42),(31,38)],R[3])
    for i,(x,y) in enumerate([(30,54),(32,53),(34,53),(36,52),(39,51),(42,50),(45,49),(47,47),(46,45),(43,44),(40,43),(38,42),(38,40),(40,39),(43,38),(45,36),(44,34),(43,32)]): c.px([(x,y),(x+1,y)],'#f0dcae')
    c.px([(43,y) for y in range(-3,6)],MARR[1]); c.layer(poly([(44,-3),(52,-1),(44,3)]),VERM,'band',r=4)
    pinheiro(c,9,56,.45,'p1'); pinheiro(c,66,57,.5,'p2'); pinheiro(c,58,58,.4,'p3'); return c.end()
def castelo():
    c=T(74,74); S=['#16101f','#2f2440','#4c3c62','#7a6694']; R=['#2a0a3a','#5a1a78','#9032b8','#d070f0']
    c.layer(U(ell(37,66,36,7),ell(16,62,12,6),ell(60,62,12,6)),['#1a1024','#2e1c40','#4a2e64','#6a4690'],'ch',r=30)
    c.layer(rect(16,38,57,64),S,'muro',r=24)
    for x in range(16,58,6): c.layer(rect(x,34,x+2,38),S,'am%d'%x,r=4)
    for i,(x,w,y0,h) in enumerate(((5,13,30,18),(55,13,30,18),(27,19,18,20))):
        c.layer(rect(x,y0,x+w-1,64),S,'t%d'%i,r=18); c.layer(poly([(x-2.5,y0),(x+w/2,y0-h),(x+w+2.5,y0)]),R,'te%d'%i,r=9)
        for y in range(y0+4,62,6): c.px([(x+2+(y//6%2)*3,y),(x+3+(y//6%2)*3,y),(x+w-5,y+2),(x+w-4,y+2)],S[1])
    c.both(poly([(5,14),(2,6),(10,14)]),S,'esp',37,r=5)
    for x,y in ((9,37),(10,50),(59,37),(60,50),(33,26),(38,26)): c.px([(x+i,y+k) for i in range(3) for k in range(4)],'#ff3a4a'); c.px([(x+1,y),(x+1,y+1)],'#ffd070')
    c.layer(U(rect(30,50,43,64),ell(37,50,7,6.5)),['#08060e','#140c1c','#22142e'],'porta',r=10); 
    for x in (31,34,37,40,43): c.px([(x,47),(x,48),(x,63),(x,62)],'#b4a0c8')
    c.px([(34,54),(35,54),(39,54),(40,54)],'#ff3a4a')
    # raios
    c.px([(17,2),(16,3),(15,4),(16,5),(17,5),(16,6),(15,7),(14,8)],'#ffe066'); c.px([(60,0),(59,1),(58,2),(59,3),(60,3),(59,4),(58,5),(57,6)],'#ffe066')
    return c.end()
REGIOES={'vila':vila,'floresta':floresta,'arena':arena,'mercado':mercado,'pantano':pantano,'torre':torre,'jardim':jardim,'montanha':montanha,'castelo':castelo}
if __name__=='__main__': mostra({k:f() for k,f in REGIOES.items()},sys.argv[1],5,4,(120,170,110,255))
