from quad import *
import json,sys; sys.path.insert(0,'../ref')
from sheet import sheet
def cao(furc,earc,cream='#f2d4a0',spots=None):
  fur=G4(furc,dark=.75); cr=G4(cream)
  def ears(c,f): c.L(U(poly([(14,7),(17,6),(15,20),(11,18)]),poly([(34,7),(31,6),(33,20),(37,18)])),G4(earc,dark=.75),'ear',gain=.7,bias=.2)
  def tail(c,f): c.L(U(thick((8,21),(4,15),3.2),ell(4,13.5,2.4,2.4)),f,'tail',gain=.8,bias=.2)
  def extra(c,f):
    if spots: 
      for x,y,r in spots: c.L(ell(x,y,r,r*.8),G4(earc,dark=.75),'sp%d'%x,gain=.4,rim=False,sel=False)
  return quad(40,34,fur,cr,ears_front=ears,tail=tail,extra=extra if spots else None).data()
def raposa(furc,cream='#fff4e0',tip='#ffffff',dark='#3a2418'):
  fur=G4(furc,dark=.75); cr=G4(cream)
  def ears(c,f):
    c.L(U(poly([(13,10),(14,0),(20,6)]),poly([(35,10),(34,0),(28,6)])),f,'ear',gain=.8,bias=.2)
    c.P([(15,4),(15,5),(16,5),(33,4),(33,5),(32,5)],dark,'ein')
  def tail(c,f):
    c.L(U(ell(6.5,15,4.8,8.5),thick((10,24),(7,18),4.5)),f,'tail',gain=.9,bias=.2)
    c.L(lambda x,y: ell(6.5,15,4.8,8.5)(x,y) and y<10.5,G4(tip),'tip',gain=.5,bias=.3)
  def extra(c,f): c.L(U(ell(19,17,4,3),ell(29,17,4,3)),cr,'chk',gain=.3,bias=.3,rim=False,sel=False)
  return quad(40,34,fur,cr,ears=ears,tail=tail,extra=extra,iris='#c87a10').data()
def lobo(furc,cream='#d8d8e0',iris='#4aa0e0'):
  fur=G4(furc,dark=.7); cr=G4(cream)
  def ears(c,f): c.L(U(poly([(13,10),(14,1),(20,6)]),poly([(35,10),(34,1),(28,6)])),f,'ear',gain=.8,bias=.2); c.P([(15,5),(16,6),(33,5),(32,6)],G4(furc)[0],'ein')
  def tail(c,f): c.L(U(thick((10,21),(3,25),4.6),ell(3,25.5,2.8,2.6)),f,'tail',gain=.9,bias=.2)
  def extra(c,f): c.L(poly([(20,10),(28,10),(24,14)]),cr,'mask',gain=.3,bias=.3,rim=False,sel=False)
  return quad(40,34,fur,cr,ears=ears,tail=tail,extra=extra,iris=iris).data()
P={}
P['cao']=('Cãozinho',{'Caramelo':cao('#e0963c','#9a5a24'),'Preto':cao('#3a3040','#22182a',cream='#8a7a8a'),'Chocolate':cao('#7a4424','#4a2414',cream='#c8946a'),
  'Dourado':cao('#f2c050','#c8902a',cream='#fff0c0'),'Malhado':cao('#f0ece4','#3a3040',cream='#ffffff',spots=[(13,20,3),(28,23,3.4),(20,6,2.4)]),'Brasa':cao('#d8501c','#8a2410',cream='#ffd09a')})
P['raposa']=('Raposa',{'Vermelha':raposa('#e8641c'),'Do ártico':raposa('#e8eef4',cream='#ffffff',tip='#ffffff',dark='#8a9ab0'),'Prateada':raposa('#7a7e90',cream='#e0e4ec',tip='#ffffff',dark='#2a2a38')})
P['lobo']=('Lobo filhote',{'Cinzento':lobo('#8a8e9e'),'Da neve':lobo('#e8eef6',cream='#ffffff',iris='#3a8ae0'),'Sombra':lobo('#3a3448',cream='#6a6480',iris='#e0c020')})
json.dump({k:{'nome':n,'pel':v} for k,(n,v) in P.items()},open('p_quad.json','w'))
for k,(n,v) in P.items(): sheet([(p,'',d) for p,d in v.items()],f's-{k}.png',f'{n}: pelagens ({len(v)})',z=4,cols=3,cell=200)
