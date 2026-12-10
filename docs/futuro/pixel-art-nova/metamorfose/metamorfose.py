# Metamorfose (N13): prévias de pixel art no padrão "Hi-Bit" (N2.19).
# Rodar dentro desta pasta: python3 metamorfose.py  -> PNGs, JSONs e folha.png
import json,sys,math,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from pp import Cv,ell,rect,poly,U,D,thick
from PIL import Image,ImageDraw,ImageFont
O='#141020'
CREME=['#6b5a7e','#b9a99a','#e6dbc6','#fff6dc']
VERDE=['#0e301d','#1a592e','#3db841','#87f542']
JADE=['#123b3a','#1f7a5c','#4cc38a','#b6f5c8']
OURO=['#733e0c','#b36b19','#f5b027','#ffea79']
LAR=['#5c1800','#bd420b','#f27f22','#ffb56e']
ROXO=['#2a1147','#562796','#8c4feb','#b285ff']
ROXOE=['#140a24','#2a1147','#4a2380','#6e3fb8']
MARR=['#2d1610','#532c1b','#8c5236','#b07e60']
PAPEL=['#47587a','#7da0c4','#cadcf2','#f4f8ff']
def eye(c,x,y,h=3):
    c.px([(x,y+i) for i in range(h)]+[(x+1,y+i) for i in range(h)],O)
    c.px([(x,y)],'#ffffff')
def closed(c,x,y):
    c.px([(x,y),(x+1,y+1),(x+2,y+1),(x+3,y)],O)
def blush(c,x,y): c.px([(x,y),(x+1,y)],'#ff8fa3')

def ovo():
    c=Cv(22,26)
    c.layer(U(ell(11,21,10,3.2)),VERDE,'f',r=8)
    c.layer(U(ell(11,14,7,8.5),ell(11,9,5.2,6)),CREME,'o',r=7)
    for x in (8,11,14): c.px([(x,y) for y in range(6,20,2)],'#cfc2ad')
    c.px([(7,6),(8,5)],'#ffffff')
    closed(c,7,13); closed(c,12,13); blush(c,6,15); blush(c,15,15)
    c.outline(O,{('o','f'):'#1a592e'})
    return c
def lagarta():
    c=Cv(44,24)
    segs=[(6+i*5,15-(1 if i%2 else 0)) for i in range(6)]
    for i,(x,y) in enumerate(segs): c.layer(ell(x,y,4.6,4.8),VERDE,'b%d'%i,r=5)
    for i,(x,y) in enumerate(segs): c.px([(x,y-4),(x,y-3)],OURO[2]); c.px([(x-1,y+4),(x+1,y+4)],O)
    c.layer(ell(36,12,6.5,6.5),VERDE,'h',r=6,bias=.25)
    c.px([(33,5),(32,4),(31,3)],O); c.px([(38,5),(39,4),(40,3)],O); c.px([(31,2),(40,2)],OURO[3])
    eye(c,33,10); eye(c,38,10); blush(c,31,14); blush(c,40,14)
    c.px([(35,15),(36,16),(37,15)],O)
    inner={('b%d'%i,'b%d'%(i+1)):'#1a592e' for i in range(5)}; inner[('b5','h')]='#1a592e'
    c.outline(O,inner)
    return c
def casulo(twig=True):
    c=Cv(22,38)
    if twig: c.layer(rect(0,1,21,3),MARR,'g',r=10)
    c.px([(10,5),(11,5),(10,6),(11,6)],'#0e301d')
    c.layer(U(ell(11,17,6.5,9),ell(11,25,4.5,8),ell(11,32,2,2.5)),JADE,'c',r=7)
    c.px([(x,12) for x in (7,9,11,13,15)],OURO[3]); c.px([(x,13) for x in (8,10,12,14)],OURO[1])
    c.px([(9,31),(13,29)],OURO[2])
    closed(c,7,18); closed(c,12,18)
    c.outline(O,{('g','c'):'#1a592e'})
    return c
