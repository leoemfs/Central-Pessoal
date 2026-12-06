import json,sys,math; sys.path.insert(0,'.'); sys.path.insert(0,'/home/user/Central-Pessoal/docs/futuro/pixel-art-nova/v2')
from art import Cv, ell, thick, poly, U
WD=['#3a1a0e','#6a3418','#9a5428','#c47c3e']; ME=['#25283d','#47587a','#7da0c4','#cadcf2']
CP=['#1c1c2a','#33344a','#4e5068','#767890']; CR=['#a89880','#e0d0a8','#f8ecc8']; GO=['#733e0c','#b36b19','#f5b027','#ffea79']
c=Cv(32,32)
m=(16.5,15.5); n=(0.725,-0.689); R=17.1; C=(m[0]-n[0]*10.1,m[1]-n[1]*10.1)
side=lambda x,y: (x-m[0])*n[0]+(y-m[1])*n[1]>=-0.3
ring=lambda x,y: side(x,y) and R-1.5<=math.hypot(x-C[0],y-C[1])<=R+1.5
# capa pendurada na corda, atrás do arco
c.L(poly([(8.5,8),(19.5,19),(19,28.5),(14,26),(10,29.5),(6,26.5),(2.5,29),(3,14)]),CP,'cape',gain=1,bias=.3)
for a,b in (((7,12),(6,25)),((11,13),(10,27)),((15,17),(14,25))): c.L(thick(a,b,1.0),[CP[0]],'fold%d'%a[0],gain=0,rim=False,sel=False)
for a,b in (((9,13),(8,26)),((13,15),(12,26))): c.L(thick(a,b,1.0),[CP[3]],'hl%d'%a[0],gain=0,rim=False,sel=False)
c.L(thick((7,6),(26,25),1.1),CR,'str',gain=.2,rim=False)
c.L(ring,WD,'bow',gain=.9,bias=.3)
gx,gy=C[0]+n[0]*R,C[1]+n[1]*R
c.L(ell(gx,gy,2.4,2.4),[WD[0],'#5a2c14','#7a4020','#a05a2c'],'grip',gain=.6)
for ex,ey in ((7,6),(26,25)): c.L(ell(ex,ey,1.8,1.8),ME,'tip%d'%ex,gain=.8,bias=.3)
c.L(ell(8.5,7.5,1.3,1.3),GO,'knot',gain=.6,bias=.5)
c.finish()
d=c.data(); json.dump(d,open('final/arco.json','w'))
from card import card; card('Arco e capa',d,'itens/07-arco-e-capa.png','final/c-arco.png',z=10)
