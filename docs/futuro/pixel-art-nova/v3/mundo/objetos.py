# Objetos do Bichinho, dos mini games, do céu e da mesinha do Fazer junto, no padrão novo. Usado por mundo.py.
from kit import *
CREME=['#8a5a4a','#d8b090','#f7e6c8','#fffaf0']
PAO=['#6e3a14','#b06a26','#e0a04c','#f8d088']
def cama(R=VERM,F=CREME,real=False):
    c=T(46,30)
    if real:
        c.layer(U(rect(5,6,40,20),ell(23,7,18,7)),['#2a1147','#562796','#8c4feb','#b285ff'],'cab',r=20); c.layer(D(U(rect(3,4,42,20),ell(23,6,20.5,8)),U(rect(6,7,39,30),ell(23,8,17.5,6.4))),OURO,'aro',r=20)
        c.layer(poly([(17,1),(19,-4),(22,0),(23.5,-5),(25,0),(28,-4),(30,1),(29,3),(18,3)]),OURO,'cor',r=7); c.px([(23,1)],'#ff5a7a'); c.px([(19,1),(27,1)],'#67e8f9')
        for x,y in ((12,10),(20,8),(28,8),(35,10),(16,14),(24,13),(32,14)): c.px([(x,y)],'#ffea79'); c.px([(x,y+1)],OURO[1])
    c.layer(U(ell(23,20,21.5,8.6),rect(2,19,43,24),ell(23,24,21.5,5)),R,'aro2',r=22)
    c.layer(ell(23,19,16.5,5.6),F,'colch',r=17,bias=.15); c.layer(ell(23,20.4,12,3.4),F,'colch2',r=14,bias=.45)
    if real: c.px([(x,26) for x in range(6,41,4)],'#ffea79'); c.px([(x+1,26) for x in range(6,41,4)],OURO[1])
    else: c.px([(x,26) for x in range(5,42,5)],R[3]); c.px([(x,27) for x in range(5,42,5)],R[1]); c.px([(21,23),(22,24),(23,24),(24,24),(25,23)],R[1])
    return c.end()
def janela(fase):
    c=T(32,34); S={'dia':['#3a9be0','#6cc0f4','#a8e0ff'],'tarde':['#e0703a','#ffa35a','#ffd49a'],'noite':['#0d1236','#1a2358','#2c3a80']}[fase]
    c.layer(rect(3,3,28,27),MARR,'cx',r=20)
    c.layer(rect(6,6,25,24),S,'ceu',r=14,cy=10,bias=-.2)
    if fase=='dia': c.layer(U(ell(12,12,3.4,2),ell(15,11,3,2.6)),NEVE,'nuv',r=4); c.layer(poly([(6,25),(6,20),(12,17),(19,21),(26,18),(26,25)]),VERDE,'mor',r=10)
    if fase=='tarde': c.layer(ell(20,14,3.6,3.6),['#f27f22','#ffd070','#fff2c0'],'sol',r=4); c.layer(poly([(6,25),(6,20),(12,17),(19,21),(26,18),(26,25)]),['#3a2a18','#6a5a24','#9a8a3a','#c8b860'],'mor',r=10)
    if fase=='noite': c.layer(D(ell(19,12,4,4),ell(21,10.6,3.4,3.4)),['#c8b060','#ffe9a0','#fffbe0'],'lua',r=4); c.px([(9,9),(12,14),(23,18),(10,19),(15,8)],'#fff6c8'); c.layer(poly([(6,25),(6,21),(12,18),(19,22),(26,19),(26,25)]),['#0a1420','#10283a','#1a3a4a','#2a5a62'],'mor',r=10)
    c.px([(15,y) for y in range(5,26)]+[(16,y) for y in range(5,26)],MARR[2]); c.px([(17,y) for y in range(6,25)],MARR[0]); c.px([(x,15) for x in range(5,27)],MARR[2]); c.px([(x,16) for x in range(6,26)],MARR[0])
    c.layer(rect(1,28,30,30),MARR,'peit',r=16); c.layer(rect(0,0,31,1),MARR,'varao',r=16)
    c.both(poly([(1,1),(10,1),(8,9),(5,15),(4,26),(1,26)]),['#6e1230','#b02a4a','#e8506a','#ff9aa0'],'cort',16,r=10); c.bpx([(4,4),(4,8),(7,3),(6,7)],'#8c1a3a',16)
    return c.end()
def bola():
    c=T(15,15); c.layer(ell(7.5,7.5,6.8,6.8),AZUL,'b',r=7); c.layer(D(D(ell(7.5,7.5,6.8,6.8),ell(4,10.5,7,7)),ell(11,3.8,4.4,4.4)),OURO,'f',r=7); c.px([(3,4),(4,3),(4,4)],'#ffffff'); return c.end()
def tigela(cheia):
    c=T(24,14)
    c.layer(poly([(1,5),(23,5),(20,13),(4,13)]),VERM,'p',r=11); c.layer(ell(12,5,11,2.8),VERM if not cheia else VERM,'b',r=11,bias=.3); c.layer(ell(12,5,9,1.9),['#3a0a14','#5a1420','#7a1c2a'],'d',r=9)
    if cheia: c.layer(U(ell(7,3.6,3,2.4),ell(12,2.6,3.6,2.8),ell(17,3.6,3,2.4),ell(12,4.6,8,1.8)),PAO,'r',r=9); c.px([(8,2),(12,1),(16,3),(10,4),(14,4)],PAO[3]); c.px([(9,4),(13,3),(17,4)],PAO[0])
    c.px([(11,9),(13,9),(10,10),(12,10),(14,10),(11,11),(12,11),(13,11)],'#ffe0d0'); return c.end()
def estandarte():
    c=T(22,34); c.layer(poly([(2,3),(20,3),(20,27),(11,33),(2,27)]),VERM,'t',r=17); c.layer(D(poly([(2,3),(20,3),(20,27),(11,33),(2,27)]),poly([(4,3),(18,3),(18,26),(11,30.6),(4,26)])),OURO,'b',r=15); c.layer(rect(0,1,21,3),MARR,'v',r=12); c.px([(0,2),(21,2)],'#ffea79')
    c.layer(poly([(6,14),(5.5,9),(8.5,12),(11,7.4),(13.5,12),(16.5,9),(16,14),(16,17),(6,17)]),OURO,'c',r=6); c.px([(11,15)],'#67e8f9'); c.px([(8,15),(14,15)],'#ff8ab0'); c.px([(9,21),(10,21),(12,21),(13,21),(9,22),(13,22),(10,23),(12,23),(11,24)],OURO[2]); return c.end()
