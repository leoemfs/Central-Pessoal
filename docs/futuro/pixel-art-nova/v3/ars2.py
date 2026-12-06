import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, rect, poly, thick, U, D
from recolor import R
out={}
def G4(c,**k): return R(c,4,**k)
# ---------- elmos ----------
def capuz():
  c=Cv(32,32); L=G4('#8c5236')
  c.L(U(ell(16,15,11,11),poly([(5,16),(27,16),(29,27),(3,27)])),L,'h',gain=1,bias=.3)
  c.L(ell(16,18,6.5,7),['#1c1020','#2a1a24','#3a2430','#4a3040'],'in',gain=.3,rim=False)
  c.L(thick((6,26),(26,26),2.2),G4('#5a3420'),'b',gain=.4,rim=False)
  c.P([(10,6),(11,5),(12,5)],L[3],'h'); c.finish(); return c
def elmo():
  c=Cv(32,32); S=G4('#8a96b0',dark=.6)
  c.L(U(ell(16,14,10.5,10),rect(5.5,14,26.5,26)),S,'h',gain=1,bias=.3)
  c.L(rect(9,15,23,17),['#141020'],'slit',gain=0,rim=False,sel=False); c.L(rect(15,17,17,24),['#141020'],'s2',gain=0,rim=False,sel=False)
  c.L(thick((16,4),(16,13),2),G4('#c43a2c'),'crest',gain=.6)
  for x,y in ((8,22),(24,22),(8,12),(24,12)): c.P([(x,y)],S[3],'h')
  c.finish(); return c
def chapeu():
  c=Cv(32,32); P=G4('#4a3ab0')
  c.L(ell(16,25,14,3.6),P,'brim',gain=.7,bias=.2)
  c.L(poly([(9,24),(23,24),(19,10),(24,3),(15,8)]),P,'cone',gain=1,bias=.3)
  c.L(thick((9.5,22.5),(22.5,22.5),2),G4('#f5b027'),'band',gain=.5,rim=False)
  for x,y in ((15,15),(18,19),(13,19)): c.P([(x,y)],'#ffea79','cone')
  c.L(ell(24,3.5,1.6,1.6),G4('#f5b027'),'tip',gain=.6,bias=.4); c.finish(); return c
A1=json.load(open('ars/ars1.json'))
out['capuz-couro']=('Capuz de couro','Comum',capuz().data())
out['elmo-ferro']=('Elmo de ferro','Raro',elmo().data())
out['chapeu-mago']=('Chapéu de mago','Épico',chapeu().data())
out['coroa-cristal']=('Coroa de cristal','Místico',json.load(open('ars/coroa-cristal.json')))
# ---------- espadas ----------
def espada(blade,guard,grip,gem=None,glow=None,wood=False):
  c=Cv(32,32)
  if glow: c.L(thick((7,25),(25,7),7),glow,'gl',gain=0,rim=False,sel=False)
  c.L(poly([(10.5,19.5),(24,6),(27,5),(26,8),(12.5,21.5)]),blade,'bl',gain=1.1,bias=.3)
  if not wood: c.L(thick((12,20),(25,7),0.9),[blade[-1]],'edge',gain=0,rim=False,sel=False)
  c.L(thick((7.5,16),(16,24.5),2.6),guard,'gd',gain=.8,bias=.3)
  c.L(thick((5,27),(10.5,21.5),2.4),grip,'gp',gain=.6)
  c.L(ell(4.5,27.5,2,2),guard,'pm',gain=.8,bias=.3)
  if gem: c.L(ell(11.8,20.2,1.5,1.5),gem,'gem',gain=.8,bias=.4)
  c.finish(); return c.data()
WD=G4('#9a5428'); ST=G4('#a8b4c8',dark=.6); GO=G4('#f5b027'); LE=G4('#6a3a1a')
out['espada-madeira']=('Espada de madeira','Comum',espada(G4('#c8904a'),WD,LE,wood=True))
out['espada-ferro']=('Espada de ferro','Raro',espada(ST,G4('#7a7a8a'),LE))
out['lamina-rubi']=('Lâmina rubi','Épico',espada(G4('#e04050'),GO,LE,gem=G4('#ff6080')))
out['espada-aurora']=('Espada da aurora','Místico',espada(G4('#ffd0f0'),GO,G4('#7a3ab0'),gem=G4('#60e0ff'),glow=['#3a2a5a']))
out['lamina-ordem']=('Lâmina da ordem','Místico',espada(G4('#e8f0ff'),G4('#4a7ae0'),G4('#2a2a4a'),gem=G4('#ffffff',dark=.4),glow=['#2a3050']))
# ---------- cajados ----------
def cajado(shaft,head):
  c=Cv(32,32)
  c.L(thick((7,28),(22,10),2.6),shaft,'sh',gain=.8)
  head(c); c.finish(); return c.data()