def borboleta(sleep=False):
    W=46;c=Cv(W,38)
    up=poly([(22,16),(4,3),(1,9),(3,18),(12,22),(21,21)]); lo=ell(13,27,8,7)
    upR=lambda x,y: up(W-x,y); loR=lambda x,y: lo(W-x,y)
    wing=U(up,lo,upR,loR)
    band=D(wing,U(poly([(22,16),(5,5),(3,10),(5,17.5),(12.5,21),(22,20.5)]),ell(13,27,6.6,5.6),
        lambda x,y: poly([(22,16),(5,5),(3,10),(5,17.5),(12.5,21),(22,20.5)])(W-x,y),lambda x,y: ell(13,27,6.6,5.6)(W-x,y)))
    c.layer(U(up,upR),LAR,'w1',r=12)
    c.layer(U(lo,loR),OURO,'w2',r=10)
    pts=[(x,y) for y in range(38) for x in range(W) if band(x+.5,y+.5)]
    c.px(pts,ROXO[0],'e')
    c.px([(x,y) for (x,y) in pts if (x*3+y)%7==0 and y>8],'#fff6dc','e')
    c.layer(U(ell(23,25,2.6,8)),ROXO,'b',r=5)
    c.layer(ell(23,14,6,5.5),['#8c4feb','#b285ff','#d9c2ff','#f3eaff'],'h',r=5,bias=.1)
    c.px([(20,9),(19,7),(18,5),(17,4)],O); c.px([(26,9),(27,7),(28,5),(29,4)],O); c.px([(16,3),(30,3)],OURO[3])
    if sleep: closed(c,18,14); closed(c,24,14)
    else: eye(c,19,12,4); eye(c,25,12,4)
    blush(c,18,17); blush(c,27,17)
    c.outline(O,{('w1','w2'):LAR[0],('w2','w1'):LAR[0],('w1','b'):ROXO[0],('b','w1'):ROXO[0]})
    return c
def chefe():
    c=Cv(60,58)
    body=U(ell(30,36,22,17),ell(30,26,16,14),ell(12,48,5,6),ell(48,48,5,6),ell(30,50,6,6))
    c.layer(body,ROXOE,'b',r=18)
    for i,(x,y,w) in enumerate([(19,6,22),(21,9,18),(17,12,24)]):
        c.layer(rect(x,y,x+w-1,y+2),PAPEL,'p%d'%i,r=8)
    c.layer(ell(30,38,7,7),OURO,'r',r=6)
    c.layer(ell(30,38,5,5),PAPEL,'cl',r=5)
    c.px([(30,35),(30,36),(30,37),(30,38),(31,38),(32,38)],O)
    for ex in (22,36):
        c.layer(ell(ex+1,25,3.4,2.6),OURO,'e%d'%ex,r=3,bias=.4)
        c.px([(ex+1,25),(ex+1,26)],O)
    c.px([(19,21),(20,22),(21,22),(22,23)],O); c.px([(42,21),(41,22),(40,22),(39,23)],O)
    c.px([(25,30),(26,31),(27,30),(28,31),(29,30),(30,31),(31,30),(32,31),(33,30),(34,31),(35,30)],O)
    c.outline(O,{('b','p2'):'#25283d',('p2','b'):'#25283d'})
    return c
def item():
    c=Cv(32,32)
    c.layer(D(ell(16,16,13.5,13.5),ell(16,16,11.5,11.5)),OURO,'r',r=12)
    w=U(poly([(16,15),(7,8),(6,13),(10,17),(16,17)]),ell(11,21,4,3.5),
        lambda x,y: poly([(16,15),(7,8),(6,13),(10,17),(16,17)])(32-x,y),lambda x,y: ell(11,21,4,3.5)(32-x,y))
    c.layer(w,LAR,'w',r=8)
    c.layer(ell(16,18,1.6,5),ROXO,'b',r=4)
    c.px([(16,3),(15,4),(17,4)],'#60a5fa'); c.px([(16,4)],'#cadcf2')
    c.outline(O,{('w','b'):ROXO[0]})
    return c