def tocha():
    c=T(13,28); c.layer(poly([(4,13),(9,13),(7.6,27),(5.4,27)]),MARR,'c',r=9); c.layer(rect(2,12,10,14),['#25283d','#47587a','#7da0c4','#cadcf2'],'a',r=5); c.px([(6,20),(6,21)],'#7b8aa8')
    c.layer(poly([(6.5,0),(9,4),(11.4,8),(9.4,12.6),(3.6,12.6),(1.6,8),(4.6,5)]),LAR,'f',r=6); c.layer(poly([(6.6,4),(8.8,8.4),(7.8,12),(5.2,12),(4.4,8.6)]),['#f5b027','#ffea79','#fffbe0'],'g',r=4); return c.end(linha=False)
def petisco():
    c=T(20,19); c.layer(D(ell(10,9.5,9.4,9),U(ell(18.6,4,3.4,3),ell(16,1.4,2.6,2.2),ell(20,8,2.4,2))),PAO,'b',r=9); c.px([(6,5),(7,5),(6,6),(12,7),(13,7),(12,8),(7,11),(8,11),(7,12),(8,12),(13,13),(14,13),(13,14),(4,9),(10,15),(16,10)],'#5a2a14'); c.px([(6,5),(12,7),(7,11),(13,13)],'#8c4a26'); return c.end()
def banheira():
    c=T(66,34); B=['#7a86a8','#b8c4dc','#e8eef8','#ffffff']
    for x in (10,50): c.layer(U(ell(x+3,30.5,3.6,2.6),rect(x,26,x+5,30)),OURO,'pe%d'%x,r=4)
    c.layer(U(poly([(4,8),(62,8),(58,24),(51,29),(15,29),(8,24)])),B,'t',r=28); c.layer(U(rect(2,5,63,8),ell(2.5,7,2.5,2.4),ell(63.5,7,2.5,2.4)),B,'b',r=30,bias=.3)
    c.layer(U(ell(12,4,5,3.6),ell(20,3.4,5,4),ell(29,4.4,5,3),ell(38,3.6,5.4,4),ell(47,4,5,3.6),ell(54,4.6,4,3)),['#a8c8ec','#d4e8fc','#f4fbff','#ffffff'],'esp',r=22); c.px([(16,2),(24,3),(35,2),(43,3),(51,3)],'#ffffff'); c.px([(13,5),(26,5),(41,5)],'#9ac0ea')
    c.px([(x,14) for x in range(10,58,2)],B[1]); c.px([(14,18),(15,18),(15,19),(13,17)],'#ffffff'); return c.end()
def toalha():
    c=T(20,28); c.layer(rect(0,2,19,3),['#47587a','#7da0c4','#cadcf2'],'v',r=10); c.px([(0,1),(19,1)],'#cadcf2'); c.layer(poly([(3,1),(17,1),(17,25),(3,25)]),ROSA,'t',r=13); c.layer(rect(3,18,16,20),NEVE,'f',r=8); c.px([(x,26) for x in range(3,17,2)],ROSA[2]); c.px([(6,5),(6,8),(6,11),(13,6),(13,10),(13,14)],ROSA[1]); return c.end()
def sabonete():
    c=T(23,20); c.layer(U(ell(10,14,9.6,5),rect(3,11,17,17)),ROXO,'s',r=9,bias=.2); c.layer(ell(9.6,12.6,6,2.4),['#8c4feb','#b285ff','#e0ccff'],'s2',r=6)
    for x,y,r in ((17,6,4),(11,4,2.6),(21,12,1.8)): c.layer(ell(x,y,r,r),['#8fd0ff','#c8ecff','#f0fbff'],'b%d'%x,r=r); c.px([(int(x-r/2),int(y-r/2))],'#ffffff')
    return c.end(linha=False)
def chuveirinho():   # N2.24: enxaguar com o dedo; a água sai da base (a ponta azul)
    c=T(26,22); c.layer(thick((11,9),(23,2),4),['#47587a','#7da0c4','#cadcf2','#ffffff'],'cabo',r=9); c.layer(poly([(5,14),(8,7),(15,7),(18,14)]),NEVE,'cone',r=9,bias=.2); c.layer(rect(2,14,20,16),AZUL,'aro',r=12,bias=.2)
    c.px([(x,17) for x in range(4,20,3)],'#a8f0ff'); c.px([(9,9),(9,10)],'#ffffff'); return c.end()
def espuma(n):   # N2.24: 3 tamanhos, para grudar no pelo enquanto ensaboa
    P=[(ell(5,6,4,3.6),ell(10,5,4.4,4.2),ell(14,7,3.4,3)),(ell(4,5,3.4,3.2),ell(8.4,4.4,3.6,3.6)),(ell(3.4,3.4,2.8,2.8),)][n-1]
    c=T(18,11,2); c.layer(U(*P),['#8fb8e4','#cfe6fb','#f4fbff','#ffffff'],'e',r=9,bias=.35); return c.end('#7fa6d4',False)
def dentes():
    c=T(23,23); c.layer(thick((3,20),(14,9),3.6),AZUL,'c',r=9); c.layer(thick((14,9),(19,4),4.4),NEVE,'h',r=5); c.layer(poly([(12,5),(17,0),(20,3),(15,8)]),NEVE,'p',r=4); c.px([(13,4),(15,2),(17,1)],'#8fb0d8'); c.layer(U(ell(13,3.4,2.2,1.8),ell(16,1.4,2,1.6)),['#1f8a8a','#4cd0c0','#b0fff0'],'g',r=3); c.px([(6,16),(7,15),(8,14)],'#8fd0ff'); return c.end()
def patinho():
    c=T(20,18); c.layer(U(ell(8.6,12.4,8,4.8),poly([(0,8),(4,11),(2,14)])),OURO,'c',r=8,bias=.15); c.layer(ell(12.6,5.6,5,5),OURO,'h',r=5,bias=.15); c.layer(ell(7.6,12,3.6,2.4),OURO,'a',r=3); c.layer(poly([(16.4,5),(20,6.4),(16.4,8)]),LAR,'b',r=2.4); c.px([(14,4),(14,5)],'#24121a'); c.px([(13,4)],'#ffffff'); return c.end()