def h_galho(c):
  c.L(U(thick((22,10),(25,4),2),thick((22,10),(28,9),1.8),thick((23,8),(20,4),1.6)),WD,'k',gain=.8)
  c.L(ell(27,4,2.2,1.6),G4('#3db841'),'lf',gain=.7,bias=.3)
def h_cristal(c):
  c.L(D(ell(23.5,8.5,5,5),ell(23.5,8.5,2.8,2.8)),WD,'ring',gain=.8)
  c.L(poly([(23.5,3),(26,8.5),(23.5,14),(21,8.5)]),G4('#4ab0f0'),'cr',gain=1,bias=.4)
def h_estrela(c):
  pts=[(24+math.cos(-math.pi/2+i*math.pi/5)*(6 if i%2==0 else 2.6),8+math.sin(-math.pi/2+i*math.pi/5)*(6 if i%2==0 else 2.6)) for i in range(10)]
  c.L(poly(pts),G4('#ffe066'),'st',gain=.8,bias=.5)
  for x,y in ((17,3),(29,15),(15,9)): c.P([(x,y)],'#ffffff','sp')
def h_saber(c):
  c.L(rect(18,4,29,12),G4('#3a5ab0'),'bk',gain=.8,bias=.2); c.L(rect(19,5,28,6),['#f2dcb4'],'pg',gain=0,rim=False,sel=False)
  c.L(rect(22.5,4,24,12),GO,'sp',gain=.4,rim=False)
out['cajado-galho']=('Cajado de galho','Comum',cajado(WD,h_galho))
out['cajado-cristal']=('Cajado de cristal','Raro',cajado(WD,h_cristal))
out['cajado-estelar']=('Cajado estelar','Místico',cajado(G4('#4a3ab0'),h_estrela))
out['cajado-saber']=('Cajado do saber','Épico',cajado(WD,h_saber))
# ---------- arcos (forma do arco da imagem) ----------
def arco(wood,metal,grip,string='#e0d0a8',k=9.5,glow=None):
  c=Cv(32,32); ROT=math.radians(-20); CX,CY=16,16
  rot=lambda x,y: (CX+(x-CX)*math.cos(ROT)-(y-CY)*math.sin(ROT), CY+(x-CX)*math.sin(ROT)+(y-CY)*math.cos(ROT))
  def a(t):
    y=3+26*t; x=12+math.sin(math.pi*t)**0.7*k-1.6*math.exp(-((t-.03)/.05)**2)-1.6*math.exp(-((t-.97)/.05)**2); return rot(x,y)
  pts=[a(i/200) for i in range(201)]
  if glow: c.L(lambda x,y: min((x-px)**2+(y-py)**2 for px,py in pts)<=3.2**2,glow,'gl',gain=0,rim=False,sel=False)
  c.L(thick(a(.02),a(.98),1.0),[string],'str',gain=0,rim=False)
  c.L(lambda x,y: min((x-px)**2+(y-py)**2 for px,py in pts)<=1.35**2,wood,'bow',gain=.9,bias=.4)
  gx,gy=a(.5); c.L(ell(gx,gy,2,2.8),grip,'g',gain=.7,bias=.3)
  for t in (.3,.7):
    px,py=a(t); c.L(ell(px,py,1.7,1.3),metal,'m%d'%int(t*10),gain=.8,bias=.4)
  for t in (.02,.98):
    px,py=a(t); c.L(ell(px,py,1.7,1.7),metal,'t%d'%int(t*100),gain=.8,bias=.4)
  c.finish(); return c.data()
ME=G4('#7da0c4')
out['arco-curto']=('Arco curto','Comum',arco(G4('#b07a40'),G4('#8a7a6a'),LE,k=7.5))
out['arco-teixo']=('Arco longo de teixo','Raro',arco(G4('#7a3e1c'),ME,LE,k=10))
out['arco-elfico']=('Arco élfico','Épico',arco(G4('#4a9a4a'),G4('#e0e8f0'),G4('#2a5a3a'),string='#c8f0d8',k=9.5))
out['arco-vento']=('Arco do vento','Místico',arco(G4('#a8e8ff'),GO,G4('#3a6ac8'),string='#ffffff',k=10))
json.dump({k:{'nome':n,'rar':r,'d':d} for k,(n,r,d) in out.items()},open('ars/ars2.json','w'))
from sheet import sheet
sheet([v for k,v in out.items() if k in('capuz-couro','elmo-ferro','chapeu-mago','coroa-cristal')],'ars/s-elmos.png','Elmos (4)')
sheet([v for k,v in out.items() if k.startswith(('espada','lamina','cajado','arco'))],'ars/s-armas.png','Armas (13)')