def moldura(img,cor,size=48):
    m=Image.new('RGBA',(size,size),(0,0,0,0)); d=ImageDraw.Draw(m)
    d.rounded_rectangle((0,0,size-1,size-1),6,fill='#231b38',outline=cor,width=2)
    d.rounded_rectangle((3,3,size-4,size-4),4,outline='#1c152a',width=1)
    k=min((size-10)/img.width,(size-10)/img.height); k=max(1,int(k)) if k>=1 else k
    im=img if k==1 else img.resize((max(1,int(img.width*k)),max(1,int(img.height*k))),Image.NEAREST)
    m.paste(im,((size-im.width)//2,(size-im.height)//2),im); return m
def cena(cas,but):
    cas=casulo(False).save('/tmp/_c.png',1)
    c=Cv(160,90)
    for i,(y,col) in enumerate([(0,'#0b1a14'),(30,'#0e2419'),(55,'#123020'),(72,'#16391f')]):
        c.px([(x,yy) for x in range(160) for yy in range(y,90)],col,'s%d'%i)
    for x0 in range(0,160,23): c.px([(x0+dx,yy) for dx in range(3) for yy in range(0,72)],'#0a1611','t')
    for x,y in [(120,12),(132,20),(110,28),(140,8),(98,16)]: c.px([(x,y)],OURO[3])
    c.layer(thick((0,14),(120,26),4),MARR,'g',r=30)
    for x in range(10,118,7): c.px([(x,15+int(x/10)-(1 if x%3 else 0))],VERDE[2])
    im=c.save('/dev/null',1) if False else None
    base=Image.new('RGBA',(160,90)); 
    for y,r in enumerate(c.g):
        for x,v in enumerate(r):
            if v: base.putpixel((x,y),tuple(int(v[i:i+2],16) for i in (1,3,5))+(255,))
    for cx in (22,46,70):
        base.paste(cas,(cx-11,int(14+cx*12/120)-3),cas)
    base.paste(but,(100,38),but)
    return base
os.chdir(os.path.dirname(os.path.abspath(__file__)))
pcs={'ovo':ovo(),'lagarta':lagarta(),'casulo':casulo(),'borboleta':borboleta(),'borboleta-dormindo':borboleta(True),'chefe-excesso':chefe(),'item-asa-2027':item()}
ims={}
for n,c in pcs.items():
    ims[n]=c.save(n+'.png',8); json.dump(c.data(),open(n+'.json','w'))
sc=cena(ims['casulo'],ims['borboleta']); sc.resize((640,360),Image.NEAREST).save('cena-convite.png')
selos=[moldura(ims[k],'#4ade80') for k in ('ovo','lagarta','casulo','borboleta')]
# folha
S=4; W=1300; H=1120; F=Image.new('RGBA',(W,H),(15,15,16,255)); d=ImageDraw.Draw(F)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22); f2=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
except: f=f2=ImageFont.load_default()
d.text((30,20),'METAMORFOSE · pixel art (prévia)',fill='#4ade80',font=f)
def put(img,x,y,k,t,s):
    im=img.resize((img.width*k,img.height*k),Image.NEAREST); F.paste(im,(x,y),im)
    d.text((x,y+im.height+8),t,fill='#f5f5f7',font=f2); d.text((x,y+im.height+28),s,fill='#a1a1aa',font=f2)
d.text((30,60),'Pet: as 4 fases (pequeno, escala do gatinho 38×34)',fill='#a1a1aa',font=f2)
x=30
for n,t,s in [('ovo','1. Ovo','22×26 · nasce no aceite'),('lagarta','2. Lagarta','44×24 · após o compromisso'),('casulo','3. Casulo','22×38 · aos 6 meses'),('borboleta','4. Borboleta','46×38 · no encerramento'),('borboleta-dormindo','Descansando','pausas não entristecem')]:
    put(Image.open(n+'.png').resize((pcs[n].w,pcs[n].h),Image.NEAREST),x,90,S,t,s); x+=max(pcs[n].w*S,200)+30
d.text((30,380),'Chefe do evento · Item raro do ano · Selos das fases',fill='#a1a1aa',font=f2)
put(Image.open('chefe-excesso.png').resize((60,58),Image.NEAREST),30,410,4,'Chefe: O Excesso','60×58 · pilha de tarefas e relógio')
put(Image.open('item-asa-2027.png').resize((32,32),Image.NEAREST),340,410,4,'Asa de 2027','32×32 · moldura Mística')
x=580
for i,(sl,t) in enumerate(zip(selos,['Ovo','Lagarta','Casulo','Borboleta'])):
    put(sl,x,410,3,'Selo: '+t,'48×48'); x+=170
d.text((30,700),'Cena do convite (160×90): galho com casulos e a borboleta saindo',fill='#a1a1aa',font=f2)
F.paste(sc.resize((640,360),Image.NEAREST),(30,730))
F.save('folha.png'); print('ok')