def flor():
    c=T(20,24)
    for x,y,x2 in ((6,10,8),(14,7,11),(11,15,10)): c.layer(thick((x,y),(x2,23),1.8),VERDE,'h%d'%x,r=6)
    c.layer(U(ell(4,19,3.4,1.8),ell(15,18,3.4,1.8)),VERDE,'f',r=3)
    for x,y,R in ((6,7,ROSA),(14,4.6,['#7a4a0a','#e0a020','#ffd84a','#fff4a0']),(11.4,13.4,ROXO)):
        c.layer(U(ell(x-2.2,y,2,2),ell(x+2.2,y,2,2),ell(x,y-2.2,2,2),ell(x,y+2.2,2,2)),R,'p%d'%x,r=4,rim=False); c.px([(int(x),int(y)),(int(x)-1,int(y)),(int(x),int(y)-1),(int(x)-1,int(y)-1)],'#fff2a0' if R is not None and x!=14 else '#a8601a')
    return c.end()
def ratinho():
    c=T(26,15); G=['#47405a','#7a7490','#aeaac0','#dcdae8']; c.layer(U(ell(12,9,9,5.4),poly([(2,10),(8,5),(10,13)])),G,'c',r=9); c.layer(ell(9,4.4,3,3),G,'o',r=3); c.layer(ell(9,4.6,1.5,1.6),ROSA,'oi',r=2); c.px([(5,8),(5,9)],'#24121a'); c.px([(5,8)],'#ffffff'); c.px([(1,10),(2,10)],'#f080b0')
    c.px([(21,10),(22,11),(23,11),(24,10),(25,9),(25,8),(24,7)],'#f080b0'); c.px([(8,14),(9,14),(15,14),(16,14)],'#f080b0'); c.px([(16,5),(16,7),(16,9)],G[1]); return c.end()
def novelo():
    c=T(22,17); c.layer(ell(8.5,8.5,7.8,7.8),ROSA,'n',r=8); 
    for a in (((3,4),(12,15)),((6,2),(15,11)),((2,9),(8,16)),((2,12),(14,3))):
        (x0,y0),(x1,y1)=a; n=max(abs(x1-x0),abs(y1-y0)); c.px([(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n)) for i in range(n+1)],ROSA[1])
    c.px([(4,4),(5,3),(5,4)],'#ffe6f0'); c.px([(14,15),(15,16),(16,16),(17,15),(18,14),(19,14),(20,15),(21,16)],ROSA[2]); return c.end()
def tapete():
    c=T(64,16); c.layer(ell(32,8,31.2,7.4),['#5a3a0a','#b3801c','#f0c040','#ffe99a'],'a',r=30); c.layer(ell(32,8,28,6),VERDE,'b',r=28); c.layer(ell(32,8,22,4.2),['#8a6a1a','#d8a83a','#ffe28a','#fff4c0'],'d',r=24); c.layer(ell(32,8,19,3.2),VERDE,'e',r=20,bias=-.2); c.px([(24,8),(28,7),(32,8),(36,7),(40,8),(32,6),(32,10)],'#ffe28a')
    return c.end()
def quadro():
    c=T(30,26); c.layer(rect(1,3,28,24),OURO,'m',r=20); c.layer(rect(4,6,25,21),['#3a86d8','#7cc4f6','#c0e8ff'],'c',r=14,cy=8); c.layer(ell(20,10,2.6,2.6),['#f5b027','#ffea79','#fffbe0'],'s',r=3); c.layer(poly([(4,22),(9,12),(13,16),(18,11),(26,22)]),PEDRA,'mt',r=10); c.px([(9,13),(8,14),(9,14),(18,12),(17,13),(18,13),(19,13)],'#ffffff'); c.layer(poly([(4,22),(4,18),(13,17),(26,19),(26,22)]),VERDE,'g',r=10); c.px([(14,0),(15,0),(13,1),(16,1),(12,2),(17,2)],MARR[1]); return c.end()
def laco():
    c=T(15,11); c.layer(poly([(0,1),(6,4),(6,7),(0,10)]),VERM,'e',r=5); c.layer(poly([(15,1),(9,4),(9,7),(15,10)]),VERM,'d',r=5); c.layer(ell(7.5,5.5,2.2,2.4),VERM,'n',r=2,bias=.3); c.px([(2,3),(12,3)],'#ffc0b0'); return c.end()
def chapeu():
    c=T(16,18); c.layer(poly([(8,2),(15,16),(1,16)]),ROXO,'c',r=9); c.px([(6,8),(7,8),(8,7),(9,7),(4,12),(5,12),(6,11),(7,11),(8,10),(9,10),(10,9),(8,14),(9,14),(10,13),(11,13),(12,12)],'#ffd84a'); c.layer(ell(8,2,2.3,2.3),OURO,'p',r=2.4,bias=.2); c.layer(rect(0,15,15,16),ROSA,'b',r=8); return c.end()
def cachecol():
    c=T(26,20); c.layer(D(D(ell(13,1,12.8,8.6),ell(13,-2.4,11.6,7.4)),rect(0,-9,26,-1)),VERDE,'v',r=12,bias=.1); c.layer(poly([(16,7),(21,6),(23,18),(18,18.6)]),VERDE,'p',r=8); c.layer(ell(18,7,2.6,2.4),VERDE,'n',r=2.4,bias=.3)
    c.px([(4,3),(4,4),(5,5),(9,5),(9,6),(9,7),(13,5),(13,6),(13,7),(13,8)],'#d8ffe0'); c.px([(18,13),(19,13),(20,13),(21,13),(19,16),(20,16),(21,16),(22,16)],'#d8ffe0'); c.px([(18,19),(20,19),(22,19)],VERDE[2]); return c.end()
def cachecolp():   # para pescoço fino (beija-flor, esquilo)
    c=T(18,15); c.layer(D(D(ell(9,1,8.8,6.6),ell(9,-1.8,7.8,5.6)),rect(0,-9,18,-1)),VERDE,'v',r=8,bias=.1); c.layer(poly([(11,5),(15,4),(16,13),(12,13.6)]),VERDE,'p',r=6); c.layer(ell(12.4,5,2,2),VERDE,'n',r=2,bias=.3)
    c.px([(3,3),(3,4),(6,4),(6,5),(9,4),(9,5),(9,6)],'#d8ffe0'); c.px([(12,9),(13,9),(14,9),(13,11),(14,11),(15,11)],'#d8ffe0'); return c.end()
def casinhapet():
    c=T(40,38); c.layer(rect(5,17,34,35),AREIA,'p',r=18); c.px([(x,y) for y in (22,27,32) for x in range(5,35)],AREIA[1]); c.layer(U(rect(13,24,26,35),ell(20,24.5,7,6.5)),['#1a0f14','#2d1a1c','#452a26'],'po',r=9)
    c.layer(poly([(20,2),(39,19),(35,22),(20,9),(5,22),(1,19)]),VERM,'t',r=18); c.layer(poly([(20,9),(30,17.6),(10,17.6)]),AREIA,'f',r=9); c.layer(U(ell(20,14.6,1.8,1.6)),VERM,'pt',r=2); c.px([(17,12),(19,11),(21,11),(23,12)],VERM[1]); c.layer(rect(3,35,36,36),PEDRA,'b',r=18); c.px([(x,36) for x in (7,16,25,33)],PEDRA[0]); return c.end()
def escova():
    c=T(24,18); c.layer(thick((14,8),(22,15),4),MARR,'c',r=6); c.layer(U(ell(8,6,8,4.6)),MARR,'e',r=8,bias=.15)
    for x in range(2,14,2): c.px([(x,11),(x,12),(x,13)],'#e8e4f4'); c.px([(x+1,11),(x+1,12)],'#a8a0c4')
    c.px([(5,5),(6,4),(7,4)],MARR[3]); return c.end()
def lua():
    c=T(30,30); c.layer(ell(15,15,14,14),['#8a86b0','#cfc8dc','#fff3cf','#ffffff'],'l',r=15,bias=.1)
    for x,y,r in ((10,10,3),(19,8,2),(21,17,3.4),(12,20,2.6),(17,24,1.6),(8,16,1.4)): c.layer(ell(x,y,r,r*.86),['#a8a0c0','#d8cfd8','#ece0cc'],'c%d'%x,r=r*1.6,bias=-.2,rim=False)
    return c.end('#8078b0',False)
def nuvem(k):
    W,H,f={1:(48,18,[ell(12,12,10,5),ell(22,8,9,7.6),ell(33,10,9,6.4),ell(40,13,7,4),rect(6,12,42,16)]),2:(32,13,[ell(8,8.6,7,4),ell(16,6,7,5.6),ell(24,8.6,7,4),rect(4,9,27,12)]),3:(66,24,[ell(14,16,13,6.6),ell(28,10,12,10),ell(44,12,12,9),ell(55,17,10,6),rect(6,17,60,22)])}[k]
    c=T(W,H); c.layer(U(*f),['#a8c4ea','#d4e6fa','#f6fbff','#ffffff'],'n',r=W/3); return c.end(None,False)
def cadeado():
    c=T(20,24); c.layer(D(U(ell(10,8,6.6,7),rect(3.4,8,15.6,12)),U(ell(10,8.4,3.6,4.2),rect(6.4,8.4,12.6,13))),['#47587a','#7da0c4','#cadcf2','#ffffff'],'a',r=7); c.layer(U(rect(2,11,17,22)),OURO,'c',r=10); c.px([(9,15),(10,15),(8,16),(9,16),(10,16),(11,16),(9,17),(10,17),(9,18),(10,18),(9,19),(10,19)],'#4a2408'); return c.end()
def jarra(cheia):
    c=T(32,38); 
    corpo=U(ell(16,30,13.4,6.4),rect(2.6,14,28.4,30),ell(16,14,13.4,5.6))
    if cheia:
        c.layer(corpo,OURO,'m',r=20)
        import random; R=random.Random(4)
        for y in range(9,37,3):
            for x in range(3+(y%2)*2,30,5):
                x2=x+R.randint(-1,1); y2=y+R.randint(0,1)
                if corpo(x2+5.5,y2+3) and corpo(x2-.5,y2) and corpo(x2+5.5,y2) and corpo(x2-.5,y2+3): c.px([(x2,y2+1),(x2+4,y2+1)],OURO[1]); c.px([(x2+1,y2),(x2+2,y2),(x2+3,y2)],'#fff3a8'); c.px([(x2+1,y2+2),(x2+2,y2+2),(x2+3,y2+2)],OURO[1]); c.px([(x2+1,y2+1),(x2+2,y2+1),(x2+3,y2+1)],OURO[2])
    else: c.layer(corpo,['#2a3a6a','#4a68a0','#7aa4d0','#a8d4f0'],'m',r=22,bias=-.25)
    c.layer(U(rect(8,6,23,10)),['#4a68a0','#8ab8e0','#c0e4f8','#ffffff'],'g',r=10); c.layer(U(rect(6,1,25,5)),MARR,'t',r=10,bias=.1)
    c.px([(6,y) for y in range(15,27)]+[(7,y) for y in range(13,20)],'#f0fbff'); c.px([(25,y) for y in range(24,31)],'#d8f0ff'); return c.end()
def peixe(R):
    c=T(34,20); c.layer(poly([(24,10),(33,2),(31,10),(33,18)]),R,'r',r=7); c.layer(poly([(10,5),(18,0),(22,5)]),R,'b',r=6); c.layer(poly([(12,15),(16,19),(19,15)]),R,'b2',r=4); c.layer(ell(14,10,13,6.8),R,'c',r=12,bias=.1); c.layer(poly([(14,9),(20,11),(15,14)]),R,'n',r=4)
    c.px([(6,8),(7,8),(6,9),(7,9)],'#ffffff'); c.px([(6,9),(7,9)],'#141020'); c.px([(10,6),(11,7),(11,8),(11,9),(11,10),(11,11),(10,12)],R[0]); c.px([(17,7),(20,7),(18,13),(21,12),(23,9)],R[3]); c.px([(2,12),(3,12)],R[0]); c.px([(29,6),(29,14),(28,10)],R[0]); return c.end()
def tronco():
    c=T(26,34); c.layer(U(rect(3,6,21,32),poly([(3,24),(0,33),(8,33)]),poly([(22,24),(26,33),(17,33)])),MARR,'t',r=17); c.layer(ell(12.6,6,10,4.6),PAO,'a',r=9); c.layer(ell(12.6,6,6,2.6),PAO,'a2',r=9,bias=-.4); c.px([(12,6),(13,6)],PAO[0]); c.px([(7,14),(7,15),(7,16),(12,18),(12,19),(12,20),(12,21),(17,13),(17,14),(17,15),(16,25),(16,26),(8,24),(8,25)],MARR[0]); c.layer(ell(20,17,3,2.4),VERDE,'f',r=3); c.layer(U(ell(4,30,4,2.4)),VERDE,'f2',r=3); return c.end()
def rocha():
    c=T(36,24); c.layer(poly([(2,23),(0,16),(6,7),(14,2),(24,3),(32,10),(36,18),(34,23)]),PEDRA,'p',r=17); c.px([(12,8),(13,9),(14,9),(15,10),(15,11),(24,13),(25,14),(26,14),(27,15),(8,16),(9,17),(18,18),(19,18)],PEDRA[0]); c.px([(10,6),(11,5),(12,5),(20,5),(21,5)],'#ece9f0'); c.layer(U(ell(6,21,6,2.6),ell(28,21.6,5,2)),VERDE,'g',r=6); return c.end()
def moeda():
    c=T(13,13); c.layer(ell(6.5,6.5,5.9,5.9),OURO,'m',r=6); c.layer(ell(6.5,6.5,3.6,3.8),OURO,'m2',r=3.4,bias=-.35); c.px([(4,3),(5,3),(3,4)],'#fffbe0'); c.px([(6,5),(6,6),(6,7)],'#ffea79'); return c.end()
def mola(solta):
    h=22 if solta else 14; c=T(18,h+2); c.layer(rect(0,0,17,3),VERM,'p',r=9); n=4 if solta else 2
    for i in range(n): y=5+i*((h-7)//n); c.px([(x,y) for x in range(4,14)],'#cadcf2'); c.px([(x,y+1) for x in range(5,14)],'#7da0c4'); c.px([(3,y+1),(14,y+1),(4,y+2),(13,y+2)],'#47587a')
    c.layer(rect(2,h-1,15,h+1),PEDRA,'b',r=8); return c.end(linha=False)
def sudoku():
    c=T(32,32); P=['#b8a890','#e4d8c4','#fbf6ea','#ffffff']; c.layer(rect(1,1,30,30),P,'f',r=26)
    for k in range(6,30,5): c.px([(k,y) for y in range(1,31)]+[(x,k) for x in range(1,31)],'#d0c2ae')
    for k in (11,21): c.px([(k,y) for y in range(1,31)]+[(x,k) for x in range(1,31)],'#6a5a6e')
    N3={1:['.#.','##.','.#.','###'],2:['##.','..#','.#.','###'],4:['#.#','#.#','###','..#'],5:['###','##.','..#','##.'],3:['##.','.#.','..#','##.'],6:['.##','#..','###','###']}
    def num(x,y,n,col): c.px([(x+i,y+j) for j,r in enumerate(N3[n]) for i,ch in enumerate(r) if ch=='#'],col)
    for x,y,n,col in ((2,1,3,ROXO[1]),(12,2,5,ROXO[1]),(27,2,1,ROXO[1]),(7,7,1,ROXO[1]),(22,7,6,ROXO[1]),(2,12,4,ROXO[1]),(17,12,2,'#1a8a3a'),(27,17,4,ROXO[1]),(7,17,6,ROXO[1]),(12,22,3,ROXO[1]),(22,22,2,ROXO[1]),(2,27,5,ROXO[1]),(17,27,1,'#1a8a3a')): num(x,y,n,col)
    return c.end()
def pulo():
    c=T(34,34); N=['#a8c4ea','#d4e6fa','#f6fbff','#ffffff']
    c.layer(U(ell(8,29,7,3.4),ell(14,28,6,4)),N,'a',r=9); c.layer(U(ell(24,20,7,3.4),ell(18,20.6,5,2.8)),N,'b',r=9); c.layer(U(ell(9,10.6,7,3.2),ell(14,11,5,2.6)),N,'d',r=9)
    c.cola(dict(zip(('rows','pal'),dado(moeda()))),19,3); c.px([(26,30),(27,29),(28,28),(29,27),(29,26),(30,28)],'#ffd84a'); c.layer(poly([(28,22),(33,29),(29.6,29),(29.6,33),(26.4,33),(26.4,29),(23,29)]),VERDE,'s',r=6); return c.end()
def dado(c):
    d=Cv.data(c); return d['rows'],d['pal']
# --- N2.25: Chuva de petiscos e Pega o ratinho ---
def osso():
    c=T(24,14); c.layer(U(thick((6,7),(18,7),5),ell(4.4,4.2,3.6,3.4),ell(4.4,9.8,3.6,3.4),ell(19.6,4.2,3.6,3.4),ell(19.6,9.8,3.6,3.4)),OSSO,'o',r=11,bias=.15); c.px([(3,3),(4,2),(18,3),(19,2),(9,5),(10,5),(11,5)],'#ffffff'); c.px([(13,8),(14,8)],OSSO[1]); return c.end()
def coxinha():
    c=T(23,22); c.layer(U(thick((12,12),(19,18.6),3.4),ell(20.6,17.4,2.2,2.2),ell(18.6,20,2.2,2.2)),OSSO,'o',r=5,bias=.2); c.layer(U(ell(8.6,8.4,8,7.8),poly([(10,15),(15.6,9),(16.4,14.6),(14.4,16.4)])),['#5a2410','#9a4a1c','#d47a30','#f8b868'],'c',r=9)
    c.px([(5,4),(6,3),(4,5),(5,5)],'#ffe2b0'); c.px([(10,6),(6,10),(11,11),(8,13)],'#9a4a1c'); return c.end()
def pedrinha():
    c=T(19,17); c.layer(poly([(2,12),(0.6,7),(5,1.6),(12,0.4),(17.4,4.4),(18.6,10.6),(14,16),(6,16.4)]),PEDRA,'p',r=9); c.px([(8,5),(9,6),(9,7),(10,8),(13,10),(12,11),(5,11),(6,12)],PEDRA[0]); c.px([(5,4),(6,3),(7,3)],'#ece9f0'); return c.end()
TERRA=['#2a160e','#5a3420','#8a5836','#b98556']
def toca():   # o buraco (o bicho sai da frente dele) e a borda de trás
    c=T(54,20); c.layer(ell(27,10.5,26,9.4),TERRA,'t',r=26); c.layer(ell(27,10,21,6.6),['#0c0710','#160c14','#20121a'],'b',r=20,bias=-.5,rim=False); c.px([(8,5),(14,3),(40,3),(46,6),(27,1)],TERRA[3]); return c.end()
def tocaf():   # a borda da frente, por cima do bicho: tapa o corpo
    c=T(54,24); c.layer(D(U(ell(27,10.5,26,9.4),ell(27,14,24,8)),U(ell(27,8,21.4,7),rect(0,-4,54,8))),TERRA,'t',r=22,bias=.1)
    c.layer(U(ell(8,19,6,2.8),ell(19,21,6,2.4),ell(33,21,7,2.4),ell(46,19,6,2.8)),VERDE,'g',r=8); c.px([(6,14),(5,15),(24,18),(25,17),(40,17),(41,16)],VERDE[3]); c.px([(14,16),(20,17),(30,17),(36,16)],TERRA[1]); return c.end()
def rato(pego=False,queijo=False):
    G=['#47405a','#7a7490','#aeaac0','#dcdae8']; c=T(34,36)
    c.both(ell(7,8,6.4,6.6),G,'o',17,r=7); c.both(ell(7.4,8.6,3.6,3.9),ROSA,'oi',17,r=4)
    c.layer(U(ell(17,28,9.6,11)),G,'c',r=11); c.layer(ell(17,30,5.6,8),['#aeaac0','#dcdae8','#f4f2fa','#ffffff'],'b',r=7)
    c.layer(U(ell(17,14.6,10.4,8.6),ell(17,18.6,6.4,5)),G,'h',r=11,bias=.1); c.layer(ell(17,19,4.6,3.6),['#aeaac0','#dcdae8','#f4f2fa','#ffffff'],'f',r=4)
    if pego:
        c.bpx([(9,13),(10,14),(11,15),(10,16),(9,17)],'#24121a',17); c.px([(15,20),(16,21),(17,21),(18,20),(16,22),(17,22)],'#24121a'); c.px([(16,22),(17,22)],'#f080b0')
    else:
        c.bpx([(x,y) for x in (10,11,12) for y in (12,13,14,15)],'#24121a',17); c.px([(10,12),(11,12),(10,13),(21,12),(22,12),(21,13)],'#ffffff'); c.px([(15,20),(16,20),(17,20),(18,20)],'#7a7490')
        c.px([(16,21),(17,21)],'#ffffff')
    c.px([(16,17),(17,17),(15,17),(18,17),(16,18),(17,18)],'#f080b0'); c.px([(16,17)],'#ffc8de'); c.bpx([(6,18),(5,18),(4,17),(6,20),(5,20),(4,21)],'#dcdae8',17)
    if queijo:
        c.layer(poly([(8,31),(25,24.6),(27,27),(27,33),(8,33)]),['#a86a10','#e0a020','#ffd84a','#fff2a0'],'q',r=10); c.px([(13,31),(14,31),(13,32),(20,29),(21,29),(20,30),(21,30),(24,31)],'#c07e14')
        c.both(ell(8.4,30,2.4,2.2),G,'p',17,r=3)
    else: c.both(ell(8.4,29,2.6,2.6),G,'p',17,r=3); c.bpx([(7,30),(8,30)],'#f080b0',17)
    return c.end()
def ourico(bravo=False):
    E=['#2e1a14','#5a3626','#8a5a3a','#c89a68']; P=['#a87848','#dcb07c','#f6dcae','#fff4d8']; c=T(40,36)
    pts=[]
    for i in range(23):   # espinhos em volta
        a=math.pi*(1.0+(i-1.5)/19.0); R=19 if i%2 else 14.6; pts.append((20+R*math.cos(a),19+R*math.sin(a)))
    c.layer(U(poly(pts+[(34,34),(6,34)]),ell(20,24,15,13)),E,'e',r=17)
    for x,y in ((9,12),(14,7),(20,5),(26,7),(31,12),(7,19),(33,19),(12,15),(28,15),(17,10),(23,10)): c.px([(x,y),(x,y+1)],E[3]); c.px([(x+1,y+1),(x+1,y+2)],E[0])
    c.both(ell(10.4,16.4,3,3),P,'o',20,r=3); c.layer(U(ell(20,22,9.8,7.8),ell(20,30,8.4,8)),P,'f',r=11)
    if bravo: c.bpx([(13,18),(14,19),(15,19),(16,20)],'#2e1a14',20)
    c.bpx([(x,y) for x in (14,15) for y in (20,21,22)],'#24121a',20); c.px([(14,20),(24,20)],'#ffffff')
    c.px([(19,23),(20,23),(18,23),(21,23),(19,24),(20,24)],'#24121a'); c.px([(18,23)],'#7a6a8a'); c.bpx([(12,24),(13,24),(12,25)],'#f0a088',20)
    c.px([(18,26),(19,27),(20,27),(21,26)] if not bravo else [(18,27),(19,26),(20,26),(21,27)],'#8a5a3a'); c.both(ell(11.6,30,2.6,2.4),P,'p',20,r=3); return c.end()
# --- N2.25 parte 2: Siga o brilho e Trio de cristais ---
def face(c,pts,col):   # uma face lapidada: cor chapada, sem borda de volume
    f=poly(pts); q=c.pad; c.px([(x,y) for y in range(-q,c.h-q) for x in range(-q,c.w-q) if f(x+.5,y+.5)],col)
def gema(pts,R,k=.52,brilho=((7,6),(8,6),(7,7)),w=22,h=22):   # pedra lapidada: a mesa no meio e uma face para cada lado, com luz do alto à esquerda
    c=T(w,h); n=len(pts); cx=sum(p[0] for p in pts)/n; cy=sum(p[1] for p in pts)/n
    M=[(cx+(x-cx)*k,cy+(y-cy)*k-.4) for x,y in pts]; face(c,pts,R[1])
    for i in range(n):
        (x0,y0),(x1,y1)=pts[i],pts[(i+1)%n]; mx,my=(x0+x1)/2-cx,(y0+y1)/2-cy; L=math.hypot(mx,my) or 1; luz=-(mx*.6+my*.8)/L
        face(c,[pts[i],pts[(i+1)%n],M[(i+1)%n],M[i]],R[3] if luz>.55 else R[2] if luz>-.05 else R[1] if luz>-.75 else R[0])
    face(c,M,R[2]); f=poly(M); q=c.pad
    c.px([(x,y) for y in range(-q,h+q) for x in range(-q,w+q) if f(x+.5,y+.5) and (x-cx)*.6+(y-cy)*.8<-1.6],R[3]); c.px(brilho,'#ffffff'); return c.end()
RUBI=['#6a0a2c','#b8163c','#f0405a','#ffa0a4']; SAFIRA=['#142a78','#2054c8','#3f92f4','#a4dcff']; ESMER=['#0a4a30','#14884a','#30c860','#a8f8a0']; TOPAZ=['#7a4408','#d08414','#ffc832','#fff0a0']; AMET=['#3a1670','#6a30c0','#a464f4','#dcb8ff']
def rubi(): return gema([(11,0),(22,11),(11,22),(0,11)],RUBI,brilho=((9,7),(8,8),(9,8)))
def safira(): return gema([(11,0),(15,5),(19.4,11),(19.4,16),(15.4,20.6),(11,22),(6.6,20.6),(2.6,16),(2.6,11),(7,5)],SAFIRA,k=.5,brilho=((8,11),(9,10),(8,12)))
def esmeralda(): return gema([(7,0),(15,0),(19.4,4.4),(19.4,17.6),(15,22),(7,22),(2.6,17.6),(2.6,4.4)],ESMER,k=.55,brilho=((8,7),(9,7),(8,8)))
def topazio(): return gema([(6,3),(16,3),(22,9),(11,21.6),(0,9)],TOPAZ,k=.5,brilho=((7,7),(8,7),(7,8)))
def ametista(): return gema([(11,0),(20.6,5.5),(20.6,16.5),(11,22),(1.4,16.5),(1.4,5.5)],AMET,k=.55,brilho=((8,7),(9,7),(8,8)))
def prisma(c,x,y,w,h,R,dx=0,ponta=.34):   # cristal em pé: 3 faces e a ponta; dx = quanto ele inclina
    t=h*ponta; X=lambda px,py: px+dx*(y-py)/h   # x do pé em cada altura
    e,d=x-w/2,x+w/2; a,b=x-w*.16,x+w*.26; o=y-h+t; tip=(x+dx-w*.04,y-h)
    face(c,[(X(e,o),o),(X(a,o+t*.28),o+t*.28),(a,y),(e,y)],R[3]); face(c,[(X(a,o+t*.28),o+t*.28),(X(b,o+t*.28),o+t*.28),(b,y),(a,y)],R[2]); face(c,[(X(b,o+t*.28),o+t*.28),(X(d,o),o),(d,y),(b,y)],R[1])
    face(c,[(X(e,o),o),tip,(X(a,o+t*.28),o+t*.28)],R[4]); face(c,[tip,(X(b,o+t*.28),o+t*.28),(X(a,o+t*.28),o+t*.28)],R[3]); face(c,[tip,(X(d,o),o),(X(b,o+t*.28),o+t*.28)],R[2])
    for k in range(int(h*.3),int(h*.62)): yy=y-h+k+t*.4; c.px([(X(e,yy)+2,yy)],R[4])
def cristal(n,aceso=False):   # os 4 cristais: cada um com cor e forma próprias; o apagado tem a mesma grade, só mais escuro
    R={1:['#0a5a34','#1a9a4a','#3cd86a','#9cf8a0','#eafff0'],2:['#8a4a08','#dc8c14','#ffcc3a','#fff09a','#fffce8'],3:['#7a1450','#c83488','#ff6cb8','#ffb8e0','#fff0fa'],4:['#143c8a','#2470d8','#4cb0ff','#aae4ff','#f0fbff']}[n]
    if not aceso: R=[mist(v,'#1c1436',.52) for v in R]
    c=T(58,64,4)
    if n==1: prisma(c,29,56,20,54,R,2); prisma(c,14,57,13,30,R,-5); prisma(c,45,57,12,26,R,5)
    if n==2: prisma(c,20,56,18,42,R,-6); prisma(c,39,57,18,42,R,6); prisma(c,29,58,11,20,R,0)
    if n==3: prisma(c,13,56,12,24,R,-3); prisma(c,46,56,13,34,R,3); prisma(c,29,57,28,44,R,0,.46)
    if n==4: prisma(c,41,56,20,50,R,5); prisma(c,23,57,16,36,R,-3); prisma(c,9,57,10,20,R,-4)
    c.layer(U(ell(12,58,11,5),ell(29,59,17,6),ell(47,58,10,5)),PEDRA,'r',r=16); c.layer(U(ell(8,61,7,2.4),ell(26,62,9,2.2),ell(46,61,9,2.4)),VERDE,'g',r=9)
    c.px([(16,56),(17,56),(33,57),(34,57),(48,56)],PEDRA[3]); c.px([(6,60),(24,61),(44,60),(45,60)],VERDE[3]); return c.end()
def mist(a,b,k): return '#'+''.join('%02x'%round(int(a[i:i+2],16)*(1-k)+int(b[i:i+2],16)*k) for i in (1,3,5))
# --- mesinha do Fazer junto ---
def mesa(w=64):
    c=T(w,18,1); c.layer(rect(4,6,8,17),MARR,'p1',r=6); c.layer(rect(w-9,6,w-5,17),MARR,'p2',r=6); c.layer(rect(6,5,w-7,8),['#2d1610','#3f2016','#532c1b'],'s',r=w/2,rim=False); c.layer(rect(0,0,w-1,5),['#6a3a1a','#a86a34','#d08e4c','#f0bc7c'],'t',r=w/2,bias=.05); c.px([(x,3) for x in range(6,w-6) if x%11 not in (0,1,2)],'#b87a40'); return c.end()
def livro():
    c=T(34,17); c.layer(poly([(0,3),(16.5,6),(33,3),(33,15),(17,17),(0,15)]),['#0e301d','#1a592e','#3db841','#87f542'],'c',r=16); c.layer(poly([(2,1),(16.5,4.6),(16.5,14.6),(2,12)]),OSSO,'p1',r=10,bias=.4); c.layer(poly([(32,1),(17.5,4.6),(17.5,14.6),(32,12)]),OSSO,'p2',r=10,bias=.4)
    for i,y in enumerate((5,7,9,11)): c.px([(x,y+(x>9)) for x in range(5,14-(i==3)*4)],'#b8a4b4'); c.px([(x,y+(x<25)) for x in range(20,30-(i==3)*5)],'#b8a4b4')
    return c.end()
def capa():   # o livro visto por trás: é o que aparece quando alguém lê de frente para a gente
    c=T(34,17); c.layer(poly([(1,0),(16.5,3),(33,0),(33,2),(16.5,5),(1,2)]),OSSO,'pg',r=14,bias=.3); c.layer(poly([(0,2),(16,5),(16,17),(0,14)]),VERDE,'c1',r=11); c.layer(poly([(34,2),(18,5),(18,17),(34,14)]),VERDE,'c2',r=11); c.layer(rect(15,4,18,16),['#0a2415','#134524','#1a592e'],'l',r=8)
    c.px([(x,6+(x>8)) for x in range(4,13)]+[(x,6+(x<26)) for x in range(21,30)],'#c8ffa0'); c.px([(7,10),(8,9),(9,10),(8,11),(8,10)],'#ffd84a'); return c.end()
def boneco():   # companhia neutra de quem ainda não tem personagem nem pet
    c=T(40,46); B=['#6a6480','#a8a4bc','#dcdaea','#ffffff']
    c.layer(U(ell(20,40,13,12),rect(8,38,32,45)),B,'corpo',r=13); c.layer(U(ell(20,17,16,14.6),ell(20,21,14.6,11.4)),B,'cab',r=16,bias=.12)
    c.layer(U(D(ell(20,31,13,6.4),rect(0,0,40,29)),rect(9,30,31,32)),VERDE,'cach',r=12,bias=.1); c.layer(poly([(24,33),(30,32),(31,44),(25,44.6)]),VERDE,'pont',r=8); c.px([(12,31),(12,32),(12,33),(17,32),(17,33),(17,34),(22,32),(22,33),(22,34),(26,38),(27,38),(28,38),(29,38)],'#d8ffe0')
    for x in (12,25): c.px([(x+i,y) for i in range(3) for y in range(16,21)],'#24121a'); c.px([(x,16),(x,17)],'#ffffff')
    c.px([(8,22),(9,22),(10,22),(9,23),(29,22),(30,22),(31,22),(30,23)],'#f5a8b8'); c.px([(17,23),(18,24),(19,24),(20,24),(21,24),(22,23)],'#4a3a5a'); return c.end()
def caneca():
    c=T(12,11); c.layer(D(ell(9,6,3.4,3),ell(8.8,6,1.6,1.4)),AZUL,'a',r=4); c.layer(rect(0,1,7,9),AZUL,'c',r=6); c.layer(ell(4,1.4,3.6,1.4),['#3a1c14','#5a2e1c','#7a4426'],'l',r=4,rim=False); c.px([(3,5),(5,5),(3,6),(4,6),(5,6),(4,7)],'#ffd0dc'); return c.end()
OBJ={'o:cama':cama,'o:cama2':lambda:cama(ROXO,['#8a5a8a','#c8a8d8','#eedcff','#ffffff'],True),'o:janela:manha':lambda:janela('dia'),'o:janela:tarde':lambda:janela('tarde'),'o:janela:noite':lambda:janela('noite'),'o:bola':bola,'o:tigela':lambda:tigela(True),'o:tigelaV':lambda:tigela(False),'o:estandarte':estandarte,'o:tocha':tocha,'o:petisco':petisco,'o:banheira':banheira,'o:toalha':toalha,'o:sabonete':sabonete,'o:chuveirinho':chuveirinho,'o:espuma1':lambda:espuma(1),'o:espuma2':lambda:espuma(2),'o:espuma3':lambda:espuma(3),'o:dentes':dentes,'o:patinho':patinho,'o:flor':flor,'o:ratinho':ratinho,'o:novelo':novelo,'o:tapete':tapete,'o:quadro':quadro,'o:laco':laco,'o:chapeu':chapeu,'o:cachecol':cachecol,'o:cachecolP':cachecolp,'o:casinhaPet':casinhapet,'o:escova':escova,
'e:lua':lua,'e:nuvem1':lambda:nuvem(1),'e:nuvem2':lambda:nuvem(2),'e:nuvem3':lambda:nuvem(3),'u:cadeado':cadeado,'u:jarra':lambda:jarra(True),'u:jarraV':lambda:jarra(False),
'j:peixe:comum':lambda:peixe(['#10305a','#2a6ab8','#5cb0f0','#c0ecff']),'j:peixe:raro':lambda:peixe(ROXO),'j:peixe:dourado':lambda:peixe(OURO),'j:tronco':tronco,'j:pedra':rocha,'j:moeda':moeda,'j:mola':lambda:mola(False),'j:mola2':lambda:mola(True),'j:sudoku':sudoku,'j:pulo':pulo,
'j:osso':osso,'j:coxinha':coxinha,'j:pedrinha':pedrinha,'j:toca':toca,'j:tocaF':tocaf,'j:rato':rato,'j:ratoQ':lambda:rato(queijo=True),'j:ratoP':lambda:rato(pego=True),'j:ourico':ourico,'j:ouricoB':lambda:ourico(True),
'j:rubi':rubi,'j:safira':safira,'j:esmeralda':esmeralda,'j:topazio':topazio,'j:ametista':ametista,**{'j:cristal%d%s'%(n,'A' if a else ''):(lambda n=n,a=a:cristal(n,a)) for n in (1,2,3,4) for a in (False,True)},
'd:mesa':mesa,'d:livro':capa,'d:caneca':caneca,'d:boneco':boneco}
if __name__=='__main__': mostra({k:f() for k,f in OBJ.items()},sys.argv[1],4,7,(108,150,140,255))
